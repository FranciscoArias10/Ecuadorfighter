/* =========================================================
   ECUADORFIGHTER — Configuración y constantes globales
   ========================================================= */
"use strict";

const W = 960;
const H = 540;
const GY = 468;
const MAXHP = 1000;
const OUT = "#14110f";

const MODES = {
  CPU: 1,
  LOCAL_VS: 2,
  TRAINING: 3,
  ONLINE: 4
};

const MAP = [
  { left: ["KeyA"], right: ["KeyD"], up: ["KeyW"], down: ["KeyS"], p: ["KeyF"], k: ["KeyG"], s: ["KeyH"], x: ["KeyT"], ok: ["KeyF", "Space"] },
  { left: ["ArrowLeft"], right: ["ArrowRight"], up: ["ArrowUp"], down: ["ArrowDown"], p: ["KeyK", "Numpad1"], k: ["KeyL", "Numpad2"], s: ["Semicolon", "Numpad3"], x: ["KeyO", "Numpad5"], ok: ["KeyK", "Enter", "NumpadEnter"] }
];

const EMPTY = { left: false, right: false, up: false, down: false, p: false, k: false, s: false, x: false };

const CARD_BGS = ["#1f6f43", "#b02424", "#4b5d33", "#22457a", "#1b336b", "#1c8f4d", "#56309c", "#8a3b14"];
