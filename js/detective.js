// Детектив: две верные задачи темы дают ясную улику, ошибка её смазывает.
// По уликам ребёнок вычёркивает подозреваемых и называет виновника.
(() => {
  const TOTAL = Mixed.TOTAL, CLUES = Mixed.ZONES;
  const {shuffled, plural} = Mixed;
  const clues = n => `${n} ${plural(n, 'улику', 'улики', 'улик')}`;

  // Приметы: у каждой улика «есть» и улика «нет» — обе однозначны.
  const TRAITS = [
    {name: 'шляпа', icon: '🎩', yes: 'На голове была шляпа.', no: 'Шляпы на голове не было.',
      art: '<path d="M38 30h44v5H38z" fill="#33344a"/><path d="M45 6h30v25H45z" fill="#474a6b"/><path d="M45 23h30v6H45z" fill="#ee6a5f"/>'},
    {name: 'очки', icon: '👓', yes: 'На носу были очки.', no: 'Очков не было.',
      art: '<g fill="#ffffff55" stroke="#33344a" stroke-width="3"><circle cx="47" cy="56" r="11"/><circle cx="73" cy="56" r="11"/><path d="M58 56h4" fill="none"/></g>'},
    {name: 'усы', icon: '〰️', yes: 'Под носом торчали усы.', no: 'Усов не было.',
      art: '<path d="M60 76Q50 68 42 76Q36 82 29 76Q33 90 46 87Q56 85 60 79Q64 85 74 87Q87 90 91 76Q84 82 78 76Q70 68 60 76z" fill="#5a3a26"/>'},
    {name: 'шарф', icon: '🧣', yes: 'На шее был полосатый шарф.', no: 'Шарфа на шее не было.',
      art: '<path d="M30 97Q60 113 90 97V110Q60 126 30 110z" fill="#3f9e8a"/><path d="M34 112l14 5-3 17H31z" fill="#3f9e8a"/><path d="M45 104l-2 14M60 107v14M75 104l2 14M32 124h14" stroke="#ffe08a" stroke-width="4"/>'},
    {name: 'значок-звезда', icon: '⭐', yes: 'На груди блестела звезда.', no: 'Звезды на груди не было.',
      art: '<path d="M76 116l4 8 9 1-6.500 6 1.500 9-8-4-8 4 1.500-9-6.500-6 9-1z" fill="#ffd23f" stroke="#b07d12" stroke-width="2" stroke-linejoin="round"/>'},
    {name: 'зонт', icon: '☂️', yes: 'В лапе был зонт.', no: 'Зонта в лапах не было.',
      art: '<path d="M112 22V126q0 10 9 10t9-9" fill="none" stroke="#6a4a2c" stroke-width="4.500" stroke-linecap="round"/><path d="M80 66Q82 30 112 27Q142 30 144 66Q136 57 128 66Q120 57 112 66Q104 57 96 66Q88 57 80 66z" fill="#8e6fd6" stroke="#5b45a0" stroke-width="2" stroke-linejoin="round"/><path d="M96 66Q98 38 112 27Q126 38 128 66" fill="none" stroke="#5b45a0" stroke-width="2"/>'},
  ];

  // Подозреваемые: имя, «у кого», цвет головы и мордочки, уши.
  const round = c => `<circle cx="32" cy="32" r="13" fill="${c}"/><circle cx="88" cy="32" r="13" fill="${c}"/>`;
  const sharp = (c, d) => `<path d="M26 50L24 14L50 32zM94 50L96 14L70 32z" fill="${c}"/><path d="M31 40L30 24L42 32zM89 40L90 24L78 32z" fill="${d}"/>`;
  const long = (c, d) => `<path d="M26 40Q14-6 32 4Q46 12 44 38zM94 40Q106-6 88 4Q74 12 76 38z" fill="${c}"/><path d="M32 32Q25 6 33 12Q39 18 38 32zM88 32Q95 6 87 12Q81 18 82 32z" fill="${d}"/>`;
  const drop = c => `<path d="M30 34Q10 34 14 66Q22 78 32 62zM90 34Q110 34 106 66Q98 78 88 62z" fill="${c}"/>`;
  const WHO = [
    ['Лис', 'Лиса', '#f08a3c', '#fff1de', sharp('#f08a3c', '#5a3a26')],
    ['Медведь', 'Медведя', '#a9713f', '#e9c9a0', round('#a9713f')],
    ['Кот', 'Кота', '#8f97ad', '#eef1fb', sharp('#8f97ad', '#f5b7c4')],
    ['Заяц', 'Зайца', '#d9d5e6', '#ffffff', long('#d9d5e6', '#f5b7c4')],
    ['Пёс', 'Пса', '#dcb47c', '#fff1de', drop('#8a5a35')],
    ['Панда', 'Панды', '#ffffff', '#ffffff', round('#3a3c4e')],
    ['Мышонок', 'Мышонка', '#b8bfd0', '#eef1fb', '<circle cx="28" cy="30" r="18" fill="#b8bfd0"/><circle cx="92" cy="30" r="18" fill="#b8bfd0"/><circle cx="28" cy="30" r="10" fill="#f5b7c4"/><circle cx="92" cy="30" r="10" fill="#f5b7c4"/>'],
    ['Поросёнок', 'Поросёнка', '#f7b6c2', '#f08fa3', '<path d="M28 46L22 20L48 30zM92 46L98 20L72 30z" fill="#f08fa3"/>'],
    ['Лягушонок', 'Лягушонка', '#7fc46a', '#d7efb9', '<circle cx="38" cy="30" r="13" fill="#7fc46a"/><circle cx="82" cy="30" r="13" fill="#7fc46a"/>'],
  ].map(([name, of, color, light, ears], id) => ({id, name, of, color, light, ears}));

  function portrait(who, traits) {
    const eye = x => `${who.name === 'Панда' ? `<ellipse cx="${x}" cy="57" rx="10" ry="12" fill="#3a3c4e"/><circle cx="${x}" cy="56" r="5" fill="#fff"/>` : ''}<circle cx="${x}" cy="56" r="3.600" fill="#24263a"/>`;
    const on = i => traits[i] ? TRAITS[i].art : '';
    return `<svg viewBox="8 -2 140 146" aria-hidden="true"><path d="M22 146Q22 102 60 102Q98 102 98 146z" fill="#6f7bb5"/>${who.ears}<ellipse cx="60" cy="62" rx="38" ry="36" fill="${who.color}" ${who.name === 'Панда' ? 'stroke="#c9cbd8" stroke-width="1.500"' : ''}/><ellipse cx="60" cy="78" rx="21" ry="16" fill="${who.light}"/>${eye(47)}${eye(73)}<ellipse cx="60" cy="70" rx="5.500" ry="4" fill="#33344a"/><path d="M53 85q7 5 14 0" fill="none" stroke="#33344a" stroke-width="2.500" stroke-linecap="round"/>${on(3)}${on(4)}${on(2)}${on(1)}${on(0)}${on(5)}</svg>`;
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
    art: () => `<svg viewBox="4 -6 196 152">${portrait(WHO[0], [true, false, false, true, false, false]).replace('<svg viewBox="8 -2 140 146" aria-hidden="true">', '<g>').replace('</svg>', '</g>')}<circle cx="142" cy="66" r="34" fill="#ffffff70" stroke="#5b45a0" stroke-width="9"/><path d="M165 92l24 28" stroke="#5b45a0" stroke-width="13" stroke-linecap="round"/><text x="142" y="82" text-anchor="middle" font-size="46" font-weight="800" fill="#5b45a0">?</text></svg>`,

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
        <ol class="clues">${g.topics.map((t, z) => this.clear(z) ? `<li><span aria-hidden="true">${TRAITS[z].icon}</span>${this.clueText(z)}</li>` : `<li class="smudged"><span aria-hidden="true">💧</span>Улика смазана · ${t.name}</li>`).join('')}</ol>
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
        ${this.rows((z, gaps, back) => [TRAITS[z].icon, gaps ? 'улика осталась смазанной' : back ? 'улика восстановлена' : 'улика ясная с первого раза'])}`);
      this.focusNext();
    },
  });
})();
