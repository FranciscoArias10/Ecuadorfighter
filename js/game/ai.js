/* =========================================================
   ECUADORFIGHTER — IA (CPU)
   ========================================================= */
"use strict";

function aiInput(me, op) {
  const I = { left: false, right: false, up: false, down: false, p: false, k: false, s: false, x: false };
  const A = me.ai || (me.ai = { t: 0, act: "wait", blockT: 0, decided: false, fired: false, low: false });
  const dx = op.x - me.x;
  const dist = Math.abs(dx);
  const F = dx > 0 ? "right" : "left";
  const B = dx > 0 ? "left" : "right";
  const threatP = G.proj.some((p) => p.owner !== me && ((p.vx > 0 && p.x < me.x) || (p.vx < 0 && p.x > me.x) || p.vx === 0) && Math.abs(p.x - me.x) < 190);
  const threatM = op.state === "attack" && dist < 230;
  if (threatM || threatP) {
    if (!A.decided) {
      A.decided = true;
      if (Math.random() < 0.6) { A.blockT = 22; A.low = !!(op.move && op.move.lvl === "low"); }
    }
  } else A.decided = false;

  if (A.blockT > 0 && me.state !== "attack") {
    A.blockT--;
    I[B] = true;
    if (A.low) I.down = true;
    return I;
  }
  if (--A.t <= 0) {
    const r = Math.random();
    const proj = me.def.special.type === "proj";
    if (dist > 300) { A.act = proj && r < 0.35 ? "special" : r < 0.85 ? "approach" : "jumpin"; A.t = A.act === "special" ? 20 : 18 + ((Math.random() * 25) | 0); }
    else if (dist > 130) { A.act = r < 0.42 ? "approach" : r < 0.57 ? "jumpin" : r < 0.72 ? "special" : r < 0.84 ? "retreat" : "wait"; A.t = 12 + ((Math.random() * 18) | 0); }
    else { A.act = r < 0.24 ? "p" : r < 0.44 ? "k" : r < 0.56 ? "cp" : r < 0.68 ? "ck" : r < 0.77 ? "special" : r < 0.88 ? "retreat" : "wait"; A.t = A.act === "retreat" || A.act === "wait" ? 14 : 10 + ((Math.random() * 8) | 0); }
    if (me.meter >= 100 && Math.random() < 0.45 && dist < 380) A.act = "super";
    A.fired = false;
  }
  switch (A.act) {
    case "approach": I[F] = true; break;
    case "retreat":  I[B] = true; break;
    case "jumpin":   if (!A.fired) { I.up = true; I[F] = true; A.fired = true; } else if (me.y > 30 && me.vy < 0 && dist < 120) I.k = true; break;
    case "p": case "k": if (!A.fired) { I[A.act] = true; A.fired = true; } break;
    case "cp":       I.down = true; if (!A.fired) { I.p = true; A.fired = true; } break;
    case "ck":       I.down = true; if (!A.fired) { I.k = true; A.fired = true; } break;
    case "special":  if (!A.fired) { I.s = true; A.fired = true; } break;
    case "super":    if (!A.fired) { I.x = true; A.fired = true; } break;
  }
  return I;
}
