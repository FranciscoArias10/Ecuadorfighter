/* =========================================================
   ECUADORFIGHTER — Motor de juego, rondas y escenas
   ========================================================= */
"use strict";

const G = {
  mode: MODES.CPU,
  f: [null, null],
  proj: [],
  parts: [],
  stage: 0,
  round: 1,
  wins: [0, 0],
  timer: 0,
  phase: "intro",
  phaseT: 0,
  hitstop: 0,
  shake: 0,
  freeze: null,
  ann: null,
  slow: 0,
  combo: [{ n: 0, t: 0 }, { n: 0, t: 0 }],
  roundWinner: -1,
  matchWinner: -1,
  paused: false,
  pauseIdx: 0,
  pauseTab: 0,
  trDummy: 0,
  trLastHit: 0,
  trHealT: 0
};

let scene = "title";
let frameN = 0;
let titleIdx = 0;
const SEL = { c: [0, 4], done: [false, false], t: 0 };
const STG = { idx: 0 };
const RES = { t: 0, idx: 0 };
let prevs = [];
let lineup = [];

/* ---------- anuncios y rondas ---------- */
function announce(text, dur = 60, size = 90, col = "#ffd23f") {
  G.ann = { text, t: 0, dur, size, col };
}

function startMatch() {
  G.f = [new Fighter(CHARS[SEL.c[0]], 0), new Fighter(CHARS[SEL.c[1]], 1)];
  G.wins = [0, 0];
  G.round = 1;
  scene = "fight";
  if (G.mode === MODES.ONLINE && NET.isHost) {
    netSend({ type: "start", c: SEL.c, stg: G.stage });
  }
  startRound();
}

function startRound() {
  stopAllClips();
  for (const f of G.f) f.reset();
  G.proj = []; G.parts = []; G.timer = 99 * 60;
  G.phaseT = 0; G.hitstop = 0; G.freeze = null; G.slow = 0;
  G.roundWinner = -1; G.paused = false; G.pauseTab = 0;
  G.combo = [{ n: 0, t: 0 }, { n: 0, t: 0 }];
  G.trLastHit = 0; G.trHealT = 0;
  if (G.mode === MODES.TRAINING) {
    G.phase = "fight";
    for (const f of G.f) f.meter = 100;
    announce("ENTRENAMIENTO", 48, 70, "#6ef2ff");
  } else {
    G.phase = "intro";
    announce(G.round === 3 ? "RONDA FINAL" : "RONDA " + G.round, 60, 84, "#ffffff");
    if (G.mode !== MODES.ONLINE || NET.isHost) say(G.round === 3 ? "Ronda final" : "Ronda " + G.round);
  }
}

function onKO(loser) {
  if (G.phase !== "fight") return;
  G.phase = "ko"; G.phaseT = 0; G.slow = 60; G.shake = 18;
  G.roundWinner = loser.side ^ 1;
  announce("K.O.", 110, 130, "#ff3b3b");
  SFX.ko();
  say("¡K.O.!");
}

function timeUp() {
  G.phase = "ko"; G.phaseT = 30;
  const [a, b] = G.f;
  G.roundWinner = a.hp > b.hp ? 0 : (b.hp > a.hp ? 1 : -1);
  announce("¡TIEMPO!", 90, 96, "#ffd23f");
  say("¡Tiempo!");
}

function endRound() {
  if (G.roundWinner >= 0) G.wins[G.roundWinner]++;
  else { G.wins[0]++; G.wins[1]++; }
  if (G.wins[0] >= 2 || G.wins[1] >= 2 || G.round >= 5) {
    G.matchWinner = G.wins[0] > G.wins[1] ? 0 : (G.wins[1] > G.wins[0] ? 1 : -1);
    scene = "result"; RES.t = 0; RES.idx = 0;
    if (G.matchWinner >= 0) say("Gana " + G.f[G.matchWinner].def.name);
    SFX.confirm();
  } else {
    G.round++;
    startRound();
  }
}

