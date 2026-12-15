# GDD — San Jacinto Maldito

## Concepto

Aventura gráfica point-and-click original, episódica, de misterio neo-noir con
humor, ambientada en un pueblo mexicano ficticio. Referencia de género: las
aventuras clásicas de verbos e inventario (sin copiar historia, arte ni textos
de ningún juego existente).

- **Plataforma**: Android primero (PWA instalable; APK vía Capacitor después),
  también computadora. Código en GitHub, publicación con GitHub Pages.
- **Rendimiento**: optimizado para gama baja, media y alta con calidad
  automática (partículas de niebla/lluvia, sombras y animaciones escalables).
- **Duración**: capítulos de 15–30 min, terminables, sin callejones sin salida.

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

Escenarios: plaza principal (noche), tiendita, recepción del hotel, cabina de
la radio.

Cadena de puzles (sin objetos perdibles ni callejones sin salida):

1. Hablar con Tomás → contexto: radio cerrada, Beto tiene la llave.
2. Coger la **moneda** de la fuente y la **linterna sin pilas** del coche.
3. Usar la moneda con Doña Carmen → **pilas**.
4. Combinar pilas + linterna → **linterna funcionando**.
5. Revisar el libro de registro del hotel → **recibo** (“pago por discreción”).
6. Usar el recibo con Beto → **llave de la radio**.
7. Abrir la puerta de la radio; dentro, usar la linterna → luz.
8. Coger el **casete** escondido bajo el escritorio.
9. Usar el casete con Tomás / su grabadora → grabación y cliffhanger.
10. Pantalla de fin de capítulo con opción de reiniciar.

## Sistemas

- Verbos: Mirar / Hablar / Usar / Coger / Ir, con línea de frase.
- Inventario combinable; hotspots táctiles grandes con etiquetas.
- Diálogos con nombre y efecto máquina de escribir saltable.
- Objetivo actual siempre visible; pistas progresivas en dos niveles.
- Guardado automático en `localStorage`; reinicio con confirmación.
- Calidad Automática/Baja/Media/Alta + ajuste por FPS; sonido WebAudio opcional.
- Arte SVG generado por código (sin imágenes externas), niebla y lluvia
  ambientales escalables, respeto a `prefers-reduced-motion`.

## Roadmap

- **Capítulo 2**: el palacio municipal, la planta de agua y el primer
  enfrentamiento con el alcalde; Tomás como segundo personaje jugable.
- APK con Capacitor y publicación en GitHub Pages.
- Más escenarios (mercado, panteón, estación de autobuses) y puzles entre
  personajes.
