# PLAN B · Plan visual para terminar el juego con la IA de imágenes

> **Catálogo vigente de producción (21/12/2026).** Leer [CONTINUIDAD.md](CONTINUIDAD.md) primero. Fase 0 + vitrinas proporcionadas + A1 activos; Kay HD v14 integrado con 75 poses corporales y equipo modular. La densidad es 60 px/casilla, 2400×1320. Las fases y prompts de este catálogo no son el orden obligatorio. A1 ya procesada (cámara mural pendiente). Usar el estándar de Kay actual y material de vitrinas; no volver a generar su identidad de cero.

Catálogo de producción artística; el agente de implementación gestiona generación, selección, conversión, integración y QA de principio a fin.
Objetivo: que todo el juego tenga el nivel visual de las vitrinas nuevas (`assets/ref/ia/vitrinas_lamina1_elegida.png`) o mejor.

---------------------------------------------------------------------

## 0. Reparto de trabajo (leer primero)

**IA de imágenes** (esta tarea)
- Solo dibuja imágenes. Nunca código, nunca tablas de datos.
- Entrega láminas PNG con las piezas separadas sobre fondo de croma (ver sección 3).
- Mantiene SIEMPRE el estilo de la lámina ancla (las vitrinas elegidas).

**Agente de implementación**
- Convierte cada lámina a píxeles reales con alfa duro, preservando colores intencionales (`tools/ia/conv.py`).
- Integra las piezas en el motor: atlas, tamaños, orden de dibujo, luz, sombras, animación.
- Prueba con render real disponible y compara con la referencia; valida iPhone horizontal solo si se dispone de un dispositivo.
- Dice con honestidad qué falta o qué no se ha probado.

**Usuario**
- Revisa comparativas y aprueba decisiones de identidad o calidad; no necesita preparar ni recortar láminas manualmente.

---------------------------------------------------------------------

## 1. Biblia de estilo (no se negocia)

| Tema | Regla |
|---|---|
| Aspecto | Pixel art pintado premium. Contorno oscuro grueso. Sombras con cambio de tono (moradas/marrones), luces cálidas amarillas. |
| Cámara | Vista frontal desde ligeramente arriba (top-down 3/4, unos 30 grados). Idéntica en TODAS las piezas. |
| Luz principal | Cálida, desde arriba a la izquierda. Los brillos del oro y el cristal siempre en la misma dirección. |
| Materiales | Madera oscura, oro pulido, terciopelo burdeos, cristal con brillos nítidos, mármol crema, paneles teal en las paredes. |
| Color | Saturado y con contraste alto. Evitar grises apagados. |
| Detalle | Detalle legible a tamaño pequeño. NO micro-ruido, NO degradados ultra suaves (se pierden al pasar a píxeles). |
| Sombras | Cada pieza SIN sombra proyectada (la pone el motor). Sí sombreado propio. |
| Fondo | Croma plano (ver sección 3). Sin suelo. |
| Prohibido | Texto, marcas de agua, fotorrealismo, bordes cortados, piezas con perspectiva distinta. |

