/* =========================================================
   ECUADORFIGHTER — Pantallas arcade, banner, HUD y lobby online
   ========================================================= */
"use strict";

function arcadeBg(t) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#06091e"); bg.addColorStop(0.52, "#0c1a47"); bg.addColorStop(0.68, "#1b2e73");
  bg.addColorStop(0.72, "#101533"); bg.addColorStop(1, "#04060f");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.save();
  const a1 = ctx.createRadialGradient(190, 260, 20, 190, 260, 340); a1.addColorStop(0, "rgba(255,209,0,.22)"); a1.addColorStop(1, "rgba(255,209,0,0)"); ctx.fillStyle = a1; ctx.fillRect(0, 0, W, H);
  const a2 = ctx.createRadialGradient(480, 220, 30, 480, 220, 380); a2.addColorStop(0, "rgba(3,110,235,.28)"); a2.addColorStop(1, "rgba(3,110,235,0)"); ctx.fillStyle = a2; ctx.fillRect(0, 0, W, H);
  const a3 = ctx.createRadialGradient(770, 260, 20, 770, 260, 340); a3.addColorStop(0, "rgba(237,28,36,.22)"); a3.addColorStop(1, "rgba(237,28,36,0)"); ctx.fillStyle = a3; ctx.fillRect(0, 0, W, H);
  const r = rng(42); ctx.fillStyle = "#fff";
  for (let i = 0; i < 55; i++) {
    const sx = r() * W, sy = r() * 320;
    ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 0.04 + i * 1.7));
    ctx.fillRect(sx | 0, sy | 0, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
  ctx.restore();
  const hy = 374;
  ctx.save();
  ctx.strokeStyle = "rgba(80,190,255,.35)"; ctx.lineWidth = 1.5;
  for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 46, hy); ctx.lineTo(W / 2 + i * 145, H); ctx.stroke(); }
  const off = (t * 1.2) % 32;
  for (let i = 0; i < 9; i++) {
    const k = (i * 32 + off) / 288;
    const yy = hy + k * k * (H - hy);
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
  ctx.fillStyle = "#ffd23f"; ctx.fillRect(0, hy - 2, W, 3);
  ctx.fillStyle = "rgba(255,210,63,.22)"; ctx.fillRect(0, hy - 8, W, 16);
  ctx.restore();
  ctx.fillStyle = "rgba(0,0,0,.14)"; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
  const vg = ctx.createRadialGradient(W / 2, H / 2, 180, W / 2, H / 2, 620); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.62)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

function drawGameBanner(cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);
  const pulse = 1 + Math.sin(t * 0.05) * 0.018;
  ctx.scale(pulse, pulse);
  rrect(-360, -62, 720, 118, 16);
  const bg = ctx.createLinearGradient(0, -62, 0, 56);
  bg.addColorStop(0, "#0e1f5e"); bg.addColorStop(0.55, "#09133d"); bg.addColorStop(1, "#04081c");
  ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#ffd23f"; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = "#14110f"; rrect(-364, -66, 728, 126, 18); ctx.stroke();
  ctx.save(); rrect(-352, 32, 704, 16, 4); ctx.clip();
  ctx.fillStyle = "#ffd100"; ctx.fillRect(-352, 32, 352, 16);
  ctx.fillStyle = "#034ea2"; ctx.fillRect(0, 32, 176, 16);
  ctx.fillStyle = "#ed1c24"; ctx.fillRect(176, 32, 176, 16);
  ctx.restore();
  ctx.save(); rrect(-355, -58, 710, 110, 12); ctx.clip();
  const gx = ((t * 5) % 1000) - 500;
  const sg = ctx.createLinearGradient(gx - 60, -60, gx + 60, 60);
  sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,245,180,.22)"); sg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sg; ctx.fillRect(-360, -62, 720, 118); ctx.restore();
  ctx.font = '72px "Tiny5 Duo","Tiny5",Impact,"Arial Black",sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineJoin = "round"; ctx.lineWidth = 14; ctx.strokeStyle = "#090b1d"; ctx.strokeText("ECUADORFIGHTER", 4, -6);
  ctx.lineWidth = 8; ctx.strokeStyle = "#c91a24"; ctx.strokeText("ECUADORFIGHTER", 0, -10);
  const tg = ctx.createLinearGradient(0, -44, 0, 24);
  tg.addColorStop(0, "#fff5a5"); tg.addColorStop(0.45, "#ffd21f"); tg.addColorStop(0.78, "#ff8c1a"); tg.addColorStop(1, "#e6321e");
  ctx.fillStyle = tg; ctx.fillText("ECUADORFIGHTER", 0, -10);
  txt("★", -332, -10, 28, "#ffd23f", "center", "#000", '"Segoe UI Symbol",Arial');
  txt("★", 332, -10, 28, "#ffd23f", "center", "#000", '"Segoe UI Symbol",Arial');
  ctx.restore();
}

