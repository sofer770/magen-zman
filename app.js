'use strict';
/* ==========================================================
   מגן זמן – אפליקציית פוקוס, חסימות וזמן מסך (PWA)
   כל הנתונים נשמרים מקומית במכשיר (localStorage).
   ========================================================== */

const KEY = 'magen-zman-state';
const WEBKEY = 'magen-zman-web';
const DAY_NAMES = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const DAY_FULL = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

/* ---------------- line icons ---------------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  hourglass: '<path d="M6 2.5h12M6 21.5h12M7.5 2.5v3.2c0 2.2 1.6 3.9 3.3 5.1L12 12l1.2-1.2c1.7-1.2 3.3-2.9 3.3-5.1V2.5M7.5 21.5v-3.2c0-2.2 1.6-3.9 3.3-5.1L12 12l1.2 1.2c1.7 1.2 3.3 2.9 3.3 5.1v3.2"/>',
  shield: '<path d="M12 2.5 4.5 5.5v6c0 4.8 3.2 8.8 7.5 10 4.3-1.2 7.5-5.2 7.5-10v-6z"/>',
  shieldCheck: '<path d="M12 2.5 4.5 5.5v6c0 4.8 3.2 8.8 7.5 10 4.3-1.2 7.5-5.2 7.5-10v-6z"/><path d="m9 12 2 2 4-4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-4 3.7-6 7.5-6s6.9 2 7.5 6"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 15v2"/>',
  alarm: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M5 3 2.5 5.5M19 3l2.5 2.5"/>',
  chart: '<path d="M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  calendar: '<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3.5 10h17"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  pin: '<path d="M12 21.5s6.5-5.8 6.5-11.5a6.5 6.5 0 0 0-13 0c0 5.7 6.5 11.5 6.5 11.5z"/><circle cx="12" cy="10" r="2.3"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  pause: '<path d="M9 5.5v13M15 5.5v13"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  skip: '<path d="M17 5.5v13M6 6l9 6-9 6z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/>',
  trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 13h9l1-13M9.5 7V4.5h5V7"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  download: '<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5M5 20.5h14"/>',
  upload: '<path d="M12 20.5v-11M7.5 14 12 9.5l4.5 4.5M5 3.5h14"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9M10 20.5a2 2 0 0 0 4 0"/>',
  chat: '<path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17h-8l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
  puzzle: '<path d="M9 4.5a2 2 0 1 1 4 0V6h4a1 1 0 0 1 1 1v4h-1.5a2 2 0 1 0 0 4H18v4a1 1 0 0 1-1 1h-4v-1.5a2 2 0 1 0-4 0V20H5a1 1 0 0 1-1-1v-4h1.5a2 2 0 1 0 0-4H4V7a1 1 0 0 1 1-1h4z"/>',
  ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  checkCircle: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  flame: '<path d="M12 21.5c3.9 0 6.5-2.7 6.5-6.3 0-4.5-4-6.2-4.5-11.2-2.8 1.8-5 5-5 8-1-.8-1.700-1.8-1.9-3.2C6 10.5 5.5 12.600 5.5 15.2c0 3.6 2.6 6.3 6.5 6.3z"/>',
  headphones: '<path d="M4 17v-5a8 8 0 0 1 16 0v5"/><path d="M20 17.5a2.5 2.5 0 0 1-2.5 2.5H16v-6h4zM4 17.5A2.5 2.5 0 0 0 6.5 20H8v-6H4z"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  rain: '<path d="M7 15.5a4.5 4.5 0 1 1 .9-8.9A5.5 5.5 0 0 1 18.5 8a3.8 3.8 0 0 1-.5 7.5H7"/><path d="M8.5 18.5l-1 2M12.5 18.5l-1 2M16.5 18.5l-1 2"/>',
  waves: '<path d="M2.5 8c1.6-1.5 3.2-1.5 4.8 0s3.2 1.5 4.8 0 3.2-1.5 4.8 0 3.2 1.5 4.6 0M2.5 13c1.6-1.5 3.2-1.5 4.8 0s3.2 1.5 4.8 0 3.2-1.5 4.8 0 3.2 1.5 4.6 0M2.5 18c1.6-1.5 3.2-1.5 4.8 0s3.2 1.5 4.8 0 3.2-1.5 4.8 0 3.2 1.5 4.6 0"/>',
  wind: '<path d="M3 8.5h10.5a2.5 2.5 0 1 0-2.5-2.5M3 12.5h15a2.5 2.5 0 1 1-2.5 2.5M3 16.5h7"/>',
  wave: '<path d="M2.5 12h2.5l2-5 3 10 3-8 2.5 6 1.5-3h4.5"/>',
  noise: '<path d="M2.5 12h2l1.5-2 1.5 5 1.5-8 1.5 9 1.5-6 1.5 4 1.5-3 1.5 2 1.5-1h2"/>',
  mute: '<path d="M11 5.5 6.5 9H3.5v6h3l4.5 3.5zM16 9.5l5 5M21 9.5l-5 5"/>',
  eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 6.1c.5-.1.9-.1 1.4-.1 5.5 0 9.5 6 9.5 6a16 16 0 0 1-2.9 3.5M6.6 6.6C4 8.3 2.5 12 2.5 12s4 6 9.5 6c1.6 0 3-.4 4.2-1"/>',
  cart: '<circle cx="9" cy="19.5" r="1.3"/><circle cx="17.5" cy="19.5" r="1.3"/><path d="M2.5 3.5h2.8l2.4 12h11l2-8H6.3"/>',
  keypad: '<rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M9 7.5h.01M12 7.5h.01M15 7.5h.01M9 11.5h.01M12 11.5h.01M15 11.5h.01M12 15.5h.01"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7.5 14h9"/>',
  zap: '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5M3.5 3.5v5h5M12 7.5V12l3 2"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.3 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.3-3.5-8.5s1.2-6.1 3.5-8.5z"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  device: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  save: '<path d="M5 3.5h11l3.5 3.5v12a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M8 3.5v5h7v-5M7.5 20.5v-6h9v6"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${n === 'play' ? 'fill ' : ''}${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

const RULE_TYPES = {
  schedule: { icon: 'calendar', name: 'לפי לוח זמנים', desc: 'חסימה בימים ובשעות שתבחרו. למשל: רשתות חברתיות בשעות העבודה, 10:00–18:00.' },
  limit:    { icon: 'clock', name: 'מגבלת שימוש יומית', desc: 'חסימה אחרי שניצלתם זמן מוגדר ביום או בטווח שעות. למשל: 30 דקות ביום.' },
  goal:     { icon: 'target', name: 'לפי יעד', desc: 'חסימה עד שתשקיעו זמן מוגדר בפוקוס או באתרים לימודיים. למשל: שעתיים לימוד.' },
  location: { icon: 'pin', name: 'לפי מיקום', desc: 'חסימה אוטומטית כשאתם במקום שבחרתם: בית ספר, משרד או ספרייה.' }
};

const SOUNDS = [
  { id: 'none', i: 'mute', n: 'ללא' },
  { id: 'rain', i: 'rain', n: 'גשם' },
  { id: 'waves', i: 'waves', n: 'גלי ים' },
  { id: 'wind', i: 'wind', n: 'רוח ביער' },
  { id: 'brown', i: 'wave', n: 'רעש חום' },
  { id: 'white', i: 'noise', n: 'רעש לבן' }
];

const QUOTES = [
  'הדרך הטובה ביותר להתחיל היא להפסיק לדבר ולהתחיל לעשות.',
  'פוקוס הוא היכולת לומר "לא" לאלף רעיונות טובים.',
  'צעד קטן כל יום מוביל לתוצאות גדולות.',
  'הזמן שלכם מוגבל – אל תבזבזו אותו על גלילה אינסופית.',
  'עבודה עמוקה היא כוח-על בעולם מלא הסחות דעת.'
];

const APP_V = '19'; // להעלות יחד עם המספר ב-index.html בכל עדכון

/* ---------------- state ---------------- */
function defaults() {
  return {
    settings: { work: 25, short: 5, long: 15, cycles: 4, autoBreak: true, sound: 'rain', volume: 0.5, blockAdult: true, blockStores: false, imgFilter: false, imgFilterAll: false, imgVideo: true, imgVideoBlock: false, imgPdf: true, txtFilter: true, txtSearch: 'hide', notify: true },
    rules: [],
    profiles: [],
    lock: null, lockPrev: '',
    personal: { on: false, name: '', job: '', groups: [], sites: [], off: [] },
    lists: { block: ['facebook.com', 'instagram.com', 'tiktok.com', 'youtube.com', 'x.com'], allow: [], nofilter: [], banned: [], words: [] },
    strict: { enabled: false, method: 'pin', pin: '', until: '', textLen: 40 },
    alarm: { enabled: false, time: '07:00', days: [0, 1, 2, 3, 4, 5, 6], challenge: 'math', problems: 3, level: 2, lastFired: '' },
    focus: { running: false, paused: false, phase: 'work', endsAt: 0, remaining: 25 * 60, cycle: 0, startedAt: 0 },
    sessions: [],
    locState: {}
  };
}
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function deepMerge(a, b) {
  for (const k in b) {
    if (isObj(a[k]) && isObj(b[k])) deepMerge(a[k], b[k]);
    else a[k] = b[k];
  }
  return a;
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return deepMerge(defaults(), s); } catch (e) { /* ignore */ }
  return defaults();
}
let S = load();
S.settings.blockAdult = true; // חסימת תוכן למבוגרים פועלת תמיד, גם אחרי ייבוא גיבוי ישן
function save() { localStorage.setItem(KEY, JSON.stringify(S)); syncExt(); }
function web() {
  try { return JSON.parse(localStorage.getItem(WEBKEY)) || { domains: {}, rules: {} }; } catch (e) { return { domains: {}, rules: {} }; }
}

/* ---------------- helpers ---------------- */
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function dayKey(d = new Date()) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function minsOf(t) { const [h, m] = (t || '0:0').split(':').map(Number); return h * 60 + m; }
function inWindow(from, to, d = new Date()) {
  const n = d.getHours() * 60 + d.getMinutes(), a = minsOf(from), b = minsOf(to);
  return a <= b ? n >= a && n < b : n >= a || n < b;
}
function fmtMin(m) {
  m = Math.round(m);
  if (m < 60) return m + ' דק׳';
  const h = Math.floor(m / 60), r = m % 60;
  return h + ' ש׳' + (r ? ' ' + r + ' דק׳' : '');
}
function fmtDate(k) { if (!k) return ''; const [y, m, d] = k.split('-'); return `${d}/${m}/${y}`; }
function normDomain(s) {
  return String(s).trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').split(/[/?#\s]/)[0];
}
function parseTargets(txt) {
  return [...new Set(String(txt).split(/[\n,]+/).map(normDomain).filter(x => x && x.includes('.')))];
}
function hostMatch(host, t) { host = host.replace(/^www\./, ''); return host === t || host.endsWith('.' + t); }
function hash(s) { let h = 5381; s = 'mz:' + s; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
function randomText(n) {
  const c = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789#$%&*?';
  let o = ''; for (let i = 0; i < n; i++) o += c[Math.floor(Math.random() * c.length)];
  return o;
}
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 2800);
}
function daysPicker(name, sel) {
  return `<div class="days">${DAY_NAMES.map((d, i) =>
    `<label title="${DAY_FULL[i]}"><input type="checkbox" name="${name}" value="${i}" ${sel.includes(i) ? 'checked' : ''}><span>${d}</span></label>`).join('')}</div>`;
}
const chips = (arr, max = 99) => arr.length
  ? `<div class="chips">${arr.slice(0, max).map(x => `<span class="chip">${esc(x)}</span>`).join('')}${arr.length > max ? `<span class="chip">+${arr.length - max}</span>` : ''}</div>`
  : '<span class="faint small">אין אתרים</span>';
const empty = (icon, text) => `<div class="list-empty">${ic(icon)}${text}</div>`;
const cardHead = (icon, title, tone = '', extra = '') => `<div class="card-head"><span class="tile ${tone}">${ic(icon)}</span><h2>${title}</h2><span class="spacer"></span>${extra}</div>`;
const pageHead = (eyebrow, title, sub, extra = '') => `<div class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</div>`;

/* ---------------- modal ---------------- */
let modalOnClose = null;
function openModal(html, onClose) {
  $('#modalBody').innerHTML = html;
  $('#modal').hidden = false;
  modalOnClose = onClose || null;
  const f = $('#modalBody').querySelector('input:not([type=checkbox]):not([type=hidden]),select,textarea');
  if (f) setTimeout(() => f.focus(), 60);
}
function closeModal(silent) {
  $('#modal').hidden = true;
  const cb = modalOnClose; modalOnClose = null;
  if (cb && !silent) cb();
}
$('#modalClose').innerHTML = ic('x');
$('#modalClose').onclick = () => closeModal();
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

async function lockHash(pass, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pass).trim()), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150000 }, k, 256);
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

/* ---------------- סיסמת הורה ---------------- */
let unlockedUntil = 0, lockFails = 0, lockWait = 0;
const LOCKED_VIEWS = ['personal', 'rules', 'profiles', 'lists', 'strict'], OPEN_MIN = 10;
const locked = () => !!S.lock && Date.now() > unlockedUntil;
async function tryPass(p) { // מחזיר טקסט שגיאה, או ריק אם הצליח
  if (Date.now() < lockWait) return 'יותר מדי ניסיונות. נסו שוב בעוד דקה.';
  const h = await lockHash(p, S.lock.salt);
  if (h === S.lock.hash || h === S.lock.rec) { lockFails = 0; unlockedUntil = Date.now() + OPEN_MIN * 60000; return ''; }
  if (++lockFails >= 5) { lockFails = 0; lockWait = Date.now() + 60000; }
  return 'הסיסמה שגויה.';
}
const passField = (id, label) => `<label class="field">${label}<span class="pwbox"><input type="text" id="${id}" class="pw" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="pweye" data-act="eye" title="הצגת הסיסמה" aria-label="הצגת הסיסמה">${ic('eye')}</button></span></label>`;
const lockScreen = () => `<div class="card lockcard"><span class="tile lg orange">${ic('lock')}</span><h2>האזור הזה מוגן בסיסמה</h2>
  <p class="muted">רק מי שיודע את סיסמת ההורה יכול לראות ולשנות את החסימות.</p>
  <form id="lockForm">${passField('lockPass', 'סיסמה')}<p class="small" id="lockErr" style="color:var(--red);min-height:1.5em"></p><button class="btn btn-primary btn-lg" style="width:100%;justify-content:center">כניסה</button></form>
  <button class="btn btn-quiet" style="margin-top:10px" data-act="forgot">שכחתי סיסמה</button></div>`;
document.addEventListener('submit', async e => {
  if (e.target.id !== 'lockForm') return;
  e.preventDefault(); const err = await tryPass($('#lockPass').value);
  if (err) { $('#lockErr').textContent = err; $('#lockPass').value = ''; } else render();
});
function needLock(what) {
  return new Promise(res => {
    if (!locked()) return res(true);
    openModal(`${cardHead('lock', 'צריך סיסמת הורה', 'orange')}<p>${esc(what)}</p><form id="nForm">${passField('nPass', 'סיסמה')}<p class="small" id="nErr" style="color:var(--red);min-height:1.5em"></p><div class="modal-actions"><button class="btn btn-primary">אישור</button><button type="button" class="btn btn-quiet" data-act="forgot">שכחתי סיסמה</button></div></form>`, () => res(false));
    $('#nForm').onsubmit = async e => { e.preventDefault(); const err = await tryPass($('#nPass').value); if (err) { $('#nErr').textContent = err; $('#nPass').value = ''; } else { closeModal(true); res(true); } };
  });
}
function openForgot() {
  if (!S.lock) return;
  openModal(`${cardHead('lock', 'שכחתי סיסמה', 'orange')}<p>כשהגדרתם את הסיסמה קיבלתם <b>קוד שחזור</b> של 8 ספרות. הקלידו אותו כאן, ותוכלו לבחור סיסמה חדשה.</p>
    <form id="fForm"><label class="field">קוד שחזור<input type="text" inputmode="numeric" id="fCode" class="ltr" autocomplete="off" maxlength="12"></label><p class="small" id="fErr" style="color:var(--red);min-height:1.5em"></p>
    <div class="modal-actions"><button class="btn btn-primary btn-lg">המשך לבחירת סיסמה חדשה</button></div></form>
    <p class="small muted" style="margin-top:14px">אין לכם את הקוד? <a href="#" data-act="contact" data-topic="bug"><b>פנו למנהל המערכת</b></a>.</p>`);
  $('#fForm').onsubmit = async e => {
    e.preventDefault(); const err = await tryPass($('#fCode').value.replace(/\s|-/g, ''));
    if (err) { $('#fErr').textContent = err.replace('הסיסמה שגויה', 'הקוד שגוי'); return; }
    closeModal(true); render(); editLock();
  };
}
async function editLock() {
  if (S.lock && !(await needLock('כדי להחליף את הסיסמה צריך להקליד את הסיסמה הנוכחית.'))) return;
  openModal(`${cardHead('lock', S.lock ? 'החלפת סיסמת הורה' : 'הגדרת סיסמת הורה', 'orange')}
    <p>אחרי שתגדירו סיסמה, רק מי שיודע אותה יוכל לשנות את החסימות או לפתוח אתר חסום.</p>
    <form id="sForm">${passField('sA', 'סיסמה חדשה (4 תווים לפחות)')}${passField('sB', 'שוב אותה סיסמה')}<p class="small" id="sErr" style="color:var(--red);min-height:1.5em"></p>
    <div class="modal-actions"><button class="btn btn-primary btn-lg">שמירת הסיסמה</button></div></form>`);
  $('#sForm').onsubmit = async e => {
    e.preventDefault(); const a = $('#sA').value.trim(), b = $('#sB').value.trim();
    if (a.length < 4) return void ($('#sErr').textContent = 'הסיסמה קצרה מדי.');
    if (a !== b) return void ($('#sErr').textContent = 'שתי הסיסמאות אינן זהות.');
    const rnd = n => [...crypto.getRandomValues(new Uint32Array(n))], salt = rnd(4).map(x => x.toString(36)).join(''), code = rnd(8).map(x => x % 10).join('');
    const old = S.lock?.hash || S.lockPrev;
    S.lock = { salt, hash: await lockHash(a, salt), rec: await lockHash(code, salt) }; S.lockPrev = old || ''; unlockedUntil = Date.now() + OPEN_MIN * 60000; save(); render();
    openModal(`${cardHead('checkCircle', 'הסיסמה נשמרה', 'green')}<p><b>חשוב:</b> רשמו את קוד השחזור במקום שהילדים לא רואים. אם תשכחו את הסיסמה, הוא יפתח במקומה. הוא לא יוצג שוב.</p>
      <div class="reccode">${code}</div><div class="modal-actions"><button class="btn btn-primary" data-act="guideClose">רשמתי</button></div>`);
  };
}

