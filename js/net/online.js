/* =========================================================
   ECUADORFIGHTER — Multijugador Online P2P por código (PeerJS)
   ========================================================= */
"use strict";

const NET_PREFIX = "ecuadorfighter-sala-";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const NET = {
  active: false,
  isHost: false,
  connected: false,
  role: "",
  peer: null,
  conn: null,
  code: "",
  status: "",
  error: "",
  ev: [],
  remoteInp: Object.assign({}, EMPTY),
  pendingTaps: { p: false, k: false, s: false, x: false },
  lastSent: "",
  snapTick: 0
};

const NET_ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    { urls: "stun:global.stun.twilio.com:3478" }
  ]
};

function copyTextSafe(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => copyTextFallback(text));
  }
  copyTextFallback(text);
  return Promise.resolve();
}

function copyTextFallback(text) {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  } catch (e) {}
}

function buildInviteLink(code) {
  const base = location.href.split("?")[0].split("#")[0];
  return `${base}?sala=${encodeURIComponent(code)}`;
}

function genRoomCode() {
  let out = "";
  for (let i = 0; i < 6; i++) out += CODE_CHARS[(Math.random() * CODE_CHARS.length) | 0];
  return out;
}

function peerAvailable() {
  return typeof window.Peer !== "undefined";
}

function netReset(keepRole = false) {
  try { if (NET.conn) NET.conn.close(); } catch (e) {}
  try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
  NET.active = false;
  NET.isHost = false;
  NET.connected = false;
  if (!keepRole) NET.role = "";
  NET.peer = null;
  NET.conn = null;
  NET.code = "";
  NET.status = "";
  NET.error = "";
  NET.ev = [];
  NET.remoteInp = Object.assign({}, EMPTY);
  NET.pendingTaps = { p: false, k: false, s: false, x: false };
  NET.lastSent = "";
  updateOnlineOverlay();
}

function netSend(msg) {
  if (NET.conn && NET.connected && NET.conn.open) {
    try { NET.conn.send(msg); } catch (e) {}
  }
}

function netHostCreate() {
  netReset(true);
  NET.role = "host";
  if (!peerAvailable()) {
    NET.error = "No se pudo cargar PeerJS. Revisa tu conexión a internet.";
    updateOnlineOverlay();
    return;
  }
  NET.active = true;
  NET.isHost = true;
  NET.code = genRoomCode();
  NET.status = "Creando sala...";
  NET.error = "";

  const peer = new Peer(NET_PREFIX + NET.code, { config: NET_ICE_SERVERS });
  NET.peer = peer;

  peer.on("open", () => {
    NET.status = `Sala lista. Comparte el código: ${NET.code}`;
    updateOnlineOverlay();
  });
  peer.on("connection", (conn) => {
    if (NET.connected) { conn.close(); return; }
    NET.conn = conn;
    setupNetConn(conn);
  });
  peer.on("error", (err) => {
    if (err && err.type === "unavailable-id") {
      NET.code = genRoomCode();
      netHostCreate();
      return;
    }
    NET.error = "Error de conexión: " + (err.type || err.message || "desconocido");
    updateOnlineOverlay();
  });
  updateOnlineOverlay();
}

