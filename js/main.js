/* =========================================================
   ECUADORFIGHTER — Bootstrap, entrada y bucle principal
   ========================================================= */
"use strict";

const cv = document.getElementById("game-canvas");
const ctx = cv.getContext("2d");
let K = 1;

function resize() {
  const s = Math.min(innerWidth / W, innerHeight / H);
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
  return {
    left: held(m.left), right: held(m.right), up: held(m.up), down: held(m.down),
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
addEventListener("keydown", (e) => {
  if (scene === "online" && document.activeElement && document.activeElement.id === "room-code-input") return;
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true;
  if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
  initAudio();
});
addEventListener("keyup", (e) => { keys[e.code] = false; });
addEventListener("blur", () => { for (const k in keys) keys[k] = false; });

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
updateOnlineOverlay();
requestAnimationFrame(frame);
