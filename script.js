'use strict';
/* ======================= helpers ======================= */
const $ = s => document.querySelector(s);
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
function weightPick(pairs) {
  const total = pairs.reduce((s, p) => s + p[1], 0);
  let r = Math.random() * total;
  for (const [val, w] of pairs) { r -= w; if (r <= 0) return val; }
  return pairs[pairs.length - 1][0];
}
function fracHTML(num, den) {
  return `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`;
}

const store = {
  get(k, d) { try { const v = localStorage.getItem('mq_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mq_' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ======================= sound ======================= */
let AC = null;
function ac() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } return AC; }
let muted = store.get('muted', false);
function tone(f, dur, type, delay) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + (delay || 0);
  const o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
const sndGood = () => { tone(523, 0.13); tone(659, 0.18, 'sine', 0.11); };
const sndBad  = () => { tone(190, 0.22, 'sawtooth'); };
const sndWin  = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'sine', i * 0.13)); };
const sndLock = () => { tone(160, 0.12, 'square'); tone(120, 0.12, 'square', 0.12); };

function updateMuteBtn() {
  $('#muteBtn').textContent = muted ? '🔇' : '🔊';
}
$('#muteBtn').addEventListener('click', () => { muted = !muted; store.set('muted', muted); if (!muted) tone(500, 0.1); updateMuteBtn(); });

/* ======================= levels ======================= */
const LEVELS = [
  { id: 1, title: 'Fractions', emoji: '🍕', color: '#FF9800', dark: '#E65100', desc: 'Pizzas, chocolate bars & parts — how much is shaded?' },
  { id: 2, title: 'Geometry', emoji: '📐', color: '#26A69A', dark: '#00695C', desc: 'Name the shapes and count the sides!' },
  { id: 3, title: 'Mega Mix', emoji: '🏆', color: '#AB47BC', dark: '#6A1B9A', desc: 'The boss round — fraction × geometry!' }
];
const QS = { 1: 8, 2: 8, 3: 10 };

