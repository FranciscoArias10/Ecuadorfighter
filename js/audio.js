/* =========================================================
   ECUADORFIGHTER — Audio sintetizado, voz y clips MP3
   ========================================================= */
"use strict";

let AC = null;
let AUDIO_MUTED = false;
let currentBGM = null;
let bgmBlocked = false;
let bgmPending = false;

const BGM_TITLE = new Audio("assets/music/title_pasillo.mp3");
BGM_TITLE.loop = true;
BGM_TITLE.preload = "auto";
BGM_TITLE.volume = 0.42;
const BGM_SELECT = new Audio("assets/music/select_sanjuanito.mp3");
BGM_SELECT.loop = true;
BGM_SELECT.preload = "auto";
BGM_SELECT.volume = 0.46;

function syncBGM(sc, forceRetry = false) {
  let target = null;
  if (!AUDIO_MUTED) {
    if (sc === "title" || sc === "online" || sc === "controls") target = BGM_TITLE;
    else if (sc === "select" || sc === "stage") target = BGM_SELECT;
  }
  if (!forceRetry && target === currentBGM) {
    if (target && target.paused && !bgmBlocked && !bgmPending) forceRetry = true;
    else return;
  }
  if (!forceRetry && bgmBlocked && target === BGM_TITLE && currentBGM === null) return;
  if (bgmPending && target === currentBGM) return;
  if (currentBGM && currentBGM !== target) {
    try { currentBGM.pause(); } catch (e) {}
  }
  currentBGM = target;
  if (target) {
    try {
      bgmPending = true;
      const p = target.play();
      if (p && p.then) {
        p.then(() => {
          bgmPending = false;
          if (AUDIO_MUTED || currentBGM !== target) {
            try { target.pause(); } catch (e) {}
            return;
          }
          bgmBlocked = false;
        }).catch(() => {
          bgmPending = false;
          if (currentBGM === target) currentBGM = null;
          bgmBlocked = true;
        });
      } else {
        bgmPending = false;
        bgmBlocked = false;
      }
    } catch (e) {
      bgmPending = false;
      bgmBlocked = true;
      currentBGM = null;
    }
  } else {
    bgmPending = false;
  }
}

function toggleMute() {
  AUDIO_MUTED = !AUDIO_MUTED;
  if (AUDIO_MUTED) {
    stopAllClips();
    if (currentBGM) { try { currentBGM.pause(); } catch (e) {} currentBGM = null; }
  } else if (typeof scene !== "undefined") {
    bgmBlocked = false;
    syncBGM(scene, true);
  }
  return AUDIO_MUTED;
}

function initAudio() {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
  if (AC && AC.state === "suspended") AC.resume().catch(() => {});
  if (!AUDIO_MUTED && typeof scene !== "undefined") {
    bgmBlocked = false;
    syncBGM(scene, true);
  }
}

function tone(f, d, type = "square", v = 0.12, slide = 0) {
  if (!AC || AUDIO_MUTED) return;
  const t = AC.currentTime;
  const o = AC.createOscillator();
  const g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(AC.destination);
  o.start(t);
  o.stop(t + d);
}

function noise(d, v = 0.3, freq = 1200) {
  if (!AC || AUDIO_MUTED) return;
  const n = Math.floor(AC.sampleRate * d);
  const b = AC.createBuffer(1, n, AC.sampleRate);
  const c = b.getChannelData(0);
  for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource();
  s.buffer = b;
  const f = AC.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = freq;
  const g = AC.createGain();
  g.gain.value = v;
  s.connect(f).connect(g).connect(AC.destination);
  s.start();
}

const SFX = {
  hit()     { noise(0.12, 0.45, 1800); tone(150, 0.1, "square", 0.1, -90); queueNetEv("hit"); },
  heavy()   { noise(0.22, 0.55, 900);  tone(95, 0.22, "sawtooth", 0.14, -50); queueNetEv("heavy"); },
  block()   { tone(950, 0.05, "square", 0.07); noise(0.05, 0.15, 4000); queueNetEv("block"); },
  whoosh()  { noise(0.08, 0.07, 3200); },
  select()  { tone(660, 0.06, "square", 0.08); },
  confirm() { tone(523, 0.08, "square", 0.09); setTimeout(() => tone(784, 0.14, "square", 0.09), 70); },
  special() { tone(260, 0.25, "sawtooth", 0.09, 500); queueNetEv("special"); },
  super()   { tone(180, 0.7, "sawtooth", 0.13, 900); noise(0.5, 0.2, 600); queueNetEv("super"); },
  ko()      { tone(420, 1, "sawtooth", 0.15, -370); noise(0.6, 0.4, 500); queueNetEv("ko"); },
  jump()    { tone(300, 0.08, "triangle", 0.07, 220); },
  thud()    { noise(0.15, 0.35, 400); queueNetEv("thud"); }
};

