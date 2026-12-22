# Fase 1.5 — Animación híbrida de Kay

**Decisión aprobada para prototipar.** La versión jugable sigue siendo v14 Kay Recovery. [Estudio v15 de Kay](KAY_V15.md) aprobado. [Perfil v16](KAY_V16.md) disponible en el laboratorio. [Transiciones v17](KAY_V17.md) listas para revisión visual de Venyi antes del editor v18. El juego sigue en v14. Los números v15–v23 son hitos propuestos, sin fechas ni publicaciones garantizadas.

## Objetivo y primera entrega

Venyi detectó movimientos poco convincentes y preocupa repetir la producción de 75 poses por personaje. La causa concreta queda por identificar. Antes de producir a Vega, comparar a Kay v14 con una versión articulada en reposo, marcha, carrera y marcha apuntando con pistola.

Entregar una comparación sincronizada en bucle a velocidad normal y lenta, dentro de la joyería, con el mismo recorrido, cámara, escala, orientación y equipo. Mostrar el tamaño de juego y un detalle ampliado. Identificar versión, vista y acción. Incluir arranque, frenada y cambio de sentido. La primera prueba puede limitarse al perfil y al apuntado básico, indicando esa limitación. La demo v17 no es un editor. Reservar la implementación del editor v18 y la producción en serie hasta revisar el resultado con Venyi.

## Diagnóstico antes de construir

1. Registrar el commit base, capturar los cuatro casos en v14 y marcar los instantes donde se pierde peso, cambia la silueta, patinan los pies o se separa el arma. Distinguir problemas de dibujo, duración, pivote y sincronización con el desplazamiento.
2. Probar primero correcciones de ritmo y anclaje en los casos afectados. Compararlas con el prototipo en las mismas condiciones para estimar qué mejora aporta la articulación.
3. Mantener el atlas v14, sus ocho láminas, retrato, equipo y animaciones de caída y recuperación. Aislar el prototipo con un selector de renderizado y conservar la ruta v14 como alternativa. Si empeora la lectura o el coste en móvil, mantener v14 y revisar la técnica.

## Diseño artístico y técnico

- **Arte.** Conservar la identidad de Kay, pañuelo rojo, pelo oscuro, volumen y altura de pie aproximada de 124 px. Respetar art_scale=2, 60 px por casilla, muestreo por vecino más próximo y pivote de pies. Revisar parpadeos de bordes al rotar pixel art. Trabajar frente, espalda y perfil con reflejo lateral, revisando asimetrías y mano dominante.
- **Despiece orientativo por vista.** Cabeza y cuello, torso y pelvis, dos brazos, dos antebrazos, dos manos, dos muslos, dos pantorrillas y dos pies suman 16 piezas. Añadir de 3 a 6 detalles de pelo o ropa según convenga. Dibujar solapes y variantes flexionadas para ocultar cortes. Conservar fuentes y separar atlas derivados.
- **Esqueleto y personajes.** Partir de la pelvis y encadenar torso, cuello, cabeza y extremidades. Definir longitudes, pivotes, límites y orden de dibujo por vista. Un registro por personaje enlazará atlas, proporciones, puntos de agarre y ajustes de movimiento. Compartir ciclos entre humanos compatibles, adaptando zancada, postura y ritmo a cada complexión.
- **Movimiento.** Usar JavaScript y Canvas 2D. Guardar poses clave, tiempos, curvas, apoyos y eventos en JSON. Interpolar por tiempo y sincronizar la fase de marcha con la distancia recorrida. Animar contacto, apoyo, paso y elevación. Mezclar transiciones y separar piernas, torso, mirada y brazos. La animación consume el estado del juego sin cambiar simulación, colisiones, guardados ni controles.
- **Contacto.** Aplicar cinemática inversa de dos segmentos con límites de alcance y flexión estable. Fijar el pie durante el apoyo y liberarlo al despegar. Alinear la mano principal con el agarre y la secundaria con el punto de apoyo del arma. Mantener armas, herramientas y mochila independientes. Conservar el comportamiento jugable actual.
- **Peso.** Ajustar cadera y hombros, inclinación al acelerar, frenada, respiración, retroceso, compresión e inercia de ropa y mochila. Mantener amplitudes legibles en pantalla pequeña.
- **Técnica híbrida.** Usar dibujos completos o piezas alternativas en escorzos, giros, impactos, caídas y recuperación cuando preserven mejor la silueta. Las acciones especiales son recursos visuales y no añaden mecánicas.

