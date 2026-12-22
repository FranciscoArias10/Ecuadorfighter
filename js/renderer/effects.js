/* =========================================================
   ECUADORFIGHTER — Proyectiles, partículas y efectos visuales
   ========================================================= */
"use strict";

const PALM_HAND_ROWS = [
  ".................KKKKKKKKKKKKKKK................",
  "................KSSSSSSSSSSSSSSSK...............",
  "................KStSStSStSStSStSK...............",
  "................KTTTTTTTTTTTTTTTK...............",
  "................KTTTTTTTTTTTTTTTK...............",
  "................KTTTTTTTTTTTTTTTK...............",
  "...............KSDSDSDSDSDSDSDSDSK..............",
  "...............KSSHHHHHHHHHHHHSSSK..............",
  "...............KSSHHHHHHHHHHHHSSSK..............",
  "...............KSSHHHHHHHHHHHHSSSK..............",
  "..............KSHHSSSSHHSSSSHHSSSHK.............",
  "...........KKKSSHHSSSSHHSSSSHHSSSHSK............",
  "..........KSSKSSHHSSSSHHSSSSHHSSSHSSK...........",
  ".........KSSSSSSHHSSSSHHSSSSHHSSSHSSK...........",
  "........KSSSSSSHHHHSHHHHHHSHHHHHSHHSSK..........",
  ".......KSSSSSSSSSSSDDSSSSSDDSSSSSDSSSDK.........",
  "......KSSSSSSSSSDDSDDSSDSSDDSSDSSDSSDSDK........",
  ".....KSSSSSSSSSSSSSDDSSSSSDDSSSSSDSSSSDK........",
  "....KDDDDDDDKDDSSSSDDSSSSSDDSSSSSDSSSSDK........",
  "...KDDDDDDDKKDDSSSSDDSSSSSDDSSSSPDSSSSSDK.......",
  "..KDDNNDDPK.KDDSSSSPSSSSSSPSSSSSPSSSSSSSDK......",
  "..KDDNNDDK..KDDSSSSPSSSSSSPSSSSSPSSSSSSSDK......",
  "...KSSSDK..KSSSSDKKKKSSSDKKKSSSSDKKKKSSSSDK.....",
  "....KSDK...KSSSSDK..KSSSDK.KSSSSDK...KSSSDK.....",
  ".....KK....KSSSSDK..KSSSDK..KSSSDK...KSSNNDK....",
  "...........KSSSSDK..KSSSDK..KSSSSDK...KSNNDK....",
  "..........KSSSSDK...KSSSDK..KSSSSDK....KSDK.....",
  "..........KDDDDDK...KDDDDK..KDDDDDK.....KK......",
  "..........KDDDDDK...KDDDDK..KDDDDDK.............",
  "..........KDNNDDK...KDDDDK..KDDNNDK.............",
  "..........KDNNDK....KDDDDK...KDNNDK.............",
  "...........KDDK.....KDNNDK....KDDK..............",
  "............KK......KDNNDK.....KK...............",
  ".....................KDDK.......................",
  "......................KK........................"
];

const PALM_HAND_PAL = {
  K: "#14110f",
  T: "#26252a",
  t: "#454752",
  H: "#f5d3b5",
  S: "#d8a982",
  D: "#b07b54",
  P: "#7d5033",
  N: "#ffe9d6"
};

