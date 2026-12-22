/* =========================================================
   ECUADORFIGHTER — Colisiones, daño y proyectiles
   ========================================================= */
"use strict";

function atkBox(a, m) {
  return {
    x0: a.facing > 0 ? a.x + m.x0 : a.x - m.x1,
    x1: a.facing > 0 ? a.x + m.x1 : a.x - m.x0,
    y0: a.y + m.y0,
    y1: a.y + m.y1
  };
}

function overlap(A, B) {
  return A.x0 < B.x1 && A.x1 > B.x0 && A.y0 < B.y1 && A.y1 > B.y0;
}

function separate(a, b) {
  if (a.state === "ko" || b.state === "ko" || Math.abs(a.y - b.y) > 110) return;
  const MIN = 52;
  let dx = b.x - a.x;
  if (Math.abs(dx) >= MIN) return;
  const sgn = dx === 0 ? (a.facing > 0 ? 1 : -1) : Math.sign(dx);
  const push = (MIN - Math.abs(dx)) / 2;
  a.x = clamp(a.x - sgn * push, 36, W - 36);
  b.x = clamp(b.x + sgn * push, 36, W - 36);
  dx = b.x - a.x;
  if (Math.abs(dx) < MIN) {
    if (a.x <= 36 || a.x >= W - 36) b.x = a.x + sgn * MIN;
    else a.x = b.x - sgn * MIN;
  }
}

function applyHit(a, d, m, dir, px, py) {
  if (d.inv > 0 || d.state === "ko" || d.state === "down" || G.phase !== "fight") return false;
  if (d.canBlock(m.lvl, dir)) {
    d.force("block"); d.stun = m.bs; d.vx = dir * m.push * 0.9; d.move = null;
    if (m.chip) d.hp = Math.max(1, d.hp - Math.round(m.dmg * 0.12));
    a.meter = Math.min(100, a.meter + 3);
    d.meter = Math.min(100, d.meter + 4);
    SFX.block(); sparks(px, py, "#7fd3ff", 8); G.hitstop = 4;
    return true;
  }
  d.combo = d.state === "hit" ? d.combo + 1 : 1;
  const scale = Math.max(0.45, 1 - (d.combo - 1) * 0.1);
  const dmg = Math.round(m.dmg * (a.def.power || 1) * scale);
  d.hp = G.mode === MODES.TRAINING ? Math.max(1, d.hp - dmg) : Math.max(0, d.hp - dmg);
  d.move = null; d.flash = 8; d.crouching = d.crouching && d.y <= 0;
  if (G.mode === MODES.TRAINING) { G.trLastHit = dmg; G.trHealT = 55; }
  a.meter = Math.min(100, a.meter + dmg * 0.14);
  d.meter = Math.min(100, d.meter + dmg * 0.08);
  if (d.combo >= 2) G.combo[a.side] = { n: d.combo, t: 70 };
  sparks(px, py, "#ffe35a", m.heavy ? 16 : 11);
  (m.heavy || m.kd ? SFX.heavy : SFX.hit)();
  G.hitstop = m.heavy || m.kd ? 7 : 5;
  if (m.heavy || m.kd) G.shake = Math.max(G.shake, 6);
  if (d.hp <= 0) { d.force("ko"); d.vy = 11; d.vx = dir * 7; d.inv = 99999; onKO(d); return true; }
  if (m.kd || d.y > 0) { d.force("down"); d.vy = Math.max(7, d.vy); d.vx = dir * 4.5; d.inv = 0; }
  else { d.force("hit"); d.stun = m.hs; d.vx = dir * m.push; }
  return true;
}

function mkProj(o, c) {
  const p = Object.assign({ owner: o, x: o.x + o.facing * 55, y: 118, vx: 0, vy: 0, g: 0, size: 1, dmg: 70, hs: 16, bs: 12, push: 5, lvl: "mid", hits: 1, multi: 0, t: 0, lastHit: -99, dir: o.facing, chip: true, heavy: false, sup: false }, c);
  G.proj.push(p);
  return p;
}

function spawnSpecialProj(o, m) {
  const p = mkProj(o, { kind: m.kind, text: m.text, color: m.color, vx: o.facing * (m.speed || 7) });
  if (m.arc) { p.vy = 7.5; p.g = 0.32; p.y = 125; }
  if (m.kind === "wave") p.y = 32;
  if (m.kind === "lyric") p.y = 112;
}

function spawnBig(o, m) {
  const p = mkProj(o, { kind: m.kind, text: m.text, color: m.color, vx: o.facing * 6.5, size: 2.1, hits: 5, multi: 7, dmg: 38, hs: 14, bs: 8, push: 3, heavy: true, sup: true });
  if (m.kind === "wave" || m.kind === "tank") p.y = 46;
}

function spawnRain(o, op, m) {
  const p = mkProj(o, { kind: m.kind, color: m.color, vx: 0, size: 1.3, dmg: 30, hs: 16, bs: 8, push: 2, lvl: "air", sup: true, dir: Math.sign(op.x - o.x) || 1 });
  p.x = clamp(op.x + rand(-75, 75), 40, W - 40);
  p.y = 560; p.vy = -2; p.g = 0.5;
}

function spawnCampaignPlane(o) {
  const dir = o.facing || 1;
  mkProj(o, {
    kind: "plane",
    noHit: true,
    x: dir > 0 ? -150 : W + 150,
    y: 372,
    vx: dir * 13.5,
    vy: 0,
    size: 1.0,
    hits: 99,
    dir,
    sup: true
  });
}

