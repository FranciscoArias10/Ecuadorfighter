/* =========================================================
   ECUADORFIGHTER — Controles táctiles para móvil / tablet
   ========================================================= */
"use strict";

const TOUCH_DIR = { left: false, right: false, up: false, down: false };
let TOUCH_ACTIVE = false;
let _lastTouchKey = "";
let _trDummyCycle = 0;

function isTouchDevice() {
  try {
    return (
      "ontouchstart" in window ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
    );
  } catch (e) {
    return false;
  }
}

function setTouchDir(nx, ny, dpadEl) {
  const next = {
    left: nx < -0.32,
    right: nx > 0.32,
    up: ny < -0.32,
    down: ny > 0.32
  };
  // Disparar toques de borde para navegar menús / selección / pausa
  if (next.left && !TOUCH_DIR.left) pressed.ArrowLeft = true;
  if (next.right && !TOUCH_DIR.right) pressed.ArrowRight = true;
  if (next.up && !TOUCH_DIR.up) pressed.ArrowUp = true;
  if (next.down && !TOUCH_DIR.down) pressed.ArrowDown = true;

  TOUCH_DIR.left = next.left;
  TOUCH_DIR.right = next.right;
  TOUCH_DIR.up = next.up;
  TOUCH_DIR.down = next.down;

  if (dpadEl) {
    dpadEl.dataset.left = next.left ? "1" : "0";
    dpadEl.dataset.right = next.right ? "1" : "0";
    dpadEl.dataset.up = next.up ? "1" : "0";
    dpadEl.dataset.down = next.down ? "1" : "0";
    const knob = dpadEl.querySelector(".td-knob");
    if (knob) {
      knob.style.transform = `translate(${Math.round(nx * 26)}px, ${Math.round(ny * 26)}px)`;
    }
  }
}

function bindTouchControls() {
  const root = document.getElementById("touch-controls");
  if (!root) return;

  const enableTouch = () => {
    if (!TOUCH_ACTIVE) {
      TOUCH_ACTIVE = true;
      document.body.classList.add("is-touch");
      updateTouchUI();
    }
  };
  if (isTouchDevice()) enableTouch();
  // Si un usuario de tablet/PC táctil toca la pantalla, activar controles automáticamente
  addEventListener("pointerdown", (e) => {
    initAudio();
    if (e.pointerType === "touch") enableTouch();
  }, { passive: true });

  // Botón para descartar aviso de girar teléfono
  const rotDismiss = document.getElementById("btn-rotate-dismiss");
  if (rotDismiss) {
    rotDismiss.addEventListener("click", () => {
      document.body.classList.add("rotate-dismissed");
    });
  }

  // Cruceta virtual 8 direcciones (multi-touch + diagonales al deslizar)
  const dpad = document.getElementById("touch-dpad");
  if (dpad) {
    let dpadPid = null;
    const handleMove = (e) => {
      const r = dpad.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const rad = r.width * 0.42;
      let dx = (e.clientX - cx) / rad;
      let dy = (e.clientY - cy) / rad;
      const dist = Math.hypot(dx, dy);
      if (dist > 1) { dx /= dist; dy /= dist; }
      if (dist < 0.22) { dx = 0; dy = 0; }
      setTouchDir(dx, dy, dpad);
    };
    const release = (e) => {
      if (dpadPid !== null && e.pointerId !== dpadPid) return;
      dpadPid = null;
      setTouchDir(0, 0, dpad);
    };
    dpad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      initAudio();
      if (dpadPid !== null) return;
      dpadPid = e.pointerId;
      try { dpad.setPointerCapture(e.pointerId); } catch (err) {}
      handleMove(e);
    });
    dpad.addEventListener("pointermove", (e) => {
      if (e.pointerId !== dpadPid) return;
      e.preventDefault();
      handleMove(e);
    });
    dpad.addEventListener("pointerup", release);
    dpad.addEventListener("pointercancel", release);
    dpad.addEventListener("lostpointercapture", release);
  }

  // Botones de acción y menú (usa el mismo mapa `pressed` que teclado)
  root.querySelectorAll("[data-key]").forEach((btn) => {
    const code = btn.dataset.key;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      initAudio();
      pressed[code] = true;
      btn.classList.add("active");
    });
    const off = () => btn.classList.remove("active");
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointercancel", off);
    btn.addEventListener("pointerleave", off);
  });

  // Botones extra (ciclar Dummy en Entrenamiento / silenciar audio)
  const btnDum = document.getElementById("tbtn-dummy");
  if (btnDum) {
    btnDum.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      initAudio();
      _trDummyCycle = (G.trDummy + 1) % 4;
      pressed["Digit" + (_trDummyCycle + 1)] = true;
      btnDum.classList.add("active");
    });
    const off = () => btnDum.classList.remove("active");
    btnDum.addEventListener("pointerup", off);
    btnDum.addEventListener("pointercancel", off);
    btnDum.addEventListener("pointerleave", off);
  }

  const btnMute = document.getElementById("tbtn-mute");
  if (btnMute) {
    btnMute.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      initAudio();
      const muted = toggleMute();
      btnMute.textContent = muted ? "🔇" : "🔊";
    });
  }
}

function updateTouchUI() {
  const root = document.getElementById("touch-controls");
  if (!root || !TOUCH_ACTIVE) return;
  const isFight = scene === "fight" && !G.paused;
  const isTr = G.mode === MODES.TRAINING;
  const key = `${scene}|${G.paused ? 1 : 0}|${isTr ? 1 : 0}|${AUDIO_MUTED ? 1 : 0}`;
  if (key === _lastTouchKey) return;
  _lastTouchKey = key;

  root.dataset.scene = scene;
  root.dataset.paused = G.paused ? "1" : "0";
  root.dataset.training = isTr ? "1" : "0";

  const showPad = scene !== "online" && scene !== "title";
  const showFight = isFight;
  const showMenu = scene === "select" || scene === "stage" || scene === "controls" || scene === "result" || (scene === "fight" && G.paused);

  const dpad = document.getElementById("touch-dpad");
  const acts = document.getElementById("touch-actions");
  const menu = document.getElementById("touch-menu-btns");
  const top = document.getElementById("touch-top");
  const btnR = document.getElementById("tbtn-reset");
  const btnD = document.getElementById("tbtn-dummy");
  const btnM = document.getElementById("tbtn-mute");

  if (dpad) dpad.style.display = showPad ? "flex" : "none";
  if (acts) acts.style.display = showFight ? "grid" : "none";
  if (menu) menu.style.display = showMenu ? "flex" : "none";
  if (top) top.style.display = showFight ? "flex" : "none";
  if (btnR) btnR.style.display = showFight && isTr ? "inline-flex" : "none";
  if (btnD) btnD.style.display = showFight && isTr ? "inline-flex" : "none";
  if (btnM) btnM.textContent = AUDIO_MUTED ? "🔇" : "🔊";
}
