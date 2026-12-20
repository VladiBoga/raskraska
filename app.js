{
  'use strict';
  const { GROUPS, PICS } = window.RASKRASKA;
  const W = 1440, H = 1080; // внутреннее разрешение листа
  const $ = (id) => document.getElementById(id);

  /* ---------- Цвета и узоры ---------- */
  const PATTERNS = [
    { id: 'rainbow', c: ['#ff3b3b', '#ff9a1f', '#ffe11f', '#3cc84a', '#2f8cff', '#9b4dff'] },
    { id: 'pastel', c: ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#bdb2ff'] },
    { id: 'candy', c: ['#ff5fa2', '#ffffff', '#a66bff', '#ffffff'] },
    { id: 'fire', c: ['#ff2d2d', '#ff8a00', '#ffd400'] },
    { id: 'ocean', c: ['#0a6cff', '#33c3ff', '#7ef0e0'] },
    { id: 'jungle', c: ['#1f9d3a', '#9be15d', '#ffe14d'] },
  ];
  const SOLIDS = [
    '#e53935', '#ff5a5f', '#ff8a80', '#f06292', '#ec407a', '#ad1457',
    '#ff7043', '#ffa726', '#ffca28', '#ffee58', '#fff59d',
    '#c5e1a5', '#8bc34a', '#43a047', '#1b5e20', '#26a69a',
    '#80deea', '#29b6f6', '#1e88e5', '#3949ab', '#1a237e',
    '#ce93d8', '#ab47bc', '#7e57c2', '#4a148c',
    '#ffe0c2', '#f5c49c', '#d7a073', '#a1663f', '#6d4c41', '#3e2723',
    '#ffffff', '#e0e0e0', '#9e9e9e', '#616161', '#212121',
  ];
  const PAINTS = PATTERNS.map((p) => ({ type: 'pat', ...p })).concat(SOLIDS.map((c) => ({ type: 'solid', c })));
  const TILE = 96, BAND = 16;
  function makeTile(p) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = TILE;
    const x = cv.getContext('2d');
    const img = x.createImageData(TILE, TILE);
    const rgb = p.c.map(hex);
    for (let y = 0; y < TILE; y++)
      for (let i = 0; i < TILE; i++) {
        const k = rgb[Math.floor((i + y) / BAND) % rgb.length], o = (y * TILE + i) * 4;
        img.data[o] = k[0]; img.data[o + 1] = k[1]; img.data[o + 2] = k[2]; img.data[o + 3] = 255;
      }
    x.putImageData(img, 0, 0);
    return { cv, data: img.data };
  }
  function hex(h) { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  const tiles = {};
  const tileOf = (p) => tiles[p.id] || (tiles[p.id] = makeTile(p));

  /* ---------- Инструменты ---------- */
  const TOOLS = {
    fill: { icon: '<path d="M14 26l16-16 16 16-16 16z" fill="#7fd3ff" stroke="#1d2433" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 26h32" stroke="#1d2433" stroke-width="3.5"/><path d="M50 30c4 7 6 11 6 14a6 6 0 0 1-12 0c0-3 2-7 6-14z" fill="#2f8cff" stroke="#1d2433" stroke-width="3" stroke-linejoin="round"/><path d="M30 10V4" stroke="#1d2433" stroke-width="3.5" stroke-linecap="round"/>' },
    brush: { icon: '<path d="M40 8l14 14-18 14-10-10z" fill="#ffb3d1" stroke="#1d2433" stroke-width="3.5" stroke-linejoin="round"/><path d="M26 26l10 10-4 4-10-10z" fill="#c9c9d6" stroke="#1d2433" stroke-width="3" stroke-linejoin="round"/><path d="M22 30c-8-2-12 4-12 10 0 6-4 10-4 14 10 0 18-4 20-10 2-4 0-10-4-14z" fill="#9b4dff" stroke="#1d2433" stroke-width="3.5" stroke-linejoin="round"/>' },
    pencil: { icon: '<path d="M44 8l12 12-30 30-16 4 4-16z" fill="#ffc83d" stroke="#1d2433" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 38l12 12" stroke="#1d2433" stroke-width="3"/><path d="M10 54l4-16 12 12z" fill="#f5d9b8" stroke="#1d2433" stroke-width="3" stroke-linejoin="round"/><path d="M10 54l2-7 5 5z" fill="#1d2433"/><path d="M38 14l12 12" stroke="#1d2433" stroke-width="3"/>' },
    glitter: { icon: '<path d="M30 8q3 13 16 16-13 3-16 16-3-13-16-16 13-3 16-16z" fill="#ffe14d" stroke="#1d2433" stroke-width="3" stroke-linejoin="round"/><path d="M48 36q2 7 9 9-7 2-9 9-2-7-9-9 7-2 9-9z" fill="#ff7ab8" stroke="#1d2433" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 42q1.5 5 6 6-4.5 1-6 6-1.5-5-6-6 4.5-1 6-6z" fill="#7fd3ff" stroke="#1d2433" stroke-width="2.4" stroke-linejoin="round"/>' },
    stamp: { icon: '<rect x="12" y="42" width="40" height="12" rx="4" fill="#ff7ab8" stroke="#1d2433" stroke-width="3.5"/><path d="M22 42c0-8 4-10 4-16h12c0 6 4 8 4 16z" fill="#7fd3ff" stroke="#1d2433" stroke-width="3.5" stroke-linejoin="round"/><circle cx="32" cy="16" r="10" fill="#7fd3ff" stroke="#1d2433" stroke-width="3.5"/>' },
    eraser: { icon: '<path d="M34 10l20 20-20 20H22L10 38z" fill="#ff9bb8" stroke="#1d2433" stroke-width="3.5" stroke-linejoin="round"/><path d="M22 22l20 20" stroke="#1d2433" stroke-width="3.5"/><path d="M10 38l12 12h12L22 22z" fill="#fff" stroke="#1d2433" stroke-width="3.5" stroke-linejoin="round"/><path d="M36 56h18" stroke="#1d2433" stroke-width="3.5" stroke-linecap="round"/>' },
  };
  const TOOL_ORDER = ['fill', 'brush', 'pencil', 'glitter', 'stamp', 'eraser'];
  const SIZES = { brush: [22, 44, 76], pencil: [7, 13, 22], glitter: [40, 70, 110], eraser: [24, 52, 96], stamp: [38, 64, 100] };
  const STAMPS = ['star', 'heart', 'flower', 'moon', 'smile', 'butterfly'];

  const st = {
    tool: 'fill', paint: PAINTS[0], size: { brush: 1, pencil: 1, glitter: 1, eraser: 1, stamp: 1 },
    stamp: 'star', inside: true, pic: null, group: null,
  };
  try { Object.assign(st, JSON.parse(localStorage.getItem('rk:prefs') || '{}'), { pic: null, group: null }); } catch (e) {}
  if (!TOOLS[st.tool]) st.tool = 'fill';
  st.paint = PAINTS.find((p) => (p.type === 'pat' ? p.id === st.paintKey : p.c === st.paintKey)) || PAINTS[0];
  function savePrefs() {
    try {
      localStorage.setItem('rk:prefs', JSON.stringify({ tool: st.tool, size: st.size, stamp: st.stamp, inside: st.inside, paintKey: st.paint.type === 'pat' ? st.paint.id : st.paint.c }));
    } catch (e) {}
  }

  /* ---------- Хранилище рисунков (IndexedDB) ---------- */
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      try {
        const r = indexedDB.open('raskraska', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('art');
        r.onsuccess = () => res(r.result);
        r.onerror = () => res(null);
      } catch (e) { res(null); }
    });
    return dbp;
  }
  async function dbGet(key) {
    const d = await db(); if (!d) return null;
    return new Promise((res) => {
      try { const q = d.transaction('art').objectStore('art').get(key); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); }
    });
  }
  async function dbPut(key, val) {
    const d = await db(); if (!d) return;
    try { d.transaction('art', 'readwrite').objectStore('art').put(val, key); } catch (e) {}
  }

  /* ---------- SVG рисунка ---------- */
  function svgOf(p, w, h) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="${w}" height="${h}"><g fill="none" stroke="#000" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${p.s}</g></svg>`;
  }
  const svgUrl = (p, w = 800, h = 600) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgOf(p, w, h));
  function loadImg(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }

  /* ---------- Экраны ---------- */
  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
  }
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  function renderHome() {
    $('groups').innerHTML = (window.LOGIC ? window.LOGIC.tile() : '') + GROUPS.map((g) => {
      const first = PICS.find((p) => p.g === g.id);
      const n = PICS.filter((p) => p.g === g.id).length;
      return `<button class="tile group" style="--g:${g.color}" data-g="${g.id}"><div class="pic"><img alt="" src="${svgUrl(first, 400, 300)}"><span class="count">${n}</span></div><div class="name">${esc(g.name)}</div></button>`;
    }).join('');
    show('home');
    document.body.style.setProperty('--bg', '#2fb36a');
  }
  $('groups').addEventListener('click', (e) => {
    const b = e.target.closest('[data-g]'); if (b) location.hash = b.dataset.g === 'logic' ? 'logic' : 'g-' + b.dataset.g;
  });

  async function renderGroup(gid) {
    const g = GROUPS.find((x) => x.id === gid); if (!g) return renderHome();
    st.group = g;
    document.body.style.setProperty('--bg', g.color);
    $('groupTitle').textContent = g.name;
    const list = PICS.filter((p) => p.g === gid);
    $('pics').innerHTML = list.map((p) => `<button class="tile" data-p="${p.id}"><div class="pic"><img class="t" alt=""><img alt="" src="${svgUrl(p, 400, 300)}"></div><div class="name">${esc(p.name)}</div></button>`).join('');
    show('group');
    for (const p of list) {
      const rec = await dbGet(p.id);
      const im = $('pics').querySelector(`[data-p="${p.id}"] img.t`);
      if (rec && rec.thumb && im) im.src = rec.thumb;
    }
  }
  $('pics').addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]'); if (b) location.hash = 'p-' + b.dataset.p;
  });
  $('backHome').onclick = () => { location.hash = ''; };
  $('backGroup').onclick = () => { leavePaint(); location.hash = 'g-' + (st.pic ? st.pic.g : 'cars'); };

  /* ---------- Лист для рисования ---------- */
  const cColor = $('color'), cStroke = $('stroke'), cLines = $('lines');
  for (const c of [cColor, cStroke, cLines]) { c.width = W; c.height = H; }
  const xColor = cColor.getContext('2d', { willReadFrequently: true });
  const xStroke = cStroke.getContext('2d');
  const xLines = cLines.getContext('2d', { willReadFrequently: true });
  let labels = null, wall = null; // метки областей и маска линий
  let maskCache = new Map();
  let undo = [], redo = [];
  const UNDO_MAX = 10;

  function fitSheet() {
    const box = $('stage').getBoundingClientRect();
    let w = box.width, h = (w * 3) / 4;
    if (h > box.height) { h = box.height; w = (h * 4) / 3; }
    $('sheet').style.width = Math.floor(w) + 'px';
    $('sheet').style.height = Math.floor(h) + 'px';
  }
  addEventListener('resize', () => { if ($('paint').classList.contains('on')) fitSheet(); });

  async function openPic(pid) {
    const p = PICS.find((x) => x.id === pid); if (!p) return renderHome();
    st.pic = p;
    document.body.style.setProperty('--bg', (GROUPS.find((g) => g.id === p.g) || GROUPS[0]).color);
    show('paint');
    fitSheet();
    $('busy').classList.remove('hide');
    buildTools(); buildColors(); buildOpts();
    xColor.clearRect(0, 0, W, H); xStroke.clearRect(0, 0, W, H); xLines.clearRect(0, 0, W, H);
    undo = []; redo = []; maskCache = new Map(); updUndo();
    const img = await loadImg(svgUrl(p, W, H));
    if (st.pic !== p) return;
    xLines.drawImage(img, 0, 0, W, H);
    await new Promise((r) => setTimeout(r, 20));
    computeRegions();
    const rec = await dbGet(p.id);
    if (rec && rec.color && st.pic === p) {
      try {
        const bm = await loadImg(URL.createObjectURL(rec.color));
        xColor.drawImage(bm, 0, 0, W, H);
        URL.revokeObjectURL(bm.src);
      } catch (e) {}
    }
    $('busy').classList.add('hide');
  }
  function leavePaint() { if (dirty) saveNow(); }

  // Разметка замкнутых областей между линиями
  function computeRegions() {
    const a = xLines.getImageData(0, 0, W, H).data;
    const n = W * H;
    wall = new Uint8Array(n);
    for (let i = 0; i < n; i++) wall[i] = a[i * 4 + 3] > 90 ? 1 : 0;
    labels = new Int32Array(n);
    let next = 1;
    const stack = new Int32Array(n);
    for (let s = 0; s < n; s++) {
      if (wall[s] || labels[s]) continue;
      let sp = 0; stack[sp++] = s; labels[s] = next;
      while (sp) {
        const i = stack[--sp], x = i % W;
        if (x > 0 && !wall[i - 1] && !labels[i - 1]) { labels[i - 1] = next; stack[sp++] = i - 1; }
        if (x < W - 1 && !wall[i + 1] && !labels[i + 1]) { labels[i + 1] = next; stack[sp++] = i + 1; }
        if (i >= W && !wall[i - W] && !labels[i - W]) { labels[i - W] = next; stack[sp++] = i - W; }
        if (i < n - W && !wall[i + W] && !labels[i + W]) { labels[i + W] = next; stack[sp++] = i + W; }
      }
      next++;
    }
  }
  // Номер области под точкой; если попали в линию — ищем ближайшую область рядом
  function labelAt(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || !labels) return 0;
    if (labels[y * W + x]) return labels[y * W + x];
    for (let r = 1; r <= 14; r++)
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const l = labels[yy * W + xx]; if (l) return l;
        }
    return 0;
  }
  // Маска области, расширенная на несколько пикселей под линии
  function maskOf(l) {
    if (maskCache.has(l)) return maskCache.get(l);
    const n = W * H, m = new Uint8Array(n);
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0; i < n; i++) if (labels[i] === l) {
      m[i] = 1; const x = i % W, y = (i / W) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const D = 5;
    x0 = Math.max(0, x0 - D); y0 = Math.max(0, y0 - D); x1 = Math.min(W - 1, x1 + D); y1 = Math.min(H - 1, y1 + D);
    const t = new Uint8Array(n);
    for (let y = y0; y <= y1; y++) {
      const row = y * W;
      for (let x = x0; x <= x1; x++) {
        if (m[row + x]) { t[row + x] = 1; continue; }
        for (let k = 1; k <= D; k++) {
          if ((x - k >= 0 && m[row + x - k]) || (x + k < W && m[row + x + k])) { t[row + x] = 1; break; }
        }
      }
    }
    const out = new Uint8Array(n);
    for (let y = y0; y <= y1; y++) {
      const row = y * W;
      for (let x = x0; x <= x1; x++) {
        if (t[row + x]) { out[row + x] = 1; continue; }
        for (let k = 1; k <= D; k++) {
          if ((y - k >= 0 && t[row + x - k * W]) || (y + k < H && t[row + x + k * W])) { out[row + x] = 1; break; }
        }
      }
    }
    const res = { m: out, box: [x0, y0, x1, y1], cv: null };
    maskCache.set(l, res);
    if (maskCache.size > 8) maskCache.delete(maskCache.keys().next().value);
    return res;
  }
  function maskCanvas(mk) {
    if (mk.cv) return mk.cv;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const [x0, y0, x1, y1] = mk.box, w = x1 - x0 + 1, h = y1 - y0 + 1;
    const g = cv.getContext('2d');
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) if (mk.m[(y + y0) * W + x + x0]) img.data[(y * w + x) * 4 + 3] = 255;
    g.putImageData(img, x0, y0);
    mk.cv = cv;
    return cv;
  }

  /* ---------- Отмена ---------- */
  function pushUndo() {
    undo.push(xColor.getImageData(0, 0, W, H));
    if (undo.length > UNDO_MAX) undo.shift();
    redo = [];
    updUndo();
  }
  function updUndo() {
    $('undoBtn').style.opacity = undo.length ? 1 : 0.45;
    $('redoBtn').style.opacity = redo.length ? 1 : 0.45;
  }
  $('undoBtn').onclick = () => {
    if (!undo.length) return;
    redo.push(xColor.getImageData(0, 0, W, H));
    xColor.putImageData(undo.pop(), 0, 0);
    updUndo(); changed();
  };
  $('redoBtn').onclick = () => {
    if (!redo.length) return;
    undo.push(xColor.getImageData(0, 0, W, H));
    xColor.putImageData(redo.pop(), 0, 0);
    updUndo(); changed();
  };

  /* ---------- Сохранение прогресса ---------- */
  let dirty = false, saveT = 0;
  function changed() { dirty = true; clearTimeout(saveT); saveT = setTimeout(saveNow, 700); }
  function composite(w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.drawImage(cColor, 0, 0, w, h); g.drawImage(cLines, 0, 0, w, h);
    return cv;
  }
  function saveNow() {
    if (!st.pic || !dirty) return;
    dirty = false;
    const pid = st.pic.id;
    const thumb = composite(400, 300).toDataURL('image/jpeg', 0.82);
    cColor.toBlob((b) => { if (b) dbPut(pid, { color: b, thumb, t: Date.now() }); }, 'image/png');
  }
  addEventListener('pagehide', () => saveNow());
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

  /* ---------- Рисование ---------- */
  function pos(e) {
    const r = cStroke.getBoundingClientRect();
    return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
  }
  function paintStyle(g) {
    if (st.paint.type === 'solid') return st.paint.c;
    return g.createPattern(tileOf(st.paint).cv, 'repeat');
  }
  function paintColor() {
    if (st.paint.type === 'solid') return st.paint.c;
    const c = st.paint.c; return c[(Math.random() * c.length) | 0];
  }

  function doFill(x, y) {
    const l = labelAt(x, y); if (!l) return;
    const mk = maskOf(l);
    pushUndo();
    const [x0, y0, x1, y1] = mk.box, w = x1 - x0 + 1, h = y1 - y0 + 1;
    const img = xColor.getImageData(x0, y0, w, h), d = img.data;
    const solid = st.paint.type === 'solid' ? hex(st.paint.c) : null;
    const td = solid ? null : tileOf(st.paint).data;
    for (let yy = 0; yy < h; yy++) {
      const gy = yy + y0;
      for (let xx = 0; xx < w; xx++) {
        const gx = xx + x0;
        if (!mk.m[gy * W + gx]) continue;
        const o = (yy * w + xx) * 4;
        if (solid) { d[o] = solid[0]; d[o + 1] = solid[1]; d[o + 2] = solid[2]; }
        else { const t = ((gy % TILE) * TILE + (gx % TILE)) * 4; d[o] = td[t]; d[o + 1] = td[t + 1]; d[o + 2] = td[t + 2]; }
        d[o + 3] = 255;
      }
    }
    xColor.putImageData(img, x0, y0);
    changed();
  }

  // Штампы
  function stampPath(g, kind, x, y, r, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
    if (kind === 'star') {
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(rr * Math.cos(a), rr * Math.sin(a)); }
      g.closePath();
    } else if (kind === 'heart') {
      g.moveTo(0, r * 0.9);
      g.bezierCurveTo(-r * 1.5, 0, -r * 0.9, -r * 1.15, 0, -r * 0.4);
      g.bezierCurveTo(r * 0.9, -r * 1.15, r * 1.5, 0, 0, r * 0.9); g.closePath();
    } else if (kind === 'flower') {
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.moveTo(r * 0.55 * Math.cos(a) + r * 0.42, r * 0.55 * Math.sin(a)); g.arc(r * 0.55 * Math.cos(a), r * 0.55 * Math.sin(a), r * 0.42, 0, Math.PI * 2); }
    } else if (kind === 'moon') {
      g.arc(0, 0, r, Math.PI * 0.35, Math.PI * 1.65, false);
      g.arc(r * 0.45, -r * 0.1, r * 0.78, Math.PI * 1.45, Math.PI * 0.6, true); g.closePath();
    } else if (kind === 'smile') {
      g.arc(0, 0, r, 0, Math.PI * 2);
    } else if (kind === 'butterfly') {
      g.ellipse(-r * 0.5, -r * 0.35, r * 0.5, r * 0.42, -0.5, 0, Math.PI * 2);
      g.moveTo(r, -r * 0.35); g.ellipse(r * 0.5, -r * 0.35, r * 0.5, r * 0.42, 0.5, 0, Math.PI * 2);
      g.moveTo(-r * 0.05, r * 0.35); g.ellipse(-r * 0.38, r * 0.4, r * 0.36, r * 0.3, 0.5, 0, Math.PI * 2);
      g.moveTo(r * 0.7, r * 0.4); g.ellipse(r * 0.38, r * 0.4, r * 0.36, r * 0.3, -0.5, 0, Math.PI * 2);
    }
    g.restore();
  }
  function drawStamp(g, x, y) {
    const r = SIZES.stamp[st.size.stamp], rot = (Math.random() - 0.5) * 0.6, kind = st.stamp;
    g.save();
    g.fillStyle = paintStyle(g);
    stampPath(g, kind, x, y, r, rot); g.fill();
    g.lineWidth = Math.max(4, r * 0.08); g.strokeStyle = '#26262e'; g.lineJoin = 'round';
    stampPath(g, kind, x, y, r, rot); g.stroke();
    g.translate(x, y); g.rotate(rot); g.fillStyle = '#26262e';
    if (kind === 'smile') {
      g.beginPath(); g.arc(-r * 0.33, -r * 0.2, r * 0.11, 0, 7); g.arc(r * 0.33, -r * 0.2, r * 0.11, 0, 7); g.fill();
      g.beginPath(); g.arc(0, r * 0.05, r * 0.5, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    } else if (kind === 'flower') {
      g.fillStyle = '#ffd400'; g.beginPath(); g.arc(0, 0, r * 0.3, 0, 7); g.fill(); g.stroke();
    } else if (kind === 'butterfly') {
      g.beginPath(); g.ellipse(0, 0, r * 0.1, r * 0.55, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(0, -r * 0.5); g.quadraticCurveTo(-r * 0.1, -r * 0.9, -r * 0.3, -r); g.moveTo(0, -r * 0.5); g.quadraticCurveTo(r * 0.1, -r * 0.9, r * 0.3, -r); g.stroke();
    }
    g.restore();
  }
  function sparkleAt(g, x, y, r, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y); g.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
    g.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y); g.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r); g.fill();
  }
  function glitterAt(g, x, y) {
    const R = SIZES.glitter[st.size.glitter];
    for (let k = 0; k < 4; k++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * R * 0.6;
      const px = x + d * Math.cos(a), py = y + d * Math.sin(a);
      const roll = Math.random();
      if (roll < 0.45) sparkleAt(g, px, py, 5 + Math.random() * R * 0.16, paintColor());
      else if (roll < 0.6) sparkleAt(g, px, py, 4 + Math.random() * R * 0.1, '#ffffff');
      else { g.fillStyle = roll < 0.85 ? paintColor() : '#fff6a8'; g.beginPath(); g.arc(px, py, 2 + Math.random() * 4, 0, 7); g.fill(); }
    }
  }

  let drag = null;
  cStroke.style.touchAction = 'none';
  $('sheet').addEventListener('pointerdown', (e) => {
    if (drag || !labels || !$('busy').classList.contains('hide')) return;
    e.preventDefault();
    const [x, y] = pos(e);
    const tool = st.tool;
    if (tool === 'fill') { doFill(x, y); return; }
    $('sheet').setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, tool, last: [x, y], mid: [x, y], acc: 0, clip: null };
    pushUndo();
    if (tool === 'eraser') {
      xColor.save(); xColor.globalCompositeOperation = 'destination-out';
      xColor.lineCap = xColor.lineJoin = 'round'; xColor.lineWidth = SIZES.eraser[st.size.eraser];
      xColor.beginPath(); xColor.arc(x, y, xColor.lineWidth / 2, 0, 7); xColor.fill(); xColor.restore();
      return;
    }
    if (st.inside && tool !== 'stamp') {
      const l = labelAt(x, y);
      if (l) drag.clip = maskCanvas(maskOf(l));
    }
    xStroke.clearRect(0, 0, W, H);
    if (tool === 'stamp') { drawStamp(xStroke, x, y); drag.acc = 0; }
    else if (tool === 'glitter') glitterAt(xStroke, x, y);
    else { xStroke.fillStyle = paintStyle(xStroke); xStroke.beginPath(); xStroke.arc(x, y, SIZES[tool][st.size[tool]] / 2, 0, 7); xStroke.fill(); }
    clipStroke();
  });
  function clipStroke() {
    if (!drag || !drag.clip) return;
    xStroke.save(); xStroke.globalCompositeOperation = 'destination-in'; xStroke.drawImage(drag.clip, 0, 0); xStroke.restore();
  }
  $('sheet').addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) moveTo(pos(ev));
    clipStroke();
  });
  function moveTo([x, y]) {
    const t = drag.tool, [lx, ly] = drag.last, dist = Math.hypot(x - lx, y - ly);
    if (dist < 1.5) return;
    if (t === 'eraser') {
      xColor.save(); xColor.globalCompositeOperation = 'destination-out'; xColor.lineCap = xColor.lineJoin = 'round';
      xColor.lineWidth = SIZES.eraser[st.size.eraser]; xColor.beginPath(); xColor.moveTo(lx, ly); xColor.lineTo(x, y); xColor.stroke(); xColor.restore();
    } else if (t === 'stamp') {
      drag.acc += dist;
      if (drag.acc > SIZES.stamp[st.size.stamp] * 2.2) { drawStamp(xStroke, x, y); drag.acc = 0; }
    } else if (t === 'glitter') {
      drag.acc += dist;
      while (drag.acc > 10) { drag.acc -= 10; const k = drag.acc / dist; glitterAt(xStroke, x - (x - lx) * k, y - (y - ly) * k); }
    } else {
      const nm = [(lx + x) / 2, (ly + y) / 2];
      xStroke.strokeStyle = paintStyle(xStroke); xStroke.lineCap = xStroke.lineJoin = 'round';
      xStroke.lineWidth = SIZES[t][st.size[t]];
      xStroke.beginPath(); xStroke.moveTo(drag.mid[0], drag.mid[1]); xStroke.quadraticCurveTo(lx, ly, nm[0], nm[1]); xStroke.stroke();
      drag.mid = nm;
    }
    drag.last = [x, y];
  }
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    if (drag.tool !== 'eraser') {
      if (drag.tool === 'brush' || drag.tool === 'pencil') {
        const [lx, ly] = drag.last;
        xStroke.strokeStyle = paintStyle(xStroke); xStroke.lineCap = 'round'; xStroke.lineWidth = SIZES[drag.tool][st.size[drag.tool]];
        xStroke.beginPath(); xStroke.moveTo(drag.mid[0], drag.mid[1]); xStroke.lineTo(lx, ly); xStroke.stroke();
        clipStroke();
      }
      xColor.drawImage(cStroke, 0, 0);
      xStroke.clearRect(0, 0, W, H);
    }
    drag = null;
    changed();
  }
  $('sheet').addEventListener('pointerup', endDrag);
  $('sheet').addEventListener('pointercancel', endDrag);
  $('sheet').addEventListener('contextmenu', (e) => e.preventDefault());

  /* ---------- Панели ---------- */
  const svgI = (inner) => `<svg viewBox="0 0 64 64">${inner}</svg>`;
  function buildTools() {
    $('tools').innerHTML = TOOL_ORDER.map((t) => `<button class="tool${st.tool === t ? ' sel' : ''}" data-t="${t}" aria-label="${t}">${svgI(TOOLS[t].icon)}</button>`).join('');
  }
  $('tools').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    st.tool = b.dataset.t; savePrefs(); buildTools(); buildOpts();
  });
  function penSvg(p, i) {
    let body;
    if (p.type === 'solid') body = `<rect x="6" y="40" width="32" height="54" rx="3" fill="${p.c}"/>`;
    else {
      const n = p.c.length, stops = p.c.map((c, k) => `<stop offset="${k / n}" stop-color="${c}"/><stop offset="${(k + 1) / n}" stop-color="${c}"/>`).join('');
      body = `<defs><linearGradient id="pg${i}" x1="0" y1="0" x2="14" y2="14" gradientUnits="userSpaceOnUse" spreadMethod="repeat">${stops}</linearGradient></defs><rect x="6" y="40" width="32" height="54" rx="3" fill="url(#pg${i})"/>`;
    }
    const tip = p.type === 'solid' ? p.c : p.c[0];
    return `<svg viewBox="0 0 44 96">${body}<path d="M6 40L22 4L38 40Z" fill="#f6dcb6"/><path d="M15.5 18L22 4L28.5 18Z" fill="${tip}"/><path d="M6 40L22 4L38 40M6 40V91Q6 94 9 94H35Q38 94 38 91V40" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }
  function buildColors() {
    $('colors').innerHTML = PAINTS.map((p, i) => `<button class="pen${p === st.paint ? ' sel' : ''}" data-i="${i}" aria-label="цвет ${i + 1}">${penSvg(p, i)}</button>`).join('');
  }
  $('colors').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    st.paint = PAINTS[+b.dataset.i]; savePrefs();
    for (const x of $('colors').children) x.classList.toggle('sel', x === b);
    if (st.tool === 'eraser') { st.tool = 'brush'; buildTools(); buildOpts(); }
    buildOpts();
  });

  const STAMP_ICON = (k) => {
    const c = document.createElement('canvas'); c.width = c.height = 80;
    const g = c.getContext('2d');
    const keep = st.size.stamp; st.size.stamp = 0;
    const r0 = SIZES.stamp; SIZES.stamp = [26, 26, 26];
    const ks = st.stamp; st.stamp = k;
    const rnd = Math.random; Math.random = () => 0.5;
    drawStamp(g, 40, 42);
    Math.random = rnd; st.stamp = ks; SIZES.stamp = r0; st.size.stamp = keep;
    return c.toDataURL();
  };
  function buildOpts() {
    const t = st.tool, o = $('opts');
    if (t === 'fill') {
      o.innerHTML = `<div class="opt sel" style="width:auto;padding:0 18px;gap:10px;display:flex;align-items:center">${svgI(TOOLS.fill.icon)}<span class="d" style="width:34px;height:34px;background:${st.paint.type === 'solid' ? st.paint.c : `linear-gradient(135deg,${st.paint.c.join(',')})`};border:3px solid #1d2433"></span></div>`;
      return;
    }
    let h = SIZES[t].map((s, i) => {
      const px = [14, 24, 36][i];
      return `<button class="opt${st.size[t] === i ? ' sel' : ''}" data-s="${i}" aria-label="размер ${i + 1}"><span class="d" style="width:${px}px;height:${px}px"></span></button>`;
    }).join('');
    if (t === 'stamp') {
      h += '<span class="optsep"></span>' + STAMPS.map((k) => `<button class="opt${st.stamp === k ? ' sel' : ''}" data-k="${k}" aria-label="${k}"><img alt="" src="${STAMP_ICON(k)}" width="46" height="46"></button>`).join('');
    } else if (t !== 'eraser') {
      h += `<span class="optsep"></span><button class="opt${st.inside ? ' sel' : ''}" data-in="1" aria-label="Не выходить за линии">${svgI('<path d="M12 52L40 24" stroke="#1d2433" stroke-width="6" stroke-linecap="round"/><path d="M44 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffe14d" stroke="#1d2433" stroke-width="2.5" stroke-linejoin="round"/><path d="M54 32l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#ff7ab8"/><path d="M22 10l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#7fd3ff"/>')}</button>`;
    }
    o.innerHTML = h;
  }
  $('opts').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s != null) st.size[st.tool] = +b.dataset.s;
    if (b.dataset.k) st.stamp = b.dataset.k;
    if (b.dataset.in) st.inside = !st.inside;
    savePrefs(); buildOpts();
  });

  /* ---------- Стереть всё ---------- */
  $('clearBtn').onclick = () => $('askClear').classList.add('on');
  $('clearNo').onclick = () => $('askClear').classList.remove('on');
  $('clearYes').onclick = () => {
    $('askClear').classList.remove('on');
    pushUndo(); xColor.clearRect(0, 0, W, H); changed();
  };

  /* ---------- Сохранить в галерею ---------- */
  let dl = null;
  if (window.claude && window.claude.use) window.claude.use('downloads').then((d) => { dl = d; }).catch(() => {});
  $('saveBtn').onclick = async () => {
    const cv = composite(W, H);
    const name = 'raskraska-' + (st.pic ? st.pic.id : 'risunok') + '-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.png';
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    const url = URL.createObjectURL(blob);
    $('savedImg').src = url;
    let msg = 'Картинка сохранена в загрузки — её видно в галерее.';
    try {
      if (dl) {
        await dl.save({ filename: name, data: blob });
      } else if (window.claude) {
        msg = 'Нажми на картинку и подержи, чтобы сохранить её.';
      } else {
        const a = document.createElement('a'); a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
      }
    } catch (err) {
      msg = 'Не получилось сохранить. Нажми на картинку и подержи, чтобы сохранить её.';
    }
    $('savedMsg').textContent = msg;
    $('savedBox').classList.add('on');
  };
  $('savedOk').onclick = () => $('savedBox').classList.remove('on');

  /* ---------- Полный экран: держится, пока не нажмёшь кнопку снова ---------- */
  let wantFS = false, fsAtDown = false;
  try { wantFS = localStorage.getItem('rk:fs') === '1'; } catch (e) {}
  const isFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  try { if (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches) document.body.classList.add('pwa'); } catch (e) {}
  function enterFS() {
    const el = document.documentElement;
    try {
      const r = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen && el.webkitRequestFullscreen();
      if (r && r.catch) r.catch(() => {});
    } catch (e) {}
  }
  function setWant(v) {
    wantFS = v;
    try { localStorage.setItem('rk:fs', v ? '1' : '0'); } catch (e) {}
    document.body.classList.toggle('fs-on', v);
  }
  document.body.classList.toggle('fs-on', wantFS);
  document.addEventListener('pointerdown', () => { fsAtDown = isFS(); }, true);
  // Любое нажатие возвращает полный экран, если его включили кнопкой
  const reenter = (e) => {
    if (!wantFS || isFS() || (e.target.closest && e.target.closest('.fsb'))) return;
    enterFS();
  };
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(ev, reenter, true);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.fsb')) return;
    if (fsAtDown || wantFS && isFS()) {
      setWant(false);
      try { if (isFS()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (err) {}
    } else { setWant(true); enterFS(); }
  });
  document.addEventListener('fullscreenchange', () => setTimeout(() => { if ($('paint').classList.contains('on')) fitSheet(); }, 200));

  /* ---------- Переходы ---------- */
  function route() {
    const h = location.hash.slice(1);
    if (st.pic && !h.startsWith('p-')) { saveNow(); st.pic = null; }
    const L = window.LOGIC;
    if (L && L.route(h)) return;
    if (h.startsWith('g-')) renderGroup(h.slice(2));
    else if (h.startsWith('p-')) openPic(h.slice(2));
    else renderHome();
  }
  addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && !window.claude && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
