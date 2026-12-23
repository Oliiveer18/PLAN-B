# PLAN B — guía de continuidad para agentes

> **Próxima tarea** · Comparar a Vega HD a escala real antes de sustituir su sprite. «Vista: Atraco» y la lupa están en la rama de trabajo ([detalle](docs/JOYERIA_ATRACO_ENTERO.md)), sin publicar en `main`.


Antes de trabajar, leer `docs/CONTINUIDAD.md`, `docs/ESTADO.md`, `docs/ROADMAP.md`, `docs/ART_DIRECTION.md`, `docs/ASSET_PIPELINE.md`. Esta documentación representa el estándar actual; los archivos históricos no deben prevalecer sobre ella.

- Preservar mecánicas, guardados y colisiones en cambios visuales. No introducir muerte permanente ni inventario jugable de armas por el simple hecho de existir recursos visuales.
- Generar y mantener sprites de equipo independientes del cuerpo, sockets por pose, pivotes y fuentes intactas. Mantener art_scale=2 y la densidad de render actual (60 px/casilla); no equivale a FPS medidos.
- Antes de rediseñar un personaje, mostrar comparación a la escala real y respetar su identidad; primero evaluar Kay según [Fase 1.5](docs/ANIMACION_HIBRIDA.md) y después comparar a Vega. No recolorear a Kay como sustituto de diseño. Priorizar vertical slice de joyería.
- Validar con `bash tests/run_checks.sh`; cuando sea posible también Canvas QA y comparación determinista. No ejecutar benchmarks en el Mac de Venyi ni inventar validación de iPhone. Actualizar estado/roadmap y documentar limitaciones. Preservar el juego publicable y la rama vigente.