function pauseOpts() {
  if (G.mode === MODES.ONLINE && !NET.isHost) {
    return ["CONTINUAR", "CONTROLES", "SALIR AL MENÚ"];
  }
  return ["CONTINUAR", "CONTROLES", "REINICIAR PELEA", "ELEGIR PERSONAJES", "MENÚ PRINCIPAL"];
}

function handlePauseInput(n) {
  const opts = pauseOpts();
  if (n.left || n.right) { G.pauseTab ^= 1; SFX.select(); return; }
  if (G.pauseTab === 1) {
    if (n.ok || n.back) { G.pauseTab = 0; SFX.select(); }
    return;
  }
  if (n.up)   { G.pauseIdx = (G.pauseIdx + opts.length - 1) % opts.length; SFX.select(); }
  if (n.down) { G.pauseIdx = (G.pauseIdx + 1) % opts.length; SFX.select(); }
  if (n.back) { G.paused = false; G.pauseTab = 0; SFX.select(); return; }
  if (n.ok) {
    const choice = opts[G.pauseIdx];
    SFX.confirm();
    if (choice === "CONTROLES") { G.pauseTab = 1; return; }
    G.paused = false;
    G.pauseTab = 0;
    if (choice === "REINICIAR PELEA") startMatch();
    else if (choice === "ELEGIR PERSONAJES") { stopAllClips(); goSelect(); }
    else if (choice === "MENÚ PRINCIPAL" || choice === "SALIR AL MENÚ") { stopAllClips(); netReset(); scene = "title"; updateOnlineOverlay(); }
  }
}

/* ---------- actualización de pelea ---------- */
function updateFight() {
  const n = navAll();
  // Invitado online: puede pausar localmente (ej. ver controles) sin desconectarse
  if (G.mode === MODES.ONLINE && !NET.isHost) {
    if (G.paused) {
      handlePauseInput(n);
      updateParts();
      return;
    }
    if (tap(["Escape"])) { G.paused = true; G.pauseIdx = 0; G.pauseTab = 0; SFX.select(); return; }
    sendGuestInput();
    updateParts();
    return;
  }

  if (G.paused) {
    handlePauseInput(n);
    return;
  }
  if (tap(["Escape"]) && G.phase !== "ko") { G.paused = true; G.pauseIdx = 0; G.pauseTab = 0; SFX.select(); return; }

  if (G.mode === MODES.TRAINING) {
    if (tap(["Digit1"])) { G.trDummy = 0; SFX.select(); }
    if (tap(["Digit2"])) { G.trDummy = 1; SFX.select(); }
    if (tap(["Digit3"])) { G.trDummy = 2; SFX.select(); }
    if (tap(["Digit4"])) { G.trDummy = 3; SFX.select(); }
    if (tap(["KeyR"])) { startRound(); SFX.confirm(); return; }
  }

  G.phaseT++;
  if (G.ann && ++G.ann.t > G.ann.dur) G.ann = null;
  for (const c of G.combo) if (c.t > 0) c.t--;
  for (const f of G.f) if (f.dispHp > f.hp) f.dispHp = Math.max(f.hp, f.dispHp - Math.max(2, (f.dispHp - f.hp) * 0.05));
  if (G.freeze) {
    if (--G.freeze.t <= 0) G.freeze = null;
    else { if (G.mode === MODES.ONLINE && NET.isHost) sendHostSnapshot(); return; }
  }
  if (G.hitstop > 0) {
    G.hitstop--;
    if (G.mode === MODES.ONLINE && NET.isHost) sendHostSnapshot();
    return;
  }
  let sim = true;
  if (G.slow > 0) { G.slow--; sim = G.slow % 3 === 0; }
  if (G.phase === "intro") {
    if (G.phaseT === 62) { announce("¡PELEA!", 45, 110, "#ffd23f"); say("¡Pelea!"); }
    if (G.phaseT >= 100) { G.phase = "fight"; G.phaseT = 0; }
  } else if (G.phase === "fight") {
    if (G.mode !== MODES.TRAINING && --G.timer <= 0) { G.timer = 0; timeUp(); }
  } else if (G.phase === "ko") {
    if (G.phaseT === 90 && G.roundWinner >= 0) {
      const w = G.f[G.roundWinner];
      w.move = null; w.vx = 0; w.force("win");
    }
    if (G.phaseT >= 210) endRound();
  }
  if (!sim) return;

  const [a, b] = G.f;
  const live = G.phase === "fight";
  const ia = live ? (G.mode === MODES.CPU || G.mode === MODES.TRAINING || G.mode === MODES.ONLINE ? orObj(pad(0), pad(1)) : pad(0)) : EMPTY;
  let ib = EMPTY;
  if (live) {
    if (G.mode === MODES.LOCAL_VS) ib = pad(1);
    else if (G.mode === MODES.ONLINE) ib = consumeRemoteInput();
    else if (G.mode === MODES.TRAINING) {
      if (G.trDummy === 1) ib = Object.assign({}, EMPTY, { down: true });
      else if (G.trDummy === 2) ib = Object.assign({}, EMPTY, { left: b.facing > 0, right: b.facing < 0 });
      else if (G.trDummy === 3) ib = aiInput(b, a);
    } else ib = aiInput(b, a);
  }
  a.update(ia, b);
  b.update(ib, a);

  if (G.mode === MODES.TRAINING) {
    if (a.state !== "attack") a.meter = 100;
    if (b.state !== "attack") b.meter = 100;
    if (G.trHealT > 0) G.trHealT--;
    else {
      if (a.hp < MAXHP && a.state !== "hit") { a.hp = Math.min(MAXHP, a.hp + 25); a.dispHp = a.hp; }
      if (b.hp < MAXHP && b.state !== "hit") { b.hp = Math.min(MAXHP, b.hp + 25); b.dispHp = b.hp; }
    }
  }
  separate(a, b);
  updateProj();
  updateParts();
  if (G.mode === MODES.ONLINE && NET.isHost) sendHostSnapshot();
}

