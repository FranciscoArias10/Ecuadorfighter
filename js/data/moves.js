/* =========================================================
   ECUADORFIGHTER — Frame data de ataques, especiales y súpers
   ========================================================= */
"use strict";

const MOVES = {
  p:  { st: 4, ac: 3,  rc: 9,  dmg: 45, x0: 15, x1: 80,  y0: 112, y1: 150, hs: 14, bs: 10, push: 3.5, lvl: "mid" },
  k:  { st: 7, ac: 4,  rc: 15, dmg: 75, x0: 15, x1: 104, y0: 58,  y1: 115, hs: 18, bs: 12, push: 5.5, lvl: "mid", heavy: true },
  cp: { st: 4, ac: 3,  rc: 8,  dmg: 38, x0: 15, x1: 80,  y0: 50,  y1: 85,  hs: 13, bs: 9,  push: 3,   lvl: "mid" },
  ck: { st: 7, ac: 4,  rc: 18, dmg: 65, x0: 10, x1: 110, y0: 0,   y1: 30,  hs: 18, bs: 12, push: 4,   lvl: "low", kd: true, heavy: true },
  jp: { st: 3, ac: 10, rc: 3,  dmg: 50, x0: 5,  x1: 74,  y0: 70,  y1: 135, hs: 15, bs: 10, push: 3,   lvl: "air", air: true },
  jk: { st: 5, ac: 12, rc: 3,  dmg: 70, x0: 5,  x1: 92,  y0: 15,  y1: 80,  hs: 18, bs: 12, push: 4.5, lvl: "air", air: true, heavy: true },
  s:  { lvl: "mid" }
};

const SPECIALS = {
  proj: { type: "proj", st: 12, ac: 2, rc: 18 },
  dash: { type: "dash", st: 8,  ac: 16, rc: 16, dmg: 95, x0: 0,  x1: 72,  y0: 30, y1: 150, hs: 20, bs: 14, push: 8, lvl: "mid", kd: true, heavy: true, chip: true },
  whip: { type: "whip", st: 10, ac: 6,  rc: 18, dmg: 85, x0: 40, x1: 195, y0: 95, y1: 145, hs: 18, bs: 12, push: 7, lvl: "mid", heavy: true, chip: true }
};

const SUPERS = {
  bigproj:  { type: "bigproj",  st: 10, ac: 2,  rc: 30 },
  rain:     { type: "rain",     st: 10, ac: 56, rc: 20 },
  stampede: { type: "stampede", st: 26, ac: 135, rc: 24 },
  handrain: { type: "handrain", st: 22, ac: 76, rc: 24 },
  rush:     { type: "rush",     st: 10, ac: 36, rc: 24, x0: 0,   x1: 88,  y0: 10, y1: 165, dmg: 34, multi: 6,  hs: 16, bs: 8,  push: 2.5, spd: 12,  lvl: "mid", chip: true },
  dance:    { type: "dance",    st: 18, ac: 78, rc: 24, x0: -25, x1: 150, y0: 0,  y1: 185, dmg: 38, multi: 12, hs: 18, bs: 10, push: 3.2, spd: 4.8, lvl: "mid", chip: true, heavy: true }
};
