/* San Jacinto Maldito — datos del Capítulo 1: mapas, objetos y objetivos.
   RPG 2D cenital horizontal. Historia y personajes originales; todo el arte
   se genera por código en engine.js, sin imágenes externas. */
(function () {
  'use strict';

  /* Construye la rejilla de suelo de un mapa con rectángulos de tiles.
     Caracteres: . adoquín  , pasto  : camino  # muro  ~ agua  f piso madera
     t piso tiendita  c alfombra  r piso radio  x sólido invisible            */
  function grid(w, h, fill, rects) {
    var g = [], y, x, i;
    for (y = 0; y < h; y++) { g.push([]); for (x = 0; x < w; x++) g[y].push(fill); }
    (rects || []).forEach(function (r) {
      for (y = r[1]; y < r[1] + r[3]; y++)
        for (x = r[0]; x < r[0] + r[2]; x++)
          if (g[y] && g[y][x] !== undefined) g[y][x] = r[4];
    });
    return g.map(function (row) { return row.join(''); });
  }
  function border(w, h) {
    return [[0, 0, w, 1, 'x'], [0, h - 1, w, 1, 'x'], [0, 0, 1, h, 'x'], [w - 1, 0, 1, h, 'x']];
  }

  var maps = {
    plaza: {
      name: 'Plaza de San Jacinto', outdoor: true, w: 30, h: 19,
      grid: grid(30, 19, ',', [
        [2, 6, 26, 11, '.'], [13, 6, 4, 12, ':'], [2, 11, 26, 2, ':'],
        [4, 7, 3, 2, ','], [23, 7, 3, 2, ','], [4, 14, 3, 2, ','], [23, 14, 3, 2, ',']
      ].concat(border(30, 19))),
      objects: [
        { type: 'building', style: 'tienda', x: 2, y: 1, w: 7, h: 5, label: 'ABARROTES CARMEN', doorX: 5 },
        { type: 'building', style: 'hotel', x: 11, y: 1, w: 8, h: 5, label: 'HOTEL JACINTO', doorX: 14 },
        { type: 'building', style: 'radio', x: 21, y: 1, w: 7, h: 5, label: 'RADIO SAN JACINTO 98.1', doorX: 24 },
        { type: 'fountain', x: 13, y: 9, w: 4, h: 3 },
        { type: 'car', x: 3, y: 13, w: 3, h: 2 },
        { type: 'lamp', x: 8, y: 7 }, { type: 'lamp', x: 21, y: 7 },
        { type: 'lamp', x: 8, y: 15 }, { type: 'lamp', x: 21, y: 15 },
        { type: 'tree', x: 1, y: 7 }, { type: 'tree', x: 28, y: 7 },
        { type: 'tree', x: 1, y: 15 }, { type: 'tree', x: 28, y: 15 },
        { type: 'bench', x: 10, y: 13, w: 2, h: 1 }, { type: 'bench', x: 19, y: 10, w: 2, h: 1 },
        { type: 'flowers', x: 4, y: 7, w: 3, h: 2, solid: false },
        { type: 'flowers', x: 23, y: 7, w: 3, h: 2, solid: false },
        { type: 'flowers', x: 4, y: 14, w: 3, h: 2, solid: false },
        { type: 'flowers', x: 23, y: 14, w: 3, h: 2, solid: false },
        { type: 'sign', x: 11, y: 16, label: 'SAN JACINTO' },
        { type: 'fence', x: 3, y: 9, w: 3, h: 1 }, { type: 'fence', x: 24, y: 9, w: 3, h: 1 },
        { type: 'pole', x: 9, y: 12 }, { type: 'pole', x: 20, y: 15 }
      ],
      doors: [
        { x: 5, y: 6, to: 'tienda', tx: 7, ty: 8, dir: 'up', id: 'tiendaDoor' },
        { x: 14, y: 6, to: 'hotel', tx: 8, ty: 8, dir: 'up', id: 'hotelDoor' },
        { x: 24, y: 6, to: 'radio', tx: 7, ty: 8, dir: 'up', id: 'radioDoor', locked: true }
      ],
      npcs: [{ id: 'tomas', x: 18, y: 12, dir: 'left', patrol: [17, 19] }],
      interacts: [
        { id: 'fuente', x: 14, y: 10, label: 'la fuente' },
        { id: 'coche', x: 4, y: 13, label: 'tu coche' },
        { id: 'grabadora', x: 20, y: 11, label: 'la grabadora de Tomás' },
        { id: 'letrero', x: 11, y: 16, label: 'el letrero del pueblo' }
      ]
    },
    tienda: {
      name: 'Abarrotes Carmen', w: 16, h: 11,
      grid: grid(16, 11, 't', [[0, 0, 16, 2, '#']].concat(border(16, 11))),
      objects: [
        { type: 'shelf', style: 'dulces', x: 1, y: 2, w: 3, h: 1 },
        { type: 'shelf', style: 'latas', x: 11, y: 2, w: 4, h: 1 },
        { type: 'shelf', style: 'pilas', x: 12, y: 4, w: 3, h: 1 },
        { type: 'shelf', style: 'pan', x: 1, y: 5, w: 2, h: 3 },
        { type: 'counter', x: 5, y: 4, w: 5, h: 1 },
        { type: 'register', x: 8, y: 4, w: 1, h: 1, solid: false },
        { type: 'plant', x: 14, y: 8 }, { type: 'crate', x: 2, y: 8 }, { type: 'crate', x: 3, y: 8 },
        { type: 'mat', x: 7, y: 9, w: 1, h: 1, solid: false }
      ],
      doors: [{ x: 7, y: 9, to: 'plaza', tx: 5, ty: 7, dir: 'down', id: 'salida' }],
      npcs: [{ id: 'carmen', x: 6, y: 3, dir: 'down' }],
      interacts: [
        { id: 'dulces', x: 2, y: 2, label: 'los dulces' },
        { id: 'pilasShelf', x: 13, y: 4, label: 'las pilas' },
        { id: 'mostrador', x: 7, y: 4, label: 'el mostrador' }
      ]
    },
    hotel: {
      name: 'Hotel Jacinto · recepción', w: 18, h: 11,
      grid: grid(18, 11, 'f', [[0, 0, 18, 2, '#'], [6, 5, 6, 4, 'c']].concat(border(18, 11))),
      objects: [
        { type: 'desk', x: 6, y: 4, w: 6, h: 1 },
        { type: 'book', x: 7, y: 4, w: 1, h: 1, solid: false },
        { type: 'keyboard', x: 13, y: 1, w: 3, h: 1 },
        { type: 'stairs', x: 15, y: 3, w: 2, h: 4 },
        { type: 'sofa', x: 2, y: 7, w: 3, h: 1 },
        { type: 'plant', x: 2, y: 3 }, { type: 'plant', x: 15, y: 8 },
        { type: 'lampIn', x: 5, y: 3 }, { type: 'mat', x: 8, y: 9, w: 1, h: 1, solid: false }
      ],
      doors: [{ x: 8, y: 9, to: 'plaza', tx: 14, ty: 7, dir: 'down', id: 'salida' }],
      npcs: [{ id: 'beto', x: 9, y: 3, dir: 'down' }],
      interacts: [
        { id: 'registro', x: 7, y: 4, label: 'el libro de registro' },
        { id: 'llaves', x: 14, y: 1, label: 'el tablero de llaves' },
        { id: 'escalera', x: 15, y: 5, label: 'la escalera' }
      ]
    },
    radio: {
      name: 'Radio San Jacinto · cabina', dark: true, w: 16, h: 11,
      grid: grid(16, 11, 'r', [[0, 0, 16, 2, '#'], [4, 5, 8, 4, 'c']].concat(border(16, 11))),
      objects: [
        { type: 'console', x: 5, y: 2, w: 6, h: 2 },
        { type: 'mic', x: 7, y: 4, w: 1, h: 1 },
        { type: 'deskRadio', x: 11, y: 6, w: 3, h: 2 },
        { type: 'window', x: 2, y: 1, w: 2, h: 1 },
        { type: 'shelf', style: 'discos', x: 1, y: 4, w: 2, h: 1 },
        { type: 'chair', x: 7, y: 6 }, { type: 'plant', x: 14, y: 3 },
        { type: 'mat', x: 7, y: 9, w: 1, h: 1, solid: false }
      ],
      doors: [{ x: 7, y: 9, to: 'plaza', tx: 24, ty: 7, dir: 'down', id: 'salida' }],
      npcs: [],
      interacts: [
        { id: 'consola', x: 7, y: 3, label: 'la consola' },
        { id: 'microfono', x: 7, y: 4, label: 'el micrófono' },
        { id: 'escritorio', x: 12, y: 7, label: 'el escritorio' },
        { id: 'ventana', x: 2, y: 1, label: 'la ventana' }
      ]
    }
  };

  window.STORY = {
    title: 'San Jacinto Maldito',
    chapter: 'Capítulo 1 · La voz que falta',
    start: { map: 'plaza', x: 15, y: 15, dir: 'up' },
    maps: maps,
    npcs: {
      tomas: { name: 'Tomás', coat: '#2e6e5e', skin: '#c98a5a', hair: '#1d1712', pants: '#33415e', extra: 'libreta' },
      carmen: { name: 'Doña Carmen', coat: '#b33a5e', skin: '#d9a06b', hair: '#4a4a52', pants: '#5e2a4a', extra: 'rebozo' },
      beto: { name: 'Beto', coat: '#e8dcc0', skin: '#b97a4e', hair: '#241a16', pants: '#3a3a4a', extra: 'chaleco' }
    },
    player: { name: 'Valeria', coat: '#5e4a7a', skin: '#d9a06b', hair: '#241a16', pants: '#232842', extra: 'sombrero' },
    items: {
      moneda: { name: 'Moneda de $10', icon: '🪙', look: 'Diez pesos. En San Jacinto, eso todavía compra algo… y a veces compra silencios.' },
      linterna: { name: 'Linterna sin pilas', icon: '🔦', look: 'Mi linterna. Sin pilas, es solo un pisapapeles con pretensiones.' },
      pilas: { name: 'Pilas', icon: '🔋', look: 'Pilas nuevas. Doña Carmen jura que duran “hasta que se acabe la niebla”. Tócalas y luego toca la linterna para combinarlas.' },
      linternaOk: { name: 'Linterna funcionando', icon: '🔦', look: 'Ahora sí: luz. La niebla ya no manda.' },
      recibo: { name: 'Recibo', icon: '🧾', look: '“Recibí del alcalde: pago por discreción. — B.” Interesante.' },
      llave: { name: 'Llave de la radio', icon: '🗝️', look: 'La llave de la radio. Pesa más de lo que debería.' },
      casete: { name: 'Casete sin etiqueta', icon: '📼', look: 'Un casete sin etiqueta. Alguien no quería que lo encontraran… o quería que lo encontrara yo.' }
    },
    objectives: [
      'Habla con Tomás, el reportero.',
      'Busca una forma de entrar a la radio. Revisa la fuente y tu coche.',
      'Consigue pilas en la tiendita y combínalas con la linterna.',
      'La linterna funciona. Ahora la llave: pregunta en el hotel.',
      'Muéstrale el recibo a Beto en el hotel.',
      'Abre la puerta de la estación de radio con la llave.',
      'Está oscuro. Enciende tu linterna (botón A o desde la mochila).',
      'Busca en la cabina: algo quedó escondido.',
      'Lleva el casete con Tomás y escúchalo en su grabadora.',
      'Capítulo terminado.'
    ],
    hints: [
      ['Tomás camina junto a la fuente, en la plaza. Acércate y pulsa A.', 'Habla con Tomás con el botón A.'],
      ['En la fuente brilla algo. Y en tu coche, al suroeste, dejaste una linterna.', 'Pulsa A junto a la fuente para coger la moneda y junto al coche para la linterna.'],
      ['Doña Carmen vende pilas, pero no fía a desconocidos… ni a detectives.', 'Habla con Doña Carmen llevando la moneda; luego en la mochila toca las pilas y después la linterna.'],
      ['Beto, del hotel, guarda llaves de medio pueblo. Necesitas algo para presionarlo.', 'Pulsa A en el libro de registro, sobre el mostrador del hotel.'],
      ['Ese recibo prueba que el alcalde pagó por “silencio”.', 'Habla con Beto llevando el recibo.'],
      ['La radio está al noreste de la plaza, con su antena y el letrero 98.1.', 'Camina hasta la puerta de la radio; la llave se usa sola.'],
      ['Sin luz no vas a ver nada en la cabina.', 'Pulsa A en la oscuridad o usa la linterna desde la mochila.'],
      ['El locutor escondía lo importante donde nadie mira.', 'Pulsa A junto al escritorio de la cabina y coge el casete.'],
      ['Tomás sigue en la plaza, con su grabadora lista.', 'Habla con Tomás llevando el casete.'],
      ['Ya terminaste el capítulo. ¡Gracias por jugar!']
    ]
  };
})();
