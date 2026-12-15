# GDD — San Jacinto Maldito

## Concepto

RPG 2D cenital **horizontal**, episódico, de misterio neo-noir con humor,
ambientado en un pueblo mexicano ficticio. Referencia de género: los RPG
portátiles clásicos de vista cenital por tiles (sin copiar historia, arte,
sprites, mapas ni textos de ningún juego existente; todo el pixel-art es
original y se genera por código).

- **Plataforma**: Android primero (PWA instalable en horizontal; APK vía
  Capacitor después), también computadora. Código en GitHub, publicación
  con GitHub Pages.
- **Rendimiento**: optimizado para gama baja, media y alta con calidad
  automática (resolución interna, lluvia/niebla y efectos escalables,
  capas estáticas por mapa, solo se dibuja lo visible).
- **Duración**: capítulos de 15–30 min, terminables, sin callejones sin salida.
- **Texto en el mundo**: los lugares se identifican con letreros pintados en
  la fachada/toldo de cada local, integrados al pixel-art y con letras
  legibles y espaciadas. Nada de etiquetas flotantes sobre el mapa; el único
  indicador es un símbolo pequeño (botón A) junto a lo interactuable.
  Diálogos, menú e inventario viven en su caja/panel, separados del mapa.

## Historia

Elías, locutor de Radio San Jacinto 98.1 FM, desaparece en plena transmisión
nocturna. La detective **Valeria Ríos** llega al pueblo y descubre que el
alcalde vendió el agua del pueblo y pagó silencios. La grabación final del
Capítulo 1 la nombra directamente: *“Valeria… no confíes en el alcalde.”*

## Personajes

| Personaje | Rol |
|---|---|
| Valeria Ríos | Protagonista, detective. Humor seco, libreta mental. |
| Tomás | Reportero local, aliado, dueño de la grabadora de casetes. |
| Doña Carmen | Tiendita; memoria perfecta, no fía, sabe todo. |
| Beto | Recepcionista del hotel; guarda llaves y un secreto. |
| Elías | Locutor desaparecido; presente en grabaciones. |
| El alcalde | Antagonista en la sombra (capítulos siguientes). |

## Capítulo 1 — “La voz que falta”

Mapas explorables caminando: plaza principal de noche (fuente, coche,
farolas, papel picado, fachadas con letrero de la tiendita, el hotel y la
radio), interior de la tiendita, recepción del hotel y cabina de la radio
(oscura hasta encender la linterna, con luz alrededor de Valeria).

Cadena de puzles (sin objetos perdibles ni callejones sin salida):

1. Hablar con Tomás (botón A) → contexto: radio cerrada, Beto tiene la llave.
2. Coger la **moneda** de la fuente y la **linterna sin pilas** del coche.
3. Hablar con Doña Carmen llevando la moneda → **pilas**.
4. Combinar pilas + linterna en la mochila → **linterna funcionando**.
5. Revisar el libro de registro del hotel → **recibo** (“pago por discreción”).
6. Hablar con Beto llevando el recibo → **llave de la radio**.
7. Caminar a la puerta de la radio (la llave se usa sola); dentro, encender
   la linterna con A o desde la mochila → luz.
8. Coger el **casete** escondido bajo el escritorio.
9. Hablar con Tomás llevando el casete → grabación y cliffhanger.
10. Pantalla de fin de capítulo con opción de jugar otra vez.

## Sistemas

- Movimiento en 4 direcciones con animación de pasos, colisiones por tiles
  y objetos, cámara que sigue a Valeria, puertas con fundido entre mapas.
- Controles: cruceta virtual + botones A/B grandes; teclado flechas/WASD,
  E/Espacio/Enter y Esc/X; toque directo sobre NPC/objeto cercano.
- Diálogos estilo caja inferior con nombre, máquina de escribir saltable
  con A y avance por páginas.
- Mochila/inventario combinable; objetivo visible y en menú; pistas
  progresivas en dos niveles.
- Guardado automático en `localStorage` (mapa, posición, inventario, flags)
  con clave versionada propia de la versión RPG; nueva partida con confirmación.
- Calidad Automática/Baja/Media/Alta + ajuste por FPS; sonido WebAudio opcional.
- Pixel-art original generado por código (atlas de tiles, fachadas mexicanas
  con letrero integrado, interiores, personajes diferenciados), niebla y
  lluvia ambientales escalables, respeto a `prefers-reduced-motion`.

## Roadmap

- **Capítulo 2**: el palacio municipal, la planta de agua y el primer
  enfrentamiento con el alcalde; Tomás como segundo personaje jugable.
- APK con Capacitor y publicación en GitHub Pages.
- Más mapas (mercado, panteón, estación de autobuses) y puzles entre
  personajes.
