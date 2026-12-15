/* San Jacinto Maldito — motor point-and-click sin librerías.
   Pensado para Android gama baja: DOM ligero, arte SVG, cero red. */
(function () {
  'use strict';
  var SAVE_KEY = 'san-jacinto-cap1-v1';
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), sceneArt = $('sceneArt'), hotspotsEl = $('hotspots'),
      actorEl = $('actor'), dialogEl = $('dialog'), dialogName = $('dialogName'),
      dialogText = $('dialogText'), sentenceEl = $('sentence'), invEl = $('inventory'),
      objectiveEl = $('objectiveText'), sceneNameEl = $('sceneName'), darknessEl = $('darkness');

  var fresh = function () {
    return { scene: 'plaza', verb: 'mirar', inventory: [], selected: null, actorX: 56,
      flags: {}, hintLevel: 0, finished: false, quality: 'auto', sound: false };
  };
  var state = fresh();
  try {
    var saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (saved && saved.flags && window.STORY.scenes[saved.scene]) state = Object.assign(fresh(), saved);
  } catch (e) { /* guardado corrupto: empezar de nuevo */ }

  var dialogQueue = [], dialogDone = null, typing = null, fullLine = '', busy = false;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sonido WebAudio (sin archivos) ---------- */
  var audio = null;
  function tone(freq, dur, type, gain, when) {
    if (!state.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var t = audio.currentTime + (when || 0), o = audio.createOscillator(), g = audio.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* sin audio: el juego sigue */ }
  }
  var sfx = {
    click: function () { tone(620, .07, 'triangle', .03); },
    pick: function () { tone(523, .12, 'triangle', .05); tone(784, .16, 'triangle', .05, .09); },
    unlock: function () { tone(392, .12, 'square', .03); tone(587, .2, 'triangle', .05, .12); },
    bad: function () { tone(180, .18, 'sawtooth', .025); },
    tape: function () { tone(90, .5, 'sawtooth', .02); tone(440, .3, 'sine', .04, .35); tone(349, .5, 'sine', .04, .7); }
  };

  /* ---------- utilidades de estado ---------- */
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {} }
  function has(item) { return state.inventory.indexOf(item) >= 0; }
  function give(item) { if (!has(item)) state.inventory.push(item); renderInventory(); }
  function take(item) { state.inventory = state.inventory.filter(function (i) { return i !== item; }); if (state.selected === item) state.selected = null; renderInventory(); }
  function flag(name) { return !!state.flags[name]; }
  function setFlag(name) { state.flags[name] = true; updateObjective(); save(); }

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
  var OBJECTIVES = [
    'Habla con Tomás, el reportero.',
    'Busca una forma de entrar a la radio. Revisa la plaza: la fuente y tu coche.',
    'Consigue pilas para la linterna en la tiendita.',
    'La linterna ya funciona. Ahora necesitas la llave de la radio: pregunta en el hotel.',
    'Muéstrale el recibo a Beto en el hotel.',
    'Abre la puerta de la estación de radio con la llave.',
    'Está oscuro. Enciende tu linterna.',
    'Busca en la cabina: algo quedó escondido.',
    'Lleva el casete con Tomás y escúchalo en su grabadora.',
    'Capítulo terminado.'
  ];
  var HINTS = [
    ['Tomás está junto a la grabadora, a la derecha de la plaza.', 'Toca Hablar y luego toca a Tomás.'],
    ['En la fuente brilla algo. Y en tu coche dejaste una linterna.', 'Coge la moneda de la fuente y la linterna del coche.'],
    ['Doña Carmen vende pilas, pero no fía a desconocidos… ni a detectives.', 'Usa la moneda con Doña Carmen, luego combina las pilas con la linterna en tu inventario.'],
    ['Beto, del hotel, guarda llaves de medio pueblo. Necesitas algo para presionarlo.', 'Mira o coge el libro de registro en la recepción del hotel.'],
    ['Ese recibo prueba que el alcalde pagó por “silencio”.', 'Usa el recibo con Beto.'],
    ['La puerta de la radio está a la derecha de la plaza.', 'Usa la llave con la puerta de la radio.'],
    ['Sin luz no vas a ver nada en la cabina.', 'Usa la linterna funcionando dentro de la radio.'],
    ['El locutor escondía lo importante donde nadie mira.', 'Revisa debajo del escritorio de la cabina y coge el casete.'],
    ['Tomás sigue en la plaza, con su grabadora lista.', 'Usa el casete con Tomás o con su grabadora.'],
    ['Ya terminaste el capítulo. ¡Gracias por jugar!']
  ];
  function updateObjective() { objectiveEl.textContent = OBJECTIVES[stageOf()]; }

  /* ---------- diálogos ---------- */
  function say(lines, done) {
    dialogQueue = lines.slice(); dialogDone = done || null; nextLine();
  }
  function nextLine() {
    if (!dialogQueue.length) { dialogEl.hidden = true; var d = dialogDone; dialogDone = null; if (d) d(); return; }
    var line = dialogQueue.shift();
    dialogName.textContent = line[0]; fullLine = line[1];
    dialogEl.hidden = false;
    if (reducedMotion) { dialogText.textContent = fullLine; return; }
    var i = 0; dialogText.textContent = '';
    clearInterval(typing);
    typing = setInterval(function () {
      i++; dialogText.textContent = fullLine.slice(0, i);
      if (i >= fullLine.length) clearInterval(typing);
    }, 16);
  }
  dialogEl.addEventListener('click', function () {
    sfx.click();
    if (dialogText.textContent.length < fullLine.length) { clearInterval(typing); dialogText.textContent = fullLine; }
    else nextLine();
  });
  function talking() { return !dialogEl.hidden; }

  /* ---------- render ---------- */
  var VALERIA = '<svg viewBox="-45 -55 90 180" aria-hidden="true">' +
    '<ellipse cx="0" cy="120" rx="34" ry="8" fill="#000" opacity=".4"/>' +
    '<rect x="-17" y="62" width="13" height="56" rx="5" fill="#1d2138"/><rect x="5" y="62" width="13" height="56" rx="5" fill="#262c4a"/>' +
    '<path d="M-29 120 L-21 16 Q0 2 21 16 L29 120 L9 120 L0 46 L-9 120Z" fill="#5e4a7a"/>' +
    '<path d="M-9 18 L0 46 L9 18 L4 12 L-4 12Z" fill="#f1e3c8"/><rect x="-24" y="58" width="48" height="8" fill="#2c2140"/>' +
    '<circle cx="0" cy="-10" r="21" fill="#d9a06b"/><path d="M-23 -14 Q-20 -42 4 -40 Q26 -36 22 -10 L14 -26 Q-8 -32 -23 -14Z" fill="#241a16"/>' +
    '<ellipse cx="0" cy="-34" rx="30" ry="8" fill="#3a2a4e"/><path d="M-17 -34 Q-14 -54 0 -54 Q15 -54 17 -34Z" fill="#4a3664"/>' +
    '<circle cx="-7" cy="-10" r="2.4" fill="#1c1c28"/><circle cx="8" cy="-10" r="2.4" fill="#1c1c28"/>' +
    '<path d="M-6 2 Q1 6 8 2" stroke="#8a4a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';

  function renderScene() {
    var sc = window.STORY.scenes[state.scene];
    sceneArt.innerHTML = sc.art;
    sceneNameEl.textContent = sc.name;
    hotspotsEl.innerHTML = '';
    sc.hotspots.forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hotspot'; b.dataset.id = h.id;
      b.style.left = h.x + '%'; b.style.top = h.y + '%'; b.style.width = h.w + '%'; b.style.height = h.h + '%';
      b.setAttribute('aria-label', h.label);
      b.innerHTML = '<span class="tag">' + h.label + '</span>';
      b.addEventListener('mouseenter', function () { setSentence(h.label); });
      b.addEventListener('focus', function () { setSentence(h.label); });
      b.addEventListener('click', function () { onHotspot(h); });
      hotspotsEl.appendChild(b);
    });
    actorEl.innerHTML = VALERIA;
    actorEl.style.left = state.actorX + '%';
    darknessEl.hidden = !(state.scene === 'radio' && !flag('radioLit'));
    updateObjective(); renderInventory(); renderVerbs(); setSentence('');
  }
  function renderVerbs() {
    document.querySelectorAll('#verbs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.verb === state.verb);
    });
  }
  function verbLabel(v) { return { mirar: 'Mirar', hablar: 'Hablar con', usar: 'Usar', coger: 'Coger', ir: 'Ir a' }[v]; }
  function setSentence(target) {
    var s = verbLabel(state.verb);
    if (state.selected) s += ' ' + window.STORY.items[state.selected].name + (target ? ' con ' + target : ' con…');
    else if (target) s += ' ' + target;
    sentenceEl.textContent = s;
  }
  function renderInventory() {
    invEl.innerHTML = '';
    if (!state.inventory.length) { invEl.innerHTML = '<span class="emptyInv">— vacío por ahora —</span>'; return; }
    state.inventory.forEach(function (id) {
      var it = window.STORY.items[id], b = document.createElement('button');
      b.type = 'button'; b.className = 'item' + (state.selected === id ? ' selected' : '');
      b.innerHTML = '<span class="ico">' + it.icon + '</span>' + it.name;
      b.addEventListener('click', function () { onItem(id); });
      invEl.appendChild(b);
    });
  }
  function go(scene, x) {
    state.scene = scene; state.actorX = x || 50; state.selected = null;
    renderScene(); save();
  }

  /* ---------- acciones ---------- */
  document.querySelectorAll('#verbs button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.verb = b.dataset.verb; if (state.verb !== 'usar') state.selected = null;
      sfx.click(); renderVerbs(); renderInventory(); setSentence(''); save();
    });
  });

  var ITEM_LOOK = {
    moneda: 'Diez pesos. En San Jacinto, eso todavía compra algo… y a veces compra silencios.',
    linterna: 'Mi linterna. Sin pilas, es solo un pisapapeles con pretensiones.',
    pilas: 'Pilas nuevas. Doña Carmen jura que duran “hasta que se acabe la niebla”.',
    linternaOk: 'Ahora sí: luz. La niebla ya no manda.',
    recibo: '“Recibí del alcalde: pago por discreción. — B.” Interesante.',
    llave: 'La llave de la radio. Pesa más de lo que debería.',
    casete: 'Un casete sin etiqueta. Alguien no quería que lo encontraran… o quería que lo encontrara yo.'
  };

  function onItem(id) {
    if (talking() || busy) return;
    if (state.selected && state.selected !== id) { combine(state.selected, id); return; }
    if (state.verb === 'mirar') { say([['Valeria', ITEM_LOOK[id]]]); return; }
    if (state.verb === 'hablar') { say([['Valeria', 'No voy a hablarle a un objeto. Todavía no llego a ese nivel de pueblo.']]); return; }
    state.verb = 'usar';
    state.selected = state.selected === id ? null : id;
    sfx.click(); renderVerbs(); renderInventory(); setSentence('');
  }
  function combine(a, b) {
    var pair = [a, b].sort().join('+');
    state.selected = null;
    if (pair === 'linterna+pilas') {
      take('pilas'); take('linterna'); give('linternaOk'); sfx.pick();
      say([['Valeria', 'Pilas dentro… ¡y tenemos luz!'], ['Valeria', 'Ahora solo falta entrar a la radio. Beto, en el hotel, guarda llaves de medio pueblo.']],
        function () { updateObjective(); save(); });
    } else {
      sfx.bad(); renderInventory();
      say([['Valeria', 'Eso no combina. Ni con mucha imaginación.']]);
    }
    setSentence(''); save();
  }

  function onHotspot(h) {
    if (talking() || busy) return;
    busy = true;
    state.actorX = h.walk; actorEl.style.left = h.walk + '%';
    setTimeout(function () { busy = false; act(h); }, reducedMotion ? 0 : 380);
  }

  function act(h) {
    var v = state.verb, id = h.id, item = state.selected;
    if (item) { useItemOn(item, h); return; }
    var key = state.scene + ':' + id;
    var A = ACTIONS[key];
    if (A && A[v]) { A[v](); }
    else if (A && A.any) { A.any(); }
    else fallback(v, h.label);
    save();
  }
  function fallback(v, label) {
    var lines = {
      mirar: 'Nada fuera de lo común. Y en este pueblo, eso ya es sospechoso.',
      hablar: 'Mejor no. Ya tengo suficientes conversaciones raras por hoy.',
      usar: 'No veo cómo usar eso ahora.',
      coger: 'Eso no me lo puedo llevar. Créeme, ya lo pensé.',
      ir: 'Por ahí no hay nada que me ayude… todavía.'
    };
    say([['Valeria', lines[v] || lines.mirar]]);
  }
  function useItemOn(item, h) {
    state.selected = null; renderInventory(); setSentence('');
    var id = h.id;
    if (item === 'moneda' && (id === 'carmen' || id === 'pilasShelf' || id === 'mostrador')) return buyPilas();
    if (item === 'recibo' && id === 'beto') return confrontBeto();
    if (item === 'llave' && id === 'radioDoor') return openRadio();
    if ((item === 'linternaOk' || item === 'linterna') && state.scene === 'radio') return lightRadio(item);
    if (item === 'casete' && (id === 'tomas' || id === 'grabadora')) return playTape();
    if (item === 'moneda' && id === 'fuente') {
      return say([['Valeria', 'No voy a devolver la moneda. Mi deseo ya se cumplió: encontré una pista.']]);
    }
    sfx.bad();
    say([['Valeria', 'Usar ' + window.STORY.items[item].name + ' con ' + h.label + '… no, no funciona.']]);
  }

  /* ---------- momentos clave ---------- */
  function buyPilas() {
    if (has('pilas') || has('linternaOk')) return say([['Doña Carmen', 'Ya llevas pilas, mija. No gastes de más.']]);
    if (!has('moneda')) return say([['Doña Carmen', 'Las pilas cuestan diez pesos. Y no, hoy no fío. Ni a la detective.']]);
    take('moneda'); give('pilas'); sfx.pick();
    say([
      ['Valeria', 'Diez pesos, Doña Carmen. Por las pilas.'],
      ['Doña Carmen', 'Ay, mija… ¿vas a entrar a la radio? Desde que desapareció Elías, nadie entra ahí.'],
      ['Doña Carmen', 'Ten cuidado. En San Jacinto la niebla no es lo único que esconde cosas.'],
      ['Valeria', 'Gracias. Combinaré las pilas con mi linterna.']
    ], function () { updateObjective(); save(); });
  }
  function confrontBeto() {
    if (has('llave')) return say([['Beto', 'Ya te di la llave, detective. No me metas en más problemas.']]);
    give('llave'); sfx.unlock();
    say([
      ['Valeria', '“Pago por discreción”, Beto. Firmado por ti. ¿El alcalde te pagó para callar?'],
      ['Beto', '¡Shh! Está bien, está bien… Yo solo guardé la llave de la radio, como me pidieron.'],
      ['Beto', 'Tómala. Pero si alguien pregunta, yo no te la di. Yo no sé nada. Yo ni existo.'],
      ['Valeria', 'Trato hecho, Beto-que-no-existe.']
    ], function () { setFlag('gotKey'); updateObjective(); save(); });
  }
  function openRadio() {
    if (flag('radioOpen')) return go('radio', 22);
    setFlag('radioOpen'); sfx.unlock();
    say([
      ['Valeria', 'La llave gira… y la puerta cede con un quejido.'],
      ['Valeria', 'Adentro huele a polvo, café frío y a algo que no quiero nombrar todavía.']
    ], function () { go('radio', 22); });
  }
  function lightRadio(item) {
    if (flag('radioLit')) return say([['Valeria', 'Ya hay luz. A buscar.']]);
    if (item === 'linterna') { sfx.bad(); return say([['Valeria', 'Clic… clic. Sin pilas no hay luz. Necesito pilas de la tiendita.']]); }
    setFlag('radioLit'); sfx.pick(); darknessEl.hidden = true;
    say([
      ['Valeria', '¡Luz! La cabina quedó tal como la dejó Elías: taza a medias, papeles revueltos…'],
      ['Valeria', 'Y algo brilla debajo del escritorio.']
    ], function () { updateObjective(); save(); });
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
      $('ending').hidden = false;
    });
  }

  var ACTIONS = {
    'plaza:tomas': {
      mirar: function () { say([['Valeria', 'Tomás, reportero local. Cámara al cuello, ojeras de tres días y una grabadora que no suelta.']]); },
      hablar: function () {
        if (!flag('talkedTomas')) {
          setFlag('talkedTomas');
          say([
            ['Tomás', '¿Valeria Ríos? ¡La detective! Soy Tomás, del periódico… bueno, del único periódico.'],
            ['Tomás', 'Elías, el locutor, desapareció anoche en plena transmisión. La radio quedó cerrada con llave.'],
            ['Valeria', '¿Y quién tiene la llave?'],
            ['Tomás', 'Beto, el del hotel, guarda llaves de todo el pueblo. Pero no suelta nada sin un buen motivo.'],
            ['Valeria', 'Primero necesito luz: mi linterna está sin pilas, en el coche. Y la tiendita no fía…'],
            ['Tomás', 'En la fuente siempre hay monedas de los deseos. Nadie se va a enojar por una. Creo.']
          ], function () { updateObjective(); save(); });
        } else if (has('casete')) {
          say([['Tomás', '¿Eso es un casete? ¡Ponlo en mi grabadora, rápido!']]);
        } else {
          say([['Tomás', 'La radio sigue cerrada, Valeria. Beto tiene la llave… y Doña Carmen, las pilas.']]);
        }
      },
      coger: function () { say([['Valeria', 'Tomás no cabe en mi inventario. Y protesta mucho.']]); },
      ir: function () { say([['Tomás', 'Aquí me quedo, vigilando la plaza. Tú ve, yo tomo notas.']]); }
    },
    'plaza:fuente': {
      mirar: function () { say([['Valeria', flag('gotCoin') ? 'La fuente, con un deseo menos.' : 'Entre las monedas de los deseos, una brilla más que las demás. Diez pesos.']]); },
      coger: function () {
        if (flag('gotCoin')) return say([['Valeria', 'Ya tomé una. No voy a vaciar la fuente de los deseos del pueblo.']]);
        setFlag('gotCoin'); give('moneda'); sfx.pick();
        say([['Valeria', 'Perdón, deseo ajeno. Diez pesos para una buena causa: pilas.']], function () { updateObjective(); save(); });
      },
      usar: function () { say([['Valeria', 'El agua está helada. Paso.']]); }
    },
    'plaza:coche': {
      mirar: function () { say([['Valeria', has('linterna') || has('linternaOk') ? 'Mi coche, fiel hasta en la niebla.' : 'Mi coche. En la guantera dejé la linterna… sin pilas, claro.']]); },
      coger: function () { takeLantern(); },
      usar: function () { takeLantern(); },
      ir: function () { say([['Valeria', 'No me voy sin respuestas. El coche espera.']]); }
    },
    'plaza:tiendaDoor': { ir: function () { go('tienda', 20); }, usar: function () { go('tienda', 20); },
      mirar: function () { say([['Valeria', 'Abarrotes Carmen. Luz cálida, olor a pan dulce y a chisme fresco.']]); } },
    'plaza:hotelDoor': { ir: function () { go('hotel', 20); }, usar: function () { go('hotel', 20); },
      mirar: function () { say([['Valeria', 'Hotel Jacinto. Una ventana encendida… y otra que se apaga justo cuando miro.']]); } },
    'plaza:radioDoor': {
      mirar: function () { say([['Valeria', flag('radioOpen') ? 'La puerta de la radio, ya abierta.' : 'Cerrada con llave. El letrero “AL AIRE” parpadea como si respirara.']]); },
      ir: function () { enterRadio(); }, usar: function () { enterRadio(); },
      coger: function () { say([['Valeria', 'La puerta no. La llave, en cambio, me vendría muy bien.']]); }
    },
    'plaza:grabadora': {
      mirar: function () { say([['Valeria', 'La grabadora de Tomás. Vieja, ruidosa y perfecta para casetes.']]); },
      usar: function () {
        if (has('casete')) return playTape();
        say([['Tomás', 'Sin casete no suena, Valeria. Créeme, ya lo intenté toda la noche.']]);
      },
      coger: function () { say([['Tomás', '¡Eh! La grabadora no se toca. Es patrimonio del pueblo.']]); }
    },
    'tienda:salida': { ir: function () { go('plaza', 20); }, usar: function () { go('plaza', 20); } },
    'tienda:carmen': {
      mirar: function () { say([['Valeria', 'Doña Carmen: 40 años de tiendita y memoria perfecta para cada fiado del pueblo.']]); },
      hablar: function () {
        if (has('pilas') || has('linternaOk')) return say([['Doña Carmen', '¿Ya tienes luz, mija? Pues a alumbrar verdades.']]);
        if (has('moneda')) return say([['Doña Carmen', '¿Diez pesos? Con eso te llevas las pilas, mija. Úsame la moneda y listo.']]);
        say([
          ['Doña Carmen', 'Buenas noches, detective. ¿Busca algo o solo viene por el chisme?'],
          ['Valeria', 'Pilas, Doña Carmen. Para mi linterna.'],
          ['Doña Carmen', 'Diez pesos. Y hoy no fío, que luego la niebla se lleva las cuentas.']
        ]);
      },
      coger: function () { say([['Doña Carmen', 'A mí no me coges, mija. A las pilas, con diez pesos, sí.']]); }
    },
    'tienda:pilasShelf': {
      mirar: function () { say([['Valeria', 'Pilas de todos tamaños. Las que necesito cuestan diez pesos.']]); },
      coger: function () { buyPilas(); }, usar: function () { buyPilas(); }
    },
    'tienda:dulces': {
      mirar: function () { say([['Valeria', 'Mazapanes, tamarindos, obleas… La infancia entera en un estante.']]); },
      coger: function () { say([['Doña Carmen', 'Eso se paga, mija. Como todo en esta vida, menos los consejos.']]); }
    },
    'tienda:mostrador': {
      mirar: function () { say([['Valeria', 'La caja registradora suena como campana de iglesia chiquita.']]); },
      usar: function () { buyPilas(); }
    },
    'hotel:salida': { ir: function () { go('plaza', 50); }, usar: function () { go('plaza', 50); } },
    'hotel:beto': {
      mirar: function () { say([['Valeria', 'Beto suda aunque hace frío. Mala señal… o buena pista.']]); },
      hablar: function () {
        if (has('llave')) return say([['Beto', 'Yo no te di nada, ¿eh? Yo ni existo.']]);
        if (has('recibo')) return say([['Beto', '¿Qué… qué traes ahí, detective?']]);
        say([
          ['Valeria', 'Beto, necesito la llave de la radio.'],
          ['Beto', '¿Llave? ¿Qué llave? Yo no guardo llaves. Bueno, sí, pero no esa. Digo… ¡no sé nada!'],
          ['Valeria', 'Ajá. Y ese libro de registro de ahí, ¿tampoco sabes nada de él?']
        ]);
      },
      coger: function () { say([['Beto', '¡Eh! ¡Sin tocar al personal!']]); }
    },
    'hotel:registro': {
      mirar: function () { getReceipt(); }, coger: function () { getReceipt(); }, usar: function () { getReceipt(); }
    },
    'hotel:llaves': {
      mirar: function () { say([['Valeria', 'Llaves de cuartos, de la bodega, del sótano… pero la de la radio no está en el tablero. Beto la trae encima.']]); },
      coger: function () { say([['Beto', '¡Esas no se tocan! Son… decoración.']]); }
    },
    'hotel:escalera': {
      mirar: function () { say([['Valeria', 'Arriba solo hay cuartos vacíos y un pasillo que cruje. Hoy no.']]); },
      ir: function () { say([['Beto', '¡Arriba no, detective! Están… fumigando. Sí. Fumigando de noche.']]); }
    },
    'radio:salida': { ir: function () { go('plaza', 80); }, usar: function () { go('plaza', 80); } },
    'radio:ventana': {
      mirar: function () { say([['Valeria', 'Desde aquí se ve todo el pueblo… y la ventana del alcalde, encendida. Alguien no duerme.']]); }
    },
    'radio:consola': {
      mirar: function () { say([['Valeria', flag('radioLit') ? 'La consola quedó a media transmisión. El micrófono sigue abierto, en silencio.' : 'No veo nada. Necesito luz.']]); },
      usar: function () {
        if (!flag('radioLit')) return say([['Valeria', 'A ciegas no toco botones. Primero, luz.']]);
        say([['Valeria', 'Un zumbido leve… y luego nada. La señal murió con Elías.']]);
      }
    },
    'radio:microfono': {
      mirar: function () { say([['Valeria', 'El micrófono de Elías. Todavía huele a café y a madrugadas.']]); },
      hablar: function () { say([['Valeria', '“Buenas noches, San Jacinto…” No. Esa frase era de Elías.']]); }
    },
    'radio:escritorio': {
      mirar: function () {
        if (!flag('radioLit')) return say([['Valeria', 'Oscuridad total. Mi linterna primero.']]);
        if (has('casete')) return say([['Valeria', 'Ya no queda nada bajo el escritorio. Solo polvo y una araña ofendida.']]);
        say([['Valeria', 'Ahí, pegado con cinta bajo el escritorio… un casete sin etiqueta.']]);
      },
      coger: function () {
        if (!flag('radioLit')) return say([['Valeria', 'No voy a meter la mano a ciegas. Linterna primero.']]);
        if (has('casete')) return say([['Valeria', 'Ya lo tengo.']]);
        give('casete'); sfx.pick();
        say([
          ['Valeria', 'Un casete escondido bajo el escritorio. Elías sabía que venían por él.'],
          ['Valeria', 'Tomás tiene grabadora. A la plaza, rápido.']
        ], function () { updateObjective(); save(); });
      },
      usar: function () { ACTIONS['radio:escritorio'].coger(); }
    }
  };
  function takeLantern() {
    if (has('linterna') || has('linternaOk')) return say([['Valeria', 'Ya traigo la linterna.']]);
    give('linterna'); sfx.pick();
    say([['Valeria', 'Mi linterna. Clic… nada. Sin pilas, como temía. A la tiendita.']],
      function () { updateObjective(); save(); });
  }
  function enterRadio() {
    if (flag('radioOpen')) return go('radio', 22);
    if (has('llave')) return openRadio();
    sfx.bad();
    say([['Valeria', 'Cerrada. Beto, en el hotel, tiene la llave… y un secreto que lo hace sudar.']]);
  }
  function getReceipt() {
    if (has('recibo')) return say([['Valeria', 'Ya tengo el recibo. Ahora, a ver la cara de Beto.']]);
    if (has('llave')) return say([['Valeria', 'El registro ya me dio lo que necesitaba.']]);
    give('recibo'); sfx.pick();
    say([
      ['Valeria', 'Entre las páginas del registro… un recibo escondido.'],
      ['Valeria', '“Recibí del alcalde: pago por discreción. — B.” Vaya, Beto. Vaya.']
    ], function () { updateObjective(); save(); });
  }

  /* ---------- calidad y partículas ---------- */
  var qualitySel = $('quality');
  function autoQuality() {
    var cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    if (cores <= 2 || mem <= 2) return 'low';
    if (cores >= 8 && mem >= 6) return 'high';
    return 'med';
  }
  function applyQuality() {
    var q = state.quality === 'auto' ? autoQuality() : state.quality;
    document.body.className = 'q-' + q;
    var fog = $('fog'), rain = $('rain');
    fog.innerHTML = ''; rain.innerHTML = '';
    if (reducedMotion) return;
    var fogN = q === 'low' ? 2 : q === 'med' ? 4 : 7;
    var rainN = q === 'low' ? 0 : q === 'med' ? 26 : 60;
    for (var i = 0; i < fogN; i++) {
      var f = document.createElement('div'); f.className = 'fogbank';
      f.style.top = (52 + i * 7) + '%'; f.style.animationDuration = (26 + i * 6) + 's';
      f.style.animationDelay = (-i * 7) + 's'; fog.appendChild(f);
    }
    for (var j = 0; j < rainN; j++) {
      var d = document.createElement('div'); d.className = 'drop';
      d.style.left = ((j * 37) % 100) + '%';
      d.style.animationDuration = (.7 + (j % 5) * .13) + 's';
      d.style.animationDelay = (-(j % 9) * .17) + 's'; rain.appendChild(d);
    }
  }
  qualitySel.value = state.quality;
  qualitySel.addEventListener('change', function () {
    state.quality = qualitySel.value; applyQuality(); save();
  });
  /* Ajuste por FPS solo en modo automático: si el equipo sufre, baja un nivel. */
  (function fpsWatch() {
    var frames = 0, last = performance.now(), downgraded = false;
    function loop(now) {
      frames++;
      if (now - last >= 3000) {
        var fps = frames * 1000 / (now - last); frames = 0; last = now;
        if (!downgraded && state.quality === 'auto' && fps < 24 && !reducedMotion) {
          downgraded = true; document.body.className = 'q-low';
          $('rain').innerHTML = '';
        }
      }
      requestAnimationFrame(loop);
    }
    if (!reducedMotion) requestAnimationFrame(loop);
  })();

  /* ---------- botones ---------- */
  var soundBtn = $('soundBtn');
  function renderSound() {
    soundBtn.textContent = state.sound ? '🔊 Sonido' : '🔇 Sonido';
    soundBtn.setAttribute('aria-pressed', String(state.sound));
  }
  soundBtn.addEventListener('click', function () {
    state.sound = !state.sound; renderSound(); save(); sfx.pick();
  });
  $('hintBtn').addEventListener('click', function () {
    if (talking()) return;
    var hints = HINTS[stageOf()];
    var text = hints[Math.min(state.hintLevel, hints.length - 1)];
    state.hintLevel = Math.min(state.hintLevel + 1, hints.length - 1); save();
    say([['Pista', text]]);
  });
  function restart() {
    var q = state.quality, s = state.sound;
    state = fresh(); state.quality = q; state.sound = s;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    $('ending').hidden = true; dialogEl.hidden = true; dialogQueue = [];
    qualitySel.value = q; applyQuality(); renderSound(); renderScene(); save();
    say([['Valeria', 'San Jacinto Maldito. 11:47 p. m. Un locutor desaparecido y un pueblo que no duerme.'],
         ['Valeria', 'Soy Valeria Ríos. Y alguien aquí está mintiendo.']]);
  }
  $('restartBtn').addEventListener('click', function () {
    if (window.confirm('¿Reiniciar el capítulo desde el principio?')) restart();
  });
  $('againBtn').addEventListener('click', restart);

  /* ---------- arranque ---------- */
  applyQuality(); renderSound(); renderScene();
  if (state.finished) { $('ending').hidden = false; }
  else if (!flag('intro')) {
    setFlag('intro');
    say([['Valeria', 'San Jacinto Maldito. 11:47 p. m. Un locutor desapareció en plena transmisión.'],
         ['Valeria', 'Soy Valeria Ríos, detective. Tomás, el reportero, me espera junto a la fuente.']]);
  }
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* PWA opcional */ });
  }
})();