/* ======================= i18n (English / Hebrew) ======================= */
const LANG = {
  en: {
    appTitle: 'Math Quest',
    appSubtitle: 'Fractions & Geometry adventure',
    howto: 'How to play: Answer 8–10 questions per level. You have <b>3 hearts</b> ❤️ — a wrong answer costs one. Finish a level to unlock the next and earn up to <b>3 stars</b> ★. Level 1 is Fractions 🍕, Level 2 is Geometry 📐, and Level 3 is the Mega Mix boss 🏆 where fractions meet shapes!',
    langBtn: 'עברית',
    qOf: (a, b) => `Question ${a} of ${b}`,
    lvlName: (n, t) => t,
    shdPie: 'What fraction of the pizza is shaded?',
    shdBar: 'What fraction of the chocolate bar is shaded?',
    shdGrid: 'What fraction of the big square is shaded?',
    shadeParts: (f, n) => `Click the chocolate pieces to shade ${f} of the bar. Then press Check!`,
    cmpBars: 'Which bar shows the bigger fraction? (bar A vs bar B)',
    aBigger: 'A is bigger',
    bBigger: 'B is bigger',
    equal: 'They are equal',
    shapeName: 'What shape is this?',
    shapeSides: (s) => `How many sides does the ${s} have?`,
    sidesPick: (n) => `Click the shape with ${n} sides`,
    setFrac: 'What fraction of the shapes are circles?',
    correct: '🎉 Correct!',
    wrong: (a) => `😅 ${a}`,
    check: 'Check ✓',
    complete: (n) => `Level ${n} Complete!`,
    compStats: (s, t) => `You scored ${s} of ${t}`,
    lblRight: 'Correct',
    lblWrong: 'Wrong',
    lblPct: 'Success rate',
    lblScore: 'Score',
    lblWrongList: 'Questions to review:',
    wrongItem: (n, text) => `Q${n}: ${text}`,
    next: 'Next level ▶',
    nextName: (t) => `Next: ${t} ▶`,
    replay: '↻ Replay',
    menu: 'Menu',
    over: 'Out of hearts!',
    overStats: (s) => `You answered ${s} correctly before running out of hearts.`,
    tryAgain: '↻ Try again',
    level_1: 'Level 1: Fractions',
    level_2: 'Level 2: Geometry',
    level_3: 'Level 3: Mega Mix',
    desc_1: 'Pizzas, chocolate bars & parts — how much is shaded?',
    desc_2: 'Name the shapes and count the sides!',
    desc_3: 'The boss round — fraction × geometry!',
    answerIs: (a) => `Not quite — the answer is ${a}`,
    shapeFallback: 'the highlighted shape',
    circle: 'Circle', triangle: 'Triangle', square: 'Square', rectangle: 'Rectangle', pentagon: 'Pentagon', hexagon: 'Hexagon', octagon: 'Octagon'
  },
  he: {
    appTitle: 'הרפתקאת חשבון',
    appSubtitle: 'הרפתקה של שברים וגיאומטריה',
    howto: 'איך משחקים: ענה על 8–10 שאלות בכל שלב. יש לך <b>3 לבבות</b> ❤️ — תשובה שגויה עולה בלב אחד. סיים שלב כדי לפתוח את הבא ולקבל עד <b>3 כוכבים</b> ★. שלב 1: שברים 🍕, שלב 2: גיאומטריה 📐, ושלב 3: הבוס 🏆 — שילוב של שברים וצורות!',
    langBtn: 'English',
    qOf: (a, b) => `שאלה ${a} מתוך ${b}`,
    lvlName: (n, t) => t,
    shdPie: 'איזה שבר מהפיצה מוצל?',
    shdBar: 'איזה שבר של חפיסת השוקולד מוצל?',
    shdGrid: 'איזה שבר מהריבוע הגדול מוצל?',
    shadeParts: (f, n) => `הקש על חלקי השוקולד כדי להצל ${f} מהחפיסה. ואז לחץ על בדיקה!`,
    cmpBars: 'איזה פס מראה את השבר הגדול יותר? (פס א לעומת פס ב)',
    aBigger: 'א גדול יותר',
    bBigger: 'ב גדול יותר',
    equal: 'הם שווים',
    shapeName: 'איזו צורה זאת?',
    shapeSides: (s) => `כמה צלעות יש ל-${s}?`,
    sidesPick: (n) => `הקש על הצורה בעלת ${n} צלעות`,
    setFrac: 'איזה שבר מהצורות הם עיגולים?',
    correct: '🎉 נכון!',
    wrong: (a) => `😅 ${a}`,
    complete: (n) => `השלב ${n} הושלם!`,
    compStats: (s, t) => `קיבלת ${s} מתוך ${t}`,
    lblRight: 'נכון',
    lblWrong: 'שגוי',
    lblPct: 'אחוז הצלחה',
    lblScore: 'ניקוד',
    lblWrongList: 'שאלות לחזרה:',
    wrongItem: (n, text) => `שאלה ${n}: ${text}`,
    next: 'השלב הבא ▶',
    nextName: (t) => `הבא: ${t} ▶`,
    replay: '↻ לשחק שוב',
    menu: 'תפריט',
    over: 'נגמרו הלבבות!',
    overStats: (s) => `ענית נכון על ${s} שאלות לפני שנגמרו לך הלבבות.`,
    tryAgain: '↻ לנסות שוב',
    level_1: 'שלב 1: שברים',
    level_2: 'שלב 2: גיאומטריה',
    level_3: 'שלב 3: Mega Mix',
    desc_1: 'פיצות, חפיסות שוקולד וחלקים — כמה מוצל?',
    desc_2: 'תן שם לצורות וספור את הצלעות!',
    desc_3: 'שלב הבוס — שברים פוגשים צורות!',
    answerIs: (a) => `לא ממש — התשובה היא ${a}`,
    shapeFallback: 'הצורה המסומנת',
    circle: 'עיגול', triangle: 'משולש', square: 'ריבוע', rectangle: 'מלבן', pentagon: 'מחומש', hexagon: 'משושה', octagon: 'מתומן'
  }
};

