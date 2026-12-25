// Ракета: тема — деталь ракеты, верный ответ — болт. Сколько болтов, такая и
// высота полёта. Слабые детали чинят другими задачами и запускают ракету снова.
(() => {
  const TOTAL = Mixed.TOTAL, STEP = 110, FLIGHT = 3600;
  const {plural} = Mixed;
  const bolts = n => `${n} ${plural(n, 'болт', 'болта', 'болтов')}`;

  // Соседние части стыкуются по одному контуру. Та же геометрия идёт в чертёж.
  const wing = (side, name, icon) => {
    const x = 80 + side * 30;
    return {name, icon, path: `M${x} 146q${side*43} 30 ${side*36} 90l${-side*36}-24Z`,
      bolts: [[x + side*8, 177], [x + side*8, 205]], paint: 'red',
      art: `<g transform="translate(${x} 146) scale(${side} 1)">
        <path d="M1 54L34 68L36 79L1 64Z" fill="#ffb535"/>
        <path d="M7 10Q25 28 28 52" stroke="#ffb095" stroke-width="3" stroke-linecap="round" fill="none"/>
      </g>`};
  };
  const PARTS = [
    {icon: '🔺', name: 'Нос', path: 'M50 74Q51 35 80 10Q109 35 110 74Z', bolts: [[61, 65], [99, 65]], paint: 'red',
      art: `<path d="M63 51Q65 37 78 24" fill="none" stroke="#ffd3aa" stroke-width="5" stroke-linecap="round"/>
        <path d="M51 71H109" stroke="#ffbf43" stroke-width="4"/>`},
    {icon: '👩‍🚀', name: 'Кабина', path: 'M50 74h60q5 30 0 62H50q-5-32 0-62Z', bolts: [[57, 82], [103, 82]], paint: 'ivory',
      art: `<circle cx="80" cy="106" r="23" fill="#d18425" stroke="#7d4022" stroke-width="2"/>
        <circle cx="80" cy="105" r="20" fill="#1e3969" stroke="#ffda71" stroke-width="3"/>
        <circle cx="80" cy="108" r="14" fill="#fff2d6"/><circle cx="80" cy="109" r="11.5" fill="#fcb476"/>
        <path d="M68 107Q68 93 81 96Q93 95 92 106Q83 104 82 100Q77 106 68 107" fill="#72362b"/>
        <g fill="#28203b"><circle cx="76" cy="109" r="1.8"/><circle cx="84" cy="109" r="1.8"/></g>
        <path d="M77 114q3 4 6 0" fill="none" stroke="#9b4239" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M65 103Q66 95 75 92" fill="none" stroke="#fff9" stroke-width="3" stroke-linecap="round"/>`},
    {icon: '⛽', name: 'Топливный бак', path: 'M50 136h60v76H50Z', bolts: [[58, 145], [102, 145]], paint: 'ivory',
      art: `<path d="M50 156H110V174L80 187L50 174Z" fill="#c72b28"/>
        <path d="M50 168L80 180L110 168" fill="none" stroke="#ffca54" stroke-width="5"/>
        <path d="M80 151L84 160L94 161L87 168L88 177L80 172L72 177L73 168L66 161L76 160Z" fill="#ffe998" stroke="#a35925"/>
        <path d="M67 194H93M67 200H93" stroke="#575578" stroke-width="3" stroke-linecap="round"/>
        <path d="M50 209H110" stroke="#d88a2e" stroke-width="5"/>`},
    wing(-1, 'Левое крыло', '⬅️'), wing(1, 'Правое крыло', '➡️'),
    {icon: '🔥', name: 'Двигатель', path: 'M60 212H100L112 244H48Z', bolts: [[66, 221], [94, 221]], paint: 'steel',
      art: '<path d="M55 231H105M52 238H108" stroke="#2b2949" stroke-width="4"/><path d="M49 243H111" stroke="#ffb02d" stroke-width="4"/>'},
  ];

  // Высота, результат полёта, подсказка о следующей цели, подпись на маршруте.
  const SIGHTS = [
    [2, 'Ракета поднялась до облаков', 'До облаков', 'Облака'], [4, 'Ракета догнала самолёт', 'До самолёта', 'Самолёт'], [6, 'Ракета долетела до спутника', 'До спутника', 'Спутник'],
    [8, 'Ракета долетела до Луны', 'До Луны', 'Луна'], [10, 'Ракета долетела до Марса', 'До Марса', 'Марс'], [12, 'Ракета долетела до Сатурна', 'До Сатурна', 'Сатурн'],
  ];

  /** Деталь по её болтам: статусы двух задач темы. */
  function partSvg(part, statuses, prefix) {
    const drawn = statuses.includes('won'), lost = statuses.includes('lost');
    const state = drawn ? lost ? 'rk-weak' : 'rk-on' : lost ? 'rk-off' : 'rk-plan';
    const sorted = [...statuses].sort((a,b) => (b === 'won') - (a === 'won'));
    const body = drawn
      ? `<path d="${part.path}" fill="url(#${prefix}-${part.paint})" stroke="#4c2842" stroke-width="1.8"/>${part.art}`
      : `<path class="rk-outline" d="${part.path}"/>`;
    return `<g class="${state}">${body}${part.bolts.map(([x, y], n) => {
      const status = sorted[n];
      if (status === 'waiting') return '';
      return `<g transform="translate(${x} ${y})" class="rk-bolt-${status}">
        ${status === 'won'
          ? '<circle r="5.6" fill="#ffd04d" stroke="#6b351d" stroke-width="1.8"/><path d="M-2 2L2-2" stroke="#733b1b" stroke-width="2" stroke-linecap="round"/>'
          : '<circle r="6.3" fill="#922543" stroke="white" stroke-width="1.7"/><path d="M-3-3L3 3M-3 3L3-3" stroke="white" stroke-width="2"/>'}
      </g>`;
    }).join('')}</g>`;
  }

  // Чертёж над вопросом и сцена полёта могут оставаться в DOM одновременно.
  function rocketSvg(game, prefix) {
    const metal = (name, shade, light, mid, dark) => `<linearGradient id="${prefix}-${name}">
      <stop stop-color="${shade}"/><stop offset=".25" stop-color="${light}"/>
      <stop offset=".58" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;
    return `<defs>${metal('red','#c92334','#ff7552','#f4342c','#941638')}
      ${metal('ivory','#f7a94b','#fff7db','#ffedc5','#baa0a0')}
      ${metal('steel','#343154','#abaac6','#696081','#302e50')}</defs>
      ${PARTS.map((part,z) => partSvg(part, game.pieces.filter(p => p.zone === z).map(p => p.status), prefix)).join('')}`;
  }

  const y = level => 150 - level * STEP;   // на этой высоте предмет оказывается вровень с ракетой
  const orb = (id, light, mid, shade) => `<radialGradient id="${id}" cx=".28" cy=".24" r=".8">
    <stop stop-color="${light}"/><stop offset=".64" stop-color="${mid}"/><stop offset="1" stop-color="${shade}"/></radialGradient>`;
  const cloud = (x, cy, k) => `<g transform="translate(${x} ${cy}) scale(${k})" fill="url(#rk-cloud)">
    <path d="M-40 5Q-39-15-22-12Q-5-50 15-21Q29-22 32-8Q49-8 43 8Q28 20-30 14Q-41 13-40 5Z"/></g>`;
  const WORLD = `
    <defs>${orb('rk-cloud','#fffdeb','#fff1e0','#eda878')}
      ${orb('rk-luna','#fffced','#cecfe5','#6b69a1')}
      ${orb('rk-mars','#ffc271','#ea5638','#762948')}
      ${orb('rk-saturn','#fff68c','#ffab42','#a12b52')}</defs>
    <image href="css/art/sky.webp" x="-76" y="-1330" width="552" height="1656"/>
    ${Array.from({length: TOTAL}, (_, i) => `<g transform="translate(0 ${y(i+1)})">
      <path d="M0-12H22a12 12 0 0 1 0 24H0Z" fill="#10132fc9"/>
      <path d="M0 0H8" stroke="#ffce76" stroke-width="3"/>
      <text x="21" y="5" text-anchor="middle" fill="#fff5da" font-size="13" font-weight="800">${i+1}</text></g>`).join('')}
    <g transform="translate(90 ${y(2)})"><g id="rk-stop-2">${cloud(0, 0, 1.1)}${cloud(23, 12, .65)}</g></g>
    ${cloud(330, y(2) + 26, 1.2)}
    <g transform="translate(324 ${y(4)})"><g id="rk-stop-4" transform="rotate(-12)">
      <path d="M-44-6L-56-29H-44L-24-9M-6-8L-26-31H-10L17-6" fill="#ec4c3a"/>
      <path d="M-47 0Q-43-12-25-12H22Q38-12 48 0Q39 10 20 10H-25Q-42 10-47 0" fill="#fff5d6" stroke="#92505e" stroke-width="2"/>
      <path d="M24-7H36L43-1H27Z" fill="#17375e"/><path d="M-6 2L-29 30H-13L17 2Z" fill="#e53936"/>
      <path d="M-26-3H16" stroke="#17649d" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 11"/>
    </g></g>
    <g transform="translate(99 ${y(6)})"><g id="rk-stop-6" transform="rotate(-18)">
      <path d="M-52-10H-16V10H-52ZM16-10H52V10H16Z" fill="#3561a6" stroke="#c3eaff" stroke-width="3"/>
      <path d="M-52 0H52M-40-10V10M-28-10V10M28-10V10M40-10V10" stroke="#95cafa" stroke-width="1.5"/>
      <rect x="-14" y="-13" width="28" height="27" rx="4" fill="#ffb940" stroke="#fff1d2" stroke-width="2"/>
      <path d="M-11-25Q0-8 11-25H-11M0-15V-31" fill="#fff" stroke="#fff" stroke-width="3"/>
      <circle cy="-31" r="4" fill="#fb5141"/><circle r="7" stroke="#fff9cd" stroke-width="3" fill="#1e3969"/>
    </g></g>
    <g transform="translate(322 ${y(8)})"><g id="rk-stop-8">
      <circle r="40" fill="url(#rk-luna)" stroke="#fffae7" stroke-width="1.2"/>
      <g fill="#79729655" stroke="#fff6" stroke-width="1.5"><circle cx="-14" cy="-10" r="9"/><circle cx="13" cy="8" r="12"/><circle cx="12" cy="-20" r="5"/><circle cx="-12" cy="20" r="5"/></g>
    </g></g>
    <g transform="translate(94 ${y(10)})"><g id="rk-stop-10" transform="rotate(19)"><circle r="41" fill="url(#rk-mars)" stroke="#ff965f"/>
      <path d="M-36-14Q-10-4 0-10T37-11M-32 20Q-21 7 0 15T38 8" fill="none" stroke="#99294b60" stroke-width="8"/>
      <path d="M-17-35Q0-26 16-35" stroke="#fff1dd" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g></g>
    <g transform="translate(315 ${y(12)})"><g id="rk-stop-12" transform="rotate(-24) scale(.85)">
      <ellipse rx="79" ry="17" stroke="#ffab46" fill="none" stroke-width="5"/>
      <circle r="47" fill="url(#rk-saturn)" stroke="#ffe888"/>
      <path d="M-40-21Q0-9 40-21M-46-5Q0 5 46-5M-31 33Q0 39 31 33" stroke="#aa3b3e77" stroke-width="6" fill="none"/>
      <path d="M-79 0A79 17 0 0 0 79 0" fill="none" stroke="#ffdd77" stroke-width="9"/>
      <path d="M-84 0A84 21 0 0 0 84 0" fill="none" stroke="#fff1b0" stroke-width="2"/>
    </g></g>
    <ellipse cx="198" cy="297" rx="123" ry="10" fill="#3c372374"/>
    <path d="M121 286V184H142V286M121 218L142 196M121 247L142 225M121 275L142 253M119 191H171M119 243H171" fill="none" stroke="#43425b" stroke-width="5"/>
    <path d="M131 182V162" stroke="#4d3458" stroke-width="3"/><circle cx="131" cy="162" r="4" fill="#fb4347" stroke="#fff"/>
    <rect x="104" y="282" width="192" height="16" rx="4" fill="#494969"/>
    <path d="M108 286H292" stroke="#ffbc3d" stroke-width="5" stroke-dasharray="11 6"/>`;

  const Rocket = window.Rocket = Mixed.define({
    id: 'rocket', name: 'Ракета', icon: '🚀',
    desc: 'Закручивай болты, запускай ракету и долети до Сатурна.',
    gained: '🔩 Болт закручен', missed: 'Болт не держится, деталь можно починить',
    timer: null, PARTS, SIGHTS,
    art: () => Mixed.cover(1, 0),

    prepare(g) { g.flights = 0; g.best = 0; },
    cleanup() { clearTimeout(this.timer); this.timer = null; },

    hud() { return `🔩 Болты: ${this.have()} из ${TOTAL}`; },
    sceneTitle() { return `${this.game.phase === 'rescue' ? 'ЧИНИМ РАКЕТУ' : 'СТРОИМ РАКЕТУ'} · ${this.have()} ИЗ ${TOTAL} БОЛТОВ`; },
    // Пока идут вопросы, ракета лежит на опорах: так она помещается над заданием.
    scene() {
      return `<svg class="rocket-yard" viewBox="0 0 270 172" role="img" aria-label="Ракета в сборке"><path d="M62 146v20M160 118v48M38 168h200" stroke="#a9b7c9" stroke-width="7" stroke-linecap="round"/><g transform="translate(258 0) rotate(90)">${rocketSvg(this.game,'yard')}</g></svg>`;
    },

    /** Описание высоты: что уже достигнуто и сколько осталось до следующего. */
    height(level) {
      const reached = SIGHTS.filter(s => s[0] <= level).at(-1), next = SIGHTS.find(s => s[0] > level);
      return {title: reached ? reached[1] : level ? 'Ракета оторвалась от земли' : 'Ракета осталась на старте',
        next: next ? `${next[2]} — ещё ${bolts(next[0] - level)}.` : 'Выше только звёзды!'};
    },

    show() {
      const lost = this.lost().length;
      this.panel(`<h2 id="rocket-title">${this.game.flights ? 'Ракета починена. Новый запуск!' : 'Ракета на старте'}</h2>
          <div class="rocket-sky" id="rocket-sky"><svg viewBox="0 0 400 320" role="img" aria-label="Ракета на стартовой площадке"><g class="rk-world">${WORLD}</g>
            <g class="rk-ship"><g transform="translate(150 128) scale(.64)"><path class="rk-flame" d="M53 246Q49 283 80 324Q111 283 107 246Z" fill="#ff9f1c"/><path class="rk-flame" d="M61 247Q62 281 80 301Q98 281 99 247Z" fill="#ffe08a"/>${rocketSvg(this.game,'ship')}</g></g></svg></div>`,
        `<div id="rocket-side"><p class="mixed-help">Каждый болт поднимает ракету на одну отметку. ${lost ? `Не хватает: ${bolts(lost)}.` : 'Все болты на месте!'}</p>
          <ol class="rk-route" aria-label="Маршрут полёта по числу болтов">${SIGHTS.map(([level,,,label]) =>
            `<li><svg viewBox="-70 -54 140 108" aria-hidden="true"><use href="#rk-stop-${level}"/></svg><b>${level}</b> ${label}</li>`).join('')}</ol>
          <div class="mixed-actions"><button class="btn-primary" id="mixed-next" onclick="Rocket.launch()">🚀 Запуск!</button></div>
          <p class="mixed-status" id="mixed-status" role="status" aria-live="polite"></p></div>`);
      this.focusNext();
    },

    launch() {
      if (this.timer) return;
      const level = this.have(), sky = document.getElementById('rocket-sky');
      const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('mixed-next').disabled = true;
      this.say(level ? 'Поехали!' : 'Двигатель молчит…');
      sky.style.setProperty('--rise', `${level * STEP}px`);
      sky.classList.add('fly'); if (!level) sky.classList.add('grounded');
      this.timer = setTimeout(() => { this.timer = null; this.landed(); }, calm ? 60 : level ? FLIGHT : 1200);
    },

    landed() {
      const g = this.game, level = this.have(), lost = this.lost().length, {title, next} = this.height(level);
      const before = g.flights ? g.best : null;
      g.flights++; g.best = Math.max(g.best, level);
      const gain = before !== null && level > before ? ` Это выше прошлого полёта на ${level - before}.` : '';
      document.getElementById('rocket-title').textContent = `${lost ? '' : '🎉 '}${title}!`;
      document.getElementById('rocket-side').innerHTML = `<p class="mixed-help">Высота: <b>${level} из ${TOTAL}</b>.${gain} ${next}</p>
        ${lost ? this.actions(`🔧 Закрутить ${bolts(lost)}`, 'Rocket.rescue()') : this.actions('🚀 Новая ракета', 'Rocket.start()')}
        <p class="mixed-help">${this.firstText()}</p>
        ${this.rows((z, gaps, back) => [PARTS[z].icon, `${PARTS[z].name}: ${gaps === 2 ? 'не держится' : gaps ? 'держится слабо' : back ? 'починка удалась' : 'держится крепко'}`])}`;
      this.focusNext();
    },
  });
})();
