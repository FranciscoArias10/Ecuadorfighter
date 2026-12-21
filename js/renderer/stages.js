/* =========================================================
   ECUADORFIGHTER — Render de escenarios y animaciones de fondo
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

/* ---------- Gaviotas / aves volando across the sky ---------- */
const STAGE_BIRDS = [
  { spd: 0.58, y: 68,  sc: 0.95, ph: 0.0,  dir: 1,  off: 40 },
  { spd: 0.46, y: 108, sc: 0.72, ph: 1.7,  dir: 1,  off: 310 },
  { spd: 0.64, y: 86,  sc: 0.85, ph: 3.1,  dir: -1, off: 640 },
  { spd: 0.40, y: 132, sc: 0.62, ph: 4.5,  dir: -1, off: 820 }
];

function drawFlyingBirds(t, alpha = 1, tint = null) {
  const gulls = ASSETS.props && ASSETS.props.gull;
  if (!gulls || !gulls.length) return;
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (const b of STAGE_BIRDS) {
    const fi = Math.floor((t + b.ph * 10) / 7) % gulls.length;
    const im = gulls[fi];
    if (!imgOk(im)) continue;
    const span = W + 120;
    const raw = (b.off + t * b.spd) % span;
    const bx = b.dir > 0 ? raw - 60 : W + 60 - raw;
    const by = b.y + Math.sin(t * 0.045 + b.ph) * 6;
    const dw = Math.round(im.naturalWidth * b.sc);
    const dh = Math.round(im.naturalHeight * b.sc);
    ctx.save();
    ctx.translate(Math.round(bx), Math.round(by));
    ctx.scale(b.dir, 1);
    if (tint) ctx.filter = tint;
    ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
    ctx.filter = "none";
    ctx.restore();
  }
  ctx.restore();
  ctx.imageSmoothingEnabled = prev;
}

/* ---------- Las Peñas: faro giratorio + barco hundiéndose ---------- */
function drawLighthouseBeam(t) {
  const lx = 736, ly = 53;
  // Rotación completa lenta (~8s): barre hacia la izquierda y regresa tras pasar detrás del faro
  const ang = (t * 0.015) % (Math.PI * 2);
  const cos = Math.cos(ang);        // -1 = izquierda (frente al mar), +1 = derecha
  const depth = Math.sin(ang);      // >0 = apunta hacia cámara (más brillante)
  const beamLen = 225 * (0.25 + 0.75 * Math.abs(cos));
  const dir = cos >= 0 ? 1 : -1;
  const spread = 24 + Math.max(0, depth) * 14;
  const a = 0.08 + 0.28 * (0.5 + 0.5 * Math.abs(cos)) * (depth >= -0.2 ? 1 : 0.45);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const g = ctx.createLinearGradient(lx, ly, lx + dir * beamLen, ly - 10);
  g.addColorStop(0, `rgba(255,244,185,${Math.min(0.65, a + 0.25).toFixed(3)})`);
  g.addColorStop(0.35, `rgba(255,220,130,${a.toFixed(3)})`);
  g.addColorStop(1, "rgba(255,210,120,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 5);
  ctx.lineTo(lx + dir * beamLen, ly - spread);
  ctx.lineTo(lx + dir * beamLen, ly + spread * 0.85);
  ctx.lineTo(lx, ly + 5);
  ctx.closePath();
  ctx.fill();

  // Destello en el vidrio del faro (pulsa cuando el foco apunta directo al jugador)
  const flare = Math.max(0, depth) * 0.55 + 0.25;
  const rg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18 + flare * 16);
  rg.addColorStop(0, `rgba(255,252,220,${(0.35 + flare * 0.55).toFixed(3)})`);
  rg.addColorStop(1, "rgba(255,210,90,0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(lx, ly, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSinkingShip(t) {
  const ships = ASSETS.props && ASSETS.props.ship;
  if (!ships || ships.length < 4) return;

  // Ciclo total: 16.5 segundos (~990 frames @ 60fps)
  const cycle = t % 990;
  let fi = 0, sinkY = 0, bob = Math.sin(t * 0.06) * 1.5, alpha = 1, bubbles = false, splash = false;
  let driftX = -124;

  if (cycle < 380) {
    // 0–6.3s: Entra navegando desde completamente fuera de la pantalla (izquierda)
    const k = cycle / 380;
    const ease = 1 - Math.pow(1 - k, 2.2) * 0.35 - (1 - k) * 0.65;
    driftX = -124 + ease * 342; // -124 → 218
    fi = 0;
  } else if (cycle < 460) {
    // 6.3–7.7s: Llega y frena suavemente frente al cerro Santa Ana
    const k = (cycle - 380) / 80;
    driftX = 218 + k * 4;
    fi = 0;
  } else if (cycle < 570) {
    // 7.7–9.5s: Empieza a inclinarse hacia la proa
    fi = 1;
    bob = Math.sin(t * 0.14) * 2.0;
    driftX = 222;
    sinkY = ((cycle - 460) / 110) * 5;
    splash = true;
  } else if (cycle < 680) {
    // 9.5–11.3s: Medio hundido, agua entrando por cubierta
    fi = 2;
    bob = Math.sin(t * 0.2) * 1.5;
    driftX = 223;
    sinkY = 5 + ((cycle - 570) / 110) * 8;
    splash = true; bubbles = true;
  } else if (cycle < 790) {
    // 11.3–13.2s: Sólo asoman la popa y los mástiles
    fi = 3;
    bob = 0;
    driftX = 224;
    const k = (cycle - 680) / 110;
    sinkY = 13 + k * 28;
    alpha = Math.max(0, 1 - Math.max(0, (k - 0.55) / 0.45));
    bubbles = true; splash = true;
  } else if (cycle < 900) {
    // 13.2–15.0s: Burbujas en la superficie donde se hundió
    fi = -1;
    bubbles = true;
  } else {
    // 15.0–16.5s: Breve pausa antes de que llegue otro barco desde afuera
    fi = -1;
  }

  const waterY = 324;
  if (fi >= 0 && imgOk(ships[fi])) {
    const im = ships[fi];
    const baseY = 250 + sinkY + bob;
    // Reflejo tenue en el agua (debajo de la línea de flotación)
    if (alpha > 0.2 && fi <= 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, waterY - 2, 380, 32);
      ctx.clip();
      ctx.globalAlpha = 0.24 * alpha;
      ctx.translate(driftX, waterY * 2 - 4);
      ctx.scale(1, -0.45);
      ctx.drawImage(im, 0, baseY - waterY);
      ctx.restore();
    }
    // Recorte limpio a la línea del agua y borde izquierdo (entra desde x = -124)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 210, 380, waterY - 210 + 6);
    ctx.clip();
    ctx.globalAlpha = alpha;
    const prev = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, Math.round(driftX), Math.round(baseY));
    ctx.imageSmoothingEnabled = prev;
    ctx.restore();
    // Re-dibuja el poste del farol izquierdo encima del barco y su reflejo para profundidad real
    const bgIm = ASSETS.stages.las_penas;
    if (imgOk(bgIm)) {
      ctx.drawImage(bgIm, 68, 246, 10, 114, 68, 246, 10, 114);
    }
  }

  // Salpicaduras y burbujas pixel-art sobre el río Guayas
  if (splash || bubbles) {
    ctx.save();
    const count = splash ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const seed = (i * 37 + Math.floor(t / 4) * 13) % 100;
      const bx = 226 + (seed / 100) * 86;
      const by = waterY - 2 + Math.sin(t * 0.25 + i * 1.4) * 3;
      const sz = 2 + (seed % 3);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.85)" : "rgba(180,235,255,0.7)";
      ctx.fillRect(Math.round(bx), Math.round(by - (splash ? Math.abs(Math.sin(t * 0.18 + i)) * 9 : 0)), sz, sz);
    }
    ctx.restore();
  }
}