function drawTitle() {
  arcadeBg(frameN);
  const lx = [52, 130, 206, 282], rx = [678, 754, 830, 908];
  lineup.forEach((d, i) => { d.t++; d.state = "select"; drawFighter(d, i < 4 ? lx[i] : rx[i - 4], 498, 0.78); });
  drawGameBanner(480, 106, frameN);
  txt("★ EDICIÓN CARONDELET ★", 480, 186, 20, "#9fd8ff", "center", "#000");

  ctx.fillStyle = "rgba(7,12,34,.86)"; rrect(330, 208, 300, 236, 12); ctx.fill();
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3; rrect(330, 208, 300, 236, 12); ctx.stroke();

  TITLE_OPTS.forEach((o, i) => {
    const sel = i === titleIdx;
    const yy = 240 + i * 42;
    if (sel) {
      const mg = ctx.createLinearGradient(344, 0, 616, 0);
      mg.addColorStop(0, "rgba(255,210,63,.35)"); mg.addColorStop(1, "rgba(255,100,20,.25)");
      ctx.fillStyle = mg; rrect(344, yy - 17, 272, 34, 8); ctx.fill();
      ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 2; ctx.stroke();
    }
    const baseCol = o.mode === "online" ? "#7ef59b" : (o.mode === MODES.TRAINING ? "#6ef2ff" : "#fff");
    txt((sel ? "▶ " : "") + o.label, 480, yy, sel ? 24 : 21, sel ? "#ffe46b" : baseCol, "center", "#000");
  });
  if (frameN % 50 < 34) txt("ENTER para iniciar · W/S o ↑/↓ para elegir", 480, 468, 17, "#ffd23f", "center", "#000");
}

function drawOnlineLobby() {
  arcadeBg(frameN);
  // Dos peleadores en silueta/guardia a los extremos del fondo para dar ambiente arcade
  if (lineup && lineup.length >= 2) {
    const a = lineup[0], b = lineup[lineup.length - 1];
    a.t++; b.t++;
    a.state = "select"; b.state = "select";
    const pa = a.facing, pb = b.facing;
    a.facing = 1; b.facing = -1;
    ctx.save();
    ctx.globalAlpha = 0.24;
    drawFighter(a, 78, 500, 1.0);
    drawFighter(b, W - 78, 500, 1.0);
    ctx.restore();
    a.facing = pa; b.facing = pb;
  }
}

function drawControls() {
  arcadeBg(frameN);
  ctx.fillStyle = "rgba(6,10,28,.88)"; rrect(70, 42, 820, 456, 16); ctx.fill();
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3; rrect(70, 42, 820, 456, 16); ctx.stroke();
  txt("CONTROLES", 480, 84, 44, "#ffd23f");
  const rows = [
    ["", "JUGADOR 1", "JUGADOR 2 (Local)"],
    ["Moverse", "A / D", "← / →"],
    ["Saltar", "W", "↑"],
    ["Agacharse", "S", "↓"],
    ["Puño", "F", "K  (Num 1)"],
    ["Patada", "G", "L  (Num 2)"],
    ["Especial", "H", "Ñ  (Num 3)"],
    ["SÚPER 1 / 2", "T  /  T×2 rápido", "O  /  O×2 rápido"],
    ["Bloquear", "mantener atrás", "mantener atrás"]
  ];
  rows.forEach((r, i) => {
    const y = 140 + i * 33;
    const c = i === 0 ? "#9fd8ff" : "#fff";
    txt(r[0], 310, y, i ? 21 : 23, "#ffd23f", "right", "#000");
    txt(r[1], 485, y, 22, c, "center", "#000");
    txt(r[2], 700, y, 22, c, "center", "#000");
  });
  txt("En VS ONLINE ambos usan WASD o Flechas en su propia PC · Entrenamiento: 1-4 Dummy, R Reset", 480, 442, 15, "#6ef2ff", "center", "#000");
  txt("Bloqueo bajo: atrás + abajo · ESC = pausa · ENTER para volver", 480, 470, 16, "#ffd23f", "center", "#000");
}

