/* San Jacinto Maldito — datos de historia, escenarios y arte SVG original.
   Sin imágenes externas: todo el arte vive en este archivo. */
(function () {
  'use strict';
  var person = function (x, y, s, coat, skin, hair, extra) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="118" rx="34" ry="8" fill="#000" opacity=".35"/>' +
      '<rect x="-17" y="62" width="13" height="54" rx="5" fill="#22263d"/><rect x="5" y="62" width="13" height="54" rx="5" fill="#2b3050"/>' +
      '<path d="M-27 118 L-20 18 Q0 4 20 18 L27 118 L8 118 L0 48 L-8 118 Z" fill="' + coat + '"/>' +
      '<circle cx="0" cy="-8" r="21" fill="' + skin + '"/><path d="M-22 -12 Q-18 -38 2 -36 Q24 -34 21 -8 Q10 -22 -4 -20 Q-17 -18 -22 -12Z" fill="' + hair + '"/>' +
      '<circle cx="-7" cy="-8" r="2.4" fill="#1c1c28"/><circle cx="8" cy="-8" r="2.4" fill="#1c1c28"/>' +
      '<path d="M-6 4 Q1 8 8 4" stroke="#7c4a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>' + (extra || '') + '</g>';
  };
  var lamp = function (x, y) {
    return '<g><rect x="' + x + '" y="' + y + '" width="6" height="150" fill="#151a30"/>' +
      '<circle class="lampGlow" cx="' + (x + 3) + '" cy="' + (y - 8) + '" r="42" fill="url(#glow)"/>' +
      '<circle cx="' + (x + 3) + '" cy="' + (y - 8) + '" r="11" fill="#ffe9a8"/></g>';
  };
  var defs = '<defs>' +
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1030"/><stop offset=".62" stop-color="#1d2a5e"/><stop offset="1" stop-color="#3a3f6e"/></linearGradient>' +
    '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3b5e"/><stop offset="1" stop-color="#2c2444"/></linearGradient>' +
    '<linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e4034"/><stop offset="1" stop-color="#33231f"/></linearGradient>' +
    '<radialGradient id="glow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="win"><stop offset="0" stop-color="#ffe6a3"/><stop offset="1" stop-color="#c47b2d"/></radialGradient></defs>';
  var stars = '';
  for (var i = 0; i < 70; i++) stars += '<circle cx="' + ((i * 137) % 960) + '" cy="' + ((i * 53) % 210) + '" r="' + (1 + (i % 3) * .6) + '" fill="#fff" opacity="' + (.35 + (i % 5) * .12) + '"/>';

  var plazaArt = '<svg viewBox="0 0 960 540" preserveAspectRatio="none" role="img" aria-label="Plaza de San Jacinto de noche">' + defs +
    '<rect width="960" height="540" fill="url(#sky)"/>' + stars +
    '<circle cx="850" cy="72" r="34" fill="#f7ead0"/><circle cx="834" cy="62" r="30" fill="#16204e" opacity=".55"/>' +
    '<path d="M0 250 L120 190 L260 238 L410 178 L570 235 L730 185 L960 240 L960 540 L0 540Z" fill="#141c42"/>' +
    /* tiendita */
    '<g><rect x="36" y="205" width="230" height="205" fill="#6e4a3a"/><path d="M22 212 L151 150 L280 212Z" fill="#3c2a3e"/>' +
    '<rect x="58" y="228" width="186" height="42" rx="8" fill="#173d35"/><text x="151" y="257" text-anchor="middle" font-family="Georgia" font-size="25" fill="#ffe9a8" class="signGlow">TIENDITA · CARMEN</text>' +
    '<rect x="70" y="292" width="74" height="76" fill="url(#win)"/><rect x="166" y="292" width="58" height="118" fill="#2a1d2e"/><circle cx="214" cy="352" r="4" fill="#ffd977"/>' +
    '<path d="M58 292 h98 l-12 20 h-74Z" fill="#b33a48"/></g>' +
    /* hotel */
    '<g><rect x="352" y="150" width="256" height="260" fill="url(#wall)"/><path d="M336 158 L480 92 L624 158Z" fill="#241c38"/>' +
    '<rect x="392" y="168" width="176" height="44" rx="9" fill="#101737"/><text x="480" y="199" text-anchor="middle" font-family="Georgia" font-size="31" letter-spacing="6" fill="#ff9db0" class="signGlow">HOTEL</text>' +
    '<rect x="382" y="238" width="52" height="62" fill="url(#win)"/><rect x="526" y="238" width="52" height="62" fill="#202a55"/>' +
    '<rect x="452" y="300" width="58" height="110" fill="#1d1730"/><circle cx="500" cy="358" r="4" fill="#ffd977"/>' +
    '<rect x="372" y="326" width="42" height="52" fill="url(#win)" opacity=".85"/><rect x="546" y="326" width="42" height="52" fill="url(#win)" opacity=".6"/></g>' +
    /* radio */
    '<g><rect x="688" y="215" width="236" height="195" fill="#37415f"/><path d="M674 222 L806 162 L938 222Z" fill="#20264a"/>' +
    '<rect x="712" y="232" width="188" height="42" rx="8" fill="#3d1020"/><text x="806" y="261" text-anchor="middle" font-family="Georgia" font-size="25" fill="#ff8296" class="signGlow">RADIO · 98.1</text>' +
    '<path d="M806 162 L806 62 M766 96 h80 M782 76 h48" stroke="#9fb4ff" stroke-width="5"/><circle cx="806" cy="56" r="8" fill="#ff5d73" class="signGlow"/>' +
    '<rect x="718" y="300" width="62" height="62" fill="#141c42"/><rect x="824" y="300" width="62" height="110" fill="#17122c"/><circle cx="836" cy="358" r="4" fill="#ffd977"/></g>' +
    '<rect y="405" width="960" height="135" fill="#1a1f3d"/><path d="M0 430 Q480 398 960 430 L960 540 L0 540Z" fill="#232950"/>' +
    '<path d="M90 540 L420 438 L560 438 L900 540Z" fill="#2c3464" opacity=".65"/>' +
    /* fuente */
    '<g><ellipse cx="480" cy="478" rx="128" ry="30" fill="#101737"/><ellipse cx="480" cy="468" rx="118" ry="27" fill="#2e6f8e"/><ellipse cx="480" cy="464" rx="92" ry="19" fill="#57b6cf" opacity=".75"/>' +
    '<rect x="466" y="404" width="28" height="62" fill="#4b557e"/><ellipse cx="480" cy="404" rx="42" ry="12" fill="#5d6b9c"/>' +
    '<path d="M480 368 Q452 392 438 420 M480 368 Q480 396 480 424 M480 368 Q510 392 524 420" stroke="#bfe9ff" stroke-width="4" fill="none" opacity=".8"/>' +
    '<circle cx="438" cy="462" r="7" fill="#ffd977"/><circle cx="438" cy="462" r="3" fill="#fff2bd"/></g>' +
    /* coche */
    '<g><path d="M52 452 Q66 410 128 402 L176 372 Q238 364 274 402 Q316 410 320 446 L314 470 L58 470Z" fill="#7e2f3d"/>' +
    '<path d="M132 402 L178 378 L232 378 L262 402Z" fill="#bfe0ef"/><rect x="196" y="376" width="7" height="28" fill="#571f2a"/>' +
    '<circle cx="112" cy="470" r="25" fill="#11142a"/><circle cx="112" cy="470" r="11" fill="#9aa7c9"/><circle cx="262" cy="470" r="25" fill="#11142a"/><circle cx="262" cy="470" r="11" fill="#9aa7c9"/>' +
    '<rect x="292" y="430" width="24" height="13" rx="5" fill="#ffe9a8"/></g>' +
    lamp(300, 292) + lamp(640, 292) +
    person(690, 356, .92, '#2e6f6a', '#c98a5e', '#241a16', '<rect x="-30" y="34" width="28" height="20" rx="4" fill="#1c1c28"/><circle cx="-16" cy="44" r="7" fill="#8fd8ff"/><rect x="-24" y="14" width="48" height="9" rx="4" fill="#e8dcc0"/>') +
    '<g><rect x="742" y="452" width="74" height="42" rx="8" fill="#22263d"/><circle cx="764" cy="473" r="11" fill="#0d1024" stroke="#ffd977" stroke-width="3"/><circle cx="796" cy="473" r="11" fill="#0d1024" stroke="#ffd977" stroke-width="3"/></g>' +
    '</svg>';

  var shelf = function (x, y) {
    var s = '<rect x="' + x + '" y="' + y + '" width="210" height="12" fill="#5a3a28"/>';
    var cols = ['#d94f4f', '#e9b44c', '#4fae7a', '#4f7fd9', '#b45fd9', '#e97b4c'];
    for (var j = 0; j < 6; j++) s += '<rect x="' + (x + 8 + j * 34) + '" y="' + (y - 38) + '" width="25" height="38" rx="4" fill="' + cols[j] + '"/><rect x="' + (x + 12 + j * 34) + '" y="' + (y - 28) + '" width="17" height="12" fill="#fff3d6" opacity=".85"/>';
    return s;
  };
  var tiendaArt = '<svg viewBox="0 0 960 540" preserveAspectRatio="none" role="img" aria-label="Interior de la tiendita">' + defs +
    '<rect width="960" height="540" fill="url(#warm)"/><rect y="420" width="960" height="120" fill="#2b1d18"/>' +
    '<path d="M0 420 h960 M80 540 L300 420 M880 540 L660 420" stroke="#00000055" stroke-width="5"/>' +
    '<rect x="70" y="58" width="820" height="58" rx="12" fill="#173d35"/><text x="480" y="97" text-anchor="middle" font-family="Georgia" font-size="34" fill="#ffe9a8">Abarrotes Carmen · “Fíado con confianza”</text>' +
    shelf(70, 205) + shelf(70, 300) + shelf(680, 205) + shelf(680, 300) +
    '<g><rect x="706" y="132" width="150" height="44" rx="8" fill="#101737"/><text x="781" y="161" text-anchor="middle" font-size="24" fill="#ffd977">PILAS</text>' +
    '<rect x="730" y="176" width="18" height="34" rx="4" fill="#e9b44c"/><rect x="758" y="176" width="18" height="34" rx="4" fill="#222"/><rect x="786" y="176" width="18" height="34" rx="4" fill="#e9b44c"/></g>' +
    '<circle cx="480" cy="150" r="72" fill="url(#glow)"/><path d="M480 116 v34" stroke="#111" stroke-width="5"/><path d="M448 182 h64 l-14 -32 h-36Z" fill="#b33a48"/><circle cx="480" cy="188" r="12" fill="#ffe9a8"/>' +
    person(480, 238, 1.05, '#8e4a6e', '#d9a06b', '#3a241c', '<circle cx="0" cy="-42" r="14" fill="#3a241c"/><path d="M-20 30 h40 l6 78 h-52Z" fill="#f1e3c8"/>') +
    '<rect x="300" y="382" width="360" height="76" rx="10" fill="#6e4a2e"/><rect x="286" y="368" width="388" height="24" rx="8" fill="#8a5f3a"/>' +
    '<rect x="356" y="330" width="58" height="40" rx="6" fill="#22263d"/><rect x="366" y="318" width="38" height="18" fill="#bfe9c9"/><text x="385" y="356" text-anchor="middle" fill="#ffd977" font-size="20">$</text>' +
    '<g fill="#e97b9c"><circle cx="560" cy="352" r="13"/><circle cx="592" cy="352" r="13" fill="#7fd0ff"/><circle cx="624" cy="352" r="13" fill="#ffe066"/></g>' +
    '<rect x="52" y="392" width="92" height="108" fill="#241832"/><text x="98" y="382" text-anchor="middle" fill="#ffe9a8" font-size="19">SALIDA</text>' +
    '</svg>';

  var hotelArt = '<svg viewBox="0 0 960 540" preserveAspectRatio="none" role="img" aria-label="Recepción del hotel">' + defs +
    '<rect width="960" height="540" fill="#241d3d"/><rect y="428" width="960" height="112" fill="#17122c"/>' +
    '<path d="M0 90 h960 M0 428 h960" stroke="#ffd97733" stroke-width="4"/>' +
    '<rect x="330" y="48" width="300" height="56" rx="12" fill="#101737"/><text x="480" y="86" text-anchor="middle" font-family="Georgia" font-size="32" letter-spacing="4" fill="#ff9db0" class="signGlow">HOTEL JACINTO</text>' +
    '<g><rect x="92" y="150" width="190" height="150" rx="10" fill="#3a2a20"/><text x="187" y="180" text-anchor="middle" fill="#ffe9a8" font-size="20">LLAVES</text>';
  for (var k = 0; k < 8; k++) hotelArt += '<circle cx="' + (122 + (k % 4) * 44) + '" cy="' + (214 + Math.floor(k / 4) * 52) + '" r="9" fill="none" stroke="#ffd977" stroke-width="4"/><rect x="' + (119 + (k % 4) * 44) + '" y="' + (222 + Math.floor(k / 4) * 52) + '" width="6" height="18" fill="#ffd977"/>';
  hotelArt += '</g>' +
    '<g><path d="M760 428 L760 330 h52 v-42 h52 v-42 h52 v182Z" fill="#33284f"/><path d="M760 330 h52 M812 288 h52 M864 246 h52" stroke="#ffd97766" stroke-width="5"/>' +
    '<rect x="806" y="150" width="92" height="74" fill="url(#win)" opacity=".75"/></g>' +
    '<circle cx="480" cy="168" r="86" fill="url(#glow)"/><path d="M448 196 h64 l-14 -34 h-36Z" fill="#7e2f3d"/><circle cx="480" cy="202" r="12" fill="#ffe9a8"/>' +
    person(480, 246, 1.05, '#31456e', '#b97a4e', '#17120f', '<path d="M-16 2 Q0 16 16 2 L12 18 Q0 24 -12 18Z" fill="#17120f"/><path d="M-8 24 h16 l-8 34Z" fill="#f1e3c8"/><path d="M-4 30 h8 l-4 22Z" fill="#b33a48"/>') +
    '<rect x="292" y="392" width="376" height="82" rx="10" fill="#4a3226"/><rect x="278" y="376" width="404" height="26" rx="8" fill="#6e4a2e"/>' +
    '<g transform="rotate(-5 390 366)"><rect x="340" y="338" width="104" height="56" rx="5" fill="#f1e3c8"/><path d="M354 354 h76 M354 368 h62 M354 382 h70" stroke="#6b5a44" stroke-width="4"/></g>' +
    '<circle cx="590" cy="362" r="17" fill="#ffd977"/><rect x="566" y="376" width="48" height="8" rx="4" fill="#8a6a20"/>' +
    '<rect x="52" y="392" width="92" height="108" fill="#120e26"/><text x="98" y="382" text-anchor="middle" fill="#ffe9a8" font-size="19">SALIDA</text>' +
    '</svg>';

  var radioArt = '<svg viewBox="0 0 960 540" preserveAspectRatio="none" role="img" aria-label="Interior de la estación de radio">' + defs +
    '<rect width="960" height="540" fill="#141a33"/><rect y="430" width="960" height="110" fill="#0d1126"/>' +
    '<rect x="66" y="64" width="300" height="190" rx="12" fill="#0a1030" stroke="#ffffff2c"/>' +
    '<circle cx="310" cy="104" r="24" fill="#f7ead0"/><path d="M66 220 L150 168 L230 214 L310 176 L366 214 L366 254 L66 254Z" fill="#1d2a5e"/>' +
    '<rect x="590" y="58" width="280" height="76" rx="14" fill="#2b0d18"/><text x="730" y="108" text-anchor="middle" font-family="Georgia" font-size="42" letter-spacing="5" fill="#ff5d73" class="signGlow">AL AIRE</text>' +
    '<g fill="#26336b"><rect x="430" y="76" width="26" height="150" rx="8"/><rect x="466" y="76" width="26" height="150" rx="8"/><rect x="502" y="76" width="26" height="150" rx="8"/></g>' +
    '<rect x="120" y="348" width="720" height="96" rx="16" fill="#26305a"/><rect x="104" y="330" width="752" height="30" rx="10" fill="#37457c"/>' +
    '<g><rect x="168" y="278" width="250" height="72" rx="12" fill="#101737"/>';
  for (var m = 0; m < 7; m++) radioArt += '<rect x="' + (188 + m * 32) + '" y="' + (330 - ((m * 17) % 38)) + '" width="18" height="' + (14 + ((m * 17) % 38)) + '" fill="' + (m > 4 ? '#ff5d73' : '#57d38c') + '"/>';
  radioArt += '</g>' +
    '<g><path d="M650 348 L650 250" stroke="#111" stroke-width="10"/><circle cx="650" cy="226" r="34" fill="#22263d"/><path d="M624 210 h52 M620 226 h60 M624 242 h52" stroke="#9fb4ff" stroke-width="4"/><circle cx="650" cy="226" r="46" fill="none" stroke="#ffd977" stroke-width="5" opacity=".75"/></g>' +
    '<g><rect x="470" y="392" width="118" height="42" rx="8" fill="#0d1024"/><circle cx="500" cy="413" r="13" fill="none" stroke="#ffd977" stroke-width="4"/><circle cx="558" cy="413" r="13" fill="none" stroke="#ffd977" stroke-width="4"/><rect x="516" y="404" width="26" height="18" fill="#f1e3c8"/></g>' +
    '<rect x="52" y="392" width="92" height="108" fill="#080d24"/><text x="98" y="382" text-anchor="middle" fill="#ffe9a8" font-size="19">SALIDA</text>' +
    '<text x="480" y="306" text-anchor="middle" fill="#cfe0ff" font-family="Georgia" font-size="23" font-style="italic">Radio San Jacinto · 98.1 FM</text>' +
    '</svg>';

  window.STORY = {
    items: {
      moneda: { name: 'moneda de diez pesos', icon: '🪙' },
      linterna: { name: 'linterna sin pilas', icon: '🔦' },
      pilas: { name: 'pilas', icon: '🔋' },
      linternaOk: { name: 'linterna funcionando', icon: '🔦' },
      recibo: { name: 'recibo del hotel', icon: '🧾' },
      llave: { name: 'llave de la radio', icon: '🗝️' },
      casete: { name: 'casete sin etiqueta', icon: '📼' }
    },
    scenes: {
      plaza: { name: 'Plaza principal · 11:47 p. m.', art: plazaArt, hotspots: [
        { id: 'tiendaDoor', label: 'tiendita', x: 5, y: 34, w: 20, h: 40, walk: 18 },
        { id: 'hotelDoor', label: 'hotel', x: 40, y: 28, w: 20, h: 46, walk: 50 },
        { id: 'radioDoor', label: 'puerta de la radio', x: 82, y: 48, w: 15, h: 28, walk: 84 },
        { id: 'coche', label: 'mi coche', x: 4, y: 66, w: 30, h: 24, walk: 24 },
        { id: 'fuente', label: 'fuente', x: 37, y: 68, w: 26, h: 24, walk: 46 },
        { id: 'tomas', label: 'Tomás', x: 66, y: 58, w: 13, h: 34, walk: 63 },
        { id: 'grabadora', label: 'grabadora de Tomás', x: 76, y: 80, w: 11, h: 14, walk: 72 }
      ]},
      tienda: { name: 'Abarrotes Carmen', art: tiendaArt, hotspots: [
        { id: 'salida', label: 'salida a la plaza', x: 3, y: 68, w: 13, h: 28, walk: 14 },
        { id: 'dulces', label: 'dulces', x: 6, y: 24, w: 24, h: 36, walk: 24 },
        { id: 'carmen', label: 'Doña Carmen', x: 42, y: 38, w: 16, h: 38, walk: 42 },
        { id: 'pilasShelf', label: 'pilas', x: 70, y: 20, w: 20, h: 22, walk: 72 },
        { id: 'mostrador', label: 'mostrador', x: 31, y: 66, w: 38, h: 22, walk: 50 }
      ]},
      hotel: { name: 'Hotel Jacinto · recepción', art: hotelArt, hotspots: [
        { id: 'salida', label: 'salida a la plaza', x: 3, y: 68, w: 13, h: 28, walk: 14 },
        { id: 'llaves', label: 'tablero de llaves', x: 8, y: 25, w: 22, h: 30, walk: 26 },
        { id: 'beto', label: 'Beto', x: 42, y: 40, w: 16, h: 38, walk: 42 },
        { id: 'registro', label: 'libro de registro', x: 33, y: 58, w: 16, h: 18, walk: 40 },
        { id: 'escalera', label: 'escalera', x: 78, y: 38, w: 20, h: 42, walk: 76 }
      ]},
      radio: { name: 'Radio San Jacinto · cabina', art: radioArt, hotspots: [
        { id: 'salida', label: 'salida a la plaza', x: 3, y: 68, w: 13, h: 28, walk: 14 },
        { id: 'ventana', label: 'ventana', x: 6, y: 10, w: 33, h: 38, walk: 26 },
        { id: 'consola', label: 'consola de audio', x: 16, y: 48, w: 30, h: 22, walk: 34 },
        { id: 'microfono', label: 'micrófono', x: 61, y: 34, w: 13, h: 34, walk: 60 },
        { id: 'escritorio', label: 'debajo del escritorio', x: 46, y: 68, w: 20, h: 20, walk: 52 }
      ]}
    }
  };
})();
