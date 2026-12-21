# Dirección artística — PLAN B (histórico, etapa legacy)

> No usar como estándar de producción actual. Leer [CONTINUIDAD.md](CONTINUIDAD.md) y [ART_DIRECTION.md](ART_DIRECTION.md).
Referencia oficial: `assets/ref/kay_referencia.png` (KAY). Pixel art moderno, urbano EE. UU., contornos oscuros, sombras violetas, luz cálida desde arriba-izquierda.
- Cuadrícula única: 1 px de arte = 1 px del mundo hi-res (mundo = 3x el antiguo; 1 tile = 30x30 px).
- Personajes: fotograma 64x64 (figura ~58 px), 3 vistas (frente/espalda/perfil espejado). Se dibujan por piezas con `tools/*.py`, no con filtros sobre la referencia.
- Escalado entero y nearest-neighbor; cámara anclada a la cuadrícula.
- Cada personaje: silueta, peinado, ropa, postura y color propios (no recolor de una plantilla).

**Nota de continuidad:** este documento refleja la etapa de Kay legacy. La biblia vigente es ART_DIRECTION.md y PLAN_VISUAL_IA.md; referencia global joyeria_referencia.png y material ancla vitrinas.
