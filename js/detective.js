// Детектив: две верные задачи темы дают ясную улику, ошибка её смазывает.
// По уликам ребёнок вычёркивает подозреваемых и называет виновника.
(() => {
  const TOTAL = Mixed.TOTAL, CLUES = Mixed.ZONES;
  const {shuffled, plural} = Mixed;
  const clues = n => `${n} ${plural(n, 'улику', 'улики', 'улик')}`;

  // Приметы: у каждой улика «есть» и улика «нет» — обе однозначны.
  const TRAITS = [
    {name: 'шляпа', yes: 'На голове была шляпа.', no: 'Шляпы на голове не было.',
      art: ({x, brim}) => `<g transform="translate(${x} ${brim}) rotate(-6)" stroke="#231936" stroke-width="8">
        <path d="M-67 0l-11-97q74-20 156 0L67 0" fill="#343250"/>
        <path d="M-52-90l5 68h24l-4-72" stroke="none" fill="#5b597e"/>
        <path d="M-72-45Q0-32 72-45L69-12H-69Z" fill="#e54835"/>
        <path d="M-108-17Q0-2 108-17Q112 10 0 11T-108-17" fill="#27243c"/>
        <path d="M-70-96Q0-111 70-96" stroke="#978bbc" stroke-width="5"/>
      </g>`},
    {name: 'очки', yes: 'На носу были очки.', no: 'Очков не было.',
      art: ({x, eyes, gap}) => `<g transform="translate(${x} ${eyes})" fill="none" stroke="#241934" stroke-width="16">
        <path d="M-${gap-49} 0Q0-15 ${gap-49} 0" stroke-width="14"/>
        ${[-gap,gap].map(cx => `<g transform="translate(${cx} 0)">
          <circle r="49" stroke="#fff1bc" stroke-width="24" fill="#fff3d830"/>
          <circle r="49"/><path d="M-30-13Q-26-26-12-30" stroke="#fff" stroke-width="9"/>
        </g>`).join('')}</g>`},
    {name: 'усы', yes: 'Под носом торчали усы.', no: 'Усов не было.',
      art: ({x, lip}) => `<g transform="translate(${x} ${lip})">
        <path d="M0-8C-35-47-58 34-109-13C-95 54-22 33 0 9C22 33 95 54 109-13C58 34 35-47 0-8Z"
          stroke="#fff0c8" stroke-width="6" fill="#311934"/>
        <path d="M-12-4Q-24-11-42 2M12-4Q24-11 42 2" stroke="#775065" stroke-width="6" fill="none"/>
      </g>`},
    {name: 'шарф', yes: 'На шее был полосатый шарф.', no: 'Шарфа на шее не было.',
      art: () => `<path d="M124 341L85 400H148L169 362M106 314Q212 354 313 314L321 352Q216 399 98 352Z" fill="#ce283a" stroke="#912443" stroke-width="7"/>
        <path d="M134 326l-12 30M181 338l-6 33M230 338l3 34M277 330l10 32M109 371l40 9" stroke="#ffe182" stroke-width="19"/>`},
    {name: 'значок-звезда', yes: 'На груди блестела звезда.', no: 'Звезды на груди не было.',
      art: () => `<path d="M291 317L307 345L341 349L316 374L322 405L291 390L260 405L266 374L241 349L275 345Z"
        fill="#ffce28" stroke="#773915" stroke-width="12" paint-order="stroke"/>
        <path d="M291 317V362L241 349L275 345ZM291 362L316 374L322 405Z" fill="#fff9ac"/>`},
    {name: 'зонт', yes: 'В лапе был зонт.', no: 'Зонта в лапах не было.',
      art: () => `<g transform="translate(416 97) rotate(5) scale(.83 1)" stroke="#452059" stroke-width="9">
        <path d="M0-37V246Q0 302 48 291Q70 286 68 263" fill="none" stroke-width="18"/>
        <path d="M-94 95Q-92-11 0-12Q92-11 94 95Q72 74 47 95Q24 74 0 95Q-24 74-47 95Q-72 74-94 95Z" fill="#853fbc"/>
        <path d="M-47 95Q-44 9 0-12Q44 9 47 95Q24 74 0 95Q-24 74-47 95Z" fill="#d39aff"/>
        <circle cy="-23" r="13" fill="#ffbd36"/>
      </g>`},
  ];

  // Список улик показывает те же предметы, что и портреты.
  const crop = ['-121 -118 242 145','-133 -65 266 130','-119 -50 238 100',
    '72 294 262 130','233 305 116 111','316 54 184 350'];
  const symbol = i => `<svg class="trait-symbol" viewBox="${crop[i]}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    ${TRAITS[i].art({x:0, brim:0, gap:66, eyes:0, lip:0})}</svg>`;

  // На листе 3 × 3 портрета. Координаты в клетке 418 × 418:
  // середина глаз, половина расстояния между глазами, высота усов и полей шляпы.
  const WHO = [
    ['Лис', 'Лиса', 213, 208, 66, 266, 109],
    ['Медведь', 'Медведя', 213, 196, 67, 254, 99],
    ['Кот', 'Кота', 215, 204, 67, 254, 104],
    ['Заяц', 'Зайца', 213, 228, 62, 275, 149],
    ['Пёс', 'Пса', 211, 197, 63, 261, 93],
    ['Панда', 'Панды', 210, 216, 60, 271, 118],
    ['Мышонок', 'Мышонка', 213, 211, 58, 261, 122],
    ['Поросёнок', 'Поросёнка', 211, 193, 68, 267, 100],
    ['Лягушонок', 'Лягушонка', 211, 128, 81, 200, 82],
  ].map(([name, of, x, eyes, gap, lip, brim], id) => ({id, name, of, x, eyes, gap, lip, brim}));

  function portrait(who, traits) {
    const {id} = who;
    // У зонта есть своё место справа. Остальные портреты центрируем.
    const left = traits[5] ? 0 : -41;
    return `<svg viewBox="${left} -54 500 464" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
      <svg width="418" height="410" overflow="hidden">
        <image href="css/art/animals.webp" x="${-418 * (id % 3)}" y="${-418 * Math.floor(id / 3)}" width="1254" height="1254"/>
      </svg>
      ${traits.map((on, i) => on ? `<g data-trait="${i}">${TRAITS[i].art(who)}</g>` : '').join('')}
    </svg>`;
  }

  const CASES = [
    {id: 'cake', title: 'Кто съел именинный торт?', end: 'На столе нашлась записка: «Было очень вкусно. Завтра испеку новый!»'},
    {id: 'fence', title: 'Кто раскрасил забор ночью?', end: 'Это был сюрприз ко дню рождения улицы: теперь забор самый красивый в городе.'},
    {id: 'key', title: 'Кто унёс ключ от библиотеки?', end: 'Книга оказалась такой интересной, что про ключ в кармане все забыли. Он уже на месте.'},
  ];

  /**
   * Подозреваемые дела. Для каждой приметы есть двойник, который отличается от
   * виновника только ею, поэтому без любой улики остаётся не меньше двух.
   */
  function cast() {
    const culprit = shuffled(TRAITS.map((_, i) => i < 2 + Math.floor(Math.random() * 3)));
    const list = [culprit, ...TRAITS.map((_, i) => culprit.map((v, j) => i === j ? !v : v))];
    while (list.length < WHO.length) {
      const extra = culprit.map(v => Math.random() < .5 ? !v : v);
      if (!list.some(t => t.join() === extra.join())) list.push(extra);
    }
    const who = shuffled(WHO);
    return shuffled(list.map((traits, i) => ({...who[i], traits, guilty: i === 0, crossed: false, alibi: false})));
  }

  const Detective = window.Detective = Mixed.define({
    id: 'detective', name: 'Детектив', icon: '🔍',
    desc: 'Добудь улики, вычеркни лишних и найди виновника.',
    gained: '🔍 След найден', missed: 'След смазался, улику можно восстановить',
    TRAITS, WHO, cast,
    art: () => Mixed.cover(0, 1),

    prepare(g) {
      g.story = Mixed.another('detective_last_case', CASES);
      g.suspects = cast(); g.accusations = 0; g.needClue = false; g.clearThen = 0; g.solved = false;
    },

    clear(z) { return this.own(z).every(p => p.status === 'won'); },
    clearCount() { return this.game ? this.game.topics.filter((_, z) => this.clear(z)).length : 0; },
    clueText(z) { return TRAITS[z][this.game.suspects.find(s => s.guilty).traits[z] ? 'yes' : 'no']; },
    /** Подходит ли подозреваемый ко всем ясным уликам. */
    fits(s) {
      const guilty = this.game.suspects.find(x => x.guilty);
      return this.game.topics.every((_, z) => !this.clear(z) || s.traits[z] === guilty.traits[z]);
    },

    hud() { return `🔍 Ясных улик: ${this.clearCount()} из ${CLUES}`; },
    sceneTitle() { return `${this.game.phase === 'rescue' ? 'ВОССТАНАВЛИВАЕМ УЛИКИ' : 'СОБИРАЕМ УЛИКИ'} · ${this.clearCount()} ИЗ ${CLUES}`; },
    scene() {
      return `<div class="clue-strip">${this.game.topics.map((t, z) => {
        const own = this.own(z), lost = own.some(p => p.status === 'lost');
        return `<span class="${this.clear(z) ? 'clear' : lost ? 'smudged' : ''}"><b>${this.clear(z) ? '🔍' : lost ? '💧' : t.icon}</b><i>${[...own].sort((a, b) => (b.status === 'won') - (a.status === 'won')).map(p => `<u class="${p.status}"></u>`).join('')}</i></span>`;
      }).join('')}</div>`;
    },

    // ── Расследование ─────────────────────────────────

    show() {
      const g = this.game;
      // После обвинения вслепую нужна именно новая ясная улика, а не попытка.
      if (this.clearCount() > g.clearThen) g.needClue = false;
      const lost = this.lost().length;
      this.panel(`<h2>${g.story.title}</h2><div class="suspects" id="suspects">${g.suspects.map((s, i) => `<button type="button" class="suspect" data-suspect="${i}" onclick="Detective.cross(${i})">${portrait(s, s.traits)}<b>${s.name}</b></button>`).join('')}</div>`,
        `<p class="mixed-help">Сверь приметы с уликами и нажимай на тех, кто не подходит. Последний — виновник.</p>
        <ol class="clues">${g.topics.map((t, z) => this.clear(z) ? `<li><span aria-hidden="true">${symbol(z)}</span>${this.clueText(z)}</li>` : `<li class="smudged"><span aria-hidden="true">💧</span>Улика смазана · ${t.name}</li>`).join('')}</ol>
        <div class="stuck"><p class="mixed-status" id="mixed-status" role="status" aria-live="polite"></p>
        <div class="mixed-actions"><button class="btn-primary" id="detective-accuse" onclick="Detective.accuse()"></button>${lost ? `<button class="btn-ghost" id="detective-restore" onclick="Detective.rescue()">Восстановить ${clues(CLUES - this.clearCount())}</button>` : ''}</div></div>`);
      this.refresh();
      this.say(lost ? 'Без смазанных улик виновника можно не угадать.' : 'Все улики ясные. Виновник точно один!');
    },

    left() { return this.game.suspects.filter(s => !s.crossed && !s.alibi); },

    refresh() {
      const left = this.left();
      document.querySelectorAll('#suspects .suspect').forEach(el => {
        const s = this.game.suspects[Number(el.dataset.suspect)], out = s.crossed || s.alibi;
        el.classList.toggle('out', out);
        el.disabled = s.alibi;
        el.setAttribute('aria-pressed', String(out));
        const has = TRAITS.filter((_, i) => s.traits[i]).map(t => t.name).join(', ') || 'без особых примет';
        el.setAttribute('aria-label', `${s.name}: ${has}.${s.alibi ? ' Есть алиби.' : s.crossed ? ' Не в списке.' : ''}`);
      });
      const accuse = document.getElementById('detective-accuse');
      accuse.disabled = left.length !== 1 || this.game.needClue;
      accuse.textContent = this.game.needClue ? 'Нужна новая улика' : left.length === 1 ? `Обвинить: ${left[0].name}` : `В списке ещё ${left.length}`;
    },

    cross(i) {
      const s = this.game?.suspects[i];
      if (!s || s.alibi || this.game.solved) return;
      if (!s.crossed && this.left().length === 1) { this.say('Кто-то же это сделал! Последнего вычеркнуть нельзя.', true); return; }
      s.crossed = !s.crossed;
      this.refresh();
      this.say(s.crossed ? `${s.name} — больше не в списке. Нажми ещё раз, чтобы вернуть.` : `${s.name} снова под подозрением.`);
    },

    accuse() {
      const g = this.game, left = this.left();
      if (left.length !== 1 || g.needClue || g.solved) return;
      const s = left[0];
      g.accusations++;
      if (s.guilty) { g.solved = true; this.report(s); return; }
      const wrong = g.topics.findIndex((_, z) => this.clear(z) && s.traits[z] !== g.suspects.find(x => x.guilty).traits[z]);
      s.alibi = true;
      g.suspects.forEach(x => { x.crossed = false; });
      // Обвинение вслепую: улик не хватает, и подходят ещё несколько. Перебирать их нельзя.
      g.needClue = wrong < 0 && this.left().filter(x => this.fits(x)).length > 1;
      g.clearThen = this.clearCount();
      this.refresh();
      this.say(wrong >= 0 ? `У ${s.of} алиби. Перечитай улику: «${this.clueText(wrong)}»` : `У ${s.of} алиби, хотя ясные улики сходились.${g.needClue ? ' Восстанови смазанную улику.' : ''}`, true);
    },

    report(s) {
      const g = this.game;
      this.panel(`<h2>🎉 Дело раскрыто!</h2><div class="culprit">${portrait(s, s.traits)}<div><b>${s.name}</b><p>${g.story.title}</p><p>${g.story.end}</p></div></div>`,
        `<p class="mixed-help">${g.accusations === 1 ? 'Виновник найден с первой попытки.' : `Обвинений понадобилось: ${g.accusations}.`} ${this.firstText()}</p>
        ${this.actions('🔍 Новое дело', 'Detective.start()')}
        ${this.rows((z, gaps, back) => [symbol(z), gaps ? 'улика осталась смазанной' : back ? 'улика восстановлена' : 'улика ясная с первого раза'])}`);
      this.focusNext();
    },
  });
})();
