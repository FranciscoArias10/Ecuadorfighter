/* =========================================================
   ECUADORFIGHTER — Render de escenarios y banderas animadas
   ========================================================= */
"use strict";

function drawWavingFlags(key, t) {
  const list = FLAG_IMGS[key];
  if (!list) return;
  for (const fl of list) {
    if (!imgOk(fl.im)) continue;
    const sw = 2;
    const cols = Math.ceil(fl.w / sw);
    for (let i = 0; i < cols; i++) {
      const sx = i * sw;
      const cw = Math.min(sw, fl.w - sx);
      const pin = i / Math.max(1, cols - 1);
      const wave = Math.sin(t * 0.14 - i * 0.52 + fl.phase);
      const dy = Math.round(wave * fl.amp * pin);
      ctx.drawImage(fl.im, sx, 0, cw, fl.h, fl.x + sx, fl.y + dy, cw, fl.h);
    }
  }
}

function drawStageImg(key) {
  const im = ASSETS.stages[key];
  if (!imgOk(im)) return false;
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, 0, 0, W, H);
  drawWavingFlags(key, frameN);
  ctx.imageSmoothingEnabled = prev;
  return true;
}

/* ---------- fallbacks procedurales si falta alguna imagen ---------- */
function sky(c1, c2, c3) { const g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, c1); g.addColorStop(0.6, c2); g.addColorStop(1, c3); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function mountains(pts, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (const [x, y] of pts) ctx.lineTo(x, y); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); }
function floor(c1, c2, lc) {
  const g = ctx.createLinearGradient(0, GY - 50, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(0, GY - 48, W, H - GY + 48);
  ctx.strokeStyle = lc; ctx.lineWidth = 1.5;
  for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 55, GY - 48); ctx.lineTo(W / 2 + i * 130, H); ctx.stroke(); }
}

function stCarondelet() { if (drawStageImg("carondelet")) return; sky("#4a9be8", "#a8d4ff", "#e3f1ff"); floor("#bdb5a6", "#8a8174", "rgba(0,0,0,.12)"); }
function stPenas()      { if (drawStageImg("las_penas")) return; sky("#2a2f6b", "#ff7b5c", "#ffc27a"); floor("#c9a27a", "#8c6a4c", "rgba(0,0,0,.14)"); }
function stQuito()      { if (drawStageImg("centro_historico")) return; sky("#2b1d4f", "#d2597a", "#ffb36b"); floor("#6e655c", "#3f3934", "rgba(0,0,0,.25)"); }
function stMitad()      { if (drawStageImg("mitad_del_mundo")) return; sky("#3d8fe0", "#9fd0ff", "#e8f6ff"); floor("#d6c194", "#a8915f", "rgba(0,0,0,.08)"); }

const STAGES = [
  { name: "PALACIO DE CARONDELET", city: "Quito", draw: stCarondelet },
  { name: "LAS PEÑAS", city: "Guayaquil", draw: stPenas },
  { name: "CENTRO HISTÓRICO", city: "Quito · El Panecillo", draw: stQuito },
  { name: "MITAD DEL MUNDO", city: "San Antonio de Pichincha", draw: stMitad }
];