/* ======================= language state ======================= */
let lang = store.get('lang', 'en');
let T = LANG[lang];
function setLang(l, save) {
  lang = l;
  T = LANG[lang];
  if (save !== false) store.set('lang', lang);
  applyLang();
}
$('#lngSwitch').addEventListener('click', () => {
  setLang(lang === 'en' ? 'he' : 'en');
  tone(500, 0.1);
});

/* ======================= shape vocabulary ======================= */
const SHAPE_NAMES = ['circle', 'triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'octagon'];
const SHAPE_COLOR = {
  circle: '#F44336', triangle: '#FF9800', square: '#43A047', rectangle: '#1E88E5',
  pentagon: '#8E24AA', hexagon: '#FBC02D', octagon: '#00ACC1'
};
const SIDES = { circle: 0, triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, octagon: 8 };
const SIDES_POOL = [3, 4, 5, 6, 8];
const SHAPE_LABEL = { circle: 'Circle', triangle: 'Triangle', square: 'Square', rectangle: 'Rectangle', pentagon: 'Pentagon', hexagon: 'Hexagon', octagon: 'Octagon' };

function polyPts(n, r, ox, oy, rot) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (rot == null ? -Math.PI / 2 : rot) + i * 2 * Math.PI / n;
    pts.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]);
  }
  return pts;
}
function svgShape(name) {
  const s = 64, c = 32, r = 24, col = SHAPE_COLOR[name];
  const stroke = 'rgba(0,0,0,.35)', sw = 4;
  let body;
  if (name === 'circle') body = `<circle cx="${c}" cy="${c}" r="${r}" fill="${col}" stroke="${stroke}" stroke-width="${sw}"/>`;
  else if (name === 'rectangle') body = `<rect x="${c - 30}" y="${c - 17}" width="60" height="34" rx="3" fill="${col}" stroke="${stroke}" stroke-width="${sw}"/>`;
  else { body = `<polygon points="${polyPts(SIDES[name], r, c, c).map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${col}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`; }
  return `<svg class="svgopt" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${body}</svg>`;
}