/* ---------------- strict mode ---------------- */
function strictOn() {
  const st = S.strict;
  if (!st.enabled) return false;
  if (st.method === 'date' && st.until && dayKey() >= st.until) { st.enabled = false; save(); toast('מצב קפדני הסתיים – תאריך התפוגה הגיע'); return false; }
  return true;
}
function guard(what) {
  return new Promise(res => {
    if (!strictOn()) return res(true);
    const st = S.strict;
    const head = `<div class="card-head"><span class="tile orange lg">${ic('lock')}</span><div><h2>מצב קפדני פעיל</h2><p class="small muted" style="margin:0">הפעולה "${esc(what)}" מוגנת</p></div></div>`;
    if (st.method === 'date') {
      openModal(`${head}<p>הפעולה נעולה עד <b>${fmtDate(st.until)}</b>. זו בדיוק המטרה – להגן עליכם מעצמכם.</p>
        <div class="modal-actions"><button class="btn btn-primary" id="gOk">הבנתי</button></div>`, () => res(false));
      $('#gOk').onclick = () => closeModal();
      return;
    }
    if (st.method === 'pin') {
      openModal(`${head}<label class="field">קוד PIN<input type="password" inputmode="numeric" id="gPin" class="ltr" autocomplete="new-password" name="magen-pin-check"></label>
        <div class="modal-actions"><button class="btn btn-primary" id="gOk">אישור</button><button class="btn btn-quiet" id="gNo">ביטול</button></div>`, () => res(false));
      const ok = () => {
        if (hash($('#gPin').value) === st.pin) { closeModal(true); res(true); }
        else { toast('קוד שגוי'); $('#gPin').value = ''; $('#gPin').focus(); }
      };
      $('#gOk').onclick = ok; $('#gPin').onkeydown = e => e.key === 'Enter' && ok();
      $('#gNo').onclick = () => closeModal();
      return;
    }
    const txt = randomText(st.textLen || 40);
    openModal(`${head}<p class="small muted">הקלידו בדיוק את הטקסט הבא (העתקה והדבקה חסומות):</p>
      <div class="challenge-text">${esc(txt)}</div>
      <input type="text" id="gTxt" class="ltr" autocomplete="off" spellcheck="false">
      <div class="modal-actions"><button class="btn btn-primary" id="gOk">אישור</button><button class="btn btn-quiet" id="gNo">ביטול</button></div>`, () => res(false));
    $('#gTxt').addEventListener('paste', e => { e.preventDefault(); toast('הדבקה אינה מותרת'); });
    const ok = () => {
      if ($('#gTxt').value === txt) { closeModal(true); res(true); }
      else toast('הטקסט אינו תואם – נסו שוב');
    };
    $('#gOk').onclick = ok; $('#gTxt').onkeydown = e => e.key === 'Enter' && ok();
    $('#gNo').onclick = () => closeModal();
  });
}

/* ---------------- sound engine ---------------- */
const Sound = {
  ctx: null, nodes: [], master: null, current: 'none',
  ensure() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  noise(kind) {
    const c = this.ctx, len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'white') d[i] = w * 0.4;
      else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else {
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      }
    }
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true; this.nodes.push(src);
    return src;
  },
  filter(type, freq, q = 0.7) { const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; this.nodes.push(f); return f; },
  lfo(rate, depth, target) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(target); o.start(); this.nodes.push(o, g);
  },
  play(type) {
    this.stop();
    this.current = type;
    if (type === 'none') return;
    const c = this.ensure();
    const m = this.master = c.createGain(); m.gain.value = S.settings.volume; m.connect(c.destination); this.nodes.push(m);
    if (type === 'white' || type === 'brown') {
      const n = this.noise(type); n.connect(m); n.start();
    } else if (type === 'rain') {
      const n = this.noise('pink'), hp = this.filter('highpass', 400), lp = this.filter('lowpass', 7000);
      n.connect(hp); hp.connect(lp); lp.connect(m); n.start();
      const n2 = this.noise('white'), bp = this.filter('bandpass', 2500, 0.6), g = c.createGain(); g.gain.value = 0.15; this.nodes.push(g);
      n2.connect(bp); bp.connect(g); g.connect(m); n2.start();
    } else if (type === 'waves') {
      const n = this.noise('brown'), lp = this.filter('lowpass', 900), g = c.createGain(); g.gain.value = 0.55; this.nodes.push(g);
      n.connect(lp); lp.connect(g); g.connect(m); n.start(); this.lfo(0.09, 0.45, g.gain);
    } else if (type === 'wind') {
      const n = this.noise('pink'), bp = this.filter('bandpass', 500, 0.9), g = c.createGain(); g.gain.value = 1.4; this.nodes.push(g);
      n.connect(bp); bp.connect(g); g.connect(m); n.start(); this.lfo(0.07, 300, bp.frequency); this.lfo(0.13, 0.5, g.gain);
    }
  },
  setVol(v) { if (this.master && this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); },
  stop() {
    this.nodes.forEach(n => { try { n.stop && n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
    this.nodes = []; this.master = null; this.current = 'none';
  },
  chime() {
    const c = this.ensure();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.18;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.9); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1);
    });
  }
};

/* ---------------- notifications ---------------- */
function notify(title, body) {
  if (!S.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang: 'he', dir: 'rtl' };
  if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r => r.showNotification(title, opts));
  else try { new Notification(title, opts); } catch (e) {}
}
async function askNotify() {
  if (!('Notification' in window)) return toast('הדפדפן אינו תומך בהתראות');
  const p = await Notification.requestPermission();
  toast(p === 'granted' ? 'התראות הופעלו' : 'ההתראות לא אושרו');
  render();
}

/* ---------------- focus timer ---------------- */
const PHASE_NAME = { work: 'פוקוס', short: 'הפסקה קצרה', long: 'הפסקה ארוכה' };
const phaseLen = p => S.settings[p] * 60;
function remainingSec() {
  const f = S.focus;
  return f.running && !f.paused ? Math.max(0, Math.ceil((f.endsAt - Date.now()) / 1000)) : f.remaining;
}
const focusBlocking = () => S.focus.running && !S.focus.paused && S.focus.phase === 'work';
function recordSession(minutes) {
  if (minutes < 1) return;
  S.sessions.push({ id: uid(), start: S.focus.startedAt || Date.now() - minutes * 60000, end: Date.now(), min: Math.round(minutes) });
  if (S.sessions.length > 2000) S.sessions = S.sessions.slice(-2000);
}
function startTimer() {
  const f = S.focus;
  if (f.running && !f.paused) return;
  f.endsAt = Date.now() + f.remaining * 1000;
  if (!f.running && f.phase === 'work') f.startedAt = Date.now();
  f.running = true; f.paused = false;
  if (f.phase === 'work' && S.settings.sound !== 'none') Sound.play(S.settings.sound);
  save(); updateTimerUI(true);
}
async function pauseTimer() {
  if (S.focus.phase === 'work' && !(await guard('השהיית סשן פוקוס'))) return;
  const f = S.focus; f.remaining = remainingSec(); f.paused = true; Sound.stop(); save(); updateTimerUI(true);
}
async function stopTimer() {
  const f = S.focus;
  if (f.phase === 'work' && f.running && !(await guard('עצירת סשן פוקוס'))) return;
  if (f.phase === 'work' && f.running) recordSession((phaseLen('work') - remainingSec()) / 60);
  Object.assign(f, { running: false, paused: false, phase: 'work', remaining: phaseLen('work'), cycle: 0 });
  Sound.stop(); save(); updateTimerUI(true);
}
async function skipPhase() {
  const f = S.focus;
  if (f.phase === 'work' && !(await guard('דילוג על סשן פוקוס'))) return;
  if (f.phase === 'work' && f.running) recordSession((phaseLen('work') - remainingSec()) / 60);
  nextPhase(true);
}
function nextPhase(skipped) {
  const f = S.focus;
  if (f.phase === 'work') {
    f.cycle++;
    f.phase = f.cycle % S.settings.cycles === 0 ? 'long' : 'short';
  } else f.phase = 'work';
  f.remaining = phaseLen(f.phase);
  if (S.settings.autoBreak && f.running) {
    f.paused = false; f.endsAt = Date.now() + f.remaining * 1000;
    if (f.phase === 'work') { f.startedAt = Date.now(); if (S.settings.sound !== 'none') Sound.play(S.settings.sound); }
    else Sound.stop();
  } else { f.running = false; f.paused = false; Sound.stop(); }
  if (!skipped) {
    Sound.chime();
    notify(f.phase === 'work' ? 'ההפסקה נגמרה' : 'כל הכבוד! סשן פוקוס הושלם',
      f.phase === 'work' ? 'חוזרים להתמקד' : PHASE_NAME[f.phase] + ' – ' + S.settings[f.phase] + ' דקות');
  }
  save(); updateTimerUI(true);
  if (current === 'home') render();
}
function phaseComplete() {
  if (S.focus.phase === 'work') recordSession(S.settings.work);
  nextPhase(false);
}

/* ---------------- rules logic ---------------- */
function focusMinutesOn(k) { return S.sessions.filter(s => dayKey(new Date(s.end)) === k).reduce((a, s) => a + s.min, 0); }
function ruleTargets(r) { return [...new Set([...(r.targets || []), ...(r.useBlocklist ? S.lists.block : [])])]; }
function dayOk(r) { return !r.days || r.days.includes(new Date().getDay()); }
function goalProgress(r) {
  const W = web(), today = W.domains?.[dayKey()] || {};
  let p = r.countFocus ? focusMinutesOn(dayKey()) : 0;
  for (const h in today) if ((r.productive || []).some(t => hostMatch(h, t))) p += today[h];
  return Math.round(p);
}
function ruleStatus(r) {
  if (!r.enabled) return { blocking: false, text: 'כבויה' };
  if (r.type === 'schedule') {
    const on = dayOk(r) && inWindow(r.from, r.to);
    return { blocking: on, text: on ? `חוסמת עכשיו · עד ${r.to}` : `פעילה ${r.from}–${r.to}` };
  }
  if (r.type === 'limit') {
    const used = Math.round(web().rules?.[r.id]?.[dayKey()] || 0);
    const inWin = r.allDay || inWindow(r.from, r.to);
    const blocking = dayOk(r) && inWin && used >= r.limit;
    return { blocking, text: blocking ? `המכסה נוצלה · ${used}/${r.limit} דק׳` : `נוצלו ${used} מתוך ${r.limit} דק׳`, pct: Math.min(100, used / r.limit * 100) };
  }
  if (r.type === 'goal') {
    const p = goalProgress(r), blocking = dayOk(r) && p < r.goal;
    return { blocking, text: blocking ? `חסום עד השלמת היעד · ${p}/${r.goal} דק׳` : `היעד הושג · ${p}/${r.goal} דק׳`, pct: Math.min(100, p / r.goal * 100) };
  }
  if (r.type === 'location') {
    const st = S.locState[r.id], fresh = st && Date.now() - st.at < 30 * 60000;
    const blocking = dayOk(r) && fresh && st.inside;
    return { blocking, text: !fresh ? 'ממתין לבדיקת מיקום' : st.inside ? `אתם ב${r.place || 'מקום'} · חוסמת` : `מחוץ לאזור · ${Math.round(st.dist)} מ׳` };
  }
  return { blocking: false, text: '' };
}
function profileOn(p, d = new Date()) { // פועל לפי ימים ושעות. טווח שעובר את חצות שייך ליום שבו התחיל
  if (!p.enabled) return false;
  if (p.manual) return true;
  const day = d.getDay(), n = d.getHours() * 60 + d.getMinutes();
  return (p.times || []).some(t => {
    if (t.allDay) return t.days.includes(day);
    const a = minsOf(t.from), b = minsOf(t.to);
    return a < b ? t.days.includes(day) && n >= a && n < b : (t.days.includes(day) && n >= a) || (t.days.includes((day + 6) % 7) && n < b);
  });
}
function currentBlocks() {
  const out = [];
  if (focusBlocking()) out.push({ icon: 'hourglass', title: 'סשן פוקוס פעיל', targets: S.lists.block });
  S.rules.forEach(r => { const s = ruleStatus(r); if (s.blocking) out.push({ icon: RULE_TYPES[r.type].icon, title: r.name, targets: ruleTargets(r) }); });
  if (S.personal.on) out.push({ icon: 'user', title: 'האזור האישי - פתוחים רק האתרים שנבחרו', targets: [] });
  S.profiles.filter(p => profileOn(p)).forEach(p => out.push({ icon: 'calendar', title: `פרופיל "${p.name}"` + (p.mode === 'white' ? ' - הכול חסום, חוץ מהאתרים שאישרתם' : ''), targets: p.mode === 'white' ? [] : profileSites(p) }));
  return out;
}

