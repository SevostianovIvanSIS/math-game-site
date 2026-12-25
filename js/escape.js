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
  const SIGNS = [{icon: '⭐', name: 'звезда'}, {icon: '🌙', name: 'луна'}, {icon: '🔺', name: 'треугольник'}, {icon: '🔵', name: 'круг'}];

  // ── Комната ─────────────────────────────────────────

  const lockIcon = (x, y, now) => `<g transform="translate(${x} ${y})" class="${now ? 'room-now' : ''}"><path d="M-6-3v-6a6 6 0 0 1 12 0v6" fill="none" stroke="#5b4a2a" stroke-width="3.500"/><rect x="-10" y="-4" width="20" height="16" rx="3" fill="#ffd23f" stroke="#9a6d12" stroke-width="1.500"/><circle cy="4" r="2.500" fill="#5b4a2a"/></g>`;

  function roomSvg(game, doorOpen = false) {
    const locks = game?.locks || [], now = game ? locks.findIndex(l => !l.open) : 0;
    const open = i => !!locks[i]?.open;
    const card = (i, x, y) => `<g transform="translate(${x} ${y})"><rect x="-17" y="-12" width="34" height="24" rx="4" fill="#fffdf4" stroke="#b9a9ea" stroke-width="2"/><text x="-5" y="6" text-anchor="middle" font-size="14">${locks[i].sign.icon}</text><text x="9" y="6" text-anchor="middle" font-size="15" font-weight="800" fill="#392e5c">${locks[i].digit}</text></g>`;
    return `<svg viewBox="0 0 400 220" role="img" aria-label="Комната: открыто замков ${locks.filter(l => l.open).length} из ${LOCKS}">
      <rect width="400" height="168" fill="#cfe3dc"/><path d="M0 30h400M0 60h400M0 90h400M0 120h400M0 150h400" stroke="#c3dad2" stroke-width="3"/><rect y="164" width="400" height="56" fill="#c99b68"/><rect y="160" width="400" height="8" fill="#a77a4b"/><path d="M0 186h400M0 204h400M70 168v18M190 168v18M300 168v18M120 186v18M250 186v18M350 186v18" stroke="#b6895a" stroke-width="2"/>
      <ellipse cx="170" cy="197" rx="92" ry="15" fill="#8e6fd6"/><ellipse cx="170" cy="197" rx="74" ry="10" fill="none" stroke="#e5dcfa" stroke-width="3"/>
      <g>${open(0) ? '<path d="M18 150Q20 122 60 122T102 150z" fill="#8a5227"/><rect x="18" y="156" width="84" height="8" fill="#4a2c14"/>' : '<path d="M18 164Q18 138 60 138T102 164z" fill="#a9652f"/>'}<rect x="18" y="162" width="84" height="38" rx="3" fill="#b87439"/><path d="M18 176h84M38 162v38M82 162v38" stroke="#7a4a22" stroke-width="4"/>${open(0) ? card(0, 60, 148) : lockIcon(60, 172, now === 0)}</g>
      <g>${open(1) ? '<rect x="42" y="30" width="62" height="54" rx="4" fill="#8d93ab"/><rect x="49" y="37" width="48" height="40" fill="#474e69"/><path d="M42 30L18 22V94L42 84z" fill="#a77a4b"/>' : '<rect x="34" y="24" width="78" height="66" rx="3" fill="#a77a4b"/><rect x="41" y="31" width="64" height="52" fill="#8fd0f5"/><path d="M41 83L62 52L78 72L88 60L105 83z" fill="#6cc070"/><circle cx="92" cy="44" r="7" fill="#ffd23f"/>'}${open(1) ? card(1, 73, 57) : lockIcon(73, 76, now === 1)}</g>
      <g><rect x="134" y="40" width="86" height="126" rx="3" fill="#8a5a35"/><rect x="141" y="47" width="72" height="112" fill="#5d3b20"/><path d="M141 84h72M141 122h72" stroke="#8a5a35" stroke-width="6"/>${[[145, 54, 27, '#ee6a5f'], [154, 58, 23, '#ffd23f'], [163, 52, 29, '#58b5e0'], [190, 56, 25, '#6cc070'], [199, 52, 29, '#c678cd'], [145, 92, 27, '#58b5e0'], [154, 96, 23, '#c678cd'], [195, 92, 27, '#ffd23f'], [145, 130, 27, '#6cc070'], [154, 128, 29, '#ee6a5f'], [163, 132, 25, '#ffd23f'], [190, 130, 27, '#58b5e0'], [199, 134, 23, '#ee6a5f']].map(([x, y, h, c]) => `<rect x="${x}" y="${y}" width="8" height="${h}" fill="${c}"/>`).join('')}${open(2) ? card(2, 177, 104) : `<rect x="163" y="92" width="28" height="27" fill="#8a5a35"/>${lockIcon(177, 104, now === 2)}`}</g>
      <g><rect x="242" y="38" width="44" height="128" rx="6" fill="#7d5533"/><circle cx="264" cy="61" r="16" fill="#fffdf4" stroke="#4a2c14" stroke-width="3"/><path d="M264 61V51M264 61l7 4" stroke="#4a2c14" stroke-width="3" stroke-linecap="round"/><rect x="250" y="86" width="28" height="70" rx="3" fill="${open(3) ? '#3b2412' : '#a9713f'}"/>${open(3) ? `<path d="M250 86l-13 7v70l13-7z" fill="#a9713f"/>${card(3, 264, 118)}` : lockIcon(264, 120, now === 3)}</g>
      <g>${doorOpen ? '<rect x="312" y="28" width="72" height="138" fill="#fff3c4"/><path d="M312 166L340 120h16l28 46z" fill="#8ccf6c"/><circle cx="366" cy="58" r="11" fill="#ffb42e"/><path d="M312 28L292 16V184L312 166z" fill="#5b8f7d"/><rect x="312" y="28" width="72" height="138" fill="none" stroke="#3e6d5d" stroke-width="6"/>' : `<rect x="312" y="28" width="72" height="138" rx="3" fill="#5b8f7d" stroke="#3e6d5d" stroke-width="6"/><path d="M324 42h48v44h-48zM324 98h48v56h-48z" fill="none" stroke="#3e6d5d" stroke-width="3"/><circle cx="321" cy="98" r="5" fill="#ffd23f"/>${game?.door ? game.door.map((l, n) => `<text x="${331 + n * 11.500}" y="69" text-anchor="middle" font-size="10">${l.sign.icon}</text>`).join('') : ''}${now < 0 ? lockIcon(348, 126, true) : ''}`}</g></svg>`;
  }

  const Escape = window.Escape = Mixed.define({
    id: 'escape', name: 'Выбраться из комнаты', icon: '🔐',
    desc: 'Открой четыре замка и подбери код к двери.',
    art: () => '<svg viewBox="0 0 120 120"><path d="M36 54V38a24 24 0 0 1 48 0v16" fill="none" stroke="#5b8f7d" stroke-width="11"/><rect x="22" y="52" width="76" height="58" rx="11" fill="#ffd23f" stroke="#c4921d" stroke-width="4"/><g fill="#fffdf4" stroke="#9a6d12" stroke-width="2.500"><rect x="31" y="68" width="17" height="25" rx="4"/><rect x="51.500" y="68" width="17" height="25" rx="4"/><rect x="72" y="68" width="17" height="25" rx="4"/></g><g font-size="17" font-weight="800" fill="#5b4a2a" text-anchor="middle"><text x="39.500" y="87">3</text><text x="60" y="87">?</text><text x="80.500" y="87">7</text></g></svg>',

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
        <div class="escape-found"><span aria-hidden="true">${lock.sign.icon}</span><b>${lock.digit}</b><small>${lock.sign.name} — это ${lock.digit}</small></div>
        <div class="mixed-actions"><button class="btn-primary" id="mixed-next" onclick="Escape.show()">${last ? 'К двери →' : 'К следующему замку →'}</button></div>`);
      this.focusNext();
    },

    // ── Дверь ─────────────────────────────────────────

    doorScreen() {
      const g = this.game;
      this.panel(`<h2>Дверь: подбери код</h2><div class="escape-room">${roomSvg(g)}</div><p class="mixed-help">Каждый знак — цифра с карточки. Вводи их в том порядке, в каком знаки стоят на двери.</p>`,
        `<div class="escape-cards" aria-label="Найденные карточки">${g.locks.map(l => `<div class="escape-found small"><span aria-hidden="true">${l.sign.icon}</span><b>${l.digit}</b><small>${l.sign.name}</small></div>`).join('')}</div>
        <div class="escape-code">${g.door.map((l, n) => `<label><span aria-hidden="true">${l.sign.icon}</span><input data-code="${n}" type="text" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="Цифра для знака «${l.sign.name}»" oninput="Escape.digit(${n}, this)" onkeydown="if(event.key==='Enter')Escape.openDoor()"></label>`).join('')}</div>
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
