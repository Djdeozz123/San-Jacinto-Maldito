# San Jacinto Maldito ☾

Aventura gráfica *point-and-click* original, de misterio, ambientada en un pueblo
mexicano donde el locutor de la radio desapareció en plena transmisión.
Inspirada en el género clásico de aventuras gráficas; historia, personajes,
arte y textos son originales.

**Capítulo 1 — “La voz que falta”**: jugable de principio a fin (15–30 min).
Eres **Valeria Ríos**, detective. Con ayuda de Tomás (reportero), Doña Carmen
(tiendita) y Beto (hotel), sigue la pista hasta la cabina de Radio San Jacinto.

## Cómo jugar

- Toca un **verbo** (Mirar / Hablar / Usar / Coger / Ir) y luego algo del escenario.
- Para **combinar objetos**: toca *Usar*, luego un objeto del inventario y luego
  otro objeto o un personaje (ej. *Usar pilas con linterna*).
- La frase en pantalla te dice qué acción estás armando.
- Botón **💡 Pista**: pistas progresivas, primero una orientación y luego la solución.
- La partida se **guarda sola** en el navegador (`localStorage`).
- **Calidad** Automática/Baja/Media/Alta y sonido opcional (WebAudio, sin archivos).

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

## Subirlo a GitHub y activar GitHub Pages

Repositorio: https://github.com/Djdeozz123/San-Jacinto-Maldito

Para activar el juego en línea: en GitHub ve a
**Settings → Pages → Build and deployment → Source: Deploy from a branch**,
elige la rama `main` y la carpeta `/ (root)`, y guarda.
La URL quedará como
`https://djdeozz123.github.io/San-Jacinto-Maldito/`.

## Instalarlo como app en Android (PWA)

1. Abre la URL de GitHub Pages en **Chrome** en tu Android.
2. Menú **⋮ → Instalar aplicación** (o “Agregar a pantalla de inicio”).
3. Queda con ícono propio, pantalla completa y **funciona sin conexión**
   (service worker `sw.js` cachea el juego).

## Siguiente paso: APK con Capacitor

El proyecto ya trae `capacitor.config.json`. Para generar un APK instalable:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync
npx cap open android   # compila el APK/AAB desde Android Studio
```

## Optimización gama baja / media / alta

- Cero librerías, cero frameworks, cero peticiones de red: arte SVG y sonido
  WebAudio generados por código.
- Calidad automática según núcleos de CPU y memoria (`hardwareConcurrency`,
  `deviceMemory`), con ajuste por FPS si el equipo sufre.
- **Baja**: menos niebla, sin lluvia, sombras ligeras. **Alta**: lluvia, niebla
  y efectos completos. Respeta `prefers-reduced-motion`.

## Estructura

```
index.html                  interfaz del juego
css/style.css               estilos y diseño responsive
js/story.js                 datos: escenarios, arte SVG, objetos, hotspots
js/engine.js                motor: verbos, diálogos, inventario, guardado, calidad
manifest.webmanifest        PWA instalable
sw.js                       offline
icons/icon.svg              ícono
docs/GDD.md                 documento de diseño del juego
tools/build-preview.py      genera la vista previa de un solo archivo
capacitor.config.json       base para APK Android
```
