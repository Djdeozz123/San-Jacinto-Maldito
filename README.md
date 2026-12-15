# San Jacinto Maldito ☾

RPG 2D cenital **horizontal**, original, de misterio, ambientado en un pueblo
mexicano donde el locutor de la radio desapareció en plena transmisión.
Camina por la plaza de noche, entra a la tiendita, el hotel y la cabina de
radio, habla con los vecinos y resuelve el caso. Historia, personajes, arte
pixel-art y textos son originales (generados por código, sin imágenes
externas ni assets de otros juegos).

**Capítulo 1 — “La voz que falta”**: jugable de principio a fin (15–30 min).
Eres **Valeria Ríos**, detective. Con ayuda de Tomás (reportero), Doña Carmen
(tiendita) y Beto (hotel), sigue la pista hasta la cabina de Radio San Jacinto.

## Cómo jugar

Juega con el teléfono **acostado (horizontal)**. Si tu visor o tu teléfono
no gira, el juego se rota solo para verse acostado; el botón
**⛶ Horizontal** intenta además pantalla completa con la orientación
bloqueada en horizontal.

- **Cruceta** (izquierda) o flechas/WASD: caminar en 4 direcciones.
- **Botón A** (derecha) o E/Espacio/Enter: hablar e interactuar. Cuando
  estés cerca de alguien o algo importante aparece un símbolo **A**.
- **Botón B** o Esc/X: cerrar menús.
- **☰ Menú**: mochila (ver/usar/combinar objetos, ej. pilas + linterna),
  objetivo, pista progresiva, calidad, sonido, guardar y nueva partida.
- También puedes tocar directamente a un personaje u objeto cercano.
- Los lugares se reconocen por los **letreros pintados en cada fachada**
  (Abarrotes Carmen, Hotel Jacinto, Radio San Jacinto 98.1), sin etiquetas
  flotantes sobre el mapa.
- La partida se **guarda sola** en el navegador (`localStorage`).

## Correrlo localmente

Sin dependencias ni instalación. Desde esta carpeta:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

O con npm: `npm start`.

También hay una **vista previa en un solo archivo HTML** (CSS/JS incrustados)
que se regenera desde el proyecto, para no mantener dos versiones a mano:

```bash
python3 tools/build-preview.py
```

## GitHub y GitHub Pages

Repositorio: https://github.com/Djdeozz123/San-Jacinto-Maldito

Para activar el juego en línea: en GitHub ve a
**Settings → Pages → Build and deployment → Source: Deploy from a branch**,
elige la rama `main` y la carpeta `/ (root)`, y guarda.
La URL quedará como
`https://djdeozz123.github.io/San-Jacinto-Maldito/`.

## Instalarlo como app en Android (PWA)

1. Abre la URL de GitHub Pages en **Chrome** en tu Android.
2. Menú **⋮ → Instalar aplicación** (o “Agregar a pantalla de inicio”).
3. Queda con ícono propio, pantalla completa **en horizontal** y
   **funciona sin conexión** (service worker `sw.js` cachea el juego).

## Siguiente paso: APK con Capacitor

El proyecto ya trae `capacitor.config.json`. Para generar un APK instalable:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync
npx cap open android   # compila el APK/AAB desde Android Studio
```

## Optimización gama baja / media / alta

- Cero librerías, cero frameworks, cero peticiones de red: un solo canvas,
  pixel-art y sonido WebAudio generados por código.
- Atlas de tiles y capa estática por mapa pregenerados una vez; por frame
  solo se dibuja la porción visible y las entidades.
- Calidad automática según núcleos de CPU y memoria (`hardwareConcurrency`,
  `deviceMemory`), con ajuste por FPS si el equipo sufre. Resolución interna
  limitada por calidad (baja 1×, media 1.5×, alta 2×) y timestep fijo.
- **Baja**: 30 fps, sin lluvia, menos niebla. **Media**: lluvia ligera.
  **Alta**: lluvia, niebla, viñeta y efectos completos.
  Respeta `prefers-reduced-motion`.

## Estructura

```
index.html                  pantalla horizontal, cruceta, botones A/B, menú
css/style.css               diseño responsive y controles táctiles
js/story.js                 datos: mapas por tiles, objetos, objetivos, pistas
js/engine.js                motor RPG: movimiento, colisiones, diálogos, arte
manifest.webmanifest        PWA instalable (horizontal)
sw.js                       offline
icons/icon.svg              ícono
docs/GDD.md                 documento de diseño del juego
tools/build-preview.py      genera la vista previa de un solo archivo
capacitor.config.json       base para APK Android
```
