/* =========================================================
   ECUADORFIGHTER — Escenarios y coordenadas de banderas
   ========================================================= */
"use strict";

const STAGE_FILES = {
  carondelet: "assets/stages/carondelet_clean.png",
  las_penas: "assets/stages/las_penas_clean.png",
  centro_historico: "assets/stages/centro_historico.png",
  mitad_del_mundo: "assets/stages/mitad_del_mundo_clean.png"
};

const STAGE_FLAGS = {
  carondelet: [
    { file: "assets/stages/flags/carondelet_flag_0.png", x: 480, y: 110, w: 34, h: 39, phase: 0.0, amp: 2.2 },
    { file: "assets/stages/flags/carondelet_flag_1.png", x: 337, y: 171, w: 15, h: 24, phase: 1.15, amp: 1.6 },
    { file: "assets/stages/flags/carondelet_flag_2.png", x: 610, y: 171, w: 16, h: 24, phase: 2.3, amp: 1.6 }
  ],
  mitad_del_mundo: [
    { file: "assets/stages/flags/mitad_del_mundo_flag_0.png", x: 518, y: 107, w: 28, h: 23, phase: 0.0, amp: 1.8 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_1.png", x: 318, y: 243, w: 34, h: 43, phase: 1.15, amp: 2.0 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_2.png", x: 280, y: 247, w: 32, h: 43, phase: 2.3, amp: 1.9 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_3.png", x: 240, y: 253, w: 30, h: 44, phase: 3.45, amp: 1.8 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_4.png", x: 204, y: 263, w: 28, h: 38, phase: 4.6, amp: 1.7 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_5.png", x: 172, y: 271, w: 24, h: 41, phase: 5.75, amp: 1.6 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_6.png", x: 142, y: 281, w: 28, h: 37, phase: 6.9, amp: 1.5 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_7.png", x: 642, y: 243, w: 32, h: 45, phase: 8.05, amp: 2.0 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_8.png", x: 682, y: 248, w: 32, h: 45, phase: 9.2, amp: 1.9 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_9.png", x: 720, y: 255, w: 24, h: 45, phase: 10.35, amp: 1.8 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_10.png", x: 756, y: 263, w: 18, h: 43, phase: 11.5, amp: 1.7 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_11.png", x: 788, y: 271, w: 24, h: 40, phase: 12.65, amp: 1.6 },
    { file: "assets/stages/flags/mitad_del_mundo_flag_12.png", x: 819, y: 283, w: 13, h: 32, phase: 13.8, amp: 1.5 }
  ]
};
