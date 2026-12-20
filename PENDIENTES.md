# Pendientes — EcuadorFighter

Lista guardada de lo que falta por completar y probar en el proyecto.

*Actualizado: 2026-12-20*

---

## 1. Sprites pendientes
- [x] **Ciclos de caminar/rodar reales de 6 frames (`wf_1..6.png`) completados para los 8/8 personajes** (`correa`, `bucaram`, `lucio`, `noboa`, `luisao`, **`luisa`**, **`revishhh`**, **`lenin`**).
- [x] **Manos dobles planas de Revishhh (`assets/revishhh/sprites/palmhand.png`, `184×104`, `rem_magenta=0`)** en vista 3/4 elevada con ambas palmas planas hacia abajo, dedos rectos ligeramente separados y ambos tatuajes, con 2 aplastones dobles animados. *(Respaldo frontal en `palmhand_front.png`.)*

---

## 2. Pruebas en vivo pendientes (navegador)
Hasta ahora el código pasó `node --check` y los assets fueron verificados por imagen/audio, pero falta probarlo jugando directamente abriendo `index.html`:

- [ ] **Revishhh — Definitiva `¡Uh, por las Huevas!`** (`ENTRENAMIENTO`, tecla `T` en J1 / `O` en J2):
  - Verificar fluidez y alineación de pies de `huevas_1.png` → `huevas_6.png`.
  - Comprobar que las palmas gigantes caen bien encima del rival y el timing respecto al audio.
  - Revisar el balance de volumen entre `assets/revishhh/huevas_1.mp3` (`-12.7 dB` media / `-2.7 dB` máx.) y `huevas_2.mp3` (`2.12 s`, `-17.9 dB` media / `0.0 dB` máx., ya recortado antes del efecto final en `4.58 s`; bajar ~`1 dB` si se nota saturado).
- [ ] **Animaciones de caminar**: probar los 5 personajes con `wf_1..6.png` (`correa`, `bucaram`, `lucio`, `noboa`, `luisao`) avanzando y retrocediendo.
- [ ] **VS Local (misma PC)**: comprobar que ambos jugadores (`WASD + F/G/H/T` y `Flechas + K/L/Ñ/O`) puedan seleccionar y pelear sin conflictos de teclas.
- [ ] **VS Online (código)**: probar creando sala en una pestaña/PC y uniéndose desde otra, validando que se sincronicen los audios (`huevas_1`, `huevas_2`, `don_diablo`, `bandido`) y las palmas de Revishhh.
- [ ] **Escenarios y banderas**: revisar que las banderas ondeen limpias sin sombras/cajas en Carondelet y Mitad del Mundo.

---

## 3. Mejoras opcionales / futuro
- [ ] Añadir **segundas definitivas (`super2`, `T×2` / `O×2`)** y/o audios característicos para los demás personajes (`bucaram`, `lucio`, `lenin`, `noboa`, `luisa`, `luisao`).
- [ ] *(Opcional)* Generar un atlas unificado actualizado que incluya `huevas_1..6` en `assets/revishhh/revishhh_spritesheet.png` y `revishhh_sprites.json` (actualmente los PNG sueltos y el respaldo `revishhh_super_huevas.png` ya están guardados y cargan directo en el juego).
- [ ] *(Opcional)* Limpiar clips de prueba temporales dentro del directorio `scratch/` de la conversación.

---

## Completado recientemente (referencia)
- [x] Estructura modular del proyecto (`css/`, `js/data/`, `js/renderer/`, `js/game/`, `js/net/`, `README.md`).
- [x] Modos **VS LOCAL (MISMA PC)**, **VS ONLINE (CÓDIGO)** vía PeerJS WebRTC y **ENTRENAMIENTO**.
- [x] 4 escenarios `960×540` pixel art + banderas animadas limpias (Carondelet y Mitad del Mundo).
- [x] 8 personajes con 18 sprites base + retratos + poses de selección.
- [x] Definitiva dedicada de **Lenín Moreno** (`Giro de 180°`, `super_1..6.png`).
- [x] Segunda definitiva de **Rafael Correa** (`Don Diablo`, `T×2`, `don_diablo_1..6.png` + `don_diablo.mp3`).
- [x] Audio especial de **Abdalá Bucaram** (`H`, `bandido.mp3`).
- [x] Definitiva nueva de **Revishhh** (`¡Uh, por las Huevas!`): sprites `huevas_1..6.png` (de Google AI Studio), audios `huevas_1.mp3` y `huevas_2.mp3` alternados, y lluvia de palmas gigantes pixel-art hacia abajo.
