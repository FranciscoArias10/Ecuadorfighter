/* =========================================================
   ECUADORFIGHTER — Render de sprites de peleadores y retratos
   ========================================================= */
"use strict";

function moveExt(m) {
  const t = m.t;
  if (t < m.st) return t / m.st;
  if (t < m.st + m.ac) return 1;
  return Math.max(0, 1 - (t - m.st - m.ac) / m.rc);
}

function pickSpriteKey(f) {
  const id = f.def.id;
  const s = f.state;
  if (s === "idle") return "idle";
  if (s === "walk") {
    const mm = SPRITE_META[id];
    if (mm && mm.wf_1) {
      const wf6 = ["wf_1", "wf_2", "wf_3", "wf_4", "wf_5", "wf_6"];
      const idx = Math.floor(f.t / 5) % 6;
      return f.vx * f.facing < 0 ? wf6[5 - idx] : wf6[idx];
    }
    const wf = ["walk_a", "walk_pass_a", "walk_b", "walk_pass_b"];
    const idx = Math.floor(f.t / 6) % 4;
    return f.vx * f.facing < 0 ? wf[3 - idx] : wf[idx];
  }
  if (s === "crouch") return "crouch";
  if (s === "jump") return "jump";
  if (s === "block") return "block";
  if (s === "hit") return "hit";
  if (s === "down" || s === "ko") return "ko";
  if (s === "win") return "win";
  if (s === "select") return "select_pose";
  if (s === "attack" && f.move) {
    const k = f.move.key;
    if (k === "p") return "punch";
    if (k === "k") return "kick";
    if (k === "cp") return "crouch_punch";
    if (k === "ck") return "crouch_kick";
    if (k === "jp") return "jump_punch";
    if (k === "jk") return "jump_kick";
    if (k === "s") return CHAR_SPECIAL_SPR[id] || "punch";
    if (k === "x") {
      if (id === "correa" && f.move.type === "dance") {
        const mt = f.move.t;
        if (mt < 18) return "don_diablo_1";
        if (mt < 30) return "don_diablo_2";
        if (mt < 42) return "don_diablo_3";
        if (mt < 82) return Math.floor((mt - 42) / 6) % 2 ? "don_diablo_5" : "don_diablo_4";
        return "don_diablo_6";
      }
      if (id === "bucaram" && f.move.type === "stampede") {
        const mm = SPRITE_META[id];
        if (f.y > 10) return "jump";
        if (mm && mm.loco_2) return Math.floor(f.move.t / 8) % 2 ? "loco_2" : "win";
        return "win";
      }
      if (id === "bucaram" && f.move.type === "dance") {
        const mm = SPRITE_META[id];
        if (f.move.superNum === 2) {
          if (mm && mm.rock_1) {
            const mt = f.move.t;
            if (mt < 14) return "rock_1";
            if (mt < 96) {
              const seq = ["rock_2", "rock_3", "rock_4", "rock_5"];
              return seq[Math.floor((mt - 14) / 7) % 4];
            }
            return mm.rock_6 ? "rock_6" : "rock_5";
          }
          return Math.floor(f.move.t / 7) % 2 ? "special" : "super";
        }
        // Super 1 ("El Loco que Ama") — usa loco_1..6 si existe; si no, baile animado con poses actuales
        if (mm && mm.loco_1) {
          const mt = f.move.t;
          if (mt < 14) return "loco_1";
          if (mt < 96) {
            const seq = ["loco_2", "loco_3", "loco_4", "loco_5"];
            return seq[Math.floor((mt - 14) / 7) % 4];
          }
          return mm.loco_6 ? "loco_6" : "loco_5";
        }
        const fallbackSeq = ["special", "win", "super", "win"];
        return fallbackSeq[Math.floor(f.move.t / 8) % 4];
      }
      if (id === "revishhh" && f.move.type === "handrain") {
        const mm = SPRITE_META[id];
        if (mm && mm.huevas_1) {
          const mt = f.move.t;
          if (mt < 14) return "huevas_1";
          if (mt < 22) return "huevas_2";
          if (mt < 53) return "huevas_3";
          if (mt < 77) return "huevas_4";
          if (mt < 100 && mm.huevas_5) return "huevas_5";
          return mm.huevas_6 ? "huevas_6" : "huevas_4";
        }
        return "super";
      }
      if (id === "noboa" && f.move.type === "rain") {
        const mm = SPRITE_META[id];
        if (mm && mm.rain_1) {
          const mt = f.move.t;
          if (mt < 10) return "rain_1";
          if (mt < 18) return "rain_2";
          if (mt < 30) return "rain_3";
          if (mt < 56) return "rain_4";
          if (mt < 76) return "rain_5";
          return "rain_6";
        }
        return "super";
      }
      if (id === "lenin") {
        const mt = f.move.t, st = f.move.st, ac = f.move.ac;
        if (mt < st) return "super_1";
        if (mt < st + ac - 10) return ["super_2", "super_3", "super_4"][Math.floor((mt - st) / 4) % 3];
        if (mt < st + ac) return "super_5";
        return "super_6";
      }
      return CHAR_SUPER_SPR[id] || "punch";
    }
  }
  return "idle";
}

