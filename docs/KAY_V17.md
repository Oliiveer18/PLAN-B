# Kay v17 · Transiciones en perfil

> [**Editor v18.1**](../tools/kay/editor.html) · Perfil de Kay, arrastre de codos y manos, ángulo del arma y JSON compatible con v18.

> **Actualización v17.3** · El laboratorio abre v17.2 frente a v17.3 (giro de cuerpo completo). La comparación v14/v17 sigue en el selector. Venyi aprobó el giro en reposo de nueve poses (450 ms) como referencia para el editor v18. Juego v14 intacto.

## Giro en reposo aprobado · v17.3

El modo inicial compara el pivote articulado v17.2 con nueve poses completas. La fuente original tools/kay/turn-source.png contiene cinco dibujos nuevos de perfil a frente. drawTurn refleja cuatro para completar el giro y ancla las suelas a la misma línea. La aproximación a los ángulos es artística. El cambio de apoyo está dibujado, sin bloqueo físico de cada pie. Los huesos solo se muestran en las poses articuladas.

El giro de reposo ocupa 450 ms centrado en 8,9 y 18,9 s. El selector permite previsualizar 320, 220 o 300 ms sobre el mismo gesto. No se simulan giros en marcha, carrera o apuntando. Revisar a ¼× en ambos sentidos, especialmente el enlace con el perfil articulado. Pendientes integración y validación en iPhone.

## Historial v17.2

Comparar a 1× y ¼×. El giro de 8,46 a 9,34 s proyecta por separado la cadera, piernas y hombros y alterna los apoyos. Usa piezas de perfil y frente para sugerir los tres cuartos. Queda un cambio discreto de dibujo en cabeza y calzado. No hay un atlas nuevo de cinco vistas.

motion.js filtra el vuelo, reduce la flexión extrema de carrera y limita suavemente la extensión. sequence.js permite soltar gradualmente la corrección de apoyo al salir de la frenada. Muestreo de la trayectoria de ida cada milisegundo en Node: deriva horizontal acumulada del tobillo en apoyo inferior a 0,001 px y pico de segunda diferencia horizontal de rodilla de 1,134 a 0,035 px por paso al cuadrado. Estas cifras excluyen el pivote dibujado en study.js y el redondeo de pantalla. Pendientes revisión visual e iPhone físico.

## Historial v17.1

Usar los botones para saltar a cada gesto y ¼× para revisar la ida y el regreso. Mantiene el recorrido de v17 y la huida a 228,8 px/s. Añade inclinación en las rampas, paso de pivote, anticipación de cabeza, desplazamiento del torso frontal, revelado gradual de la pistola y ajuste del brazo de apoyo por cinemática inversa hacia la mano principal.

La transición aún cambia de dibujo entre vistas. El gesto y el contacto dependen de la trayectoria de prueba. Falta medir la separación de las manos en píxeles y el apoyo durante el giro. La prueba de deriva de v17 cubre sequence.js, no el pivote adicional del dibujante. Suite rápida superada y fotogramas revisados en Chromium a 844 × 390. Safari, iPhone físico y rendimiento pendientes.


Venyi aprobó la huida de v16 a 228,8 px/s. [Laboratorio](https://oliiveer18.github.io/PLAN-B/tools/kay/) en tools/kay, separado del juego v14. En local servir la raíz por HTTP. La opción «v14 y v17 · recorrido» compara el dibujante real de v14 con v17 en el mismo recorrido sintético. Se conserva el selector de pruebas anteriores.

| Segundos de cada trayecto | Acción |
|---|---|
| 0–0,6 | Reposo |
| 0,6–2,2 | Arranque y marcha a 96 px/s |
| 2,2–4,2 | Aceleración y huida a 228,8 px/s |
| 4,2–5,1 | Frenada hasta marcha |
| 5,1–6,8 | Levantar el arma y avanzar |
| 6,8–8,2 | Detenerse, mantener la puntería y bajar el arma |
| 8,2–10 | Reposo y giro mediante el frontal de v14 |

La segunda mitad vuelve por el mismo camino. Arrastrar la barra para inspeccionar, reducir velocidad y activar huesos para ver las piernas de v17. Ambas versiones usan el mismo fondo estático de joyería con desplazamiento de cámara. No es una partida. La referencia v14 cambia de marcha a carrera al cruzar el umbral de prueba y da prioridad a moverse sobre apuntar.

sequence.js integra curvas de velocidad y frecuencia de paso para compartir la fase de marcha y huida. Mezcla los tobillos, conserva los apoyos en coordenadas del mundo y resuelve las rodillas tras limitar el alcance. tailoring.js gira hombros y codos y coloca la pistola en el brazo delantero. El giro por tres vistas es discreto. El arma aparece durante el gesto y el segundo agarre todavía requiere trabajo. No hay integración de controles, pruebas de iPhone ni mediciones de rendimiento.

Validación con bash tests/run_checks.sh y revisión de fotogramas Chromium. tests/test_kay_rig.cjs muestrea cada milisegundo de la ida, comprueba velocidad, alcance, contacto y desplazamiento acumulado del tobillo en apoyo inferior a 0,1 px. El resultado matemático no mide vibración del dibujo redondeado a píxeles.

**Alcance** · Esto es un laboratorio de reproducción y comparación, no el editor de animación. **Siguiente paso** · Revisar con Venyi la secuencia. El editor v18 está disponible en herramientas. Mantener intactos el juego, el inventario, las colisiones y los guardados.