function netGuestJoin(rawCode) {
  const code = String(rawCode || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  if (code.length < 4) {
    NET.role = "guest";
    NET.error = "Ingresa un código válido de 6 caracteres.";
    updateOnlineOverlay();
    return;
  }
  netReset(true);
  NET.role = "guest";
  if (!peerAvailable()) {
    NET.error = "No se pudo cargar PeerJS. Revisa tu conexión a internet.";
    updateOnlineOverlay();
    return;
  }
  NET.active = true;
  NET.isHost = false;
  NET.code = code;
  NET.status = `Conectando a ${code}...`;
  NET.error = "";

  const peer = new Peer({ config: NET_ICE_SERVERS });
  NET.peer = peer;

  peer.on("open", () => {
    const conn = peer.connect(NET_PREFIX + code, { reliable: true, serialization: "json" });
    NET.conn = conn;
    setupNetConn(conn);
  });
  peer.on("error", (err) => {
    NET.error = err.type === "peer-unavailable"
      ? `No existe la sala "${code}". Verifica el código.`
      : "Error de conexión: " + (err.type || err.message || "desconocido");
    NET.status = "";
    updateOnlineOverlay();
  });
  updateOnlineOverlay();
}

function setupNetConn(conn) {
  conn.on("open", () => {
    NET.connected = true;
    NET.error = "";
    NET.status = NET.isHost ? "¡Rival conectado! Iniciando selección..." : "¡Conectado al anfitrión!";
    SFX.confirm();
    G.mode = MODES.ONLINE;
    goSelect();
    updateOnlineOverlay();
  });
  conn.on("data", handleNetData);
  conn.on("close", () => {
    const wasActive = NET.connected;
    NET.connected = false;
    stopAllClips();
    if (wasActive && G.mode === MODES.ONLINE) {
      NET.error = "El rival se desconectó.";
      scene = "online";
      updateOnlineOverlay();
    }
  });
  conn.on("error", () => {
    NET.error = "Conexión perdida con el rival.";
    updateOnlineOverlay();
  });
}

function handleNetData(msg) {
  if (!msg || typeof msg !== "object") return;
  if (NET.isHost) {
    if (msg.type === "sel") {
      SEL.c[1] = clamp(msg.c | 0, 0, CHARS.length - 1);
      if (msg.done && !SEL.done[1]) SFX.confirm();
      SEL.done[1] = !!msg.done;
    } else if (msg.type === "inp" && msg.p) {
      NET.remoteInp = {
        left: !!msg.p.left, right: !!msg.p.right, up: !!msg.p.up, down: !!msg.p.down,
        p: !!msg.p.p, k: !!msg.p.k, s: !!msg.p.s, x: !!msg.p.x
      };
      for (const b of ["p", "k", "s", "x"]) if (msg.p[b]) NET.pendingTaps[b] = true;
    } else if (msg.type === "back_sel") {
      SEL.done[1] = false;
    }
    return;
  }

  // Invitado recibe estado autoritativo del anfitrión
  if (msg.type === "lobby") {
    scene = msg.scene;
    SEL.c = msg.c.slice();
    SEL.done = msg.done.slice();
    STG.idx = msg.stg | 0;
  } else if (msg.type === "start") {
    stopAllClips();
    G.mode = MODES.ONLINE;
    G.stage = msg.stg | 0;
    SEL.c = msg.c.slice();
    G.f = [new Fighter(CHARS[SEL.c[0]], 0), new Fighter(CHARS[SEL.c[1]], 1)];
    G.wins = [0, 0];
    G.round = 1;
    G.paused = false;
    G.pauseTab = 0;
    scene = "fight";
  } else if (msg.type === "st") {
    applyHostSnapshot(msg);
  }
}

function consumeRemoteInput() {
  const inp = {
    left: NET.remoteInp.left, right: NET.remoteInp.right,
    up: NET.remoteInp.up, down: NET.remoteInp.down,
    p: NET.pendingTaps.p, k: NET.pendingTaps.k, s: NET.pendingTaps.s, x: NET.pendingTaps.x
  };
  NET.pendingTaps.p = NET.pendingTaps.k = NET.pendingTaps.s = NET.pendingTaps.x = false;
  return inp;
}

function sendGuestInput() {
  const inp = orObj(pad(0), pad(1));
  const key = JSON.stringify(inp);
  // Enviar si cambia o al menos cada 4 frames para mantener fluidez
  if (key !== NET.lastSent || frameN % 4 === 0 || inp.p || inp.k || inp.s || inp.x) {
    NET.lastSent = key;
    netSend({ type: "inp", p: inp });
  }
}

function sendLobbyState() {
  if (!NET.isHost || !NET.connected) return;
  netSend({ type: "lobby", scene, c: SEL.c, done: SEL.done, stg: STG.idx });
}

function sendHostSnapshot() {
  if (!NET.isHost || !NET.connected) return;
  if (++NET.snapTick % 2 !== 0 && NET.ev.length === 0) return;
  const fSer = G.f.map((f) => ({
    x: Math.round(f.x), y: Math.round(f.y), vx: +f.vx.toFixed(1),
    facing: f.facing, hp: f.hp, dispHp: Math.round(f.dispHp), meter: Math.round(f.meter),
    state: f.state, stateT: f.stateT, t: f.t, flash: f.flash,
    move: f.move ? { key: f.move.key, type: f.move.type, t: f.move.t, st: f.move.st, ac: f.move.ac, superNum: f.move.superNum } : null,
    callout: f.callout ? { text: f.callout.text, text2: f.callout.text2, t: f.callout.t, switchAt: f.callout.switchAt, color: f.callout.color, color2: f.callout.color2 } : null
  }));
  const pSer = G.proj.map((p) => ({
    x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, size: p.size,
    kind: p.kind, text: p.text, color: p.color, t: p.t,
    slamPhase: p.slamPhase, slamT: p.slamT, kd: p.kd, noHit: p.noHit, waveIdx: p.waveIdx
  }));
  netSend({
    type: "st",
    scene,
    stage: G.stage,
    phase: G.phase,
    phaseT: G.phaseT,
    timer: G.timer,
    round: G.round,
    wins: G.wins,
    shake: +G.shake.toFixed(1),
    matchWinner: G.matchWinner,
    roundWinner: G.roundWinner,
    combo: G.combo,
    ann: G.ann ? { text: G.ann.text, t: G.ann.t, dur: G.ann.dur, size: G.ann.size, col: G.ann.col } : null,
    freeze: G.freeze ? { t: G.freeze.t, side: G.freeze.side, name: G.freeze.name, num: G.freeze.num } : null,
    f: fSer,
    proj: pSer,
    ev: NET.ev.splice(0)
  });
}

function applyHostSnapshot(s) {
  scene = s.scene;
  G.stage = s.stage;
  G.phase = s.phase;
  G.phaseT = s.phaseT;
  G.timer = s.timer;
  G.round = s.round;
  G.wins = s.wins;
  G.shake = s.shake;
  G.matchWinner = s.matchWinner;
  G.roundWinner = s.roundWinner;
  G.combo = s.combo;
  G.ann = s.ann;
  G.freeze = s.freeze ? { t: s.freeze.t, side: s.freeze.side, name: s.freeze.name, num: s.freeze.num, who: G.f[s.freeze.side] } : null;
  if (G.f[0] && G.f[1] && s.f) {
    for (let i = 0; i < 2; i++) {
      const dst = G.f[i];
      const src = s.f[i];
      dst.x = src.x; dst.y = src.y; dst.vx = src.vx;
      dst.facing = src.facing; dst.hp = src.hp; dst.dispHp = src.dispHp; dst.meter = src.meter;
      dst.state = src.state; dst.stateT = src.stateT; dst.t = src.t; dst.flash = src.flash;
      dst.move = src.move;
      dst.callout = src.callout || null;
    }
  }
  G.proj = s.proj || [];
  if (s.ev) for (const ev of s.ev) playNetEv(ev);
}

/* ---------- UI DOM del lobby online ---------- */
function updateOnlineOverlay() {
  const ov = document.getElementById("online-overlay");
  if (!ov) return;
  const show = scene === "online";
  ov.classList.toggle("visible", show);
  if (!show) return;

  const hint = document.getElementById("online-hint");
  const copyBtn = document.getElementById("btn-copy-code");
  const copyLinkBtn = document.getElementById("btn-copy-link");
  const codeWrap = document.getElementById("room-code-wrap");
  const codeDisp = document.getElementById("room-code-display");
  const createBtn = document.getElementById("btn-create-room");
  const changeBtn = document.getElementById("btn-change-role");
  const stepChoose = document.getElementById("ol-step-choose");
  const stepHost = document.getElementById("ol-step-host");
  const stepGuest = document.getElementById("ol-step-guest");
  const hasCode = !!(NET.isHost && NET.code);

  if (stepChoose) stepChoose.hidden = NET.role !== "";
  if (stepHost) stepHost.hidden = NET.role !== "host";
  if (stepGuest) stepGuest.hidden = NET.role !== "guest";
  if (changeBtn) changeBtn.style.display = NET.role ? "inline-block" : "none";
  if (createBtn) createBtn.textContent = hasCode ? "↻ NUEVO CÓDIGO" : "★ GENERAR CÓDIGO";

  if (hint) {
    const defMsg = NET.role === "host"
      ? "Genera tu código y compártelo con tu rival."
      : NET.role === "guest"
        ? "Escribe el código que te envió el anfitrión."
        : "Elige tu rol para comenzar.";
    hint.textContent = NET.error || NET.status || defMsg;
    hint.style.color = NET.error ? "#ff7b7b" : (NET.connected ? "#7ef59b" : (hasCode ? "#ffe45e" : "#9fd8ff"));
  }
  if (codeWrap) codeWrap.hidden = !hasCode;
  if (codeDisp) codeDisp.textContent = hasCode ? NET.code : "------";
  if (copyBtn) copyBtn.style.display = hasCode ? "inline-block" : "none";
  if (copyLinkBtn) copyLinkBtn.style.display = hasCode ? "inline-block" : "none";
}

function checkUrlRoomInvite() {
  try {
    const params = new URLSearchParams(location.search);
    const sala = (params.get("sala") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    if (sala.length >= 4) {
      const input = document.getElementById("room-code-input");
      if (input) input.value = sala;
      scene = "online";
      NET.role = "guest";
      NET.error = "";
      NET.status = `Código ${sala} cargado desde el link. ¡Pulsa UNIRSE!`;
      updateOnlineOverlay();
    }
  } catch (e) {}
}

function bindOnlineUI() {
  const btnRoleHost = document.getElementById("btn-role-host");
  const btnRoleGuest = document.getElementById("btn-role-guest");
  const btnChangeRole = document.getElementById("btn-change-role");
  const btnCreate = document.getElementById("btn-create-room");
  const btnJoin = document.getElementById("btn-join-room");
  const btnCopy = document.getElementById("btn-copy-code");
  const btnCopyLink = document.getElementById("btn-copy-link");
  const btnBack = document.getElementById("btn-online-back");
  const input = document.getElementById("room-code-input");

  if (btnRoleHost) btnRoleHost.addEventListener("click", () => {
    initAudio(); SFX.select();
    NET.role = "host"; NET.error = ""; NET.status = "";
    updateOnlineOverlay();
  });
  if (btnRoleGuest) btnRoleGuest.addEventListener("click", () => {
    initAudio(); SFX.select();
    NET.role = "guest"; NET.error = ""; NET.status = "";
    updateOnlineOverlay();
    if (input) setTimeout(() => input.focus(), 30);
  });
  if (btnChangeRole) btnChangeRole.addEventListener("click", () => {
    initAudio(); SFX.select();
    netReset(false);
  });

  if (btnCreate) btnCreate.addEventListener("click", () => { initAudio(); netHostCreate(); });
  if (btnJoin) btnJoin.addEventListener("click", () => { initAudio(); netGuestJoin(input ? input.value : ""); });
  if (btnCopy) btnCopy.addEventListener("click", () => {
    if (!NET.code) return;
    copyTextSafe(NET.code).then(() => {
      NET.status = `¡Código ${NET.code} copiado! Compártelo con tu rival.`;
      updateOnlineOverlay();
    });
  });
  if (btnCopyLink) btnCopyLink.addEventListener("click", () => {
    if (!NET.code) return;
    const link = buildInviteLink(NET.code);
    copyTextSafe(link).then(() => {
      NET.status = "¡Link de invitación copiado! Envíalo por WhatsApp o Discord.";
      updateOnlineOverlay();
    });
  });
  if (btnBack) btnBack.addEventListener("click", () => {
    netReset();
    scene = "title";
    updateOnlineOverlay();
  });
  if (input) {
    input.addEventListener("input", () => {
      input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    });
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") { initAudio(); netGuestJoin(input.value); }
      if (e.key === "Escape") { netReset(); scene = "title"; updateOnlineOverlay(); }
    });
  }
}