function drawSelect() {
  arcadeBg(frameN);
  rrect(150, 12, 660, 54, 10); ctx.fillStyle = "#0c1438"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#ffd23f"; ctx.stroke();
  txt("ELIGE TU PELEADOR", 480, 39, 40, "#ffe45e", "center", "#000");
  ctx.fillStyle = "rgba(0,0,0,.62)"; rrect(195, 74, 570, 24, 6); ctx.fill();
  const hint = G.mode === MODES.CPU
    ? (SEL.done[0] ? "Ahora elige a tu RIVAL (CPU) · ENTER" : "J1: WASD/Flechas para mover · ENTER para elegir")
    : G.mode === MODES.TRAINING
      ? (SEL.done[0] ? "Ahora elige el DUMMY de entrenamiento · ENTER" : "ENTRENAMIENTO · Elige tu peleador · ENTER")
      : G.mode === MODES.ONLINE
        ? (NET.isHost ? `ONLINE · Sala ${NET.code} · Tú eres P1 (WASD/Flechas + ENTER)` : `ONLINE · Sala ${NET.code} · Tú eres P2 (WASD/Flechas + ENTER)`)
        : "VS LOCAL · J1: WASD + F   ·   J2: Flechas + K/ENTER";
  txt(hint, 480, 86, 15, "#fff", "center", null);

  for (let i = 0; i < 2; i++) {
    const c = CHARS[SEL.c[i]], x = i ? 842 : 118, col = i ? "#2fa8ff" : "#ff3b3b";
    const glow = i ? "rgba(47,168,255,.28)" : "rgba(255,59,59,.28)";
    const sg = ctx.createLinearGradient(x, 90, x, 420); sg.addColorStop(0, glow); sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x - 52, 90); ctx.lineTo(x + 52, 90); ctx.lineTo(x + 108, 420); ctx.lineTo(x - 108, 420); ctx.closePath(); ctx.fill();
    ell(x, 414, 82, 16, "rgba(0,0,0,.55)", 0);
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, 414, 76, 13, 0, 0, Math.PI * 2); ctx.stroke();
    drawFighter(prevs[i], x, 412, 1.42);
    ctx.fillStyle = "rgba(8,12,32,.88)"; rrect(x - 106, 426, 212, 102, 10); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 3; rrect(x - 106, 426, 212, 102, 10); ctx.stroke();
    ctx.fillStyle = col; rrect(x - 104, 428, 208, 28, 7); ctx.fill();
    txt(c.name, x, 442, 17, "#fff", "center", "#000");
    txt(c.nick, x, 469, 15, "#9fd8ff", "center", "#000");
    txt("ESP: " + c.special.name, x, 485, 13, "#fff", "center", null);
    if (c.super2) {
      txt("S1(T): " + c.super.name, x, 501, 13, "#ffd23f", "center", null);
      txt("S2(T×2): " + c.super2.name, x, 517, 13, "#ff6b6b", "center", null);
    } else {
      txt("SÚPER: " + c.super.name, x, 508, 14, "#ffd23f", "center", null);
    }
  }

  const cw = 104, ch = 120, gx = 480 - 2 * 112 + 4, gy = 138;
  ctx.fillStyle = "rgba(6,10,28,.88)"; rrect(gx - 16, gy - 16, 4 * 112 + 24, 2 * 132 + 18, 12); ctx.fill();
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 4; rrect(gx - 16, gy - 16, 4 * 112 + 24, 2 * 132 + 18, 12); ctx.stroke();
  ctx.strokeStyle = "#0d0d14"; ctx.lineWidth = 2; rrect(gx - 20, gy - 20, 4 * 112 + 32, 2 * 132 + 26, 14); ctx.stroke();
  CHARS.forEach((c, i) => {
    const x = gx + (i % 4) * 112, y = gy + (i >> 2) * 132;
    const cg = ctx.createLinearGradient(x, y, x, y + ch); cg.addColorStop(0, CARD_BGS[i % CARD_BGS.length]); cg.addColorStop(1, "#0c1229");
    ctx.fillStyle = cg; rrect(x, y, cw, ch, 7); ctx.fill();
    ctx.strokeStyle = "#2c3c6e"; ctx.lineWidth = 2; rrect(x, y, cw, ch, 7); ctx.stroke();
    const pd = dummy(c, 1); pd.t = frameN + i * 17; portrait(pd, x, y, cw, ch);
    ctx.fillStyle = "rgba(0,0,0,.78)"; ctx.fillRect(x + 1, y + ch - 22, cw - 2, 21);
    txt(c.name.split(" ").pop(), x + cw / 2, y + ch - 11, 15, "#fff", "center", null);
    for (let p = 0; p < 2; p++) {
      if (SEL.c[p] === i) {
        const col = p ? "#3fa9ff" : "#ff3b3b";
        const blink = SEL.done[p] || frameN % 26 < 18;
        if (blink) {
          const pad = p ? 6 : 2;
          ctx.strokeStyle = col; ctx.lineWidth = 4; rrect(x - pad, y - pad, cw + pad * 2, ch + pad * 2, 9); ctx.stroke();
          const bl = 14; ctx.fillStyle = "#ffd23f";
          ctx.fillRect(x - pad - 1, y - pad - 1, bl, 4); ctx.fillRect(x - pad - 1, y - pad - 1, 4, bl);
          ctx.fillRect(x + cw + pad - bl + 1, y - pad - 1, bl, 4); ctx.fillRect(x + cw + pad - 3, y - pad - 1, 4, bl);
          ctx.fillRect(x - pad - 1, y + ch + pad - 3, bl, 4); ctx.fillRect(x - pad - 1, y + ch + pad - bl + 1, 4, bl);
          ctx.fillRect(x + cw + pad - bl + 1, y + ch + pad - 3, bl, 4); ctx.fillRect(x + cw + pad - 3, y + ch + pad - bl + 1, 4, bl);
        }
        const bx = p ? x + cw - 28 : x + 2;
        ctx.fillStyle = col; rrect(bx, y + 3, 26, 16, 3); ctx.fill();
        txt(p ? (G.mode === MODES.CPU ? "CPU" : G.mode === MODES.TRAINING ? "DUM" : "P2") : "P1", bx + 13, y + 11, 12, "#fff", "center", null);
      }
    }
  });
  if (SEL.done[0] && SEL.done[1]) {
    rrect(350, 432, 260, 64, 12); ctx.fillStyle = "#0c1438"; ctx.fill(); ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 4; ctx.stroke();
    txt("¡LISTOS!", 480, 464, 46, "#ffe45e", "center", "#000");
  } else txt("VS", 480, 468, 54, "#ffd23f", "center", "#000");
}

