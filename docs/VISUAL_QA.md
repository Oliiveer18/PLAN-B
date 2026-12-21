# Control de calidad visual: Fase 0 + A1 HD + vitrinas proporcionadas

- `docs/qa/density_comparison.png`: prueba aislada de 30/40/60 con igual tamaño en pantalla. El oro, las hojas y el cristal son claramente más legibles a 60. No es captura del juego.
- `docs/qa/before_displays_near.png` y `scene_14_near.png`: antes/después ejecutando el renderizador Canvas real con la misma semilla y tiempo, sin DOM/HUD ni Safari.
- `scene_broken_settled_near.png`: estado roto visible durante simulación; `scene_empty.png`: estado posterior. El JSON registra los índices de estado observados.
- 6 recursos A1 procesados y 4 variantes utilizadas; 12 estados HD de vitrina (tres tipos), metadatos y fallback. Las cajas conservan el mismo pivote.
- La prueba nativa de sprites y el test visual automatizado comprueban alfa, croma, grupos y reloj; test_sim.js ejecuta 72 partidas (ver salida). No es una suite con aserciones de victoria.
- `tests/test_displays.js`: 8/8 objetivos accesibles y saqueados en simulación real con órdenes manuales; prueba de ambas casillas de las tres horizontales y valor total constante.
- `render_qa.cjs` ejercita las 12 imágenes de estado sobre una escena de prueba controlada. `display_layout.png` es un render de esa escena sin personajes, no una partida.
- Capturas obtenidas con @napi-rs/canvas, no navegador. Tipografía y HUD no validados. El renderer de Node no reproduce exactamente el rasterizador ni las fuentes de Safari.
- Pendiente: iPhone real, ritmo, tactilidad, PWA, rendimiento. El proyecto aún se ve claramente por debajo de la referencia; la diferencia más grande es la calidad de personajes y paredes. No se declara nivel comercial alcanzado.

## Kay HD
- `tests/test_kay.js`: 66 poses y 72 casos direccionales; comprueba el reloj de simulación, alternancia de paso, parpadeo y fallback.
- `tests/kay_animation_preview.cjs`: demostración controlada del renderizador Canvas real con idle, movimiento, tareas, combate, daño, caída y rescate; compara contra legacy. No es una grabación de partida.
- Las capturas anteriores de esta página corresponden a la fase de vitrinas y muestran al Kay legacy.
- Pendiente validar en Safari/iPhone real, incluido el rendimiento; no se declara 60 FPS sostenidos.
- `docs/qa/kay_scene_14_near.png`: render posterior a Kay HD, misma semilla y tiempo que `scene_14_near.png`. `docs/qa/kay_checks.txt`: resultados comprobados de atlas, simulación y Canvas.

## Kay modular (v13)
- `tests/test_kay.js` verifica que las nueve poses antes armadas proceden de `modular_hands.png`, que los sockets se encuentran dentro de los recortes y que el equipo cambia sin cambiar el estado del cuerpo, además de caída, tareas y dirección.
- `tests/kay_equipment_preview.cjs` compara 16 ejemplos con el render real y compara píxeles entre cuerpo vacío, pistola y compacta en la misma postura. `docs/qa/kay_equipment.png` es una composición de prueba, no una pantalla real de inventario.
- Sin cambios de mecánicas; sigue pendiente iPhone real y la conversión de otros personajes.
