#!/usr/bin/env python3
"""Genera la vista previa jugable en UN solo archivo HTML.

Lee index.html + css/style.css + js/story.js + js/engine.js del proyecto
y los incrusta, para que la vista previa nunca diverja del proyecto.
Uso:  python3 tools/build-preview.py [ruta-de-salida]
Por defecto escribe en ~/workspace/your_files/san-jacinto-capitulo-1.html
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]).expanduser() if len(sys.argv) > 1 else \
    pathlib.Path.home() / "workspace/your_files/san-jacinto-capitulo-1.html"

html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "css/style.css").read_text(encoding="utf-8")
story = (ROOT / "js/story.js").read_text(encoding="utf-8")
engine = (ROOT / "js/engine.js").read_text(encoding="utf-8")

# Quitar referencias externas (manifest/icono no aplican en un solo archivo)
html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)
html = re.sub(r'\s*<link rel="icon"[^>]*>', "", html)
html = html.replace('<link rel="stylesheet" href="css/style.css">',
                    "<style>\n" + css + "\n</style>")
html = html.replace('<script src="js/story.js"></script>',
                    "<script>\n" + story + "\n</script>")
html = html.replace('<script src="js/engine.js"></script>',
                    "<script>\n" + engine + "\n</script>")

assert "css/style.css" not in html and "js/story.js" not in html \
    and "js/engine.js" not in html, "Quedó una referencia externa sin incrustar"

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print(f"Vista previa generada: {OUT} ({OUT.stat().st_size} bytes)")