function drawStageSel() {
  arcadeBg(frameN);
  rrect(150, 14, 660, 52, 10); ctx.fillStyle = "#0c1438"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#ffd23f"; ctx.stroke();
  txt("ELIGE EL ESCENARIO", 480, 40, 38, "#ffe45e", "center", "#000");
  const fx = 200, fy = 102, fw = 560, fh = 315;
  ctx.save(); ctx.beginPath(); ctx.rect(fx, fy, fw, fh); ctx.clip(); ctx.translate(fx, fy); ctx.scale(fw / W, fh / H); STAGES[STG.idx].draw(frameN); ctx.restore();
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 6; ctx.strokeRect(fx - 3, fy - 3, fw + 6, fh + 6);
  ctx.strokeStyle = "#090d1f"; ctx.lineWidth = 3; ctx.strokeRect(fx - 7, fy - 7, fw + 14, fh + 14);
  const s = STAGES[STG.idx];
  ctx.fillStyle = "rgba(8,12,32,.85)"; rrect(fx, fy + fh - 52, fw, 52, 0); ctx.fill();
  txt(s.name, 480, fy + fh - 32, 28, "#ffe45e", "center", "#000");
  txt(s.city, 480, fy + fh - 12, 16, "#9fd8ff", "center", null);
  txt("◀", 146, fy + fh / 2, 58, "#ffd23f", "center", "#000");
  txt("▶", 814, fy + fh / 2, 58, "#ffd23f", "center", "#000");
  const tw = 152, th = 86, y = 430;
  STAGES.forEach((st, i) => {
    const x = 480 - 2 * (tw + 14) + 7 + i * (tw + 14);
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(0, 0, tw, th); ctx.clip(); ctx.scale(tw / W, th / H); st.draw(frameN); ctx.restore();
    ctx.strokeStyle = i === STG.idx ? "#ffd23f" : "rgba(255,255,255,.4)"; ctx.lineWidth = i === STG.idx ? 5 : 2; ctx.strokeRect(x, y, tw, th);
  });
  const foot = (G.mode === MODES.ONLINE && !NET.isHost) ? "Esperando a que el anfitrión (P1) elija el escenario..." : "◀ ▶ para cambiar · ENTER para pelear · ESC para volver";
  txt(foot, 480, 528, 15, "#fff", "center", "#000");
}

