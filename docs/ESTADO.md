# Estado · 21 diciembre 2026 — Fase 1 · Kay HD modular · caída y recuperación

> **Próxima tarea** · Venyi elige dirección con [el atraco entero](JOYERIA_ATRACO_ENTERO.md). Se recomienda reencuadrar la vista actual y rehacer personajes; la recomendación C · 2.5D queda retirada. El juego sigue en v14 hasta esa elección.

[Laboratorio v21.1 archivado](https://oliiveer18.github.io/PLAN-B/tools/kay/play.html?v=21.1)

> [**Kay v20.5 · Joyería**](../tools/kay/heist.html) · Martillazo aprobado. Inicio directo con martillo y recogida del diamante. Escáner reservado para acciones específicas. Recogida hacia el abdomen aprobada en el laboratorio.

> [**Kay v19.2 · Apuntado dinámico**](../tools/kay/aim.html) · Perfil aprobado por Venyi. Juego v14.

> [**Editor v18.1**](../tools/kay/editor.html) · Perfil de Kay, arrastre de codos y manos, ángulo del arma y JSON compatible con v18.

> **Actualización v17.3** · El laboratorio abre v17.2 frente a v17.3 (giro de cuerpo completo). La comparación v14/v17 sigue en el selector. Venyi aprobó el giro en reposo de nueve poses (450 ms) como referencia para el editor v18. Juego v14 intacto.

> Estado vigente v14. Para retomar el trabajo, leer primero [CONTINUIDAD.md](CONTINUIDAD.md).

## Confirmado en entregas anteriores y conservado en v14
- Densidad visual predeterminada: **60 píxeles reales por casilla** (2400 × 1320), simulación de 10 unidades/casilla y geometría artística legacy de 30 unidades/casilla.
- Las vitrinas verticales pasan de 120 × 110 a 84 × 77 px de cuerpo: reducción del 30% lineal, con margen separado para cristales. Cuatro unidades.
- Tres vitrinas horizontales (105 × 69 px, dos casillas de huella) y un pedestal de diamante (38 × 84 px, una casilla de huella). Proporciones de la fuente respetadas, sin deformar. Cada modelo dispone de cuatro estados con pivote común. Las dos variantes nuevas mantienen cristal roto al quedar vacías.
- Ocho objetivos de joyas en total, con mismo valor, peso y tiempo de saqueo. Se liberan cinco casillas sólidas; ruta de aproximación, órdenes manuales, selección, destellos, luces y efectos de rotura usan el centro correspondiente. Sin cambios en casino/banco ni economía.
- A1: palmeras, cajas intactas/saqueadas y apliques; ordenación por profundidad Y y luces decorativas. El pedestal fijo de A1 queda como referencia; el interactivo usa el atlas nuevo de cuatro estados.
- Conversión reproducible, alfa binario, metadatos de atlas y fallback. Reloj de rotura sincronizado con simulación. El precache v11 correspondió a este hito; el vigente es v14.

## Kay HD
- Kay sustituye su antiguo sprite por un atlas nativo de 75 poses originales (8 láminas fuente), con anclaje común de pies y tres vistas, lateral reflejada para el cuarto sentido.
- Idle con respiración y parpadeos, caminar/correr, manipular y saquear, romper cristal, apuntar/disparar, recibir daño, caída y estado derribado; asistencia y recogida. El reloj sigue la simulación (pausa y velocidad). Retrato, portada y guarida actualizados.
- Los ciclos de movimiento y trabajo usan cuatro poses y movimientos secundarios calculados; hackeo, cerraduras, saqueo y taladro comparten el bucle de manipulación con distinto ritmo. Las vistas sin máscara tienen idle HD; otras acciones sin máscara conservan el fallback legacy. No implica animación dibujada a 60 FPS.
- PWA precache v14. La sim conserva su lógica; los eventos visuales solo guardan marcas de tiempo.

## Kay modular (equipamiento)
- Las seis poses de apuntar/retroceso y tres poses de preparación del martillo se redibujaron con manos vacías. El atlas corporal de 75 poses no incluye armas ni herramientas incrustadas. Se conservan las láminas anteriores como fuentes históricas, no se usan sus armas en el atlas activo.
- `js/equipment.js`: biblioteca independiente de sprites nativos en mapas de píxeles, cacheados: pistola, variante compacta visual, martillo, escáner, ganzúa, taladro y bolsa. Metadatos de mano y bolsa por pose, dibujo bajo/sobre cuerpo, espejo y escala común. La bolsa aparece si hay botín; se oculta al caer.
- Se elige el elemento por tarea; las armas se guardan al cambiar a otra acción. `weaponVisual` permite cambiar el aspecto del arma en combate sin alterar el cuerpo. No se añade todavía un inventario de armas, elección en UI, ni estadísticas de armas nuevas. La ropa/chaleco son parte del diseño corporal; la bolsa es independiente.
- El equipo de los demás personajes sigue siendo el renderer legacy hasta su conversión.

## Caída e incorporación
- Lámina `recovery.png`: 12 poses corporales (frente, perfil, espalda; caída desequilibrada, inconsciente extendido, incorporación y pose inerte). Se reemplazan las tres poses antiguas con aspecto de sueño; se conservan únicamente como referencia histórica. 75 poses activas en total.
- Caída: impacto, pérdida de equilibrio, contacto de rodilla/mano, cuerpo extendido en el suelo. Sombra de contacto y mínima respiración de un píxel para el estado recuperable.
- Rescate: durante el tramo final de la acción real de 2,6 s, el personaje se apoya y se incorpora. `revivedT` solo marca el evento visual; las órdenes nuevas o combate tienen prioridad al terminar. No se añade tiempo de bloqueo ni se altera la recuperación de 40 % de vida.
- `dead` tiene una pose independiente totalmente estática sin equipo, reservada para una posible mecánica futura. El juego **no tiene muerte permanente**: los estados reales son derribado/recuperable o detenido. No se cambian reglas ni daño.

## Pendiente
- Resto de personajes de la banda y PNJ, arquitectura, suelo, escaparates, vehículos, UI y transiciones: siguen siendo principalmente legacy. Escalar el lienzo no aumenta su detalle nativo.
- La vitrina vertical vacía original vuelve a mostrar cristal intacto: falta corregir ese arte. En horizontales/pedestal el vidrio roto persiste.
- Cámara mural A1 pendiente: requiere orientación compatible con las cámaras giratorias.
- Validar Safari/iPhone real en horizontal (HUD, toques, fluidez, PWA offline). No se ha medido rendimiento en ningún dispositivo real.
- [Fase 1.5 — Animación híbrida](ANIMACION_HIBRIDA.md) aprobada para prototipar. [Estudio v15 de Kay](KAY_V15.md) aprobado. [Perfil v16](KAY_V16.md) disponible en el laboratorio. Huida es la única carrera de v16, con un 30 % más de velocidad en el laboratorio. [Transiciones v17](KAY_V17.md) con giro en reposo v17.3 aprobado. El editor v18 funciona por separado. El juego sigue en v14. Siguen pendientes iPhone y la escena completa de joyería.

## Cierre de continuidad
- GitHub Pages de runtime v14 (`222bfa81ded72288489846696e130cb60089a14f`) confirmado con Actions exitoso.
- Nuevas herramientas de QA ejecutadas sin modificar el runtime: `tests/run_checks.sh`, `tests/test_project.cjs`, `tests/test_kay_asset.py` y `tests/test_sim_equivalence.cjs`.
- 31 rutas precache verificadas, reconstrucción aislada byte a byte del atlas corporal, 7+1 tests de assets, 100 casos Kay, 8/8 objetivos, rescate real de prueba y 72 partidas deterministas idénticas a v13. No son pruebas Safari/iPhone ni benchmark.
