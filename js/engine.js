/* San Jacinto Maldito — motor RPG 2D cenital horizontal, sin librerías.
   Un solo canvas, arte pixel-art original generado por código, cero red.
   Optimizado para Android gama baja/media/alta: capas estáticas por mapa,
   atlas de tiles pregenerado, solo se dibuja lo visible, calidad escalable. */
(function () {
  'use strict';
  var TILE = 32, VIEW_W = 480, VIEW_H = 270;
  var SAVE_KEY = 'san-jacinto-maldito-rpg-v1';
  var STORY = window.STORY;
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('game'), ctx = canvas.getContext('2d');
  var dialogEl = $('dialog'), dialogName = $('dialogName'), dialogText = $('dialogText');
  var objectiveEl = $('objectiveText'), menuEl = $('menu'), invEl = $('inventory');
  var screenEl = $('screen');
  var itemInfoEl = $('itemInfo'), mapToast = $('mapToast'), endingEl = $('ending');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fresh() {
    return {
      map: STORY.start.map, px: (STORY.start.x + .5) * TILE, py: (STORY.start.y + 1) * TILE - 2,
      dir: STORY.start.dir, inventory: [], flags: {}, hintLevel: 0,
      finished: false, quality: 'auto', sound: false
    };
  }
  var state = fresh();
  try {
    var saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (saved && saved.flags && STORY.maps[saved.map]) state = Object.assign(fresh(), saved);
  } catch (e) { /* guardado corrupto: empezar de nuevo */ }
  var selectedItem = null, menuOpen = false, lastSavedTile = '';

  /* ---------------- sonido WebAudio (sin archivos) ---------------- */
  var audio = null;
  function tone(freq, dur, type, gain, when) {
    if (!state.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var t = audio.currentTime + (when || 0), o = audio.createOscillator(), g = audio.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* sin audio: el juego sigue */ }
  }
  var sfx = {
    click: function () { tone(620, .07, 'triangle', .03); },
    step: function () { tone(140, .05, 'triangle', .012); },
    pick: function () { tone(523, .12, 'triangle', .05); tone(784, .16, 'triangle', .05, .09); },
    unlock: function () { tone(392, .12, 'square', .03); tone(587, .2, 'triangle', .05, .12); },
    bad: function () { tone(180, .18, 'sawtooth', .025); },
    door: function () { tone(330, .14, 'triangle', .035); tone(262, .18, 'triangle', .03, .1); },
    tape: function () { tone(90, .5, 'sawtooth', .02); tone(440, .3, 'sine', .04, .35); tone(349, .5, 'sine', .04, .7); }
  };

  /* ---------------- estado / objetivos ---------------- */
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {} }
  function has(item) { return state.inventory.indexOf(item) >= 0; }
  function give(item) { if (!has(item)) state.inventory.push(item); }
  function take(item) {
    state.inventory = state.inventory.filter(function (i) { return i !== item; });
    if (selectedItem === item) selectedItem = null;
  }
  function flag(n) { return !!state.flags[n]; }
  function setFlag(n) { state.flags[n] = true; updateObjective(); save(); }
  function stageOf() {
    if (state.finished) return 9;
    if (has('casete')) return 8;
    if (flag('radioLit')) return 7;
    if (flag('radioOpen')) return 6;
    if (has('llave')) return 5;
    if (has('recibo')) return 4;
    if (has('linternaOk')) return 3;
    if (has('pilas') || has('moneda') || has('linterna')) return 2;
    if (flag('talkedTomas')) return 1;
    return 0;
  }
  function updateObjective() {
    var t = STORY.objectives[stageOf()];
    objectiveEl.textContent = t;
    $('menuObjectiveText').textContent = t;
  }

  /* ---------------- diálogos estilo DS ---------------- */
  var dialogQueue = [], dialogDone = null, fullLine = '', shownChars = 0, typeAcc = 0;
  function say(lines, done) { dialogQueue = lines.slice(); dialogDone = done || null; nextLine(); }
  function nextLine() {
    if (!dialogQueue.length) {
      dialogEl.hidden = true;
      var d = dialogDone; dialogDone = null;
      if (d) d();
      return;
    }
    var line = dialogQueue.shift();
    dialogName.textContent = line[0]; fullLine = line[1];
    shownChars = reducedMotion ? fullLine.length : 0; typeAcc = 0;
    dialogText.textContent = fullLine.slice(0, shownChars);
    dialogEl.hidden = false;
  }
  function talking() { return !dialogEl.hidden; }
  function advanceDialog() {
    if (!talking()) return;
    sfx.click();
    if (shownChars < fullLine.length) { shownChars = fullLine.length; dialogText.textContent = fullLine; }
    else nextLine();
  }
  dialogEl.addEventListener('click', advanceDialog);

  /* ---------------- lógica de la historia (misma trama) ---------------- */
  function buyPilas() {
    if (has('pilas') || has('linternaOk')) return say([['Doña Carmen', 'Ya llevas pilas, mija. No gastes de más.']]);
    if (!has('moneda')) return say([['Doña Carmen', 'Las pilas cuestan diez pesos. Y no, hoy no fío. Ni a la detective.']]);
    take('moneda'); give('pilas'); sfx.pick(); updateObjective(); save();
    say([
      ['Valeria', 'Diez pesos, Doña Carmen. Por las pilas.'],
      ['Doña Carmen', 'Ay, mija… ¿vas a entrar a la radio? Desde que desapareció Elías, nadie entra ahí.'],
      ['Doña Carmen', 'Ten cuidado. En San Jacinto la niebla no es lo único que esconde cosas.'],
      ['Valeria', 'Gracias. Combinaré las pilas con mi linterna en la mochila.']
    ]);
  }
  function confrontBeto() {
    if (has('llave')) return say([['Beto', 'Ya te di la llave, detective. No me metas en más problemas.']]);
    give('llave'); sfx.unlock(); setFlag('gotKey'); updateObjective(); save();
    say([
      ['Valeria', '“Pago por discreción”, Beto. Firmado por ti. ¿El alcalde te pagó para callar?'],
      ['Beto', '¡Shh! Está bien, está bien… Yo solo guardé la llave de la radio, como me pidieron.'],
      ['Beto', 'Tómala. Pero si alguien pregunta, yo no te la di. Yo no sé nada. Yo ni existo.'],
      ['Valeria', 'Trato hecho, Beto-que-no-existe.']
    ]);
  }
  function lightRadio() {
    if (flag('radioLit')) return say([['Valeria', 'Ya hay luz. A buscar.']]);
    if (!has('linternaOk')) {
      sfx.bad();
      return say([['Valeria', has('linterna')
        ? 'Clic… clic. Sin pilas no hay luz. Necesito pilas de la tiendita.'
        : 'Oscuridad total. Necesito una linterna… la mía quedó en el coche, sin pilas.']]);
    }
    setFlag('radioLit'); sfx.pick(); updateObjective(); save();
    say([
      ['Valeria', '¡Luz! La cabina quedó tal como la dejó Elías: taza a medias, papeles revueltos…'],
      ['Valeria', 'Y algo brilla debajo del escritorio.']
    ]);
  }
  function playTape() {
    if (!flag('talkedTomas')) return say([['Valeria', 'Primero hablo con Tomás. Es su grabadora, al fin y al cabo.']]);
    sfx.tape();
    say([
      ['Tomás', '¿Un casete? Valeria, esa grabadora no suena desde… bueno, desde anoche.'],
      ['Grabación', '“…si están escuchando esto, es porque ya no pude salir al aire.”'],
      ['Elías (grabación)', '“El alcalde vendió el agua del pueblo. Tengo los papeles. Y si algo me pasa…”'],
      ['Elías (grabación)', '“Valeria… no confíes en el alcalde.”'],
      ['Tomás', '¿Cómo sabía tu nombre? ¡Ni siquiera habías llegado al pueblo!'],
      ['Valeria', 'Eso, Tomás… es exactamente lo que vamos a averiguar.']
    ], function () {
      state.finished = true; save(); updateObjective();
      endingEl.hidden = false;
    });
  }
  function takeLantern() {
    if (has('linterna') || has('linternaOk')) return say([['Valeria', 'Ya traigo la linterna.']]);
    give('linterna'); sfx.pick(); updateObjective(); save();
    say([['Valeria', 'Mi linterna. Clic… nada. Sin pilas, como temía. A la tiendita.']]);
  }
  function getReceipt() {
    if (has('recibo')) return say([['Valeria', 'Ya tengo el recibo. Ahora, a ver la cara de Beto.']]);
    if (has('llave')) return say([['Valeria', 'El registro ya me dio lo que necesitaba.']]);
    give('recibo'); sfx.pick(); updateObjective(); save();
    say([
      ['Valeria', 'Entre las páginas del registro… un recibo escondido.'],
      ['Valeria', '“Recibí del alcalde: pago por discreción. — B.” Vaya, Beto. Vaya.']
    ]);
  }
  function combine(a, b) {
    var pair = [a, b].sort().join('+');
    selectedItem = null;
    if (pair === 'linterna+pilas') {
      take('pilas'); take('linterna'); give('linternaOk'); sfx.pick();
      closeMenu(); updateObjective(); save();
      say([
        ['Valeria', 'Pilas dentro… ¡y tenemos luz!'],
        ['Valeria', 'Ahora solo falta entrar a la radio. Beto, en el hotel, guarda llaves de medio pueblo.']
      ]);
      return true;
    }
    sfx.bad();
    itemInfoEl.textContent = 'Eso no combina. Ni con mucha imaginación.';
    renderInventory();
    return false;
  }
  function useItem(id) {
    if (!id) { itemInfoEl.textContent = 'Primero toca un objeto de la mochila.'; return; }
    if (id === 'linternaOk' && state.map === 'radio') { closeMenu(); lightRadio(); return; }
    if (id === 'linterna' && state.map === 'radio') { closeMenu(); lightRadio(); return; }
    if (id === 'moneda' && state.map === 'tienda') { closeMenu(); buyPilas(); return; }
    if (id === 'recibo' && state.map === 'hotel') { closeMenu(); confrontBeto(); return; }
    if (id === 'casete' && state.map === 'plaza') { closeMenu(); playTape(); return; }
    if (id === 'llave') { itemInfoEl.textContent = 'Camina hasta la puerta de la radio, al noreste de la plaza: la llave se usa sola.'; return; }
    if (id === 'pilas') { itemInfoEl.textContent = has('linterna') ? 'Toca las pilas y luego la linterna para combinarlas.' : 'Necesitas tu linterna: está en tu coche, en la plaza.'; return; }
    itemInfoEl.textContent = STORY.items[id].look;
  }

  function interact(id) {
    if (talking() || menuOpen || !endingEl.hidden || fade.phase) return;
    sfx.click();
    switch (id) {
      case 'tomas':
        faceNpc('tomas');
        if (has('casete')) return playTape();
        if (!flag('talkedTomas')) {
          setFlag('talkedTomas'); updateObjective(); save();
          return say([
            ['Tomás', '¿Valeria Ríos? ¡La detective! Soy Tomás, del periódico… bueno, del único periódico.'],
            ['Tomás', 'Elías, el locutor, desapareció anoche en plena transmisión. La radio quedó cerrada con llave.'],
            ['Valeria', '¿Y quién tiene la llave?'],
            ['Tomás', 'Beto, el del hotel, guarda llaves de todo el pueblo. Pero no suelta nada sin un buen motivo.'],
            ['Valeria', 'Primero necesito luz: mi linterna está sin pilas, en el coche. Y la tiendita no fía…'],
            ['Tomás', 'En la fuente siempre hay monedas de los deseos. Nadie se va a enojar por una. Creo.']
          ]);
        }
        return say([['Tomás', 'La radio sigue cerrada, Valeria. Beto tiene la llave… y Doña Carmen, las pilas.']]);
      case 'grabadora':
        if (has('casete')) return playTape();
        return say([['Tomás', 'Sin casete no suena, Valeria. Créeme, ya lo intenté toda la noche.']]);
      case 'fuente':
        if (flag('gotCoin')) return say([['Valeria', 'La fuente, con un deseo menos. Ya tomé una moneda; no voy a vaciarla.']]);
        setFlag('gotCoin'); give('moneda'); sfx.pick(); updateObjective(); save();
        return say([['Valeria', 'Perdón, deseo ajeno. Diez pesos para una buena causa: pilas.']]);
      case 'coche': return takeLantern();
      case 'letrero':
        return say([['Valeria', '“San Jacinto. Población: 312 almas y un secreto.” Lo último lo agregué yo.']]);
      case 'carmen':
        faceNpc('carmen');
        if (has('moneda') && !has('pilas') && !has('linternaOk')) return buyPilas();
        if (has('pilas')) return say([['Doña Carmen', '¿Ya tienes las pilas, mija? Pues a la mochila: pilas con linterna y a alumbrar verdades.']]);
        if (has('linternaOk')) return say([['Doña Carmen', '¿Ya tienes luz, mija? Pues a alumbrar verdades.']]);
        return say([
          ['Doña Carmen', 'Buenas noches, detective. ¿Busca algo o solo viene por el chisme?'],
          ['Valeria', 'Pilas, Doña Carmen. Para mi linterna.'],
          ['Doña Carmen', 'Diez pesos. Y hoy no fío, que luego la niebla se lleva las cuentas.']
        ]);
      case 'pilasShelf': case 'mostrador': return buyPilas();
      case 'dulces':
        return say([['Valeria', 'Mazapanes, tamarindos, obleas… La infancia entera en un estante.'],
                    ['Doña Carmen', 'Eso se paga, mija. Como todo en esta vida, menos los consejos.']]);
      case 'beto':
        faceNpc('beto');
        if (has('recibo') && !has('llave')) return confrontBeto();
        if (has('llave')) return say([['Beto', 'Yo no te di nada, ¿eh? Yo ni existo.']]);
        return say([
          ['Valeria', 'Beto, necesito la llave de la radio.'],
          ['Beto', '¿Llave? ¿Qué llave? Yo no guardo llaves. Bueno, sí, pero no esa. Digo… ¡no sé nada!'],
          ['Valeria', 'Ajá. Y ese libro de registro de ahí, ¿tampoco sabes nada de él?']
        ]);
      case 'registro': return getReceipt();
      case 'llaves':
        return say([['Valeria', 'Llaves de cuartos, de la bodega, del sótano… pero la de la radio no está en el tablero. Beto la trae encima.'],
                    ['Beto', '¡Esas no se tocan! Son… decoración.']]);
      case 'escalera':
        return say([['Beto', '¡Arriba no, detective! Están… fumigando. Sí. Fumigando de noche.']]);
      case 'consola':
        if (!flag('radioLit')) return say([['Valeria', 'A ciegas no toco botones. Primero, luz.']]);
        return say([['Valeria', 'La consola quedó a media transmisión. El micrófono sigue abierto, en silencio.']]);
      case 'microfono':
        return say([['Valeria', '“Buenas noches, San Jacinto…” No. Esa frase era de Elías.']]);
      case 'ventana':
        return say([['Valeria', 'Desde aquí se ve todo el pueblo… y la ventana del alcalde, encendida. Alguien no duerme.']]);
      case 'escritorio':
        if (!flag('radioLit')) return say([['Valeria', 'No voy a meter la mano a ciegas. Linterna primero: pulsa A o úsala desde la mochila.']]);
        if (has('casete')) return say([['Valeria', 'Ya no queda nada bajo el escritorio. Solo polvo y una araña ofendida.']]);
        give('casete'); sfx.pick(); updateObjective(); save();
        return say([
          ['Valeria', 'Un casete escondido bajo el escritorio. Elías sabía que venían por él.'],
          ['Valeria', 'Tomás tiene grabadora. A la plaza, rápido.']
        ]);
      case 'radioDoor':
        if (flag('radioOpen')) return warp('radio', 7, 8, 'up');
        if (has('llave')) {
          setFlag('radioOpen'); sfx.unlock(); updateObjective(); save();
          return say([
            ['Valeria', 'La llave gira… y la puerta cede con un quejido.'],
            ['Valeria', 'Adentro huele a polvo, café frío y a algo que no quiero nombrar todavía.']
          ], function () { warp('radio', 7, 8, 'up'); });
        }
        sfx.bad();
        return say([['Valeria', 'Cerrada. Beto, en el hotel, tiene la llave… y un secreto que lo hace sudar.']]);
      default:
        return say([['Valeria', 'Nada fuera de lo común. Y en este pueblo, eso ya es sospechoso.']]);
    }
  }

  /* ---------------- mundo: colisiones y entidades ---------------- */
  function map() { return STORY.maps[state.map]; }
  function isSolidTile(mapId, tx, ty) {
    var m = STORY.maps[mapId];
    if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
    var ch = m.grid[ty].charAt(tx);
    if (ch === '#' || ch === 'x' || ch === '~') return true;
    for (var i = 0; i < m.objects.length; i++) {
      var o = m.objects[i];
      if (o.solid === false) continue;
      if (tx >= o.x && tx < o.x + (o.w || 1) && ty >= o.y && ty < o.y + (o.h || 1)) return true;
    }
    return false;
  }
  var npcs = {}; /* posición viva de NPCs del mapa actual */
  function resetNpcs() {
    npcs = {};
    map().npcs.forEach(function (n) {
      npcs[n.id] = {
        id: n.id, px: (n.x + .5) * TILE, py: (n.y + 1) * TILE - 2,
        dir: n.dir || 'down', patrol: n.patrol || null, pause: 0, stepT: 0, moving: false
      };
    });
  }
  function faceNpc(id) {
    var n = npcs[id]; if (!n) return;
    var dx = state.px - n.px, dy = state.py - n.py;
    n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }
  function collides(px, py) {
    var x0 = Math.floor((px - 9) / TILE), x1 = Math.floor((px + 9) / TILE);
    var y0 = Math.floor((py - 10) / TILE), y1 = Math.floor((py - 1) / TILE);
    for (var ty = y0; ty <= y1; ty++)
      for (var tx = x0; tx <= x1; tx++)
        if (isSolidTile(state.map, tx, ty)) return true;
    for (var id in npcs) {
      var n = npcs[id], dx = px - n.px, dy = py - n.py;
      if (dx * dx + dy * dy < 20 * 20) return true;
    }
    return false;
  }
  var fade = { phase: 0, t: 0, pending: null }; /* 1 = oscureciendo, 2 = aclarando */
  var doorCooldown = '';
  function warp(mapId, tx, ty, dir) {
    if (fade.phase) return;
    fade.phase = 1; fade.t = 0;
    fade.pending = { map: mapId, tx: tx, ty: ty, dir: dir || 'down' };
    sfx.door();
  }
  function applyWarp(p) {
    state.map = p.map;
    state.px = (p.tx + .5) * TILE; state.py = (p.ty + 1) * TILE - 2; state.dir = p.dir;
    doorCooldown = p.tx + ',' + p.ty;
    resetNpcs(); save(); showMapToast();
  }
  var toastTimer = 0;
  function showMapToast() {
    /* Sin nombres flotantes sobre el mapa: los lugares se identifican por
       los letreros pintados en cada fachada/toldo. */
    mapToast.hidden = true; toastTimer = 0;
  }

  /* ---------------- arte pixel-art generado por código ---------------- */
  function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function R(c, x, y, w, h, color) { c.fillStyle = color; c.fillRect(x | 0, y | 0, w, h); }
  function seeded(n) { var s = n * 2654435761 % 4294967296; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

  var TILE_COLORS = {
    '.': ['#4a4460', '#554e6e', '#3e3852'], ',': ['#1e4632', '#26543c', '#173a29'],
    ':': ['#6e5a44', '#7d6850', '#5e4c38'], '#': ['#4a3560', '#553e6e', '#3e2c52'],
    'f': ['#6e4a30', '#7d5638', '#5e3e28'], 't': ['#cfc4a8', '#bfb294', '#ded2b8'],
    'c': ['#7a2e44', '#8a3650', '#6a283c'], 'r': ['#3a3f5e', '#454b6e', '#30354e'],
    '~': ['#2a5e8a', '#35709e', '#224e72'], 'x': ['#1e4632', '#26543c', '#173a29']
  };
  var atlas = {};
  (function buildAtlas() {
    Object.keys(TILE_COLORS).forEach(function (ch) {
      atlas[ch] = [];
      for (var v = 0; v < 3; v++) {
        var c = mkCanvas(TILE, TILE), g = c.getContext('2d'), rnd = seeded(ch.charCodeAt(0) * 10 + v);
        var cols = TILE_COLORS[ch];
        R(g, 0, 0, TILE, TILE, cols[0]);
        var i, x, y;
        if (ch === '.' || ch === ':') { /* adoquín / camino de piedra */
          for (y = 0; y < 4; y++) for (x = 0; x < 4; x++) {
            var off = (y % 2) * 4;
            R(g, ((x * 8 + off) % 32), y * 8, 7, 7, cols[1 + ((x + y + v) % 2)]);
          }
          for (i = 0; i < 8; i++) R(g, rnd() * 30, rnd() * 30, 2, 1, cols[2]);
        } else if (ch === ',' || ch === 'x') { /* pasto nocturno */
          for (i = 0; i < 46; i++) R(g, rnd() * 31, rnd() * 30, 1, 3, cols[1 + (i % 2)]);
          if (v === 2) { R(g, 6, 8, 2, 2, '#e8e0f0'); R(g, 22, 20, 2, 2, '#f0d0e0'); }
        } else if (ch === 'f' || ch === 'r') { /* tablones */
          for (y = 0; y < 4; y++) { R(g, 0, y * 8, 32, 7, cols[y % 2]); R(g, 0, y * 8 + 7, 32, 1, cols[2]); }
          for (i = 0; i < 6; i++) R(g, rnd() * 28, rnd() * 30, 4, 1, cols[2]);
        } else if (ch === 't') { /* mosaico tiendita */
          R(g, 0, 0, 16, 16, cols[0]); R(g, 16, 16, 16, 16, cols[0]);
          R(g, 16, 0, 16, 16, cols[1]); R(g, 0, 16, 16, 16, cols[1]);
          R(g, 7, 7, 2, 2, '#8a7a5e'); R(g, 23, 23, 2, 2, '#8a7a5e');
        } else if (ch === 'c') { /* alfombra */
          R(g, 2, 2, 28, 28, cols[1]); R(g, 6, 6, 20, 20, cols[0]);
          R(g, 14, 14, 4, 4, '#d9a441');
        } else if (ch === '#') { /* muro interior con papel tapiz */
          R(g, 0, 24, 32, 8, cols[2]);
          for (i = 0; i < 5; i++) R(g, 3 + i * 6, 4 + (i % 2) * 8, 2, 2, '#ffd97755');
        } else if (ch === '~') {
          for (i = 0; i < 10; i++) R(g, rnd() * 26, rnd() * 30, 5, 1, cols[1]);
        }
        atlas[ch].push(c);
      }
    });
  })();

  function signText(g, text, cx, y, size, color) {
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#00000088'; g.fillText(text, cx + 1, y + 1);
    g.fillStyle = color; g.fillText(text, cx, y);
  }
  function drawBuilding(g, o) {
    var x = o.x * TILE, y = o.y * TILE, w = o.w * TILE, h = o.h * TILE;
    var pal = {
      tienda: { wall: '#2e7d6e', trim: '#f0dfba', roof: '#8a3a44', sign: '#173d35', txt: '#ffe9a8' },
      hotel: { wall: '#c98a3a', trim: '#5e2a4a', roof: '#4a2c52', sign: '#101737', txt: '#ff9db0' },
      radio: { wall: '#4a4a8a', trim: '#d9d4f0', roof: '#2c2c52', sign: '#141433', txt: '#9fe8ff' }
    }[o.style];
    R(g, x + 4, y + h - 6, w - 8, 6, '#00000055');               /* sombra */
    R(g, x + w - 14, y + 30, 14, h - 30, '#00000030');           /* pared lateral en sombra */
    R(g, x, y + 26, w, h - 26, pal.wall);                        /* fachada */
    R(g, x, y + 26, 10, h - 26, '#ffffff18');                    /* luz lateral */
    R(g, x, y + h - 12, w, 12, '#00000028');                     /* zócalo */
    R(g, x, y + 26, w, 5, pal.trim);
    for (var i = 0; i < w; i += 16) R(g, x + i, y + 40, 2, h - 46, '#00000022');
    /* techo de tejas */
    R(g, x - 6, y + 14, w + 12, 14, pal.roof);
    R(g, x + 8, y + 2, w - 16, 14, pal.roof);
    for (i = 0; i < w + 12; i += 10) R(g, x - 6 + i, y + 14, 2, 14, '#00000033');
    for (i = 0; i < w - 16; i += 12) R(g, x + 8 + i, y + 2, 2, 12, '#0000002a');
    R(g, x - 6, y + 25, w + 12, 3, '#00000044');                 /* alero con sombra */
    R(g, x + 8, y + 2, w - 16, 3, '#ffffff33');
    R(g, x + w - 52, y - 12, 16, 16, '#6e4a3a');                 /* chimenea */
    R(g, x + w - 55, y - 15, 22, 5, '#4a3226');
    /* letrero */
    R(g, x + 10, y + 36, w - 20, 26, pal.sign);
    R(g, x + 10, y + 36, w - 20, 2, pal.trim); R(g, x + 10, y + 60, w - 20, 2, pal.trim);
    signText(g, o.label, x + w / 2, y + 50, o.label.length > 18 ? 13 : 16, pal.txt);
    for (i = 0; i < 7; i++) R(g, x + 22 + i * (w - 48) / 6, y + 39, 4, 4, i % 2 ? '#ffd977' : '#ff9db0'); /* focos del letrero */
    /* ventanas con luz */
    var wins = o.style === 'hotel' ? [0.14, 0.72] : [0.12, 0.74];
    wins.forEach(function (f, idx) {
      var wx = x + w * f, wy = y + h - 58;
      R(g, wx - 3, wy - 3, 34, 40, pal.trim);
      R(g, wx, wy, 28, 34, idx === 1 && o.style === 'hotel' ? '#232c52' : '#ffd977');
      R(g, wx + 13, wy, 2, 34, '#5e4632'); R(g, wx, wy + 16, 28, 2, '#5e4632');
      if (idx === 0) { R(g, wx + 4, wy + 20, 8, 12, '#00000033'); }
    });
    /* puerta */
    var dx = o.doorX * TILE + 3;
    R(g, dx - 3, y + h - 52, 32, 52, pal.trim);
    R(g, dx, y + h - 49, 26, 49, o.style === 'radio' && !flag('radioOpen') ? '#2a1d3e' : '#3a2a1e');
    R(g, dx + 4, y + h - 44, 18, 18, '#ffd97788');
    R(g, dx + 20, y + h - 24, 4, 4, '#ffd977');
    R(g, dx - 8, y + h - 4, 42, 5, '#8a8fa8');                  /* escalón de la puerta */
    R(g, dx - 12, y + h - 16, 12, 12, '#b3552e'); R(g, dx - 10, y + h - 22, 9, 8, '#2e7d4a');
    R(g, dx + 28, y + h - 16, 12, 12, '#b3552e'); R(g, dx + 30, y + h - 22, 9, 8, '#3a9a5c');
    if (o.style === 'tienda') { /* toldo a rayas */
      for (i = 0; i < 8; i++) R(g, x + 14 + i * 22, y + 66, 22, 12, i % 2 ? '#f0dfba' : '#b33a48');
      for (i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f0dfba' : '#b33a48';
        g.beginPath(); g.arc(x + 25 + i * 22, y + 78, 11, 0, Math.PI); g.fill(); }
      R(g, x + 14, y + 78, 176, 3, '#00000033');
      /* cajas y macetas */
      R(g, x + 16, y + h - 22, 20, 20, '#8a6238'); R(g, x + 16, y + h - 22, 20, 4, '#a87c4a');
      R(g, x + w - 38, y + h - 18, 16, 16, '#b3552e'); R(g, x + w - 36, y + h - 26, 12, 10, '#2e7d4a');
    }
    if (o.style === 'radio') { /* antena (la luz parpadeante va en dinámico) */
      R(g, x + w - 34, y - 34, 3, 40, '#9aa4c8');
      R(g, x + w - 44, y - 26, 23, 2, '#9aa4c8'); R(g, x + w - 40, y - 16, 15, 2, '#9aa4c8');
      R(g, x + 12, y + h - 30, 54, 16, '#141433'); signText(g, 'AL AIRE', x + 39, y + h - 21, 11, '#ff5e6e');
    }
    if (o.style === 'hotel') {
      R(g, x + w / 2 - 30, y + h - 66, 60, 8, pal.trim); /* marquesina */
    }
  }
  function drawObject(g, o, mapId) {
    var x = o.x * TILE, y = o.y * TILE, w = (o.w || 1) * TILE, h = (o.h || 1) * TILE, i;
    switch (o.type) {
      case 'building': drawBuilding(g, o); break;
      case 'fountain':
        R(g, x + 6, y + h - 14, w - 12, 10, '#00000044');
        g.fillStyle = '#7a7f96'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2 + 8, w / 2 - 4, h / 2 - 6, 0, 0, 7); g.fill();
        g.fillStyle = '#2a6e9e'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2 + 4, w / 2 - 14, h / 2 - 16, 0, 0, 7); g.fill();
        g.fillStyle = '#9ad4f0'; g.beginPath(); g.ellipse(x + w / 2 - 12, y + h / 2 - 2, 26, 9, 0, 0, 7); g.fill();
        R(g, x + w / 2 - 7, y + 8, 14, 34, '#8a8fa8'); R(g, x + w / 2 - 13, y + 2, 26, 10, '#9aa0b8');
        R(g, x + w / 2 - 2, y - 8, 4, 12, '#cfeeff');
        if (!flag('gotCoin')) { R(g, x + w / 2 + 18, y + h - 26, 7, 7, '#ffd977'); R(g, x + w / 2 + 20, y + h - 24, 3, 3, '#fff3c0'); }
        break;
      case 'car':
        R(g, x + 4, y + h - 12, w - 4, 10, '#00000055');
        R(g, x + 2, y + 12, w - 4, h - 22, '#7a2e52'); R(g, x + 2, y + 12, w - 4, 8, '#9a3e68');
        R(g, x + 22, y + 18, w - 52, h - 34, '#2a3552'); R(g, x + 26, y + 21, 18, h - 40, '#7ab8d9');
        R(g, x + w - 44, y + 21, 14, h - 40, '#5e96b8');
        R(g, x + 8, y + h - 16, 16, 12, '#14141e'); R(g, x + w - 26, y + h - 16, 16, 12, '#14141e');
        R(g, x + 12, y + h - 12, 8, 6, '#8a8fa8'); R(g, x + w - 22, y + h - 12, 8, 6, '#8a8fa8');
        R(g, x + w - 10, y + 20, 7, 9, '#ffe9a8'); R(g, x + 3, y + 20, 6, 9, '#ff8fa3');
        break;
      case 'lamp': {
        var glow = g.createRadialGradient(x + 16, y + 6, 2, x + 16, y + 6, 58);
        glow.addColorStop(0, 'rgba(255,233,168,.5)'); glow.addColorStop(1, 'rgba(255,233,168,0)');
        g.fillStyle = glow; g.fillRect(x - 44, y - 52, 120, 120);
        R(g, x + 14, y + 8, 4, 26, '#141a30'); R(g, x + 9, y + 30, 14, 4, '#141a30');
        R(g, x + 10, y - 4, 12, 14, '#ffe9a8'); R(g, x + 8, y - 8, 16, 5, '#141a30');
        break;
      }
      case 'tree': {
        g.fillStyle = 'rgba(5,8,24,.35)';
        g.beginPath(); g.ellipse(x + 17, y + 33, 17, 5, 0, 0, 7); g.fill();
        R(g, x + 13, y + 20, 7, 14, '#4a3220'); R(g, x + 13, y + 20, 3, 14, '#6e4a30');
        var canopy = [[16,13,18,'#122e20'],[16,12,16,'#173a29'],[10,8,11,'#1e5238'],[23,8,10,'#1e5238'],[16,5,10,'#2a6e4a'],[11,4,6,'#3a8a5c']];
        canopy.forEach(function (c) {
          g.fillStyle = c[3]; g.beginPath(); g.arc(x + c[0], y + c[1], c[2], 0, 7); g.fill();
        });
        R(g, x + 7, y + 5, 3, 3, '#e86a8a'); R(g, x + 23, y + 13, 3, 3, '#e86a8a');
        R(g, x + 15, y + 1, 3, 3, '#f0d0e0'); R(g, x + 19, y + 7, 2, 2, '#ffd977');
        break;
      }
      case 'fence':
        R(g, x, y + 12, w, 4, '#8a6238'); R(g, x, y + 22, w, 4, '#7a5638');
        for (i = 0; i < w; i += 14) { R(g, x + i + 2, y + 6, 6, 26, '#a87c4a'); R(g, x + i + 2, y + 6, 6, 4, '#c89a62'); }
        break;
      case 'pole':
        R(g, x + 14, y - 26, 5, 58, '#3a2c22');
        R(g, x + 2, y - 22, 29, 4, '#3a2c22');
        R(g, x + 6, y - 26, 4, 5, '#9ad4f0'); R(g, x + 23, y - 26, 4, 5, '#9ad4f0');
        break;
      case 'bench':
        R(g, x + 2, y + 8, w - 4, 6, '#8a6238'); R(g, x + 2, y + 17, w - 4, 6, '#a87c4a');
        R(g, x + 6, y + 23, 5, 8, '#3a3a4a'); R(g, x + w - 11, y + 23, 5, 8, '#3a3a4a');
        break;
      case 'flowers':
        for (i = 0; i < 14; i++) {
          var fx = x + 4 + ((i * 37) % (w - 10)), fy = y + 6 + ((i * 23) % (h - 12));
          R(g, fx, fy, 4, 4, ['#e86a8a', '#ffd977', '#c89ae8', '#ff9d5c'][i % 4]);
          R(g, fx + 1, fy + 4, 2, 4, '#2e7d4a');
        }
        break;
      case 'sign':
        R(g, x + 13, y + 14, 6, 18, '#4a3220');
        R(g, x - 34, y - 6, 100, 24, '#5e4632'); R(g, x - 34, y - 6, 100, 3, '#8a6238');
        signText(g, o.label, x + 16, y + 7, 13, '#ffe9a8');
        break;
      case 'shelf': {
        R(g, x, y, w, h, '#5e4632'); R(g, x, y, w, 5, '#8a6238'); R(g, x, y + h - 5, w, 5, '#3e2c1e');
        var cols = { dulces: ['#e86a8a', '#ffd977', '#7ad9c8', '#ff9d5c'], latas: ['#c84a4a', '#4a8ac8', '#5ea85e', '#d9a441'],
                     pilas: ['#2e2e3e', '#d9a441', '#2e2e3e', '#d9a441'], pan: ['#e0aa62', '#c98a4a', '#e8bc7a', '#b87a3e'],
                     discos: ['#2a2a3a', '#4a4a6e', '#2a2a3a', '#6e4a7a'] }[o.style] || ['#c8c8d8'];
        for (i = 0; i < w / 13; i++) {
          R(g, x + 4 + i * 13, y + 8, 9, h - 15, cols[i % cols.length]);
          R(g, x + 6 + i * 13, y + 11, 5, 4, '#ffffff66');
        }
        if (o.style === 'pilas') { R(g, x + w/2 - 16, y + h - 4, 32, 4, '#ffd977'); } /* etiqueta integrada al estante, sin texto flotante */
        break;
      }
      case 'counter': case 'desk': case 'deskRadio':
        R(g, x, y + 6, w, h - 6, o.type === 'counter' ? '#7a4a30' : '#5e3a52');
        R(g, x - 2, y, w + 4, 10, o.type === 'counter' ? '#a87c4a' : '#8a5e7a');
        for (i = 0; i < w; i += 26) R(g, x + i + 6, y + 16, 14, h - 22, '#00000026');
        if (o.type === 'deskRadio') {
          R(g, x + 10, y + 2, 26, 6, '#f0ead8'); R(g, x + 44, y + 3, 20, 5, '#e0d8c0');
          R(g, x + w - 30, y + 1, 12, 8, '#ffd977');
          if (flag('radioLit') && !has('casete')) { R(g, x + 30, y + h - 8, 16, 6, '#2a2a3a'); R(g, x + 34, y + h - 6, 3, 3, '#c8c8d8'); R(g, x + 41, y + h - 6, 3, 3, '#c8c8d8'); }
        }
        break;
      case 'register':
        R(g, x + 2, y - 8, 26, 20, '#3a3f52'); R(g, x + 6, y - 14, 18, 8, '#ffd977');
        for (i = 0; i < 6; i++) R(g, x + 6 + (i % 3) * 7, y + 1 + ((i / 3) | 0) * 6, 5, 4, '#c8c8d8');
        break;
      case 'book':
        R(g, x + 2, y + 2, 28, 20, '#7a2e44'); R(g, x + 5, y + 5, 22, 14, '#f0ead8');
        R(g, x + 8, y + 8, 16, 2, '#8a8a9a'); R(g, x + 8, y + 13, 12, 2, '#8a8a9a');
        if (!has('recibo') && !has('llave')) R(g, x + 20, y - 4, 9, 12, '#fff8e8');
        break;
      case 'keyboard':
        R(g, x, y, w, h, '#4a3220');
        for (var ky = 0; ky < 2; ky++) for (i = 0; i < 6; i++) {
          R(g, x + 8 + i * 14, y + 6 + ky * 13, 3, 5, '#d9a441');
          if ((i + ky) % 3) R(g, x + 6 + i * 14, y + 11 + ky * 13, 7, 9, '#8a8fa8');
        }
        break;
      case 'stairs':
        for (i = 0; i < 6; i++) R(g, x + i * 4, y + h - 12 - i * 18, w - i * 4, 12, i % 2 ? '#7a5638' : '#8a6238');
        R(g, x, y, 5, h, '#4a3220');
        break;
      case 'sofa':
        R(g, x, y + 4, w, h - 4, '#5e2a4a'); R(g, x + 4, y, w - 8, 12, '#7a365e');
        R(g, x + 8, y + 14, 26, 12, '#8a4470'); R(g, x + w - 34, y + 14, 26, 12, '#8a4470');
        break;
      case 'plant':
        R(g, x + 8, y + 18, 16, 13, '#b3552e');
        g.fillStyle = '#2e7d4a'; g.beginPath(); g.arc(x + 16, y + 12, 12, 0, 7); g.fill();
        g.fillStyle = '#3a9a5c'; g.beginPath(); g.arc(x + 10, y + 8, 7, 0, 7); g.arc(x + 22, y + 7, 7, 0, 7); g.fill();
        break;
      case 'crate':
        R(g, x + 2, y + 6, 28, 24, '#8a6238'); R(g, x + 2, y + 6, 28, 5, '#a87c4a');
        R(g, x + 6, y + 12, 20, 3, '#5e4632'); R(g, x + 6, y + 22, 20, 3, '#5e4632');
        break;
      case 'lampIn':
        R(g, x + 14, y + 12, 4, 20, '#3a3a4a');
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(x + 6, y + 14); g.lineTo(x + 26, y + 14); g.lineTo(x + 21, y); g.lineTo(x + 11, y); g.fill();
        break;
      case 'console':
        R(g, x, y + 18, w, h - 18, '#2c2c44'); R(g, x, y + 18, w, 8, '#454b6e');
        R(g, x + 12, y + 2, 52, 22, '#141433'); R(g, x + 16, y + 6, 44, 14, flag('radioLit') ? '#3ec8a8' : '#1e3a3a');
        for (i = 0; i < 8; i++) {
          R(g, x + 78 + i * 13, y + 4, 9, 18, '#3a3f52');
          R(g, x + 80 + i * 13, y + 6 + ((i * 7) % 12), 5, 4, ['#ff5e6e', '#ffd977', '#7ad9c8'][i % 3]);
        }
        for (i = 0; i < 10; i++) R(g, x + 12 + i * 17, y + 36, 11, 11, ['#c84a4a', '#d9a441', '#4a8ac8', '#5ea85e'][i % 4]);
        for (i = 0; i < 6; i++) R(g, x + 16 + i * 28, y + 54, 18, 4, '#8a8fa8');
        break;
      case 'mic':
        R(g, x + 14, y + 10, 4, 22, '#3a3a4a'); R(g, x + 6, y + 28, 20, 4, '#3a3a4a');
        g.fillStyle = '#2a2a3a'; g.beginPath(); g.arc(x + 16, y + 8, 10, 0, 7); g.fill();
        R(g, x + 9, y + 3, 14, 2, '#8a8fa8'); R(g, x + 9, y + 8, 14, 2, '#8a8fa8');
        R(g, x + 22, y + 2, 4, 4, flag('radioLit') ? '#ff5e6e' : '#5e2a33');
        break;
      case 'window':
        R(g, x, y, w, h, '#2c2444'); R(g, x + 5, y + 4, w - 10, h - 8, '#16204e');
        R(g, x + w - 26, y + 7, 13, 13, '#f7ead0'); R(g, x + w - 31, y + 5, 11, 11, '#16204e');
        for (i = 0; i < 7; i++) R(g, x + 8 + ((i * 19) % (w - 20)), y + 6 + ((i * 11) % 16), 2, 2, '#ffffff');
        R(g, x + w / 2 - 1, y + 4, 3, h - 8, '#2c2444');
        break;
      case 'chair':
        R(g, x + 6, y + 10, 20, 16, '#5e2a4a'); R(g, x + 6, y, 20, 12, '#7a365e');
        R(g, x + 8, y + 26, 4, 6, '#3a3a4a'); R(g, x + 20, y + 26, 4, 6, '#3a3a4a');
        break;
      case 'mat':
        R(g, x + 3, y + 8, 26, 18, '#7a2e44'); R(g, x + 7, y + 12, 18, 10, '#a83a5c');
        break;
    }
  }
  var staticLayers = {};
  function staticLayer(mapId) {
    if (staticLayers[mapId]) return staticLayers[mapId];
    var m = STORY.maps[mapId];
    var c = mkCanvas(m.w * TILE, m.h * TILE), g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (var ty = 0; ty < m.h; ty++)
      for (var tx = 0; tx < m.w; tx++) {
        var ch = m.grid[ty].charAt(tx);
        var tile = atlas[ch] ? atlas[ch][(tx * 7 + ty * 13) % 3] : atlas['.'][0];
        g.drawImage(tile, tx * TILE, ty * TILE);
      }
    if (m.outdoor) { /* papel picado entre farolas + cielo nocturno arriba */
      var sky = g.createLinearGradient(0, 0, 0, 3 * TILE);
      sky.addColorStop(0, '#0a1030'); sky.addColorStop(1, 'rgba(10,16,48,0)');
      g.fillStyle = sky; g.fillRect(0, 0, m.w * TILE, 3 * TILE);
      var rnd = seeded(99);
      for (var i = 0; i < 90; i++) R(g, rnd() * m.w * TILE, rnd() * 70, 2, 2, '#ffffff' + (i % 3 ? 'aa' : '55'));
      R(g, m.w * TILE - 92, 14, 30, 30, '#f7ead0'); R(g, m.w * TILE - 104, 8, 26, 26, '#0d1436');
      var cols = ['#e86a8a', '#ffd977', '#7ad9c8', '#c89ae8', '#ff9d5c'];
      [[8, 7, 21, 7], [8, 15, 21, 15]].forEach(function (s) {
        var x0 = (s[0] + .5) * TILE, x1 = (s[2] + .5) * TILE, yy = s[1] * TILE - 6;
        g.strokeStyle = '#00000066'; g.beginPath(); g.moveTo(x0, yy);
        g.quadraticCurveTo((x0 + x1) / 2, yy + 26, x1, yy); g.stroke();
        for (var k = 1; k < 14; k++) {
          var t = k / 14, bx = x0 + (x1 - x0) * t, by = yy + 26 * 2 * t * (1 - t);
          R(g, bx - 6, by, 12, 15, cols[k % cols.length]);
          R(g, bx - 3, by + 4, 6, 5, '#00000033');
        }
      });
    } else { /* paredes interiores: zócalo y cuadros */
      R(g, 0, 2 * TILE - 8, m.w * TILE, 8, '#2c2444');
      for (var q = 0; q < m.w; q += 4) {
        R(g, q * TILE + 22, 12, 34, 26, '#5e4632');
        R(g, q * TILE + 26, 16, 26, 18, ['#7ab8d9', '#e8a8b8', '#a8d9a8'][(q / 4) % 3]);
        R(g, q * TILE + 30, 26, 18, 8, '#2e5238');
      }
    }
    /* bordes y transiciones entre suelos, estilo tiles DS */
    var hard = { '.': 1, ':': 1, 't': 1, 'f': 1, 'r': 1 };
    for (var ey = 0; ey < m.h; ey++) for (var ex = 0; ex < m.w; ex++) {
      var here = m.grid[ey].charAt(ex);
      if (!hard[here]) continue;
      var dirs = [[0,-1],[0,1],[-1,0],[1,0]];
      for (var di = 0; di < 4; di++) {
        var nx = ex + dirs[di][0], ny = ey + dirs[di][1];
        var there = (m.grid[ny] || '').charAt(nx);
        if (there && !hard[there] && there !== '#') {
          var bx = ex * TILE, by = ey * TILE;
          g.fillStyle = 'rgba(10,14,34,.45)';
          if (di === 0) g.fillRect(bx, by, TILE, 4);
          if (di === 1) g.fillRect(bx, by + TILE - 4, TILE, 4);
          if (di === 2) g.fillRect(bx, by, 4, TILE);
          if (di === 3) g.fillRect(bx + TILE - 4, by, 4, TILE);
          g.fillStyle = 'rgba(255,240,200,.20)';
          if (di === 0) g.fillRect(bx, by + 4, TILE, 2);
          if (di === 2) g.fillRect(bx + 4, by, 2, TILE);
        }
      }
    }
    m.objects.slice().sort(function (a, b) { return (a.y + (a.h || 1)) - (b.y + (b.h || 1)); })
      .forEach(function (o) {
        if (o.type !== 'building' && o.type !== 'lamp' && o.solid !== false) {
          g.fillStyle = 'rgba(5,8,24,.30)';
          g.beginPath();
          g.ellipse((o.x + (o.w || 1) / 2) * TILE, (o.y + (o.h || 1)) * TILE - 3,
                    (o.w || 1) * TILE / 2, 7, 0, 0, 7);
          g.fill();
        }
        drawObject(g, o, mapId);
      });
    staticLayers[mapId] = c;
    return c;
  }
  function invalidateStatic(mapId) { delete staticLayers[mapId]; }

  /* Personajes pixel-art originales, 4 direcciones con pasos. */
  function drawCharacter(g, style, dir, frame, cx, feetY, bob) {
    var u = 2, x = Math.round(cx - 8 * u), y = Math.round(feetY - 24 * u + (bob || 0));
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.beginPath(); g.ellipse(cx, feetY - 1, 13, 4, 0, 0, 7); g.fill();
    function P(px, py, pw, ph, color) { R(g, x + px * u, y + py * u, pw * u, ph * u, color); }
    var step = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    /* contorno oscuro suave estilo DS (silueta detrás) */
    P(3, 2, 11, 9, '#14101e'); P(3, 10, 11, 11, '#14101e');
    P(4 + step, 19, 4, 5, '#14101e'); P(9 - step, 19, 4, 5, '#14101e');
    /* piernas y zapatos */
    P(5 + step, 19, 3, 4, style.pants); P(9 - step, 19, 3, 4, style.pants);
    P(4 + step, 23, 4, 1, '#241a16'); P(9 - step, 23, 4, 1, '#241a16');
    /* cuerpo pequeño / gabardina con sombreado */
    P(4, 11, 9, 9, style.coat); P(4, 11, 3, 9, '#ffffff22'); P(10, 11, 3, 9, '#0000002e');
    P(4, 11, 9, 2, '#00000033');
    P(3, 12, 2, 6, style.coat); P(12, 12, 2, 6, style.coat);       /* brazos */
    P(3, 18, 2, 2, style.skin); P(12, 18, 2, 2, style.skin);      /* manos */
    if (dir === 'down') { P(7, 11, 3, 5, '#f1e3c8'); P(8, 12, 1, 4, '#8a2e44'); }
    if (style.extra === 'chaleco') { P(5, 10, 3, 8, '#5e2a4a'); P(10, 10, 2, 8, '#5e2a4a'); if (dir === 'down') P(7, 11, 3, 2, '#b33a48'); }
    if (style.extra === 'libreta' && dir !== 'up') { P(12, 15, 4, 5, '#f0ead8'); P(13, 16, 2, 1, '#8a8a9a'); P(13, 18, 2, 1, '#8a8a9a'); }
    if (style.extra === 'rebozo') { P(3, 9, 11, 4, '#e86a8a'); P(4, 13, 2, 6, '#e86a8a'); P(5, 10, 7, 1, '#ffd977'); }
    /* cabeza grande chibi */
    P(4, 2, 9, 9, style.skin); P(4, 2, 3, 9, '#ffffff26'); P(11, 2, 2, 9, '#0000001f');
    if (dir === 'up') { P(4, 1, 9, 9, style.hair); P(5, 2, 3, 6, '#ffffff22'); }
    else {
      P(4, 1, 9, 4, style.hair); P(5, 1, 4, 2, '#ffffff2e');
      P(4, 4, 2, 5, style.hair); P(11, 4, 2, 5, style.hair);
      if (dir === 'down') {
        P(6, 6, 2, 3, '#1c1c28'); P(10, 6, 2, 3, '#1c1c28');
        P(6, 6, 1, 1, '#ffffff'); P(10, 6, 1, 1, '#ffffff');
        P(8, 10, 2, 1, '#8a4a3a'); P(5, 9, 2, 2, '#e8a8a866'); P(11, 9, 2, 2, '#e8a8a866');
      } else if (dir === 'left') { P(5, 6, 2, 3, '#1c1c28'); P(5, 6, 1, 1, '#ffffff'); P(3, 8, 2, 2, style.skin); }
      else { P(10, 6, 2, 3, '#1c1c28'); P(11, 6, 1, 1, '#ffffff'); P(12, 8, 2, 2, style.skin); }
    }
    if (style.extra === 'sombrero') {
      P(2, 3, 13, 2, '#3a2a4e'); P(5, 0, 8, 3, '#4a3664'); P(5, 2, 8, 1, '#ffd977'); P(6, 0, 3, 1, '#ffffff33');
      if (dir === 'up' || dir === 'down') P(4, 5, 2, 6, style.hair);
    }
    if (style.extra === 'rebozo') { P(3, 0, 11, 4, '#e86a8a'); P(3, 4, 2, 7, '#d9557a'); P(12, 4, 2, 7, '#d9557a'); P(5, 1, 4, 1, '#ffd977'); }
  }

  /* ---------------- calidad / rendimiento ---------------- */
  var qualityLevel = 'med', fpsDowngrade = 0;
  function autoQuality() {
    var cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    if (cores <= 2 || mem <= 2) return 'low';
    if (cores >= 8 && mem >= 6) return 'high';
    return 'med';
  }
  function applyQuality() {
    qualityLevel = state.quality === 'auto' ? autoQuality() : state.quality;
    if (state.quality === 'auto' && fpsDowngrade) {
      qualityLevel = qualityLevel === 'high' ? 'med' : 'low';
    }
    var factor = qualityLevel === 'low' ? 1 : qualityLevel === 'med' ? 1.5 : 2;
    factor = Math.min(factor, window.devicePixelRatio || 1, 2);
    if (qualityLevel === 'low') factor = 1;
    canvas.width = VIEW_W * factor; canvas.height = VIEW_H * factor;
    ctx.setTransform(factor, 0, 0, factor, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  /* partículas preasignadas: sin crear objetos por frame */
  var rain = [], fog = [], i;
  for (i = 0; i < 90; i++) rain.push({ x: (i * 53) % VIEW_W, y: (i * 97) % VIEW_H, s: 260 + (i % 5) * 40 });
  for (i = 0; i < 10; i++) fog.push({ x: (i * 173) % (VIEW_W + 240) - 120, y: 150 + (i % 5) * 26, w: 150 + (i % 4) * 60, s: 7 + (i % 3) * 4 });

  /* ---------------- horizontal sí o sí ----------------
     Si la ventana está en vertical (visor que no gira, rotación automática
     apagada, etc.), el contenedor del juego se rota 90° con CSS y se juega
     acostando el teléfono. Las dimensiones virtuales se intercambian:
     ancho virtual = alto real, alto virtual = ancho real. Si la ventana ya
     está en horizontal, no se rota nada. */
  var rotatedMode = false;
  function computeLayout(vw, vh) {
    var rotated = vh > vw;
    var W = rotated ? vh : vw, H = rotated ? vw : vh;
    var sw = Math.min(W, H * 16 / 9), sh = sw * 9 / 16;
    return { rotated: rotated, viewW: W, viewH: H, screenW: sw, screenH: sh };
  }
  function layout() {
    var vv = window.visualViewport;
    var vw = vv ? vv.width : window.innerWidth;
    var vh = vv ? vv.height : window.innerHeight;
    if (!vw || !vh) return;
    var L = computeLayout(vw, vh);
    rotatedMode = L.rotated;
    screenEl.style.width = L.screenW + 'px';
    screenEl.style.height = L.screenH + 'px';
    /* --u/--v: 1% del ancho/alto virtual, para que fuentes y controles
       se midan contra la pantalla del juego y no contra la ventana real */
    screenEl.style.setProperty('--u', (L.screenW / 100) + 'px');
    screenEl.style.setProperty('--v', (L.screenH / 100) + 'px');
    screenEl.classList.toggle('rotated', L.rotated);
    screenEl.classList.toggle('compact', L.screenW < 760);
  }
  function lockLandscape() {
    try {
      if (screen.orientation && screen.orientation.lock) {
        var q = screen.orientation.lock('landscape');
        if (q && q.catch) q.catch(function () { /* el respaldo rotado cubre */ });
      }
    } catch (e) { /* sin soporte: queda el modo rotado */ }
  }
  function goLandscape() {
    try {
      if (document.fullscreenElement) {
        if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
        if (document.exitFullscreen) document.exitFullscreen();
      } else {
        var el = document.documentElement, p = null;
        if (el.requestFullscreen) {
          try { p = el.requestFullscreen({ navigationUI: 'hide' }); }
          catch (e) { p = el.requestFullscreen(); }
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        }
        if (p && p.then) p.then(lockLandscape).catch(lockLandscape);
        else lockLandscape();
      }
    } catch (e) { /* nunca romper el juego por esto */ }
    layout();
    setTimeout(layout, 300); setTimeout(layout, 900);
  }
  var fsBtn = $('fsBtn');
  function renderFsBtn() {
    fsBtn.textContent = document.fullscreenElement ? '⛶ Salir' : '⛶ Horizontal';
  }
  fsBtn.addEventListener('click', goLandscape);
  document.addEventListener('fullscreenchange', function () { renderFsBtn(); layout(); });
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', function () {
    layout(); setTimeout(layout, 250);
  });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', layout);
  layout(); renderFsBtn();

  /* ---------------- entrada: cruceta, A/B, teclado, toque ---------------- */
  var keys = { up: false, down: false, left: false, right: false };
  var playerMoving = false, stepPhase = 0, stepSoundT = 0;
  function bindHold(id, dir) {
    var el = $(id);
    function on(e) { e.preventDefault(); keys[dir] = true; el.classList.add('held'); }
    function off(e) { if (e) e.preventDefault(); keys[dir] = false; el.classList.remove('held'); }
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointerleave', off);
    el.addEventListener('pointercancel', off);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  bindHold('btnUp', 'up'); bindHold('btnDown', 'down');
  bindHold('btnLeft', 'left'); bindHold('btnRight', 'right');

  function pressA() {
    if (talking()) { advanceDialog(); return; }
    if (menuOpen || !endingEl.hidden || fade.phase) return;
    var target = nearestInteract();
    if (target) { interact(target.id); return; }
    if (state.map === 'radio' && !flag('radioLit')) { lightRadio(); return; }
    sfx.click();
  }
  function pressB() {
    if (menuOpen) { closeMenu(); return; }
    if (talking() && shownChars < fullLine.length) { advanceDialog(); }
  }
  $('btnA').addEventListener('pointerdown', function (e) { e.preventDefault(); pressA(); });
  $('btnB').addEventListener('pointerdown', function (e) { e.preventDefault(); pressB(); });
  canvas.addEventListener('pointerdown', function (e) {
    if (talking()) { advanceDialog(); return; }
    if (menuOpen || !endingEl.hidden) return;
    var r = canvas.getBoundingClientRect();
    var vx, vy;
    if (rotatedMode) {
      /* Contenedor rotado 90°: el rectángulo visible trae ancho/alto
         intercambiados. El eje X local apunta hacia abajo en pantalla y
         el eje Y local hacia la izquierda; se deshace la rotación. */
      var dx = e.clientX - (r.left + r.width / 2);
      var dy = e.clientY - (r.top + r.height / 2);
      vx = (dy + r.height / 2) / r.height * VIEW_W;
      vy = (r.width / 2 - dx) / r.width * VIEW_H;
    } else {
      vx = (e.clientX - r.left) / r.width * VIEW_W;
      vy = (e.clientY - r.top) / r.height * VIEW_H;
    }
    var cam = camera();
    var wx = vx + cam.x, wy = vy + cam.y;
    var best = null, bestD = 70;
    interactPoints().forEach(function (p) {
      var d = Math.hypot(p.px - wx, p.py - wy);
      var pd = Math.hypot(p.px - state.px, p.py - state.py);
      if (d < bestD && pd < 92) { bestD = d; best = p; }
    });
    if (best) interact(best.id);
  });
  var KEYMAP = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right'
  };
  document.addEventListener('keydown', function (e) {
    if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = true; e.preventDefault(); }
    else if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) pressA(); }
    else if (e.code === 'Escape' || e.code === 'KeyX') { if (!e.repeat) pressB(); }
    else if (e.code === 'KeyM') { menuOpen ? closeMenu() : openMenu(); }
  });
  document.addEventListener('keyup', function (e) {
    if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = false; e.preventDefault(); }
  });

  /* ---------------- interactuables cercanos ---------------- */
  function interactPoints() {
    var pts = [];
    map().interacts.forEach(function (it) {
      pts.push({ id: it.id, px: (it.x + .5) * TILE, py: (it.y + .5) * TILE, r: 62 });
    });
    for (var id in npcs) pts.push({ id: id, px: npcs[id].px, py: npcs[id].py - 18, r: 84 });
    if (state.map === 'plaza' && !flag('radioOpen'))
      pts.push({ id: 'radioDoor', px: 24.5 * TILE, py: 6 * TILE, r: 62 });
    return pts;
  }
  function nearestInteract() {
    var best = null, bestScore = 1e9;
    var facing = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[state.dir];
    interactPoints().forEach(function (p) {
      var dx = p.px - state.px, dy = p.py - (state.py - 14);
      var d = Math.hypot(dx, dy);
      if (d > p.r) return;
      var dot = d > 1 ? (dx * facing[0] + dy * facing[1]) / d : 1;
      var score = d - dot * 26;
      if (score < bestScore) { bestScore = score; best = p; }
    });
    return best;
  }

  /* ---------------- actualización (timestep fijo) ---------------- */
  var SPEED = 78; /* px/s ≈ 2.4 tiles/s, ritmo clásico */
  function update(dt, now) {
    /* diálogo: máquina de escribir */
    if (talking() && shownChars < fullLine.length) {
      typeAcc += dt * 55;
      var add = Math.floor(typeAcc);
      if (add > 0) {
        typeAcc -= add;
        shownChars = Math.min(fullLine.length, shownChars + add);
        dialogText.textContent = fullLine.slice(0, shownChars);
      }
    }
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) mapToast.hidden = true; }
    if (fade.phase === 1) {
      fade.t += dt / .28;
      if (fade.t >= 1) { fade.t = 1; applyWarp(fade.pending); fade.phase = 2; }
      return;
    }
    if (fade.phase === 2) {
      fade.t -= dt / .28;
      if (fade.t <= 0) { fade.t = 0; fade.phase = 0; fade.pending = null; }
      return;
    }
    /* NPC con patrulla suave (Tomás en la plaza) */
    for (var id in npcs) {
      var n = npcs[id];
      n.moving = false;
      if (n.patrol && !talking() && !menuOpen && endingEl.hidden && !reducedMotion) {
        if (n.pause > 0) { n.pause -= dt; }
        else {
          var lo = (n.patrol[0] + .5) * TILE, hi = (n.patrol[1] + .5) * TILE;
          var dirSign = n.dir === 'left' ? -1 : 1;
          n.px += dirSign * 26 * dt; n.moving = true; n.stepT += dt * 6;
          if (n.px <= lo) { n.px = lo; n.dir = 'right'; n.pause = 1.6; }
          if (n.px >= hi) { n.px = hi; n.dir = 'left'; n.pause = 1.6; }
        }
      }
    }
    if (talking() || menuOpen || !endingEl.hidden) { playerMoving = false; return; }
    var dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    var dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    playerMoving = !!(dx || dy);
    if (!playerMoving) return;
    if (dx && dy) { /* en RPG clásico manda el último eje: prioriza horizontal */
      dy = 0;
    }
    state.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
    var nx = state.px + dx * SPEED * dt;
    var ny = state.py + dy * SPEED * dt;
    if (!collides(nx, state.py)) state.px = nx;
    if (!collides(state.px, ny)) state.py = ny;
    stepPhase += dt * 7;
    stepSoundT -= dt;
    if (stepSoundT <= 0) { stepSoundT = .34; sfx.step(); }
    /* puertas al pisar el tile */
    var ptx = Math.floor(state.px / TILE), pty = Math.floor((state.py - 4) / TILE);
    var tileKey = ptx + ',' + pty;
    if (tileKey !== doorCooldown) {
      doorCooldown = '';
      var doors = map().doors;
      for (var i = 0; i < doors.length; i++) {
        var d = doors[i];
        if (d.x === ptx && d.y === pty) {
          if (d.locked && !flag('radioOpen')) {
            doorCooldown = tileKey;
            state.py = (d.y + 2) * TILE - 2; /* retrocede un paso */
            interact('radioDoor');
          } else {
            warp(d.to, d.tx, d.ty, d.dir);
          }
          break;
        }
      }
    }
    if (tileKey !== lastSavedTile) { lastSavedTile = tileKey; save(); }
  }

  /* ---------------- dibujo ---------------- */
  function camera() {
    var m = map();
    var maxX = Math.max(0, m.w * TILE - VIEW_W), maxY = Math.max(0, m.h * TILE - VIEW_H);
    return {
      x: Math.round(Math.max(0, Math.min(maxX, state.px - VIEW_W / 2))),
      y: Math.round(Math.max(0, Math.min(maxY, state.py - VIEW_H / 2 - 10)))
    };
  }
  function render(now) {
    var m = map(), cam = camera();
    ctx.fillStyle = '#0a0f2a'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    var layer = staticLayer(state.map);
    /* solo la porción visible de la capa estática */
    ctx.drawImage(layer, cam.x, cam.y, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    /* fuente animada + antena parpadeante */
    if (state.map === 'plaza') {
      var t = now / 1000;
      ctx.fillStyle = 'rgba(180,230,255,.85)';
      for (var i = 0; i < 7; i++) {
        var fx = 15 * TILE + Math.sin(t * 2.4 + i * 1.7) * 16;
        var fy = 9.6 * TILE + Math.abs(Math.sin(t * 3 + i)) * -10 + i * 2;
        ctx.fillRect(fx, fy, 3, 5);
      }
      if (!reducedMotion && (now % 1600) < 800) {
        ctx.fillStyle = '#ff5e6e';
        ctx.beginPath(); ctx.arc(24.9 * TILE, 1 * TILE - 36, 4, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,94,110,.25)';
        ctx.beginPath(); ctx.arc(24.9 * TILE, 1 * TILE - 36, 11, 0, 7); ctx.fill();
      }
      /* grabadora junto a la banca de Tomás */
      R(ctx, 20 * TILE + 4, 11 * TILE + 8, 24, 16, '#2a2a3a');
      R(ctx, 20 * TILE + 8, 11 * TILE + 12, 6, 6, '#c8c8d8');
      R(ctx, 20 * TILE + 18, 11 * TILE + 12, 6, 6, '#c8c8d8');
      if (has('casete')) { R(ctx, 20 * TILE + 12, 11 * TILE + 2, 9, 5, '#ffd977'); }
    }
    /* entidades ordenadas por Y */
    var entities = [{ py: state.py, draw: function () {
      var frame = playerMoving ? (Math.floor(stepPhase) % 2 ? 1 : 2) : 0;
      drawCharacter(ctx, STORY.player, state.dir, frame, state.px, state.py, 0);
    } }];
    for (var id in npcs) (function (n) {
      entities.push({ py: n.py, draw: function () {
        var frame = n.moving ? (Math.floor(n.stepT) % 2 ? 1 : 2) : 0;
        var bob = reducedMotion ? 0 : Math.round(Math.sin(now / 480 + n.px) * 1);
        drawCharacter(ctx, STORY.npcs[n.id], n.dir, frame, n.px, n.py, bob);
      } });
    })(npcs[id]);
    entities.sort(function (a, b) { return a.py - b.py; });
    entities.forEach(function (e) { e.draw(); });
    /* indicador de interacción: solo un símbolo, sin palabras flotantes */
    if (!talking() && !menuOpen && endingEl.hidden && !fade.phase) {
      var target = nearestInteract();
      if (target) {
        var bobY = reducedMotion ? 0 : Math.sin(now / 220) * 3;
        var ix = target.px, iy = target.py - 34 + bobY;
        ctx.fillStyle = '#fff8e8';
        ctx.beginPath(); ctx.arc(ix, iy, 11, 0, 7); ctx.fill();
        ctx.strokeStyle = '#3a2c5e'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#c62f4d'; ctx.font = 'bold 15px Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('A', ix, iy + 1);
      }
    }
    ctx.restore();
    /* ambiente: niebla y lluvia (solo exterior, según calidad) */
    if (m.outdoor && !reducedMotion) {
      var fogN = qualityLevel === 'low' ? 3 : qualityLevel === 'med' ? 6 : 10;
      ctx.fillStyle = 'rgba(220,232,255,.10)';
      for (i = 0; i < fogN; i++) {
        var f = fog[i];
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.w / 2, 17, 0, 0, 7); ctx.fill();
      }
      var rainN = qualityLevel === 'low' ? 0 : qualityLevel === 'med' ? 42 : 90;
      ctx.strokeStyle = 'rgba(190,220,255,.45)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (i = 0; i < rainN; i++) {
        var r = rain[i];
        ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 3, r.y + 11);
      }
      ctx.stroke();
      /* tinte nocturno */
      ctx.fillStyle = 'rgba(16,22,64,.16)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    /* cabina oscura / cono de linterna */
    if (state.map === 'radio') {
      var px = state.px - cam.x, py = state.py - 22 - cam.y;
      if (!flag('radioLit')) {
        var dark = ctx.createRadialGradient(px, py, 18, px, py, 150);
        dark.addColorStop(0, 'rgba(2,3,14,.25)');
        dark.addColorStop(.45, 'rgba(2,3,14,.82)');
        dark.addColorStop(1, 'rgba(1,2,10,.97)');
        ctx.fillStyle = dark; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      } else {
        var beam = ctx.createRadialGradient(px, py, 8, px, py, 190);
        beam.addColorStop(0, 'rgba(255,240,190,.20)');
        beam.addColorStop(1, 'rgba(255,240,190,0)');
        ctx.fillStyle = beam; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.fillStyle = 'rgba(10,8,30,.14)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }
    }
    if (qualityLevel === 'high') { /* viñeta suave solo en alta */
      var vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * .55, VIEW_W / 2, VIEW_H / 2, VIEW_W * .72);
      vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,10,.34)');
      ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    if (fade.phase) {
      ctx.fillStyle = 'rgba(2,3,12,' + Math.min(1, fade.t).toFixed(3) + ')';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }
  function updateParticles(dt) {
    if (reducedMotion || !map().outdoor) return;
    for (var i = 0; i < rain.length; i++) {
      var r = rain[i];
      r.y += r.s * dt; r.x -= 46 * dt;
      if (r.y > VIEW_H + 12) { r.y = -12; r.x = (r.x + 173) % (VIEW_W + 60); }
      if (r.x < -12) r.x += VIEW_W + 24;
    }
    for (i = 0; i < fog.length; i++) {
      var f = fog[i];
      f.x += f.s * dt;
      if (f.x - f.w / 2 > VIEW_W) f.x = -f.w / 2;
    }
  }

  /* ---------------- menú / mochila ---------------- */
  function renderInventory() {
    invEl.innerHTML = '';
    if (!state.inventory.length) {
      var span = document.createElement('span');
      span.className = 'emptyInv'; span.textContent = '— mochila vacía por ahora —';
      invEl.appendChild(span);
      return;
    }
    state.inventory.forEach(function (id) {
      var it = STORY.items[id], b = document.createElement('button');
      b.type = 'button';
      b.className = 'item' + (selectedItem === id ? ' selected' : '');
      b.innerHTML = '<span class="ico">' + it.icon + '</span>' + it.name;
      b.addEventListener('click', function () { onItemTap(id); });
      invEl.appendChild(b);
    });
  }
  function onItemTap(id) {
    sfx.click();
    if (selectedItem && selectedItem !== id) { combine(selectedItem, id); renderInventory(); return; }
    selectedItem = selectedItem === id ? null : id;
    itemInfoEl.textContent = STORY.items[id].look;
    renderInventory();
  }
  function openMenu() {
    if (talking() || !endingEl.hidden) return;
    menuOpen = true; updateObjective(); renderInventory();
    menuEl.hidden = false; sfx.click();
  }
  function closeMenu() { menuOpen = false; menuEl.hidden = true; }
  $('menuBtn').addEventListener('click', openMenu);
  $('menuClose').addEventListener('click', closeMenu);
  $('useItemBtn').addEventListener('click', function () { useItem(selectedItem); renderInventory(); });
  $('hintBtn').addEventListener('click', function () {
    var hints = STORY.hints[stageOf()];
    var text = hints[Math.min(state.hintLevel, hints.length - 1)];
    state.hintLevel = Math.min(state.hintLevel + 1, hints.length - 1); save();
    closeMenu();
    say([['Pista', text]]);
  });
  var qualitySel = $('quality');
  qualitySel.value = state.quality;
  qualitySel.addEventListener('change', function () {
    state.quality = qualitySel.value; fpsDowngrade = 0; applyQuality(); save();
  });
  var soundBtn = $('soundBtn');
  function renderSound() {
    soundBtn.textContent = state.sound ? '🔊 Sonido' : '🔇 Sonido';
    soundBtn.setAttribute('aria-pressed', String(state.sound));
  }
  soundBtn.addEventListener('click', function () {
    state.sound = !state.sound; renderSound(); save(); sfx.pick();
  });
  $('saveBtn').addEventListener('click', function () {
    save(); sfx.pick();
    itemInfoEl.textContent = 'Partida guardada. También se guarda sola mientras caminas.';
  });
  function newGame() {
    var q = state.quality, s = state.sound;
    state = fresh(); state.quality = q; state.sound = s;
    selectedItem = null; dialogQueue = []; dialogEl.hidden = true;
    endingEl.hidden = true; closeMenu();
    staticLayers = {}; resetNpcs(); applyQuality(); renderSound(); updateObjective(); save();
    showMapToast();
    say([
      ['Valeria', 'San Jacinto Maldito. 11:47 p. m. Un locutor desapareció en plena transmisión.'],
      ['Valeria', 'Soy Valeria Ríos, detective. Tomás, el reportero, me espera junto a la fuente. Camina con la cruceta y habla con A.']
    ]);
  }
  $('newBtn').addEventListener('click', function () {
    if (window.confirm('¿Empezar una partida nueva? Se borrará el avance actual.')) newGame();
  });
  $('againBtn').addEventListener('click', newGame);
  /* ---------------- bucle principal ---------------- */
  var last = performance.now(), acc = 0, lastRender = 0;
  var fpsFrames = 0, fpsLast = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(.1, (now - last) / 1000); last = now;
    acc += dt;
    var step = 1 / 60, guard = 0;
    while (acc >= step && guard < 5) { update(step, now); acc -= step; guard++; }
    if (guard === 5) acc = 0;
    updateParticles(dt);
    /* gama baja: dibujar a 30 fps */
    if (qualityLevel === 'low' && now - lastRender < 32) return;
    lastRender = now;
    render(now);
    /* ajuste automático por FPS */
    fpsFrames++;
    if (now - fpsLast >= 3000) {
      var fps = fpsFrames * 1000 / (now - fpsLast);
      fpsFrames = 0; fpsLast = now;
      if (state.quality === 'auto' && !fpsDowngrade && fps < 24 && !reducedMotion) {
        fpsDowngrade = 1; applyQuality();
      }
    }
  }

  /* ---------------- arranque ---------------- */
  resetNpcs();
  applyQuality(); renderSound(); updateObjective(); layout();
  if (state.finished) endingEl.hidden = false;
  else if (!flag('intro')) {
    setFlag('intro');
    showMapToast();
    say([
      ['Valeria', 'San Jacinto Maldito. 11:47 p. m. Un locutor desapareció en plena transmisión.'],
      ['Valeria', 'Soy Valeria Ríos, detective. Tomás, el reportero, me espera junto a la fuente. Camina con la cruceta y habla con A.']
    ]);
  }
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* PWA opcional */ });
  }

  /* API mínima para pruebas automatizadas de la cadena de puzles */
  window.SJM = {
    getState: function () { return state; },
    stageOf: stageOf,
    interact: interact,
    combine: combine,
    useItem: useItem,
    advanceDialog: advanceDialog,
    talking: talking,
    newGame: newGame,
    warp: function (mapId, tx, ty, dir) {
      state.map = mapId; state.px = (tx + .5) * TILE; state.py = (ty + 1) * TILE - 2;
      state.dir = dir || 'down'; resetNpcs(); save();
    },
    isSolidTile: isSolidTile,
    layoutFor: computeLayout,
    isRotated: function () { return rotatedMode; },
    tick: function (dt) { update(dt || 1 / 60, performance.now()); },
    invalidateStatic: invalidateStatic
  };
})();