/* ---------- Centro Histórico: parpadeo y apagón en El Panecillo ---------- */
function drawCentroLights(t) {
  // Ciclo de apagón (~16s = 960 frames): normal -> parpadeo -> apagón parcial -> regresa
  const cyc = t % 960;
  let dim = 0;
  if (cyc >= 420 && cyc < 490) {
    // Parpadeo errático antes del corte
    dim = Math.sin(t * 1.15) > 0.15 ? 0.52 : 0.08;
  } else if (cyc >= 490 && cyc < 680) {
    // ¡Apagón! El Panecillo y varias casas quedan a oscuras
    dim = 0.72;
  } else if (cyc >= 680 && cyc < 740) {
    // La luz regresa parpadeando
    dim = Math.sin(t * 0.9) > -0.1 ? 0.45 : 0.0;
  }

  // Halo suave respirando cuando sí hay luz
  const vx = 714, vy = 94;
  if (dim < 0.35) {
    const pulse = 0.06 + Math.sin(t * 0.05) * 0.04;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const rg = ctx.createRadialGradient(vx, vy, 12, vx, vy, 86);
    rg.addColorStop(0, `rgba(205,230,255,${pulse.toFixed(3)})`);
    rg.addColorStop(1, "rgba(160,200,255,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(vx, vy, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Apagón sobre la Virgen de El Panecillo y la loma + destello sutil en plaza
  if (dim > 0.02) {
    ctx.save();
    // Oscurece el halo de la Virgen (como si apagaran los reflectores)
    const og = ctx.createRadialGradient(vx, vy, 8, vx, vy, 100);
    og.addColorStop(0, `rgba(18,20,42,${(dim * 0.85).toFixed(3)})`);
    og.addColorStop(0.65, `rgba(18,20,42,${(dim * 0.65).toFixed(3)})`);
    og.addColorStop(1, "rgba(18,20,42,0)");
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(vx, vy, 100, 0, Math.PI * 2);
    ctx.fill();

    // Tinte de corte eléctrico suave en las ventanas/fachadas (sin tapar a los peleadores)
    ctx.fillStyle = `rgba(10,12,28,${(dim * 0.34).toFixed(3)})`;
    ctx.fillRect(0, 0, W, GY - 48);

    // Algunas ventanitas de la loma parpadean en blanco (linternas/celulares en el apagón)
    if (cyc >= 500 && cyc < 670) {
      for (let i = 0; i < 6; i++) {
        const blink = Math.sin(t * 0.09 + i * 2.1) > 0.35;
        if (!blink) continue;
        ctx.fillStyle = "rgba(255,235,160,0.85)";
        const wx = 665 + i * 26;
        const wy = 198 + ((i * 19) % 34);
        ctx.fillRect(wx, wy, 3, 3);
      }
    }
    ctx.restore();
  }
}

function drawStageImg(key) {
  const im = ASSETS.stages[key];
  if (!imgOk(im)) return false;
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, 0, 0, W, H);
  if (key === "las_penas") {
    drawFlyingBirds(frameN, 0.92, "brightness(1.0) sepia(0.28)");
    drawLighthouseBeam(frameN);
    drawSinkingShip(frameN);
  } else if (key === "centro_historico") {
    drawFlyingBirds(frameN * 0.85, 0.55, "brightness(0.45)");
    drawCentroLights(frameN);
  } else if (key === "carondelet" || key === "mitad_del_mundo") {
    drawFlyingBirds(frameN * 0.9, 0.82);
  }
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