/* ---------- navegación de menús ---------- */
function goSelect() {
  scene = "select";
  SEL.done = [false, false];
  SEL.t = 0;
  updateOnlineOverlay();
}

function moveCursor(i, e) {
  let c = SEL.c[i];
  let col = c % 4;
  let row = c >> 2;
  if (e.left)  { col = (col + 3) % 4; SFX.select(); }
  if (e.right) { col = (col + 1) % 4; SFX.select(); }
  if (e.up || e.down) { row ^= 1; SFX.select(); }
  SEL.c[i] = row * 4 + col;
}

const TITLE_OPTS = [
  { label: "1 JUGADOR  vs  CPU", mode: MODES.CPU },
  { label: "VS LOCAL (MISMA PC)", mode: MODES.LOCAL_VS },
  { label: "VS ONLINE (CÓDIGO)", mode: "online" },
  { label: "ENTRENAMIENTO", mode: MODES.TRAINING },
  { label: "CONTROLES", mode: "controls" }
];

function updTitle() {
  const n = navAll();
  const len = TITLE_OPTS.length;
  if (n.up)   { titleIdx = (titleIdx + len - 1) % len; SFX.select(); }
  if (n.down) { titleIdx = (titleIdx + 1) % len; SFX.select(); }
  if (n.ok) {
    SFX.confirm();
    const opt = TITLE_OPTS[titleIdx];
    if (opt.mode === "controls") scene = "controls";
    else if (opt.mode === "online") { scene = "online"; NET.error = ""; NET.status = ""; updateOnlineOverlay(); }
    else { G.mode = opt.mode; goSelect(); }
  }
}

function updOnline() {
  if (tap(["Escape"])) { netReset(); scene = "title"; updateOnlineOverlay(); }
}

function updControls() {
  const n = navAll();
  if (n.ok || n.back) { scene = "title"; SFX.select(); }
}

