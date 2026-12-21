# Estado · 21 diciembre 2026 — Fase 1 · Kay HD animado

## Confirmado en esta entrega
- Densidad visual predeterminada: **60 píxeles reales por casilla** (2400 × 1320), simulación de 10 unidades/casilla y geometría artística legacy de 30 unidades/casilla.
- Las vitrinas verticales pasan de 120 × 110 a 84 × 77 px de cuerpo: reducción del 30% lineal, con margen separado para cristales. Cuatro unidades.
- Tres vitrinas horizontales (105 × 69 px, dos casillas de huella) y un pedestal de diamante (38 × 84 px, una casilla de huella). Proporciones de la fuente respetadas, sin deformar. Cada modelo dispone de cuatro estados con pivote común. Las dos variantes nuevas mantienen cristal roto al quedar vacías.
- Ocho objetivos de joyas en total, con mismo valor, peso y tiempo de saqueo. Se liberan cinco casillas sólidas; ruta de aproximación, órdenes manuales, selección, destellos, luces y efectos de rotura usan el centro correspondiente. Sin cambios en casino/banco ni economía.
- A1: palmeras, cajas intactas/saqueadas y apliques; ordenación por profundidad Y y luces decorativas. El pedestal fijo de A1 queda como referencia; el interactivo usa el atlas nuevo de cuatro estados.
- Conversión reproducible, alfa binario, metadatos de atlas y fallback. Reloj de rotura sincronizado con simulación. Nuevo precache PWA v11.

## Kay HD
- Kay sustituye su antiguo sprite por un atlas nativo de 66 poses originales (6 láminas fuente), con anclaje común de pies y tres vistas, lateral reflejada para el cuarto sentido.
- Idle con respiración y parpadeos, caminar/correr, manipular y saquear, romper cristal, apuntar/disparar, recibir daño, caída y estado derribado; asistencia y recogida. El reloj sigue la simulación (pausa y velocidad). Retrato, portada y guarida actualizados.
- Los ciclos de movimiento y trabajo usan cuatro poses y movimientos secundarios calculados; hackeo, cerraduras, saqueo y taladro comparten el bucle de manipulación con distinto ritmo. Las vistas sin máscara tienen idle HD; otras acciones sin máscara conservan el fallback legacy. No implica animación dibujada a 60 FPS.
- PWA precache v12. La sim conserva su lógica; los eventos visuales solo guardan marcas de tiempo.

## Pendiente
- Resto de personajes de la banda y PNJ, arquitectura, suelo, escaparates, vehículos, UI y transiciones: siguen siendo principalmente legacy. Escalar el lienzo no aumenta su detalle nativo.
- La vitrina vertical vacía original vuelve a mostrar cristal intacto: falta corregir ese arte. En horizontales/pedestal el vidrio roto persiste.
- Cámara mural A1 pendiente: requiere orientación compatible con las cámaras giratorias.
- Validar Safari/iPhone real en horizontal (HUD, toques, fluidez, PWA offline). No se ha medido rendimiento en ningún dispositivo real.
- Siguiente: validar Kay a tamaño real en iPhone, extender la identidad HD a Vega y al resto de la banda; arquitectura modular y suelo de joyería.