/* ---------------- location ---------------- */
function distM(a, b, c, d) {
  const R = 6371000, toR = x => x * Math.PI / 180, dLat = toR(c - a), dLon = toR(d - b);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a)) * Math.cos(toR(c)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function checkLocation() {
  const rs = S.rules.filter(r => r.type === 'location' && r.enabled && r.lat != null);
  if (!rs.length || !navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(p => {
    rs.forEach(r => {
      const dist = distM(p.coords.latitude, p.coords.longitude, r.lat, r.lng);
      S.locState[r.id] = { inside: dist <= r.radius, dist, at: Date.now() };
    });
    save(); if (current === 'rules' || current === 'home') render();
  }, () => {}, { enableHighAccuracy: true, maximumAge: 60000, timeout: 20000 });
}

/* ---------------- browser-extension bridge ---------------- */
let extConnected = false, extFilter = false, extVer = '';
function syncExt() {
  const payload = {
    rules: S.rules, profiles: extProfiles(), personal: S.personal, lists: S.lists,
    settings: { blockAdult: true, blockStores: S.settings.blockStores, imgFilter: S.settings.imgFilter, imgFilterAll: S.settings.imgFilterAll, imgVideo: S.settings.imgVideo, imgVideoBlock: S.settings.imgVideoBlock, imgPdf: S.settings.imgPdf, txtFilter: S.settings.txtFilter, txtSearch: S.settings.txtSearch },
    focus: { active: focusBlocking(), until: S.focus.endsAt },
    focusToday: focusMinutesOn(dayKey()), focusDay: dayKey(),
    locState: S.locState, strict: strictOn(), at: Date.now(), lock: S.lock, lockPrev: S.lockPrev
  };
  window.postMessage({ source: 'magen-app', type: 'state', state: payload }, location.origin === 'null' ? '*' : location.origin);
}
function updatePill() {
  const p = $('#extPill');
  p.querySelector('i').className = extConnected ? 'on' : '';
  p.querySelector('span').textContent = extConnected ? 'תוסף הדפדפן מחובר' : 'תוסף הדפדפן לא מחובר';
}
window.addEventListener('message', e => {
  if (e.source !== window || !e.data || e.data.source !== 'magen-ext') return;
  const first = !extConnected; extConnected = true; extVer = e.data.ver || extVer; extFilter = e.data.filter >= 5; // גרסה 5: כולל גם סיסמת הורה
  const L = e.data.lock, back = e.data.restore;
  if (L && back && S.lock?.hash !== L.hash && S.lockPrev !== L.hash) { // נתוני האתר נמחקו או הוחלפו: ההגדרות המוגנות חוזרות מהתוסף
    Object.assign(S, { lock: L, lockPrev: '', rules: back.rules || [], profiles: (back.profiles || []).filter(p => p.id !== 'personal').map(({ own, ...p }) => ({ ...p, sites: own || p.sites })), personal: { ...defaults().personal, ...back.personal }, lists: deepMerge(defaults().lists, back.lists || {}) });
    Object.assign(S.settings, back.settings); unlockedUntil = 0; save(); go(current);
  } else if (S.lockPrev && (L?.hash || '') === (S.lock?.hash || '')) { S.lockPrev = ''; localStorage.setItem(KEY, JSON.stringify(S)); }
  updatePill();
  if (e.data.web) localStorage.setItem(WEBKEY, JSON.stringify(e.data.web));
  if (first) syncExt();
  if ((['home', 'stats', 'rules', 'settings'].includes(current) || (first && current === 'lists')) && $('#modal').hidden && !$('#lockForm')) render();
});

/* ---------------- alarm ---------------- */
const AlarmSnd = {
  iv: null, vol: 0.15,
  start() {
    const c = Sound.ensure(); this.vol = 0.15;
    const beep = () => {
      [0, 0.25, 0.5].forEach(off => {
        const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + off;
        o.type = 'square'; o.frequency.value = off === 0.5 ? 1046 : 880;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(this.vol, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.18);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.2);
      });
      this.vol = Math.min(0.6, this.vol + 0.02);
    };
    beep(); this.iv = setInterval(beep, 1200);
  },
  stop() { clearInterval(this.iv); this.iv = null; }
};
let alarmCh = null;
function newProblem(level) {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  if (level == 1) { const a = r(12, 60), b = r(12, 60); return { q: `${a} + ${b}`, a: a + b }; }
  if (level == 2) { const a = r(3, 12), b = r(4, 12), c = r(10, 60); return { q: `${a} × ${b} + ${c}`, a: a * b + c }; }
  const a = r(12, 25), b = r(6, 15), c = r(20, 99); return { q: `${a} × ${b} − ${c}`, a: a * b - c };
}
function fireAlarm(test) {
  if (alarmCh) return;
  alarmCh = { left: S.alarm.problems, test };
  $('#alarmOverlay').hidden = false;
  AlarmSnd.start();
  if (!test) notify('שעון מעורר', 'הגיע הזמן לקום! פתרו את האתגר כדי לכבות.');
  renderAlarmChallenge();
}
function renderAlarmChallenge() {
  const al = S.alarm, box = $('#alarmChallenge');
  if (al.challenge === 'text') {
    alarmCh.txt = randomText(30);
    box.innerHTML = `<div class="challenge-text">${esc(alarmCh.txt)}</div>
      <input type="text" id="acIn" class="ltr" autocomplete="off" spellcheck="false"><div class="sp-sm"></div>
      <button class="btn btn-accent btn-lg" id="acOk">כיבוי השעון</button>`;
    $('#acIn').addEventListener('paste', e => e.preventDefault());
  } else {
    alarmCh.p = newProblem(al.level);
    box.innerHTML = `<p class="small">שאלה ${al.problems - alarmCh.left + 1} מתוך ${al.problems}</p><div class="math-q">${alarmCh.p.q} = ?</div>
      <input type="number" id="acIn" inputmode="numeric" autocomplete="off"><div class="sp-sm"></div>
      <button class="btn btn-accent btn-lg" id="acOk">בדיקה</button>`;
  }
  const ok = () => {
    const v = $('#acIn').value.trim();
    const right = al.challenge === 'text' ? v === alarmCh.txt : Number(v) === alarmCh.p.a;
    if (!right) { toast('לא נכון – נסו שוב'); if (al.challenge !== 'text') renderAlarmChallenge(); else $('#acIn').value = ''; return; }
    if (al.challenge !== 'text' && --alarmCh.left > 0) return renderAlarmChallenge();
    AlarmSnd.stop(); alarmCh = null; $('#alarmOverlay').hidden = true; toast('בוקר טוב! השעון כובה');
  };
  $('#acOk').onclick = ok; $('#acIn').onkeydown = e => e.key === 'Enter' && ok();
  setTimeout(() => $('#acIn') && $('#acIn').focus(), 60);
}
function checkAlarm() {
  const al = S.alarm, now = new Date();
  if (!al.enabled || !al.days.includes(now.getDay())) return;
  const hm = pad(now.getHours()) + ':' + pad(now.getMinutes()), k = dayKey() + ' ' + hm;
  if (hm === al.time && al.lastFired !== k) { al.lastFired = k; save(); fireAlarm(false); }
}
function nextAlarmText() {
  const al = S.alarm; if (!al.enabled || !al.days.length) return 'השעון כבוי';
  const now = new Date();
  for (let i = 0; i < 8; i++) {
    const d = new Date(now); d.setDate(now.getDate() + i);
    const [h, m] = al.time.split(':').map(Number); d.setHours(h, m, 0, 0);
    if (d > now && al.days.includes(d.getDay())) {
      return `הצלצול הבא: יום ${DAY_FULL[d.getDay()]}, ${al.time} · בעוד ${fmtMin(Math.round((d - now) / 60000))}`;
    }
  }
  return '';
}

/* ---------------- install (PWA) ---------------- */
let deferredPrompt = null;
$('#installBtn').innerHTML = ic('download') + 'התקנה כאפליקציה';
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; $('#installBtn').hidden = false; if (current === 'home' || current === 'settings') render(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; $('#installBtn').hidden = true; toast('האפליקציה הותקנה'); render(); });
async function doInstall() {
  if (!deferredPrompt) return openModal(`${cardHead('device', 'התקנה כאפליקציה')}${installHelp()}`);
  deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('#installBtn').hidden = true; render();
}
$('#installBtn').onclick = doInstall;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function installHelp() {
  return `<ol class="steps">
    <li><span><b>מחשב (Chrome / Edge):</b> סמל ההתקנה בשורת הכתובת, או תפריט ⋮ ← "התקנת מגן זמן".</span></li>
    <li><span><b>טאבלט אנדרואיד:</b> תפריט ⋮ ← "הוספה למסך הבית" / "התקנת אפליקציה".</span></li>
    <li><span><b>אייפד (Safari):</b> כפתור השיתוף ← "הוספה למסך הבית".</span></li></ol>`;
}

/* ---------------- views ---------------- */
let current = 'home';
const views = {};
const statCard = (icon, tone, num, lbl) => `<div class="card stat"><span class="tile ${tone}">${ic(icon)}</span><div><div class="num">${num}</div><div class="lbl">${lbl}</div></div></div>`;

views.home = () => {
  const k = dayKey(), today = focusMinutesOn(k), sesToday = S.sessions.filter(s => dayKey(new Date(s.end)) === k).length;
  const blocks = currentBlocks(), activeRules = S.rules.filter(r => r.enabled).length;
  let streak = 0; for (let i = 0; i < 365; i++) { const d = new Date(); d.setDate(d.getDate() - i); if (focusMinutesOn(dayKey(d)) > 0) streak++; else if (i > 0) break; }
  const hour = new Date().getHours(), hi = hour < 5 ? 'לילה טוב' : hour < 12 ? 'בוקר טוב' : hour < 17 ? 'צהריים טובים' : hour < 21 ? 'ערב טוב' : 'לילה טוב';
  return `
  <div class="hero">
    <img src="icons/icon.svg" alt="מגן זמן">
    <div style="flex:1;min-width:240px">
      <h1>${hi}, מוכנים להתמקד?</h1>
      <p class="quote">${QUOTES[new Date().getDate() % QUOTES.length]}</p>
      <div class="row">
        <button class="btn btn-accent btn-lg" data-act="quickFocus">${S.focus.running ? ic('hourglass') + 'לסשן הפעיל' : ic('play') + 'התחלת פוקוס · ' + S.settings.work + ' דק׳'}</button>
        <button class="btn btn-glass btn-lg" data-act="go" data-v="rules">${ic('plus')}חסימה חדשה</button>
      </div>
    </div>
  </div>
  ${strictOn() ? `<div class="lock-banner">${ic('lock')}מצב קפדני פעיל${S.strict.method === 'date' ? ' עד ' + fmtDate(S.strict.until) : ''}</div>` : ''}
  <div class="sp"></div>
  <div class="grid g4">
    ${statCard('hourglass', 'orange', fmtMin(today), 'זמן פוקוס היום')}
    ${statCard('checkCircle', 'green', sesToday, 'סשנים שהושלמו היום')}
    ${statCard('shield', '', activeRules, 'חסימות פעילות')}
    ${statCard('flame', 'red', streak, 'ימים ברצף')}
  </div>
  <div class="sp"></div>
  <div class="grid g2">
    <div class="card">
      ${cardHead('ban', 'חסום כעת', 'red', blocks.length ? `<span class="badge block">${blocks.length} פעילות</span>` : '')}
      ${blocks.length ? blocks.map(b => `<div class="rule"><span class="tile">${ic(b.icon)}</span><div class="rbody"><h3>${esc(b.title)}</h3><div class="sp-sm"></div>${b.targets.length ? chips(b.targets, 8) : ''}</div></div>`).join('')
        : empty('shieldCheck', 'אין חסימה פעילה ברגע זה')}
    </div>
    <div class="grid" style="align-content:start">
      <div class="card">
        ${cardHead('puzzle', 'חסימה בפועל בדפדפן', '', extConnected ? '<span class="badge on">מחובר</span>' : '<span class="badge off">לא מחובר</span>')}
        <p class="small muted">${extConnected ? 'החסימות ומדידת זמן המסך פועלות בדפדפן.' : 'כדי שאתרים ייחסמו באמת ושזמן הגלישה יימדד, התקינו את תוסף מגן זמן בכל דפדפן במחשב.'}</p>
        ${extConnected ? '' : `<button class="btn btn-accent btn-sm" data-act="guideOpen">הדרכה פשוטה, צעד אחר צעד ${ic('arrowLeft')}</button>`}
      </div>
      ${!isStandalone() ? `<div class="card">${cardHead('device', 'התקנה למחשב ולטאבלט', 'orange')}
        <p class="small muted">אייקון משלה, חלון נפרד ועבודה גם ללא אינטרנט.</p>
        <button class="btn btn-primary btn-sm" data-act="install">${ic('download')}התקנה</button></div>` : ''}
    </div>
  </div>`;
};

views.timer = () => {
  const st = S.settings;
  return `
  ${pageHead('פומודורו', 'טיימר פוקוס', 'עבודה ממוקדת, הפסקה קצרה, וחוזר חלילה. בזמן הפוקוס כל האתרים ברשימת החסימה חסומים.',
    `<button class="btn" data-act="focusMode">${ic('expand')}מסך מלא</button>`)}
  <div class="timer-wrap">
    <div class="card ring-box">
      <div class="phase-tabs" id="tTabs"></div>
      <div class="ring">
        <svg viewBox="0 0 200 200"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7a440"/><stop offset="1" stop-color="#e2741a"/></linearGradient></defs>
          <circle class="track" cx="100" cy="100" r="90" fill="none" stroke-width="8"/>
          <circle id="ringProg" class="prog" cx="100" cy="100" r="90" fill="none" stroke="url(#ringGrad)" stroke-width="8" stroke-linecap="round" stroke-dasharray="565.49"/></svg>
        <div class="center"><div class="time" id="tTime"></div><div class="phase" id="tPhase"></div><div class="dots" id="tDots"></div></div>
      </div>
      <div class="row" id="tControls" style="justify-content:center"></div>
      <div class="blocked-strip">${ic('ban')}<span>ייחסמו בזמן פוקוס: ${S.lists.block.length} אתרים</span><span class="spacer"></span><a href="#" data-act="go" data-v="lists">עריכה</a></div>
    </div>
    <div class="grid">
      <div class="card">
        ${cardHead('headphones', 'צלילי פוקוס', 'orange', `<button class="btn btn-sm btn-quiet" id="prevBtn" data-act="previewSound"></button>`)}
        <div class="sound-grid">${SOUNDS.map(s => `<button data-act="sound" data-id="${s.id}" class="${st.sound === s.id ? 'active' : ''}">${ic(s.i)}<span>${s.n}</span></button>`).join('')}</div>
        <div class="sp-sm"></div>
        <label class="field" style="margin:0">עוצמה<input type="range" min="0" max="1" step="0.05" value="${st.volume}" data-chg="volume"></label>
      </div>
      <div class="card">
        ${cardHead('sliders', 'הגדרות טיימר')}
        <p class="small" style="margin:0 0 8px"><b>כמה זמן לחסום?</b></p>
        <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:14px">
          ${[15, 25, 30, 45, 60, 90, 120, 180].map(m => `<button class="btn btn-sm ${st.work === m ? 'btn-accent' : ''}" data-act="workPreset" data-m="${m}">${m < 60 ? m + ' דק׳' : m / 60 + ' ש׳'}</button>`).join('')}
        </div>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:0 12px">
          <label class="field">פוקוס (דקות)<input type="number" min="1" max="180" value="${st.work}" data-chg="tset" data-k="work"></label>
          <label class="field">הפסקה קצרה<input type="number" min="1" max="60" value="${st.short}" data-chg="tset" data-k="short"></label>
          <label class="field">הפסקה ארוכה<input type="number" min="1" max="90" value="${st.long}" data-chg="tset" data-k="long"></label>
          <label class="field">סבבים עד הפסקה ארוכה<input type="number" min="1" max="12" value="${st.cycles}" data-chg="tset" data-k="cycles"></label>
        </div>
        <div class="toggle-row"><label class="switch"><input type="checkbox" data-chg="autoBreak" ${st.autoBreak ? 'checked' : ''}><span></span></label><span class="small">מעבר אוטומטי בין פוקוס להפסקה</span></div>
      </div>
    </div>
  </div>`;
};
let ctrlSig = '';
function updateTimerUI(force) {
  const f = S.focus, rem = remainingSec();
  const clock = pad(Math.floor(rem / 60)) + ':' + pad(rem % 60);
  document.title = f.running ? `${clock} · ${PHASE_NAME[f.phase]} – מגן זמן` : 'מגן זמן';
  if (current !== 'timer') return;
  const tt = $('#tTime'); if (!tt) return;
  tt.textContent = clock;
  $('#tPhase').textContent = f.paused ? 'מושהה' : f.running ? (f.phase === 'work' ? 'מתמקדים…' : 'נושמים רגע') : 'מוכן להתחלה';
  $('#ringProg').style.strokeDashoffset = (565.49 * (1 - rem / phaseLen(f.phase))).toFixed(1);
  $('#tDots').innerHTML = Array.from({ length: S.settings.cycles }, (_, i) => `<i class="${i < f.cycle % S.settings.cycles ? 'done' : ''}"></i>`).join('');
  const pb = $('#prevBtn'), pl = Sound.current !== 'none' ? ic('stop') + 'עצירה' : ic('play') + 'השמעה';
  if (pb && pb.dataset.l !== Sound.current) { pb.dataset.l = Sound.current; pb.innerHTML = pl; }
  const sig = `${f.running}${f.paused}${f.phase}`;
  if (force || sig !== ctrlSig) {
    ctrlSig = sig;
    $('#tTabs').innerHTML = ['work', 'short', 'long'].map(p => `<span class="${f.phase === p ? 'on' : ''}">${PHASE_NAME[p]}</span>`).join('');
    $('#tControls').innerHTML = !f.running
      ? `<button class="btn btn-accent btn-lg" data-act="tStart">${ic('play')}התחלה</button>${f.phase !== 'work' ? `<button class="btn btn-lg" data-act="tSkip">${ic('skip')}דילוג</button>` : ''}`
      : f.paused
        ? `<button class="btn btn-accent btn-lg" data-act="tStart">${ic('play')}המשך</button><button class="btn btn-lg" data-act="tStop">${ic('stop')}עצירה</button>`
        : `<button class="btn btn-primary btn-lg" data-act="tPause">${ic('pause')}השהיה</button><button class="btn btn-lg" data-act="tSkip">${ic('skip')}דילוג</button><button class="btn btn-lg btn-danger btn-icon" style="width:50px;height:50px" data-act="tStop" title="עצירה">${ic('stop')}</button>`;
  }
}

views.rules = () => `
  ${pageHead('הגנה', 'חסימות', 'ארבעה סוגי חסימה לאתרים ולאפליקציות ווב. בחרו סוג כדי ליצור חסימה חדשה.')}
  <div class="grid g4">${Object.entries(RULE_TYPES).map(([k, t], i) =>
    `<div class="card type-card" data-act="newRule" data-type="${k}"><span class="tile lg ${i % 2 ? 'orange' : ''}">${ic(t.icon)}</span><h3>${t.name}</h3><p>${t.desc}</p><span class="more">${ic('plus')}יצירה</span></div>`).join('')}
  </div>
  <div class="section-title"><h2>החסימות שלי</h2><span class="faint small">${S.rules.length} חסימות</span></div>
  <div class="card">
    ${S.rules.length ? S.rules.map(r => {
      const s = ruleStatus(r);
      return `<div class="rule"><span class="tile">${ic(RULE_TYPES[r.type].icon)}</span><div class="rbody">
        <div class="row"><h3 style="margin:0">${esc(r.name)}</h3><span class="badge ${!r.enabled ? 'off' : s.blocking ? 'block' : 'on'}">${esc(s.text)}</span></div>
        <div class="meta">${RULE_TYPES[r.type].name}${r.days && r.days.length < 7 ? ' · ' + r.days.map(d => DAY_NAMES[d]).join(' ') : ' · כל יום'}</div>
        ${s.pct != null ? `<div class="meter" style="margin-bottom:10px;max-width:360px"><i style="width:${s.pct}%"></i></div>` : ''}
        ${chips(ruleTargets(r), 8)}</div>
        <div class="row" style="flex-shrink:0;gap:6px">
          <label class="switch" title="הפעלה/כיבוי"><input type="checkbox" data-chg="ruleToggle" data-id="${r.id}" ${r.enabled ? 'checked' : ''}><span></span></label>
          <button class="btn btn-quiet btn-icon" data-act="editRule" data-id="${r.id}" title="עריכה">${ic('edit')}</button>
          <button class="btn btn-quiet btn-icon btn-danger" data-act="delRule" data-id="${r.id}" title="מחיקה">${ic('trash')}</button>
        </div></div>`;
    }).join('') : empty('shield', 'עדיין לא הוגדרו חסימות. בחרו סוג חסימה למעלה כדי להתחיל.')}
  </div>`;