function drawHUD() {
  const tt = frameN;
  for (let i = 0; i < 2; i++) {
    const f = G.f[i], x0 = i ? 530 : 70, w = 360, y = 24, h = 22;
    rrect(x0 - 4, y - 4, w + 8, h + 8, 5); ctx.fillStyle = "#000"; ctx.fill(); ctx.fillStyle = "#4a0d0d"; ctx.fillRect(x0, y, w, h);
    const fill = (r, col) => { ctx.fillStyle = col; if (i === 0) ctx.fillRect(x0 + w * (1 - r), y, w * r, h); else ctx.fillRect(x0, y, w * r, h); };
    fill(f.dispHp / MAXHP, "#ff3b30");
    const r = f.hp / MAXHP, low = r < 0.25 && tt % 20 < 10;
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, low ? "#ff9a3c" : "#ffe66d"); g.addColorStop(1, low ? "#d6451b" : "#f0a500");
    fill(r, g);
    ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(x0, y + 2, w, 4);
    txt(f.def.name, i ? x0 + w : x0, y + h + 15, 19, "#fff", i ? "right" : "left", "#000");
    const pf = dummy(f.def, i ? -1 : 1); pf.t = 0;
    ctx.fillStyle = "#000"; rrect(i ? 900 : 8, 12, 52, 52, 6); ctx.fill(); portrait(pf, i ? 902 : 10, 14, 48, 48);
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 2; rrect(i ? 900 : 8, 12, 52, 52, 6); ctx.stroke();
    for (let j = 0; j < 2; j++) { const cx = i ? x0 + 12 + j * 22 : x0 + w - 12 - j * 22; circ(cx, y + h + 15, 7, G.wins[i] > j ? "#ffd23f" : "#333", 2); }
    const mx = i ? 670 : 70, mw = 220, my = 508;
    const sLbl = (f.meter >= 100 && f.def.super2) ? (i ? "SÚPER I (O) · II (O×2)" : "SÚPER I (T) · II (T×2)") : "SÚPER";
    txt(sLbl, i ? mx + mw : mx, my - 14, 13, f.meter >= 100 ? `hsl(${(tt * 8) % 360},90%,65%)` : "#9fd8ff", i ? "right" : "left", "#000");
    rrect(mx - 3, my - 3, mw + 6, 16, 4); ctx.fillStyle = "#000"; ctx.fill();
    const mg = ctx.createLinearGradient(mx, 0, mx + mw, 0);
    if (f.meter >= 100) { mg.addColorStop(0, `hsl(${(tt * 8) % 360},90%,60%)`); mg.addColorStop(1, `hsl(${(tt * 8 + 120) % 360},90%,60%)`); }
    else { mg.addColorStop(0, "#1e6fd9"); mg.addColorStop(1, "#5fd3ff"); }
    ctx.fillStyle = mg;
    const mr = f.meter / 100;
    if (i === 0) ctx.fillRect(mx, my, mw * mr, 10); else ctx.fillRect(mx + mw * (1 - mr), my, mw * mr, 10);
    const c = G.combo[i];
    if (c.t > 0) {
      const k = Math.min(1, (70 - c.t) / 6);
      ctx.save(); ctx.translate(i ? 820 : 140, 160); ctx.scale(lerp(1.6, 1, k), lerp(1.6, 1, k));
      txt(c.n + " GOLPES", 0, 0, 34, "#ffd23f", "center", "#000"); ctx.restore();
    }
  }
  rrect(446, 10, 68, 52, 8); ctx.fillStyle = "#000"; ctx.fill(); ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 2; ctx.stroke();
  if (G.mode === MODES.TRAINING) {
    txt("∞", 480, 36, 44, "#6ef2ff", "center", null, "Arial");
    const dm = ["1: Quieto", "2: Agachado", "3: Bloqueo", "4: CPU"];
    ctx.fillStyle = "rgba(6,10,28,.82)"; rrect(280, 68, 400, 26, 6); ctx.fill();
    ctx.strokeStyle = "#6ef2ff"; ctx.lineWidth = 1.5; rrect(280, 68, 400, 26, 6); ctx.stroke();
    txt(`ENTRENAMIENTO  ·  Dummy: ${dm[G.trDummy]}  ·  R: Reset`, 480, 81, 14, "#fff", "center", null);
    ctx.fillStyle = "rgba(6,10,28,.75)"; rrect(342, 482, 276, 22, 5); ctx.fill();
    txt(`1-4 Dummy  ·  Último golpe: ${G.trLastHit}  ·  ESC Salir`, 480, 493, 13, "#ffd23f", "center", null);
  } else {
    const sec = Math.ceil(G.timer / 60);
    txt(String(sec), 480, 37, 40, sec <= 10 && tt % 30 < 15 ? "#ff4b3b" : "#fff", "center", null);
    if (G.mode === MODES.ONLINE) {
      ctx.fillStyle = "rgba(6,10,28,.75)"; rrect(390, 66, 180, 20, 5); ctx.fill();
      txt(`ONLINE · ${NET.code}`, 480, 76, 14, "#7ef59b", "center", null);
    }
  }
}