let PALM_HAND_CANVAS = null;
function getPalmHandCanvas() {
  if (PALM_HAND_CANVAS) return PALM_HAND_CANVAS;
  const c = document.createElement("canvas");
  c.width = PALM_HAND_ROWS[0].length;
  c.height = PALM_HAND_ROWS.length;
  const g = c.getContext("2d");
  for (let y = 0; y < PALM_HAND_ROWS.length; y++) {
    const row = PALM_HAND_ROWS[y];
    for (let x = 0; x < row.length; x++) {
      const col = PALM_HAND_PAL[row[x]];
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
  }
  PALM_HAND_CANVAS = c;
  return c;
}

function drawProj(p) {
  ctx.save();
  if (p.kind === "palmhand") {
    // Sombra en el suelo anunciando exactamente dónde caerá el manotazo doble
    const k = clamp(1 - p.y / 460, 0.2, 1);
    ctx.fillStyle = `rgba(20,10,0,${(0.18 + 0.36 * k).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(p.x, GY + 2, 76 * p.size * k, 11 * p.size * k, 0, 0, Math.PI * 2);
    ctx.fill();
    if (p.slamPhase === "warn" || p.slamPhase === "fall") {
      ctx.strokeStyle = p.kd ? `rgba(255,60,48,${(0.35 + 0.4 * k).toFixed(2)})` : `rgba(255,154,60,${(0.3 + 0.4 * k).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }
  ctx.translate(p.x, GY - p.y);
  const s = p.size;
  ctx.scale(p.dir * s, s);
  switch (p.kind) {
    case "banana": {
      const bSpr = ASSETS.chars.noboa && ASSETS.chars.noboa.spr && ASSETS.chars.noboa.spr.banana;
      if (imgOk(bSpr)) {
        ctx.rotate(p.t * 0.35);
        const prevS = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(bSpr, -bSpr.naturalWidth / 2, -bSpr.naturalHeight / 2);
        ctx.imageSmoothingEnabled = prevS;
      }
      break;
    }
    case "notes":
      ctx.scale(p.dir, 1);
      txt(p.text || "♪", 0, Math.sin(p.t * 0.3) * 8, 34, `hsl(${(p.t * 12) % 360},90%,60%)`, "center", "#000", "Arial");
      break;
    case "lyric": {
      ctx.scale(p.dir, 1);
      const bob = Math.sin(p.t * 0.35) * 6;
      const pulse = 1 + Math.sin(p.t * 0.45) * 0.06;
      ctx.translate(0, bob);
      ctx.scale(pulse, pulse);
      // Estela brillante sutil detrás de la frase
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#ff4b3b";
      ctx.beginPath();
      ctx.ellipse(-p.dir * 8, 0, 56, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      const parts = (p.text || "").split(" ");
      if (parts.length >= 2) {
        txt(parts[0], 0, -11, 22, "#ffe45e", "center", "#14110f");
        txt(parts.slice(1).join(" "), 0, 13, 25, "#ff4b3b", "center", "#14110f");
      } else {
        txt(p.text || "!", 0, 0, 24, "#ffe45e", "center", "#14110f");
      }
      break;
    }
    case "bubble": {
      ctx.scale(p.dir, 1);
      const t = p.text || "!";
      ctx.font = '24px "Tiny5 Duo","Tiny5",Impact,sans-serif';
      const w = Math.max(46, ctx.measureText(t).width + 22);
      ctx.beginPath();
      ctx.moveTo(-p.dir * (w / 2 - 12), 14); ctx.lineTo(-p.dir * (w / 2 + 2), 26); ctx.lineTo(-p.dir * (w / 2 - 26), 14);
      ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
      rrect(-w / 2, -20, w, 36, 12); ctx.fill(); ctx.stroke();
      txt(t, 0, -2, 22, p.color || "#e33", "center", null);
      break;
    }
    case "wave": {
      ctx.globalAlpha = 0.88;
      const g = ctx.createLinearGradient(-40, 0, 30, 0);
      g.addColorStop(0, "rgba(55,192,107,0)"); g.addColorStop(1, p.color || "#37c06b");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-44, 18); ctx.quadraticCurveTo(8, -56 + Math.sin(p.t * 0.5) * 6, 32, 18); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#eaffef"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-20, 10); ctx.quadraticCurveTo(10, -36, 28, 14); ctx.stroke();
      break;
    }
    case "phone":
      ctx.rotate(Math.sin(p.t * 0.4) * 0.3);
      rrect(-11, -19, 22, 38, 5); ctx.fillStyle = "#222"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
      ctx.fillStyle = p.t % 10 < 5 ? "#4fd1ff" : "#ff4f7b"; ctx.fillRect(-8, -15, 16, 28);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(5, -1); ctx.lineTo(-3, 4); ctx.fill();
      break;
    case "heart":
      ctx.rotate(Math.sin(p.t * 0.2) * 0.3);
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-26, -4, -14, -24, 0, -10); ctx.bezierCurveTo(14, -24, 26, -4, 0, 14);
      ctx.fillStyle = p.color || "#ff4fa3"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
      break;
    case "tank":
      rrect(-34, 6, 68, 13, 6); ctx.fillStyle = "#2b2b22"; ctx.fill();
      for (let i = -26; i <= 26; i += 13) circ(i, 12, 4, "#555", 1);
      rrect(-30, -8, 60, 15, 5); ctx.fillStyle = "#56683a"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
      ctx.fillStyle = "#56683a"; ctx.fillRect(6, -18, 32, 6); ctx.strokeRect(6, -18, 32, 6);
      rrect(-14, -22, 26, 15, 6); ctx.fill(); ctx.stroke();
      txt("★", 0, -14, 10, "#fff", "center", null, '"Segoe UI Symbol",Arial');
      break;
    case "plane": {
      const bPack = ASSETS.chars.bucaram;
      const him = bPack && imgOk(bPack.spr.helicoptero) ? bPack.spr.helicoptero : null;
      if (him) {
        const prevS = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        const bob = Math.sin(p.t * 0.35) * 3;
        ctx.translate(0, bob);
        ctx.rotate(0.05);
        ctx.drawImage(him, -him.naturalWidth / 2, -him.naturalHeight / 2);
        ctx.imageSmoothingEnabled = prevS;
      }
      break;
    }
    case "crowd": {
      const bPack = ASSETS.chars.bucaram;
      const cIdx = (Math.floor(p.t / 3) % 4) + 1;
      const cim = bPack && imgOk(bPack.spr[`crowd_${cIdx}`]) ? bPack.spr[`crowd_${cIdx}`] : null;
      if (cim) {
        const prevS = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        const bounce = -Math.abs(Math.sin(p.t * 0.45 + (p.waveIdx || 0) * 1.2)) * 8;
        ctx.translate(0, bounce);
        ctx.rotate(0.06);
        ctx.drawImage(cim, -cim.naturalWidth / 2, -cim.naturalHeight + 48);
        ctx.imageSmoothingEnabled = prevS;
      }
      break;
    }
    case "palmhand": {
      const prevS = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      const ph = p.slamPhase || "fall";
      let sx = 1, sy = 1, rot = 0;
      if (ph === "warn") { rot = -0.14; sx = 0.96; sy = 1.04; }
      else if (ph === "fall") { rot = -0.10; sx = 0.95; sy = 1.12; }
      else if (ph === "stick") {
        const sk = clamp(1 - p.slamT / 6, 0, 1);
        rot = 0;
        sx = 1 + 0.14 * sk;
        sy = 1 - 0.22 * sk;
      } else if (ph === "rise") { rot = -0.06; sx = 0.94; sy = 1.10; }
      ctx.rotate(rot);
      ctx.scale(sx, sy);

      // Líneas de velocidad verticales detrás al caer o subir
      if (ph === "fall" || ph === "rise") {
        ctx.fillStyle = p.kd ? "rgba(255,190,90,0.78)" : "rgba(255,228,130,0.72)";
        ctx.fillRect(-52, -92 + (p.t % 4) * 5, 3, 52);
        ctx.fillRect(-16, -108 + (p.t % 5) * 4, 4, 62);
        ctx.fillRect(22, -98 + (p.t % 4) * 4, 3, 54);
        ctx.fillRect(58, -86 + (p.t % 3) * 5, 3, 46);
      }
      // Destello suave de impacto súper
      ctx.globalAlpha = ph === "stick" ? 0.36 : 0.2;
      ctx.fillStyle = p.kd ? "#ff3b30" : (p.color || "#ff9a3c");
      ctx.beginPath();
      ctx.ellipse(0, 0, 92, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      const rvPack = ASSETS.chars.revishhh;
      const him = rvPack && imgOk(rvPack.spr.palmhand) ? rvPack.spr.palmhand : null;
      if (him) {
        const dw = him.naturalWidth;
        const dh = him.naturalHeight;
        ctx.drawImage(him, -dw / 2, -dh / 2, dw, dh);
        // Nube/estela rápida cubriendo ambos cortes rectos traseros de los antebrazos
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = "#fff8ea";
        ctx.beginPath();
        ctx.arc(-dw / 2 + 12, -26, 14, 0, Math.PI * 2);
        ctx.arc(-dw / 2 + 14, -14, 12, 0, Math.PI * 2);
        ctx.arc(-dw / 2 + 2, 16, 15, 0, Math.PI * 2);
        ctx.arc(-dw / 2 + 2, 34, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        const hand = getPalmHandCanvas();
        const dw = hand.width * 1.4;
        const dh = hand.height * 1.4;
        ctx.drawImage(hand, -dw / 2, -dh / 2, dw, dh);
      }
      ctx.imageSmoothingEnabled = prevS;
      break;
    }
  }
  ctx.restore();
}

function sparks(x, y, col, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = rand(3, 9);
    G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(10, 18), max: 18, col, type: "spark" });
  }
  G.parts.push({ x, y, vx: 0, vy: 0, life: 10, max: 10, col, type: "ring" });
}

function dust(x) {
  for (let i = 0; i < 8; i++) {
    G.parts.push({ x: x + rand(-30, 30), y: GY - 4, vx: rand(-1.5, 1.5), vy: rand(-1.5, -0.3), life: rand(18, 28), max: 28, col: "", type: "dust" });
  }
}

function updateParts() {
  for (const p of G.parts) {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.9;
    p.vy *= 0.9;
    p.life--;
  }
  G.parts = G.parts.filter((p) => p.life > 0);
}

function drawParts() {
  for (const p of G.parts) {
    const a = p.life / p.max;
    ctx.globalAlpha = a;
    if (p.type === "spark") {
      ctx.strokeStyle = p.col; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5); ctx.stroke();
    } else if (p.type === "ring") {
      ctx.strokeStyle = p.col; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(p.x, p.y, (1 - a) * 42, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(225,215,195,.7)";
      ctx.beginPath(); ctx.arc(p.x, p.y, 6 + (1 - a) * 12, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
