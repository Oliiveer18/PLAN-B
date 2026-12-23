# Roadmap visual vigente · 23/12/2026

> [**Kay v21.1 · Jugar en GitHub Pages**](https://oliiveer18.github.io/PLAN-B/tools/kay/play.html?v=21.1) · Control directo experimental y opcional, pendiente de decisión. Juego v14 intacto.

> [**Kay v20.5 · Joyería**](../tools/kay/heist.html) · Martillazo aprobado. Inicio directo con martillo y recogida del diamante. Escáner reservado para acciones específicas. Recogida hacia el abdomen aprobada en el laboratorio.

> [**Kay v19.2 · Apuntado dinámico**](../tools/kay/aim.html) · Perfil aprobado por Venyi. Juego v14.

> [**Editor v18.1**](../tools/kay/editor.html) · Perfil de Kay, arrastre de codos y manos, ángulo del arma y JSON compatible con v18.

> **Actualización v17.3** · El laboratorio abre v17.2 frente a v17.3 (giro de cuerpo completo). La comparación v14/v17 sigue en el selector. Venyi aprobó el giro en reposo de nueve poses (450 ms) como referencia para el editor v18. Juego v14 intacto.

El detalle y criterios de salida están en [CONTINUIDAD.md](CONTINUIDAD.md).
1. **Fase 0 — Base de producción HD + A1 + vitrinas proporcionadas (implementada y validada en Canvas Node; pendiente iPhone).** Conversor, densidad 60, vitrinas HD (verticales, horizontales y pedestal), palmeras/cajas/apliques, orden por profundidad, relojes.
2. **Fase 1 — Prueba vertical jugable.** Kay HD implementado (75 poses corporales, caída y recuperación, retrato y equipamiento independiente); arquitectura modular, mármol y escaparate, cámara/encuadre y comparación en iPhone pendientes.
   - **Fase 1.5** · [Fase 1.5 — Animación híbrida](ANIMACION_HIBRIDA.md) aprobada para prototipar. [Estudio v15 de Kay](KAY_V15.md) aprobado. [Perfil v16](KAY_V16.md) disponible en el laboratorio. Huida es la única carrera de v16, con un 30 % más de velocidad en el laboratorio. [Transiciones v17](KAY_V17.md) con giro en reposo v17.3 aprobado. El editor v18 está disponible en herramientas. El juego sigue en v14.
3. **Fase 2 — Banda.** Vega, Brisa, Tano, Nico; luego Mimi, Rex; retratos y estados críticos. PNJ empleados, guardias y policías.
4. **Fase 3 — Joyería completa.** Refinar acabado de vitrinas, seguridad, exterior y coherencia de materiales.
5. **Fase 4 — Impacto y HUD.** Acciones, cristal, sombras, luces, controles, retratos, audio y pruebas de flujo.
6. **Fase 5 — Casino y banco.** Extender el estándar validado, no generar todo antes de la prueba de joyería.
7. **Fase 6 — Guarida, portada, persecución y pulido.** Validar iPhone real y versión PWA.

## Fase 1.5 · Evaluar Kay v21.1

1. Validar en Safari horizontal el recorrido con controles táctiles y DualSense físico. Revisar el giro con cambio de dirección, la parada, los pies y la salida del atraco.
2. Recoger la decisión de Venyi sobre el control directo. Sigue siendo experimental.
3. Preparar por separado la reutilización de las animaciones aprobadas en las órdenes del juego. Comparar contra v14 y preservar guardados, inventario y colisiones.
4. Validar la joyería completa a escala real antes de extender el sistema a Vega.
