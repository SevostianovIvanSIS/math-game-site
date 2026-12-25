// Ракета: тема — деталь ракеты, верный ответ — болт. Сколько болтов, такая и
// высота полёта. Слабые детали чинят другими задачами и запускают ракету снова.
(() => {
  const TOTAL = Mixed.TOTAL, STEP = 110, FLIGHT = 3600;
  const {plural} = Mixed;
  const bolts = n => `${n} ${plural(n, 'болт', 'болта', 'болтов')}`;

  // Детали в порядке частей: контур, рисунок, места двух болтов.
  const PARTS = [
    {icon: '🔺', name: 'Нос', path: 'M50 74Q53 32 80 12Q107 32 110 74z', bolts: [[62, 66], [98, 66]],
      art: '<path d="M50 74Q53 32 80 12Q107 32 110 74z" fill="#ee6a5f"/><path d="M62 60Q66 38 80 24" fill="none" stroke="#ffffff70" stroke-width="5" stroke-linecap="round"/>'},
    {icon: '👩‍🚀', name: 'Кабина', path: 'M50 74h60v62H50z', bolts: [[58, 82], [102, 82]],
      art: '<path d="M50 74h60v62H50z" fill="#eef1fb"/><circle cx="80" cy="106" r="20" fill="#58b5e0" stroke="#7b88ad" stroke-width="5"/><circle cx="80" cy="108" r="11" fill="#ffdcb8"/><path d="M69 104a11 11 0 0 1 22 0z" fill="#8a5a35"/><circle cx="76" cy="109" r="1.800" fill="#33344a"/><circle cx="84" cy="109" r="1.800" fill="#33344a"/><path d="M76 114q4 3 8 0" fill="none" stroke="#33344a" stroke-width="1.500"/>'},
    {icon: '⛽', name: 'Топливный бак', path: 'M50 136h60v76H50z', bolts: [[58, 145], [102, 145]],
      art: '<path d="M50 136h60v76H50z" fill="#dfe4f5"/><path d="M50 156h60v14H50z" fill="#ffd23f"/><rect x="68" y="178" width="24" height="26" rx="5" fill="#fff" stroke="#7b88ad" stroke-width="3"/><path d="M80 199V186" stroke="#ee6a5f" stroke-width="4" stroke-linecap="round"/>'},
    {icon: '⬅️', name: 'Левое крыло', path: 'M50 146L14 200V236L50 212z', bolts: [[42, 172], [42, 205]],
      art: '<path d="M50 146L14 200V236L50 212z" fill="#ee6a5f"/><path d="M44 164L22 200" stroke="#ffffff60" stroke-width="4" stroke-linecap="round"/>'},
    {icon: '➡️', name: 'Правое крыло', path: 'M110 146L146 200V236L110 212z', bolts: [[118, 172], [118, 205]],
      art: '<path d="M110 146L146 200V236L110 212z" fill="#ee6a5f"/><path d="M116 164L138 200" stroke="#ffffff60" stroke-width="4" stroke-linecap="round"/>'},
    {icon: '🔥', name: 'Двигатель', path: 'M60 212h40l12 32H48z', bolts: [[66, 221], [94, 221]],
      art: '<path d="M60 212h40l12 32H48z" fill="#6b7392"/><path d="M55 228h50M51 238h58" stroke="#474e69" stroke-width="4"/>'},
  ];

  // Что встречается по пути: высота, «поднялась до…», «до … ещё».
  const SIGHTS = [
    [2, 'Ракета поднялась до облаков', 'До облаков'], [4, 'Ракета догнала самолёт', 'До самолёта'], [6, 'Ракета долетела до спутника', 'До спутника'],
    [8, 'Ракета долетела до Луны', 'До Луны'], [10, 'Ракета долетела до Марса', 'До Марса'], [12, 'Ракета долетела до Сатурна', 'До Сатурна'],
  ];

  /** Деталь по её болтам: статусы двух задач темы. */
  function partSvg(part, statuses) {
    const won = statuses.filter(s => s === 'won').length, lost = statuses.includes('lost');
    const drawn = won > 0;
    const crack = drawn && lost ? `<path d="M${part.bolts[1][0] - 8} ${part.bolts[1][1] - 9}l7 6-5 6 8 7" fill="none" stroke="#5a2a35" stroke-width="2.500" stroke-linejoin="round"/>` : '';
    return `<g class="${drawn ? lost ? 'rk-weak' : 'rk-on' : lost ? 'rk-off' : 'rk-plan'}">${drawn ? part.art : `<path class="rk-outline" d="${part.path}"/>`}${crack}${
      part.bolts.map(([x, y], n) => {
        // Сначала закрученные болты, потом пустые места.
        const s = [...statuses].sort((a, b) => (b === 'won') - (a === 'won'))[n];
        return s === 'won' ? `<circle cx="${x}" cy="${y}" r="4.500" fill="#ffd23f" stroke="#9a6d12" stroke-width="1.500"/>`
          : s === 'lost' ? `<circle cx="${x}" cy="${y}" r="4.500" fill="#fff" stroke="#d2493d" stroke-width="2" stroke-dasharray="3 2"/>` : '';
      }).join('')}</g>`;
  }

  const rocketSvg = game => PARTS.map((part, z) => partSvg(part, game ? game.pieces.filter(p => p.zone === z).map(p => p.status) : ['won', 'won'])).join('');

  const y = level => 150 - level * STEP;   // на этой высоте предмет оказывается вровень с ракетой
  const dots = Array.from({length: 90}, (_, i) => `<circle cx="${(i * 137) % 400}" cy="${-420 - (i * 89) % 1000}" r="${1 + i % 3 * .5}" fill="#fff6d0"/>`).join('');
  const cloud = (x, cy, k) => `<g transform="translate(${x} ${cy}) scale(${k})" fill="#fff"><ellipse rx="34" ry="13"/><circle cx="-13" cy="-10" r="14"/><circle cx="9" cy="-14" r="18"/></g>`;
  const WORLD = `
    <linearGradient id="rk-sky" gradientUnits="userSpaceOnUse" x1="0" y1="320" x2="0" y2="-1200"><stop offset="0" stop-color="#cfeefb"/><stop offset=".22" stop-color="#6fb8ea"/><stop offset=".42" stop-color="#2b4a93"/><stop offset=".6" stop-color="#18204f"/><stop offset="1" stop-color="#4b2a6b"/></linearGradient>
    <rect x="0" y="-1500" width="400" height="1840" fill="url(#rk-sky)"/>${dots}
    ${Array.from({length: TOTAL}, (_, i) => `<path d="M0 ${y(i + 1)}h14" stroke="#ffffff90" stroke-width="2"/><text x="19" y="${y(i + 1) + 5}" fill="#ffffffc0" font-size="14">${i + 1}</text>`).join('')}
    ${cloud(82, y(2), 1.1)}${cloud(330, y(2) + 26, 1.2)}${cloud(312, y(1) - 8, .7)}
    <g transform="translate(330 ${y(4)})"><path d="M-46 0q4-10 18-10h50q16 2 20 10-4 9-20 9h-52q-14 0-16-9z" fill="#f4f6ff"/><path d="M-6 2L-26 26h14L14 2z" fill="#ee6a5f"/><path d="M-42-4l-10-18h12l12 13z" fill="#ee6a5f"/><g fill="#58b5e0"><circle cx="-12" cy="-3" r="3"/><circle cx="0" cy="-3" r="3"/><circle cx="12" cy="-3" r="3"/></g></g>
    <g transform="translate(84 ${y(6)}) rotate(-18)"><rect x="-13" y="-13" width="26" height="26" rx="4" fill="#d9deef"/><path d="M-52-9h36v18h-36zM16-9h36v18H16z" fill="#4b88b5" stroke="#d9deef" stroke-width="3"/><path d="M0-13v-14" stroke="#d9deef" stroke-width="3"/><circle cy="-29" r="4" fill="#ee6a5f"/></g>
    <g transform="translate(322 ${y(8)})"><circle r="40" fill="#e9e6dc"/><circle cx="-14" cy="-10" r="9" fill="#cbc7ba"/><circle cx="13" cy="8" r="12" fill="#cbc7ba"/><circle cx="12" cy="-20" r="5" fill="#cbc7ba"/><circle cx="-12" cy="20" r="5" fill="#cbc7ba"/></g>
    <g transform="translate(82 ${y(10)})"><circle r="38" fill="#d9653f"/><path d="M-35-12q32 13 70 0M-37 9q34 12 73 0" fill="none" stroke="#b34a2a" stroke-width="6"/><path d="M-15-35q15 6 30 0" stroke="#ffe6d8" stroke-width="6" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(314 ${y(12)}) rotate(-14)"><circle r="38" fill="#e7bd74"/><path d="M-37-9h74M-36 10h72" stroke="#c99a4d" stroke-width="6"/><path d="M-39-3C-78 4-72 22 0 14S78-14 39-9" fill="none" stroke="#f6e3b4" stroke-width="8" stroke-linecap="round"/></g>
    <path d="M0 288Q200 268 400 288V340H0z" fill="#7cc26a"/><path d="M130 284h140v10H130z" fill="#8d93ab"/><path d="M128 284V196M128 214h26M128 240h26" stroke="#8d93ab" stroke-width="7"/>`;

  const Rocket = window.Rocket = Mixed.define({
    id: 'rocket', name: 'Ракета', icon: '🚀',
    desc: 'Закручивай болты, запускай ракету и долети до Сатурна.',
    gained: '🔩 Болт закручен', missed: 'Болт не держится, деталь можно починить',
    timer: null, PARTS, SIGHTS,
    art: () => `<svg viewBox="4 4 152 246">${rocketSvg(null)}</svg>`,

    prepare(g) { g.flights = 0; g.best = 0; },
    cleanup() { clearTimeout(this.timer); this.timer = null; },

    hud() { return `🔩 Болты: ${this.have()} из ${TOTAL}`; },
    sceneTitle() { return `${this.game.phase === 'rescue' ? 'ЧИНИМ РАКЕТУ' : 'СТРОИМ РАКЕТУ'} · ${this.have()} ИЗ ${TOTAL} БОЛТОВ`; },
    // Пока идут вопросы, ракета лежит на опорах: так она помещается над заданием.
    scene() {
      return `<svg class="rocket-yard" viewBox="0 0 270 172" role="img" aria-label="Ракета в сборке"><path d="M62 146v20M160 118v48M38 168h200" stroke="#a9b7c9" stroke-width="7" stroke-linecap="round"/><g transform="translate(258 0) rotate(90)">${rocketSvg(this.game)}</g></svg>`;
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
            <g class="rk-ship"><g transform="translate(150 128) scale(.64)"><path class="rk-flame" d="M56 246Q80 330 104 246Q80 262 56 246z" fill="#ff9f1c"/><path class="rk-flame" d="M66 247Q80 300 94 247z" fill="#ffe08a"/>${rocketSvg(this.game)}</g></g></svg></div>`,
        `<div id="rocket-side"><p class="mixed-help">Каждый болт поднимает ракету на одну отметку. ${lost ? `Не хватает: ${bolts(lost)}.` : 'Все болты на месте!'}</p>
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
      sky.classList.add('fly'); if (!level) sky.classList.add('stuck');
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
