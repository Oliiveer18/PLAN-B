# Pipeline de sprites HD
Fuente original: assets/ref/ia/ (PNG, nunca sobrescribir). Referencia global: assets/ref/joyeria_referencia.png. Referencia de materiales: vitrinas_lamina1_elegida.png.

## Uso
Desde PLAN-B:
```sh
python3 -m pip install -r tools/ia/requirements.txt
python3 tools/ia/conv.py assets/ref/ia/joyeria_props_A1.png tools/ia/joyeria_A1.json assets/props_A1_atlas.png --js js/props_atlas.js
python3 tools/ia/conv.py assets/ref/ia/vitrinas_lamina1_elegida.png tools/ia/vitrina_HD.json assets/vitrinas_HD_atlas.png --js js/vitrina_hd_atlas.js --symbol VIT_HD_ATLAS
python3 tests/test_assets.py
node tests/test_visual.js
node test_sim.js
```
Python es solo de producción; el juego no necesita Python ni APIs.

Configuración por lámina: grid [columnas, filas], chroma green/magenta/alpha/auto, tolerance ajustable, art_scale (2 para atlas de 60), assets con id/cell/target [máximo ancho, alto] y group para variantes. Los grupos comparten escala, frame y pivote; el opcional body_box separa la huella de las partículas. El conversor valida bordes, IDs duplicados, croma de perímetro y tamaños; ajusta proporción sin estirar. Alfa duro al reescalar. No impone 40 colores ni elimina verdes indiscriminadamente. Eliminar contaminación verde global solo con despill:true en láminas **sin** verde intencional (vitrina). Para futuros objetos verdes pedir fondo magenta o alfa. Si el mismo color exacto existe en objeto y fondo, no se puede distinguir automáticamente.

Atlas PNG + JSON + JS están versionados. Reproducir estados de vitrinas legacy, si hiciera falta, con conv_legacy.py (requiere OpenCV). No sobrescribir atlas aprobado legacy; queda fallback.

## Render
visual_config.js define RENDER_Z=6 y ART_SCALE=2. TS=10, LEGACY_ART_Z=3: mismas coordenadas, escalas jugables, hitboxes y encuadre. Escena, final y capa estática son 2400×1320; luz y viñeta se mantienen en 1200×660 y bloom a baja resolución. Los atlas 2× se dibujan 1:1 en framebuffer. Los recursos legacy se amplían 2× con nearest, sin prometer detalles nuevos. Las miniaturas se cachean.
El coste potencial de las superficies HD es superior; no confundir resolución 60 con 60 FPS. Si se necesita una prueba de calidad baja, RENDER_Z=3 (recalcula ART_SCALE al cargar); atlas HD seguirán funcionando. No se ha validado en equipo físico.

## Regenerar las variantes de vitrina
Desde la raíz del proyecto:
```sh
python tools/ia/conv.py assets/ref/ia/vitrinas_lamina1_elegida.png tools/ia/vitrina_HD.json assets/vitrinas_HD_atlas.png --js js/vitrina_hd_atlas.js --symbol VIT_HD_ATLAS
python tools/ia/conv.py assets/ref/ia/joyeria_variantes_expositores.png tools/ia/display_variants.json assets/display_variants_atlas.png --js js/display_variants_atlas.js --symbol DISPLAY_ATLAS
```
Las medidas de cuerpo del atlas y `G.DISPLAY_BODY` deben mantenerse sincronizadas. No confundir la caja visual y sus cristales con la huella sólida del mapa.

## Regenerar Kay HD
```sh
python3 tools/ia/build_kay.py
node tests/test_kay.js
```
Se conservan las seis láminas originales de Kay y `modular_hands.png`, `recovery.png` en `assets/ref/ia/kay/`. El conversor quita el croma magenta, fija escala por lámina y ancla pies; las poses derribadas se anclan al cuerpo. Exporta PNG, JSON y JS. El runtime usa el atlas HD directamente, con fallback legacy. Para revisar las animaciones mediante el Canvas real: `node tests/kay_animation_preview.cjs` (requiere @napi-rs/canvas; consulta los argumentos en el script). Es una demostración controlada, no una partida ni un benchmark.

## Equipamiento modular
El atlas del cuerpo v3 (75 poses) toma `aim`, `fire` y `smash_ready` únicamente de la lámina `modular_hands.png`, sin objetos. Se omiten las nueve poses antiguas con armas. `GRIPS` en `tools/ia/build_kay.py` define los puntos de agarre por pose y registra los sockets en PNG/JSON/JS (coordenadas en el crop nativo).
`js/equipment.js` conserva los sprites independientes como mapas de píxeles y los rasteriza una vez. `G.kayEquipmentLayers` decide capa y socket; todos los elementos usan la transformación del cuerpo, también al mirar a la izquierda. `weaponVisual` en la definición del personaje o en su instancia selecciona el aspecto en combate, sin cambios de inventario/daño. Los sockets de trabajo admiten herramientas, y los de bolsa muestran carga actual. No se necesita un PNG de arma distinto por personaje.
Prueba: `node tests/kay_equipment_preview.cjs ruta.png` (Canvas Node). El comparativo prueba los mismos fotogramas corporales con y sin objeto y con dos apariencias de arma, no una pantalla de inventario.

## Caída y recuperación
`recovery.png` aporta 12 poses; se omiten las tres poses previas `down` de `special.png`. `RECOVERY_PIVOTS` fija a mano los puntos de contacto para caída, cuerpo extendido y apoyo de rodilla; las 12 poses no tienen sockets de equipo. La selección de frames sigue edad de caída, progreso real de asistencia y `revivedT`. La pose `dead` es estática y no se selecciona por ninguna regla actual de simulación. `tests/kay_recovery_preview.cjs` exporta la demostración controlada a 18 FPS (no una partida). `tests/test_kay_recovery.js` prueba la orden de rescate y la recuperación real.
