/* =========================================================
   ECUADORFIGHTER — Cargador de assets y metadatos de sprites
   ========================================================= */
"use strict";

const ASSETS = { stages: {}, chars: {}, props: { ship: [], gull: [] } };
const FLAG_IMGS = {};

const SPRITE_META = {
  correa: {
    idle: [52, 172], walk_1: [56, 174], walk_2: [58, 173],
    walk_a: [61, 174], walk_pass_a: [46, 179], walk_b: [63, 173], walk_pass_b: [52, 177],
    wf_1: [52, 172], wf_2: [47, 174], wf_3: [57, 167], wf_4: [52, 171], wf_5: [47, 174], wf_6: [59, 165],
    crouch: [46, 136], jump: [50, 160], block: [53, 173],
    punch: [51, 169], kick: [56, 173], crouch_punch: [49, 127], crouch_kick: [62, 114],
    jump_punch: [56, 163], jump_kick: [60, 136], hit: [59, 164], ko: [96, 55], win: [50, 175],
    correazo: [72, 154], sabatina: [50, 158], select_pose: [62, 171],
    don_diablo_1: [45, 166], don_diablo_2: [62, 183], don_diablo_3: [68, 181],
    don_diablo_4: [52, 172], don_diablo_5: [52, 172], don_diablo_6: [60, 184]
  },
  lucio: {
    idle: [53, 172], walk_1: [50, 174], walk_2: [48, 174],
    walk_a: [53, 174], walk_pass_a: [46, 179], walk_b: [50, 174], walk_pass_b: [47, 178],
    wf_1: [59, 172], wf_2: [48, 176], wf_3: [54, 170], wf_4: [58, 173], wf_5: [48, 176], wf_6: [52, 173],
    crouch: [46, 129], jump: [49, 169], block: [53, 169],
    punch: [45, 154], kick: [50, 155], crouch_punch: [42, 120], crouch_kick: [53, 104],
    jump_punch: [53, 143], jump_kick: [51, 123], hit: [51, 152], ko: [89, 52], win: [41, 165],
    special: [67, 137], super: [52, 155], select_pose: [43, 163]
  },
  bucaram: {
    idle: [53, 172], walk_1: [52, 171], walk_2: [52, 171],
    walk_a: [56, 171], walk_pass_a: [46, 176], walk_b: [53, 171], walk_pass_b: [46, 175],
    wf_1: [55, 172], wf_2: [48, 175], wf_3: [59, 172], wf_4: [61, 173], wf_5: [48, 178], wf_6: [48, 171],
    crouch: [47, 129], jump: [47, 151], block: [52, 167],
    punch: [50, 171], kick: [53, 174], crouch_punch: [48, 129], crouch_kick: [60, 105],
    jump_punch: [57, 156], jump_kick: [61, 133], hit: [56, 159], ko: [91, 53], win: [54, 169],
    special: [52, 169], super: [70, 148], select_pose: [56, 167],
    rock_1: [43, 183], rock_2: [52, 165], rock_3: [60, 142],
    rock_4: [88, 151], rock_5: [57, 176], rock_6: [53, 179],
    loco_1: [55, 176], loco_2: [73, 197], loco_3: [79, 168],
    loco_4: [47, 172], loco_5: [92, 155], loco_6: [53, 196],
    helicoptero: [145, 64],
    crowd_1: [123, 206], crowd_2: [123, 206], crowd_3: [123, 206], crowd_4: [123, 206]
  },
  lenin: {
    idle: [62, 152], walk_1: [62, 143], walk_2: [62, 152],
    walk_a: [62, 144], walk_pass_a: [62, 143], walk_b: [62, 153], walk_pass_b: [62, 152],
    wf_1: [65, 150], wf_2: [65, 150], wf_3: [66, 150], wf_4: [66, 152], wf_5: [74, 151], wf_6: [65, 151],
    crouch: [62, 137], jump: [65, 150], block: [62, 151],
    punch: [55, 152], kick: [58, 147], crouch_punch: [56, 133], crouch_kick: [57, 130],
    jump_punch: [58, 150], jump_kick: [70, 147], hit: [66, 148], ko: [78, 107], win: [62, 156],
    special: [62, 129], super: [65, 149], select_pose: [62, 151],
    super_1: [68, 150], super_2: [57, 152], super_3: [62, 146], super_4: [62, 150], super_5: [63, 145], super_6: [62, 153]
  },
  noboa: {
    idle: [48, 172], walk_1: [40, 174], walk_2: [51, 169],
    walk_a: [42, 174], walk_pass_a: [39, 179], walk_b: [55, 169], walk_pass_b: [42, 173],
    wf_1: [59, 172], wf_2: [41, 175], wf_3: [56, 170], wf_4: [61, 173], wf_5: [41, 175], wf_6: [55, 170],
    crouch: [50, 143], jump: [45, 169], block: [48, 168],
    punch: [46, 171], kick: [53, 171], crouch_punch: [43, 127], crouch_kick: [56, 109],
    jump_punch: [56, 163], jump_kick: [60, 126], hit: [55, 166], ko: [96, 57], win: [41, 177],
    special: [45, 162], super: [58, 179], select_pose: [36, 178],
    rain_1: [48, 171], rain_2: [75, 154], rain_3: [47, 202],
    rain_4: [42, 198], rain_5: [36, 178], rain_6: [48, 172],
    banana: [21, 23]
  },
  luisa: {
    idle: [44, 168], walk_1: [42, 168], walk_2: [39, 169],
    walk_a: [46, 168], walk_pass_a: [40, 173], walk_b: [42, 169], walk_pass_b: [36, 173],
    wf_1: [41, 165], wf_2: [32, 168], wf_3: [47, 167], wf_4: [41, 165], wf_5: [33, 168], wf_6: [46, 164],
    crouch: [39, 126], jump: [40, 156], block: [44, 166],
    punch: [42, 168], kick: [51, 168], crouch_punch: [39, 126], crouch_kick: [51, 108],
    jump_punch: [47, 156], jump_kick: [52, 118], hit: [53, 163], ko: [96, 48], win: [41, 171],
    special: [45, 157], super: [57, 156], select_pose: [41, 170]
  },
  revishhh: {
    idle: [50, 170], walk_1: [47, 175], walk_2: [46, 174],
    walk_a: [51, 175], walk_pass_a: [44, 180], walk_b: [49, 174], walk_pass_b: [45, 178],
    wf_1: [45, 165], wf_2: [39, 169], wf_3: [54, 163], wf_4: [45, 165], wf_5: [38, 170], wf_6: [45, 168],
    crouch: [46, 139], jump: [46, 159], block: [50, 171],
    punch: [49, 177], kick: [56, 180], crouch_punch: [48, 139], crouch_kick: [59, 118],
    jump_punch: [61, 169], jump_kick: [59, 140], hit: [63, 167], ko: [99, 66], win: [57, 182],
    special: [58, 162], super: [71, 173], select_pose: [44, 179],
    huevas_1: [63, 168], huevas_2: [55, 165], huevas_3: [60, 154],
    huevas_4: [88, 174], huevas_5: [82, 166], huevas_6: [52, 172],
    palmhand: [92, 52]
  },
  luisao: {
    idle: [51, 170], walk_1: [54, 171], walk_2: [48, 168],
    walk_a: [59, 171], walk_pass_a: [44, 176], walk_b: [50, 168], walk_pass_b: [48, 172],
    wf_1: [58, 170], wf_2: [44, 175], wf_3: [58, 168], wf_4: [59, 169], wf_5: [44, 176], wf_6: [44, 171],
    crouch: [47, 136], jump: [48, 157], block: [51, 166],
    punch: [51, 182], kick: [57, 183], crouch_punch: [49, 141], crouch_kick: [59, 126],
    jump_punch: [68, 170], jump_kick: [58, 146], hit: [65, 170], ko: [99, 54], win: [51, 181],
    special: [59, 165], super: [70, 166], select_pose: [57, 181]
  }
};

