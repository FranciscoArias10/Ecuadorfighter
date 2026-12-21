/* =========================================================
   ECUADORFIGHTER — Roster de personajes
   ========================================================= */
"use strict";

const CHARS = [
  {
    id: "correa", name: "RAFAEL CORREA", nick: '"El Mashi"',
    skin: "#ddb089", hair: "#e6e6e6", brows: "#9a9a9a", hairStyle: "side",
    outfit: "embroidery", top: "#f7f4ea", acc: "#1e9d57", acc2: "#d9342b", pants: "#2e2f3a", shoes: "#2b1d14",
    extras: [], speed: 4.2, power: 1.0,
    special: { name: "Correazo", type: "whip", reach: 195 },
    super: { name: "Sabatina Infinita", type: "bigproj", kind: "bubble", text: "¡SABATINA!", color: "#1e9d57" },
    super2: { name: "Don Diablo", type: "dance", kind: "notes", text: "♪♫", color: "#ff3b3b" },
    quote: "Esto lo resolvemos en la próxima sabatina."
  },
  {
    id: "bucaram", name: "ABDALÁ BUCARAM", nick: '"El Loco"',
    skin: "#c9946a", hair: "#161616", hairStyle: "wavy",
    outfit: "flashy", top: "#d6262f", acc: "#ffd23f", pants: "#f2f2f2", shoes: "#111111",
    extras: ["mustache"], smile: true, speed: 4.6, power: 0.95,
    special: { name: "Bailecito del Loco", type: "proj", kind: "lyric", text: "¡AMANTE BANDIDO!", speed: 6.2 },
    super: { name: "La Fuerza de los Pobres", type: "stampede", kind: "crowd", color: "#d6262f" },
    super2: { name: "Rock de la Cárcel", type: "dance", kind: "notes", text: "♪♫", color: "#ffd23f" },
    quote: "¡Un loco que ama también sabe pegar!"
  },
  {
    id: "lucio", name: "LUCIO GUTIÉRREZ", nick: '"El Coronel"',
    skin: "#b98258", hair: "#151515", hairStyle: "milcap", capColor: "#4b5d33",
    outfit: "military", top: "#56683a", acc: "#e8c547", pants: "#44542f", shoes: "#111111",
    extras: [], speed: 4.0, power: 1.1,
    special: { name: "Golpe de Coronel", type: "dash", spd: 11 },
    super: { name: "Tanquetazo", type: "bigproj", kind: "tank" },
    quote: "Disciplina militar, mi estimado."
  },
  {
    id: "lenin", name: "LENÍN MORENO", nick: '"El Giro"',
    skin: "#e2b48e", hair: "#d0d0d0", brows: "#bdbdbd", hairStyle: "bald",
    outfit: "suit", top: "#27324c", acc: "#9b1c2c", pants: "#27324c", shoes: "#111111",
    extras: ["beard", "glasses"], beard: "#d4d4d4", wheelchair: true, speed: 4.4, power: 1.0,
    special: { name: "Silla Turbo", type: "dash", spd: 12.5 },
    super: { name: "Giro de 180°", type: "rush" },
    quote: "Sobre ruedas y sin frenos."
  },
  {
    id: "noboa", name: "DANIEL NOBOA", nick: '"El Bananero"',
    skin: "#e9c29d", hair: "#2a1f1a", hairStyle: "slick",
    outfit: "suit", top: "#1c2a4d", acc: null, pants: "#1c2a4d", shoes: "#3a2416",
    extras: ["stubble"], speed: 4.5, power: 0.95,
    special: { name: "Bananazo", type: "proj", kind: "banana", speed: 7, arc: true },
    super: { name: "Lluvia Bananera", type: "rain", kind: "banana" },
    quote: "Eso fue más fácil que exportar bananas."
  },
  {
    id: "luisa", name: "LUISA GONZÁLEZ", nick: '"La Candidata"', female: true,
    skin: "#d4a27c", hair: "#151010", hairStyle: "long",
    outfit: "blazer", top: "#37c06b", acc: "#ffffff", pants: "#2a2a2a", shoes: "#111111",
    extras: ["lipstick", "earrings"], speed: 4.4, power: 1.0,
    special: { name: "Ola Verde", type: "proj", kind: "wave", color: "#37c06b", speed: 6.5 },
    super: { name: "Marea Verde", type: "bigproj", kind: "wave", color: "#37c06b" },
    quote: "La marea verde no se detiene."
  },
  {
    id: "revishhh", name: "REVISHHH", nick: '"El Streamer"',
    skin: "#d8a982", hair: "#2a1a12", hairStyle: "messy",
    outfit: "hoodie", top: "#7b3fe4", acc: "#ffffff", pants: "#222222", shoes: "#eeeeee",
    extras: ["headset"], speed: 4.6, power: 0.95,
    special: { name: "Chat Explosivo", type: "proj", kind: "bubble", text: "GG", color: "#7b3fe4", speed: 7.5 },
    super: { name: "¡Uh, por las Huevas!", type: "handrain", kind: "palmhand", color: "#ff9a3c" },
    quote: "GG, nadie me gana en directo."
  },
  {
    id: "luisao", name: "LUISAO", nick: '"El Clipero"',
    skin: "#c7936a", hair: "#1b1b1b", hairStyle: "cap", capColor: "#ff7a00",
    outfit: "hoodie", top: "#1f1f1f", acc: "#ff7a00", pants: "#2f3b56", shoes: "#ffffff",
    extras: [], speed: 4.3, power: 1.05,
    special: { name: "Clip Viral", type: "proj", kind: "phone", speed: 8 },
    super: { name: "Modo En Vivo", type: "rush" },
    quote: "Clipeado y subido. ¡Dale follow!"
  }
];
