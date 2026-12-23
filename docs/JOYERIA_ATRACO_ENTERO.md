# Joyería · el atraco entero

**Fecha** — 23/12/2026. **Estado** — estudio aislado; la elección de Venyi está pendiente. El juego sigue en v14.

Venyi señaló que la comparativa A/B/C no tenía en cuenta que hay que ver el atraco entero, con toda la gente. Este estudio usa el mapa, la simulación y los personajes reales.

- Página: [tools/joyeria/atraco.html](../tools/joyeria/atraco.html). Admite órdenes reales al tocar.
- QA: `node tests/joyeria_atraco_qa.cjs`. Capturas y medidas en `qa/joyeria_atraco/`.

| A 844×390, atraco entero | Casilla (pt) | Kay de alto (pt) |
|---|---|---|
| 1 · Hoy (Vista: Todo) | 17,7 × 17,7 | 37 |
| 2 · Vista actual reencuadrada, HUD compacto | 19,9 × 19,9 | 41 |
| 3 · Maqueta 2,5D recta | 23,3 × 19,1 | 48 |

## Conclusiones
- La recomendación de C · 2.5D queda retirada: se basaba en una sala pequeña.
- A esta escala los muros con volumen quedan como franjas. El boceto 3 gana tamaño, pero hoy pierde la ambientación (lluvia, luces, calle) y habría que rehacerla.
- El contraste que más se ve: Kay HD frente a Vega, Brisa, Tano, empleados y policías, que siguen en bloques.
- **Recomendado:** opción 2 más lupa sobre el ladrón elegido, y después personajes HD (empezando por Vega, con comparación previa según AGENTS.md).

## Límites
- La maqueta es un boceto sin acabado; no es una comparación de arte en igualdad.
- El HUD compacto es un boceto: faltan botín en dinero, velocidad, sonido, avisos y zonas seguras de iPhone.
- En la vista 1 el HUD es una captura fija.
- «Alarma y policía» fuerza la escena con órdenes para que la banda no salga antes.
- Solo joyería, fase de atraco. No probado en Safari ni en iPhone; sin medición de FPS.