function spawnCrowdStampede(o, op, m, waveIdx = 0, fromFront = false) {
  const dir = fromFront ? -(o.facing || 1) : (o.facing || 1);
  // Salen tanto de atrás como de adelante corriendo hacia Abdalá y aplastando al rival
  const startX = dir > 0 ? -170 : W + 170;
  const isFinal = waveIdx === 3;
  mkProj(o, {
    kind: "crowd",
    x: startX,
    y: 48,
    vx: dir * (10.6 + waveIdx * 0.3),
    vy: 0,
    size: 1.0,
    waveIdx,
    dmg: isFinal ? 58 : 34,
    hs: 20,
    bs: 10,
    push: isFinal ? 9.5 : 5.0,
    lvl: "low",
    hits: 4,
    multi: 10,
    heavy: true,
    kd: isFinal,
    chip: true,
    dir,
    sup: true
  });
}

function spawnPalmHand(o, op, m, offsetX = 0, handIdx = 0, isFinisher = false) {
  const tx = clamp(op.x + offsetX, 110, W - 110);
  const p = mkProj(o, {
    kind: m.kind || "palmhand",
    color: m.color || "#ff9a3c",
    vx: 0,
    size: isFinisher ? 1.55 : 1.28,
    dmg: isFinisher ? 135 : 105,
    hs: 28,
    bs: 15,
    push: isFinisher ? 8 : 2.5,
    lvl: "air",
    heavy: true,
    sup: true,
    kd: isFinisher,
    hits: 99,
    didHit: false,
    slamPhase: "warn",
    slamT: 0,
    dir: Math.sign(op.x - o.x) || o.facing
  });
  p.x = tx;
  p.y = 430;
  p.vy = 0;
  p.g = 0;
}

function updateProj() {
  for (const p of G.proj) {
    p.t++;
    if (p.slamPhase) {
      p.slamT++;
      const d = G.f[p.owner.side ^ 1];
      if (p.slamPhase === "warn") {
        // Sigue suavemente al rival mientras asoma arriba antes de caer
        p.x = clamp(lerp(p.x, d.x, 0.25), 110, W - 110);
        p.y = 430 + Math.sin(p.slamT * 0.6) * 4;
        if (p.slamT >= 10) { p.slamPhase = "fall"; p.slamT = 0; p.vy = -12; }
      } else if (p.slamPhase === "fall") {
        p.vy -= 2.4;
        p.y += p.vy;
        const hw = 78 * p.size;
        const hh = 42 * p.size;
        const box = { x0: p.x - hw, x1: p.x + hw, y0: p.y - hh, y1: p.y + hh };
        if (!p.didHit && overlap(box, d.hurt())) {
          if (applyHit(p.owner, d, p, p.dir, p.x, GY - Math.max(40, p.y))) {
            p.didHit = true;
          }
        }
        const floorY = 44 * p.size;
        if (p.y <= floorY) {
          p.y = floorY;
          p.vy = 0;
          p.slamPhase = "stick";
          p.slamT = 0;
          dust(p.x - 45);
          dust(p.x + 45);
          sparks(p.x, GY - 18, p.kd ? "#ff9a3c" : "#ffe45e", p.kd ? 20 : 14);
          G.shake = Math.max(G.shake, p.kd ? 13 : 8);
          SFX.thud();
        }
      } else if (p.slamPhase === "stick") {
        if (p.slamT >= (p.kd ? 13 : 8)) { p.slamPhase = "rise"; p.slamT = 0; p.vy = 26; }
      } else if (p.slamPhase === "rise") {
        p.vy += 2.2;
        p.y += p.vy;
        if (p.y > 600) p.hits = 0;
      }
      continue;
    }
    p.x += p.vx;
    if (p.g) p.vy -= p.g;
    p.y += p.vy;
    if (p.noHit) {
      if (p.x < -280 || p.x > W + 280 || p.t > 240) p.hits = 0;
      continue;
    }
    const d = G.f[p.owner.side ^ 1];
    const hs = 18 * p.size;
    const hw = p.kind === "lyric" ? 50 * p.size : (p.kind === "crowd" ? 105 * p.size : hs);
    const hh = p.kind === "lyric" ? 24 * p.size : (p.kind === "crowd" ? 76 * p.size : hs);
    const box = { x0: p.x - hw, x1: p.x + hw, y0: p.y - hh, y1: p.y + hh };
    if ((p.multi ? p.t - p.lastHit >= p.multi : true) && overlap(box, d.hurt())) {
      const dir = p.vx ? Math.sign(p.vx) : p.dir;
      if (applyHit(p.owner, d, p, dir, p.x, GY - p.y)) {
        p.hits--; p.lastHit = p.t;
        if (p.kind === "crowd") {
          dust(d.x);
          G.shake = Math.max(G.shake, p.kd ? 9 : 4);
        }
      }
    }
    if (p.g && p.y < 10 * p.size) { p.hits = 0; sparks(p.x, GY - 8, "#ffffff", 6); }
    if (p.x < -220 || p.x > W + 220 || p.t > 400) p.hits = 0;
  }
  for (const a of G.proj) {
    for (const b of G.proj) {
      if (a.kind === "palmhand" || b.kind === "palmhand" || a.kind === "plane" || b.kind === "plane" || a.kind === "crowd" || b.kind === "crowd") continue;
      if (a !== b && a.owner !== b.owner && a.hits > 0 && b.hits > 0 && Math.abs(a.x - b.x) < 13 * (a.size + b.size) && Math.abs(a.y - b.y) < 15 * (a.size + b.size)) {
        a.hits--; b.hits--;
        sparks((a.x + b.x) / 2, GY - (a.y + b.y) / 2, "#ffffff", 10);
        SFX.block();
      }
    }
  }
  G.proj = G.proj.filter((p) => p.hits > 0);
}
