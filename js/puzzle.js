// Пазл знаний: верный ответ — деталь картинки, ошибка — пробел.
// Картинку ребёнок складывает сам. Общий ход и подбор задач — в js/mixed.js.
(() => {
  const COLS = 4, ROWS = 3, CELL = 100, PAD = 22, TOTAL = Mixed.TOTAL;
  const {shuffled, plural} = Mixed;
  const details = n => `${n} ${plural(n, 'деталь', 'детали', 'деталей')}`;

  // ── Форма деталей ───────────────────────────────────

  // Выступ на стороне: +1 — наружу, −1 — внутрь, 0 — ровный край картинки.
  const right = (r, c) => c === COLS - 1 ? 0 : (r + c) % 2 ? 1 : -1;
  const bottom = (r, c) => r === ROWS - 1 ? 0 : (r + c) % 2 ? -1 : 1;

  function side(x, y, dx, dy, nx, ny, sign) {
    const p = (t, d) => `${x + dx * t + nx * d * sign} ${y + dy * t + ny * d * sign}`;
    if (!sign) return `L${p(100, 0)}`;
    return `L${p(38, 0)}C${p(42, 3)} ${p(40, 8)} ${p(37, 11)}C${p(30, 24)} ${p(70, 24)} ${p(63, 11)}C${p(60, 8)} ${p(58, 3)} ${p(62, 0)}L${p(100, 0)}`;
  }

  function piecePath(i) {
    const c = i % COLS, r = Math.floor(i / COLS), x = c * CELL, y = r * CELL;
    return `M${x} ${y}`
      + side(x, y, 1, 0, 0, -1, r ? -bottom(r - 1, c) : 0)
      + side(x + CELL, y, 0, 1, 1, 0, right(r, c))
      + side(x + CELL, y + CELL, -1, 0, 0, 1, bottom(r, c))
      + side(x, y + CELL, 0, -1, -1, 0, c ? -right(r, c - 1) : 0) + 'Z';
  }

  const box = i => `${(i % COLS) * CELL - PAD} ${Math.floor(i / COLS) * CELL - PAD} ${CELL + PAD * 2} ${CELL + PAD * 2}`;
  const face = i => `<g clip-path="url(#pz-clip-${i})"><use href="#pz-picture"/></g><path class="pz-edge" d="${piecePath(i)}"/>`;
  const pieceSvg = i => `<svg viewBox="${box(i)}" aria-hidden="true">${face(i)}</svg>`;

  // Картинка и вырезы деталей лежат в документе один раз, детали на них ссылаются.
  function mountDefs(picture) {
    document.getElementById('puzzle-defs')?.remove();
    const holder = document.createElement('div');
    holder.id = 'puzzle-defs';
    holder.innerHTML = `<svg width="0" height="0" aria-hidden="true"><defs><g id="pz-picture">${picture.svg}
      <image href="css/art/${picture.id}.webp" width="400" height="300"/></g>${
      Array.from({length: TOTAL}, (_, i) => `<clipPath id="pz-clip-${i}"><path d="${piecePath(i)}"/></clipPath>`).join('')}</defs></svg>`;
    document.body.appendChild(holder);
  }

  // ── Игра ────────────────────────────────────────────

  const Puzzle = window.Puzzle = Mixed.define({
    id: 'puzzle', name: 'Пазл знаний', icon: '🧩',
    desc: 'Собирай детали и сложи тайную картинку.',
    gained: '🧩 Деталь твоя', missed: 'Деталь потерялась, её можно будет вернуть',
    selected: null, justPlaced: null, piecePath,
    // Часть картинки — две соседние детали.
    zoneOf: i => Math.floor(i / COLS) * 2 + Math.floor((i % COLS) / 2),
    art: () => Mixed.cover(0, 0),

    prepare(g) {
      this.selected = null; this.justPlaced = null;
      g.picture = Mixed.another('puzzle_last_picture', PUZZLE_PICTURES);
      mountDefs(g.picture);
    },
    cleanup() { document.querySelectorAll('.puzzle-ghost').forEach(el => el.remove()); },

    hud() { return `🧩 Детали: ${this.have()} из ${TOTAL}`; },
    sceneTitle() { return `${this.game.phase === 'rescue' ? 'ВОЗВРАЩАЕМ ДЕТАЛИ' : 'ДЕТАЛИ ПАЗЛА'} · ${this.have()} ИЗ ${TOTAL}`; },
    scene() {
      return `<div class="puzzle-strip">${this.game.order.map(p => {
        const have = p.status === 'won' || p.status === 'placed';
        return `<span class="${have ? 'have' : p.status}">${have ? pieceSvg(p.i) : p.status === 'lost' ? '?' : ''}</span>`;
      }).join('')}</div>`;
    },

    show() { if (this.game.pieces.some(p => p.status === 'won')) this.build(); else this.report(); },

    // ── Сборка ────────────────────────────────────────

    boardSvg() {
      const placed = this.game.pieces.filter(p => p.status === 'placed');
      // На готовой иллюстрации убираем швы и сглаженные края вырезов.
      if (placed.length === TOTAL) {
        return `<svg viewBox="0 0 400 300" role="img" aria-label="${this.game.picture.name}"><use href="#pz-picture"/></svg>`;
      }
      // Пустые места снизу: выступы соседних деталей ложатся поверх них.
      return `<svg viewBox="0 0 400 300" aria-hidden="true">${
        this.game.pieces.filter(p => p.status !== 'placed').map(p => `<path class="pz-hole" d="${piecePath(p.i)}"/>`).join('')}${
        placed.map(p => `<g class="${p.i === this.justPlaced ? 'pz-new' : ''}">${face(p.i)}</g>`).join('')}</svg>`;
    },

    slotName(i) { return `Ряд ${Math.floor(i / COLS) + 1}, место ${i % COLS + 1}`; },

    build() {
      const g = this.game, gaps = this.lost().length;
      this.selected = null; this.justPlaced = null;
      const tray = shuffled(g.pieces.filter(p => p.status === 'won'));
      this.panel(`<h2>${g.phase === 'rescue' ? 'Поставь возвращённые детали' : 'Собери картинку'}</h2>
          <div class="puzzle-board" id="puzzle-board"><div id="puzzle-face">${this.boardSvg()}</div>
          <div class="puzzle-slots" id="puzzle-slots">${g.pieces.map(p => `<button type="button" data-slot="${p.i}" onclick="Puzzle.dropSelected(${p.i})"></button>`).join('')}</div></div>`,
        `<p class="mixed-help">Перетащи деталь на место. Или нажми на деталь, а потом на место.</p>
          <div class="puzzle-tray" id="puzzle-tray">${tray.map((p, n) => `<button type="button" class="puzzle-piece" data-piece="${p.i}" aria-pressed="false" aria-label="Деталь ${n + 1}: ${g.picture.zones[p.zone][1]}">${pieceSvg(p.i)}</button>`).join('')}</div>
          <p class="mixed-status" id="mixed-status" role="status" aria-live="polite">${gaps ? `Потеряно: ${details(gaps)}. Вернём, когда поставишь эти.` : 'Все детали у тебя!'}</p>`);
      document.querySelectorAll('.puzzle-piece').forEach(el => this.bindPiece(el, Number(el.dataset.piece)));
      this.refreshSlots();
    },

    refreshSlots() {
      document.querySelectorAll('#puzzle-slots button').forEach(el => {
        const i = Number(el.dataset.slot), placed = this.game.pieces[i].status === 'placed';
        el.disabled = placed;
        el.setAttribute('aria-label', `${this.slotName(i)}: ${placed ? 'деталь на месте' : 'пусто'}`);
      });
    },

    select(i) {
      this.selected = this.selected === i ? null : i;
      document.querySelectorAll('.puzzle-piece').forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset.piece) === this.selected)));
      this.say(this.selected === null ? 'Выбери деталь.' : 'Теперь нажми на место в картинке.');
    },

    dropSelected(slot) {
      if (this.selected === null) { this.say('Сначала выбери деталь.'); return; }
      this.place(this.selected, slot);
    },

    place(i, slot) {
      const piece = this.game?.pieces[i];
      if (!piece || piece.status !== 'won') return false;
      const el = document.querySelector(`.puzzle-piece[data-piece="${i}"]`);
      if (i !== slot) {
        this.say('Сюда не подходит. Сравни рисунок и форму краёв.', true);
        if (el) { el.classList.remove('miss'); void el.offsetWidth; el.classList.add('miss'); }
        return false;
      }
      piece.status = 'placed'; this.selected = null; this.justPlaced = i;
      const next = el?.nextElementSibling || el?.previousElementSibling;
      el?.remove();
      document.getElementById('puzzle-face').innerHTML = this.boardSvg();
      this.refreshSlots();
      const left = this.game.pieces.filter(p => p.status === 'won').length;
      if (!left) { this.report(); return true; }
      this.say(`Подошла! Осталось: ${details(left)}.`);
      next?.focus({preventScroll: true});
      return true;
    },

    // Мышь, палец и перо: короткое нажатие выбирает деталь, движение — тащит.
    // Движение слушаем на окне: захват указателя срабатывает не всегда
    // (например, пока вкладка не в фокусе), и деталь застревала бы в лотке.
    bindPiece(el, i) {
      let start = null, ghost = null, moved = false, live = null;
      const slotAt = e => {
        const r = document.getElementById('puzzle-slots').getBoundingClientRect();
        const c = Math.floor((e.clientX - r.left) / (r.width / COLS)), row = Math.floor((e.clientY - r.top) / (r.height / ROWS));
        return c >= 0 && c < COLS && row >= 0 && row < ROWS ? row * COLS + c : -1;
      };
      const mark = slot => document.querySelectorAll('#puzzle-slots button').forEach(b => b.classList.toggle('target', Number(b.dataset.slot) === slot && !b.disabled));
      const clean = () => { live?.abort(); live = null; ghost?.remove(); ghost = null; start = null; el.classList.remove('dragging'); mark(-1); };
      const move = e => {
        if (e.pointerId !== start.id) return;
        if (!el.isConnected) { clean(); return; }   // ушли с экрана, не отпустив деталь
        if (!ghost) {
          if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return;
          moved = true;
          ghost = document.createElement('div');
          ghost.className = 'puzzle-ghost';
          // В руке деталь того же размера, что и на картинке.
          ghost.style.width = `${document.getElementById('puzzle-slots').getBoundingClientRect().width / COLS * (CELL + PAD * 2) / CELL}px`;
          ghost.innerHTML = pieceSvg(i);
          document.body.appendChild(ghost);
          el.classList.add('dragging');
        }
        ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`;
        mark(slotAt(e));
      };
      const drop = e => {
        if (e.pointerId !== start.id) return;
        const slot = ghost && el.isConnected ? slotAt(e) : -1;
        clean();
        if (slot >= 0) this.place(i, slot);
      };
      el.addEventListener('pointerdown', e => {
        if (e.button || start) return;
        moved = false; start = {x: e.clientX, y: e.clientY, id: e.pointerId};
        live = new AbortController();
        const opts = {signal: live.signal};
        window.addEventListener('pointermove', move, opts);
        window.addEventListener('pointerup', drop, opts);
        window.addEventListener('pointercancel', e => { if (e.pointerId === start.id) clean(); }, opts);
        el.setPointerCapture(e.pointerId);   // не терять мышь за краем окна
      });
      el.addEventListener('click', e => {
        if (moved && e.detail) { moved = false; return; }   // это конец перетаскивания
        this.select(i);
      });
    },

    // ── Итог ──────────────────────────────────────────

    report() {
      const g = this.game, lost = this.lost(), full = !lost.length;
      this.selected = null;
      const text = this.first() === TOTAL ? 'Ни одной потерянной детали!' : full ? 'Все потерянные детали вернулись.' : 'Пробел показывает тему, которую стоит повторить. Реши другую задачу — и деталь вернётся.';
      this.panel(`<h2>${full ? `🎉 Картинка собрана: «${g.picture.name}»` : `${lost.length === TOTAL ? 'Пока пусто' : 'Почти готово'}: ${plural(lost.length, 'остался', 'осталось', 'осталось')} ${lost.length} ${plural(lost.length, 'пробел', 'пробела', 'пробелов')}`}</h2>
          <div class="puzzle-board ${full ? 'done' : ''}"><div>${this.boardSvg()}</div>
          <div class="puzzle-slots">${g.pieces.map(p => `<span>${p.status === 'lost' ? p.topic.icon : ''}</span>`).join('')}</div></div>`,
        `<p class="mixed-help">${this.firstText()} ${text}</p>
          ${full ? this.actions('🧩 Новый пазл', 'Puzzle.start()') : this.actions(`Вернуть ${details(lost.length)} →`, 'Puzzle.rescue()')}
          ${this.rows((z, gaps, back) => {
            const [icon, name] = g.picture.zones[z];
            return [icon, `${name}: ${gaps ? `${details(gaps)} ${gaps === 1 ? 'потеряна' : 'потеряны'}` : back ? `${details(back)} ${back === 1 ? 'возвращена' : 'возвращены'}` : 'обе детали с первого раза'}`];
          })}`);
      this.focusNext();
    },
  });
})();