function openRuleEditor(type, id) {
  const r = id ? S.rules.find(x => x.id === id) : {
    type, enabled: true, name: RULE_TYPES[type].name, targets: [], useBlocklist: true, days: [0, 1, 2, 3, 4, 5, 6],
    from: '10:00', to: '18:00', limit: 30, allDay: true, goal: 120, productive: [], countFocus: true, place: '', radius: 200
  };
  type = r.type;
  const t = RULE_TYPES[type];
  const two = 'style="grid-template-columns:1fr 1fr;gap:0 12px"';
  let extra = '';
  if (type === 'schedule') extra = `<div class="grid" ${two}><label class="field">משעה<input type="time" id="rFrom" value="${r.from}"></label><label class="field">עד שעה<input type="time" id="rTo" value="${r.to}"></label></div>`;
  if (type === 'limit') extra = `<label class="field">מגבלה יומית (דקות)<input type="number" id="rLimit" min="1" value="${r.limit}"></label>
    <div class="toggle-row" style="margin-bottom:12px"><label class="switch"><input type="checkbox" id="rAllDay" ${r.allDay ? 'checked' : ''}><span></span></label><span class="small">לאורך כל היום</span></div>
    <div class="grid" ${two} id="rWin" ${r.allDay ? 'hidden' : ''}><label class="field">בטווח משעה<input type="time" id="rFrom" value="${r.from}"></label><label class="field">עד שעה<input type="time" id="rTo" value="${r.to}"></label></div>
    <p class="hint">זמן השימוש נמדד ע״י תוסף הדפדפן של מגן זמן.</p>`;
  if (type === 'goal') extra = `<label class="field">יעד יומי (דקות)<input type="number" id="rGoal" min="1" value="${r.goal}"></label>
    <div class="toggle-row" style="margin-bottom:12px"><label class="switch"><input type="checkbox" id="rCountFocus" ${r.countFocus ? 'checked' : ''}><span></span></label><span class="small">לספור דקות מטיימר הפוקוס</span></div>
    <label class="field">אתרים פרודוקטיביים שנספרים ליעד<textarea id="rProd" placeholder="classroom.google.com&#10;khanacademy.org">${esc((r.productive || []).join('\n'))}</textarea></label>`;
  if (type === 'location') extra = `<label class="field">שם המקום<input type="text" id="rPlace" value="${esc(r.place)}" placeholder="בית הספר, המשרד, הספרייה…"></label>
    <div class="grid" ${two}><label class="field">קו רוחב<input type="number" step="any" id="rLat" class="ltr" value="${r.lat ?? ''}"></label><label class="field">קו אורך<input type="number" step="any" id="rLng" class="ltr" value="${r.lng ?? ''}"></label></div>
    <button class="btn btn-sm" id="rHere" style="margin:-4px 0 14px">${ic('pin')}המיקום הנוכחי שלי</button>
    <label class="field">רדיוס (מטרים)<input type="number" id="rRadius" min="30" value="${r.radius}"></label>
    <p class="hint">המיקום נבדק כל כמה דקות כשהאפליקציה פתוחה (נדרש אישור מיקום).</p>`;

  openModal(`<div class="card-head"><span class="tile lg orange">${ic(t.icon)}</span><div><div class="eyebrow">${id ? 'עריכת חסימה' : 'חסימה חדשה'}</div><h2 style="margin:0">${t.name}</h2></div></div>
    <label class="field">שם החסימה<input type="text" id="rName" value="${esc(r.name)}"></label>
    <label class="field">אתרים לחסימה · שורה לכל אתר<textarea id="rTargets" placeholder="facebook.com&#10;instagram.com">${esc((r.targets || []).join('\n'))}</textarea></label>
    <div class="toggle-row" style="margin:-4px 0 14px"><label class="switch"><input type="checkbox" id="rUseBL" ${r.useBlocklist ? 'checked' : ''}><span></span></label><span class="small">לכלול גם את רשימת החסימה (${S.lists.block.length} אתרים)</span></div>
    <label class="field">ימים פעילים${daysPicker('rDays', r.days || [])}</label>
    ${extra}
    <div class="modal-actions"><button class="btn btn-primary" id="rSave">${ic('check')}שמירה</button><button class="btn btn-quiet" id="rCancel">ביטול</button></div>`);

  if ($('#rAllDay')) $('#rAllDay').onchange = e => { $('#rWin').hidden = e.target.checked; };
  if ($('#rHere')) $('#rHere').onclick = () => {
    if (!navigator.geolocation) return toast('אין גישה למיקום במכשיר זה');
    toast('מאתר מיקום…');
    navigator.geolocation.getCurrentPosition(p => { $('#rLat').value = p.coords.latitude.toFixed(6); $('#rLng').value = p.coords.longitude.toFixed(6); toast('המיקום עודכן'); },
      () => toast('לא ניתן לקבל מיקום – אשרו הרשאת מיקום'), { enableHighAccuracy: true, timeout: 20000 });
  };
  $('#rCancel').onclick = () => closeModal();
  $('#rSave').onclick = async () => {
    const n = {
      ...r, name: $('#rName').value.trim() || t.name, targets: parseTargets($('#rTargets').value), useBlocklist: $('#rUseBL').checked,
      days: [...document.querySelectorAll('input[name=rDays]:checked')].map(x => +x.value)
    };
    if (!n.targets.length && !n.useBlocklist) return toast('הוסיפו לפחות אתר אחד או כללו את רשימת החסימה');
    if (!n.days.length) return toast('בחרו לפחות יום אחד');
    if ($('#rFrom')) { n.from = $('#rFrom').value || '00:00'; n.to = $('#rTo').value || '23:59'; }
    if (type === 'limit') { n.limit = Math.max(1, +$('#rLimit').value || 30); n.allDay = $('#rAllDay').checked; }
    if (type === 'goal') { n.goal = Math.max(1, +$('#rGoal').value || 60); n.countFocus = $('#rCountFocus').checked; n.productive = parseTargets($('#rProd').value); }
    if (type === 'location') {
      n.place = $('#rPlace').value.trim(); n.radius = Math.max(30, +$('#rRadius').value || 200);
      const lat = parseFloat($('#rLat').value), lng = parseFloat($('#rLng').value);
      if (isNaN(lat) || isNaN(lng)) return toast('הגדירו מיקום (אפשר ללחוץ "המיקום הנוכחי שלי")');
      n.lat = lat; n.lng = lng;
    }
    if (id) {
      closeModal(true);
      if (!(await guard('עריכת חסימה'))) return;
      Object.assign(S.rules.find(x => x.id === id), n);
    } else { n.id = uid(); S.rules.push(n); closeModal(true); }
    save(); render(); toast('החסימה נשמרה');
    if (type === 'location') checkLocation();
  };
}

/* ---------------- אזור אישי וקבוצות תוכן ---------------- */
// המאגר נמצא בקובץ sites.json. עותק נשמר במכשיר, כדי שלא ייעלם כשאין אינטרנט
const CATKEY = 'mzSites';
let CAT = { groups: [], jobs: [] };
try { CAT = JSON.parse(localStorage.getItem(CATKEY)) || CAT; } catch (e) { /* ignore */ }
const catReady = fetch('sites.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => {
  if (!Array.isArray(d.groups) || !d.groups.length) return;
  CAT = { groups: d.groups.map(g => ({ ...g, sites: (g.sites || []).map(normDomain).filter(Boolean) })), jobs: d.jobs || [] };
  localStorage.setItem(CATKEY, JSON.stringify(CAT)); syncExt();
  if (current === 'personal' && $('#modal').hidden && !$('#lockForm') && document.activeElement?.tagName !== 'INPUT') render();
}).catch(() => {});
const groupSites = ids => CAT.groups.filter(g => (ids || []).includes(g.id)).flatMap(g => g.sites);
const personalSites = () => [...new Set([...groupSites(S.personal.groups).filter(x => !S.personal.off.includes(x)), ...S.personal.sites])];
function extProfiles() { // התוסף מקבל רשימות אתרים מלאות, כך שאינו צריך להכיר את הקבוצות
  const out = S.profiles.map(p => ({ ...p, own: p.sites, sites: p.mode === 'white' ? [...new Set([...p.sites, ...groupSites(p.groups)])] : p.sites }));
  if (S.personal.on) {
    const sites = CAT.groups.length ? personalSites() : S.personal.last || S.personal.sites; // המאגר עוד לא נטען: הרשימה האחרונה
    if (CAT.groups.length && JSON.stringify(S.personal.last) !== JSON.stringify(sites)) { S.personal.last = sites; localStorage.setItem(KEY, JSON.stringify(S)); }
    out.push({ id: 'personal', name: 'האזור האישי', enabled: true, manual: true, mode: 'white', sites, times: [] });
  }
  return out;
}
let catFind = '', openGroup = '';
const groupCard = g => {
  const on = S.personal.groups.includes(g.id), show = openGroup === g.id, left = g.sites.filter(x => !S.personal.off.includes(x)).length;
  return `<div class="card gcard ${on ? 'on' : ''}"><label class="gtop"><span class="tile ${on ? 'green' : ''}">${ic(ICONS[g.icon] ? g.icon : 'globe')}</span><span class="gtxt"><b>${esc(g.name)}</b><small>${esc(g.desc || '')}</small></span><span class="switch"><input type="checkbox" data-chg="pGroup" data-id="${esc(g.id)}" ${on ? 'checked' : ''}><span></span></span></label>
    <button class="btn btn-quiet btn-sm" data-act="showGroup" data-id="${esc(g.id)}">${show ? 'סגירת הרשימה' : `${on && left < g.sites.length ? `${left} מתוך ${g.sites.length}` : g.sites.length} אתרים - הצגה`}</button>
    ${show ? `<div class="glist">${g.sites.map(x => `<label><input type="checkbox" data-chg="pSite" data-g="${esc(g.id)}" value="${esc(x)}" ${on && !S.personal.off.includes(x) ? 'checked' : ''}><span dir="ltr">${esc(x)}</span></label>`).join('')}</div>` : ''}</div>`;
};
const findResults = () => {
  const q = catFind.trim().toLowerCase(); if (q.length < 2) return '';
  const hit = CAT.groups.flatMap(g => g.sites.filter(x => x.includes(q) || (g.name + ' ' + (g.desc || '')).includes(q)).map(x => [x, g]));
  return hit.length ? `<div class="chips" style="margin-top:12px">${hit.slice(0, 40).map(([x, g]) => `<span class="chip"><span dir="ltr">${esc(x)}</span><small class="faint">${esc(g.name)}</small></span>`).join('')}</div>`
    : `<p class="small muted" style="margin:12px 0 0">לא נמצא במאגר. אפשר להוסיף אותו למטה ב"אתרים שלי", או <a href="#" data-act="contact" data-topic="add"><b>לבקש מהמנהל להוסיף אותו למאגר</b></a>.</p>`;
};
views.personal = () => {
  const P = S.personal, n = personalSites().length;
  return `
  ${pageHead('אזור אישי', P.name ? `שלום, ${esc(P.name)}` : 'האינטרנט שלי', 'בוחרים את הקבוצות שמתאימות לעבודה ולבית, ורק האתרים האלה יהיו פתוחים.')}
  <div class="hero phero ${P.on ? '' : 'poff'}"><span class="tile lg ${P.on ? 'green' : ''}">${ic(P.on ? 'checkCircle' : 'globe')}</span><div style="flex:1"><h2 style="font-size:1.35rem;margin:0 0 4px">${P.on ? 'רק האתרים שבחרתם פתוחים' : 'כל האתרים פתוחים'}</h2>
    <p class="quote" style="margin:0">${P.on ? `${n} אתרים פתוחים. כל השאר חסום.` : `בחרתם ${n} אתרים. כשתהיו מוכנים, הפעילו.`}</p></div>
    <button class="btn ${P.on ? 'btn-glass' : 'btn-accent btn-lg'}" data-act="pToggle">${P.on ? 'כיבוי' : 'הפעלה'}</button></div>
  ${extFilter ? '' : `<div class="notice small" style="margin-top:16px">${ic('info')}<span>החסימה פועלת רק במחשב שבו מותקן התוסף בגרסה החדשה. <a href="#" data-act="guideOpen"><b>לחצו כאן להדרכה פשוטה</b></a></span></div>`}
  <div class="section-title"><h2>1. מי אני?</h2></div>
  <div class="card"><div class="grid g2" style="gap:0 16px"><label class="field">השם שלי (לא חובה)<input type="text" id="pMe" data-chg="pName" value="${esc(P.name)}"></label>
    <label class="field">העיסוק שלי<select data-chg="pJob"><option value="">בחירה מהרשימה</option>${CAT.jobs.map(j => `<option value="${esc(j.id)}" ${P.job === j.id ? 'selected' : ''}>${esc(j.name)}</option>`).join('')}</select></label></div>
    <p class="small muted" style="margin:0">כשבוחרים עיסוק, הקבוצות המתאימות לו נדלקות. אפשר להוסיף ולהוריד.</p></div>
  <div class="section-title"><h2>2. אילו קבוצות אני צריך?</h2><span class="faint small">${P.groups.length} נבחרו</span></div>
  ${CAT.groups.length ? `<div class="card" style="margin-bottom:16px"><label class="field" style="margin:0">חיפוש אתר במאגר<input type="text" id="catFind" data-find="1" value="${esc(catFind)}" placeholder="למשל: דואר, בנק, clalit"></label><div id="catHits">${findResults()}</div></div>
  <div class="grid g3 ggrid">${CAT.groups.map(groupCard).join('')}</div>` : `<div class="card">${empty('globe', 'המאגר לא נטען. בדקו את החיבור לאינטרנט ורעננו.')}</div>`}
  <div class="section-title"><h2>3. אתרים שלי</h2></div>
  <div class="card"><p class="small muted">אתר שחסר במאגר? הוסיפו אותו כאן, והוא יהיה פתוח רק אצלכם.</p>
    <div class="row" style="margin-bottom:12px;flex-wrap:nowrap"><input type="text" class="ltr" id="add-personal" placeholder="example.com" data-enter="personal"><button class="btn btn-primary" data-act="listAdd" data-l="personal">${ic('plus')}הוספה</button></div>
    ${P.sites.length ? `<div class="chips">${P.sites.map(x => `<span class="chip">${esc(x)}<button data-act="listDel" data-l="personal" data-v="${esc(x)}" title="הסרה">${ic('x')}</button></span>`).join('')}</div>` : ''}</div>
  <p class="small muted" style="margin-top:12px">הסינונים האחרים ממשיכים לפעול גם באתרים הפתוחים. הנתונים נשמרים רק במכשיר הזה.</p>`;
};

