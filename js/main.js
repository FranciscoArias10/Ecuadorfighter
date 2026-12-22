/* =========================================================
   ECUADORFIGHTER — Bootstrap, entrada y bucle principal
   ========================================================= */
"use strict";

const cv = document.getElementById("game-canvas");
const ctx = cv.getContext("2d");
let K = 1;

function resize() {
  const vw = (window.visualViewport && window.visualViewport.width) || innerWidth;
  const vh = (window.visualViewport && window.visualViewport.height) || innerHeight;
  const s = Math.min(vw / W, vh / H);
  const d = window.devicePixelRatio || 1;
  cv.style.width = W * s + "px";
  cv.style.height = H * s + "px";
  cv.width = Math.round(W * s * d);
  cv.height = Math.round(H * s * d);
  K = cv.width / W;
}

const keys = {};
const pressed = {};
const held = (l) => l.some((c) => keys[c]);
const tap = (l) => l.some((c) => pressed[c]);

function pad(i) {
  const m = MAP[i];
  const td = i === 0 && typeof TOUCH_DIR !== "undefined" ? TOUCH_DIR : EMPTY;
  return {
    left: held(m.left) || !!td.left,
    right: held(m.right) || !!td.right,
    up: held(m.up) || !!td.up,
    down: held(m.down) || !!td.down,
    p: tap(m.p), k: tap(m.k), s: tap(m.s), x: tap(m.x)
  };
}

function nav(i) {
  const m = MAP[i];
  return {
    left: tap(m.left), right: tap(m.right), up: tap(m.up), down: tap(m.down),
    ok: tap(m.ok), back: tap(["Escape", "Backspace"])
  };
}

function navAll() {
  return orObj(nav(0), nav(1));
}

addEventListener("resize", resize);
if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
addEventListener("keydown", (e) => {
  if (scene === "online" && document.activeElement && document.activeElement.id === "room-code-input") return;
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true;
  if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
  initAudio();
});
addEventListener("keyup", (e) => { keys[e.code] = false; });
addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
// Desbloquea la música al primer clic/toque en cualquier parte (incluye menú online y móvil)
for (const ev of ["pointerdown", "mousedown", "touchstart", "click"]) {
  addEventListener(ev, () => initAudio(), { capture: true, passive: true });
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !AUDIO_MUTED && typeof syncBGM === "function") syncBGM(scene, true);
});

function canvasPos(e) {
  const r = cv.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}

function inBox(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

cv.addEventListener("mousemove", (e) => {
  if (scene !== "title") { cv.style.cursor = "default"; return; }
  const p = canvasPos(e);
  let hit = inBox(p, TITLE_MUTE_BTN) || inBox(p, TITLE_FS_BTN);
  for (let i = 0; i < TITLE_OPTS.length; i++) {
    const yy = TITLE_MENU_Y + i * TITLE_MENU_STEP;
    if (p.x >= TITLE_MENU_X - 10 && p.x <= TITLE_MENU_X + TITLE_MENU_W + 12 && p.y >= yy - 20 && p.y <= yy + 20) {
      if (titleIdx !== i) { titleIdx = i; SFX.select(); }
      hit = true;
      break;
    }
  }
  cv.style.cursor = hit ? "pointer" : "default";
});

cv.addEventListener("click", (e) => {
  if (scene !== "title") return;
  initAudio();
  const p = canvasPos(e);
  if (inBox(p, TITLE_MUTE_BTN)) { toggleMute(); return; }
  if (inBox(p, TITLE_FS_BTN)) {
    try {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen();
      else document.exitFullscreen();
    } catch (err) {}
    return;
  }
  for (let i = 0; i < TITLE_OPTS.length; i++) {
    const yy = TITLE_MENU_Y + i * TITLE_MENU_STEP;
    if (p.x >= TITLE_MENU_X - 10 && p.x <= TITLE_MENU_X + TITLE_MENU_W + 12 && p.y >= yy - 20 && p.y <= yy + 20) {
      titleIdx = i;
      SFX.confirm();
      const opt = TITLE_OPTS[i];
      if (opt.mode === "controls") scene = "controls";
      else if (opt.mode === "online") { scene = "online"; NET.error = ""; NET.status = ""; updateOnlineOverlay(); }
      else { G.mode = opt.mode; goSelect(); }
      return;
    }
  }
});

function step() {
  frameN++;
  switch (scene) {
    case "title":    updTitle(); break;
    case "online":   updOnline(); break;
    case "controls": updControls(); break;
    case "select":   updSelect(); break;
    case "stage":    updStage(); break;
    case "fight":    updateFight(); break;
    case "result":   updResult(); break;
  }
  for (const k in pressed) delete pressed[k];
  if (typeof syncBGM === "function") syncBGM(scene);
  if (typeof updateTouchUI === "function") updateTouchUI();
}

function render() {
  ctx.setTransform(K, 0, 0, K, 0, 0);
  ctx.clearRect(0, 0, W, H);
  switch (scene) {
    case "title":    drawTitle(); break;
    case "online":   drawOnlineLobby(); break;
    case "controls": drawControls(); break;
    case "select":   drawSelect(); break;
    case "stage":    drawStageSel(); break;
    case "result":   drawResult(); break;
    case "fight":
      if (G.shake > 0) G.shake *= 0.88;
      if (G.shake < 0.5) G.shake = 0;
      ctx.save();
      if (G.shake) ctx.translate(rand(-G.shake, G.shake), rand(-G.shake, G.shake));
      drawFightScene();
      ctx.restore();
      drawHUD();
      if (G.ann) {
        const a = G.ann, k = Math.min(1, a.t / 8);
        ctx.save();
        ctx.translate(480, 230);
        const sc = lerp(2.2, 1, k);
        ctx.scale(sc, sc);
        ctx.globalAlpha = a.t > a.dur - 10 ? Math.max(0, (a.dur - a.t) / 10) : 1;
        txt(a.text, 0, 0, a.size, a.col, "center", "#000");
        ctx.restore();
      }
      if (G.paused) drawPause();
      break;
  }
}

let last = performance.now();
let acc = 0;

function frame(now) {
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= 1000 / 60) {
    step();
    acc -= 1000 / 60;
  }
  render();
  requestAnimationFrame(frame);
}

/* ---------- inicialización ---------- */
resize();
initAssets();
prevs = [dummy(CHARS[0], 1), dummy(CHARS[4], -1)];
lineup = CHARS.map((c, i) => dummy(c, i < 4 ? 1 : -1));
bindOnlineUI();
if (typeof bindTouchControls === "function") bindTouchControls();
updateOnlineOverlay();
checkUrlRoomInvite();
if (typeof syncBGM === "function") syncBGM(scene, true);
requestAnimationFrame(frame);
