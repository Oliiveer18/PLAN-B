# Kay v16 · Perfil articulado

Venyi aprobó la dirección visual de la [v15](KAY_V15.md). La v16 sigue aislada de la partida v14. Abrir [el laboratorio](../tools/kay/index.html) sirviendo la raíz por HTTP. Por defecto muestra v15 a la izquierda y v16 a la derecha. El selector conserva las comparaciones de v14 con v16 y con el ajuste de ritmo.

En tools/kay/tailoring.js se dibujan las piezas locales de muslo, bolsillo exterior, pantorrilla, chaleco y manga con solapes. Se conservan cabeza, calzado, partes del brazo y apuntado del atlas. En rig.js la trayectoria horizontal cúbica iguala la velocidad de apoyo al salir y volver. El arco vertical suaviza ambos extremos. La elevación limita el giro de la suela. Los codos se flexionan más en carrera y el balanceo se desfasa respecto a las piernas.

La prueba tests/test_kay_rig.cjs comprueba también continuidad de la velocidad del tobillo al entrar y salir del apoyo y altura de ambos extremos de una suela rectangular a velocidad estable. No mide la silueta rasterizada. En Chromium se compararon los recortes ampliados de v15 con e4a1058 en 1, 3,4, 5,86 y 8,35 segundos. Coincidieron las cuatro huellas de píxeles.

Siguiente hito v17: unir acciones sin cortes, revisar apoyos durante las rampas y validar el resultado antes del editor. Quedan otras vistas, agarre dinámico, integración e iPhone. El fondo es una captura y los movimientos se alimentan de un recorrido sintético.