function drawFighter(f, X, Y, sc = 1) {
  const d = f.def;
  const pack = ASSETS.chars[d.id];
  if (!pack) return;
  const key = pickSpriteKey(f);
  const metaMap = SPRITE_META[d.id] || {};
  const exact = imgOk(pack.spr[key]);
  const im = exact ? pack.spr[key] : (imgOk(pack.spr.idle) ? pack.spr.idle : null);
  if (!im) {
    // Fallback simple si la imagen aún está cargando
    rrect(X - 24 * sc, Y - 160 * sc, 48 * sc, 160 * sc, 8);
    ctx.fillStyle = d.top; ctx.fill();
    return;
  }
  const anc = exact ? (metaMap[key] || [im.naturalWidth / 2, im.naturalHeight]) : (metaMap.idle || [im.naturalWidth / 2, im.naturalHeight]);
  let dx = f.flash > 0 ? (f.flash % 2 ? 3 : -3) : 0;
  let dy = 0, rot = 0, sx = 1, sy = 1;
  if (f.state === "idle") dy = Math.sin(f.t * 0.12) * 1.5;
  if (f.state === "walk") {
    const back = f.vx * f.facing < 0;
    if (metaMap.wf_1) { rot = 0; dy = 0; }
    else {
      rot = d.wheelchair ? (back ? -0.02 : 0.035 * Math.sin(f.t * 0.26)) : (back ? -0.03 : 0.045);
      dy = -Math.abs(Math.sin(f.t * 0.26)) * (d.wheelchair ? 1.5 : 3.5);
    }
  }
  if (d.id === "bucaram" && f.state === "attack" && f.move && f.move.type === "dance") {
    const hasCustom = f.move.superNum === 2 ? metaMap.rock_1 : metaMap.loco_1;
    if (!hasCustom) {
      const mt = f.move.t;
      rot = Math.sin(mt * 0.42) * 0.14;
      dy = -Math.abs(Math.sin(mt * 0.34)) * 14;
    }
  }
  if (d.id === "revishhh" && f.state === "attack" && f.move && f.move.type === "handrain" && !metaMap.huevas_1) {
    const mt = f.move.t;
    if (mt < 18) {
      dx -= 5; dy = -3; sx = 1.07; sy = 0.94; rot = -0.07;
    } else if (mt < 48) {
      dx += 10; dy = 2; sx = 1.14; sy = 0.94; rot = 0.09;
    } else if (mt < 92) {
      dx += 2; dy = Math.sin(mt * 0.4) * 3; sx = 1.05; sy = 0.98; rot = Math.sin(mt * 0.25) * 0.05;
    }
  }
  const prevS = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(X, Y);
  ctx.scale(f.facing * sc, sc);
  ctx.translate(dx, dy);
  if (rot) ctx.rotate(rot);
  ctx.scale(sx, sy);
  if (f.flash > 0 && f.flash % 2 === 0) ctx.filter = "brightness(1.7)";
  ctx.drawImage(im, -anc[0], -anc[1]);
  ctx.filter = "none";
  ctx.restore();
  ctx.imageSmoothingEnabled = prevS;
}

function portrait(f, x, y, w, h) {
  const pack = ASSETS.chars[f.def.id];
  const im = pack ? (h <= 64 ? (imgOk(pack.hud) ? pack.hud : pack.card) : (imgOk(pack.card) ? pack.card : pack.hud)) : null;
  ctx.save();
  rrect(x, y, w, h, 6);
  ctx.clip();
  if (im) {
    const prevS = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    if (f.facing < 0) {
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(im, 0, 0, w, h);
    } else {
      ctx.drawImage(im, x, y, w, h);
    }
    ctx.imageSmoothingEnabled = prevS;
  }
  ctx.restore();
}
