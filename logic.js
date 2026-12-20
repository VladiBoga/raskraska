// Раздел «Развитие логики»: карта уровней, задания голосом, призы-машинки и гараж
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, k) => shuffle(a).slice(0, k);

  /* ---------- Голос и звуки ---------- */
  let ruVoice = null;
  function findVoice() {
    try {
      const vs = speechSynthesis.getVoices();
      ruVoice = vs.find((v) => /^ru/i.test(v.lang) && /google/i.test(v.name)) || vs.find((v) => /^ru/i.test(v.lang)) || null;
    } catch (e) {}
  }
  try { findVoice(); speechSynthesis.onvoiceschanged = findVoice; } catch (e) {}
  function speak(text) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ru-RU'; if (ruVoice) u.voice = ruVoice;
      u.rate = 0.92; u.pitch = 1.1;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  let ac = null;
  function tone(notes) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      let t = ac.currentTime;
      for (const [f, d] of notes) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.05); t += d * 0.8;
      }
    } catch (e) {}
  }
  const yay = () => tone([[660, 0.12], [880, 0.12], [1320, 0.25]]);
  const nope = () => tone([[300, 0.18], [240, 0.22]]);

  /* ---------- Машинки-призы ---------- */
  const W = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2b33" stroke="#1d2433" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="#dfe3ea"/>`;
  const S = 'stroke="#1d2433" stroke-width="4" stroke-linejoin="round"';
  const GL = '#bfe6ff';
  const BODY = {
    sedan: (c) => `<path ${S} fill="${c}" d="M18 92V72Q18 62 30 61L62 57L80 37Q85 32 93 32H130Q138 32 143 38L160 57L178 60Q188 62 188 73V92Z"/><path ${S} fill="${GL}" d="M86 42H108V57H70Z"/><path ${S} fill="${GL}" d="M116 42H132Q136 42 139 46L149 57H116Z"/><path ${S} d="M112 60V90"/><circle cx="181" cy="72" r="6" fill="#ffe56b" ${S}/>${W(58, 94, 17)}${W(150, 94, 17)}`,
    race: (c, d) => `<path ${S} fill="${d}" d="M12 82L8 58H38L34 80"/><path ${S} fill="${c}" d="M10 98Q10 84 28 82L72 76L88 60H128L144 76L178 80Q192 82 192 92V100H10Z"/><path ${S} fill="${GL}" d="M94 64H124L134 76H84Z"/><circle cx="112" cy="89" r="10" fill="#fff" ${S}/><path ${S} d="M40 92H72M150 92H180"/>${W(50, 100, 17)}${W(158, 100, 17)}`,
    truck: (c, d) => `<rect ${S} fill="${d}" x="12" y="34" width="112" height="62" rx="6"/><path ${S} fill="${c}" d="M124 96V50H160Q168 50 173 56L188 74Q191 78 191 84V96Z"/><path ${S} fill="${GL}" d="M132 57H157L170 74H132Z"/><circle cx="184" cy="86" r="5" fill="#ffe56b" ${S}/>${W(40, 98, 15)}${W(96, 98, 15)}${W(164, 98, 15)}`,
    bus: (c, d) => `<rect ${S} fill="${c}" x="10" y="28" width="182" height="68" rx="16"/><rect ${S} fill="${GL}" x="22" y="40" width="30" height="24" rx="5"/><rect ${S} fill="${GL}" x="60" y="40" width="30" height="24" rx="5"/><rect ${S} fill="${GL}" x="98" y="40" width="30" height="24" rx="5"/><rect ${S} fill="${GL}" x="158" y="40" width="26" height="30" rx="5"/><rect ${S} fill="${d}" x="136" y="40" width="16" height="54" rx="3"/><path ${S} d="M10 74H134M152 76H192"/>${W(48, 98, 15)}${W(162, 98, 15)}`,
    jeep: (c, d) => `<circle cx="16" cy="70" r="14" fill="#2b2b33" ${S}/><path ${S} fill="${c}" d="M20 92V58Q20 50 28 50H56L68 30H136Q144 30 146 38L150 50H180Q188 50 188 58V92Z"/><path ${S} fill="${GL}" d="M74 38H102V52H66Z"/><path ${S} fill="${GL}" d="M110 38H136L139 52H110Z"/><rect ${S} fill="${d}" x="20" y="64" width="168" height="10"/>${W(56, 96, 20)}${W(152, 96, 20)}`,
    monster: (c, d) => `<path ${S} d="M60 70V86M146 70V86" stroke-width="7"/><path ${S} fill="${c}" d="M18 74V56Q18 48 28 47L60 44L74 26H128Q136 26 141 32L152 44L178 47Q188 48 188 58V74Z"/><path ${S} fill="${GL}" d="M80 32H104V44H70Z"/><path ${S} fill="${GL}" d="M112 32H128L138 44H112Z"/><path ${S} fill="${d}" d="M30 62L50 52L70 62L90 52L110 62L130 52L150 62L170 52L178 60"/>${W(56, 98, 28)}${W(150, 98, 28)}`,
    tractor: (c, d) => `<rect ${S} fill="${c}" x="66" y="60" width="118" height="32" rx="8"/><path ${S} fill="${c}" d="M44 70L48 20H100L104 70Z"/><path ${S} fill="${GL}" d="M58 30H92L94 58H56Z"/><rect ${S} fill="${d}" x="150" y="34" width="10" height="28" rx="3"/>${W(64, 92, 32)}${W(164, 102, 18)}`,
    icecream: (c, d) => `<path ${S} fill="#f5c58b" d="M70 26L82 2L94 26Z"/><circle cx="82" cy="4" r="11" fill="${d}" ${S}/><path ${S} fill="${c}" d="M12 96V40Q12 30 22 30H130L160 58H184Q191 58 191 66V96Z"/><rect ${S} fill="${GL}" x="30" y="42" width="72" height="28" rx="6"/><path ${S} fill="${d}" d="M30 42H102V50Q93 56 84 50Q75 56 66 50Q57 56 48 50Q39 56 30 50Z"/><path ${S} fill="${GL}" d="M130 38L152 58H130Z"/>${W(44, 98, 15)}${W(156, 98, 15)}`,
    van: (c, d) => `<path ${S} fill="${c}" d="M12 96V40Q12 30 24 30H146Q156 30 162 40L184 66Q191 72 191 80V96Z"/><path ${S} fill="${GL}" d="M140 40Q148 40 152 46L166 64H140Z"/><rect ${S} fill="${GL}" x="26" y="40" width="40" height="22" rx="5"/><rect ${S} fill="${GL}" x="76" y="40" width="40" height="22" rx="5"/><path ${S} fill="${d}" d="M12 70H191V80H12Z"/>${W(46, 98, 15)}${W(156, 98, 15)}`,
    camper: (c, d) => `<rect ${S} fill="${d}" x="30" y="14" width="80" height="18" rx="6"/><path ${S} fill="${c}" d="M12 96V40Q12 30 24 30H146Q156 30 162 40L184 66Q191 72 191 80V96Z"/><path ${S} fill="${GL}" d="M140 40Q148 40 152 46L166 64H140Z"/><rect ${S} fill="${GL}" x="24" y="42" width="34" height="22" rx="5"/><rect ${S} fill="#fff" x="70" y="40" width="26" height="50" rx="4"/><path ${S} fill="none" d="M12 76Q60 66 100 78T191 76"/>${W(46, 98, 15)}${W(156, 98, 15)}`,
    digger: (c, d) => `<rect ${S} fill="#555" x="14" y="86" width="120" height="28" rx="14"/>${W(30, 100, 8)}${W(58, 100, 8)}${W(88, 100, 8)}${W(118, 100, 8)}<rect ${S} fill="${c}" x="20" y="56" width="104" height="30" rx="6"/><rect ${S} fill="${c}" x="26" y="18" width="54" height="40" rx="6"/><rect ${S} fill="${GL}" x="34" y="26" width="38" height="24" rx="4"/><path ${S} fill="${d}" d="M110 68L152 22L162 30L122 78Z"/><path ${S} fill="${d}" d="M152 22L188 52L180 60L146 32Z"/><path ${S} fill="#888" d="M172 56L196 64L190 92L164 84Z"/>`,
  };
  function carSVG(car, cls) {
    let c = car.c, defs = '';
    if (c === 'rainbow') {
      defs = '<defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#ff3b3b"/><stop offset=".25" stop-color="#ffb21f"/><stop offset=".5" stop-color="#3cc84a"/><stop offset=".75" stop-color="#2f8cff"/><stop offset="1" stop-color="#9b4dff"/></linearGradient></defs>';
      c = 'url(#rb)';
    }
    let extra = '';
    if (car.x === 'taxi') extra = `<rect ${S} fill="#fff" x="96" y="20" width="28" height="12" rx="3"/><path d="M24 66h8v8h-8zM40 66h8v8h-8zM56 66h8v8h-8zM120 66h8v8h-8zM136 66h8v8h-8zM152 66h8v8h-8zM168 66h8v8h-8z" fill="#1d2433"/>`;
    if (car.x === 'police') extra = `<rect ${S} fill="#2f6dff" x="96" y="22" width="14" height="10" rx="3"/><rect ${S} fill="#ff3b3b" x="110" y="22" width="14" height="10" rx="3"/><path d="M20 70H186V80H20Z" fill="#2f6dff"/>`;
    if (car.x === 'fire') extra = `<path ${S} d="M16 26L118 16M16 34L118 24M30 33L29 25M50 31L49 23M70 29L69 21M90 27L89 19M110 25L109 17"/><rect ${S} fill="#2f6dff" x="138" y="40" width="18" height="10" rx="3"/>`;
    return `<svg class="${cls || ''}" viewBox="-4 -14 208 140">${defs}${BODY[car.t](c, car.d)}${extra}</svg>`;
  }
  const CARS = [
    { t: 'sedan', c: '#ff4d4d', n: 'Красная машинка' },
    { t: 'sedan', c: '#ffd02f', x: 'taxi', n: 'Такси' },
    { t: 'race', c: '#2f8cff', d: '#1d4fbf', n: 'Синяя гоночная' },
    { t: 'truck', c: '#ff8a1f', d: '#47b54f', n: 'Грузовик' },
    { t: 'bus', c: '#ffb21f', d: '#ff7a1f', n: 'Автобус' },
    { t: 'sedan', c: '#ffffff', x: 'police', n: 'Полицейская машина' },
    { t: 'truck', c: '#ff3b3b', d: '#ff3b3b', x: 'fire', n: 'Пожарная машина' },
    { t: 'jeep', c: '#4caf50', d: '#2e7d32', n: 'Джип' },
    { t: 'tractor', c: '#3cc84a', d: '#555', n: 'Трактор' },
    { t: 'icecream', c: '#ffd1e6', d: '#ff5fa2', n: 'Фургон с мороженым' },
    { t: 'race', c: '#ff3b3b', d: '#222', n: 'Красная гоночная' },
    { t: 'monster', c: '#9b4dff', d: '#ffe14d', n: 'Монстр-трак' },
    { t: 'van', c: '#29b6f6', d: '#ffffff', n: 'Фургончик' },
    { t: 'digger', c: '#ffc61a', d: '#ff8a1f', n: 'Экскаватор' },
    { t: 'sedan', c: '#9b4dff', n: 'Фиолетовая машинка' },
    { t: 'camper', c: '#26c6b4', d: '#ff8a65', n: 'Дом на колёсах' },
    { t: 'race', c: '#ffcc00', d: '#ff8a00', n: 'Золотая гоночная' },
    { t: 'jeep', c: '#ff7a1f', d: '#6d4c41', n: 'Оранжевый джип' },
    { t: 'bus', c: '#43a047', d: '#1b5e20', n: 'Зелёный автобус' },
    { t: 'monster', c: 'rainbow', d: '#ffffff', n: 'Радужный монстр-трак' },
  ];
  const LEVELS = CARS.length;

  /* ---------- Прогресс ---------- */
  let prog = { done: 0 };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem('rk:logic') || '{}')); } catch (e) {}
  const saveProg = () => { try { localStorage.setItem('rk:logic', JSON.stringify(prog)); } catch (e) {} };

  /* ---------- Наборы картинок ---------- */
  const CAT = {
    fruit: ['🍎', '🍌', '🍐', '🍇', '🍓', '🍊', '🍒', '🍑'],
    animal: ['🐶', '🐱', '🐰', '🐻', '🦊', '🐸', '🐷', '🐮', '🐵', '🐼'],
    vehicle: ['🚗', '🚌', '🚒', '🚓', '🚜', '🚲', '🚀', '✈️', '🚂'],
    clothes: ['👕', '👖', '🧦', '🧢', '👗', '🧤', '👟'],
    sweet: ['🍭', '🍬', '🍩', '🍰', '🍪', '🧁'],
    veg: ['🥕', '🥦', '🌽', '🍅', '🥒', '🥔'],
    sky: ['☀️', '☁️', '🌙', '⭐', '🌈', '⚡'],
    toy: ['🧸', '🎈', '⚽', '🪀', '🎁', '🪁'],
  };
  const ALL = [].concat(...Object.values(CAT));

  const em = (e, size, extra = '') => `<span class="em" style="font-size:${size}px;${extra}">${e}</span>`;
  let U = 8; // единица размера, зависит от площади задания

  function wrongFx(el) {
    nope();
    if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    speak(pick(['Попробуй ещё раз', 'Подумай ещё', 'Нет, не эта. Ещё разок!']));
  }

  // Общий вид «вопрос сверху, варианты снизу»
  function choiceTask(area, qHtml, options, correct, ok, size) {
    area.innerHTML = `<div class="q">${qHtml}</div><div class="opts">${options.map((o, i) => `<button class="card" data-i="${i}">${o}</button>`).join('')}</div>`;
    area.querySelector('.opts').addEventListener('click', (e) => {
      const b = e.target.closest('.card'); if (!b || area.dataset.locked) return;
      if (+b.dataset.i === correct) { b.classList.add('good'); ok(); } else wrongFx(b);
    });
    if (size) area.querySelector('.opts').style.setProperty('--s', size + 'px');
  }
  // Выбор прямо среди картинок
  function tapTask(area, items, correct, ok, cls = '') {
    area.innerHTML = `<div class="row ${cls}">${items.map((h, i) => `<button class="pickb" data-i="${i}">${h}</button>`).join('')}</div>`;
    area.querySelector('.row').addEventListener('click', (e) => {
      const b = e.target.closest('.pickb'); if (!b || area.dataset.locked) return;
      if (+b.dataset.i === correct) { b.classList.add('good'); ok(); } else wrongFx(b);
    });
  }

  /* ---------- Задания ---------- */
  const T = {};

  // Самое высокое / тонкое / большое / длинное
  T.extreme = (d) => {
    const n = d === 1 ? 3 : 4;
    const kind = pick(['tall', 'thin', 'big', 'train']);
    const lvls = shuffle([0.45, 0.62, 0.8, 1].slice(4 - n));
    const want = Math.random() < 0.5 ? 'max' : 'min';
    const idx = lvls.indexOf(want === 'max' ? Math.max(...lvls) : Math.min(...lvls));
    if (kind === 'tall') {
      return { say: want === 'max' ? 'Выбери самое высокое дерево' : 'Выбери самое низкое дерево',
        build: (a, ok) => tapTask(a, lvls.map((k) => `<svg class="tree" viewBox="0 0 60 200" style="height:${U * 40}px"><rect x="24" y="${200 - 30}" width="12" height="30" fill="#8d5a2b" stroke="#1d2433" stroke-width="3"/><path d="M30 ${200 - 30 - 170 * k}L6 ${170}H54Z" fill="#3cc84a" stroke="#1d2433" stroke-width="3" stroke-linejoin="round"/></svg>`), idx, ok, 'bottom') };
    }
    if (kind === 'thin') {
      const cols = shuffle(['#ff4d4d', '#2f8cff', '#ffc61a', '#3cc84a', '#9b4dff']);
      return { say: want === 'min' ? 'Выбери самый тонкий карандаш' : 'Выбери самый толстый карандаш',
        build: (a, ok) => tapTask(a, lvls.map((k, i) => { const w = 10 + 40 * k; return `<svg viewBox="0 0 64 200" style="height:${U * 38}px"><path d="M${32 - w / 2} 40H${32 + w / 2}V190H${32 - w / 2}Z" fill="${cols[i]}" stroke="#1d2433" stroke-width="3"/><path d="M${32 - w / 2} 40L32 4L${32 + w / 2} 40Z" fill="#f6dcb6" stroke="#1d2433" stroke-width="3" stroke-linejoin="round"/><path d="M${32 - w / 8} 17L32 4L${32 + w / 8} 17Z" fill="${cols[i]}"/></svg>`; }), idx, ok, 'bottom') };
    }
    if (kind === 'big') {
      const it = pick([
        { e: '🐟', big: 'самую большую рыбку', small: 'самую маленькую рыбку' },
        { e: '🍎', big: 'самое большое яблоко', small: 'самое маленькое яблоко' },
        { e: '🐘', big: 'самого большого слона', small: 'самого маленького слона' },
        { e: '🎈', big: 'самый большой шарик', small: 'самый маленький шарик' },
        { e: '⭐', big: 'самую большую звёздочку', small: 'самую маленькую звёздочку' },
        { e: '🐻', big: 'самого большого мишку', small: 'самого маленького мишку' },
      ]);
      return { say: 'Найди ' + (want === 'max' ? it.big : it.small),
        build: (a, ok) => tapTask(a, lvls.map((k) => em(it.e, U * 24 * k)), idx, ok, 'bottom') };
    }
    const lens = lvls.map((k) => Math.round(k * 5));
    return { say: want === 'max' ? 'Выбери самый длинный поезд' : 'Выбери самый короткий поезд',
      build: (a, ok) => { tapTask(a, lens.map((l) => em('🚂' + '🚃'.repeat(l), U * 7)), idx, ok, 'col'); } };
  };

  // Фигуры
  const SHAPES = {
    circle: { n: 'круг', p: '<circle cx="50" cy="50" r="42"/>' },
    square: { n: 'квадрат', p: '<rect x="10" y="10" width="80" height="80"/>' },
    triangle: { n: 'треугольник', p: '<path d="M50 8L94 90H6Z"/>' },
    star: { n: 'звёздочку', p: '<path d="M50 6L62 38L96 39L69 60L79 93L50 74L21 93L31 60L4 39L38 38Z"/>' },
    heart: { n: 'сердечко', p: '<path d="M50 90C10 62 2 40 14 24C26 8 44 14 50 28C56 14 74 8 86 24C98 40 90 62 50 90Z"/>' },
    rect: { n: 'прямоугольник', p: '<rect x="4" y="26" width="92" height="48"/>' },
    oval: { n: 'овал', p: '<ellipse cx="50" cy="50" rx="46" ry="28"/>' },
  };
  const COLORS = ['#ff4d4d', '#2f8cff', '#ffc61a', '#3cc84a', '#9b4dff', '#ff8a1f', '#ff5fa2', '#26c6b4'];
  const shapeSvg = (k, col, s) => `<svg viewBox="0 0 100 100" style="width:${s}px;height:${s}px"><g fill="${col}" stroke="#1d2433" stroke-width="5" stroke-linejoin="round">${SHAPES[k].p}</g></svg>`;
  T.shape = (d) => {
    const pool = d === 1 ? ['circle', 'square', 'triangle', 'star', 'heart'] : Object.keys(SHAPES);
    const mode = d === 1 ? 'name' : pick(['name', 'same', 'shadow']);
    if (mode === 'shadow') {
      const opts = sample(ALL, 3), ans = rnd(3);
      return { say: 'Чья это тень? Найди картинку', build: (a, ok) => choiceTask(a, `<div class="frame">${em(opts[ans], U * 26, 'filter:brightness(0)')}</div>`, opts.map((e) => em(e, U * 16)), ans, ok) };
    }
    const ks = sample(pool, d === 1 ? 3 : 4), ans = rnd(ks.length), cols = sample(COLORS, ks.length);
    if (mode === 'same') {
      return { say: 'Найди такую же фигуру', build: (a, ok) => choiceTask(a, `<div class="frame">${shapeSvg(ks[ans], '#ffffff', U * 22)}</div>`, ks.map((k, i) => shapeSvg(k, cols[i], U * 16)), ans, ok) };
    }
    return { say: 'Найди ' + SHAPES[ks[ans]].n, build: (a, ok) => tapTask(a, ks.map((k, i) => shapeSvg(k, cols[i], U * 22)), ans, ok) };
  };

  // Продолжи ряд
  T.sequence = (d) => {
    const pats = d === 1 ? ['AB'] : d === 2 ? ['AB', 'AAB', 'ABB'] : ['AAB', 'ABC', 'ABB', 'AABB'];
    const pat = pick(pats);
    const src = pick([CAT.sky, CAT.fruit, CAT.animal, CAT.toy, CAT.vehicle]);
    const letters = [...new Set(pat)];
    const map = {}; sample(src, letters.length).forEach((e, i) => { map[letters[i]] = e; });
    const len = d === 1 ? 5 : 6 + (d === 3 ? 1 : 0);
    const seq = Array.from({ length: len + 1 }, (_, i) => map[pat[i % pat.length]]);
    const ansE = seq[len];
    const others = shuffle(Object.values(map).filter((e) => e !== ansE).concat(sample(src.filter((e) => !Object.values(map).includes(e)), 2))).slice(0, 2);
    const opts = shuffle([ansE, ...others]);
    return { say: 'Что будет дальше? Продолжи ряд', build: (a, ok) => choiceTask(a, `<div class="seq">${seq.slice(0, len).map((e) => em(e, U * 11)).join('')}<span class="qm" style="font-size:${U * 10}px">?</span></div>`, opts.map((e) => em(e, U * 15)), opts.indexOf(ansE), ok) };
  };

  // Что лишнее
  T.odd = (d) => {
    const keys = sample(Object.keys(CAT), 2);
    const n = d === 1 ? 3 : d === 2 ? 4 : 5;
    const items = sample(CAT[keys[0]], n - 1).concat([pick(CAT[keys[1]])]);
    const sh = shuffle(items);
    return { say: 'Что здесь лишнее?', build: (a, ok) => tapTask(a, sh.map((e) => em(e, U * (n > 4 ? 16 : 19))), sh.indexOf(items[n - 1]), ok) };
  };

  // Чего нет на картинке
  T.missing = (d) => {
    const n = d === 1 ? 3 : d === 2 ? 4 : 5;
    const pool = sample(ALL, n + 1), shown = pool.slice(0, n), absent = pool[n];
    const opts = shuffle(sample(shown, 2).concat([absent]));
    return { say: 'Посмотри на картинку. Чего здесь нет?', build: (a, ok) => choiceTask(a, `<div class="frame wide">${shuffle(shown).map((e) => em(e, U * 13)).join('')}</div>`, opts.map((e) => em(e, U * 15)), opts.indexOf(absent), ok) };
  };

  // Запомни и выбери: что пропало
  T.memory = (d) => {
    const n = d === 1 ? 3 : d === 2 ? 4 : 5;
    const items = sample(ALL, n), gone = rnd(n);
    return { say: 'Запомни картинки!', build: (a, ok) => {
      a.innerHTML = `<div class="q"><div class="frame wide">${items.map((e) => em(e, U * 14)).join('')}</div></div><div class="opts"><button class="card next" style="font-size:${U * 4}px">Готово! ▶</button></div>`;
      const go = () => {
        if (a.dataset.phase) return; a.dataset.phase = '1';
        clearTimeout(timer);
        const left = items.map((e, i) => (i === gone ? em('❔', U * 14, 'opacity:.25') : em(e, U * 14)));
        const others = sample(items.filter((_, i) => i !== gone), 2);
        const opts = shuffle([items[gone], ...others]);
        choiceTask(a, `<div class="frame wide">${(d === 3 ? shuffle(left.filter((_, i) => i !== gone)) : left).join('')}</div>`, opts.map((e) => em(e, U * 15)), opts.indexOf(items[gone]), ok);
        speak('Что пропало?');
      };
      a.querySelector('.next').onclick = go;
      const timer = setTimeout(go, 3500 + n * 700);
    } };
  };

  // Где больше / меньше, сколько
  const COUNTABLE = [{ e: '🍎', gp: 'яблок' }, { e: '🍓', gp: 'клубничек' }, { e: '⭐', gp: 'звёздочек' }, { e: '🐟', gp: 'рыбок' }, { e: '🎈', gp: 'шариков' }, { e: '🌸', gp: 'цветочков' }, { e: '🐥', gp: 'цыплят' }];
  T.more = (d) => {
    const it = pick(COUNTABLE);
    if (d >= 2 && Math.random() < 0.4) {
      const k = 2 + rnd(d === 2 ? 4 : 5);
      const opts = shuffle([k, k + 1 > 7 ? k - 2 : k + 1, k - 1 < 1 ? k + 2 : k - 1]);
      return { say: 'Сколько здесь ' + it.gp + '?', build: (a, ok) => choiceTask(a, `<div class="frame wide">${em(it.e, U * 11).repeat(k)}</div>`, opts.map((v) => `<span class="num" style="font-size:${U * 12}px">${v}</span>`), opts.indexOf(k), ok) };
    }
    let x = 1 + rnd(d === 1 ? 4 : 6), y;
    do { y = 1 + rnd(d === 1 ? 5 : 7); } while (Math.abs(x - y) < (d === 1 ? 2 : 1));
    const more = Math.random() < 0.5;
    const ans = more ? (x > y ? 0 : 1) : (x < y ? 0 : 1);
    return { say: (more ? 'Где больше ' : 'Где меньше ') + it.gp + '?', build: (a, ok) => tapTask(a, [x, y].map((k) => `<div class="plate">${em(it.e, U * 9).repeat(k)}</div>`), ans, ok) };
  };

  // Соедини пары
  T.pairs = (d) => {
    const n = d === 1 ? 3 : 4;
    const mode = pick(['gray', 'half', 'shadow']);
    const items = sample(ALL.filter((e) => !['⚡', '☁️', '🌙'].includes(e)), n);
    const say = mode === 'gray' ? 'Соедини цветную картинку с такой же бесцветной' : mode === 'half' ? 'Соедини половинки картинок' : 'Соедини картинку с её тенью';
    return { say, build: (a, ok) => {
      const right = shuffle(items.map((e, i) => i));
      const sz = U * (n > 3 ? 11 : 13);
      const lHtml = (e) => (mode === 'half' ? em(e, sz, 'clip-path:inset(0 50% 0 0)') : em(e, sz));
      const rHtml = (e) => (mode === 'gray' ? em(e, sz, 'filter:grayscale(1) brightness(1.15) contrast(.8)') : mode === 'half' ? em(e, sz, 'clip-path:inset(0 0 0 50%)') : em(e, sz, 'filter:brightness(0)'));
      a.innerHTML = `<svg class="lines"></svg><div class="pairs"><div class="pcol">${items.map((e, i) => `<button class="card pl" data-i="${i}">${lHtml(e)}</button>`).join('')}</div><div class="pcol">${right.map((i) => `<button class="card pr" data-i="${i}">${rHtml(items[i])}</button>`).join('')}</div></div>`;
      let sel = null, done = 0;
      const svg = a.querySelector('.lines');
      const line = (b1, b2, col) => {
        const r0 = a.getBoundingClientRect(), r1 = b1.getBoundingClientRect(), r2 = b2.getBoundingClientRect();
        svg.insertAdjacentHTML('beforeend', `<line x1="${r1.right - r0.left}" y1="${r1.top + r1.height / 2 - r0.top}" x2="${r2.left - r0.left}" y2="${r2.top + r2.height / 2 - r0.top}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`);
      };
      a.querySelector('.pairs').addEventListener('click', (e) => {
        const b = e.target.closest('.card'); if (!b || b.classList.contains('good') || a.dataset.locked) return;
        if (b.classList.contains('pl')) { a.querySelectorAll('.pl').forEach((x) => x.classList.remove('sel')); sel = b; b.classList.add('sel'); tone([[520, 0.08]]); return; }
        if (!sel) { const l = a.querySelector('.pl:not(.good)'); if (l) { l.classList.add('hint'); setTimeout(() => l.classList.remove('hint'), 600); } return; }
        if (sel.dataset.i === b.dataset.i) {
          sel.classList.remove('sel'); sel.classList.add('good'); b.classList.add('good'); line(sel, b, '#3ccf6e'); sel = null; done++;
          if (done === n) ok(); else tone([[700, 0.1], [940, 0.14]]);
        } else { wrongFx(b); }
      });
    } };
  };

  // Кто где: за, под, на, рядом
  T.position = (d) => {
    const scene = pick(d === 1 ? ['house', 'table'] : ['house', 'table', 'tree']);
    const an = sample(CAT.animal, 3);
    const Q = {
      house: [['behind', 'Кто спрятался за домиком?'], ['front', 'Кто стоит перед домиком?'], ['side', 'Кто стоит рядом с домиком?']],
      table: [['on', 'Кто сидит на столе?'], ['under', 'Кто спрятался под столом?'], ['side', 'Кто стоит рядом со столом?']],
      tree: [['behind', 'Кто спрятался за деревом?'], ['on', 'Кто сидит на дереве?'], ['under', 'Кто сидит под деревом?']],
    }[scene];
    const ask = rnd(3);
    return { say: Q[ask][1], build: (a, ok) => {
      const s = U * 50;
      const POS = {
        house: { behind: [60, 26, 0], front: [30, 62, 3], side: [-10, 50, 3] },
        table: { on: [36, 4, 3], under: [38, 62, 1], side: [86, 50, 3] },
        tree: { behind: [52, 28, 0], on: [24, 10, 3], under: [14, 62, 3] },
      }[scene];
      const big = scene === 'table'
        ? `<svg class="obj" viewBox="0 0 200 140" style="width:${s * 0.9}px;top:${s * 0.3}px;left:${s * 0.05}px"><rect x="8" y="10" width="184" height="18" rx="6" fill="#c98a4b" stroke="#1d2433" stroke-width="4"/><rect x="20" y="28" width="14" height="108" fill="#a96d34" stroke="#1d2433" stroke-width="4"/><rect x="166" y="28" width="14" height="108" fill="#a96d34" stroke="#1d2433" stroke-width="4"/></svg>`
        : `<span class="obj em" style="font-size:${s * 0.8}px;left:${s * 0.05}px;top:${s * 0.05}px">${scene === 'house' ? '🏠' : '🌳'}</span>`;
      const sm = s * 0.28;
      a.innerHTML = `<div class="scene" style="width:${s * 1.25}px;height:${s * 1.05}px">${big}${Q.map((q, i) => { const p = POS[q[0]]; return `<button class="pickb abs" data-i="${i}" style="left:${p[0]}%;top:${p[1]}%;z-index:${p[2]}">${em(an[i], sm)}</button>`; }).join('')}</div>`;
      a.querySelector('.obj').style.zIndex = 2;
      a.querySelector('.scene').addEventListener('click', (e) => {
        const b = e.target.closest('.pickb'); if (!b || a.dataset.locked) return;
        if (+b.dataset.i === ask) { b.classList.add('good'); ok(); } else wrongFx(b);
      });
    } };
  };

  // Перетащи на небо / на травку / в корзинку
  const SKY = [{ e: '☀️', n: 'солнышко' }, { e: '☁️', n: 'облачко' }, { e: '🐦', n: 'птичку' }, { e: '✈️', n: 'самолётик' }, { e: '🎈', n: 'шарик' }, { e: '🌙', n: 'луну' }];
  const GROUND = [{ e: '🏠', n: 'домик' }, { e: '🌲', n: 'ёлочку' }, { e: '🌷', n: 'цветочек' }, { e: '🚗', n: 'машинку' }, { e: '🐶', n: 'собачку' }, { e: '🍄', n: 'грибок' }];
  T.drag = (d) => {
    const basket = d >= 2 && Math.random() < 0.45;
    if (basket) {
      const f = pick([{ e: '🍎', n: 'все яблоки' }, { e: '🍐', n: 'все груши' }, { e: '🍓', n: 'всю клубнику' }, { e: '🥕', n: 'всю морковку' }]);
      const k = 2 + (d === 3 ? 1 : 0);
      const others = sample(ALL.filter((e) => e !== f.e), 2);
      const items = shuffle(Array(k).fill(f.e).concat(others));
      return { say: 'Положи в корзинку ' + f.n, build: (a, ok) => dragTask(a, items, (e) => e === f.e, 'basket', k, ok) };
    }
    const up = Math.random() < 0.5;
    const t = pick(up ? SKY : GROUND), dist = sample(up ? GROUND : SKY, 2);
    const items = shuffle([t.e, ...dist.map((x) => x.e)]);
    return { say: up ? `Перетащи ${t.n} наверх, на небо` : `Перетащи ${t.n} вниз, на травку`, build: (a, ok) => dragTask(a, items, (e) => e === t.e, up ? 'sky' : 'grass', 1, ok) };
  };
  function dragTask(a, items, isTarget, zone, need, ok) {
    const s = U * 14;
    a.innerHTML = `<div class="dscene">${zone === 'basket' ? `<div class="zone basket"><span class="em" style="font-size:${U * 26}px">🧺</span></div><div class="shelf full">` : '<div class="zone sky"></div><div class="shelf">'}${items.map((e, i) => `<span class="drag em" data-i="${i}" style="font-size:${s}px">${e}</span>`).join('')}</div>${zone === 'basket' ? '' : '<div class="zone grass"></div>'}</div>`;
    let got = 0;
    a.querySelectorAll('.drag').forEach((el) => {
      el.addEventListener('pointerdown', (ev) => {
        if (a.dataset.locked || el.dataset.placed) return;
        ev.preventDefault(); el.setPointerCapture(ev.pointerId);
        const r = el.getBoundingClientRect(), ox = ev.clientX - r.left, oy = ev.clientY - r.top;
        const ph = el.getBoundingClientRect();
        el.classList.add('lift');
        const mv = (e) => { el.style.transform = `translate(${e.clientX - ox - ph.left}px,${e.clientY - oy - ph.top}px) scale(1.1)`; };
        const up = (e) => {
          el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
          el.classList.remove('lift');
          const z = a.querySelector('.zone.' + zone).getBoundingClientRect();
          const inZone = e.clientX > z.left && e.clientX < z.right && e.clientY > z.top && e.clientY < z.bottom;
          const other = [...a.querySelectorAll('.zone')].some((zz) => { const q = zz.getBoundingClientRect(); return !zz.classList.contains(zone) && e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom; });
          if (inZone && isTarget(el.textContent)) {
            el.dataset.placed = '1'; el.classList.add('placed'); got++;
            if (got >= need) ok(); else tone([[700, 0.1], [940, 0.14]]);
          } else {
            el.style.transform = '';
            if (inZone || other) wrongFx(el);
          }
        };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
    });
  }

  // Расставь по порядку
  T.order = (d) => {
    const n = d === 1 ? 3 : d === 2 ? 4 : 5;
    const kind = d >= 2 && Math.random() < 0.4 ? 'dots' : 'size';
    const asc = kind === 'dots' || Math.random() < 0.6;
    const e = pick(['🐻', '🐟', '🍎', '🎈', '⭐', '🌲', '🐘']);
    const vals = Array.from({ length: n }, (_, i) => i);
    const say = kind === 'dots' ? 'Расставь по порядку: от одного до ' + ['', '', 'двух', 'трёх', 'четырёх', 'пяти'][n]
      : asc ? 'Расставь от самого маленького к самому большому' : 'Расставь от самого большого к самому маленькому';
    const html = (v) => (kind === 'dots' ? `<span class="dots">${'<i></i>'.repeat(v + 1)}</span>` : em(e, U * (6 + v * (16 / n))));
    return { say, build: (a, ok) => {
      const order = shuffle(vals);
      a.innerHTML = `<div class="q"><div class="row bottom pool">${order.map((v) => `<button class="pickb" data-v="${v}">${html(v)}</button>`).join('')}</div></div><div class="slots">${vals.map(() => '<div class="slot"></div>').join('')}</div>`;
      const slots = [...a.querySelectorAll('.slot')];
      a.querySelector('.q').addEventListener('click', (ev) => {
        const b = ev.target.closest('.pickb'); if (!b || a.dataset.locked) return;
        const free = slots.find((s) => !s.firstChild); if (!free) return;
        free.appendChild(b); tone([[520, 0.07]]);
        if (slots.every((s) => s.firstChild)) {
          const got = slots.map((s) => +s.firstChild.dataset.v);
          const right = got.every((v, i) => v === (asc ? i : n - 1 - i));
          if (right) { slots.forEach((s) => s.classList.add('good')); ok(); }
          else {
            wrongFx(a.querySelector('.slots'));
            setTimeout(() => { slots.forEach((s, i) => { if (+s.firstChild.dataset.v !== (asc ? i : n - 1 - i)) a.querySelector('.pool').appendChild(s.firstChild); }); }, 700);
          }
        }
      });
      a.querySelector('.slots').addEventListener('click', (ev) => {
        const b = ev.target.closest('.pickb'); if (!b || a.dataset.locked) return;
        a.querySelector('.pool').appendChild(b);
      });
    } };
  };

  /* ---------- Уровни ---------- */
  const INTRO = ['extreme', 'shape', 'odd', 'sequence', 'more', 'drag', 'pairs', 'missing', 'position', 'order', 'memory'];
  function levelPlan(L) {
    const d = L <= 6 ? 1 : L <= 13 ? 2 : 3;
    const nTypes = Math.min(INTRO.length, 3 + (L - 1));
    const pool = INTRO.slice(0, nTypes);
    const count = Math.min(10, 5 + Math.floor((L - 1) / 4));
    const plan = [];
    if (L > 1 && L + 1 < INTRO.length) plan.push(INTRO[L + 1]); // новый вид заданий идёт первым
    while (plan.length < count) {
      const t = pick(pool);
      if (plan[plan.length - 1] === t || (plan.length === count - 1 && t === plan[0] && count > 2 && false)) continue;
      plan.push(t);
    }
    return { d, plan };
  }

  /* ---------- Экраны ---------- */
  const FS = () => (document.querySelector('.fsb') || { outerHTML: '' }).outerHTML;
  const BACK = '<svg viewBox="0 0 40 40" fill="none" stroke="#1d2433" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 8L12 20l12 12"/></svg>';
  const SPK = '<svg viewBox="0 0 40 40" fill="none" stroke="#1d2433" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15h7l9-7v24l-9-7H6z" fill="#ffcf33"/><path d="M27 14q4 6 0 12M31 10q7 10 0 20"/></svg>';
  const GARAGE = '<svg viewBox="0 0 40 40" fill="none" stroke="#1d2433" stroke-width="3.5" stroke-linejoin="round"><path d="M4 18L20 6l16 12v16H4z" fill="#ffcf33"/><rect x="10" y="20" width="20" height="14" fill="#fff"/><path d="M10 25h20M10 30h20"/></svg>';
  function init() {
    const html = `
<section id="lmap" class="screen lscreen"><header class="bar"><a class="round" href="#" aria-label="Назад">${BACK}</a><h1>Развитие логики</h1><span style="flex:1"></span><a class="round" href="#garage" aria-label="Гараж">${GARAGE}</a>${FS()}</header><div id="mapbox"></div></section>
<section id="llevel" class="screen lscreen"><header class="bar"><a class="round" href="#logic" aria-label="К карте">${BACK}</a><div id="ldots"></div><span style="flex:1"></span><button class="round" id="lsay" aria-label="Повторить задание">${SPK}</button>${FS()}</header><div id="ltext"></div><div id="larea"></div><div id="lok"></div></section>
<section id="lprize" class="screen lscreen"><div id="prizebox"></div></section>
<section id="lgarage" class="screen lscreen"><header class="bar"><a class="round" href="#logic" aria-label="К карте">${BACK}</a><h1>Гараж</h1><span style="flex:1"></span>${FS()}</header><div class="grid scroll" id="garagegrid"></div></section>`;
    document.body.insertAdjacentHTML('beforeend', html);
    $('lsay').onclick = () => { if (cur && cur.task) speak(cur.task.say); };
    addEventListener('resize', () => { if ($('lmap').classList.contains('on')) drawMap(); });
  }
  function show(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id); }

  function drawMap() {
    show('lmap');
    document.body.style.setProperty('--bg', '#7cc6f2');
    const box = $('mapbox'), w = box.clientWidth, h = box.clientHeight;
    const port = h > w;
    const C = port ? 4 : 5, R = Math.ceil(LEVELS / C);
    const px = Math.min(80, w * 0.08), py = Math.min(70, h * 0.1);
    const pts = [];
    for (let i = 0; i < LEVELS; i++) {
      const r = Math.floor(i / C), c0 = i % C, c = r % 2 ? C - 1 - c0 : c0;
      pts.push([px + (c * (w - 2 * px)) / (C - 1), py + (r * (h - 2 * py)) / (R - 1)]);
    }
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      if (y0 === y1) d += `L${x1} ${y1}`;
      else { const dx = x0 > w / 2 ? 1 : -1, k = Math.abs(y1 - y0) * 0.55; d += `C${x0 + dx * k} ${y0} ${x1 + dx * k} ${y1} ${x1} ${y1}`; }
    }
    const deco = [];
    const D = ['🌳', '🌲', '🏡', '🌼', '⛰️', '🌳', '🌷', '🏠', '🌲', '🌻'];
    for (let r = 0; r < R - 1; r++) for (let k = 0; k < 3; k++) {
      deco.push(`<span class="deco" style="left:${((k + 0.5 + (r % 2) * 0.3) / 3.3) * 100}%;top:${((py + (r + 0.5) * (h - 2 * py) / (R - 1)) / h) * 100}%">${D[(r * 3 + k) % D.length]}</span>`);
    }
    const car = CARS[Math.max(0, Math.min(prog.done, LEVELS) - 1)] || CARS[0];
    const curI = Math.min(prog.done, LEVELS - 1);
    box.innerHTML = `<svg class="road" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="${d}" stroke="#6b7280" stroke-width="44" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="4" stroke-dasharray="16 14" fill="none"/></svg>${deco.join('')}` +
      pts.map(([x, y], i) => {
        const st = i < prog.done ? 'done' : i === prog.done ? 'cur' : 'lock';
        const inner = st === 'done' ? carSVG(CARS[i], 'mini') : st === 'lock' ? '<span class="lk">🔒</span>' : `<b>${i + 1}</b>`;
        return `<button class="node ${st}" style="left:${x}px;top:${y}px" data-l="${i + 1}" aria-label="Уровень ${i + 1}">${inner}${st === 'done' ? '<span class="star">⭐</span>' : ''}</button>`;
      }).join('') +
      (prog.done < LEVELS ? `<div class="mycar" style="left:${pts[curI][0]}px;top:${pts[curI][1]}px">${carSVG(prog.done ? car : CARS[0])}</div>` : '');
    box.onclick = (e) => {
      const b = e.target.closest('.node'); if (!b) return;
      const L = +b.dataset.l;
      if (L > prog.done + 1) { nope(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); speak('Сначала пройди уровень ' + (prog.done + 1)); return; }
      location.hash = 'lv-' + L;
    };
  }

  let cur = null;
  function startLevel(L) {
    if (!(L >= 1 && L <= LEVELS) || L > prog.done + 1) { location.hash = 'logic'; return; }
    show('llevel');
    document.body.style.setProperty('--bg', '#8fd3a8');
    const { d, plan } = levelPlan(L);
    cur = { L, d, plan, i: 0, task: null };
    nextTask();
  }
  function nextTask() {
    const a = $('larea');
    if (cur.i >= cur.plan.length) return finishLevel();
    $('ldots').innerHTML = cur.plan.map((_, k) => `<i class="${k < cur.i ? 'on' : k === cur.i ? 'now' : ''}"></i>`).join('');
    const r = a.getBoundingClientRect();
    U = Math.max(4, Math.min(r.width / 100, (r.height / 100) * 1.25, 11));
    const task = T[cur.plan[cur.i]](cur.d);
    cur.task = task;
    delete a.dataset.locked; delete a.dataset.phase;
    a.className = 't-' + cur.plan[cur.i];
    $('ltext').textContent = task.say;
    task.build(a, () => {
      a.dataset.locked = '1';
      yay();
      const ok = $('lok'); ok.classList.remove('pop'); void ok.offsetWidth; ok.classList.add('pop');
      speak(pick(['Молодец!', 'Правильно!', 'Умничка!', 'Здорово!', 'Отлично!', 'Верно!']));
      setTimeout(() => { if (cur && cur.task === task) { cur.i++; nextTask(); } }, 1400);
    });
    setTimeout(() => speak(task.say), 150);
  }
  function finishLevel() {
    const L = cur.L;
    if (L > prog.done) { prog.done = L; saveProg(); }
    const car = CARS[L - 1];
    show('lprize');
    document.body.style.setProperty('--bg', '#ffb84d');
    const bx = $('prizebox');
    bx.innerHTML = `<h2>Уровень ${L} пройден!</h2><button class="gift" aria-label="Открыть подарок"><svg viewBox="0 0 200 200"><g class="lid"><rect x="30" y="60" width="140" height="36" rx="8" fill="#ff5fa2" stroke="#1d2433" stroke-width="5"/><rect x="88" y="60" width="24" height="36" fill="#ffe14d" stroke="#1d2433" stroke-width="5"/><path d="M100 60Q60 10 50 40Q48 58 100 60Q152 58 150 40Q140 10 100 60Z" fill="#ffe14d" stroke="#1d2433" stroke-width="5"/></g><rect x="40" y="96" width="120" height="90" rx="8" fill="#9b4dff" stroke="#1d2433" stroke-width="5"/><rect x="88" y="96" width="24" height="90" fill="#ffe14d" stroke="#1d2433" stroke-width="5"/></svg></button><p class="hintp">Нажми на подарок!</p>`;
    speak('Ура! Уровень пройден! Нажми на подарок!');
    tone([[523, 0.15], [659, 0.15], [784, 0.15], [1046, 0.3]]);
    bx.querySelector('.gift').onclick = (e) => {
      const g = e.currentTarget; if (g.classList.contains('open')) return;
      g.classList.add('open');
      tone([[784, 0.1], [988, 0.1], [1175, 0.1], [1568, 0.35]]);
      setTimeout(() => {
        const conf = Array.from({ length: 40 }, () => `<i style="left:${rnd(100)}%;background:${pick(COLORS)};animation-delay:${Math.random() * 0.5}s;animation-duration:${1.6 + Math.random()}s"></i>`).join('');
        bx.innerHTML = `<div class="conf">${conf}</div><h2>${car.n}</h2><div class="bigcar">${carSVG(car)}</div><p class="hintp">Машинка поехала в гараж!</p><div class="row2"><a class="btn" href="#garage">${GARAGE}<span>Гараж</span></a><a class="btn main" href="#logic"><span>Дальше по карте</span> ▶</a></div>`;
        speak('Ура! Это ' + car.n + '! Она поедет в твой гараж');
      }, 700);
    };
  }
  function drawGarage() {
    show('lgarage');
    document.body.style.setProperty('--bg', '#5b8def');
    $('garagegrid').innerHTML = CARS.map((c, i) => (i < prog.done
      ? `<div class="tile car"><div class="pic">${carSVG(c)}</div><div class="name">${c.n}</div></div>`
      : `<div class="tile car lockd"><div class="pic">${carSVG(c, 'sil')}<span class="qm2">?</span></div><div class="name">Уровень ${i + 1}</div></div>`)).join('');
  }

  window.LOGIC = {
    _dbg: { T, cars: CARS, carSVG, buildTask: (type, d) => { const a = $('larea'); const r = a.getBoundingClientRect(); U = Math.max(4, Math.min(r.width / 100, (r.height / 100) * 1.25, 11)); const t = T[type](d); delete a.dataset.locked; delete a.dataset.phase; a.className = 't-' + type; $('ltext').textContent = t.say; t.build(a, () => { a.dataset.solved = '1'; }); return t.say; }, finish: () => finishLevel(), cur: () => cur },
    tile: () => `<button class="tile group logic" data-g="logic"><div class="pic"><div class="ltile">${['⭐', '🔺', '🧩', '🚗'].map((e) => `<span>${e}</span>`).join('')}</div><span class="count">${prog.done}/${LEVELS}</span></div><div class="name">Развитие логики</div></button>`,
    route(h) {
      if (h !== 'logic' && h !== 'garage' && !h.startsWith('lv-')) { cur = null; try { speechSynthesis.cancel(); } catch (e) {} return false; }
      if (!$('lmap')) init();
      if (h === 'logic') { cur = null; drawMap(); }
      else if (h === 'garage') { cur = null; drawGarage(); }
      else startLevel(+h.slice(3));
      return true;
    },
  };
})();
