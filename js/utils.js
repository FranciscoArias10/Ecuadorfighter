/* =========================================================
   ECUADORFIGHTER — Utilidades matemáticas y dibujo básico
   ========================================================= */
"use strict";

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);

function rng(s) {
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255);
  const g = clamp(((n >> 8) & 255) + amt, 0, 255);
  const b = clamp((n & 255) + amt, 0, 255);
  return "#" + (16777216 + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function rrect(x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

function circ(x, y, r, col, ol = 2.5) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();
  if (ol) {
    ctx.lineWidth = ol;
    ctx.strokeStyle = OUT;
    ctx.stroke();
  }
}

function ell(x, y, rx, ry, col, ol = 2.5, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();
  if (ol) {
    ctx.lineWidth = ol;
    ctx.strokeStyle = OUT;
    ctx.stroke();
  }
}

function txt(s, x, y, size, col = "#fff", align = "center", stroke = "#000", font = '"Tiny5 Duo","Tiny5",Impact,"Arial Black","Segoe UI Symbol",sans-serif') {
  ctx.font = size + "px " + font;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  if (stroke) {
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(3, size / 7);
    ctx.strokeStyle = stroke;
    ctx.strokeText(s, x, y);
  }
  ctx.fillStyle = col;
  ctx.fillText(s, x, y);
}

function orObj(a, b) {
  const r = {};
  for (const k in a) r[k] = a[k] || b[k];
  return r;
}

function dummy(def, facing = 1, state = "idle") {
  return { def, state, stateT: 0, t: (Math.random() * 100) | 0, facing, x: 0, y: 0, vx: 0, move: null, crouching: false, flash: 0 };
}