/* ---------------- פרופילים ---------------- */
const profileSites = p => [...new Set([...(p.sites || []), ...(p.mode === 'white' ? groupSites(p.groups) : []), ...(p.mode === 'black' && p.useBlocklist ? S.lists.block : [])])];
const WEEK = [0, 1, 2, 3, 4, 5, 6], STUDY = [0, 1, 2, 3, 4];
const PROFILE_KITS = {
  study: ['target', 'לימודים או עבודה', 'חוסם אתרים שמסיחים את הדעת בשעות הבוקר.', { name: 'לימודים', mode: 'black', useBlocklist: true, times: [{ days: STUDY, from: '08:00', to: '13:00' }] }],
  kids: ['shieldCheck', 'ילדים', 'רק אתרים שאישרתם נפתחים, וכל הסינונים דולקים.', { name: 'ילדים', mode: 'white', img: true, words: true, stores: true, times: [{ days: [0, 1, 2, 3, 4, 5], from: '14:00', to: '20:00' }] }],
  night: ['lock', 'לילה סגור', 'כל האתרים סגורים בלילה.', { name: 'לילה', mode: 'white', times: [{ days: WEEK, from: '23:00', to: '06:00' }] }],
  own: ['plus', 'פרופיל ריק', 'בונים לבד: אתרים, ימים ושעות.', { name: '', mode: 'black', useBlocklist: false, times: [{ days: WEEK, from: '09:00', to: '17:00' }] }]
};
const daysText = d => d.length === 7 ? 'כל יום' : [...d].sort().map(x => DAY_NAMES[x]).join(' ');
const timeText = t => `${daysText(t.days)}, ${t.allDay ? 'כל היום' : `<span dir="ltr">${t.from}</span> עד <span dir="ltr">${t.to}</span>${minsOf(t.to) <= minsOf(t.from) ? ' (למחרת)' : ''}`}`;
views.profiles = () => `
  ${pageHead('תזמון', 'פרופילי סינון', 'כל פרופיל הוא רשימת אתרים שפועלת לבד בימים ובשעות שבחרתם. אפשר לפתוח רק אתרים שאישרתם, או לחסום אתרים מסוימים.')}
  ${extFilter ? '' : `<div class="notice small" style="margin-bottom:16px">${ic('info')}<span>${extConnected ? 'מותקנת אצלכם גרסה ישנה, והפרופילים עוד לא פועלים בה.' : 'הפרופילים פועלים רק אחרי שמחברים את מגן זמן לדפדפן במחשב.'} <a href="#" data-act="guideOpen"><b>לחצו כאן להדרכה פשוטה</b></a></span></div>`}
  <div class="grid g4">${Object.entries(PROFILE_KITS).map(([k, x], i) => `<div class="card type-card" data-act="newProfile" data-kit="${k}"><span class="tile lg ${i % 2 ? 'orange' : ''}">${ic(x[0])}</span><h3>${x[1]}</h3><p>${x[2]}</p><span class="more">${ic('plus')}יצירה</span></div>`).join('')}</div>
  <div class="section-title"><h2>הפרופילים שלי</h2><span class="faint small">${S.profiles.length} פרופילים</span></div>
  <div class="card">${S.profiles.length ? S.profiles.map(p => {
    const on = profileOn(p), extra = [(p.img || p.imgAll) && (p.imgAll ? 'טשטוש כל אדם' : 'טשטוש תמונות'), p.words && 'סינון מילים', p.stores && 'חסימת חנויות'].filter(Boolean), sites = profileSites(p);
    return `<div class="rule"><span class="tile ${p.mode === 'white' ? 'green' : 'red'}">${ic(p.mode === 'white' ? 'checkCircle' : 'ban')}</span><div class="rbody">
      <div class="row"><h3 style="margin:0">${esc(p.name)}</h3><span class="badge ${on ? 'block' : p.enabled ? 'on' : 'off'}">${on ? (p.manual ? 'פועל עכשיו (ידני)' : 'פועל עכשיו') : p.enabled ? 'ממתין לשעה' : 'כבוי'}</span></div>
      <div class="meta">${p.mode === 'white' ? 'רק האתרים האלה פתוחים' : 'האתרים האלה חסומים'}${extra.length ? ' · ' + extra.join(' · ') : ''}</div>
      <div class="meta">${p.times.length ? p.times.map(timeText).join('<br>') : 'רק בהפעלה ידנית'}</div>
      ${sites.length ? chips(sites, 8) : `<span class="faint small">${p.mode === 'white' ? 'הרשימה ריקה: כל האתרים סגורים' : 'אין אתרים'}</span>`}
      <div class="sp-sm"></div>${!on || p.manual ? `<button class="btn btn-sm" data-act="runProfile" data-id="${p.id}">${ic(p.manual && p.enabled ? 'stop' : 'play')}${p.manual && p.enabled ? 'עצירת ההפעלה הידנית' : 'הפעלה עכשיו'}</button>` : ''}</div>
      <div class="row" style="flex-shrink:0;gap:6px">
        <label class="switch" title="הפעלה/כיבוי"><input type="checkbox" data-chg="profileToggle" data-id="${p.id}" ${p.enabled ? 'checked' : ''}><span></span></label>
        <button class="btn btn-quiet btn-icon" data-act="editProfile" data-id="${p.id}" title="עריכה">${ic('edit')}</button>
        <button class="btn btn-quiet btn-icon btn-danger" data-act="delProfile" data-id="${p.id}" title="מחיקה">${ic('trash')}</button></div></div>`;
  }).join('') : empty('calendar', 'עדיין אין פרופילים. בחרו למעלה אחד מוכן, ושנו בו מה שתרצו.')}</div>
  <p class="small muted" style="margin-top:12px">אם כמה פרופילים פועלים יחד, כולם תקפים. אתרים ב"רשימת היתר" נשארים פתוחים בכל פרופיל, וחסימת תוכן למבוגרים פועלת תמיד.</p>`;

function openProfileEditor(kit, id) {
  const p = JSON.parse(JSON.stringify(id ? S.profiles.find(x => x.id === id) : { enabled: true, sites: [], useBlocklist: false, ...PROFILE_KITS[kit][3] }));
  let n = 0;
  const row = t => { const k = n++; return `<div class="ptime" data-k="${k}">${daysPicker('pd' + k, t.days)}
    <div class="row" style="margin-top:10px;gap:10px"><span class="pt-h" ${t.allDay ? 'hidden' : ''}>משעה <input type="time" class="pf" value="${t.from || '08:00'}"> עד <input type="time" class="pt" value="${t.to || '13:00'}"></span>
    <label class="row small" style="gap:6px;cursor:pointer"><input type="checkbox" class="pa" ${t.allDay ? 'checked' : ''}>כל היום</label><span class="spacer" style="flex:1"></span><button class="btn btn-quiet btn-sm pdel">${ic('trash')}הסרה</button></div></div>`; };
  const sw = (k, t) => `<div class="toggle-row" style="margin-bottom:10px"><label class="switch"><input type="checkbox" id="${k}" ${p[k.slice(2)] ? 'checked' : ''}><span></span></label><span class="small">${t}</span></div>`;
  openModal(`<div class="card-head"><span class="tile lg orange">${ic('calendar')}</span><div><div class="eyebrow">${id ? 'עריכת פרופיל' : 'פרופיל חדש'}</div><h2 style="margin:0">פרופיל סינון</h2></div></div>
    <label class="field">שם הפרופיל<input type="text" id="pName" value="${esc(p.name)}" placeholder="למשל: ילדים"></label>
    <div class="field">מה יקרה כשהפרופיל פועל?
      <label class="pmode"><input type="radio" name="pMode" value="white" ${p.mode === 'white' ? 'checked' : ''}><span><b>רשימה לבנה</b> - רק האתרים שאכתוב יהיו פתוחים, וכל השאר ייחסמו</span></label>
      <label class="pmode"><input type="radio" name="pMode" value="black" ${p.mode === 'black' ? 'checked' : ''}><span><b>רשימה שחורה</b> - האתרים שאכתוב ייחסמו, וכל השאר יהיו פתוחים</span></label></div>
    <label class="field"><span id="pLbl"></span><textarea id="pSites" placeholder="example.com&#10;example.co.il">${esc(p.sites.join('\n'))}</textarea></label>
    <div class="field" id="pGr">קבוצות מהמאגר שיהיו פתוחות<div class="gpick">${CAT.groups.map(g => `<label><input type="checkbox" value="${esc(g.id)}" ${(p.groups || []).includes(g.id) ? 'checked' : ''}><span>${esc(g.name)}</span></label>`).join('')}</div></div>
    <div id="pBL">${sw('p_useBlocklist', `לחסום גם את רשימת החסימה שלי (${S.lists.block.length} אתרים)`)}</div>
    <p class="hint" id="pHint">שימו לב: גם גוגל נחסם, אלא אם תסמנו את הקבוצה "חיפוש ומפות". אם לא בחרתם כלום, כל האתרים יהיו סגורים.</p>
    <div class="field">מתי הפרופיל יפעל לבד?<div id="pTimes">${p.times.map(row).join('')}</div><button class="btn btn-sm" id="pAdd">${ic('plus')}הוספת זמן נוסף</button></div>
    <div class="field" style="margin-bottom:4px">הגנות נוספות בזמן הפרופיל</div>
    ${sw('p_img', 'לטשטש תמונות של נשים ותמונות לא צנועות')}${sw('p_imgAll', 'לטשטש כל אדם')}${sw('p_words', 'להסתיר מילים לא ראויות')}${sw('p_stores', 'לחסום חנויות אפליקציות ומשחקים')}
    <p class="hint">סינון שכבר דולק אצלכם במסך "רשימות" ימשיך לפעול. הפרופיל רק מוסיף עליו.</p>
    <div class="modal-actions"><button class="btn btn-primary" id="pSave">${ic('check')}שמירה</button><button class="btn btn-quiet" id="pCancel">ביטול</button></div>`);
  const box = $('#pTimes'), mode = () => document.querySelector('input[name=pMode]:checked').value;
  const sync = () => { const w = mode() === 'white'; $('#pLbl').textContent = w ? 'אתרים שיהיו פתוחים · שורה לכל אתר' : 'אתרים לחסימה · שורה לכל אתר'; $('#pBL').hidden = w; $('#pHint').hidden = !w; $('#pGr').hidden = !w || !CAT.groups.length; };
  document.querySelectorAll('input[name=pMode]').forEach(x => { x.onchange = sync; }); sync();
  box.onchange = e => { if (e.target.matches('.pa')) e.target.closest('.ptime').querySelector('.pt-h').hidden = e.target.checked; };
  box.onclick = e => { const b = e.target.closest('.pdel'); if (b) b.closest('.ptime').remove(); };
  $('#pAdd').onclick = () => box.insertAdjacentHTML('beforeend', row({ days: WEEK }));
  $('#pCancel').onclick = () => closeModal();
  $('#pSave').onclick = async () => {
    const times = [...box.querySelectorAll('.ptime')].map(r => ({ days: [...r.querySelectorAll('.days input:checked')].map(x => +x.value), allDay: r.querySelector('.pa').checked, from: r.querySelector('.pf').value || '00:00', to: r.querySelector('.pt').value || '00:00' }));
    if (times.some(t => !t.days.length)) return toast('בחרו לפחות יום אחד בכל זמן');
    const raw = $('#pSites').value.trim(), o = { ...p, name: $('#pName').value.trim() || 'פרופיל', mode: mode(), sites: parseTargets(raw), times, groups: mode() === 'white' ? [...document.querySelectorAll('#pGr input:checked')].map(x => x.value) : [] };
    ['useBlocklist', 'img', 'imgAll', 'words', 'stores'].forEach(k => { o[k] = $('#p_' + k).checked; });
    if (o.mode === 'white') o.useBlocklist = false;
    if (raw && !o.sites.length) return toast('כתובות האתרים אינן תקינות. דוגמה: example.com');
    if (o.mode === 'black' && !o.sites.length && !o.useBlocklist && !o.img && !o.imgAll && !o.words && !o.stores) return toast('הוסיפו אתר אחד לפחות או בחרו הגנה');
    closeModal(true);
    if (id) { if (!(await guard('עריכת פרופיל'))) return; Object.assign(S.profiles.find(x => x.id === id), o); }
    else { o.id = uid(); S.profiles.push(o); }
    save(); render(); toast(profileOn(o) ? 'הפרופיל נשמר ופועל עכשיו' : 'הפרופיל נשמר');
  };
}