/* ======================= canvas drawing ======================= */
const CW = 260, CH = 230;
function getCtx() {
  const cv = $('#qcanvas');
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, CW, CH);
  return ctx;
}
function drawPie(n, k) {
  const ctx = getCtx();
  const cx = 130, cy = 118, r = 95;
  ctx.lineWidth = 4; ctx.strokeStyle = '#5D4037';
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n;
    const a1 = a0 + 2 * Math.PI / n;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath();
    ctx.fillStyle = i < k ? '#E65100' : '#FFE0B2';
    ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
}
function drawBar(n, k, y0, h, x0, w) {
  const ctx = getCtx();
  x0 = x0 == null ? 22 : x0; y0 = y0 == null ? 60 : y0;
  w = w == null ? 216 : w; h = h == null ? 110 : h;
  ctx.lineWidth = 3; ctx.strokeStyle = '#5D4037'; ctx.lineJoin = 'round';
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i < k ? '#8D5524' : '#E7C79B';
    ctx.fillRect(x0 + i * sw + 1.5, y0 + 1.5, sw - 3, h - 3);
    ctx.strokeRect(x0 + i * sw + 1.5, y0 + 1.5, sw - 3, h - 3);
  }
}
function drawGrid(cols, rows, k) {
  const ctx = getCtx();
  const m = 14;
  const cw = (CW - 2 * m) / cols;
  const ch = (CH - 2 * m) / rows;
  for (let i = 0; i < cols * rows; i++) {
    const c = i % cols, r2 = Math.floor(i / cols);
    const x = m + c * cw, y = m + r2 * ch;
    ctx.fillStyle = i < k ? '#1976D2' : '#E3F2FD';
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = '#0D47A1'; ctx.lineWidth = 3;
    ctx.strokeRect(x, y, cw, ch);
  }
}
function drawGeo(ctx, name, cx, cy, r) {
  const col = SHAPE_COLOR[name];
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.fillStyle = col;
  if (name === 'circle') { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else if (name === 'rectangle') { ctx.beginPath(); ctx.rect(cx - r * 1.15, cy - r * 0.65, r * 2.3, r * 1.3); ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); polygonPath(ctx, name, cx, cy, r); ctx.fill(); ctx.stroke(); }
}
function drawGeoWithFace(name) {
  const ctx = getCtx();
  const cx = 130, cy = 118, r = 88;
  drawGeo(ctx, name, cx, cy, r);
  // cute face
  ctx.fillStyle = 'white';
  ctx.beginPath(); ctx.arc(cx - r * 0.30, cy - r * 0.18, r * 0.13, 0, Math.PI * 2); ctx.arc(cx + r * 0.30, cy - r * 0.18, r * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#333';
  ctx.beginPath(); ctx.arc(cx - r * 0.30, cy - r * 0.18, r * 0.05, 0, Math.PI * 2); ctx.arc(cx + r * 0.30, cy - r * 0.18, r * 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy + r * 0.12, r * 0.32, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
}
function polygonPath(ctx, name, cx, cy, r) {
  const pts = polyPts(SIDES[name], r, cx, cy);
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
function drawMini(ctx, name, x, y, s) {
  // small shape, no face
  const col = SHAPE_COLOR[name];
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  if (name === 'circle') { ctx.beginPath(); ctx.arc(x, y, s / 2 - 1, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else if (name === 'rectangle') { ctx.fillRect(x - s * 0.62, y - s * 0.36, s * 1.24, s * 0.72); ctx.strokeRect(x - s * 0.62, y - s * 0.36, s * 1.24, s * 0.72); }
  else { ctx.beginPath(); const pts = polyPts(SIDES[name], s / 2 - 2, x, y); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); ctx.stroke(); }
}
function drawCompare(a, b, c, d) {
  const ctx = getCtx();
  ctx.font = 'bold 24px sans-serif'; ctx.fillStyle = '#5D4037'; ctx.textAlign = 'left';
  ctx.fillText('A', 8, 48);
  ctx.fillText('B', 8, 158);
  const bars = [[a, b, 56, 22, 64], [c, d, 128, 22, 64]];
  for (const [num, den, y, x0, h] of bars) {
    ctx.lineWidth = 3; ctx.strokeStyle = '#5D4037'; ctx.lineJoin = 'round';
    const w = 216, sw = w / den;
    for (let i = 0; i < den; i++) {
      ctx.fillStyle = i < num ? '#AB47BC' : '#EDE7F6';
      ctx.fillRect(x0 + i * sw + 1.5, y + 1.5, sw - 3, h - 3);
      ctx.strokeRect(x0 + i * sw + 1.5, y + 1.5, sw - 3, h - 3);
    }
  }
}
function drawSetGrid(typesArr, target, cols) {
  const ctx = getCtx();
  const m = 16;
  const rows = Math.ceil(typesArr.length / cols);
  const cw = (CW - 2 * m) / cols;
  const ch = (CH - 2 * m) / rows;
  const s = Math.min(cw, ch) - 12;
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
  for (let i = 0; i < typesArr.length; i++) {
    const c = i % cols, r2 = Math.floor(i / cols);
    const x = m + c * cw, y = m + r2 * ch;
    if (i % cols === 0 && i > 0 && false) {}
    ctx.beginPath(); ctx.rect(x + 3, y + 3, cw - 6, ch - 6); ctx.stroke();
    drawMini(ctx, typesArr[i], x + cw / 2, y + ch / 2, s);
  }
}

/* ======================= question generators ======================= */
function fractionPool() {
  return ['1/2','1/3','1/4','2/3','3/4','1/5','2/5','3/5','4/5','1/6','5/6','1/8','3/8','7/8','2/4','3/6','1/10','3/10','7/10'];
}
function buildFractionOptions(k, n) {
  const correct = `${k}/${n}`;
  const val = k / n;
  // Never offer a distractor that is mathematically equal to the answer.
  const pool = fractionPool().filter(f => {
    const [a, b] = f.split('/').map(Number);
    return Math.abs(a / b - val) > 1e-9;
  });
  const comp = `${n - k}/${n}`;
  if (comp !== correct && !pool.includes(comp) && Math.abs((n - k) / n - val) > 1e-9) pool.push(comp);
  const seen = new Set([correct]);
  const opts = [{ label: fracHTML(k, n), plain: `${k}/${n}`, correct: true }];
  let guard = 0;
  while (opts.length < 4 && guard < 300) {
    guard++;
    const f = pool[rand(0, pool.length - 1)];
    if (!seen.has(f)) { seen.add(f); const [a, b] = f.split('/').map(Number); opts.push({ label: fracHTML(a, b), plain: f, correct: false }); }
  }
  return shuffle(opts);
}

function qFractionIdentify(availFigs) {
  const fig = pick(availFigs);
  let n, k, cols = 3, rows = 3;
  if (fig === 'pie') { n = rand(2, 8); k = rand(1, n - 1); }
  else if (fig === 'bar') { n = rand(2, 8); k = rand(1, n - 1); }
  else if (fig === 'grid4') { cols = 4; rows = 3; n = 12; k = rand(1, n - 1); }
  else { cols = 3; rows = 3; n = 9; k = rand(1, n - 1); }
  let text, draw;
  if (fig === 'pie') { text = T.shdPie; draw = () => drawPie(n, k); }
  else if (fig === 'bar') { text = T.shdBar; draw = () => drawBar(n, k); }
  else { text = T.shdGrid; draw = () => drawGrid(cols, rows, k); }
  return { kind: 'draw', text, draw, options: buildFractionOptions(k, n) };
}

function qFractionShade() {
  const n = rand(2, 8), k = rand(1, n - 1);
  return { kind: 'parts', total: n, target: k, text: T.shadeParts(fracHTML(k, n), n), checkTxt: T.check };
}

function qCompare() {
  const pair = pick([[1,2,1,3],[1,2,2,4],[1,3,2,3],[1,4,3,4],[2,5,3,5],[3,6,1,2],[3,4,4,6],[1,8,3,8],[2,3,1,2],[1,2,3,4],[1,3,1,2],[2,4,1,2]]);
  const [a, b, c, d] = pair;
  const cmp = a * d - c * b;
  const correct = cmp > 0 ? 0 : cmp < 0 ? 1 : 2;
  return {
    kind: 'draw',
    text: T.cmpBars,
    draw: () => drawCompare(a, b, c, d),
    options: shuffle([
      { label: T.aBigger, correct: correct === 0 },
      { label: T.bBigger, correct: correct === 1 },
      { label: T.equal, correct: correct === 2 }
    ])
  };
}

function qShapeName() {
  const shape = pick(SHAPE_NAMES);
  const others = shuffle(SHAPE_NAMES.filter(s => s !== shape)).slice(0, 3);
  return {
    kind: 'draw', text: T.shapeName,
    draw: () => drawGeoWithFace(shape),
    options: shuffle([{ label: T[shape], correct: true }].concat(others.map(s => ({ label: T[s], correct: false }))))
  };
}

function qSides() {
  const shape = pick(['triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'octagon']);
  const n = SIDES[shape];
  const cands = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(v => v !== n)).slice(0, 3).concat([n]);
  return {
    kind: 'draw',
    text: T.shapeSides(T[shape]),
    draw: () => drawGeoWithFace(shape),
    options: shuffle(cands.map(v => ({ label: '' + v, correct: v === n })))
  };
}

function qFindShape() {
  const n = pick(SIDES_POOL);
  const target = SHAPE_NAMES.find(s => SIDES[s] === n && s !== 'rectangle');
  const others = shuffle(SHAPE_NAMES.filter(s => SIDES[s] !== n)).slice(0, 3);
  const opts = shuffle([{ svg: svgShape(target), correct: true }].concat(others.map(s => ({ svg: svgShape(s), correct: false }))));
  return { kind: 'svg', text: T.sidesPick(n), draw: null, options: opts };
}

function qSetFraction() {
  const cols = 4, total = 8;
  let types, circles;
  do {
    types = [];
    for (let i = 0; i < total; i++) types.push(pick(['circle', 'triangle', 'square']));
    circles = types.filter(t => t === 'circle').length;
  } while (circles === 0 || circles === total);
  return {
    kind: 'draw',
    text: T.setFrac,
    draw: () => drawSetGrid(types, 'circle', cols),
    options: buildFractionOptions(circles, total)
  };
}

function genQuestion(levelId) {
  if (levelId === 1) {
    const t = weightPick([['ident', 0.55], ['parts', 0.25], ['cmp', 0.2]]);
    if (t === 'parts') return qFractionShade();
    if (t === 'cmp') return qCompare();
    return qFractionIdentify(['pie', 'bar']);
  }
  if (levelId === 2) {
    const t = weightPick([['name', 0.5], ['sides', 0.25], ['find', 0.25]]);
    if (t === 'name') return qShapeName();
    if (t === 'sides') return qSides();
    return qFindShape();
  }
  const t = weightPick([['ident', 0.55], ['set', 0.25], ['cmp', 0.2]]);
  if (t === 'set') return qSetFraction();
  if (t === 'cmp') return qCompare();
  return qFractionIdentify(['pie', 'grid3', 'grid4']);
}

/* ======================= game state / flow ======================= */
let cur = null;        // { level, q, score, lives }
let q = null;          // current question object
let locked = false;    // answer lock during feedback

const screens = ['menu', 'game', 'complete', 'over'];
function show(name) {
  screens.forEach(s => $('#screen-' + s).classList.toggle('hidden', s !== name));
  if (name === 'menu') renderMenu();
}
function theme(level) {
  const lv = LEVELS.find(l => l.id === level);
  document.documentElement.style.setProperty('--accent', lv.color);
  document.documentElement.style.setProperty('--accent-dark', lv.dark);
}

function applyLang() {
  const he = lang === 'he';
  document.documentElement.lang = he ? 'he' : 'en';
  document.documentElement.dir = he ? 'rtl' : 'ltr';
  document.body.classList.toggle('lang-he', he);
  $('#appTitle').textContent = T.appTitle;
  $('#appSubtitle').textContent = T.appSubtitle;
  $('#howto').innerHTML = T.howto;
  $('#lngSwitch').textContent = T.langBtn;
  $('#checkBtn').textContent = T.check;
  $('#replayBtn').textContent = T.replay;
  $('#menuBtn').textContent = T.menu;
  $('#retryBtn').textContent = T.tryAgain;
  $('#overMenuBtn').textContent = T.menu;
  document.title = T.appTitle + ' — ' + T.appSubtitle;
  renderMenu();
}

function renderMenu() {
  const unlocked = store.get('unlocked', 1);
  const stars = store.get('stars', {});
  const grid = $('#levelGrid');
  grid.innerHTML = '';
  LEVELS.forEach(lv => {
    const open = lv.id <= unlocked;
    const got = stars[lv.id] || 0;
    const b = document.createElement('button');
    b.className = 'level-card';
    if (!open) b.disabled = true;
    b.style.background = `linear-gradient(135deg, ${lv.color}, ${lv.dark})`;
    const name = T['level_' + lv.id];
    const desc = T['desc_' + lv.id];
    b.innerHTML = `
      <span class="big">${lv.emoji}</span>
      <span class="info"><b>${name}</b><span>${desc}</span></span>
      ${open ? `<span class="stars">${'★'.repeat(got)}${'☆'.repeat(3 - got)}</span>` : '<span class="lock">🔒</span>'}`;
    b.addEventListener('click', () => { if (open) { startLevel(lv.id); } else { sndLock(); } });
    grid.appendChild(b);
  });
}

function startLevel(id) {
  cur = { level: id, q: 0, score: 0, lives: 3, results: [] };
  theme(id);
  const lv = LEVELS.find(l => l.id === id);
  $('#lvlName').textContent = T.lvlName(id, T['level_' + id] + ' ' + lv.emoji);
  show('game');
  nextQuestion();
}

function nextQuestion() {
  if (cur.lives <= 0) { gameOver(); return; }
  if (cur.q >= QS[cur.level]) { levelComplete(); return; }
  q = genQuestion(cur.level);
  locked = false;
  cur.q++;
  $('#qcount').textContent = T.qOf(cur.q, QS[cur.level]);
  $('#progressFill').style.width = ((cur.q - 1) / QS[cur.level] * 100) + '%';
  $('#qtext').innerHTML = q.text;
  $('#fb').textContent = '';
  $('#fb').className = '';
  $('#choices').innerHTML = '';
  $('#piecesWrap').classList.toggle('hidden', q.kind !== 'parts');
  $('#qcanvas').classList.toggle('hidden', q.kind !== 'draw');
  if (q.kind === 'parts') $('#checkBtn').textContent = T.check;
  if (q.kind === 'draw') q.draw(getCtx());
  if (q.kind === 'parts') buildPieces();
  if (q.kind === 'svg' || q.kind === 'draw') buildChoices();
}

function buildPieces() {
  $('#pieces').innerHTML = '';
  for (let i = 0; i < q.total; i++) {
    const p = document.createElement('div');
    p.className = 'piece';
    p.dataset.i = i;
    p.addEventListener('click', () => {
      if (locked) return;
      p.classList.toggle('on');
    });
    $('#pieces').appendChild(p);
  }
}
$('#checkBtn').addEventListener('click', () => {
  if (locked || !cur || q.kind !== 'parts') return;
  const on = document.querySelectorAll('#pieces .on').length;
  finishAnswer(on === q.target, null);
});

function buildChoices() {
  const wrap = $('#choices');
  q.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'choice' + (opt.svg ? ' svgopt dir-ltr' : '');
    b.innerHTML = opt.svg || opt.label;
    b.addEventListener('click', () => answer(i));
    wrap.appendChild(b);
  });
}

function answer(i) {
  if (locked || q.kind === 'parts') return;
  const opt = q.options[i];
  finishAnswer(opt.correct, i);
}

function finishAnswer(correct, clickedIdx) {
  if (locked) return;
  locked = true;
  const plain = q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  cur.results.push({ n: cur.q, text: plain, correct: correct });
  if (correct) {
    cur.score++;
    sndGood();
    showFeedback(T.correct, true);
    markChoices(clickedIdx, true);
  } else {
    cur.lives--;
    sndBad();
    showFeedback(T.wrong(T.answerIs(getAnswerText(q))), false);
    markChoices(clickedIdx, false);
    updateHearts();
  }
  setTimeout(nextQuestion, 1500);
}

function getAnswerText(x) {
  const found = x.options.find(o => o.correct);
  if (found.svg) return T.shapeFallback;
  return found.label.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function markChoices(clickedIdx, correct) {
  const wrap = $('#choices');
  [...wrap.children].forEach((b, i) => {
    const opt = q.options[i];
    if (opt.correct) b.classList.add('good');
    else if (!correct) b.classList.add('dim');
    b.disabled = true;
  });
  if (q.kind === 'parts') {
    [...document.querySelectorAll('#pieces .piece')].forEach((p, i) => { p.classList.remove('on'); if (i < q.target) p.classList.add('on'); });
  }
}

function showFeedback(txt, ok) {
  $('#fb').textContent = txt;
  $('#fb').className = ok ? 'good' : 'bad';
  $('#fb').classList.add('pulse');
  setTimeout(() => $('#fb').classList.remove('pulse'), 400);
}

function updateHearts() {
  const h = Math.max(0, cur.lives);
  $('#hearts').textContent = '❤️'.repeat(h) + '🖤'.repeat(3 - h);
}

/* ======================= stats rendering ======================= */
function answeredStats() {
  const answered = cur.results.length;
  const right = cur.results.filter(r => r.correct).length;
  const wrong = answered - right;
  const pct = answered ? Math.round(right / answered * 100) : 0;
  return { answered, right, wrong, pct };
}
function fillStats(kind) {
  const st = answeredStats();
  const p = kind === 'comp' ? 'stat' : 'over';
  $(`#${p}Right`).textContent = st.right;
  $(`#${p}Wrong`).textContent = st.wrong;
  $(`#${p}Pct`).textContent = st.pct + '%';
  $(`#${p}Score`).textContent = st.right;
  $(`#${p === 'stat' ? 'lblRight' : 'overLblRight'}`).textContent = T.lblRight;
  $(`#${p === 'stat' ? 'lblWrong' : 'overLblWrong'}`).textContent = T.lblWrong;
  $(`#${p === 'stat' ? 'lblPct' : 'overLblPct'}`).textContent = T.lblPct;
  $(`#${p === 'stat' ? 'lblScore' : 'overLblScore'}`).textContent = T.lblScore;
  $(`#${p === 'stat' ? 'lblWrongList' : 'overLblWrongList'}`).textContent = T.lblWrongList;

  const listWrap = $(kind === 'comp' ? '#wrongWrap' : '#overWrongWrap');
  const list = $(kind === 'comp' ? '#wrongList' : '#overWrongList');
  const wrongItems = cur.results.filter(r => !r.correct);
  list.innerHTML = '';
  if (wrongItems.length) {
    listWrap.classList.remove('hidden');
    wrongItems.forEach(r => {
      const li = document.createElement('li');
      li.textContent = T.wrongItem(r.n, r.text);
      list.appendChild(li);
    });
  } else {
    listWrap.classList.add('hidden');
  }
}

/* ======================= level end ======================= */
function levelComplete() {
  const total = QS[cur.level];
  const acc = cur.score / total;
  let stars = acc >= 0.85 ? 3 : acc >= 0.55 ? 2 : 1;
  if (cur.score === 0) stars = 0;
  const prev = store.get('stars', {});
  prev[cur.level] = Math.max(prev[cur.level] || 0, stars);
  store.set('stars', prev);
  store.set('unlocked', Math.min(3, Math.max(store.get('unlocked', 1), cur.level + 1)));

  sndWin();
  confetti();
  $('#compEmoji').textContent = stars === 3 ? '🏆' : stars === 2 ? '🌟' : '👍';
  $('#compTitle').textContent = T.complete(cur.level);
  $('#compStars').innerHTML =
    Array.from({ length: 3 }, (_, i) => `<span class="${i < stars ? 'got' : 'not'}">${i < stars ? '★' : '☆'}</span>`).join('');
  fillStats('comp');
  const hasNext = cur.level < 3;
  $('#nextBtn').style.display = hasNext ? '' : 'none';
  $('#nextBtn').textContent = hasNext ? T.nextName(T['level_' + (cur.level + 1)]) : '';
  show('complete');
}
function gameOver() {
  sndBad();
  $('#overTitle').textContent = T.over;
  $('#overStats').textContent = T.overStats(cur.score);
  fillStats('over');
  show('over');
}

/* toolbar */
$('#quitBtn').addEventListener('click', () => show('menu'));
$('#replayBtn').addEventListener('click', () => startLevel(cur.level));
$('#retryBtn').addEventListener('click', () => startLevel(cur.level));
$('#menuBtn').addEventListener('click', () => show('menu'));
$('#overMenuBtn').addEventListener('click', () => show('menu'));
$('#nextBtn').addEventListener('click', () => { if (cur.level < 3) startLevel(cur.level + 1); });

/* keyboard 1-4 */
document.addEventListener('keydown', e => {
  if (!$('#screen-game').classList.contains('hidden')) {
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4 && !locked && q && q.kind !== 'parts') {
      const idx = n - 1;
      if (q.options[idx]) answer(idx);
    }
  }
});

/* ======================= confetti ======================= */
function confetti() {
  const colors = ['#FF5252', '#FFD740', '#69F0AE', '#40C4FF', '#FF4081', '#FF9800'];
  for (let i = 0; i < 70; i++) {
    const d = document.createElement('div');
    d.className = 'confetti';
    d.style.left = rand(0, 100) + 'vw';
    d.style.background = pick(colors);
    d.style.transform = 'rotate(' + rand(0, 360) + 'deg)';
    d.style.animationDuration = rand(1600, 3200) + 'ms';
    d.style.animationDelay = (Math.random() * 0.6) + 's';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 4000);
  }
}

/* ======================= boot ======================= */
applyLang();
updateMuteBtn();
show('menu');
