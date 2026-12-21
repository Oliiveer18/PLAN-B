# Inventario (A1 / vitrinas)

| ID | Fuente | Estado | Ancla |
|---|---|---|---|
| palm | joyeria_props_A1.png | En juego, 4 colocaciones existentes | base maceta, profundidad Y |
| counter_intact / counter_robbed | joyeria_props_A1.png | En juego, mismos pivotes y frame | base del mostrador; una casilla de colisión existente |
| sconce | joyeria_props_A1.png | En pared, luz decorativa | base del aplique |
| diamond_pedestal | joyeria_props_A1.png | Preparado como referencia; el pedestal interactivo usa su propio atlas | base |
| wall_camera | joyeria_props_A1.png | Preparado, no colocado; necesita variantes de orientación | soporte |
| intact/cracked/broken/empty | vitrinas_lamina1_elegida.png | En juego, cuerpo 84×77 px, cuatro verticales; fallback atlas anterior | base de vitrina compartida |
| horizontal_intact / cracked / broken / empty | joyeria_variantes_expositores.png | En juego, tres horizontales, 105×69 px | pivote de base compartido |
| pedestal_intact / cracked / broken / empty | joyeria_variantes_expositores.png | En juego, un pedestal, 38×84 px | pivote de base compartido |
| Kay HD | kay/{idle,walk,run,work,combat,special,modular_hands,recovery}.png | 75 poses corporales HD sin armas, HUD y escenas | pies/pivote estable, cuerpo para caída |
| Equipo de Kay | `js/equipment.js` | Pistola, compacta visual, martillo, escáner, ganzúa, taladro, bolsa; capas independientes | sockets de mano/bolsa por pose |
| Resto de personajes y arte procedural | recursos anteriores | legacy escalado | original |

Las vitrinas verticales y pedestal ocupan una casilla; las horizontales, dos. Las siluetas pueden sobresalir de su base. caja visual de aproximadamente 1 casilla, no 1,2, para que las dos cajas contiguas no se solapen.