Paleta guía: oro (#d4a037 a #ffe08a), madera (#2a1c14 a #7a4b2a), burdeos (#5a0f1e a #b8223a), teal pared (#17383f a #245660), mármol crema (#dccbb0), ámbar de luz (#ffb54a).

---------------------------------------------------------------------

## 2. Escala (importante)

El motor usa casillas. **1 casilla = 60 píxeles nativos de render**. La tabla indica medidas nativas orientativas del arte de producción activo, no la huella de colisión.
En cada prompt hay que dar el tamaño RELATIVO en casillas para que las piezas casen entre sí.

| Pieza | Tamaño en casillas (ancho x alto) | Píxeles finales aprox. |
|---|---|---|
| Vitrina vertical | 1,4 × 1,28 | 84 × 77 |
| Vitrina horizontal | 1,75 × 1,15 | 105 × 69 |
| Pedestal interactivo | 0,63 × 1,4 | 38 × 84 |
| Kay de pie | ~2,07 de altura | ~124 px de altura; ancho variable según pose |
| Mostrador con caja | ~1 x 1 | consultar atlas A1 (misma huella) |
| Palmera con maceta | 1 x 1,8 | ~60 x 108 máx. de producción |
| Coche (vista cenital) | 1,2 x 2 | ~72 x 120 objetivo (pendiente HD) |
| Caja fuerte | 1 x 1 | ~60 x 60 objetivo (pendiente HD) |
| Puerta de local | 1 x 1,4 | ~60 x 84 objetivo (pendiente HD) |

Regla: **cuanto menor sea el objeto, más simple debe ser el dibujo**. Si cabe en pocos píxeles, no pedir detalles finos.

---------------------------------------------------------------------

## 3. Formato de entrega de cada lámina

- PNG, mínimo 1536 x 1024.
- Fondo plano **verde croma #00FF00**.
  - EXCEPCIÓN: si la pieza lleva verde (palmeras, plantas, gemas verdes, pantallas verdes), usar fondo **magenta #FF00FF**.
- Una lámina por tarea, con las piezas en rejilla (2 x 2, 3 x 2…), cada una centrada y con mucho margen.
- Estados de una misma pieza en la misma lámina, misma posición y mismo tamaño (ej.: intacta / agrietada / rota / vacía).
- Piezas sin recortar en los bordes, sin texto, sin sombra proyectada.
- Nombre de archivo: `AREA_pieza_lamina.png` (ej.: `joyeria_props_lamina1.png`).

---------------------------------------------------------------------

## 4. Proceso para cada lámina

1. El agente usa la **lámina ancla** (vitrinas o personaje HD canónico) como imagen de estilo y prepara el prompt.
2. IA de imágenes genera. Antes de enviar, revisar la lista de control (sección 8).
3. El agente revisa la lámina, descarta errores y conserva la fuente original.
4. Convertir con `python3 tools/ia/conv.py lámina.png CONFIG.json salida.png --js js/metadatos_atlas.js`; ver ASSET_PIPELINE.md para configuración de densidad y pivotes.
5. El agente integra la pieza y prueba con Canvas real; si hay iPhone, valida en ese dispositivo.
6. El agente actualiza el proyecto y muestra capturas o demos antes/después, claramente etiquetadas.
7. Se corrige lo que falle (regenerar solo la pieza mala, nunca toda la lámina si no hace falta).

Una lámina → una integración → una validación. No acumular.

---------------------------------------------------------------------

## 5. Bloque de estilo fijo (copiar al inicio de TODOS los prompts)

```
Use the attached image as the exact style reference: painted pixel-art look, thick dark outline,
warm amber key light from above-left, rich saturated colors with hue-shifted shadows
(purple-brown shadows, warm yellow highlights), polished gold trim, dark wood, red velvet,
glass with crisp highlights. Camera: front view slightly from above (top-down 3/4, ~30 degree
tilt), identical for every asset. Game asset sheet: each item centered in its own cell with
generous margin, flat solid chroma background [#00FF00 or #FF00FF if the item has green],
no floor, no cast shadow, no text, no watermark, nothing cropped at the edges, no chroma color
inside the item. Crisp, high contrast, clear silhouette readable at small size.
Avoid photorealism, soft blurry gradients and tiny noisy details.
```

---------------------------------------------------------------------

## 6. Láminas a producir, en este orden

Cada lámina = un prompt. Después del bloque de estilo, pegar el texto de cada una.

### Fase A · Joyería (el nivel donde se vende el juego)

**A1 · Props principales** (fondo MAGENTA por la palmera y pantallas verdes)
```
6 props in a 3x2 grid: (1) palm plant in a gold-rimmed black ceramic pot, 1 x 1.8 units;
(2) cashier counter in dark wood with gold trim and a small register with a glowing screen,
intact, 1.2 x 1 units; (3) same counter robbed: drawer open and empty, screen dark;
(4) brass wall sconce lamp with warm glowing shade, small; (5) marble pedestal with glass dome
protecting a large sparkling blue diamond, 0.8 x 1.4 units; (6) black security camera on a short
wall bracket with a small red LED, small.
```

**A2 · Suelo y paredes (módulos)**
```
Modular environment pieces for a luxury jewelry store, each as a flat front view tile:
(1) cream marble floor tile with soft brown veins, seamless, square; (2) the same marble with a
gold inlay border strip; (3) wall panel in deep teal with gold moldings, 2 units wide; (4) the same
wall panel with a gold diamond-shaped plaque; (5) wall base corner piece in dark wood with gold trim;
(6) glass shop window segment with warm interior glow, 2 units wide.
```
Nota: las piezas seamless (suelo) son lo más difícil para una IA. Si salen con costuras, el agente de implementación las repara o las genera por código.

**A3 · Exterior y calle**
```
Street furniture for a rainy night city, 6 items in a 3x2 grid: wooden bench, red fire hydrant,
street lamp with warm glowing head, dark trash can, black bollard with a gold band, stack of
black garbage bags. Same style.
```

**A4 · Cartel de neón "JOYAS"** (una sola pieza grande, 6 x 1.4 casillas)
```
A neon storefront sign with the word JOYAS in bright pink and white tubes on a dark plate
with a gold border, glowing. Wide format.
```
(Texto permitido SOLO aquí.)

**A5 · Vehículos** (vista cenital 3/4)
```
Heist game cars, 4 items: (1) dark blue getaway van, front-facing, 1.2 x 2 units; (2) same van
seen from the side; (3) police car white with red and blue light bar, front-facing; (4) police car
from the side. Same style.
```

**A6 · Efectos de rotura (spritesheet)**
```
A glass-shattering effect, 6 frames in a row on a chroma background: frame 1 a single impact star
on glass, frames 2-5 shards flying outward in an expanding burst with a few glittering gems and gold
sparkles, frame 6 a last few shards falling. Transparent look, crisp highlights.
```

### Fase B · Personajes

**Decisión consolidada:** Kay ya es HD (75 poses), y es el estándar de producción. Empezar por la comparación de Vega. Respetar identidad diferenciada, altura comparable (~124 px nativos para Kay de pie) y estilo. Cuerpo sin equipamiento intercambiable; usar `equipment.js` y sockets de mano/bolsa por personaje. No pedir armas o herramientas incrustadas en las poses.

**B1 · Producción por personaje**: comparar identidad previa/HD antes de generar el set completo. Varias láminas consistentes para idle, caminar, correr, trabajar, manos vacías de combate/interacción y recuperación. Ejemplo de bloque adicional para prompts (adaptar a cada hoja):
```
Same approved original character identity and painted pixel-art style, full body, consistent
clothing, silhouette and proportions. Three directional rows: front, right-side profile,
back (left side mirrored in runtime). Empty hands for independently composited equipment.
Distinct key poses with alternating feet in the locomotion cycles; no duplicated contact poses.
Aiming, recoil and striking poses hold invisible grips, NO guns, tools, hammers or accessories
in hands. Fall off-balance, sprawled unconscious (not curled up sleeping), braced get-up and
reserved completely inert pose, non-graphic. Pure magenta #FF00FF, generous cell margins,
no floor, cast shadow, text or cropped limbs. Keep approved character unchanged.
```
Consultar `ASSET_PIPELINE.md` y `CONTINUIDAD.md` para conversión, validación y capas. No declarar 60 FPS ni inventar fotogramas: revisar ciclos con el renderizador real y marcar límites.

**B2 · Personal del local y policía**: empleado (3 variantes), guardia de seguridad, policía, SWAT, rival de banda.
Adaptar a las acciones existentes, con menos poses si procede, siempre cuerpo y equipo separados.

**B3 · Civiles** (opcional, ambiente): 6 transeúntes distintos.

### Fase C · Casino y banco

**C1 · Casino**: ruleta, mesa de blackjack, tragaperras (3 modelos), barra, caja de fichas, cajero, columna dorada, alfombra roja con patrón.
**C2 · Banco**: cámara acorazada (cerrada/abierta), caja fuerte, ventanilla con cristal, taquillas, torno de seguridad, mostradores, suelo de piedra, paredes.
Mismo método que la Fase A: 6 piezas por lámina, estados intacto/saqueado.

### Fase D · Interfaz y pantallas

**D1 · Retratos 1:1** (uno por personaje, 6 expresiones, marco dorado).
**D2 · Marcos de interfaz**: panel de tarjeta de equipo, botones (normal / pulsado / desactivado) en 3 colores, marco de dinero, barra de progreso.
**D3 · Iconos** (32 x 32 relativos): señuelo, plan B, pausa, velocidad, música, dinero, alarma, policía, cámara, ganzúa.
**D4 · Ilustración de portada** (16:9, 1536 x 864): calle de noche con lluvia, furgoneta, los 4 personajes, neón PLAN B. Se usa como fondo de la pantalla de título.
**D5 · Periódico / noticias**: maqueta de portada de periódico con espacio en blanco para el titular.

### Fase E · Persecución en coche (más adelante, solo cuando el usuario lo pida)

Carretera nocturna, coches civiles (6 colores), patrullas, pórticos de matrícula, edificios laterales, señales.

---------------------------------------------------------------------

## 7. Lo que hace el agente de implementación con cada lámina (referencia técnica)

1. `python3 tools/ia/conv.py INPUT.png CONFIG.json OUTPUT.png --js js/metadatos_atlas.js`
   - Croma configurable o alfa, detección de caja por celda, escala propia por recurso y compartida entre estados, pivotes comunes. PNG+JSON+JS. Ver ASSET_PIPELINE.md.
2. Atlas resultante en `assets/` y carga en `js/sprites.js` (`G.SPR`).
3. Dibujo en `js/art.js` (objetos) o `js/deco.js` (decoración fija).
4. Orden de dibujo: piezas altas van a la lista ordenada por `y` en `js/render.js` (`draw()`), para que los personajes pasen por detrás y por delante.
5. Luz: emisores en `drawLights` (`js/render.js`), con ámbar en vitrinas, verde en cajas, etc.
6. Pruebas: `node test_sim.js` (simulación) + capturas con Playwright (iPhone horizontal 844 x 390).
7. Actualizar el artefacto y subir a GitHub Pages cuando el usuario cree el repositorio `PLAN-B`.

Actual: escena y capa final de 2400×1320 (60 px/casilla); luces y viñeta permanecen a menor densidad. Los sprites antiguos no ganan detalle automáticamente. Rendimiento en iPhone real NO medido todavía.

---------------------------------------------------------------------

## 8. Lista de control antes de enviar una lámina

- [ ] Mismo estilo que la lámina ancla (contorno, luz, color).
- [ ] Misma cámara en todas las piezas.
- [ ] Fondo croma plano y sin degradados, y sin ese color dentro de la pieza.
- [ ] Piezas completas, con margen, sin recortar.
- [ ] Sin texto ni marcas de agua (salvo el cartel JOYAS).
- [ ] Estados de la misma pieza con idéntico tamaño y posición.
- [ ] Tamaños relativos correctos según la sección 2.
- [ ] Detalle legible a 30–60 px de ancho (si no, simplificar).

## 9. Lista de control después de integrar (el agente de implementación)

- [ ] Captura iPhone horizontal sin errores de código.
- [ ] La pieza se ve nítida (sin bruma de bloom ni tinte encima).
- [ ] Orden de dibujo correcto con los personajes.
- [ ] Luz y reflejo coherentes con el resto.
- [ ] Simulación sigue completando golpes (test_sim).
- [ ] Comparación al lado de la foto de referencia (`assets/ref/joyeria_referencia.png`).

---------------------------------------------------------------------

## 10. Estado actual

Consultar ESTADO.md (21/12/2026) y VISUAL_QA.md; no asumir que la joyería o la base visual están terminadas.
