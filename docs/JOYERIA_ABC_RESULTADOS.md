# Comparativa de perspectiva de la joyería · resultado

> **Corregido el 23/12/2026** · Esta comparativa usa una sala de 13 × 8 con Kay solo. Con [el atraco entero](JOYERIA_ATRACO_ENTERO.md), la recomendación de C queda retirada.

**Fecha** — 23/12/2026. **Estado** — tres propuestas producidas. La elección de Venyi está pendiente. El juego sigue en v14.

- Comparativa interactiva: [tools/joyeria/](../tools/joyeria/index.html). Tras publicar `main`: https://oliiveer18.github.io/PLAN-B/tools/joyeria/
- Capturas: [las tres juntas](qa/joyeria_abc/comparativa.jpg) y, por opción, limpia, delante/detrás y huellas en `qa/joyeria_abc/`.
- Referencias reales (Chromium, no iPhone): [v14](../tools/joyeria/ref_v14.jpg) y [prueba v21.1](../tools/joyeria/ref_v21.jpg).

## Qué es igual en las tres

Una sala de 13 × 8 casillas, misma planta, puertas, muebles y huellas, misma pose de Kay (`side_walk0`, 2,07 casillas de alto) y mismas texturas. Una sola escena ([room.js](../tools/joyeria/room.js)) y un solo renderizador ([view.js](../tools/joyeria/view.js)); cambia la proyección. Cada encuadre es el mayor que deja la sala fuera del HUD de v14, que va superpuesto como imagen.

A usa los sprites actuales. B y C construyen vitrinas y mostrador como prismas con caras recortadas de esos sprites: sirven para juzgar volumen, no son arte final. Palmeras, pedestal y Kay son recortes verticales.

## Diagnóstico

| Problema | Dónde | Comprobación |
|---|---|---|
| Kay a dos tercios de su escala respecto al suelo | Solo v21.1 | `play.js` dibuja el atlas 1:1 sobre una captura de 90 px por casilla; en el juego Kay ocupa 124/60 casillas |
| Mármol que parece azulejo en relieve | v14 | Brillo diagonal y bisel repetidos en cada casilla (`js/art.js`) |
| Hueco que parece cerrado | v14 | Vitrina vertical de 1,4 casillas sobre huella de 1: de una casilla libre se ven 0,6 |

La estrechez de la vitrina se reproduce a propósito en las tres para no alterar el arte. Hay que corregirla elija lo que elija.

## Mediciones

Puntos CSS a 844 × 390. Fuente: [mediciones.json](qa/joyeria_abc/mediciones.json).

| | A · 2D | B · Isométrica | C · 2.5D |
|---|---|---|---|
| Casilla (ancho × fondo) | 30,8 × 30,8 | 27,5 × 27,5 (ejes diagonales) | 35,2 × 22,7 (centro) |
| Altura de Kay | 63,6 | 71,8 | 67,6 a 80,8 |
| Kay visible detrás del mostrador | 100 % | 86 % | 83 % |
| Hueco visible entre vitrinas de collar | 18,4 | 16,5 | 20,1 |
| Parejas de zonas táctiles de 44 pt solapadas | 2 | 6 | 2 |

## Recomendación

**C · 2.5D**, con validación previa. Es la que mejor muestra dónde apoya cada mueble y qué queda delante, mantiene los ejes rectos de las órdenes actuales y aprovecha las vistas de frente, perfil y espalda de Kay. Pendiente antes de integrar: arte de tapa y costado, toque a casilla con menor fondo, WebGL (o muebles prerenderizados) y rendimiento en iPhone.

**A** es la alternativa de poco riesgo: conserva motor, controles y arte, pero apenas distingue delante y detrás. **B** se desaconseja: casilla menor, más solapes táctiles y personajes en diagonal que no existen.

| Coste | A | B | C |
|---|---|---|---|
| Reutilización de arte | Casi total | Baja | Alta en personajes, muebles con caras nuevas |
| Colisiones | Sin cambios | Rejilla igual; cambian orientación y orden de dibujo | Rejilla igual; cambian cámara y orden de dibujo |
| Interacción | La actual | Rehacer toque a casilla y solapes | Rehacer toque a casilla |
| Rendimiento móvil | Canvas 2D actual | Canvas 2D viable, sin medir | WebGL o prerenderizado, sin medir |
| Trabajo relativo | Bajo | Alto | Medio-alto |

## Verificación y límites

`node tests/joyeria_abc_qa.cjs` (Playwright y Chromium) comprueba sala fuera del HUD, inversión pantalla a suelo, toque sobre diamante y casilla en las tres vistas, y regenera capturas y mediciones. `bash tests/run_checks.sh` sigue pasando. No se han modificado `index.html`, `js/`, `css/`, `assets/` ni `sw.js`.

Sin probar en Safari ni en un iPhone físico. Sin mediciones de fluidez. La sala es una muestra: no es el mapa completo de 40 × 22 ni evalúa la cámara de seguimiento sobre él.