## Producción sin licencias de pago

El agente se encargará del arte, programación, integración, pruebas disponibles, demostraciones y documentación. Venyi revisará la calidad visual y podrá comprobar el dispositivo físico cuando no haya acceso remoto. Usar JavaScript, Canvas y Python. OpenCV y Blender son opcionales para análisis y referencias. La generación de imágenes depende de la disponibilidad y límites de la sesión. Evitar servicios de pago y dependencias obligatorias de editores comerciales.

El editor interno previsto funcionará en navegador, separado del juego. Permitirá manipular articulaciones y anclajes, ver u ocultar huesos, editar la línea temporal, superponer poses vecinas, reproducir a cámara lenta, cambiar equipo, comparar versiones en escena e importar y exportar JSON. Comprobar que guardar y volver a abrir conserva exactamente los datos de animación.

La biblioteca prevista incluye reposo, marcha, carrera, agachado y desplazamiento bajo, apuntado, disparo, recarga, golpes, vitrinas, recogida, interacción, impactos, caída y recuperación. Priorizar acciones existentes. Para Vega habrá que revisar el hackeo y adaptar el equipo a su diseño propio.

## Secuencia propuesta

| Hito | Resultado que se revisará |
|---|---|
| v15 | Auditoría de v14, ejemplos del problema y esqueleto de prueba |
| v16 | Piezas HD de Kay, pivotes, solapes y articulaciones |
| v17 | Comparativa de cuatro acciones con apuntado básico y transiciones. Revisar antes de ampliar |
| v18 | Editor interno y archivos JSON reutilizables |
| v19 | Apuntado dinámico, armas y cinemática inversa |
| v20 | Interacciones, impactos y recuperación híbrida |
| v21 | Peso, movimiento secundario y personalidad |
| v22 | Integración, medición, optimización y validación móvil |
| v23 | Vega como prueba de reutilización, previa aprobación de su comparativa visual |

## Criterios de aceptación

- Registrar por acción y vista el deslizamiento del pie en coordenadas del mundo, distancia mano–agarre, ángulos fuera de límite y saltos al cerrar ciclos. Comparar con v14 y documentar tolerancias según escala. Revisar visualmente huecos, cambios de volumen, cruces de capas, efecto marioneta y vibración de píxeles.
- Ejecutar `bash tests/run_checks.sh`, las capturas Canvas y la comparación determinista descritas en [Continuidad](CONTINUIDAD.md). Comprobar también equipamiento, profundidad, sombra, caída, rescate y vuelta a reposo. Conservar evidencias y anotar qué quedó sin probar.
- En iPhone horizontal, comparar fluidez, tiempo por fotograma y memoria cuando sea medible con varios personajes, verificar controles y actualización de la PWA. 60 FPS es un objetivo por comprobar. No ejecutar pruebas de rendimiento en el Mac de Venyi.
- Adoptar el sistema solo tras comprobar una mejora visual aceptada por Venyi, mecánicas intactas y rendimiento móvil adecuado. Si falla algún criterio, conservar la ruta estable y documentar el fallo. La fase 1 de joyería continúa pendiente de arquitectura, suelo, escaparate, cámara y validación de la escena completa.

Consultar [Roadmap](ROADMAP.md), [Estado](ESTADO.md), [Dirección artística](ART_DIRECTION.md) y [Producción de recursos](ASSET_PIPELINE.md).
