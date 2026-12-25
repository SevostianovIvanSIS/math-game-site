// Выбраться из комнаты: четыре замка по три задачи из разных тем. Замок говорит
// только, сколько ответов верны, — ошибку ребёнок ищет сам. В замках спрятаны
// карточки со знаками и цифрами, из них складывается код двери.
(() => {
  const TOTAL = Mixed.TOTAL, LOCKS = 4, TASKS = 3;
  const {shuffled, signature} = Mixed;

  const PLACES = [
    {name: 'Сундук', where: 'в сундуке', open: 'Сундук открыт'},
    {name: 'Картина с сейфом', where: 'за картиной', open: 'Сейф за картиной открыт'},
    {name: 'Книжный шкаф', where: 'в шкафу', open: 'Книжный шкаф открыт'},
    {name: 'Часы', where: 'в часах', open: 'Дверца часов открыта'},
  ];
  // Один рисунок знака на двери, в тайнике и в поле ввода.
  const SIGNS = [
    {name: 'звезда', icon: '<path fill="#ffc21e" stroke="#ad6107" d="M0-10L3-4 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-4Z"/>'},
    {name: 'луна', icon: '<path fill="#ffc64c" stroke="#ae5d15" d="M3-9A10 10 0 1 0 10 5A10 10 0 0 1 3-9Z"/>'},
    {name: 'треугольник', icon: '<path fill="#f45343" stroke="#a4282b" d="M0-10L10 8H-10Z"/>'},
    {name: 'круг', icon: '<circle fill="#4286eb" stroke="#15449e" r="9"/>'},
  ];
  const signSvg = sign => `<svg aria-hidden="true" viewBox="-12 -12 24 24" width="1em" height="1em">${sign.icon}</svg>`;

  // ── Комната ─────────────────────────────────────────

  function lockIcon(x, y, now) {
    return `<g transform="translate(${x} ${y})" class="${now ? 'room-now' : 'room-later'}">
      ${now ? '<circle r="23" fill="#42223c" stroke="#fff3a7" stroke-width="2"/><path d="M-6-32H6L0-25Z" fill="#fff3a7"/>' : ''}
      <path d="M-7 0v-8a7 7 0 1 1 14 0v8" fill="none" stroke="#57321b" stroke-width="6"/>
      <path d="M-7 0v-8a7 7 0 1 1 14 0v8" fill="none" stroke="#fff3c9" stroke-width="3"/>
      <rect x="-12" y="-4" width="24" height="18" rx="4" fill="url(#room-brass)" stroke="#542414" stroke-width="1.5"/>
      <path d="M-9-2H9" stroke="#fff8cd" stroke-width="2"/>
      <path d="M-1 5a3 3 0 1 1 2 0l1 5h-4z" fill="#3c2231"/>
    </g>`;
  }

  // Координаты тайников на общем фоне study.webp в системе 400 × 220.
  const SPOTS = [[75,151], [71,75], [180,108], [268,124]];
  const OPEN = [
    '<path d="M32 147V126Q76 105 117 126V147Z" fill="#733123" stroke="#ffbf54" stroke-width="2"/><path d="M32 147H117L110 161H38Z" fill="#3d1921" stroke="#ffbf54" stroke-width="2"/>',
    '<rect x="34" y="47" width="74" height="54" fill="#172337" stroke="#8f8683" stroke-width="4"/><path d="M33 45L15 34V111L33 103Z" fill="#803826" stroke="#edb450" stroke-width="2"/>',
    '<rect x="146" y="99" width="68" height="24" fill="#381c24" stroke="#a05c31" stroke-width="2"/>',
    '<path d="M258 87H278V150H258Z" fill="#361a20"/><path d="M258 86L246 94V156L258 151Z" fill="#9a462c" stroke="#fac261"/>',
  ];

  function roomSvg(game, doorOpen = false) {
    const now = game.locks.findIndex(l => !l.open);
    const card = (l, x, y) => `<g transform="translate(${x} ${y})" class="room-card">
      <rect x="-23" y="-15" width="46" height="30" rx="5" fill="#fff4d9" stroke="#692f1e" stroke-width="2"/>
      <g transform="translate(-10 0) scale(.93)">${l.sign.icon}</g>
      <text x="10" y="7" text-anchor="middle" font-size="21" font-weight="800" fill="#291a3b">${l.digit}</text>
    </g>`;
    const door = doorOpen ? `<image href="css/art/castle.webp" x="312" y="39" width="60" height="144" preserveAspectRatio="xMinYMid slice"/>
      <path d="M372 38L393 20V199L372 183Z" fill="#166459" stroke="#ecad49" stroke-width="2"/>
      <path d="M313 183H372L400 220H230Z" fill="#fff8aa66"/>`
      : `<rect x="311" y="65" width="63" height="21" rx="4" fill="#fff4d9" stroke="#75361b" stroke-width="2"/>
        ${game.door.map((l,n) => `<g transform="translate(${321+14.4*n} 75) scale(.62)">${l.sign.icon}</g>`).join('')}
        ${now < 0 ? lockIcon(343, 138, true) : ''}`;
    return `<svg viewBox="0 0 400 220" role="img" aria-label="Комната: открыто замков ${game.locks.filter(l => l.open).length} из ${LOCKS}">
      <defs><linearGradient id="room-brass" x2="0" y2="1"><stop stop-color="#fff5a4"/><stop offset=".55" stop-color="#ffc52d"/><stop offset="1" stop-color="#ed7b19"/></linearGradient></defs>
      <image href="css/art/study.webp" width="400" height="220"/>
      ${game.locks.map((l,i) => l.open ? OPEN[i] + card(l, ...SPOTS[i]) : lockIcon(...SPOTS[i], i === now)).join('')}
      ${door}
    </svg>`;
  }

  const Escape = window.Escape = Mixed.define({
    id: 'escape', name: 'Выбраться из комнаты', icon: '🔐',
    desc: 'Открой четыре замка и подбери код к двери.',
    art: () => Mixed.cover(1, 1),

    prepare(g) {
      const digits = shuffled(Array.from({length: 10}, (_, i) => i)), signs = shuffled(SIGNS), opened = new Set();
      // В одном замке все темы разные: порядок задач уже чередует темы.
      g.locks = Array.from({length: LOCKS}, (_, n) => ({n, open: false, tries: 0, reveal: false, sign: signs[n], digit: digits[n],
        tasks: g.order.slice(n * TASKS, (n + 1) * TASKS).map(piece => {
          const review = !opened.has(piece.topic.key);
          opened.add(piece.topic.key);
          return this.task(piece, {review});
        })}));
      g.door = shuffled(g.locks);
      g.escaped = false;
    },

    task(piece, options) {
      const g = this.game;
      return {piece, q: Mixed.makeQuestion(piece.topic, g.grade, g.seen, options), raw: '', recorded: false, hinted: false, ok: false, past: null};
    },

    begin() { this.show(); },
    opened() { return this.game ? this.game.locks.filter(l => l.open).length : 0; },
    hud() { return `🔐 Замки: ${this.opened()} из ${LOCKS}`; },

    show() {
      const lock = this.game.locks.find(l => !l.open);
      if (!lock) { this.doorScreen(); return; }
      this.lock = lock;
      this.panel(this.lockMain(lock), '<div id="escape-side"></div>');
      this.drawTasks();
      this.say('Реши все три задачи и поверни ключ.');
    },

    lockMain(lock) {
      return `<h2>Замок ${lock.n + 1} из ${LOCKS}: ${PLACES[lock.n].name.toLowerCase()}</h2><div class="escape-room">${roomSvg(this.game)}</div>
        <p class="mixed-help">Замок откроется, когда верны все три ответа. Он подскажет только, сколько из них верные.</p>`;
    },

    // ── Замок ─────────────────────────────────────────

    taskHtml(task, n) {
      const q = task.q, done = this.lock.reveal && task.ok, wrong = this.lock.reveal && task.recorded && !task.ok;
      const input = q.options
        ? `<div class="options" role="group" aria-label="Варианты ответа">${q.options.map((o, i) => `<button type="button" class="option-btn" data-option="${i}" aria-pressed="${String(o) === task.raw}" ${done ? 'disabled' : ''} onclick="Escape.pick(${n}, ${i})">${o}</button>`).join('')}</div>`
        : `<input class="answer-input" data-task="${n}" type="text" inputmode="${q.inputmode || 'decimal'}" aria-label="Ответ на задачу ${n + 1}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${q.placeholder || 'Ответ'}" ${done ? 'disabled' : ''} oninput="Escape.type(${n}, this.value)" onkeydown="if(event.key==='Enter')Escape.enter(${n})">`;
      return `<fieldset class="lock-task ${done ? 'good' : wrong ? 'bad' : ''}" id="lock-task-${n}"><legend>${task.piece.topic.icon} ${task.piece.topic.name}${done ? ' · верно' : wrong ? ' · здесь ошибка' : ''}</legend>
        ${task.past ? `<div class="lock-past"><b>Разбор прошлой задачи.</b> <span></span></div><p class="lock-new">Теперь другая задача на эту тему:</p>` : ''}
        <div class="lock-question">${q.question}</div>${q.visual ? window.Peterson.visual(q.visual) : ''}
        ${q.canvas ? `<div class="canvas-container"><canvas id="${q.canvas.id}" width="${q.canvas.w}" height="${q.canvas.h}"></canvas></div>` : ''}${input}
        ${wrong && q.hint ? task.hinted ? '<div class="hint-text"></div>' : `<button type="button" class="hint-btn" onclick="Escape.hint(${n})">💡 Нужна подсказка</button>` : ''}</fieldset>`;
    },

    drawTasks() {
      const lock = this.lock;
      document.getElementById('escape-side').innerHTML = `<div class="lock-tasks">${lock.tasks.map((t, n) => this.taskHtml(t, n)).join('')}</div>
        <div class="stuck"><p class="mixed-status" id="mixed-status" role="status" aria-live="polite"></p>
        <button class="btn-primary escape-key" id="mixed-next" onclick="Escape.turn()">🔑 Повернуть ключ</button></div>`;
      // Тексты из банка и ввод ребёнка кладём как текст, а не как разметку.
      lock.tasks.forEach((t, n) => {
        const box = document.getElementById(`lock-task-${n}`);
        const field = box?.querySelector('.answer-input'), past = box?.querySelector('.lock-past span'), hint = box?.querySelector('.hint-text');
        if (field) field.value = t.raw;
        if (past && t.past) past.textContent = t.past;
        if (hint) hint.textContent = t.q.hint;
        if (typeof t.q.draw === 'function') t.q.draw();
      });
    },

    type(n, value) { this.lock.tasks[n].raw = value; },
    pick(n, i) {
      const task = this.lock.tasks[n];
      if (this.lock.open || this.lock.reveal && task.ok) return;
      task.raw = String(task.q.options[i]);
      document.querySelectorAll(`#lock-task-${n} .option-btn`).forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.option) === i)));
    },
    /** Enter ведёт к следующему пустому полю, а когда всё заполнено — поворачивает ключ. */
    enter(n) {
      const empty = this.lock.tasks.findIndex((t, i) => i !== n && !t.raw.trim());
      if (empty >= 0) document.querySelector(`#lock-task-${empty} .answer-input, #lock-task-${empty} .option-btn`)?.focus();
      else this.turn();
    },
    hint(n) {
      this.lock.tasks[n].hinted = true;
      this.drawTasks();
      this.say('Прочитай подсказку и исправь ответ.');
      document.querySelector(`#lock-task-${n} .answer-input, #lock-task-${n} .option-btn`)?.focus();
    },

    right(task) { return task.q.options ? task.raw === String(task.q.correctAnswer) : Round.matches(task.raw, task.q); },

    turn() {
      const g = this.game, lock = this.lock;
      if (!g || lock.open) return;
      const blank = lock.tasks.findIndex(t => !t.raw.trim());
      if (blank >= 0) {
        this.say('Сначала ответь на все три задачи.', true);
        document.querySelector(`#lock-task-${blank} .answer-input, #lock-task-${blank} .option-btn`)?.focus();
        return;
      }
      for (const t of lock.tasks) {
        t.ok = this.right(t);
        if (t.recorded) continue;
        // В прогресс темы идёт первый ответ на задачу: он показывает знание.
        Learning.record(t.piece.topic.key, t.q, t.ok, t.hinted);
        t.recorded = true;
        if (!t.past && t.ok) t.piece.first = true;
        t.piece.status = t.ok ? 'won' : 'lost';
      }
      lock.tries++;
      const good = lock.tasks.filter(t => t.ok).length;
      if (good === TASKS) { this.unlock(); return; }
      let text = `Замок не открылся. Верных ответов: ${good} из ${TASKS}. `;
      if (lock.tries === 1) text += 'Проверь решения и найди ошибку.';
      else if (lock.tries === 2) { lock.reveal = true; text += 'Теперь видно, где ошибка. Можно взять подсказку.'; }
      else {
        // Третья неудача: показываем разбор и даём другую задачу, чтобы не застрять.
        lock.tasks = lock.tasks.map(t => t.ok ? t : {...this.task(t.piece, {avoid: signature(t.q)}), past: `${t.q.explanation || ''} Ответ: ${t.q.correctAnswer}.`.trim()});
        lock.tries = 1;
        text += 'Прочитай разбор и реши другую задачу.';
      }
      this.drawTasks();
      this.say(text, true);
      const fix = lock.reveal ? lock.tasks.findIndex(t => !t.ok) : 0;
      document.querySelector(`#lock-task-${fix} .answer-input, #lock-task-${fix} .option-btn`)?.focus();
    },

    unlock() {
      const lock = this.lock, place = PLACES[lock.n], last = this.opened() === LOCKS - 1;
      lock.open = true;
      lock.tasks.forEach(t => { t.piece.status = 'won'; });
      this.panel(`<h2>🔓 ${place.open}!</h2><div class="escape-room">${roomSvg(this.game)}</div>`,
        `<p class="mixed-help">${lock.tries === 1 && lock.tasks.every(t => t.piece.first) ? 'Все три ответа верны с первого раза.' : 'Ошибка найдена, замок поддался.'} Карточка ${place.where}:</p>
        <div class="escape-found"><span aria-hidden="true">${signSvg(lock.sign)}</span><b>${lock.digit}</b><small>${lock.sign.name} — это ${lock.digit}</small></div>
        <div class="mixed-actions"><button class="btn-primary" id="mixed-next" onclick="Escape.show()">${last ? 'К двери →' : 'К следующему замку →'}</button></div>`);
      this.focusNext();
    },

    // ── Дверь ─────────────────────────────────────────

    doorScreen() {
      const g = this.game;
      this.panel(`<h2>Дверь: подбери код</h2><div class="escape-room">${roomSvg(g)}</div><p class="mixed-help">Каждый знак — цифра с карточки. Вводи их в том порядке, в каком знаки стоят на двери.</p>`,
        `<div class="escape-cards" aria-label="Найденные карточки">${g.locks.map(l => `<div class="escape-found small"><span aria-hidden="true">${signSvg(l.sign)}</span><b>${l.digit}</b><small>${l.sign.name}</small></div>`).join('')}</div>
        <div class="escape-code">${g.door.map((l, n) => `<label><span aria-hidden="true">${signSvg(l.sign)}</span><input data-code="${n}" type="text" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="Цифра для знака «${l.sign.name}»" oninput="Escape.digit(${n}, this)" onkeydown="if(event.key==='Enter')Escape.openDoor()"></label>`).join('')}</div>
        <div class="stuck"><p class="mixed-status" id="mixed-status" role="status" aria-live="polite"></p>
        <button class="btn-primary escape-key" id="mixed-next" onclick="Escape.openDoor()">🚪 Открыть дверь</button></div>`);
      this.code = Array(LOCKS).fill('');
      document.querySelector('[data-code="0"]')?.focus({preventScroll: true});
    },

    digit(n, el) {
      el.value = el.value.replace(/\D/g, '').slice(-1);
      this.code[n] = el.value;
      if (el.value) document.querySelector(`[data-code="${n + 1}"]`)?.focus();
    },

    openDoor() {
      const g = this.game;
      if (g.escaped) return;
      if (this.code.some(d => d === '')) { this.say('Введи все четыре цифры.', true); return; }
      if (g.door.some((l, n) => String(l.digit) !== this.code[n])) { this.say('Дверь не поддалась. Сверь знаки на двери с карточками.', true); return; }
      g.escaped = true;
      this.saveRecord();
      this.report();
    },

    report() {
      const first = this.first();
      this.panel(`<h2>🎉 Дверь открыта, путь свободен!</h2><div class="escape-room">${roomSvg(this.game, true)}</div>`,
        `<p class="mixed-help">${this.firstText()} ${first === TOTAL ? 'Ни одной ошибки!' : 'Все ошибки найдены и исправлены.'}</p>
        ${this.actions('🔐 Новая комната', 'Escape.start()')}
        ${this.rows((z, gaps, back) => [this.game.topics[z].icon, back ? `${back === 1 ? 'одна ошибка исправлена' : 'две ошибки исправлены'}` : 'обе задачи с первого раза'])}`);
      this.focusNext();
    },
  });
})();