const CHAR_SPECIAL_SPR = { correa: "correazo", lucio: "special", bucaram: "special", lenin: "special", noboa: "special", luisa: "special", revishhh: "special", luisao: "special" };
const CHAR_SUPER_SPR   = { correa: "sabatina", lucio: "super",   bucaram: "super",   lenin: "super",   noboa: "super",   luisa: "super",   revishhh: "super",   luisao: "super" };

const ASSET_VER = "20261222d";

function loadImg(src) {
  const im = new Image();
  const isHttp = typeof location !== "undefined" && location.protocol && location.protocol.startsWith("http");
  im.src = isHttp ? src + (src.includes("?") ? "&" : "?") + "v=" + ASSET_VER : src;
  return im;
}

function imgOk(im) {
  return !!(im && im.complete && im.naturalWidth > 0);
}

function initAssets() {
  for (const k in STAGE_FILES) ASSETS.stages[k] = loadImg(STAGE_FILES[k]);
  for (let i = 1; i <= 4; i++) {
    ASSETS.props.ship.push(loadImg(`assets/stages/props/ship_${i}.png`));
    ASSETS.props.gull.push(loadImg(`assets/stages/props/seagull_${i}.png`));
  }
  for (const sk in STAGE_FLAGS) {
    FLAG_IMGS[sk] = STAGE_FLAGS[sk].map((f) => Object.assign({ im: loadImg(f.file) }, f));
  }
  for (const id in SPRITE_META) {
    const c = {
      spr: {},
      card: loadImg(`assets/${id}/portrait_card.png`),
      hud: loadImg(`assets/${id}/portrait_hud.png`),
      hero: loadImg(`assets/${id}/select_hero.png`),
      port: loadImg(`assets/${id}/portrait.png`)
    };
    for (const p in SPRITE_META[id]) c.spr[p] = loadImg(`assets/${id}/sprites/${p}.png`);
    ASSETS.chars[id] = c;
  }
}
