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
      ctx.rotate(p.t * 0.35);
      const bSpr = ASSETS.chars.noboa && ASSETS.chars.noboa.spr && ASSETS.chars.noboa.spr.banana;
      if (imgOk(bSpr)) {
        const prevS = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(bSpr, -bSpr.naturalWidth / 2, -bSpr.naturalHeight / 2);
        ctx.imageSmoothingEnabled = prevS;
      } else {
        ctx.beginPath(); ctx.arc(0, -6, 18, 0.35, Math.PI - 0.35); ctx.arc(0, -16, 17, Math.PI - 0.55, 0.55, true); ctx.closePath();
        ctx.fillStyle = "#ffe135"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        circ(-16, 0, 2.5, "#5a3b10", 0); circ(16, 0, 2.5, "#5a3b10", 0);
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
      const prevS = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      const bPack = ASSETS.chars.bucaram;
      const him = bPack && (imgOk(bPack.spr.helicoptero) ? bPack.spr.helicoptero : (imgOk(bPack.spr.avion) ? bPack.spr.avion : null));
      if (him) {
        const bob = Math.sin(p.t * 0.35) * 3;
        ctx.translate(0, bob);
        ctx.rotate(0.05); // Ligera inclinación hacia adelante al volar
        ctx.drawImage(him, -him.naturalWidth / 2, -him.naturalHeight / 2);
      } else {
        // Helicóptero amarillo estilo Bell 206 (referencia del video "La Fuerza de los Pobres")
        const bob = Math.sin(p.t * 0.35) * 2.5;
        ctx.translate(0, bob);
        // Aspas principales girando arriba (rotor blur)
        const rLen = (p.t % 2 === 0) ? 94 : 68;
        ctx.fillStyle = "rgba(30,30,30,0.72)";
        ctx.fillRect(-rLen, -40, rLen * 2, 4);
        ctx.fillStyle = "rgba(220,235,255,0.45)";
        ctx.fillRect(-rLen + 8, -38, (rLen - 8) * 2, 2);
        // Mástil del rotor
        ctx.fillStyle = "#2b2b2b";
        ctx.fillRect(-4, -38, 8, 12);
        // Patines de aterrizaje (skids)
        ctx.strokeStyle = OUT; ctx.lineWidth = 3;
        ctx.fillStyle = "#3a3a3a";
        ctx.fillRect(-20, 22, 5, 11);
        ctx.fillRect(16, 22, 5, 11);
        ctx.fillRect(-34, 31, 74, 5);
        ctx.strokeRect(-34, 31, 74, 5);
        // Cola amarilla larga + estabilizador trasero oscuro/blanco
        ctx.fillStyle = "#ffd21f";
        ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-26, -6);
        ctx.lineTo(-102, -4);
        ctx.lineTo(-102, 5);
        ctx.lineTo(-26, 12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Aleta vertical trasera (verde oscuro/negra + blanco como en el video)
        ctx.fillStyle = "#1f3a2e";
        ctx.beginPath();
        ctx.moveTo(-98, -24); ctx.lineTo(-88, -24); ctx.lineTo(-96, 16); ctx.lineTo(-106, 16); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f2f2f2";
        ctx.fillRect(-100, 4, 8, 9);
        // Rotor de cola girando
        ctx.fillStyle = "rgba(30,30,30,0.75)";
        const tr = (p.t % 2 === 0) ? 14 : 7;
        ctx.fillRect(-105, -tr, 4, tr * 2);
        // Fuselaje principal amarillo brillante con techo blanco
        ctx.fillStyle = "#ffd21f";
        ctx.beginPath();
        ctx.moveTo(-34, 16);
        ctx.quadraticCurveTo(-38, -24, 12, -24);
        ctx.quadraticCurveTo(42, -24, 62, 6);
        ctx.quadraticCurveTo(64, 18, 42, 22);
        ctx.lineTo(-20, 22);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Techo blanco reflectivo
        ctx.fillStyle = "#fffbe6";
        ctx.fillRect(-12, -22, 34, 6);
        // Franja naranja/roja inferior sutil
        ctx.fillStyle = "#d95d18";
        ctx.fillRect(-26, 14, 72, 4);
        // Ventanas oscuras (parabrisas delantero + ventanillas laterales + puerta abierta)
        ctx.fillStyle = "#1e2e2c";
        ctx.beginPath();
        ctx.moveTo(26, -15); ctx.lineTo(42, -12); ctx.lineTo(54, 4); ctx.lineTo(26, 4); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(31, -11, 8, 4);
        // Ventanilla media + puerta oscura abierta de donde salta Abdalá
        ctx.fillStyle = "#22312e";
        ctx.fillRect(8, -13, 13, 16); ctx.strokeRect(8, -13, 13, 16);
        ctx.fillStyle = "#111818";
        ctx.fillRect(-14, -13, 17, 22); ctx.strokeRect(-14, -13, 17, 22);
        // Banderín "¡EL LOCO!" colgando del patín / cola
        const wave = Math.sin(p.t * 0.45) * 3;
        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.fillRect(-44, 38 + wave * 0.4, 86, 3);
      }
      ctx.imageSmoothingEnabled = prevS;
      break;
    }
    case "crowd": {
      const prevS = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      const bPack = ASSETS.chars.bucaram;
      const cIdx = (Math.floor(p.t / 3) % 4) + 1;
      const cim = bPack && imgOk(bPack.spr[`crowd_${cIdx}`]) ? bPack.spr[`crowd_${cIdx}`] : null;
      if (cim) {
        // Rebote + inclinación hacia adelante para que se sienta que corren con fuerza
        const bounce = -Math.abs(Math.sin(p.t * 0.45 + (p.waveIdx || 0) * 1.2)) * 8;
        ctx.save();
        ctx.translate(0, bounce);
        ctx.rotate(0.06);
        ctx.drawImage(cim, -cim.naturalWidth / 2, -cim.naturalHeight + 48);
        ctx.restore();
        // Polvo constante levantándose detrás de los pies al correr
        for (let k = 0; k < 5; k++) {
          const px = -125 + k * 48 + ((p.t * 5 + k * 13) % 24);
          const py = 46 - ((p.t * 2 + k * 7) % 10);
          const r = 6 + (k % 3) * 3;
          ctx.fillStyle = k % 2 === 0 ? "rgba(255,248,230,0.68)" : "rgba(235,220,195,0.52)";
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Estampida de hinchas pixel-art corriendo con banderas y pancarta
        const shirts = ["#d6262f", "#ffd23f", "#1d4ed8", "#ffffff", "#d6262f", "#16a34a", "#ffd23f"];
        const skins  = ["#c9946a", "#a97149", "#e0b38e", "#8d5b3c", "#d4a27c", "#b98258", "#c9946a"];
        const count = 7;
        for (let i = 0; i < count; i++) {
          const ox = -64 + i * 20;
          const run = Math.abs(Math.sin(p.t * 0.45 + i * 1.1));
          const oy = 18 - run * 12;
          const leg = Math.sin(p.t * 0.55 + i * 1.3) * 8;
          const armUp = (i + Math.floor(p.t / 5)) % 2 === 0;
          // Piernas
          ctx.fillStyle = "#222938";
          ctx.fillRect(ox - 5 + leg * 0.5, oy + 20, 5, 16);
          ctx.fillRect(ox + 1 - leg * 0.5, oy + 20, 5, 16);
          // Torso
          ctx.fillStyle = shirts[(i + (p.waveIdx || 0)) % shirts.length];
          ctx.strokeStyle = OUT; ctx.lineWidth = 2;
          ctx.fillRect(ox - 8, oy, 16, 22);
          ctx.strokeRect(ox - 8, oy, 16, 22);
          // Brazos alzados saludando
          ctx.fillStyle = skins[i % skins.length];
          ctx.fillRect(ox - 11, armUp ? oy - 12 : oy - 2, 4, 14);
          ctx.fillRect(ox + 7, armUp ? oy - 14 : oy - 4, 4, 14);
          // Cabeza + gorra/pelo
          ctx.fillRect(ox - 6, oy - 13, 12, 12);
          ctx.strokeRect(ox - 6, oy - 13, 12, 12);
          ctx.fillStyle = i % 3 === 0 ? "#d6262f" : "#1a1412";
          ctx.fillRect(ox - 6, oy - 16, 12, 5);
          // Banderitas y pancarta
          if (i === 1 || i === 5) {
            ctx.fillStyle = "#6b4423"; ctx.fillRect(ox + 9, oy - 42, 3, 30);
            ctx.fillStyle = i === 1 ? "#ffd23f" : "#d6262f";
            ctx.fillRect(ox + 12, oy - 42, 18, 11);
            ctx.strokeRect(ox + 12, oy - 42, 18, 11);
          }
          if (i === 3 && (p.waveIdx || 0) === 1) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(ox - 34, oy - 46, 68, 22);
            ctx.strokeRect(ox - 34, oy - 46, 68, 22);
            ctx.fillStyle = "#d6262f";
            ctx.fillRect(ox - 34, oy - 26, 68, 3);
            ctx.save(); ctx.scale(p.dir, 1);
            txt("¡ABDALÁ!", p.dir > 0 ? ox : -ox, oy - 35, 11, "#14110f", "center", null);
            ctx.restore();
          }
        }
        // Polvo levantado por la estampida
        ctx.fillStyle = "rgba(255,245,220,0.6)";
        for (let k = 0; k < 4; k++) {
          circ(-68 + k * 24 + ((p.t * 3 + k * 9) % 14), 46, 7 + (k % 2) * 3, "rgba(255,245,220,0.55)", 0);
        }
      }
      ctx.imageSmoothingEnabled = prevS;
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
