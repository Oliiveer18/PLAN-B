# Fase 1.5 — Animación híbrida de Kay

> **Próxima tarea** · Venyi elige dirección con [el atraco entero](JOYERIA_ATRACO_ENTERO.md). Se recomienda reencuadrar la vista actual y rehacer personajes; la recomendación C · 2.5D queda retirada. El juego sigue en v14 hasta esa elección.

[Laboratorio v21.1 archivado](https://oliiveer18.github.io/PLAN-B/tools/kay/play.html?v=21.1)

> [**Kay v20.5 · Joyería**](../tools/kay/heist.html) · Martillazo aprobado. Inicio directo con martillo y recogida del diamante. Escáner reservado para acciones específicas. Recogida hacia el abdomen aprobada en el laboratorio.

> [**Kay v19.2 · Apuntado dinámico**](../tools/kay/aim.html) · Perfil aprobado por Venyi. Juego v14.

> [**Editor v18.1**](../tools/kay/editor.html) · Perfil de Kay, arrastre de codos y manos, ángulo del arma y JSON compatible con v18.

> **Actualización v17.3** · El laboratorio abre v17.2 frente a v17.3 (giro de cuerpo completo). La comparación v14/v17 sigue en el selector. Venyi aprobó el giro en reposo de nueve poses (450 ms) como referencia para el editor v18. Juego v14 intacto.

**Decisión aprobada para prototipar.** La versión jugable sigue siendo v14 Kay Recovery. [Estudio v15 de Kay](KAY_V15.md) aprobado. [Perfil v16](KAY_V16.md) disponible en el laboratorio. [Transiciones v17](KAY_V17.md) listas para revisión visual de Venyi antes del editor v18. El juego sigue en v14. Los números v15–v23 son hitos propuestos, sin fechas ni publicaciones garantizadas.

## Objetivo y primera entrega

Venyi detectó movimientos poco convincentes y preocupa repetir la producción de 75 poses por personaje. La causa concreta queda por identificar. Antes de producir a Vega, comparar a Kay v14 con una versión articulada en reposo, marcha, carrera y marcha apuntando con pistola.

Entregar una comparación sincronizada en bucle a velocidad normal y lenta, dentro de la joyería, con el mismo recorrido, cámara, escala, orientación y equipo. Mostrar el tamaño de juego y un detalle ampliado. Identificar versión, vista y acción. Incluir arranque, frenada y cambio de sentido. La primera prueba puede limitarse al perfil y al apuntado básico, indicando esa limitación. La demo v17 no es un editor. Reservar la producción en serie hasta revisar el resultado con Venyi.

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

El editor v18 usa la secuencia de perfil v17.3 como base fija de 10 s. Arrastrar cadera o tobillos con huesos activos, ajustar torso, brazos y agarre por controles. Los cambios se interpolan entre claves y se guardan en localStorage independiente. Equipo y duración de giro son globales. El JSON contiene diferencias sobre kay-17.3, no sprites ni clips independientes. El giro conserva sus dibujos completos. Verificados en Chromium el arrastre, la comparación y la igualdad de datos al exportar y reimportar. Pendientes Safari físico y reutilización con Vega.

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

## Editor v18.1 · brazos de perfil

Activar Huesos, elegir brazo y arrastrar los puntos turquesa. El codo rota el brazo desde el hombro. La mano resuelve dos segmentos de 22 y √200 px con alcance limitado. Al apuntar, el brazo de apoyo sigue la mano principal antes de aplicar sus ajustes manuales. El ángulo del arma se guarda en grados y los ajustes de cada brazo en radianes. La importación v18 inicializa esos cinco canales a cero. Borrador separado del original. Chromium verificó arrastre, migración y reimportación. Pendientes apuntado a objetivos de la simulación e iPhone físico.

## v19 · Laboratorio de apuntado

Abrir tools/kay/aim.html. Secuencia de 4 s a partir del segundo 5,1 de la trayectoria de Kay. La diana automática admite arrastre en el semiplano frontal. El perfil se invierte manualmente. El brazo principal ajusta alcance y orientación, el secundario usa el agarre de apoyo de v18.1. El retroceso y destello son visuales. Probados en Chromium a 844 × 390 el arrastre, inversión, compacta, pausa y disparo. Pendientes revisión de Venyi, seguimiento en partida y Safari físico.

## v19.1 · Estabilidad de Kay en la frenada
El laboratorio de apuntado dibuja a 3× y alinea el origen del torso tras aplicar la respiración. El cálculo del hombro comparte ese origen. En Chromium, sin disparos, 60 muestras a partir de 2,4 s a intervalos de 1/60 s dieron 36 patrones distintos en un recorte de cabeza alineado por posición en v19 y uno en v19.1. No mide la rotación durante el retroceso ni el rendimiento de Safari.

## v19.2 · Frenada en el laboratorio de apuntado
Recorrido completo de 4 s. Inclinación de torso fija y retroceso en brazos y arma. El tobillo próximo se recoloca en vuelo entre 1,83 y 2,20 s. Separación final de 9,46 px nativos, deriva calculada en apoyo inferior a 0,001 px entre 1,5 y 2,6 s. Cámara y pose comparten tiempo y distancia, con redondeo de cámara al píxel de salida. Chromium 844 × 390 y pruebas rápidas superadas. El barrido descrito no se reprodujo de forma concluyente. Pendiente revisión en el dispositivo original.

## v20 · Interacción con pedestal

Secuencia de perfil de 6 s en tools/kay/heist.html. La mano sigue claves con cinemática inversa. Contactos a 2,15 y 3,12 s, recogida a 4,46 s y bolsa a 5,32 s. El atlas roto carece de joya, por lo que se compone por separado desde el intacto. Herramientas intercambiadas en la cintura. Revisión en Chromium con ventana de 844 × 390. Aún sin integración en juego, otras orientaciones ni iPhone real.

## v20.1 · Martillazo en revisión

La versión de perfil utiliza poses clave articuladas con transferencia de peso, dos pasos para ampliar la distancia, carga tras el hombro, contrapeso del brazo libre y extensión diagonal. El mango se prolonga en la capa del equipo. Los contactos siguen a 2,15 y 3,12 s y el segundo golpe continúa tras romper el vidrio. Comprobados los anclajes en Chromium. Pendiente aprobación de Venyi.

## v20.2 · Inicio directo con martillo
Se omiten los 1,32 s de inspección. Duración 4,68 s. Golpes a 0,83 y 1,80 s. Se conserva el escáner independiente para acciones específicas.

## v20.3 · Bandolera B
Secuencia de 5,30 s. Se mantienen los golpes aprobados. El brazo de apoyo queda detrás del torso y la bandolera se desplaza hacia delante para recibir el diamante. La abertura oculta progresivamente la gema antes del cierre. Pendiente de revisión visual, sin integrar en v14.

## v20.4 · Bolsillo lateral
Se descarta la bandolera por su movimiento. En joyería el brazo de apoyo se dibuja antes de ambas piernas y del torso para evitar que el guante aparezca sobre la cadera. El recorte de la gema sigue la inclinación del bolsillo del muslo. Pendiente de aprobación visual.

## v20.5 · Recogida hacia el abdomen
El gesto termina contra el chaleco, sin interacción con el bolsillo. La gema se dibuja a tamaño constante detrás de Kay desde el pedestal hasta que queda oculta. La mano se retira vacía. Duración de 5 s. Aprobada visualmente en el laboratorio. Pendiente de integración en v14.

## v21.1 · Archivo del experimento de control directo
Probar en horizontal. Joystick táctil izquierdo con carrera al extenderlo, arrastre en Apuntar y botón Robar. Mando estándar mediante Gamepad API en contexto seguro, stick izquierdo y pulsación L3 para correr, L2 o stick derecho para apuntar, cruz para robar o repetir. Teclado WASD o flechas, Mayús, Q y E. El apuntado es visual. La secuencia de cinco segundos se ejecuta al activar la vitrina, después se recupera el control para huir a la izquierda.

Escenario recortado de la captura de joyería, con límites propios. No toca partidas ni activa control directo en v14. Se comparte la coreografía de jewelry.js y el apuntado de target.js con los laboratorios anteriores. Prueba en Chromium con mando simulado. El control directo queda aparcado.

### Controles v21.1
El stick izquierdo desplaza y orienta en reposo del stick derecho. L2 mantiene la dirección cuando se centra el derecho. El stick derecho dirige la mira en 360 grados. También se puede arrastrar Apuntar con el segundo dedo. El desplazamiento continúa al invertir dirección y la fase de paso se invierte al retroceder. La referencia de giro v17.3 se conserva en su laboratorio. En la prueba libre se alternan perfil, frente y espalda con un margen angular para evitar cambios espurios. Las vistas verticales usan el atlas HD y pasos articulados simplificados. Falta validar visualmente cambios de vista y pasos laterales.

L3 activa la carrera con el stick inclinado. Se mantiene al soltar el botón hasta parar, apuntar, interactuar o desconectar. R2 queda libre. Sin validación física.
