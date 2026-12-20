# EcuadorFighter

Juego de pelea arcade 2D en pixel art ambientado en Ecuador (8 peleadores, 4 escenarios, banderas animadas, audios y multijugador Local + Online por código).

## Estructura del proyecto

```text
Ecuadorfighter/
├── index.html                 # Punto de entrada limpio
├── css/
│   └── styles.css             # Estilos globales y overlay de salas online
├── js/
│   ├── config.js              # Constantes (W, H, GY, MAXHP), modos y mapas de teclas
│   ├── utils.js               # Helpers matemáticos y primitivas de canvas
│   ├── audio.js               # Web Audio SFX, voz TTS y clips MP3 (Don Diablo, Bandido)
│   ├── assets.js              # Carga de escenarios, banderas y metadatos de sprites
│   ├── main.js                # Bootstrap, teclado, loop principal y despacho de escenas
│   ├── data/
│   │   ├── characters.js      # Roster de los 8 peleadores
│   │   ├── moves.js           # Frame data de golpes, especiales y súpers
│   │   └── stages.js          # Escenarios y coordenadas de banderas animadas
│   ├── renderer/
│   │   ├── stages.js          # Render de escenarios y banderas ondeando
│   │   ├── fighter.js         # Render de sprites, retratos y ciclos de caminata
│   │   ├── effects.js         # Proyectiles, chispas, polvo y anillos
│   │   └── ui.js              # Banner ECUADORFIGHTER, menús, selección, HUD y lobby
│   ├── game/
│   │   ├── fighter.js         # Clase Fighter (física, bloqueo, doble toque súper)
│   │   ├── combat.js          # Hitboxes, colisiones, daño y proyectiles
│   │   ├── ai.js              # IA de la CPU
│   │   └── engine.js          # Estado global G, flujo de rondas y menús
│   └── net/
│       └── online.js          # Multijugador P2P WebRTC por código (PeerJS)
└── assets/
    ├── stages/                # 4 escenarios 960×540 + versiones limpias + archive/
    │   └── flags/             # Banderas pixel art extraídas para animación en vivo
    └── <id>/                  # Sprites, spritesheet, JSON, retratos y audios por peleador
```

## Modos de juego

1. **1 JUGADOR vs CPU** — Elige tu peleador y rival controlado por IA.
2. **VS LOCAL (MISMA PC)** — Dos personas en la misma computadora:
   - **J1:** `W A S D` · Puño `F` · Patada `G` · Especial `H` · Súper 1/2 `T` / `T×2`
   - **J2:** `↑ ← ↓ →` · Puño `K` / `Num 1` · Patada `L` / `Num 2` · Especial `Ñ` / `Num 3` · Súper 1/2 `O` / `O×2`
3. **VS ONLINE (CÓDIGO)** — Conexión directa P2P (**PeerJS / WebRTC**, sin necesidad de servidor propio):
   - Un jugador pulsa **Crear sala** y comparte el código de **6 caracteres**.
   - El rival escribe el código y pulsa **Unirse**.
   - El anfitrión es **P1** (controla la simulación y elige escenario); el rival es **P2** (ambos juegan con `WASD` o `Flechas` en su PC).
   - *Nota:* Requiere conexión a internet para cargar PeerJS y negociar la conexión WebRTC. Para jugar por internet entre redes distintas, puedes subir esta carpeta tal cual a GitHub Pages, Cloudflare Pages o Netlify.
4. **ENTRENAMIENTO** — Tiempo `∞`, barra de súper siempre llena, regeneración automática de vida y atajos: `1` Quieto · `2` Agachado · `3` Bloqueo · `4` CPU · `R` Reset.
5. **CONTROLES** — Guía rápida en pantalla.

## Cómo ejecutar

- **En local:** abre `index.html` directamente (funciona sin `fetch` ni errores CORS gracias a scripts clásicos ordenados con `defer`).
- **Con servidor local (opcional):** `py -m http.server 8000` y abre `http://localhost:8000`.
