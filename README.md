# PLAN B · Atracos pixel

Juego original de atracos en pixel art para navegador/PWA. Tu banda actúa autónomamente; tú das órdenes cuando hace falta.

**Jugar:** [GitHub Pages](https://oliiveer18.github.io/PLAN-B/). Runtime v14: Kay HD modular, 75 poses, caída y recuperación. El resto de la reconstrucción visual continúa en fases.

## Continuar el proyecto

Leer primero **[CONTINUIDAD.md](docs/CONTINUIDAD.md)** (documento maestro). Resume decisiones, arquitectura, estado confirmado, pruebas, limitaciones y siguiente tarea. Después consultar [ESTADO](docs/ESTADO.md), [ROADMAP](docs/ROADMAP.md), [dirección artística](docs/ART_DIRECTION.md), [pipeline](docs/ASSET_PIPELINE.md) y [QA](docs/VISUAL_QA.md).

## iPhone (pantalla completa)
1. Abre GitHub Pages en Safari, en horizontal.
2. Compartir → **Añadir a pantalla de inicio** → abrir desde el icono.
3. El proyecto dispone de manifest y precache PWA; la instalación, funcionamiento offline y fluidez están pendientes de validar en un iPhone real. No borrar datos del sitio sin respaldar el progreso.

## Controles
- Toca un ladrón (o su tarjeta) y luego un objeto, empleado, guardia, el coche o el suelo para darle una orden.
- **Señuelo**, **Plan B**, **II** (pausa táctica), ×1/×2/×3 y **Vista** (seguir / cerca / todo).

## Desarrollo y QA
Web estática sin build ni servidor de juego; `python3 -m http.server 8000` desde raíz para inspección local. Python y Node solo se usan para producción y validación. En entorno de desarrollo capaz: `python3 -m pip install -r tools/ia/requirements.txt` y `bash tests/run_checks.sh`. Canvas QA y comparación determinista se detallan en CONTINUIDAD. No medir rendimiento en el Mac de Venyi.

[Fase 1.5 — Animación híbrida](docs/ANIMACION_HIBRIDA.md) aprobada para prototipar. [Estudio v15 de Kay](docs/KAY_V15.md) aprobado. [Perfil v16](docs/KAY_V16.md) disponible en el laboratorio. [Transiciones v17](docs/KAY_V17.md) en el laboratorio para revisión. El editor de animación v18 aún no está construido. El juego sigue en v14.