views.lists = () => `
  ${pageHead('רשימות', 'רשימות חסימה והיתר', 'רשימת החסימה נחסמת בזמן פוקוס ובחסימות שכוללות אותה. רשימת ההיתר גוברת על כל החסימות, חוץ מחסימת תוכן למבוגרים שפועלת תמיד.')}
  ${S.lock ? '' : `<div class="notice blue small" style="margin-bottom:16px">${ic('lock')}<span>מגבילים ילד? <a href="#" data-act="lockEdit"><b>הגדירו סיסמת הורה</b></a>, ורק אתם תוכלו לשנות את החסימות.</span></div>`}
  <div class="grid g2">
    ${['block', 'allow'].map(l => `<div class="card">
      ${cardHead(l === 'block' ? 'ban' : 'checkCircle', l === 'block' ? 'רשימת חסימה' : 'רשימת היתר', l === 'block' ? 'red' : 'green', `<span class="faint small">${S.lists[l].length + (l === 'allow' ? 1 : 0)}</span>`)}
      <div class="row" style="margin-bottom:16px;flex-wrap:nowrap"><input type="text" class="ltr" id="add-${l}" placeholder="example.com" data-enter="${l}"><button class="btn ${l === 'block' ? 'btn-primary' : ''}" data-act="listAdd" data-l="${l}">${ic('plus')}הוספה</button></div>
      ${S.lists[l].length || l === 'allow' ? `<div class="chips">${l === 'allow' ? `<span class="chip" title="מאושר תמיד">${ic('lock')}el-habriut.co.il</span>` : ''}${S.lists[l].map(x => `<span class="chip">${esc(x)}<button data-act="listDel" data-l="${l}" data-v="${esc(x)}" title="הסרה">${ic('x')}</button></span>`).join('')}</div>`
        : empty('list', 'הרשימה ריקה')}
    </div>`).join('')}
  </div>
  <div class="section-title"><h2>הגנות נוספות</h2></div>
  <div class="card">
    <div class="rule"><span class="tile red">${ic('eyeOff')}</span><div class="rbody"><h3>חסימת תוכן למבוגרים</h3><p class="small muted" style="margin:0">חוסם אתרי תוכן בוטה ומפעיל חיפוש בטוח במנועי החיפוש. ההגנה קבועה ואי אפשר לכבות אותה.</p></div>
      <span class="badge on">${ic('lock')} פועל תמיד</span></div>
    <div class="rule"><span class="tile orange">${ic('cart')}</span><div class="rbody"><h3>חסימת רכישות באפליקציות ומשחקים</h3><p class="small muted" style="margin:0">חוסם חנויות אפליקציות ומשחקים ברשת: Google Play, App Store, Microsoft Store, Steam ועוד.</p></div>
      <label class="switch"><input type="checkbox" data-chg="protect" data-k="blockStores" ${S.settings.blockStores ? 'checked' : ''}><span></span></label></div>
  </div>
  <div class="section-title"><h2>סינון מלל ותוצאות חיפוש</h2></div>
  <div class="card">
    <div class="rule"><span class="tile">${ic('eyeOff')}</span><div class="rbody"><h3>הסתרת מילים לא ראויות</h3><p class="small muted" style="margin:0">הטקסט בכל אתר נסרק בזמן אמת. מילים לא ראויות מוחלפות בנקודות, ודף שיש בו הרבה כאלה נחסם. הסריקה נעשית במחשב שלכם.</p></div>
      <label class="switch"><input type="checkbox" data-chg="protect" data-k="txtFilter" ${S.settings.txtFilter ? 'checked' : ''}><span></span></label></div>
    <div class="rule"><span class="tile orange">${ic('globe')}</span><div class="rbody"><h3>אתרים לא מאושרים בתוצאות החיפוש</h3><p class="small muted" style="margin:0 0 8px">בגוגל, בבינג, ב-DuckDuckGo וביאהו.</p>
      <select data-chg="txtSearch" style="max-width:320px">${[['hide', 'להסיר לגמרי מהתוצאות'], ['mark', 'להשאיר ולסמן באייקון "לא מאושר"'], ['off', 'לא לסנן']].map(([v, t]) => `<option value="${v}" ${S.settings.txtSearch === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    ${extConnected && !extFilter ? `<div class="notice small" style="margin:12px 0">${ic('info')}<span>מותקנת אצלכם גרסה ישנה, והסינון הזה עוד לא פועל בה. <a href="#" data-act="guideOpen"><b>לחצו כאן להדרכה פשוטה</b></a></span></div>` : ''}
    ${[['banned', 'אתרים לא מאושרים', 'האתרים האלה חסומים תמיד ולא יופיעו בחיפוש.', 'example.com'], ['words', 'מילים נוספות להסתרה', 'אפשר להוסיף כמה מילים, עם פסיק ביניהן.', 'מילה או ביטוי']].map(([l, t, p, ph]) => `
    <h3 style="margin:16px 0 2px">${t}</h3><p class="small muted">${p}</p>
    <div class="row" style="margin-bottom:12px;flex-wrap:nowrap"><input type="text" ${l === 'banned' ? 'class="ltr"' : ''} id="add-${l}" placeholder="${ph}" data-enter="${l}"><button class="btn" data-act="listAdd" data-l="${l}">${ic('plus')}הוספה</button></div>
    ${S.lists[l].length ? `<div class="chips">${S.lists[l].map(x => `<span class="chip">${esc(x)}<button data-act="listDel" data-l="${l}" data-v="${esc(x)}" title="הסרה">${ic('x')}</button></span>`).join('')}</div>` : ''}`).join('')}
  </div>
  <div class="section-title"><h2>סינון תמונות בזמן אמת</h2></div>
  <div class="card">
    <div class="rule"><span class="tile">${ic('eyeOff')}</span><div class="rbody"><h3>טשטוש תמונות של נשים ותמונות לא צנועות</h3><p class="small muted" style="margin:0">פועל בכל אתר. כל תמונה מטושטשת עד שנבדקה, ורק תמונה תקינה נחשפת. הבדיקה נעשית במחשב שלכם ושום תמונה לא נשלחת החוצה.</p></div>
      <label class="switch"><input type="checkbox" data-chg="protect" data-k="imgFilter" ${S.settings.imgFilter ? 'checked' : ''}><span></span></label></div>
    ${S.settings.imgFilter ? `
    ${extFilter ? '' : `<div class="notice small" style="margin:12px 0">${ic('info')}<span>${extConnected ? 'מותקנת אצלכם גרסה ישנה, ובה אין את כל הסינונים.' : 'הטשטוש עוד לא פועל. קודם צריך לחבר את מגן זמן לדפדפן.'} <a href="#" data-act="guideOpen"><b>לחצו כאן להדרכה פשוטה</b></a></span></div>`}
    <div class="rule"><span class="tile orange">${ic('lock')}</span><div class="rbody"><h3>לטשטש כל אדם</h3><p class="small muted" style="margin:0">הגנה מחמירה: גם תמונות של גברים יטושטשו. מצמצם טעויות בזיהוי.</p></div>
      <label class="switch"><input type="checkbox" data-chg="protect" data-k="imgFilterAll" ${S.settings.imgFilterAll ? 'checked' : ''}><span></span></label></div>
    <div class="rule"><span class="tile">${ic('play')}</span><div class="rbody"><h3>לבדוק סרטונים לפני הצפייה</h3><p class="small muted" style="margin:0">לפני שהסרטון נפתח, המחשב בודק תמונות מכל אורכו. חלקים לא מתאימים יטושטשו. ההמתנה היא בדרך כלל כמה שניות, ובמחשב איטי עד חצי דקה.</p></div>
      <label class="switch"><input type="checkbox" data-chg="protect" data-k="imgVideo" ${S.settings.imgVideo ? 'checked' : ''}><span></span></label></div>
    ${S.settings.imgVideo ? `<div class="rule"><span class="tile red">${ic('ban')}</span><div class="rbody"><h3>לחסום את כל הסרטון</h3><p class="small muted" style="margin:0">סרטון שנמצאו בו הרבה תמונות לא מתאימות לא ייפתח בכלל.</p></div>
      <label class="switch"><input type="checkbox" data-chg="protect" data-k="imgVideoBlock" ${S.settings.imgVideoBlock ? 'checked' : ''}><span></span></label></div>` : ''}
    <div class="rule"><span class="tile orange">${ic('save')}</span><div class="rbody"><h3>סינון קובצי PDF</h3><p class="small muted" style="margin:0">קובץ PDF שנפתח בדפדפן יוצג אחרי שהתמונות בו נבדקו. קובץ שכבר שמור במחשב פותחים בלחיצה על הסמל של מגן זמן בדפדפן, ליד שורת הכתובת.</p></div>
      <label class="switch"><input type="checkbox" data-chg="protect" data-k="imgPdf" ${S.settings.imgPdf ? 'checked' : ''}><span></span></label></div>
    <h3 style="margin:16px 0 8px">אתרים ללא סינון</h3>
    <div class="row" style="margin-bottom:12px;flex-wrap:nowrap"><input type="text" class="ltr" id="add-nofilter" placeholder="example.com" data-enter="nofilter"><button class="btn" data-act="listAdd" data-l="nofilter">${ic('plus')}הוספה</button></div>
    ${S.lists.nofilter.length ? `<div class="chips">${S.lists.nofilter.map(x => `<span class="chip">${esc(x)}<button data-act="listDel" data-l="nofilter" data-v="${esc(x)}" title="הסרה">${ic('x')}</button></span>`).join('')}</div>` : ''}` : ''}
  </div>`;

views.strict = () => {
  const st = S.strict, on = strictOn();
  const methods = { pin: ['keypad', 'קוד PIN', 'כדי לבטל חסימה או לעצור פוקוס יש להזין קוד סודי. כדאי שמישהו אחר יבחר אותו.'],
    date: ['calendar', 'תאריך תפוגה', 'כל ההגנות נעולות לגמרי עד התאריך שתבחרו, בלי דרך עקיפה.'],
    text: ['keyboard', 'טקסט אקראי', 'כדי לבטל צריך להקליד טקסט ארוך ואקראי בלי העתקה – מספיק זמן להתחרט.'] };
  return `
  ${pageHead('שכבת הגנה', 'מצב קפדני', 'בזמן מצב קפדני אי אפשר לכבות או להחליש חסימות, לעצור סשן פוקוס או לבטל את המצב עצמו – בלי לעבור את האתגר.')}
  ${on ? `<div class="hero"><span class="tile lg orange" style="width:84px;height:84px;border-radius:24px">${ic('lock')}</span><div style="flex:1">
      <h1>מצב קפדני פעיל</h1><p class="quote">שיטה: ${methods[st.method][1]}${st.method === 'date' ? ' · נעול עד ' + fmtDate(st.until) : ''}</p>
      <button class="btn btn-glass" data-act="strictOff">כיבוי מצב קפדני</button></div></div>`
  : `<div class="grid g3">${Object.entries(methods).map(([k, m]) => `
      <label class="card type-card ${st.method === k ? 'selected' : ''}">
        <input type="radio" name="sMethod" value="${k}" ${st.method === k ? 'checked' : ''} data-chg="sMethod" hidden>
        <span class="tile lg ${st.method === k ? 'orange' : ''}">${ic(m[0])}</span><h3>${m[1]}</h3><p>${m[2]}</p></label>`).join('')}</div>
    <div class="sp"></div>
    <div class="card">
      ${st.method === 'pin' ? `<div class="grid" style="grid-template-columns:1fr 1fr;gap:0 12px"><label class="field">קוד PIN · 4 ספרות לפחות<input type="password" inputmode="numeric" id="sPin" class="ltr" autocomplete="new-password" name="magen-pin-new" readonly onfocus="this.removeAttribute('readonly')"></label>
        <label class="field">אימות הקוד<input type="password" inputmode="numeric" id="sPin2" class="ltr" autocomplete="new-password" name="magen-pin-confirm" readonly onfocus="this.removeAttribute('readonly')"></label></div>` : ''}
      ${st.method === 'date' ? `<label class="field" style="max-width:320px">נעול עד תאריך<input type="date" id="sUntil" min="${dayKey(new Date(Date.now() + 864e5))}" value="${st.until || ''}"></label>` : ''}
      ${st.method === 'text' ? `<label class="field" style="max-width:420px">אורך הטקסט · <span id="sLenV">${st.textLen}</span> תווים<input type="range" min="20" max="120" step="10" value="${st.textLen}" id="sLen"></label>` : ''}
      <button class="btn btn-accent btn-lg" data-act="strictOn">${ic('lock')}הפעלת מצב קפדני</button>
    </div>`}
  <div class="section-title"><h2>מה מוגן?</h2></div>
  <div class="card"><div class="grid g2" style="gap:12px 24px">
    ${['כיבוי, עריכה או מחיקה של חסימות ופרופילים', 'הסרה מרשימת החסימה והוספה לרשימת ההיתר', 'השהיה, דילוג או עצירה של סשן פוקוס', 'כיבוי סינון תמונות וחסימת רכישות', 'ייבוא נתונים, איפוס וכיבוי מצב קפדני', 'יצירת חסימות חדשות – מותרת תמיד']
      .map((x, i) => `<div class="row small" style="flex-wrap:nowrap"><span style="color:${i === 5 ? 'var(--green)' : 'var(--orange-700)'};display:flex">${ic(i === 5 ? 'checkCircle' : 'lock')}</span>${x}</div>`).join('')}
  </div></div>`;
};

views.alarm = () => {
  const al = S.alarm, perm = 'Notification' in window ? Notification.permission : 'unsupported';
  return `
  ${pageHead('השכמה', 'שעון מעורר קפדני', 'השעון ממשיך לצלצל ומתגבר עד שתפתרו אתגר – כדי שתקומו מהמיטה במקום ללחוץ "נודניק".')}
  <div class="grid g2">
    <div class="card">
      ${cardHead('alarm', 'זמן השכמה', 'orange', `<label class="switch"><input type="checkbox" data-chg="alarmOn" ${al.enabled ? 'checked' : ''}><span></span></label>`)}
      <input type="time" value="${al.time}" data-chg="alarmTime" style="font-size:2.6rem;font-weight:300;text-align:center;padding:14px;margin-bottom:16px">
      <label class="field">ימים${daysPicker('aDays', al.days)}</label>
      <div class="notice blue small" id="nextAlarm">${ic('info')}<span>${nextAlarmText()}</span></div>
    </div>
    <div class="card">
      ${cardHead('zap', 'אתגר הכיבוי')}
      <label class="field">סוג האתגר<select data-chg="alarmSet" data-k="challenge">
        <option value="math" ${al.challenge === 'math' ? 'selected' : ''}>תרגילי חשבון</option>
        <option value="text" ${al.challenge === 'text' ? 'selected' : ''}>הקלדת טקסט אקראי</option></select></label>
      ${al.challenge === 'math' ? `<div class="grid" style="grid-template-columns:1fr 1fr;gap:0 12px">
        <label class="field">מספר תרגילים<input type="number" min="1" max="10" value="${al.problems}" data-chg="alarmSet" data-k="problems"></label>
        <label class="field">רמת קושי<select data-chg="alarmSet" data-k="level">
          <option value="1" ${al.level == 1 ? 'selected' : ''}>קל</option><option value="2" ${al.level == 2 ? 'selected' : ''}>בינוני</option><option value="3" ${al.level == 3 ? 'selected' : ''}>קשה</option></select></label></div>` : ''}
      <button class="btn" data-act="testAlarm">${ic('bell')}בדיקת צלצול</button>
    </div>
  </div>
  <div class="sp"></div>
  <div class="notice small">${ic('info')}<span>השאירו את מגן זמן פתוחה (אפשר ממוזערת), והמחשב או הטאבלט דלוקים ולא במצב שינה. ${perm !== 'granted' ? '<a href="#" data-act="askNotify">הפעלת התראות</a>' : 'התראות מופעלות.'}</span></div>`;
};

views.stats = () => {
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { d, m: focusMinutesOn(dayKey(d)), today: i === 6 }; });
  const max = Math.max(30, ...days.map(x => x.m)), week = days.reduce((a, x) => a + x.m, 0);
  const W = web(), today = Object.entries(W.domains?.[dayKey()] || {}).sort((a, b) => b[1] - a[1]);
  const webTotal = today.reduce((a, x) => a + x[1], 0), webMax = today[0]?.[1] || 1;
  const recent = S.sessions.slice(-10).reverse();
  return `
  ${pageHead('דוחות', 'זמן מסך וסטטיסטיקה', 'זמן הפוקוס שלכם והזמן שאתם מבלים באתרים.')}
  <div class="grid g4">
    ${statCard('hourglass', 'orange', fmtMin(week), '7 הימים האחרונים')}
    ${statCard('chart', '', fmtMin(week / 7), 'ממוצע יומי')}
    ${statCard('checkCircle', 'green', S.sessions.length, 'סשנים בסך הכול')}
    ${statCard('globe', 'red', extConnected || today.length ? fmtMin(webTotal) : '—', 'גלישה היום')}
  </div>
  <div class="sp"></div>
  <div class="grid g2">
    <div class="card">${cardHead('chart', 'פוקוס בשבוע האחרון', 'orange')}
      <div class="bars">${days.map(x => `<div class="bar ${x.today ? 'today' : ''}"><b>${x.m || ''}</b><div class="${x.m ? '' : 'zero'}" style="height:${Math.max(2, x.m / max * 100)}%"></div><small>${x.today ? 'היום' : DAY_NAMES[x.d.getDay()]}</small></div>`).join('')}</div></div>
    <div class="card">${cardHead('globe', 'אתרים היום')}
      ${today.length ? `<table><tr><th>אתר</th><th style="width:40%"></th><th>זמן</th></tr>${today.slice(0, 10).map(([h, m]) =>
        `<tr><td class="ltr">${esc(h)}</td><td><div class="meter"><i style="width:${m / webMax * 100}%"></i></div></td><td>${fmtMin(m)}</td></tr>`).join('')}</table>`
        : empty('puzzle', extConnected ? 'עדיין אין נתוני גלישה היום' : 'מדידת זמן באתרים דורשת את תוסף הדפדפן')}</div>
  </div>
  <div class="sp"></div>
  <div class="card">${cardHead('history', 'סשנים אחרונים')}
    ${recent.length ? `<table><tr><th>תאריך</th><th>שעה</th><th>משך</th></tr>${recent.map(s => { const d = new Date(s.end);
      return `<tr><td>${fmtDate(dayKey(d))}</td><td>${pad(d.getHours())}:${pad(d.getMinutes())}</td><td>${fmtMin(s.min)}</td></tr>`; }).join('')}</table>`
      : empty('hourglass', 'עוד לא הושלמו סשנים – זה הזמן להתחיל')}</div>`;
};

views.settings = () => {
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  return `
  ${pageHead('העדפות', 'הגדרות', '')}
  ${typeof Account !== 'undefined' ? Account.card() : ''}
  <div class="grid g2">
    <div class="card">${cardHead('device', 'התקנה כאפליקציה', 'orange', isStandalone() ? '<span class="badge on">מותקנת</span>' : '')}
      ${isStandalone() ? '<p class="small muted">מגן זמן מותקנת במכשיר הזה.</p>' : `${installHelp()}<button class="btn btn-primary" data-act="install">${ic('download')}התקנה עכשיו</button>`}</div>
    <div class="card">${cardHead('bell', 'התראות')}
      <div class="toggle-row" style="margin-bottom:12px"><label class="switch"><input type="checkbox" data-chg="notifyOn" ${S.settings.notify ? 'checked' : ''}><span></span></label><span class="small">התראות על סיום סשן ושעון מעורר</span></div>
      ${perm === 'granted' ? '<span class="badge on">הרשאה ניתנה</span>' : perm === 'unsupported' ? '<span class="badge off">לא נתמך</span>' : '<button class="btn btn-sm" data-act="askNotify">מתן הרשאה</button>'}</div>
  </div>
  <div class="sp"></div>
  <div class="card">${cardHead('lock', 'סיסמת הורה', 'orange', S.lock ? '<span class="badge on">פועלת</span>' : '<span class="badge off">לא הוגדרה</span>')}
    <p class="small muted">להורה שרוצה להגביל ילד: בלי הסיסמה אי אפשר לשנות חסימות, פרופילים ורשימות, לפתוח אתר חסום או להיכנס למסך התוספים של הדפדפן.</p>
    <div class="row"><button class="btn ${S.lock ? '' : 'btn-accent'}" data-act="lockEdit">${ic('lock')}${S.lock ? 'החלפת סיסמה' : 'הגדרת סיסמה'}</button>${S.lock ? `${locked() ? '' : '<button class="btn" data-act="lockNow">נעילה עכשיו</button>'}<button class="btn btn-danger" data-act="lockOff">ביטול הסיסמה</button>` : ''}</div></div>
  <div class="sp"></div>
  <div class="card">${cardHead('puzzle', 'תוסף דפדפן · חסימה אמיתית ומדידת זמן מסך', '', extConnected ? '<span class="badge on">מחובר</span>' : '<span class="badge off">לא מחובר</span>')}
    <p class="small muted">אפליקציית ווב לא יכולה לחסום אתרים אחרים בעצמה. התוסף מקבל את החסימות מהאפליקציה, חוסם את האתרים בפועל ומודד את זמן הגלישה. יש להתקין אותו בכל דפדפן שבו גולשים, ולפתוח בו פעם אחת את מגן זמן.</p>
    <button class="btn btn-accent" data-act="guideOpen">${ic('info')}הדרכה פשוטה, צעד אחר צעד</button><div class="sp-sm"></div>
    <p class="small" id="ffLine" hidden><b>פיירפוקס (מחשב ואנדרואיד):</b> פתחו את מגן זמן בפיירפוקס ולחצו על <a href="magen-firefox.xpi">התקנת התוסף לפיירפוקס</a>.</p>
    <div class="notice blue small">${ic('info')}<span>באייפון, באייפד ובכרום לאנדרואיד אין תמיכה בתוסף, ולכן שם האפליקציה משמשת לטיימר, צלילים, שעון מעורר ומעקב – בלי חסימה בפועל של אתרים ואפליקציות אחרות.</span></div></div>
  <div class="sp"></div>
  <div class="card">${cardHead('save', 'גיבוי ושחזור')}
    <div class="row"><button class="btn" data-act="export">${ic('download')}ייצוא נתונים</button><button class="btn" data-act="import">${ic('upload')}ייבוא נתונים</button>
      <span class="spacer"></span><button class="btn btn-danger" data-act="reset">${ic('trash')}איפוס כל הנתונים</button></div>
    <p class="small faint" style="margin:14px 0 0">החסימות, הרשימות ונתוני הגלישה נשמרים במכשיר זה בלבד ואינם נשלחים לשום שרת.</p></div>
  <p style="text-align:center;margin:26px 0 0"><a href="#" data-act="adminIn" class="small">כניסת מנהל</a></p>`;
};

views.guides = () => GuideBook.view();

let ffReady = null;
function showFirefoxLink() { // הקישור מופיע רק כשקובץ פיירפוקס החתום הועלה לאתר
  ffReady ||= fetch('magen-firefox.xpi', { method: 'HEAD' }).then(r => r.ok, () => false);
  ffReady.then(ok => { const l = $('#ffLine'); if (l) l.hidden = !ok; });
}
function render() {
  if (current === 'settings') setTimeout(showFirefoxLink);
  const shut = LOCKED_VIEWS.includes(current) && locked();
  if (S.lock) LOCKED_VIEWS.forEach(v => { if (v !== current) $('#view-' + v).innerHTML = ''; });
  $('#view-' + current).innerHTML = shut ? lockScreen() : (LOCKED_VIEWS.includes(current) && S.lock ? `<div class="lockbar">${ic('lock')}<span>האזור פתוח לכם עד ${new Date(unlockedUntil).toTimeString().slice(0, 5)}, ואז יינעל לבד.</span><button class="btn btn-sm btn-primary" data-act="lockNow">נעילה עכשיו</button></div>` : '') + views[current]();
  GuideBook.mark(current);
  if (shut) return void setTimeout(() => $('#lockPass')?.focus(), 50);
  if (current === 'timer') updateTimerUI(true);
  const len = $('#sLen'); if (len) len.oninput = () => { $('#sLenV').textContent = len.value; };
}
function go(v) {
  if (!views[v]) return;
  current = v;
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('active', s.id === 'view-' + v));
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  $('#navMore').classList.toggle('active', !!$(`#nav .more-only[data-view="${v}"]`));
  render(); window.scrollTo(0, 0);
  if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
}
document.querySelectorAll('#nav button').forEach(b => { b.innerHTML = ic(b.dataset.icon) + `<span>${b.textContent}</span>`; });
$('#nav').addEventListener('click', e => { const b = e.target.closest('button[data-view]'); if (b) { if (b.dataset.view === 'guides') GuideBook.id = GuideBook.q = ''; go(b.dataset.view); } });
$('#alarmBell').innerHTML = ic('alarm');

