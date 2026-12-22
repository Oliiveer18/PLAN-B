# Kay v17 · Transiciones en perfil

Venyi aprobó la huida de v16 a 228,8 px/s. [Laboratorio](https://oliiveer18.github.io/PLAN-B/tools/kay/) en tools/kay, separado del juego v14. En local servir la raíz por HTTP. La primera opción que se muestra compara el dibujante real de v14 con v17 en el mismo recorrido sintético. Se conserva el selector de pruebas anteriores.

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

**Alcance** · Esto es un laboratorio de reproducción y comparación, no el editor de animación. **Siguiente paso** · Revisar con Venyi la secuencia. El editor v18 aún no está construido. Mantener intactos el juego, el inventario, las colisiones y los guardados.
