# Kay · Estudio de perfil v15

> Historial de v15. El laboratorio actual abre la [comparativa v15 y v16](KAY_V16.md). Venyi aprobó la dirección de v15.

Base 35128c1, juego v14 sin cambios. [Abrir comparativa en Pages](https://oliiveer18.github.io/PLAN-B/tools/kay/). En local servir la raíz con `python3 -m http.server 8123` y abrir /tools/kay/. El laboratorio usa la captura kay_scene_14_near.png como fondo, el dibujante real G.drawKayHD a la izquierda y el prototipo a la derecha. Las entradas son sintéticas y compartidas. No representa una partida.

| Tiempo | Observación de v14 | Prueba del candidato |
|---|---|---|
| 0–2,5 s | Respiración cuantizada mediante escala vertical | Desplazar el torso dejando los pies quietos |
| 2,5–5 s | Cuatro dibujos de marcha, cambio cada 3,1 unidades | Apoyo ligado a distancia, ciclo de 74 px |
| 5–7,5 s | Carrera en sentido contrario, cambio cada 2,45 unidades | Ciclo de 112 px con fase aérea |
| 7,5–10 s | Con move y gun prevalece move, sin anclaje de mano | Torso de apuntado y pistola independiente sobre piernas móviles |

En js/sim.js el contador walk acumula distancia. En js/sprites.js la escala es 3 × 2. Por tanto el cuerpo se traslada 18,6 o 14,7 px por dibujo mantenido en marcha o carrera. Es desplazamiento teórico entre cambios, no una medición de deslizamiento neto. «Solo ritmo» usa los ciclos de 74 y 112 px con las poses originales. Cambiar la frecuencia conserva la discontinuidad entre dibujos y no resuelve el apuntado.

El estudio usa recortes del atlas, pantorrillas de prueba, brazos con rotaciones y piernas de dos segmentos de 23 px. El botón de huesos muestra las piernas. El test tests/test_kay_rig.cjs recorre 1000 fases y cinco intensidades por ciclo, comprueba longitud, cierre, altura del tobillo y apoyo horizontal a velocidad estable. No garantiza contacto de la suela en las rampas ni calidad visual. Las tomas cambian de dirección por corte. Faltan giros continuos, piezas definitivas, otras vistas, agarre dinámico, integración y pruebas en iPhone. Revisar especialmente rodillas, bolsillos y balanceo. No comenzar el editor ni Vega sin revisar con Venyi.