/* ---------------- actions ---------------- */
const ACT = {
  ...GuideBook.acts,
  go: el => go(el.dataset.v),
  install: doInstall,
  askNotify,
  quickFocus: () => { go('timer'); if (!S.focus.running) startTimer(); },
  workPreset: el => {
    if (S.focus.running) return toast('אפשר לשנות את הזמן רק כשהטיימר לא פועל');
    S.settings.work = +el.dataset.m;
    if (S.focus.phase === 'work') S.focus.remaining = phaseLen('work');
    save(); render();
  },
  tStart: () => { Sound.ensure(); startTimer(); },
  tPause: pauseTimer, tStop: stopTimer, tSkip: skipPhase,
  focusMode: () => {
    document.body.classList.toggle('focus-mode');
    if (document.body.classList.contains('focus-mode')) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen();
  },
  sound: el => {
    S.settings.sound = el.dataset.id; save();
    if (el.dataset.id === 'none') Sound.stop(); else if (Sound.current !== 'none' || focusBlocking()) Sound.play(el.dataset.id);
    render();
  },
  previewSound: () => { if (Sound.current !== 'none') Sound.stop(); else Sound.play(S.settings.sound === 'none' ? 'rain' : S.settings.sound); render(); },
  newRule: el => openRuleEditor(el.dataset.type),
  editRule: el => openRuleEditor(null, el.dataset.id),
  delRule: async el => {
    const r = S.rules.find(x => x.id === el.dataset.id);
    if (!(await guard('מחיקת חסימה'))) return;
    if (!strictOn() && !confirm(`למחוק את החסימה "${r.name}"?`)) return;
    S.rules = S.rules.filter(x => x !== r); delete S.locState[r.id]; save(); render(); toast('החסימה נמחקה');
  },
  showGroup: el => { openGroup = openGroup === el.dataset.id ? '' : el.dataset.id; render(); },
  pToggle: async () => {
    const P = S.personal;
    if (P.on) { if (!(await guard('כיבוי האזור האישי'))) return; P.on = false; }
    else { if (!personalSites().length) return toast('בחרו קודם קבוצה אחת לפחות'); P.on = true; }
    save(); render(); toast(P.on ? 'מעכשיו פתוחים רק האתרים שבחרתם' : 'כל האתרים פתוחים');
  },
  newProfile: el => openProfileEditor(el.dataset.kit),
  editProfile: el => openProfileEditor(null, el.dataset.id),
  delProfile: async el => {
    const p = S.profiles.find(x => x.id === el.dataset.id); if (!p) return;
    if (!(await guard('מחיקת פרופיל'))) return;
    openModal(`${cardHead('trash', 'למחוק את הפרופיל?', 'red')}<p>הפרופיל "${esc(p.name)}" יימחק ויפסיק לפעול.</p><div class="modal-actions"><button class="btn btn-danger" id="pdYes">מחיקה</button><button class="btn btn-quiet" id="pdNo">ביטול</button></div>`);
    $('#pdNo').onclick = () => closeModal();
    $('#pdYes').onclick = () => { closeModal(true); S.profiles = S.profiles.filter(x => x !== p); save(); render(); toast('הפרופיל נמחק'); };
  },
  runProfile: async el => {
    const p = S.profiles.find(x => x.id === el.dataset.id); if (!p) return;
    if (p.manual && p.enabled) { if (!(await guard('עצירת פרופיל'))) return; p.manual = false; } else { p.manual = true; p.enabled = true; }
    save(); render(); toast(profileOn(p) ? 'הפרופיל פועל עכשיו' : 'הפרופיל נעצר');
  },
  listAdd: async el => {
    const l = el.dataset.l, inp = $('#add-' + l), items = l === 'words' ? inp.value.split(/[,\n]/).map(x => x.trim().replace(/\s+/g, ' ')).filter(x => x.length >= 2) : parseTargets(inp.value);
    if (!items.length) return toast(l === 'words' ? 'הקלידו מילה של שתי אותיות לפחות' : 'הזינו כתובת אתר תקינה, למשל example.com');
    if (l === 'allow' && !(await guard('הוספה לרשימת ההיתר'))) return;
    if (l === 'personal' && S.personal.on && !(await guard('פתיחת אתר נוסף'))) return;
    if (l === 'nofilter' && !(await guard('הוספת אתר ללא סינון תמונות'))) return;
    if (l === 'personal') S.personal.sites = [...new Set([...S.personal.sites, ...items])]; else S.lists[l] = [...new Set([...S.lists[l], ...items])];
    save(); render();
    setTimeout(() => $('#add-' + l)?.focus(), 30);
  },
  listDel: async el => {
    const l = el.dataset.l;
    if (l === 'block' && !(await guard('הסרה מרשימת החסימה'))) return;
    if (l === 'banned' && !(await guard('הסרת אתר לא מאושר'))) return;
    if (l === 'words' && !(await guard('הסרת מילה מהסינון'))) return;
    if (l === 'personal') S.personal.sites = S.personal.sites.filter(x => x !== el.dataset.v); else S.lists[l] = S.lists[l].filter(x => x !== el.dataset.v);
    save(); render();
  },
  strictOn: () => {
    const st = S.strict;
    if (st.method === 'pin') {
      const p = $('#sPin').value;
      if (!/^\d{4,}$/.test(p)) return toast('קוד PIN חייב להכיל לפחות 4 ספרות');
      if (p !== $('#sPin2').value) return toast('הקודים אינם תואמים');
      st.pin = hash(p);
    }
    if (st.method === 'date') {
      const u = $('#sUntil').value; if (!u || u <= dayKey()) return toast('בחרו תאריך עתידי');
      st.until = u;
      if (!confirm(`כל ההגנות יינעלו עד ${fmtDate(u)} ללא אפשרות ביטול. להמשיך?`)) return;
    }
    if (st.method === 'text') st.textLen = +$('#sLen').value;
    st.enabled = true; save(); render(); toast('מצב קפדני הופעל');
  },
  strictOff: async () => { if (!(await guard('כיבוי מצב קפדני'))) return; S.strict.enabled = false; save(); render(); toast('מצב קפדני כובה'); },
  testAlarm: () => fireAlarm(true),
  export: () => {
    const blob = new Blob([JSON.stringify({ ...S, lock: null, lockPrev: '' }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `magen-zman-${dayKey()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  import: async () => {
    if (!(await needLock('ייבוא נתונים משנה את החסימות.')) || !(await guard('ייבוא נתונים'))) return;
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = async () => {
      try { const d = JSON.parse(await i.files[0].text()); if (!d.settings || !d.rules) throw 0; const keep = { lock: S.lock, lockPrev: S.lockPrev }; S = Object.assign(deepMerge(defaults(), d), keep); save(); render(); toast('הנתונים יובאו'); }
      catch (e) { toast('הקובץ אינו גיבוי תקין של מגן זמן'); }
    };
    i.click();
  },
  reset: async () => {
    if (!(await needLock('איפוס מוחק את כל החסימות ואת הסיסמה.')) || !(await guard('איפוס כל הנתונים'))) return;
    if (!confirm('למחוק את כל הנתונים, החסימות וההיסטוריה? לא ניתן לבטל.')) return;
    const old = S.lock?.hash || ''; Sound.stop(); S = defaults(); S.lockPrev = old; save(); render(); toast('הנתונים אופסו');
  }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.tagName === 'A') e.preventDefault();
  const f = ACT[el.dataset.act]; if (f) f(el);
});
document.addEventListener('keydown', e => {
  const l = e.target.dataset && e.target.dataset.enter;
  if (l && e.key === 'Enter') ACT.listAdd({ dataset: { l } });
});

const CHG = {
  volume: el => { S.settings.volume = +el.value; Sound.setVol(+el.value); save(); },
  tset: el => {
    const k = el.dataset.k, v = Math.max(1, Math.round(+el.value || 1)); S.settings[k] = v;
    if (!S.focus.running && k === S.focus.phase) S.focus.remaining = phaseLen(S.focus.phase);
    save(); updateTimerUI(true);
  },
  autoBreak: el => { S.settings.autoBreak = el.checked; save(); },
  pName: el => { S.personal.name = el.value.trim(); save(); },
  pJob: async el => {
    const j = CAT.jobs.find(x => x.id === el.value);
    if (j && S.personal.on && !(await guard('פתיחת קבוצות נוספות'))) { el.value = S.personal.job; return; }
    S.personal.job = el.value; if (j) S.personal.groups = [...new Set([...S.personal.groups, ...j.groups])]; save(); render(); if (j) toast('הקבוצות המתאימות נדלקו');
  },
  pGroup: async el => {
    const P = S.personal, id = el.dataset.id, g = CAT.groups.find(x => x.id === id);
    if (el.checked && P.on && !(await guard('פתיחת קבוצה נוספת'))) { el.checked = false; return; }
    P.groups = el.checked ? [...new Set([...P.groups, id])] : P.groups.filter(x => x !== id);
    if (el.checked) P.off = P.off.filter(x => !g.sites.includes(x)); save(); render();
  },
  pSite: async el => {
    const P = S.personal, id = el.dataset.g, g = CAT.groups.find(x => x.id === id), was = P.groups.includes(id);
    if (el.checked && P.on && !(await guard('פתיחת אתר נוסף'))) { el.checked = false; return; }
    if (el.checked && !was) { P.groups.push(id); P.off = [...new Set([...P.off, ...g.sites])]; } // סימון אתר אחד בקבוצה כבויה פותח רק אותו
    P.off = el.checked ? P.off.filter(x => x !== el.value) : [...new Set([...P.off, el.value])];
    if (g.sites.every(x => P.off.includes(x))) { P.groups = P.groups.filter(x => x !== id); P.off = P.off.filter(x => !g.sites.includes(x)); }
    save(); render();
  },
  profileToggle: async el => {
    const p = S.profiles.find(x => x.id === el.dataset.id);
    if (!el.checked && !(await guard('כיבוי פרופיל'))) { el.checked = true; return; }
    p.enabled = el.checked; if (!p.enabled) p.manual = false; save(); render();
  },
  ruleToggle: async el => {
    const r = S.rules.find(x => x.id === el.dataset.id);
    if (!el.checked && !(await guard('כיבוי חסימה'))) { el.checked = true; return; }
    r.enabled = el.checked; save(); render(); if (r.enabled && r.type === 'location') checkLocation();
  },
  protect: async el => {
    if (!el.checked && !(await guard('כיבוי הגנה'))) { el.checked = true; return; }
    S.settings[el.dataset.k] = el.checked; save(); if (el.dataset.k === 'imgFilter' || el.dataset.k === 'imgVideo') render();
  },
  txtSearch: async el => {
    const rank = { off: 0, mark: 1, hide: 2 };
    if (rank[el.value] < rank[S.settings.txtSearch] && !(await guard('הקלה בסינון תוצאות החיפוש'))) { el.value = S.settings.txtSearch; return; }
    S.settings.txtSearch = el.value; save();
  },
  sMethod: el => { S.strict.method = el.value; save(); render(); },
  alarmOn: el => { S.alarm.enabled = el.checked; Sound.ensure(); save(); render(); if (el.checked) toast('השעון הופעל – השאירו את האפליקציה פתוחה'); },
  alarmTime: el => { S.alarm.time = el.value; S.alarm.lastFired = ''; save(); setNextAlarm(); },
  alarmSet: el => { const k = el.dataset.k; S.alarm[k] = k === 'challenge' ? el.value : Math.max(1, +el.value); save(); render(); },
  notifyOn: el => { S.settings.notify = el.checked; save(); }
};
function setNextAlarm() { const n = $('#nextAlarm span'); if (n) n.textContent = nextAlarmText(); }
document.addEventListener('change', e => {
  const el = e.target;
  if (el.name === 'aDays') { S.alarm.days = [...document.querySelectorAll('input[name=aDays]:checked')].map(x => +x.value); save(); setNextAlarm(); return; }
  const f = CHG[el.dataset.chg]; if (f) f(el);
});
document.addEventListener('input', e => { if (e.target.dataset.find) { catFind = e.target.value; $('#catHits').innerHTML = findResults(); return; } if (e.target.dataset.chg === 'volume') CHG.volume(e.target); });

/* ---------------- main loop ---------------- */
let ticks = 0, lastDay = dayKey();
function tick() {
  ticks++;
  if (S.lock && unlockedUntil && Date.now() > unlockedUntil) { unlockedUntil = 0; if (LOCKED_VIEWS.includes(current)) { closeModal(); render(); } }
  const f = S.focus;
  if (f.running && !f.paused && Date.now() >= f.endsAt) phaseComplete();
  updateTimerUI();
  checkAlarm();
  if (ticks % 30 === 0) {
    syncExt();
    const editing = !$('#modal').hidden || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
    if (dayKey() !== lastDay) { lastDay = dayKey(); if (!editing) render(); }
    else if ((current === 'home' || current === 'rules' || current === 'profiles') && !editing && !(LOCKED_VIEWS.includes(current) && locked())) render();
  }
  if (ticks % 180 === 0) checkLocation();
}

/* ---------------- פניות למנהל המערכת ---------------- */
const ADMIN = { wa: '972542135831', show: '054-2135831' };
const TOPICS = {
  ask: ['שאלה או עזרה', 'שלום, יש לי שאלה על מגן זמן.', false],
  bug: ['משהו לא עובד', 'שלום, יש לי תקלה במגן זמן.', false],
  open: ['אתר שנחסם בטעות', 'שלום, האתר הזה נחסם במגן זמן ולדעתי הוא תקין.', true],
  leak: ['משהו שלא סונן', 'שלום, במקום הזה מגן זמן לא סינן תוכן שצריך לסנן.', true],
  add: ['להוסיף אתר למאגר', 'שלום, אשמח שתוסיף את האתר הזה למאגר של מגן זמן.', true]
};
function openContact(topic = 'ask') {
  openModal(`<div id="cForm"><div class="card-head"><span class="tile lg green">${ic('chat')}</span><div><div class="eyebrow">שאלות, תקלות ודיווחים</div><h2 style="margin:0">פנייה למנהל המערכת</h2></div></div>
    <p class="small muted">יאיר גלעדי, "המרכז לבריאות טבעית"</p>
    <div class="ctopics">${Object.entries(TOPICS).map(([k, t]) => `<label><input type="radio" name="cTopic" value="${k}" ${k === topic ? 'checked' : ''}>${t[0]}</label>`).join('')}</div>
    <label class="field" id="cSiteBox">כתובת האתר<input type="text" class="ltr" id="cSite" placeholder="example.com"></label>
    <label class="field">מה תרצו לכתוב? (לא חובה)<textarea id="cText" placeholder="כתבו כאן במילים שלכם"></textarea></label>
    <a class="btn btn-wa btn-lg" id="cSend" target="_blank" rel="noopener" style="width:100%;justify-content:center">${ic('chat')}המשך לוואטסאפ</a>
    <p class="hint" style="margin-top:8px">וואטסאפ ייפתח עם ההודעה מוכנה. היא תישלח רק כשתלחצו שם על "שליחה". להודעה מצורפים סוג הדפדפן וגרסת מגן זמן, כדי שנוכל לעזור.</p>
    <div class="cphone"><span>מעדיפים לדבר?</span><span class="cnum">${ADMIN.show}</span><button class="btn btn-sm" id="cCopy">העתקת המספר</button></div></div>`);
  const B = { chrome: 'Chrome', edge: 'Edge', opera: 'Opera', brave: 'Brave', firefox: 'Firefox', safari: 'Safari' };
  const sync = () => {
    const t = TOPICS[document.querySelector('input[name=cTopic]:checked').value], site = $('#cSite').value.trim(), text = $('#cText').value.trim(), e = Guide.env();
    $('#cSiteBox').hidden = !t[2];
    const msg = [t[1], t[2] && site && 'האתר: ' + site, text, `(${e.mobile ? 'טלפון/טאבלט' : 'מחשב'}, ${B[e.b]}, תוסף: ${extConnected ? 'מחובר ' + extVer : 'לא מחובר'})`].filter(Boolean).join('\n');
    $('#cSend').href = `https://wa.me/${ADMIN.wa}?text=${encodeURIComponent(msg)}`;
  };
  $('#cForm').oninput = sync; sync();
  $('#cCopy').onclick = () => { ACT.guideCopy({ dataset: { v: ADMIN.show }, set textContent(v) { $('#cCopy').textContent = v; } }); };
}

/* ---------------- מדריך התקנה בשפה פשוטה ---------------- */
const Guide = {
  step: 0,
  env() {
    const u = navigator.userAgent, touchMac = /Macintosh/.test(u) && navigator.maxTouchPoints > 1;
    const mobile = /Android|iPhone|iPad|iPod/.test(u) || touchMac, mac = /Macintosh/.test(u) && !touchMac;
    const b = /Firefox/.test(u) ? 'firefox' : /Edg\//.test(u) ? 'edge' : /OPR\//.test(u) ? 'opera' : navigator.brave ? 'brave' : /Chrome\//.test(u) ? 'chrome' : 'safari';
    return { mobile, mac, b };
  },
  pics: {
    zip: () => `<div class="gp"><div class="gp-file"><span>${ic('puzzle')}</span><b dir="ltr">magen-extension</b></div><div class="gp-arrow">${ic('arrowLeft')}</div><div class="gp-file folder"><span></span><b>תיקייה</b></div></div>`,
    menu: () => `<div class="gp"><div class="gp-menu"><i>פתיחה</i><i class="hit">חילוץ הכל...</i><i>העתקה</i></div></div>`,
    bar: a => `<div class="gp"><div class="gp-bar" dir="ltr">${ic('globe')}<b>${a}</b></div></div>`,
    dev: () => `<div class="gp"><div class="gp-row hit"><b>מצב מפתח</b><span class="gp-sw"></span></div></div>`,
    load: () => `<div class="gp"><span class="gp-btn hit">טעינת פריט...</span><span class="gp-btn">אריזה</span><span class="gp-btn">עדכון</span></div>`
  },
  steps() {
    const { mac, b } = this.env(), addr = (b === 'edge' || b === 'brave' || b === 'opera' ? b : 'chrome') + '://extensions';
    return [
      { t: 'מורידים את הקובץ', p: '', h: `<p>לחצו על הכפתור הכתום. קובץ בשם <b dir="ltr">magen-extension</b> יישמר במחשב, בדרך כלל בתיקייה "הורדות".</p>
          <a class="btn btn-accent btn-lg" href="magen-extension.zip" download>${ic('download')}הורדת הקובץ</a>
          <p class="g-tip">הקובץ גדול, וההורדה יכולה לקחת דקה או שתיים. חכו שתסתיים לפני שממשיכים.</p>` },
      { t: 'פותחים את הקובץ לתיקייה', p: mac ? this.pics.zip() : this.pics.menu(), h: mac
          ? `<ol class="steps"><li><span>פתחו את התיקייה "הורדות".</span></li><li><span>לחצו לחיצה כפולה על הקובץ <b dir="ltr">magen-extension</b>. תיפתח לידו תיקייה באותו שם.</span></li></ol>`
          : `<ol class="steps"><li><span>פתחו את התיקייה "הורדות" במחשב.</span></li>
             <li><span>עמדו עם העכבר על הקובץ <b dir="ltr">magen-extension</b> ולחצו על הכפתור <b>הימני</b> של העכבר.</span></li>
             <li><span>בתפריט שנפתח בחרו <b>"חילוץ הכל"</b> (או "חלץ הכל").</span></li>
             <li><span>לחצו על הכפתור "חלץ" למטה. תיפתח תיקייה חדשה.</span></li></ol>
             <p class="g-tip">לחיצה כפולה על הקובץ לא מספיקה. חשוב לבחור "חילוץ הכל".</p>`
          , w: 'אל תמחקו את התיקייה הזאת ואל תעבירו אותה למקום אחר. התוסף עובד מתוכה.' },
      { t: 'פותחים את מסך התוספים', p: this.pics.bar(addr), h: `<ol class="steps"><li><span>לחצו כאן כדי להעתיק את הכתובת: <button class="btn btn-sm btn-primary" data-act="guideCopy" data-v="${addr}">העתקת הכתובת</button></span></li>
          <li><span>בדפדפן, פתחו לשונית חדשה: לחצו על סימן הפלוס <b>+</b> למעלה, ליד הלשוניות.</span></li>
          <li><span>לחצו על השורה הארוכה למעלה (שם כותבים כתובות של אתרים), ואז לחצו יחד על המקשים <b dir="ltr">${mac ? 'Command + V' : 'Ctrl + V'}</b>.</span></li>
          <li><span>לחצו על <b>Enter</b>. ייפתח מסך של תוספים.</span></li></ol>` },
      { t: 'מדליקים את "מצב מפתח"', p: this.pics.dev(), h: `<p>במסך התוספים חפשו מתג קטן בשם <b>"מצב מפתח"</b> (באנגלית: <span dir="ltr">Developer mode</span>). ${b === 'edge' ? 'ב-Edge הוא נמצא בצד המסך.' : 'הוא נמצא למעלה, בפינת המסך.'} לחצו עליו כדי להדליק אותו.</p>
          <p class="g-tip">השם נשמע מסובך, אבל אין צורך להבין בתכנות. זה רק מאפשר להוסיף תוסף מתוך תיקייה במחשב.</p>`,
          w: 'כבר מופיע שם "מגן זמן" מפעם קודמת? לחצו בו על "הסרה" ואז המשיכו. ההגדרות שלכם באפליקציה יישמרו, ורק מדידת זמן הגלישה תתחיל מחדש.' },
      { t: 'מוסיפים את מגן זמן', p: this.pics.load(), h: `<ol class="steps"><li><span>אחרי שהדלקתם את המתג יופיעו כפתורים חדשים. לחצו על <b>"טעינת פריט"</b> (באנגלית: <span dir="ltr">Load unpacked</span>).</span></li>
          <li><span>ייפתח חלון לבחירת תיקייה. היכנסו ל"הורדות" ולחצו <b>פעם אחת</b> על התיקייה <b dir="ltr">magen-extension</b>.</span></li>
          <li><span>לחצו למטה על <b>"בחירת תיקייה"</b>.</span></li></ol>
          <p class="g-tip">הצלחתם? "מגן זמן" יופיע ברשימת התוספים עם ציור של מגן.</p>` },
      { t: 'בודקים שהכול עובד', p: '', h: `<p>לחצו על הכפתור, ואנחנו נבדוק אם התוסף מחובר.</p><button class="btn btn-accent btn-lg" data-act="guideCheck">${ic('checkCircle')}סיימתי, בדקו אותי</button>
          <p class="g-tip">אם הדפדפן יציג פעם הודעה על "תוספים במצב מפתח", סגרו אותה ב-X. אל תלחצו על כיבוי.</p>` }
    ];
  },
  frame(icon, title, body, buttons, prog = '') {
    openModal(`<div class="guide">${prog}<div class="g-head"><span class="tile lg orange">${ic(icon)}</span><h2>${title}</h2></div>${body}<div class="modal-actions">${buttons}</div></div>`);
    $('.modal-card').scrollTop = 0;
  },
  open(update) {
    const { mobile, b } = this.env(), close = `<button class="btn btn-primary" data-act="guideClose">הבנתי</button>`;
    if (mobile) return this.frame('device', 'מה אפשר לעשות בטלפון ובטאבלט?', `<p>כאן אפשר להשתמש בטיימר, בצלילים, בשעון המעורר ובמעקב.</p>
      <p><b>חסימת אתרים וסינון תמונות עובדים רק במחשב.</b> כדי להפעיל אותם, פתחו את מגן זמן במחשב, בדפדפן Chrome או Edge, ותופיע שם הדרכה צעד אחר צעד.</p>`, close);
    if (b === 'firefox' || b === 'safari') {
      const other = () => this.frame('info', 'צריך לפתוח בדפדפן אחר', `<p>בדפדפן הזה אי אפשר להוסיף כרגע את החסימה ואת סינון התמונות.</p>
        <p><b>מה עושים?</b> פתחו את מגן זמן בדפדפן <b>Chrome</b> או <b>Edge</b>. ברוב המחשבים אחד מהם כבר מותקן. תופיע שם הדרכה צעד אחר צעד.</p>`, close);
      if (b === 'safari') return other();
      ffReady ||= fetch('magen-firefox.xpi', { method: 'HEAD' }).then(r => r.ok, () => false);
      return ffReady.then(ok => ok ? this.frame('puzzle', 'מוסיפים את מגן זמן לפיירפוקס', `<ol class="steps"><li><span>לחצו על הכפתור הכתום.</span></li><li><span>בחלון שיופיע למעלה לחצו על "המשך", ואז על "הוספה".</span></li><li><span>חזרו לכאן ולחצו "סיימתי, בדקו אותי".</span></li></ol><a class="btn btn-accent btn-lg" href="magen-firefox.xpi">${ic('download')}הוספה לפיירפוקס</a>`,
        `<button class="btn btn-primary" data-act="guideCheck">סיימתי, בדקו אותי</button>`) : other());
    }
    if (extConnected && extFilter) return this.done();
    this.step = 0;
    this.frame(update ? 'zap' : 'shield', update ? 'יש גרסה חדשה של מגן זמן' : 'ברוכים הבאים למגן זמן', `
      <p>${update ? 'הגרסה החדשה מסננת גם סרטונים, קובצי PDF, מילים לא ראויות ותוצאות חיפוש, ויש בה פרופילים לפי שעות וסיסמת הורה. כדי לקבל אותה צריך להחליף את החלק הקטן שמותקן בדפדפן.' : 'כדי שמגן זמן יוכל לחסום אתרים ולטשטש תמונות, צריך להוסיף לדפדפן חלק קטן שנקרא <b>"תוסף"</b>. בלעדיו יעבדו רק הטיימר, הצלילים והשעון המעורר.'}</p>
      <ul class="g-list"><li>${ic('checkCircle')}6 שלבים קצרים, בערך 5 דקות</li><li>${ic('checkCircle')}עושים את זה פעם אחת בלבד</li><li>${ic('checkCircle')}לא צריך להבין במחשבים, נלווה אתכם בכל צעד</li></ul>`,
      `<button class="btn btn-accent btn-lg" data-act="guideStep" data-v="0">בואו נתחיל</button><button class="btn btn-quiet" data-act="guideClose">אחר כך</button>`);
  },
  show(i) {
    const all = this.steps(), s = all[this.step = Math.max(0, Math.min(all.length - 1, i))], last = this.step === all.length - 1;
    const prog = `<div class="g-prog" aria-label="שלב ${this.step + 1} מתוך ${all.length}">${all.map((_, n) => `<i class="${n <= this.step ? 'on' : ''}"></i>`).join('')}</div><div class="g-count">שלב ${this.step + 1} מתוך ${all.length}</div>`;
    this.frame(['download', 'save', 'globe', 'sliders', 'puzzle', 'checkCircle'][this.step], s.t, `${s.p}${s.h}${s.w ? `<div class="notice small">${ic('info')}<span>${s.w}</span></div>` : ''}`,
      `${last ? '' : `<button class="btn btn-primary btn-lg" data-act="guideStep" data-v="${this.step + 1}">עשיתי, הלאה</button>`}<button class="btn btn-quiet" data-act="${this.step ? 'guideStep' : 'guideOpen'}" data-v="${this.step - 1}">חזרה</button>`, prog);
  },
  done() {
    this.frame('checkCircle', 'מצוין, מגן זמן מחובר!', `<p>חסימת אתרים למבוגרים כבר פועלת, ואין צורך לעשות דבר.</p>
      ${S.settings.imgFilter ? '<p>גם טשטוש התמונות פועל.</p>' : '<p><b>רוצים שגם תמונות של נשים ותמונות לא צנועות יטושטשו?</b> לחצו על הכפתור הכתום. אפשר לשנות את זה תמיד במסך "רשימות".</p>'}
      <p class="g-tip">בכל אתר התמונות יהיו מטושטשות לרגע, עד שמגן זמן בודק אותן. זה תקין. שום זיהוי אינו מושלם, ולפעמים תהיה טעות.</p>`,
      `${S.settings.imgFilter ? '' : `<button class="btn btn-accent btn-lg" data-act="guideFilter">כן, לטשטש תמונות</button>`}<button class="btn ${S.settings.imgFilter ? 'btn-primary' : 'btn-quiet'}" data-act="guideClose">סיום</button>`);
  },
  failed() {
    this.frame('info', extConnected ? 'עדיין מותקנת הגרסה הישנה' : 'עוד לא הצלחנו להתחבר', extConnected
      ? '<p>במסך התוספים לחצו על "הסרה" ליד "מגן זמן", ואז הוסיפו שוב מהתיקייה החדשה.</p>'
      : `<p>לא נורא, זה קורה. בדקו את הדברים האלה:</p><ol class="steps">
        <li><span>האם "מגן זמן" מופיע במסך התוספים? אם לא, חזרו לשלב 5.</span></li>
        <li><span>האם המתג הקטן ליד "מגן זמן" דלוק?</span></li>
        <li><span>הופיעה הודעת שגיאה כשבחרתם תיקייה? אם רואים בתוך התיקייה עוד תיקייה בשם <b dir="ltr">magen-extension</b>, בחרו את הפנימית.</span></li>
        <li><span>האם עשיתם "חילוץ הכל"? אם לא, חזרו לשלב 2.</span></li></ol>
        <p>עדיין לא מצליחים? <a href="#" data-act="contact" data-topic="bug"><b>פנו למנהל בוואטסאפ או בטלפון</b></a>, <span dir="ltr">054-2135831</span>.</p>`,
      `<button class="btn btn-primary btn-lg" data-act="guideCheck">בדיקה חוזרת</button><button class="btn" data-act="guideStep" data-v="${extConnected ? 3 : 4}">חזרה לשלב ${extConnected ? 4 : 5}</button><button class="btn btn-quiet" data-act="guideStep" data-v="1">חזרה לשלב 2</button>`);
  },
  boot() {
    let check = false, seen = null;
    try { check = sessionStorage.getItem('mzGuideCheck'); sessionStorage.removeItem('mzGuideCheck'); seen = localStorage.getItem('mzGuideSeen'); } catch (e) { seen = 'x'; }
    const run = () => {
      if (check) return extConnected && extFilter ? this.done() : this.failed();
      const want = extConnected ? (extFilter ? null : 'update5') : 'install';
      if (!want || seen === want || seen === 'x' || this.env().mobile || S.focus.running || !$('#modal').hidden || !$('#alarmOverlay').hidden) return;
      try { localStorage.setItem('mzGuideSeen', want); } catch (e) {}
      this.open(want === 'update5');
    };
    setTimeout(() => { if ($('#gate')) Account.go = run; else run(); }, 2000); // קודם כניסה, ואחר כך ההדרכה
  }
};
Object.assign(ACT, {
  lockEdit: () => editLock(),
  forgot: () => openForgot(),
  lockNow: () => { unlockedUntil = 0; render(); toast('האזור ננעל'); },
  lockOff: async () => { if (!(await needLock('כדי לבטל את ההגנה צריך להקליד את הסיסמה.')) || !confirm('לבטל את סיסמת ההורה? כל מי שמשתמש במחשב יוכל לשנות את החסימות.')) return; S.lockPrev = S.lock.hash; S.lock = null; save(); render(); toast('סיסמת ההורה בוטלה'); },
  contact: el => openContact(el.dataset.topic),
  navMore: () => { // בטלפון ובמסך צר: כל שאר התפריט
    openModal(`<h2 style="margin-bottom:14px">תפריט</h2><div class="mgrid">${[...document.querySelectorAll('#nav .more-only')].map((b, i) => `<button class="${b.classList.contains('active') ? 'on' : ''}" data-act="navGo" data-i="${i}">${b.innerHTML}</button>`).join('')}</div>`);
  },
  navGo: el => { const b = document.querySelectorAll('#nav .more-only')[+el.dataset.i]; closeModal(true); b.click(); },
  guideOpen: () => Guide.open(extConnected && !extFilter),
  guideStep: el => Guide.show(+el.dataset.v),
  guideClose: () => closeModal(),
  guideCheck: () => { try { sessionStorage.setItem('mzGuideCheck', '1'); } catch (e) {} location.reload(); },
  guideFilter: () => { S.settings.imgFilter = true; save(); render(); closeModal(); toast('טשטוש התמונות הופעל'); },
  guideCopy: el => {
    const ok = () => { el.textContent = 'הועתק'; };
    const old = () => { const t = document.createElement('textarea'); t.value = el.dataset.v; $('#modalBody').append(t); t.select(); document.execCommand('copy'); t.remove(); ok(); };
    navigator.clipboard ? navigator.clipboard.writeText(el.dataset.v).then(ok, old) : old();
  }
});
$('#extPill').dataset.act = 'guideOpen'; $('#extPill').title = 'הדרכה לחיבור התוסף'; $('#extPill').style.cursor = 'pointer';
Guide.boot();

/* ---------------- כניסת מנהל: הקישור בתחתית ההגדרות ---------------- */
let adminLoad = null;
const loadAdmin = () => adminLoad ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'admin.js?v=' + APP_V; s.onload = () => ok(Admin.start()); s.onerror = () => { adminLoad = null; no(); }; document.body.append(s); });
ACT.eye = b => { // עין: הצגה והסתרה של מה שהוקלד
  const i = b.previousElementSibling, show = i.classList.toggle('pwshow'), t = show ? 'הסתרת הסיסמה' : 'הצגת הסיסמה';
  b.innerHTML = ic(show ? 'eyeOff' : 'eye'); b.title = t; b.setAttribute('aria-label', t); i.focus();
};
ACT.adminIn = () => loadAdmin().then(() => go('admin'), () => toast('מסך המנהל לא נטען. בדקו את האינטרנט'));

/* ---------------- boot ---------------- */
if (S.focus.running && !S.focus.paused && Date.now() >= S.focus.endsAt) {
  // the app was closed while the timer ran: close the finished phase quietly
  if (S.focus.phase === 'work') recordSession(S.settings.work);
  Object.assign(S.focus, { running: false, paused: false, phase: 'work', remaining: phaseLen('work') });
  save();
}
if (focusBlocking() && S.settings.sound !== 'none') {
  // browsers need a user gesture before playing audio
  document.addEventListener('pointerdown', () => { if (focusBlocking() && Sound.current === 'none') Sound.play(S.settings.sound); }, { once: true });
}
go(GuideBook.start() ? 'guides' : views[location.hash.slice(1)] ? location.hash.slice(1) : 'home');
setInterval(tick, 1000);
setTimeout(() => { syncExt(); checkLocation(); }, 400);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); syncExt(); } });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
