// Картинки пазла из css/art/<id>.webp. Встроенные SVG-сцены 400 × 300
// видны, пока иллюстрация загружается или если она недоступна.
//
// Сцена делится на 4 × 3 детали по 100 × 100. Шесть частей по две соседние
// детали (200 × 100) идут слева направо, сверху вниз; у каждой свой предмет,
// и он лежит на обеих деталях — поэтому пробел заметен и понятен.
// Идентификаторы градиентов начинаются с pzg-, чтобы не пересечься со страницей.
(() => {
  const cloud = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse rx="20" ry="9"/><circle cx="-8" cy="-7" r="9"/><circle cx="6" cy="-9" r="11"/></g>`;
  const tulip = (x, y, color) => `<path d="M${x} ${y}v22" stroke="#3f8a4a" stroke-width="3"/><path d="M${x} ${y + 17}q-9-3-9-12q9 2 9 12q0-10 9-12q0 9-9 12" fill="#4f9d58"/><path d="M${x - 7} ${y - 9}l4 4 3-6 3 6 4-4v8q-7 8-14 0z" fill="${color}"/>`;
  const weed = (x, y, h, color) => `<path d="M${x} ${y}q-12-${h / 4} 0-${h / 2}t0-${h / 2}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>`;
  const bubbles = list => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff30" stroke="#ffffffa0"/>`).join('');
  const stars = list => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d0"/>`).join('');

  const castle = `
    <linearGradient id="pzg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f5"/><stop offset="1" stop-color="#fdeccb"/></linearGradient>
    <rect width="400" height="215" fill="url(#pzg-sky)"/>
    ${cloud(32, 34)}${cloud(172, 78, .9)}${cloud(232, 76, 1.1)}${cloud(372, 26, .9)}
    <path d="M78 66L90 86M122 66L110 86" stroke="#7a5a3c" stroke-width="2"/>
    <ellipse cx="100" cy="42" rx="33" ry="35" fill="#ee6a5f"/><ellipse cx="100" cy="42" rx="20" ry="35" fill="#ffd166"/><ellipse cx="100" cy="42" rx="8" ry="35" fill="#ee6a5f"/>
    <rect x="89" y="84" width="22" height="13" rx="3" fill="#a8713f"/>
    <g stroke="#ffb42e" stroke-width="5" stroke-linecap="round"><path d="M300 5v7M300 80v7M259 46h7M334 46h7M271 17l5 5M324 70l5 5M271 75l5-5M324 22l5-5"/></g>
    <circle cx="300" cy="46" r="26" fill="#ffd23f"/><path d="M289 50q11 11 22 0" fill="none" stroke="#c8842a" stroke-width="3" stroke-linecap="round"/><circle cx="291" cy="41" r="3" fill="#c8842a"/><circle cx="309" cy="41" r="3" fill="#c8842a"/>
    <path d="M356 66q6-8 12 0q6-8 12 0M212 28q5-7 10 0q5-7 10 0" fill="none" stroke="#5b6d86" stroke-width="3" stroke-linecap="round"/>
    <path d="M195 212L262 112L315 212z" fill="#8a94b8"/><path d="M262 112l-21 31 12-5 9 9 9-10 9 4z" fill="#fff"/>
    <path d="M262 212L332 103L400 206V212z" fill="#6f7aa3"/><path d="M332 103l-21 33 12-4 9 9 9-10 12 5z" fill="#fff"/>
    <path d="M0 205Q100 186 200 204T400 200V300H0z" fill="#8ccf6c"/>
    <g fill="#d9c7ea" stroke="#9a83b8" stroke-width="2">
      <rect x="45" y="146" width="110" height="60"/><rect x="33" y="130" width="28" height="77"/><rect x="139" y="130" width="28" height="77"/><rect x="82" y="122" width="36" height="84"/>
    </g>
    <path d="M27 131l20-26 20 26zM133 131l20-26 20 26zM76 123l24-22 24 22z" fill="#7a5bb0"/>
    <path d="M47 105V93l14 5-14 5M153 105V93l14 5-14 5" fill="#ee6a5f" stroke="#7a5a3c" stroke-width="1.5"/>
    <path d="M88 207v-22q12-17 24 0v22z" fill="#7d5533"/><g fill="#ffe08a"><rect x="42" y="142" width="9" height="14" rx="4"/><rect x="148" y="142" width="9" height="14" rx="4"/><circle cx="100" cy="146" r="8"/><rect x="66" y="162" width="9" height="13" rx="3"/><rect x="125" y="162" width="9" height="13" rx="3"/></g>
    <path d="M88 207h24q-6 36 18 93H78q-6-50 10-93" fill="#efd9a5"/>
    ${tulip(22, 236, '#ee6a5f')}${tulip(50, 262, '#ffd23f')}${tulip(66, 228, '#d779c4')}${tulip(20, 274, '#ffffff')}${tulip(140, 232, '#ffd23f')}${tulip(162, 262, '#ee6a5f')}${tulip(184, 234, '#ffffff')}${tulip(142, 274, '#d779c4')}
    <ellipse cx="302" cy="254" rx="92" ry="39" fill="#e8d59c"/><ellipse cx="302" cy="254" rx="86" ry="34" fill="#58b5e0"/>
    <path d="M232 262h20M340 272h24M262 278h18M352 246h16" stroke="#c7ecfb" stroke-width="3" stroke-linecap="round"/>
    <path d="M300 214v36" stroke="#7a5a3c" stroke-width="4"/><path d="M304 214l28 32h-28z" fill="#fff"/><path d="M296 220l-22 26h22z" fill="#ee6a5f"/><path d="M264 250h76l-12 15h-51z" fill="#a8713f"/>
    <path d="M392 236v40M384 244v32M212 240v34" stroke="#3f8a4a" stroke-width="3"/><path d="M392 230v14M384 238v14M212 234v14" stroke="#8a5a35" stroke-width="7" stroke-linecap="round"/>`;

  const sea = `
    <linearGradient id="pzg-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd0e8"/><stop offset="1" stop-color="#1f5f98"/></linearGradient>
    <rect width="400" height="300" fill="url(#pzg-sea)"/>
    <path d="M210 20L160 300h60L250 20zM330 20L330 300h50L372 20z" fill="#ffffff12"/>
    <rect width="400" height="22" fill="#ffe9c4"/><path d="M0 20q12.500-9 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0V30H0z" fill="#6fd0e8"/>
    <path d="M48 13h104l-16 27H66z" fill="#c4533f"/><path d="M52 20h96" stroke="#ffe08a" stroke-width="4"/><rect x="84" y="2" width="34" height="12" fill="#fff"/><rect x="90" y="5" width="7" height="6" fill="#4b88b5"/><rect x="104" y="5" width="7" height="6" fill="#4b88b5"/>
    <path d="M100 40v44" stroke="#33485f" stroke-width="3" stroke-dasharray="6 3"/><path d="M100 60v32M88 68h24M80 78q4 16 20 16t20-16" fill="none" stroke="#33485f" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="58" r="5" fill="none" stroke="#33485f" stroke-width="4"/>
    <g fill="#7cc26a"><ellipse cx="262" cy="79" rx="20" ry="8" transform="rotate(-35 262 79)"/><ellipse cx="326" cy="82" rx="20" ry="8" transform="rotate(35 326 82)"/><path d="M256 60l-16 9 20 3z"/><circle cx="350" cy="52" r="15"/></g>
    <path d="M252 66q46-62 92 0z" fill="#4a8d4d"/><path d="M280 62l8-19h20l8 19zM264 63l12-14M332 63l-12-14" fill="#8fce7c" stroke="#8fce7c" stroke-width="3"/><circle cx="354" cy="48" r="3" fill="#24394a"/><path d="M351 58q6 3 10-1" fill="none" stroke="#24394a" stroke-width="2"/>
    <path d="M56 150L22 126v48z" fill="#f28b30"/><path d="M84 122q18-23 38 0zM88 178q14 16 30 1z" fill="#e2711d"/><ellipse cx="104" cy="150" rx="55" ry="32" fill="#f9973e"/>
    <path d="M118 119q-9 31 0 62l13-4q-8-27 0-54zM76 123q-8 27 0 54l12 4q-8-31 0-62z" fill="#fff"/><circle cx="141" cy="143" r="6" fill="#fff"/><circle cx="142" cy="143" r="3.500" fill="#24394a"/><path d="M143 160q7 0 11-5" fill="none" stroke="#a84c12" stroke-width="3" stroke-linecap="round"/>
    <g fill="none" stroke="#b05fb8" stroke-width="12" stroke-linecap="round"><path d="M270 162q-22 6-32 24M280 172q-14 12-14 24M294 175q-4 12 0 22M306 175q4 12 0 22M320 172q14 12 14 24M330 162q22 6 34 24"/></g>
    <path d="M262 164q-8-58 38-58t38 58q-38 26-76 0" fill="#c678cd"/><circle cx="286" cy="142" r="9" fill="#fff"/><circle cx="314" cy="142" r="9" fill="#fff"/><circle cx="288" cy="143" r="4" fill="#24394a"/><circle cx="312" cy="143" r="4" fill="#24394a"/><path d="M289 160q11 9 22 0" fill="none" stroke="#6f3578" stroke-width="3" stroke-linecap="round"/>
    <path d="M0 262Q90 240 200 262T400 256V300H0z" fill="#f1d89a"/>
    ${weed(14, 268, 74, '#2f9c78')}${weed(34, 276, 50, '#56b870')}${weed(186, 270, 64, '#2f9c78')}${weed(212, 272, 56, '#56b870')}${weed(388, 266, 84, '#2f9c78')}
    <path d="M56 236q0-28 44-28t44 28z" fill="#9b5f30"/><path d="M62 230q38 16 76 0l-6 14H68z" fill="#ffd23f"/><g fill="#fff3b0"><circle cx="82" cy="233" r="5"/><circle cx="104" cy="236" r="5"/><circle cx="122" cy="232" r="4"/></g><rect x="54" y="240" width="92" height="40" rx="4" fill="#b87439"/><path d="M54 254h92M74 240v40M126 240v40" stroke="#7a4a22" stroke-width="4"/><rect x="92" y="246" width="16" height="18" rx="3" fill="#ffd23f"/>
    <g stroke="#d2493d" stroke-width="6" fill="none" stroke-linecap="round"><path d="M268 262l-18 10M270 270l-14 14M332 262l18 10M330 270l14 14M272 250l-18-14M328 250l18-14"/></g><path d="M244 236a13 13 0 1 1 18-8l-10-4z" fill="#ee6a5f"/><path d="M356 236a13 13 0 1 0-18-8l10-4z" fill="#ee6a5f"/>
    <ellipse cx="300" cy="262" rx="35" ry="22" fill="#ee6a5f"/><path d="M290 244v-10M310 244v-10" stroke="#d2493d" stroke-width="4"/><circle cx="290" cy="232" r="6" fill="#fff"/><circle cx="310" cy="232" r="6" fill="#fff"/><circle cx="290" cy="232" r="3" fill="#24394a"/><circle cx="310" cy="232" r="3" fill="#24394a"/><path d="M290 266q10 8 20 0" fill="none" stroke="#8d2a22" stroke-width="3" stroke-linecap="round"/>
    ${bubbles([[22, 60, 6], [34, 90, 4], [166, 66, 7], [178, 48, 4], [222, 46, 6], [382, 84, 7], [374, 104, 4], [172, 130, 6], [184, 112, 4], [226, 130, 7], [380, 144, 6], [20, 206, 4], [168, 214, 5], [230, 214, 4], [370, 212, 5]])}`;

  const space = `
    <linearGradient id="pzg-space" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17204f"/><stop offset="1" stop-color="#5b3576"/></linearGradient>
    <rect width="400" height="300" fill="url(#pzg-space)"/>
    ${stars([[14, 18, 2], [38, 82, 1.6], [58, 14, 1.4], [176, 20, 2.2], [188, 88, 1.5], [150, 92, 1.8], [214, 22, 2], [230, 90, 1.5], [388, 18, 2], [372, 92, 1.8], [12, 124, 1.8], [24, 188, 2.2], [176, 116, 1.6], [190, 178, 2], [214, 124, 2.2], [226, 190, 1.6], [384, 126, 1.8], [390, 184, 2.2], [130, 196, 1.5], [212, 212, 1.7], [388, 222, 2], [16, 220, 1.7], [186, 214, 1.5]])}
    <path d="M52 38L10 28l20 22-20 22 42-10z" fill="#ff9f1c"/><path d="M52 43L28 39l10 11-10 11 24-4z" fill="#ffe08a"/>
    <path d="M62 34L44 12h32l18 18zM62 66L44 88h32l18-18z" fill="#ee6a5f"/><path d="M50 32h72q42 2 60 18q-18 16-60 18H50z" fill="#eef1fb"/><path d="M148 36q22 5 34 14q-12 9-34 14q9-14 0-28" fill="#ee6a5f"/><circle cx="124" cy="50" r="11" fill="#58b5e0" stroke="#7b88ad" stroke-width="4"/><circle cx="90" cy="50" r="7" fill="#58b5e0" stroke="#7b88ad" stroke-width="3"/>
    <ellipse cx="300" cy="50" rx="72" ry="16" transform="rotate(-14 300 50)" fill="none" stroke="#f3d9a0" stroke-width="7"/><circle cx="300" cy="50" r="33" fill="#e79a54"/><path d="M269 38q31 10 62 0M267 52q33 11 66 0M273 68q27 8 54 0" fill="none" stroke="#c97a38" stroke-width="5"/><path d="M230 67q8 13 78-3t62-32" fill="none" stroke="#f3d9a0" stroke-width="7" stroke-linecap="round"/>
    <path d="M128 132L18 104l84 40L22 150l82 14L38 192l94-22z" fill="#7fd6ea" opacity=".75"/><path d="M130 140L62 128l52 22-44 14 62-2z" fill="#e2fbff"/><circle cx="142" cy="152" r="23" fill="#c9f3fb"/><circle cx="135" cy="146" r="6" fill="#8fd3e4"/><circle cx="150" cy="160" r="4" fill="#8fd3e4"/><circle cx="150" cy="142" r="3" fill="#8fd3e4"/>
    <circle cx="300" cy="150" r="42" fill="#4aa3e0"/><path d="M268 124q14-14 30-14q4 10-6 14q12 6 2 16t-10 22q-16-6-16-20-8-6 0-18M312 132q16-8 24 4 6 14 2 24-10 14-18 2-2-10-10-14-4-10 2-16M288 176q14-6 24 4-6 10-18 10z" fill="#6cc070"/><path d="M262 140q18-6 34 0M306 176q16-5 30-3" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8" fill="none"/>
    <path d="M0 262Q100 236 200 258T400 250V300H0z" fill="#c9c4d8"/><g fill="#a9a2be"><ellipse cx="30" cy="282" rx="17" ry="6"/><ellipse cx="172" cy="276" rx="16" ry="6"/><ellipse cx="236" cy="284" rx="19" ry="6"/><ellipse cx="372" cy="274" rx="17" ry="6"/></g>
    <path d="M132 226v-18" stroke="#eef1fb" stroke-width="4"/><path d="M118 204q14 12 28 0z" fill="#eef1fb"/><circle cx="132" cy="201" r="3" fill="#ee6a5f"/><rect x="52" y="226" width="96" height="30" rx="9" fill="#ffd23f"/><rect x="66" y="210" width="42" height="20" rx="6" fill="#58b5e0" stroke="#eef1fb" stroke-width="4"/><path d="M60 242h80" stroke="#d99a1c" stroke-width="4"/><g fill="#3a3658" stroke="#8d86ab" stroke-width="5"><circle cx="70" cy="264" r="13"/><circle cx="100" cy="266" r="13"/><circle cx="130" cy="264" r="13"/></g>
    <path d="M268 250L252 288h96l-16-38z" fill="#a7f07a" opacity=".45"/><path d="M272 232q0-32 28-32t28 32z" fill="#bfeefb" opacity=".9"/><ellipse cx="300" cy="222" rx="13" ry="15" fill="#7fd36b"/><ellipse cx="295" cy="219" rx="3" ry="5" fill="#20304a"/><ellipse cx="305" cy="219" rx="3" ry="5" fill="#20304a"/><path d="M295 229q5 4 10 0" fill="none" stroke="#20304a" stroke-width="2"/><ellipse cx="300" cy="240" rx="60" ry="15" fill="#b9a5f2"/><ellipse cx="300" cy="235" rx="44" ry="8" fill="#d8ccfb"/><g fill="#ffd23f"><circle cx="258" cy="243" r="4"/><circle cx="286" cy="248" r="4"/><circle cx="314" cy="248" r="4"/><circle cx="342" cy="243" r="4"/></g>`;

  window.PUZZLE_PICTURES = [
    {id: 'castle', name: 'Замок у озера', svg: castle,
      zones: [['🎈', 'Воздушный шар'], ['☀️', 'Солнце'], ['🏰', 'Замок'], ['⛰️', 'Горы'], ['🌷', 'Цветы'], ['⛵', 'Парусник']]},
    {id: 'sea', name: 'Подводный мир', svg: sea,
      zones: [['⚓', 'Корабль с якорем'], ['🐢', 'Черепаха'], ['🐠', 'Рыбка'], ['🐙', 'Осьминог'], ['💰', 'Сундук с кладом'], ['🦀', 'Краб']]},
    {id: 'space', name: 'Космическое путешествие', svg: space,
      zones: [['🚀', 'Ракета'], ['🪐', 'Планета с кольцом'], ['☄️', 'Комета'], ['🌍', 'Земля'], ['🚙', 'Луноход'], ['🛸', 'Летающая тарелка']]},
  ];
})();
