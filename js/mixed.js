// Большая проверка: общее для пазла, ракеты, детектива и комнаты.
//
// 12 задач из шести тем, по две на тему. Каждая тема отвечает за свою часть
// игры (zone): область картинки, деталь ракеты, улику. Игра описывает только
// своё оформление и ход, а подбор тем и задач, раунд и прогресс — здесь.
(() => {
  const TOTAL = 12, ZONES = 6;

  // Прежние темы не хранят класс, а проверка обязана не выходить за класс ребёнка.
  // Координат нет: им нужны отрицательные числа, это 6 класс.
  const OLD_TOPIC_GRADE = {multiplication: 2, expressions: 3, speed: 4, fractions: 5, numbers5: 5, divisibility: 5, percentages: 5};

  const shuffled = list => list.map(v => ({v, r: Math.random()})).sort((a, b) => a.r - b.r).map(x => x.v);
  const plural = (n, one, few, many) => n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many;
  const signature = q => `${q.question}|${q.correctAnswer}`;
  const content = () => document.getElementById('game-content');

  // ── Темы ────────────────────────────────────────────

  /** Темы, посильные в этом классе и уже открытые ребёнком. */
  function candidates(grade) {
    const topics = window.TOPICS.filter(t => {
      const min = t.min ?? OLD_TOPIC_GRADE[t.id];
      // Счёт и слоги первого класса ничего не проверяют начиная с третьего.
      return min && min <= grade && !(grade > 2 && min === 1) && App.isUnlocked(t);
    }).map(t => ({key: t.id, id: t.id, name: t.name, icon: t.icon, subject: t.subject}));
    // Грядки Петерсон — только те, что ребёнок уже начал.
    for (const lesson of window.PetersonBank?.lessons || []) {
      if (lesson.grade !== grade) continue;
      const stage = [2, 1, 0].find(i => window.Peterson?.status(lesson.id, i).plays);
      if (stage !== undefined) topics.push({key: `${lesson.id}_step${stage}`, id: lesson.id, stage, name: lesson.name, icon: lesson.icon, subject: 'math'});
    }
    return topics;
  }

  /** Чем больше ошибок в теме, тем чаще она попадает в проверку. */
  function weight(topic) {
    const s = Learning.stats(topic.key);
    return 1 + Math.min(s.review, 5) + (s.attempts ? (100 - s.accuracy) / 25 : 1);
  }

  function draw(pool, count) {
    const rest = [...pool], out = [];
    while (rest.length && out.length < count) {
      let r = Math.random() * rest.reduce((sum, t) => sum + weight(t), 0);
      let i = rest.findIndex(t => (r -= weight(t)) < 0);
      if (i < 0) i = rest.length - 1;
      out.push(...rest.splice(i, 1));
    }
    return out;
  }

  /** Поровну математики и русского; нехватку одного предмета закрывает другой. */
  function choose(pool) {
    const out = [...draw(pool.filter(t => t.subject === 'math'), ZONES / 2), ...draw(pool.filter(t => t.subject === 'russian'), ZONES / 2)];
    out.push(...draw(pool.filter(t => !out.includes(t)), ZONES - out.length));
    for (let i = 0; out.length && out.length < ZONES; i++) out.push(out[i]);
    return shuffled(out);
  }

  async function pickTopics(grade) {
    let pool = candidates(grade);
    for (;;) {
      const chosen = choose(pool), failed = new Set();
      await Promise.all(chosen.map(async t => {
        if (t.stage !== undefined || LearningBank.bank[t.id] || LearningBank.generators[t.id]) return;
        try { t.module = (await Mixed.loadTopic(t.id)).Topic; } catch { failed.add(t.id); }
      }));
      if (!failed.size) return chosen;
      pool = pool.filter(t => !failed.has(t.id));   // файл темы не загрузился — берём другую
    }
  }

  // ── Вопросы ─────────────────────────────────────────

  /** Старые генераторы не знают класса: убираем отрицательные ответы, а до 5-го — и десятичные. */
  const suits = (topic, q, grade) => !topic.module || typeof q.correctAnswer !== 'number'
    || q.correctAnswer >= 0 && (grade >= 5 || Number.isInteger(q.correctAnswer));

  function fresh(topic, grade) {
    if (topic.stage !== undefined) return PetersonBank.make(topic.id, topic.stage);
    if (LearningBank.generators[topic.id]) return LearningBank.generators[topic.id](grade);
    return topic.module.question();
  }

  /**
   * Новая задача темы. seen — уже показанные в этой игре, avoid — только что
   * проваленная: её не вернём, даже если банк темы закончился.
   */
  function makeQuestion(topic, grade, seen, {review = false, avoid = null} = {}) {
    const bank = LearningBank.bank[topic.id]?.filter(q => q.grade <= grade);
    const isNew = q => !seen.has(signature(q));
    let q = null;
    if (review) {
      const saved = Object.values(Learning.read(topic.key))
        .filter(v => v.needsReview && !v.question.canvas && !(v.question.grade > grade))
        .map(v => bank ? bank.find(b => b.id === v.question.id) : v.question).filter(Boolean);
      q = shuffled(saved.filter(isNew))[0];
    }
    if (!q && bank) q = shuffled(bank.filter(isNew))[0] || shuffled(bank.filter(b => signature(b) !== avoid))[0];
    if (!q) for (let tries = 0; tries < 200; tries++) {
      const next = fresh(topic, grade);
      if (!suits(topic, next, grade) || signature(next) === avoid) continue;
      q = next;
      if (isNew(next)) break;
    }
    seen.add(signature(q));
    q = {...q, id: q.id || `${topic.key}:${q.question}:${q.correctAnswer}`};
    if (q.options) q.options = shuffled(q.options);
    return q;
  }

  // ── Общий ход игры ──────────────────────────────────
  //
  // Игра (js/puzzle.js, js/rocket.js, js/detective.js, js/escape.js) задаёт:
  //   id, name, icon, desc, art()    — карточка на главной
  //   gained, missed                 — добавка к отзыву после ответа
  //   prepare(game)                  — свои данные новой игры
  //   scene(), sceneTitle(), hud()   — что видно над вопросом и в шапке
  //   show()                         — экран после вопросов
  //   begin()                        — если вопросы идут не через Round
  //   cleanup()                      — снять таймеры и временные элементы

  const base = {
    game: null, gained: '', missed: '',
    prepare() {}, cleanup() {}, scene: () => '', sceneTitle: () => '',
    zoneOf: i => Math.floor(i / 2),
    begin() { this.ask(this.game.order); },

    async start() {
      const ticket = ++Mixed.ticket, grade = Number(App.grade) || 5;
      Round.stop(); Round.hidePopup(); Engine.stopGame();
      this.game = null;
      App.currentTopic = this.id;
      document.getElementById('home-screen').hidden = true;
      document.getElementById('game-screen').hidden = false;
      document.body.classList.remove('curriculum-mode', 'mini-game-mode');
      document.body.classList.add('playing');
      Round.mode = window.GAME_MODES[this.id]; Round.mode.init();
      document.querySelector('#game-screen .btn-back').textContent = `← ${this.icon} ${this.name}`;
      content().innerHTML = '<p class="answer-feedback" role="status">Собираем задания…</p>';

      const topics = await pickTopics(grade);
      if (ticket !== Mixed.ticket || App.currentTopic !== this.id) return;   // ребёнок уже ушёл
      // Модули прежних тем при загрузке ставят в window.Topic себя.
      window.Topic = {init: () => this.start()};

      const pieces = Array.from({length: TOTAL}, (_, i) => ({i, zone: this.zoneOf(i), topic: topics[this.zoneOf(i)], status: 'waiting', first: false, failed: null}));
      // Две задачи одной темы не идут подряд: сначала по одной из каждой части.
      const zones = topics.map((_, z) => shuffled(pieces.filter(p => p.zone === z)));
      const head = shuffled(zones.map(z => z[0]));
      let tail = shuffled(zones.map(z => z[1]));
      if (tail[0].zone === head.at(-1).zone) tail = [...tail.slice(1), tail[0]];
      this.game = {grade, topics, pieces, order: [...head, ...tail], phase: 'check', seen: new Set(), current: null, isRecord: false};
      this.prepare(this.game);
      this.begin();
    },

    /** Раунд вопросов: по одному на каждую часть из списка. */
    ask(queue) {
      const g = this.game, line = [...queue], opened = new Set();
      document.body.classList.remove('mixed-panel-mode');
      Round.start({topicId: this.id, modeId: this.id, rounds: queue.length, review: false, next: () => {
        const piece = g.current = line.shift();
        const review = g.phase === 'check' && !opened.has(piece.topic.key);   // первой — задача на повторение
        opened.add(piece.topic.key);
        const q = makeQuestion(piece.topic, g.grade, g.seen, {review, avoid: piece.failed});
        piece.asked = signature(q);
        return q;
      }});
    },

    answer(correct) {
      const p = this.game.current;
      p.status = correct ? 'won' : 'lost';
      if (correct && this.game.phase === 'check') p.first = true;
      if (!correct) p.failed = p.asked;
      const feedback = document.querySelector('.answer-feedback');
      if (feedback) feedback.textContent += ` · ${correct ? this.gained : this.missed}`;
      this.drawScene();
    },

    have() { return this.game ? this.game.pieces.filter(p => p.status === 'won' || p.status === 'placed').length : 0; },
    lost() { return this.game.pieces.filter(p => p.status === 'lost'); },
    first() { return this.game.pieces.filter(p => p.first).length; },
    own(zone) { return this.game.pieces.filter(p => p.zone === zone); },

    drawScene() {
      const scene = document.getElementById('mixed-scene');
      scene.hidden = false;
      scene.innerHTML = this.game ? `<div class="garden-caption">${this.sceneTitle()}</div>${this.scene()}` : '';
    },

    saveRecord() { this.game.isRecord = Engine.saveRecord(this.id, this.id, this.first()); },

    afterQuestions() {
      if (this.game.phase === 'check') this.saveRecord();
      this.show();
    },

    /** Вернуть потерянное: по другой задаче той же темы, уже с подсказками. */
    rescue() {
      this.game.phase = 'rescue';
      this.ask(shuffled(this.lost()));
    },

    /** Экран во всю панель: слева сцена, справа текст и кнопки. */
    panel(main, side) {
      document.body.classList.add('mixed-panel-mode');
      content().innerHTML = `<div class="mixed-panel"><div class="mixed-main">${main}</div><div class="mixed-side">${side}</div></div>`;
      content().scrollTop = 0;
      Engine.updateScoreDisplay(this.hud());
    },

    say(text, bad = false) {
      const el = document.getElementById('mixed-status');
      if (el) { el.textContent = text; el.classList.toggle('bad', bad); }
    },

    firstText() {
      return `С первого раза: <b>${this.first()} из ${TOTAL}</b>${this.game.isRecord ? ' · 🎉 новый рекорд' : ''}.`;
    },

    actions(label, call, extra = '') {
      return `<div class="mixed-actions"><button class="btn-primary" id="mixed-next" onclick="${call}">${label}</button><button class="btn-ghost" onclick="App.goHome()">🏠 На главную</button>${extra}</div>`;
    },
    focusNext() { document.getElementById('mixed-next')?.focus({preventScroll: true}); },

    /** Итог по темам. describe(zone, потеряно, возвращено) → [значок, пояснение]. */
    rows(describe) {
      return `<ul class="mixed-report">${this.game.topics.map((topic, z) => {
        const own = this.own(z), gaps = own.filter(p => p.status === 'lost').length, back = own.filter(p => p.status !== 'lost' && !p.first).length;
        const [icon, text] = describe(z, gaps, back);
        const marks = own.map(p => p.status === 'lost' ? '<i class="gap">?</i>' : p.first ? '<i>✓</i>' : '<i class="back">↻</i>').join('');
        return `<li class="${gaps ? 'weak' : ''}"><span class="mixed-zone" aria-hidden="true">${icon}</span><span><b>${topic.name}</b><small>${text}</small></span><span class="mixed-marks" aria-hidden="true">${marks}</span></li>`;
      }).join('')}</ul>`;
    },
  };

  const Mixed = window.Mixed = {
    TOTAL, ZONES, ticket: 0, games: [],
    shuffled, plural, signature, content, candidates, choose, makeQuestion,
    loadTopic: id => import(`./topics/${id}.js`),

    // Четыре обложки хранятся на одном листе, у каждой свой прямоугольник.
    cover(col, row) {
      return `<svg viewBox="${col * 600 + 3} ${row * 400 + 3} 594 359" aria-hidden="true">
        <image href="css/art/covers.webp" width="1200" height="800"/></svg>`;
    },

    /** Не повторять подряд одну и ту же картинку или историю. */
    another(key, list) {
      const last = localStorage.getItem(key);
      const next = shuffled(list.filter(x => x.id !== last))[0];
      localStorage.setItem(key, next.id);
      return next;
    },

    define(own) {
      const game = Object.assign(Object.create(base), own);
      window.GAME_MODES[own.id] = {
        limitMs: 0, manual: true, retry: false, endless: false, icon: own.icon,
        // Проверка — без подсказок, возврат потерянного — это уже тренировка.
        get hints() { return game.game?.phase === 'rescue'; },
        init() {
          document.getElementById('game-canvas').hidden = true;
          document.body.classList.add('learning-mode', 'mixed-mode', `mixed-${own.id}`);
          document.body.classList.remove('mixed-panel-mode');
          game.drawScene();
        },
        progressKey: () => game.game?.current?.topic.key,
        questionLabel: () => { const t = game.game.current.topic; return `${t.icon} ${t.name}`; },
        onAnswer({correct}) { game.answer(correct); return {}; },
        isOver: () => false,
        hudLabel: () => game.hud(),
        onComplete() { game.afterQuestions(); },
        stop() {
          document.body.classList.remove('learning-mode', 'mixed-mode', `mixed-${own.id}`, 'mixed-panel-mode');
          document.getElementById('game-canvas').hidden = false;
          const scene = document.getElementById('mixed-scene');
          if (scene) scene.hidden = true;
          game.cleanup();
        },
      };
      this.games.push(game);
      return game;
    },

    renderHome() {
      const el = document.getElementById('mixed-home');
      if (!el) return;
      el.innerHTML = `<div class="curriculum-kicker">МАТЕМАТИКА И РУССКИЙ</div><h2>Большая проверка</h2>
        <p>Выбери игру и реши 12 задач из шести тем. Играй без таймера и исправляй ошибки.</p>
        <div class="mixed-cards">${this.games.map(g => {
          const best = Engine.getRecord(g.id, g.id);
          return `<button type="button" class="mixed-card card-${g.id}" data-game="${g.id}" onclick="Mixed.play('${g.id}')"><span class="mixed-art" aria-hidden="true">${g.art()}</span><b>${g.name}</b><span class="mixed-desc">${g.desc}</span><small>${best ? `С первого раза: ${best} из ${TOTAL}` : 'Начать →'}</small></button>`;
        }).join('')}</div>`;
    },

    play(id) { return this.games.find(g => g.id === id)?.start(); },
  };
})();