function drawFightScene() {
  STAGES[G.stage].draw(frameN);
  if (G.freeze) {
    ctx.fillStyle = "rgba(0,0,10,.62)"; ctx.fillRect(0, 0, W, H);
    const w = G.freeze.who;
    if (w) {
      const rg = ctx.createRadialGradient(w.x, GY - 90, 10, w.x, GY - 90, 200);
      rg.addColorStop(0, "rgba(255,230,120,.55)"); rg.addColorStop(1, "rgba(255,230,120,0)");
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    }
  }
  for (const f of G.f) {
    const s = Math.max(0.4, 1 - f.y / 300);
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(f.x, GY + 2, 38 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  const order = [...G.f].sort((a, b) => (a.state === "attack") - (b.state === "attack"));
  for (const f of order) drawFighter(f, f.x, GY - f.y);
  for (const p of G.proj) drawProj(p);
  drawParts();
  if (G.f.some((f) => f.state === "attack" && f.move && f.move.type === "dance")) {
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = `hsl(${(frameN * 10) % 360},85%,45%)`; ctx.fillRect(0, 0, W, H);
    const dc = G.f.find((f) => f.move && f.move.type === "dance");
    const sg = ctx.createLinearGradient(dc.x, 0, dc.x, GY); sg.addColorStop(0, "rgba(255,235,130,.9)"); sg.addColorStop(1, "rgba(255,60,60,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(dc.x - 60, 0); ctx.lineTo(dc.x + 60, 0); ctx.lineTo(dc.x + 160, GY); ctx.lineTo(dc.x - 160, GY); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  if (G.f.some((f) => f.state === "attack" && f.move && f.move.type === "handrain")) {
    const rv = G.f.find((f) => f.move && f.move.type === "handrain");
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#ff9a3c";
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.25;
    const sg = ctx.createLinearGradient(rv.x, 0, rv.x, GY);
    sg.addColorStop(0, "rgba(255,215,100,.85)"); sg.addColorStop(1, "rgba(255,100,20,0)");
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(rv.x - 50, 0); ctx.lineTo(rv.x + 50, 0); ctx.lineTo(rv.x + 140, GY); ctx.lineTo(rv.x - 140, GY); ctx.closePath(); ctx.fill();
    ctx.restore();
    if (rv.move.t >= 18 && rv.move.t < 72) {
      ctx.save();
      const pulse = 1 + Math.sin(rv.move.t * 0.45) * 0.08;
      ctx.translate(clamp(rv.x, 120, W - 120), GY - rv.y - 196);
      ctx.scale(pulse, pulse);
      txt("¡UH, POR LAS HUEVAS!", 0, 0, 22, "#ffe45e", "center", "#14110f");
      ctx.restore();
    }
  }
  for (const f of G.f) {
    if (!f.callout) continue;
    const c = f.callout;
    const p2 = c.text2 && c.t >= c.switchAt;
    const pulse = 1 + Math.sin(c.t * 0.45) * 0.08 + (p2 && c.t - c.switchAt < 8 ? 0.22 * (1 - (c.t - c.switchAt) / 8) : 0);
    ctx.save();
    ctx.translate(clamp(f.x, 120, W - 120), Math.max(82, GY - f.y - 196));
    ctx.scale(pulse, pulse);
    txt(p2 ? c.text2 : c.text, 0, 0, p2 ? 26 : 22, p2 ? c.color2 : c.color, "center", "#14110f");
    ctx.restore();
  }
  if (G.freeze) {
    const k = 1 - G.freeze.t / 50, x = lerp(-W, 0, Math.min(1, k * 4));
    const w = G.freeze.who, is2 = G.freeze.num === 2;
    ctx.save(); ctx.translate(x, 0);
    ctx.fillStyle = is2 ? "#b01222" : (w && w.def.id === "revishhh" ? "#d95b12" : (w ? w.def.top : "#222")); ctx.globalAlpha = 0.92; ctx.fillRect(0, 150, W, 80); ctx.globalAlpha = 1;
    ctx.fillStyle = is2 ? "#ffeb3b" : "#ffd23f"; ctx.fillRect(0, 146, W, 4); ctx.fillRect(0, 230, W, 4);
    txt(is2 ? "¡SÚPER 2!" : "¡SÚPER!", (G.freeze.side ? W - 120 : 120), 190, 30, "#ffd23f", "center", "#000");
    txt(G.freeze.name.toUpperCase(), 480, 190, 56, "#fff", "center", "#000");
    ctx.restore();
  }
}

function drawResult() {
  STAGES[G.stage].draw(frameN);
  ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, 0, W, H);
  if (G.matchWinner >= 0) {
    const w = G.f[G.matchWinner], d = dummy(w.def, 1, "win"); d.t = frameN;
    drawFighter(d, 300, 470, 1.8);
    txt("¡GANA", 650, 130, 54, "#ffd23f"); txt(w.def.name + "!", 650, 190, 46, "#fff");
    if (w.hp >= MAXHP) txt("¡VICTORIA PERFECTA!", 650, 236, 24, "#ff3b3b");
    ctx.fillStyle = "rgba(255,255,255,.92)"; rrect(470, 262, 370, 70, 12); ctx.fill();
    ctx.font = '19px "Tiny5 Duo","Tiny5",Impact,sans-serif'; ctx.fillStyle = "#222"; ctx.textAlign = "center"; ctx.fillText('"' + w.def.quote + '"', 655, 297, 350);
  } else txt("¡EMPATE!", 480, 200, 80, "#ffd23f");
  if (RES.t > 40) {
    if (G.mode === MODES.ONLINE && !NET.isHost) {
      txt("Esperando decisión del anfitrión...", 650, 400, 22, "#9fd8ff");
    } else {
      ["REVANCHA", "ELEGIR PERSONAJES"].forEach((o, i) => {
        const sel = RES.idx === i;
        txt((sel ? "▶ " : "") + o, 650, 380 + i * 40, sel ? 30 : 24, sel ? "#ffd23f" : "#fff");
      });
    }
  }
}

function drawPause() {
  ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(0, 0, W, H);
  txt("PAUSA", 480, 150, 70, "#ffd23f");
  ["CONTINUAR", "REINICIAR PELEA", "ELEGIR PERSONAJES", "MENÚ PRINCIPAL"].forEach((o, i) => {
    const sel = i === G.pauseIdx;
    txt((sel ? "▶ " : "") + o, 480, 240 + i * 44, sel ? 32 : 26, sel ? "#ffd23f" : "#fff");
  });
}
