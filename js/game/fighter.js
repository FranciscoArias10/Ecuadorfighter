/* =========================================================
   ECUADORFIGHTER — Clase Fighter (estado, física y súpers)
   ========================================================= */
"use strict";

class Fighter {
  constructor(def, side) {
    this.def = def;
    this.side = side;
    this.meter = 0;
    this.reset();
  }

  reset() {
    const s = this.side;
    this.x = s ? 640 : 320;
    this.y = 0; this.vx = 0; this.vy = 0;
    this.facing = s ? -1 : 1;
    this.hp = MAXHP; this.dispHp = MAXHP;
    this.state = "idle"; this.stateT = 0;
    this.t = (Math.random() * 100) | 0;
    this.move = null; this.stun = 0; this.inv = 0;
    this.crouching = false; this.combo = 0;
    this.buf = null; this.inp = EMPTY;
    this.flash = 0; this.superWait = 0; this.ai = null; this.callout = null;
  }

  get grounded() { return this.y <= 0 && this.vy <= 0; }
  set(s) { if (this.state !== s) { this.state = s; this.stateT = 0; } }
  force(s) { this.state = s; this.stateT = 0; }

  hurt() {
    const low = this.crouching && this.y <= 0;
    return { x0: this.x - 26, x1: this.x + 26, y0: this.y, y1: this.y + (low ? 100 : 160) };
  }

  canBlock(lvl, dir) {
    if (this.y > 0) return false;
    if (!["idle", "walk", "crouch", "block"].includes(this.state)) return false;
    const back = dir > 0 ? this.inp.right : this.inp.left;
    if (!back) return false;
    if (lvl === "low" && !this.inp.down) return false;
    if (lvl === "air" && this.inp.down) return false;
    return true;
  }

  startMove(key) {
    const m = Object.assign({}, MOVES[key], { key, t: 0, hit: false, lastHit: -99 });
    if (key === "s") {
      Object.assign(m, SPECIALS[this.def.special.type], this.def.special);
      if (this.def.id === "bucaram") playBandido();
      else if (this.def.id === "lenin") {
        playLenin();
        this.callout = { text: "¡NO HAY TEXTO!", t: 0, max: 66, switchAt: 999, color: "#6ef2ff" };
      } else SFX.special();
    }
    this.move = m;
    this.force("attack");
    this.crouching = key === "cp" || key === "ck";
    if (!m.air) this.vx = 0;
    SFX.whoosh();
  }

  startSuper(isSecond = false) {
    this.meter = 0;
    this.superWait = 0;
    const sp = isSecond && this.def.super2 ? this.def.super2 : this.def.super;
    this.move = Object.assign({}, SUPERS[sp.type], sp, { key: "x", t: 0, hit: false, lastHit: -99, superNum: isSecond ? 2 : 1 });
    this.force("attack");
    this.crouching = false;
    this.vx = 0;
    this.inv = this.move.st + (this.move.type === "rush" || this.move.type === "dance" ? this.move.ac : (this.move.type === "stampede" ? 72 : (this.move.type === "handrain" ? 18 : 6)));
    G.freeze = { t: 50, who: this, side: this.side, name: sp.name, num: isSecond ? 2 : 1 };
    if (this.def.id === "correa" && sp.type === "dance") {
      playDonDiablo();
    } else if (this.def.id === "bucaram" && sp.type === "stampede") {
      playFuerzaPobres();
      this.callout = { text: "¡LOS POBRES", text2: "LLORAMOS DE ALEGRÍA!", t: 0, max: 130, switchAt: 52, color: "#ffe45e", color2: "#ff4b3b" };
    } else if (this.def.id === "bucaram" && sp.type === "dance") {
      if (isSecond) playRockCarcel();
      else playLocoAhora();
    } else if (this.def.id === "revishhh" && sp.type === "handrain") {
      playHuevas();
    } else {
      SFX.super();
    }
  }

  endMove() {
    this.move = null;
    const c = this.y <= 0 && this.inp.down;
    this.crouching = c;
    this.force(this.y > 0 ? "jump" : (c ? "crouch" : "idle"));
  }

