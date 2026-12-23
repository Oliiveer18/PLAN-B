# PLAN B — Documento maestro de continuidad

> **Próxima tarea** · Venyi elige dirección con [el atraco entero](JOYERIA_ATRACO_ENTERO.md). Se recomienda reencuadrar la vista actual y rehacer personajes; la recomendación C · 2.5D queda retirada. El juego sigue en v14 hasta esa elección.

[Laboratorio v21.1 archivado](https://oliiveer18.github.io/PLAN-B/tools/kay/play.html?v=21.1)

> [**Kay v20.5 · Joyería**](../tools/kay/heist.html) · Martillazo aprobado. Inicio directo con martillo y recogida del diamante. Escáner reservado para acciones específicas. Recogida hacia el abdomen aprobada en el laboratorio.

> [**Kay v19.2 · Apuntado dinámico**](../tools/kay/aim.html) · Perfil aprobado por Venyi. Juego v14.

> [**Editor v18.1**](../tools/kay/editor.html) · Perfil de Kay, arrastre de codos y manos, ángulo del arma y JSON compatible con v18.

> **Actualización v17.3** · El laboratorio abre v17.2 frente a v17.3 (giro de cuerpo completo). La comparación v14/v17 sigue en el selector. Venyi aprobó el giro en reposo de nueve poses (450 ms) como referencia para el editor v18. Juego v14 intacto.
**Actualizado: 23 de diciembre de 2026 · responsable/usuario: Venyi**
**Estado:** base HD y vitrinas proporcionadas implementadas; Kay HD modular con caída/recuperación integrado; resto de la reconstrucción visual pendiente.

**Historial de animación.** [Fase 1.5 — Animación híbrida](ANIMACION_HIBRIDA.md) aprobada para prototipar. [Estudio v15 de Kay](KAY_V15.md) aprobado. [Perfil v16](KAY_V16.md) disponible en el laboratorio. Huida es la única carrera de v16, con un 30 % más de velocidad en el laboratorio. [Transiciones v17](KAY_V17.md) con giro en reposo v17.3 aprobado. El editor v18 está disponible en herramientas. El juego sigue en v14.

## 0. Cómo retomar el trabajo

- Repositorio y única fuente de verdad: [Oliiveer18/PLAN-B](https://github.com/Oliiveer18/PLAN-B), rama `main`.
- Juego: [GitHub Pages](https://oliiveer18.github.io/PLAN-B/). Versión jugable de referencia: `222bfa81ded72288489846696e130cb60089a14f`, denominada **v14 Kay recovery**. El despliegue de ese commit está confirmado como exitoso ([Actions](https://github.com/Oliiveer18/PLAN-B/actions/runs/50851358617)). Este documento y las mejoras de documentación/QA pueden estar en un commit posterior sin cambiar el runtime.
- En una sesión nueva, comprobar primero el estado de `main` y leer `docs/CONTINUIDAD.md`, `docs/ESTADO.md`, `docs/ROADMAP.md`, `docs/ART_DIRECTION.md` y `docs/ASSET_PIPELINE.md`. No reconstruir desde un ZIP de la fase 0 ni dar por vigente un archivo local de una sesión anterior.
- El repositorio incluye los PNG de referencia, las láminas fuente, atlas resultantes, código, scripts de construcción y capturas QA; no depende del historial de chat ni de rutas locales temporales.

### Instrucción para la próxima sesión

> Continúa PLAN B desde el último main de Oliiveer18/PLAN-B. Lee AGENTS.md, CONTINUIDAD.md y los documentos vigentes enlazados. La comparación de la joyería ya está hecha ([resultado](JOYERIA_ABC_RESULTADOS.md)). Pide o recoge la elección de Venyi antes de modificar el juego.

### Punto de reanudación · Perspectiva y profundidad de la joyería

- **Decisión tomada.** Priorizar las órdenes y la coordinación de personajes autónomos. Conservar v21.1 solo como experimento. Venyi observó cambios bruscos de pose, incoherencia del pañuelo y confusión sobre distancias en el suelo. La [comparativa visual](JOYERIA_ABC_RESULTADOS.md) está entregada en `tools/joyeria/` (QA: `node tests/joyeria_abc_qa.cjs`). Aún no se ha elegido entre 2D corregido, isométrica y 2.5D; se recomienda 2.5D. Hallazgo: v21.1 dibujaba a Kay a dos tercios de su escala.
- **Referencias aprobadas.** Giro en reposo v17.3 de 450 ms, perfil de apuntado v19.2 y martillazo y recogida v20.5. La gema se oculta contra el abdomen. Se descartaron la bandolera móvil y el bolsillo cerrado. Mantener el brazo de apoyo detrás de la cadera. Evitar el barrido visual al detenerse y comprobar pies y rodillas en carrera y al girar.
- **Alcance.** La [prueba v21.1](https://oliiveer18.github.io/PLAN-B/tools/kay/play.html?v=21.1) usa un recorte estático, un pedestal y límites propios. No hay disparo, IA, guardado ni inventario real. El giro responde sin pausa y la secuencia de robo bloquea el control cinco segundos. Revisar la respuesta al invertir dirección, el ajuste a la vitrina y la vuelta a la carrera. El desplazamiento libre usa rig.js con mezcla de marcha y carrera en play.js, no la trayectoria prefijada de motion.js.
- **Pruebas anteriores.** Chromium con mando simulado y táctil. Sin validación física de DualSense ni Safari en iPhone. Las pruebas del mando quedan fuera de la tarea de perspectiva.
- **Verificación reproducible.** Desde la raíz ejecutar `bash tests/run_checks.sh` y, con Playwright para Python y Chromium, `python3 tests/kay_play_qa.py`. Esta última sirve el repositorio en un puerto local temporal, abre los laboratorios y prueba mando simulado y táctil a 844 × 390. Publicar las pruebas aprobadas para compartir en GitHub Pages y proporcionar el enlace directo. Evitar depender de archivos temporales de otra sesión.


## 1. Objetivo del producto y preferencias

PLAN B es un juego original de atracos para navegador/PWA, pensado especialmente para iPhone horizontal. La banda actúa de manera autónoma; el jugador selecciona personaje, da órdenes, activa señuelo o Plan B, controla velocidad/pausa y cámara. Referencia artística principal: escena nocturna de una joyería de lujo, con pixel art pintado de alta definición, personajes con personalidad, mármol, oro, luces cálidas y contrastes ricos. **La referencia es una meta visual, no una captura actual ni un nivel comercial ya alcanzado.**

Preferencias confirmadas por Venyi:
- Prioridad máxima: resultado visual profesional, no aspecto de prototipo hecho deprisa. Personajes vivos, no figuras estáticas; coherencia de estilo, tamaño, perspectiva y silueta.
- No delegar al usuario recortar, dibujar, montar atlas o animar recursos; producirlos y validarlos con herramientas disponibles. Mostrar comparativas antes de aprobar cambios importantes de identidad de personajes.
- Mantener armas, martillos, herramientas y bolsa de botín en sprites/slots independientes; **nunca incrustarlos en el cuerpo**. Vestimenta canónica y accesorios de identidad pueden formar parte del diseño corporal; equipamiento intercambiable separado.
- El derribado no debe parecer dormido. Distinguir impacto/dolor, caída, inconsciencia, incorporación y pose inerte. No cambiar las reglas a muerte permanente sin pedirlo expresamente.
- Explicar resultados de forma compacta y honesta. El trabajo técnico/visual se hace en el entorno disponible; no usar el Mac de Venyi como equipo de pruebas de rendimiento. iPhone real sigue pendiente.
- Conservar lógica de juego, IA, economía, órdenes, colisiones y guardados al modernizar la presentación; avanzar por entregas comprobables.

## 2. Estado ejecutable y arquitectura

No es Godot ni un proyecto 3D. PLAN B es HTML/CSS/JavaScript clásico, Canvas 2D y PWA estática, sin servidor de juego, compilación web o dependencias remotas necesarias para jugar. Los requisitos Python/Node son herramientas de producción y QA, no del runtime web.

| Archivo | Responsabilidad |
|---|---|
| `index.html`, `css/style.css` | UI, pantalla inicial, guarida, partida, resultados y adaptación de orientación |
| `js/data.js` | mapas, banda, estilos de atraco, equipo existente, mejoras, datos estáticos |
| `js/sim.js` | simulación autónoma, tareas/órdenes, interacción, alarma, policía, botín, fuga, rescate |
| `js/main.js` | UI, eventos, bucle `requestAnimationFrame`, economía y guardado local |
| `js/visual_config.js` | RENDER_Z=6, LEGACY_ART_Z=3, ART_SCALE=2 |
| `js/render.js`, `js/art.js`, `js/deco.js` | Canvas, escena, composición, profundidad Y, props, luces, cámaras y efectos |
| `js/sprites.js`, `js/equipment.js` | selección de poses Kay, capas de equipo, pivotes, fallback |
| `js/scenes.js`, `js/audio.js` | portada, guarida, miniaturas y audio |
| `manifest.webmanifest`, `sw.js` | instalación PWA, precache offline (versión `planb-v14-kay-recovery`) |
| `assets/ref`, `assets/*atlas*`, `js/*atlas.js`, `tools/ia` | producción, metadatos y fuentes gráficas reproducibles |

- Mapas 40×22 casillas; `G.TS=10` unidades lógicas por casilla. Densidad activa **60 píxeles nativos/casilla**, framebuffer base 2400×1320; geometría artística legacy 30 px/casilla. Las superficies de iluminación/viñeta permanecen a menor resolución. Escalado nearest-neighbor. No confundir 60 px/casilla con 60 FPS medidos. El bucle visual usa rAF y subdivide pasos de sim a <=1/30 s; la fluidez real depende del dispositivo.
- Juego ya contiene tres objetivos: Joyería Brillante, Casino Dorado, Banco Central; tres estilos: sigilo, rápido, agresivo. Equipo inicial Kay/Vega/Brisa/Tano con Nico disponible; Mimi/Rex desbloqueables. Guardado local `planb_save_v1`; conservar compatibilidad y no borrar partidas para actualizar arte. No hay multijugador ni servidor, ni muerte permanente.

## 3. Referencias y estándar visual vigente

- `assets/ref/joyeria_referencia.png`: objetivo de calidad y ambiente del usuario (no plano exacto).
- `assets/ref/ia/vitrinas_lamina1_elegida.png`: referencia de materiales elegida. Las otras láminas `vitrinas_descartada_*.png` son históricas, no canon.
- `assets/ref/kay_referencia.png`: identidad histórica de Kay; los sprites corporales aprobados en `assets/ref/ia/kay/` y atlas v3 son referencia activa de producción, no el atlas antiguo `assets/kay_atlas.png`.
- Estilo: pixel art pintado premium de contorno oscuro, sombras ricas violeta/marrón, luz cálida superior izquierda, vista frontal ligeramente elevada 3/4, materiales legibles a tamaño del juego. No fotorrealismo, micro-ruido, degradados borrosos, texto ni cortes en láminas.
- Objetos: madera oscura, oro pulido, terciopelo burdeos, cristal, mármol crema, paredes teal con molduras doradas, luz ámbar y exterior nocturno. Separar píxeles del arte de coordenadas lógicas; no agrandar modelos para ocultar falta de detalle.
- Fuentes: PNG de cada pieza centrada en celda, margen, croma plano (verde #00FF00 salvo verdes en la pieza: magenta #FF00FF; Kay usa magenta); sin suelo/sombra proyectada, con sombreado interno. Mantener original intacto. Usar pivotes comunes y alfa duro en atlas.

## 4. Entregas realizadas: vitrinas y entorno A1

| Recurso en juego | Medida de cuerpo nativa | Estado |
|---|---:|---|
| 4 vitrinas verticales | 84×77 px (antes 120×110) | reducción lineal 30%; intacta/agrietada/rota/vacía |
| 3 vitrinas horizontales | 105×69 px | huella de dos casillas, cuatro estados, cristal roto permanece al vaciarse |
| 1 pedestal interactivo | 38×84 px | huella de una casilla, cuatro estados, cristal roto permanece al vaciarse |
| 4 palmeras, mostradores, apliques | ver atlas y registro | props HD y profundidad/luz decorativa |

8 puntos de joyas en total con mismo valor, peso y tiempo de saqueo. Se liberaron cinco casillas sólidas; trayectoria, centro de órdenes, selección y efectos adaptados a huellas. Se mantienen los otros mapas y economía. Se confirma que A1 tiene seis recursos producidos, cuatro tipos/variantes usados (palmera, mostrador intacto, saqueado, aplique); pedestal interactivo usa el atlas específico, cámara mural de A1 aún no integrada. Vitrina vertical vacía tiene defecto pendiente: vuelve a parecer con cristal intacto. La horizontal/pedestal sí mantienen rotura.

Hito previo del repositorio tras proporciones: `a2be206cf44cae607c8b8f38a02b0032b2bab20e`. No restaurar ese estado salvo para una comparación aislada.

## 5. Kay — canon, animación y modularidad (v14)

**Identidad:** Cerebro, piel oscura, dreadlocks negros con detalles claros, pañuelo burdeos/rojo, ropa táctica negra-violeta, cadena y zapatillas claras. Complexión ligeramente más robusta que el Kay antiguo. Altura de pie ~124 px nativos, tres vistas (frente/perfil derecho/espalda) y perfil izquierdo reflejado. Mayor detalle y proporción consistente. Kay es el único personaje convertido al estándar HD, los restantes siguen en renderer procedural legacy.

- 75 poses corporales activas, atlas `assets/kay_hd_atlas.png` de 1344×1290 (metadatos JSON/JS v3), ocho láminas fuente `idle`, `walk`, `run`, `work`, `combat`, `special`, `modular_hands`, `recovery`. Las poses originales con armas incrustadas y las tres posturas de sueño quedaron excluidas del atlas de runtime; se conservan las fuentes originales como historial.
- Idle respiración/parpadeo; caminar/correr; manipulación/saqueo, hack, cerradura, taladro, romper cristal, apuntar, disparar, impacto, caída, inconsciente, auxiliar/recogida, incorporación y pose inerte. Retrato, portada y guarida usan Kay HD. Relojes ligados a `simT`; pausa y velocidad sincronizan los estados. Aún hay cuatro fotogramas dibujados en los ciclos de caminar/correr/trabajo; algunos bucles comparten poses y variación de cadencia. No fabricar promesas de animación a 60 FPS ni afirmar perfección. Acciones sin máscara no idle usan fallback legacy.
- `G.kayPose` selecciona la pose; `G.kayEquipmentLayers` retorna elementos por socket/orden. `G.EQUIPMENT_SPRITES` vive en `js/equipment.js`, rasteriza mapas de píxeles una sola vez. Pistola, compacta visual, martillo, scanner, ganzúa, taladro, bolsa. `weaponVisual` cambia el aspecto del arma en combate; `equipment` permite override visual en fixtures. Bolsa solo con botín salvo una prueba explícita. Los elementos siguen espejo y escala del cuerpo y se dibujan por delante/detrás según dirección. La variante compacta es visual, **no inventario de armas, selector UI o estadísticas nuevas**.
- Caída: impacto → desequilibrio → mano/rodilla al suelo → cuerpo extendido; sombra de contacto, mínima respiración inconsciente. Rescate real 2,6 s: en la parte final se apoya/levanta, `revivedT` es marca de presentación al recuperar 40 % vida. Las nuevas órdenes/combatir tienen prioridad para evitar deslizar rodillas. No retraso jugable añadido. `dead` es recurso visual totalmente inerte, reservado para futuro; el juego actual utiliza `down` recuperable o `arrested`.
- Historial: Kay HD `9dab86a9ea39353fdda1799c57d8021915179c1e`; modular `72cc55bdae6629a144748b82f131b733d876449f`; caída/recuperación `222bfa81ded72288489846696e130cb60089a14f`.

## 6. Proceso profesional para el siguiente personaje (Vega)

**Tras validar la fase 1.5:** mostrar una comparación de Vega actual/HD en la misma escala que Kay y aprobar identidad visual antes de adaptar la biblioteca compartida y producir poses específicas. Datos reales de `G.CREW`: Hacker, color cian `#38e8ff`, gafas/visor, pelo oscuro, pantalón azul oscuro. La referencia de escena lo muestra con vestimenta azul y gorra; el diseño procedural actual usa `style:'bun'`. Es una discrepancia a resolver artísticamente en la comparación, no un diseño canónico ya aprobado. No copiar a Kay recoloreándolo; Vega requiere propia silueta, actitud y estilo coherente.

1. Leer datos y art direction, mostrar comparación a tamaño real; usar Kay HD como estándar de detalle y proporción. No empezar 8 láminas de todos a la vez.
2. Definir poses base sin máscara y con máscara/visor, perfil, espalda, frontal. Animaciones con pasos alternos reales, apoyos y respiración; cuidar consistencia por plano. Hoja de manos vacías para apuntar, retroceder, manipular y golpear, sin armas ni accesorios intercambiables incorporados.
3. Generar estados de trabajo relevantes (hackeo prioritario para Vega), correr/caminar, ayudar/recoger, daño/caída/apoyo/KO, inerte reservado. Mantener pies y pivote; comprobar planos, separación de celdas, sombras y silueta.
4. Generalizar la selección de atlases/renderer hoy específica de Kay de forma incremental, con registry por ID y sockets por personaje, reutilizando `equipment.js` en lugar de duplicar código de cada arma. Mantener fallback y el aspecto aprobado de Kay. No hacer un refactor masivo de simulación para añadir sprites.
5. Integrar retrato/guarida/HUD/portada donde corresponda, probar estado real, mostrar comparación y demo animada. Ejecutar regresiones y publicar un commit pequeño. Solo extender al resto cuando supere el gate visual.

**Recomendación paralela:** terminar vertical slice de joyería (paredes modulares, suelo, escaparate, cámara/encuadre, interior/exterior) antes de multiplicar trabajo en casino/banco. El orden entre Vega y arquitectura puede ajustarse según evaluación del usuario; no declarar completa la Fase 1 hasta verlo en iPhone.

## 7. Roadmap vigente (sin porcentajes inventados)

| Fase | Estado | Criterio de salida |
|---|---|---|
| 0 · Fundamentos HD y props | Implementada; QA Canvas, iPhone pendiente | atlas reproducibles, escala y objetivos accesibles |
| 1 · Vertical slice joyería | Parcial: Kay HD hecho; arquitectura/suelo/encuadre pendientes | escena jugable coherente y validación real en iPhone |
| 1.5 · Animación híbrida | Control directo aparcado. Conservar referencias aprobadas | animaciones y transiciones aprobadas, regresiones descartadas y validación móvil |
| 2 · Banda y PNJ | Kay ya integrado; Vega siguiente, Brisa/Tano/Nico/Mimi/Rex y empleados/guardias/policías pendientes | personajes vivos, retratos, equipo modular y estados |
| 3 · Joyería completa | Parcial, 8 objetivos + A1; falta cámara mural, vidrio vertical vacío, exterior/acabados | materiales, escala y luces coherentes |
| 4 · Impacto, HUD y control | Pendiente mejorar | efectos, audio, HUD, toques, feedback, pruebas de flujo |
| 5 · Casino y banco | Mapas jugables legacy; actualización HD pendiente | extender estándar validado |
| 6 · Guarida, portada, persecución y pulido | Jugables / arte principalmente legacy | versión PWA completa, visual y rendimiento reales |

## 8. QA reproducible, pruebas y límites

Última prueba de runtime v14: 100 combinaciones dirección/estado, 75 poses; 12 nuevas poses de recuperación; 72 simulaciones emparejadas idénticas contra v13 (mismo RNG, objetivos, estilos, semillas; resultados, posición/vida/estado/botín de banda y estadísticas); 8/8 vitrinas accesibles, 3/3 segundos tiles de horizontales válidos; 7/7 pruebas de assets; atlas reproducible byte a byte; rescate real controlado completa 40 % HP; smoke Canvas en los tres mapas, persecución y hit-test; comprobaciones sintácticas. Archivos `docs/qa/kay_recovery_checks.txt`, `kay_modular_checks.txt`, `kay_checks.txt` y `VISUAL_QA.md`. Las 72 partidas no significan 72 victorias. No se midieron FPS ni rendimiento en dispositivo real. Las comparativas/demos Canvas son renders reales de funciones del juego bajo condiciones controladas, no grabaciones de una partida en Safari.

**Ejecutar en entorno de desarrollo capaz**, no hacer benchmarks en el Mac de Venyi. Desde raíz (Python 3 y Node disponibles; Pillow/Numpy solo producción):

```sh
python3 -m pip install -r tools/ia/requirements.txt
bash tests/run_checks.sh
# Comparación determinista opcional: dos checkouts distintos del repositorio.
node tests/test_sim_equivalence.cjs /ruta/checkout-base /ruta/checkout-candidato
# Canvas QA opcional, requiere @napi-rs/canvas disponible en Node.
node tests/render_qa.cjs . /ruta/qa-fuera-del-repo
node tests/kay_equipment_preview.cjs /ruta/comparativa.png
node tests/kay_recovery_preview.cjs /ruta/frames-recovery
# Correr localmente si se necesita inspección web:
python3 -m http.server 8000
```

`tests/run_checks.sh` verifica sintaxis, rutas de precache, lógica visual, vitrinas, estados Kay, rescate y atlas; el nuevo test `test_kay_asset.py` reconstruye el atlas en una carpeta temporal sin tocar los assets activos. `test_sim.js` es una exploración de resultados, no una prueba determinista de equivalencia; el nuevo `test_sim_equivalence.cjs` fija también `Math.random`. Consultar `ASSET_PIPELINE.md` para reconstrucciones de arte. Si se altera una mecánica conscientemente, la equivalencia puede cambiar y debe documentarse; no exigir igualdad tras un cambio jugable intencional.

**Gate iPhone pendiente:** abrir Pages en Safari horizontal, comprobar HUD/selecciones y órdenes en todas las vistas/velocidades, animaciones y objetivos, pausa, rescate/KO, guardar/continuar, instalar desde Compartir → Añadir a pantalla de inicio, comprobar carga offline tras primera visita. No olvidar probar actualización de SW sin pérdida de guardado local. Evaluar fluidez real, sin suponer 60 FPS. Si aparece caché antigua, primero cerrar/reabrir y actualizar; advertir antes de borrar datos porque se perdería progreso. No prometer que el usuario ya hizo esta prueba.

## 9. Documentos y evidencias

- `CONTINUIDAD.md`: entrada autoritativa para nueva sesión; `ESTADO.md`: alcance actual; `ROADMAP.md`: secuencia; `ART_DIRECTION.md`: canon; `ASSET_REGISTRY.md`: inventario; `ASSET_PIPELINE.md`: regeneración; `VISUAL_QA.md`: metodología/resultados.
- `DIRECCION_ARTISTICA.md`, `PROMPT_MAESTRO.txt`: históricos, no anulan este estándar. `PLAN_VISUAL_IA.md`: catálogo de prompts actualizado con reglas modulares, no cronograma obligatorio.
- `docs/qa/before_displays_near.png`, `scene_14_near.png`, `display_layout.png`: antes/después de vitrinas. `kay_scene_14_near.png`: posterior al Kay HD inicial. `docs/qa/kay_equipment.png`: comparativa 16 ejemplos modular. `kay_unconscious.png`, `kay_recovering.png`: nueva caída/rescate. Las etapas antiguas no muestran las mejoras posteriores.
- Demostraciones entregadas en el chat/Library: `PLAN-B_Kay_Animaciones.gif` (v12, histórico); `PLAN-B_Kay_Equipamiento.png`, `PLAN-B_Kay_Modular.gif` (v13, histórica); `PLAN-B_Kay_Caida_y_Recuperacion.gif` (v14, última demostración enfocada). Todo el material de producción necesario está en GitHub. No usar ZIPs de las fases anteriores como base.

**Regla de cierre de cada sesión:** verificar HEAD actual, validar código/arte, actualizar documento de estado y roadmap solo según hechos comprobados, actualizar README y versión de precache si cambió el runtime, publicar a través del repositorio sin sobrescribir trabajo ajeno, confirmar commit y Pages cuando sea posible. Indicar de forma explícita qué queda sin probar.