const DON_DIABLO_AUDIO = new Audio("assets/correa/don_diablo.mp3");
DON_DIABLO_AUDIO.volume = 0.85;
const CORREA_WIN_AUDIO = new Audio("assets/correa/victoria.mp3");
CORREA_WIN_AUDIO.volume = 0.90;
const BUCARAM_BANDIDO_AUDIO = new Audio("assets/bucaram/bandido.mp3");
BUCARAM_BANDIDO_AUDIO.volume = 0.92;
const BUCARAM_LOCO_AUDIO = new Audio("assets/bucaram/loco_ahora.mp3");
BUCARAM_LOCO_AUDIO.volume = 0.90;
const BUCARAM_POBRES_AUDIO = new Audio("assets/bucaram/fuerza_pobres.mp3");
BUCARAM_POBRES_AUDIO.volume = 0.92;
const BUCARAM_ROCK_AUDIO = new Audio("assets/bucaram/rock_carcel.mp3");
BUCARAM_ROCK_AUDIO.volume = 0.86;
const REVISHHH_HUEVAS_1 = new Audio("assets/revishhh/huevas_1.mp3");
REVISHHH_HUEVAS_1.volume = 0.85;
const REVISHHH_HUEVAS_2 = new Audio("assets/revishhh/huevas_2.mp3");
REVISHHH_HUEVAS_2.volume = 0.96;
const LENIN_AUDIO = new Audio("assets/lenin/no_hay_texto.mp3");
LENIN_AUDIO.volume = 0.94;
let huevasToggle = 0;

function playClip(a) {
  if (AUDIO_MUTED) return;
  try {
    a.currentTime = 0;
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}

function stopClip(a) {
  try { a.pause(); a.currentTime = 0; } catch (e) {}
}

function playDonDiablo() { playClip(DON_DIABLO_AUDIO); queueNetEv("don_diablo"); }
function playCorreaWin() { playClip(CORREA_WIN_AUDIO); queueNetEv("correa_win"); }
function playBandido()   { playClip(BUCARAM_BANDIDO_AUDIO); queueNetEv("bandido"); }
function playLocoAhora() { playClip(BUCARAM_LOCO_AUDIO); queueNetEv("bucaram_loco"); }
function playFuerzaPobres() { playClip(BUCARAM_POBRES_AUDIO); queueNetEv("fuerza_pobres"); }
function playRockCarcel() { playClip(BUCARAM_ROCK_AUDIO); queueNetEv("bucaram_rock"); }
function playLenin()     { playClip(LENIN_AUDIO); queueNetEv("lenin_special"); }
function playHuevas() {
  const use2 = (huevasToggle++ % 2) === 1;
  playClip(use2 ? REVISHHH_HUEVAS_2 : REVISHHH_HUEVAS_1);
  queueNetEv(use2 ? "huevas_2" : "huevas_1");
}
function stopAllClips()  {
  stopClip(DON_DIABLO_AUDIO);
  stopClip(CORREA_WIN_AUDIO);
  stopClip(BUCARAM_BANDIDO_AUDIO);
  stopClip(BUCARAM_LOCO_AUDIO);
  stopClip(BUCARAM_POBRES_AUDIO);
  stopClip(BUCARAM_ROCK_AUDIO);
  stopClip(LENIN_AUDIO);
  stopClip(REVISHHH_HUEVAS_1);
  stopClip(REVISHHH_HUEVAS_2);
  queueNetEv("stop_clips");
}
function stopDonDiablo() { stopAllClips(); }

function queueNetEv(ev) {
  if (typeof NET !== "undefined" && NET.active && NET.isHost) NET.ev.push(ev);
}

function playNetEv(ev) {
  if (ev === "don_diablo") playClip(DON_DIABLO_AUDIO);
  else if (ev === "correa_win") playClip(CORREA_WIN_AUDIO);
  else if (ev === "bandido") playClip(BUCARAM_BANDIDO_AUDIO);
  else if (ev === "bucaram_loco") playClip(BUCARAM_LOCO_AUDIO);
  else if (ev === "fuerza_pobres") playClip(BUCARAM_POBRES_AUDIO);
  else if (ev === "bucaram_rock") playClip(BUCARAM_ROCK_AUDIO);
  else if (ev === "lenin_special") playClip(LENIN_AUDIO);
  else if (ev === "huevas_1") playClip(REVISHHH_HUEVAS_1);
  else if (ev === "huevas_2") playClip(REVISHHH_HUEVAS_2);
  else if (ev === "stop_clips") {
    stopClip(DON_DIABLO_AUDIO);
    stopClip(CORREA_WIN_AUDIO);
    stopClip(BUCARAM_BANDIDO_AUDIO);
    stopClip(BUCARAM_LOCO_AUDIO);
    stopClip(BUCARAM_POBRES_AUDIO);
    stopClip(BUCARAM_ROCK_AUDIO);
    stopClip(LENIN_AUDIO);
    stopClip(REVISHHH_HUEVAS_1);
    stopClip(REVISHHH_HUEVAS_2);
  }
  else if (ev === "hit") { noise(0.12, 0.45, 1800); tone(150, 0.1, "square", 0.1, -90); }
  else if (ev === "heavy") { noise(0.22, 0.55, 900); tone(95, 0.22, "sawtooth", 0.14, -50); }
  else if (ev === "block") { tone(950, 0.05, "square", 0.07); noise(0.05, 0.15, 4000); }
  else if (ev === "special") { tone(260, 0.25, "sawtooth", 0.09, 500); }
  else if (ev === "super") { tone(180, 0.7, "sawtooth", 0.13, 900); noise(0.5, 0.2, 600); }
  else if (ev === "ko") { tone(420, 1, "sawtooth", 0.15, -370); noise(0.6, 0.4, 500); }
  else if (ev === "thud") { noise(0.15, 0.35, 400); }
}