function updSelect() {
  if (G.mode === MODES.ONLINE) {
    if (NET.isHost) {
      const n = navAll();
      if (n.back) { SFX.select(); if (SEL.done[0]) SEL.done[0] = false; else { netReset(); scene = "title"; updateOnlineOverlay(); return; } }
      else if (!SEL.done[0]) {
        moveCursor(0, n);
        if (n.ok) { SEL.done[0] = true; SFX.confirm(); say(CHARS[SEL.c[0]].name); }
      }
      sendLobbyState();
      if (SEL.done[0] && SEL.done[1]) { if (++SEL.t > 45) { scene = "stage"; sendLobbyState(); } }
      else SEL.t = 0;
    } else {
      const n = navAll();
      if (n.back) {
        if (SEL.done[1]) { SEL.done[1] = false; netSend({ type: "back_sel" }); }
        else { netReset(); scene = "title"; updateOnlineOverlay(); return; }
      } else if (!SEL.done[1]) {
        const before = SEL.c[1];
        moveCursor(1, n);
        if (before !== SEL.c[1] || n.ok) {
          if (n.ok) { SEL.done[1] = true; SFX.confirm(); say(CHARS[SEL.c[1]].name); }
          netSend({ type: "sel", c: SEL.c[1], done: SEL.done[1] });
        }
      }
    }
  } else if (G.mode === MODES.CPU || G.mode === MODES.TRAINING) {
    const n = navAll();
    const i = SEL.done[0] ? 1 : 0;
    if (n.back) { SFX.select(); if (SEL.done[1]) SEL.done[1] = false; else if (SEL.done[0]) SEL.done[0] = false; else { scene = "title"; return; } }
    else if (!SEL.done[1]) { moveCursor(i, n); if (n.ok) { SEL.done[i] = true; SFX.confirm(); say(CHARS[SEL.c[i]].name); } }
    if (SEL.done[0] && SEL.done[1]) { if (++SEL.t > 45) scene = "stage"; } else SEL.t = 0;
  } else {
    if (tap(["Escape", "Backspace"])) { SFX.select(); if (SEL.done[0] || SEL.done[1]) SEL.done = [false, false]; else { scene = "title"; return; } }
    for (let i = 0; i < 2; i++) {
      const n = nav(i);
      if (!SEL.done[i]) { moveCursor(i, n); if (n.ok) { SEL.done[i] = true; SFX.confirm(); say(CHARS[SEL.c[i]].name); } }
    }
    if (SEL.done[0] && SEL.done[1]) { if (++SEL.t > 45) scene = "stage"; } else SEL.t = 0;
  }
  for (let i = 0; i < 2; i++) {
    if (prevs[i].def !== CHARS[SEL.c[i]]) prevs[i].def = CHARS[SEL.c[i]];
    prevs[i].t++;
    prevs[i].state = SEL.done[i] ? "win" : "select";
  }
}

function updStage() {
  if (G.mode === MODES.ONLINE && !NET.isHost) {
    if (tap(["Escape"])) { netReset(); scene = "title"; updateOnlineOverlay(); }
    return;
  }
  const n = navAll();
  if (n.left)  { STG.idx = (STG.idx + 3) % 4; SFX.select(); if (G.mode === MODES.ONLINE) sendLobbyState(); }
  if (n.right) { STG.idx = (STG.idx + 1) % 4; SFX.select(); if (G.mode === MODES.ONLINE) sendLobbyState(); }
  if (n.back)  { SFX.select(); SEL.done[1] = false; if (G.mode === MODES.LOCAL_VS) SEL.done = [false, false]; scene = "select"; if (G.mode === MODES.ONLINE) sendLobbyState(); return; }
  if (n.ok)    { SFX.confirm(); G.stage = STG.idx; startMatch(); }
}

function updResult() {
  if (G.mode === MODES.ONLINE && !NET.isHost) {
    if (tap(["Escape"])) { netReset(); scene = "title"; updateOnlineOverlay(); }
    return;
  }
  RES.t++;
  const n = navAll();
  for (const f of G.f) f.t++;
  if (RES.t < 40) return;
  if (n.up || n.down || n.left || n.right) { RES.idx ^= 1; SFX.select(); }
  if (n.ok) {
    SFX.confirm();
    if (RES.idx === 0) startMatch();
    else { goSelect(); if (G.mode === MODES.ONLINE) sendLobbyState(); }
  }
  if (n.back) { SFX.select(); goSelect(); if (G.mode === MODES.ONLINE) sendLobbyState(); }
  if (G.mode === MODES.ONLINE && NET.isHost) sendHostSnapshot();
}