  update(inp, op) {
    this.t++; this.stateT++;
    if (this.inv > 0) this.inv--;
    if (this.flash > 0) this.flash--;
    if (this.callout && ++this.callout.t >= this.callout.max) this.callout = null;
    this.inp = inp;
    if (this.buf && --this.buf.t < 0) this.buf = null;
    for (const b of ["x", "s", "k", "p"]) if (inp[b]) { this.buf = { b, t: 7 }; break; }

    const st = this.state;
    if (st === "ko" || st === "win") { this.physics(); return; }
    if (st === "down") {
      this.physics();
      if (this.grounded && this.stateT > 58) { this.force("idle"); this.inv = 14; this.combo = 0; }
      return;
    }
    if (st === "hit" || st === "block") {
      if (st === "block") this.crouching = inp.down;
      this.physics();
      if (this.stun > 0) this.stun--;
      else if (this.grounded) { this.force("idle"); this.combo = 0; }
      return;
    }
    if (st === "attack") {
      const m = this.move;
      m.t++;
      this.doMove(m, op);
      this.physics();
      if (this.state !== "attack") return;
      if ((m.air && this.grounded && m.t > 2) || m.t >= m.st + m.ac + m.rc) this.endMove();
      return;
    }
    if (st === "jump") {
      if (this.buf && (this.buf.b === "p" || this.buf.b === "k")) {
        this.startMove(this.buf.b === "p" ? "jp" : "jk");
        this.buf = null;
      }
      this.physics();
      if (this.state === "jump" && this.grounded && this.stateT > 2) {
        this.force("idle"); this.vx = 0; dust(this.x);
      }
      return;
    }

    this.facing = op.x >= this.x ? 1 : -1;
    const fwd = this.facing > 0 ? inp.right : inp.left;
    const back = this.facing > 0 ? inp.left : inp.right;
    this.crouching = inp.down;

    if (this.buf) {
      const b = this.buf.b;
      this.buf = null;
      if (b === "x") {
        if (this.meter >= 100) {
          if (this.def.super2) {
            if (this.superWait > 0) { this.startSuper(true); this.physics(); return; }
            this.superWait = 16;
          } else { this.startSuper(false); this.physics(); return; }
        }
      } else if (b === "s") {
        if (!(this.def.special.type === "proj" && G.proj.some((p) => p.owner === this && !p.sup))) {
          this.startMove("s"); this.physics(); return;
        }
      } else {
        this.startMove(b === "p" ? (inp.down ? "cp" : "p") : (inp.down ? "ck" : "k"));
        this.physics(); return;
      }
    }
    if (this.superWait > 0) {
      if (--this.superWait <= 0 && this.meter >= 100) { this.startSuper(false); this.physics(); return; }
    }

    if (inp.up) {
      this.force("jump"); this.crouching = false;
      this.vy = 15.5; this.vx = (fwd ? 1 : back ? -1 : 0) * this.def.speed * 1.1 * this.facing;
      SFX.jump();
    } else if (inp.down) { this.set("crouch"); this.vx = 0; }
    else if (fwd)        { this.set("walk");   this.vx = this.def.speed * this.facing; }
    else if (back)       { this.set("walk");   this.vx = -this.def.speed * 0.8 * this.facing; }
    else                 { this.set("idle");   this.vx = 0; }
    this.physics();
  }

  doMove(m, op) {
    const act = m.t >= m.st && m.t < m.st + m.ac;
    if (m.type === "dash" || m.type === "rush" || m.type === "dance") {
      if (act && !(m.type === "dash" && m.hit)) this.vx = this.facing * m.spd;
      else this.vx *= 0.75;
    } else if (!m.air) this.vx *= 0.6;

    if (m.t === m.st) {
      if (m.type === "proj") spawnSpecialProj(this, m);
      if (m.type === "bigproj") spawnBig(this, m);
    }
    if (m.type === "stampede") {
      // Avión sobrevuela y Abdalá salta desde arriba hacia el suelo
      if (m.t === 1) {
        this.y = 330;
        this.vy = -1.5;
        spawnCampaignPlane(this);
        SFX.whoosh();
      } else if (m.t === 2) {
        this.vy = Math.min(this.vy, -3);
      }
      if (this.y > 0 && this.vy < -16) this.vy = -16;
      if (m.t === m.st) {
        spawnCrowdStampede(this, op, m, 0, false); // desde atrás
        G.shake = Math.max(G.shake, 7);
      }
      if (m.t === m.st + 14) spawnCrowdStampede(this, op, m, 1, true);  // desde adelante
      if (m.t === m.st + 32) spawnCrowdStampede(this, op, m, 2, false); // desde atrás
      if (m.t === m.st + 46) spawnCrowdStampede(this, op, m, 3, true);  // desde adelante (remate)
    }
    if (m.type === "rain" && act && (m.t - m.st) % 7 === 0) spawnRain(this, op, m);
    if (m.type === "handrain" && act) {
      const mt = m.t - m.st;
      if (mt === 0) {
        sparks(this.x + this.facing * 52, GY - 118, "#ffe45e", 14);
        G.shake = Math.max(G.shake, 4);
        spawnPalmHand(this, op, m, 0, 0, false);
      } else if (mt === 34) {
        spawnPalmHand(this, op, m, 0, 1, true);
      }
    }
    if (m.type === "dance" && act && (m.t - m.st) % 14 === 0) {
      if (m.kind === "heart") {
        mkProj(this, { kind: "heart", color: m.color || "#ff4fa3", vx: this.facing * 8.2, y: 108 + rand(-30, 38), dmg: 18, hs: 12, bs: 6, push: 2, size: 1.05, sup: true });
      } else {
        mkProj(this, { kind: "notes", text: "♪♫", color: "#ffd23f", vx: this.facing * 8.5, y: 105 + rand(-28, 36), dmg: 18, hs: 12, bs: 6, push: 2, size: 1.15, sup: true });
      }
      sparks(this.x + this.facing * rand(15, 65), GY - rand(70, 155), `hsl(${(m.t * 23) % 360},95%,65%)`, 7);
    }
    if (act && m.x1 !== undefined && (m.multi ? m.t - m.lastHit >= m.multi : !m.hit)) {
      const box = atkBox(this, m);
      const hb = op.hurt();
      if (overlap(box, hb)) {
        const px = this.facing > 0 ? Math.min(box.x1, op.x) : Math.max(box.x0, op.x);
        const py = GY - (Math.max(box.y0, hb.y0) + Math.min(box.y1, hb.y1)) / 2;
        if (applyHit(this, op, m, this.facing, px, py)) { m.hit = true; m.lastHit = m.t; }
      }
    }
  }

  physics() {
    if (this.y > 0 || this.vy > 0) {
      this.vy -= 0.85;
      this.y += this.vy;
      if (this.y <= 0) {
        this.y = 0; this.vy = 0;
        if (this.state === "down" || this.state === "ko") {
          dust(this.x); G.shake = Math.max(G.shake, 5); SFX.thud();
        }
      }
    }
    if (this.y <= 0 && ["hit", "block", "down", "ko", "win"].includes(this.state)) this.vx *= 0.85;
    this.x = clamp(this.x + this.vx, 36, W - 36);
  }
}
