// Screens and interaction. All logic about questions lives in engine.js; all prompt wording in prompt.js.
import {
  buildDefinition, visibleQuestions, visibleOptions, setAnswer, pickAnswer, hasAnswer,
  score, missing, answersToReach, guessType, levelFor, LEVELS, toArray,
} from './engine.js';
import { buildPrompt, clean } from './prompt.js';
import { APP_VERSION } from './version.js';

const DATA_FILES = ['types', 'core', 'video', 'image', 'writing', 'website', 'app', 'game', 'other'];
const HISTORY_KEY = 'bmp.history';
const SESSION_KEY = 'bmp.session';
const THEME_KEY = 'bmp.theme';
const HISTORY_MAX = 20;
const AUTO_ADVANCE_MS = 260;
const MAX_URL = 7000;

const $ = (sel, el = document) => el.querySelector(sel);
const view = $('#view');
const topbar = $('#topbar');
const bottombar = $('#bottombar');
const sheet = $('#sheet');
const toastEl = $('#toast');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode or full: carry on without saving */ }
  },
  remove(key) { try { localStorage.removeItem(key); } catch { /* ignore */ } },
};

const ICONS = {
  writing: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  video: '<rect x="3" y="5" width="13" height="14" rx="3"/><path d="M16 10l5-3v10l-5-3"/>',
  website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/>',
  app: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
  game: '<path d="M7 8h10a5 5 0 0 1 0 10c-1.6 0-2.4-1-3.2-2h-3.6C9.4 17 8.6 18 7 18A5 5 0 0 1 7 8z"/><path d="M8 11v4M6 13h4"/><circle cx="16" cy="12" r=".8"/><circle cx="17.5" cy="14.5" r=".8"/>',
  other: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// ---------- State ----------
const S = {
  data: null,
  defs: {},
  session: null, // { id, type, idea, answers, extras, stepId, editing }
  screen: 'home',
  confirm: null, // { text, guess }
  result: null, // { prompt, score, type, fromHistory }
  installEvent: null,
  advanceTimer: null,
};

const def = () => S.defs[S.session.type];

function newSession(type, idea = '') {
  S.session = { id: Date.now().toString(36), type, idea, answers: {}, extras: { notes: '', reference: '' }, stepId: 'idea', editing: false };
  saveSession();
}
const saveSession = () => S.session && store.set(SESSION_KEY, S.session);

function steps() {
  return ['idea', ...visibleQuestions(def(), S.session.answers).map((q) => q.id), 'extras'];
}

function currentScore() {
  return score(def(), S.session.answers, S.session.idea);
}

// ---------- Navigation ----------
function go(screen, dir = 'fade') {
  clearTimeout(S.advanceTimer);
  if (screen === 'home' && S.updateReady) return reloadForUpdate('home');
  S.screen = screen;
  render(dir);
  window.scrollTo(0, 0);
}

function goStep(stepId, dir) {
  S.session.stepId = stepId;
  saveSession();
  go('flow', dir);
}

function nextStep() {
  const list = steps();
  const i = list.indexOf(S.session.stepId);
  if (i < 0 || i >= list.length - 1) return makePrompt(true);
  goStep(list[i + 1], 'fwd');
}

function prevStep() {
  const list = steps();
  const i = list.indexOf(S.session.stepId);
  if (i <= 0) return go('home', 'back');
  goStep(list[i - 1], 'back');
}

function autoAdvance() {
  clearTimeout(S.advanceTimer);
  S.advanceTimer = setTimeout(nextStep, AUTO_ADVANCE_MS);
}

// ---------- Rendering ----------
function render(dir) {
  sheet.hidden = true;
  const screens = { home: renderHome, confirm: renderConfirm, flow: renderFlow, result: renderResult };
  (screens[S.screen] || renderHome)();
  view.classList.remove('enter-fwd', 'enter-back', 'enter-fade');
  if (dir) {
    void view.offsetWidth;
    view.classList.add(`enter-${dir}`);
  }
}

function meterHTML(sc, extra = '') {
  return `
    <div class="strength lvl-${sc.level.key}">
      <div class="strength-row">
        <span class="strength-label"><span class="lvl-text">${sc.level.label}</span><small>${sc.score}%</small></span>
        ${extra}
      </div>
      <div class="meter" role="progressbar" aria-label="Prompt strength" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${sc.score}">
        <div class="meter-fill" style="width:${sc.score}%"></div>
      </div>
    </div>`;
}

// Update the bar in place so the width animates instead of jumping.
function updateMeter() {
  if (S.screen !== 'flow') return;
  const sc = currentScore();
  const el = $('.strength', topbar);
  if (!el) return;
  LEVELS.forEach((l) => el.classList.remove(`lvl-${l.key}`));
  el.classList.add(`lvl-${sc.level.key}`);
  $('.lvl-text', el).textContent = sc.level.label;
  $('.strength-label small', el).textContent = `${sc.score}%`;
  $('.meter-fill', el).style.width = `${sc.score}%`;
  $('.meter', el).setAttribute('aria-valuenow', sc.score);
  const list = steps();
  const hint = $('.progress-hint', el);
  if (hint) hint.textContent = `Question ${list.indexOf(S.session.stepId) + 1} of ${list.length}`;
}

function renderHome() {
  topbar.hidden = true;
  bottombar.hidden = true;
  const { types, order } = { types: S.data.types.types, order: S.data.types.order };
  const history = store.get(HISTORY_KEY, []);
  const pending = store.get(SESSION_KEY, null);
  const isLight = document.documentElement.dataset.theme === 'light';
  const pendingDef = pending && S.defs[pending.type];

  view.innerHTML = `
    <div class="home-top">
      <div class="brand"><img src="icons/icon.svg" alt="">Build My Prompt</div>
      <button class="btn small ghost" data-act="install" ${S.installEvent ? '' : 'hidden'}>${icon('download')} Install</button>
      <button class="icon-btn" data-act="theme" aria-label="Switch to ${isLight ? 'dark' : 'light'} theme">${icon(isLight ? 'moon' : 'sun')}</button>
    </div>
    <h1 class="hero">What do we want to create today?</h1>
    <div class="tiles">
      ${order.map((id) => `
        <button class="tile ${id === 'other' ? 'span' : ''}" data-act="type" data-type="${id}">
          <div class="tile-icon">${icon(id)}</div>
          <div><b>${esc(types[id].label)}</b><span>${esc(types[id].sub)}</span></div>
        </button>`).join('')}
    </div>
    <form class="describe" data-form="describe">
      <input name="describe" type="text" placeholder="Or just describe it" aria-label="Or just describe it" autocomplete="off" enterkeyhint="go">
      <button class="btn primary" aria-label="Go">${icon('arrow')}</button>
    </form>
    ${pending && pendingDef && !pending.done ? `
      <div class="section-title">Carry on</div>
      <button class="row resume" data-act="resume">
        <span class="dot lvl-${score(pendingDef, pending.answers, pending.idea).level.key}"></span>
        <span class="grow"><b>${esc(pending.idea || types[pending.type].label)}</b><small>${esc(types[pending.type].label)} · ${score(pendingDef, pending.answers, pending.idea).score}%</small></span>
        ${icon('arrow')}
      </button>` : ''}
    <div class="section-title">History ${history.length ? '<button class="link-btn" data-act="clear-history">Clear</button>' : ''}</div>
    <div class="list">
      ${history.length ? history.map((h) => `
        <button class="row" data-act="history" data-id="${esc(h.id)}">
          <span class="dot lvl-${levelFor(h.score).key}"></span>
          <span class="grow"><b>${esc(h.title)}</b><small>${esc(types[h.type]?.label || '')} · ${h.score}% · ${esc(formatDate(h.at))}</small></span>
        </button>`).join('') : '<p class="empty">Your last 20 prompts will show here, saved on this device.</p>'}
    </div>
    <p class="footer-note">No account needed. Everything stays on your device.<br>Version ${APP_VERSION}</p>`;
}

function renderConfirm() {
  topbar.hidden = true;
  bottombar.hidden = true;
  const { types, order } = S.data.types;
  const { text, guess } = S.confirm;
  view.innerHTML = `
    <div class="result-head"><button class="icon-btn" data-act="home" aria-label="Back">${icon('back')}</button><h1></h1></div>
    <div class="confirm-card">
      <q>${esc(text)}</q>
      ${guess ? `
        <h1>Sounds like ${esc(types[guess].confirm)}. Right?</h1>
        <div class="stack">
          <button class="btn primary wide" data-act="type" data-type="${guess}">Yes, let's go</button>
          <button class="btn wide" data-act="show-types">No, pick another</button>
        </div>` : `<h1>What kind of thing is it?</h1><p class="q-help">Pick the closest. Your line is saved as the idea.</p>`}
    </div>
    <div class="tiles" ${guess ? 'hidden' : ''} data-el="alt-types">
      ${order.map((id) => `
        <button class="tile ${id === 'other' ? 'span' : ''}" data-act="type" data-type="${id}">
          <div class="tile-icon">${icon(id)}</div><div><b>${esc(types[id].label)}</b><span>${esc(types[id].sub)}</span></div>
        </button>`).join('')}
    </div>`;
}

function renderFlow() {
  const d = def();
  const list = steps();
  if (!list.includes(S.session.stepId)) S.session.stepId = list[0];
  const sc = currentScore();
  const idx = list.indexOf(S.session.stepId);

  topbar.hidden = false;
  topbar.innerHTML = `
    <button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button>
    ${meterHTML(sc, `<span class="progress-hint">Question ${idx + 1} of ${list.length}</span>`)}`;
  bottombar.hidden = false;
  bottombar.innerHTML = `
    <button class="btn" data-act="skip">Skip</button>
    <button class="btn primary" data-act="make">${icon('sparkle')} Make my prompt</button>`;

  const typeLabel = S.data.types.types[S.session.type].label;
  if (S.session.stepId === 'idea') return renderIdea(d, typeLabel);
  if (S.session.stepId === 'extras') return renderExtras(typeLabel);
  renderQuestion(d.byId[S.session.stepId], typeLabel);
}

function renderIdea(d, typeLabel) {
  view.innerHTML = `
    <p class="eyebrow">${esc(typeLabel)}</p>
    <h1 class="q-title">${esc(d.ideaText)}</h1>
    <p class="q-help">${esc(d.ideaHelp)}</p>
    <textarea data-input="idea" rows="3" placeholder="${esc(d.ideaExamples[0] || '')}" aria-label="${esc(d.ideaText)}">${esc(S.session.idea)}</textarea>
    <div class="examples">
      ${d.ideaExamples.map((e) => `<button class="example" data-act="example" data-val="${esc(e)}">“${esc(e)}”</button>`).join('')}
    </div>
    <div class="next-row"><button class="btn primary wide" data-act="next">Next ${icon('arrow')}</button></div>`;
}

function renderExtras(typeLabel) {
  const x = S.session.extras;
  view.innerHTML = `
    <p class="eyebrow">${esc(typeLabel)} · Optional</p>
    <h1 class="q-title">Anything else the AI should know?</h1>
    <p class="q-help">Background, must-knows, or anything you haven't said yet.</p>
    <textarea data-input="notes" rows="4" placeholder="e.g. We're a 24/7 gym, most members are shift workers" aria-label="Anything else the AI should know">${esc(x.notes)}</textarea>
    <div class="field">
      <label for="ref">Add a reference <small>(links, example text, a style you love)</small></label>
      <textarea id="ref" data-input="reference" rows="3" placeholder="Paste a link or some text">${esc(x.reference)}</textarea>
    </div>
    <div class="next-row"><button class="btn primary wide" data-act="make">${icon('sparkle')} Make my prompt</button></div>`;
}

function renderQuestion(q, typeLabel) {
  const a = S.session.answers[q.id];
  const opts = visibleOptions(q, S.session.answers, S.session.type);
  const selected = new Set(a && (a.kind === 'chip' || a.kind === 'preset') ? a.values : []);
  const isPreset = a && a.kind === 'preset';
  const isPick = a && a.kind === 'pick';
  const isText = q.input === 'text';
  const text = a && a.text ? a.text : '';
  const showOwn = isText || (!!text && a.kind !== 'pick');

  view.innerHTML = `
    <p class="eyebrow">${esc(typeLabel)}</p>
    <h1 class="q-title">${esc(q.text)}</h1>
    ${q.help ? `<p class="q-help">${esc(q.help)}</p>` : '<div style="height:14px"></div>'}
    <div class="chips" role="group" aria-label="${esc(q.text)}">
      ${opts.map((o) => `
        <button class="chip ${selected.has(o.value) ? 'on' : ''} ${selected.has(o.value) && isPreset ? 'preset' : ''}"
          data-act="opt" data-val="${esc(o.value)}" aria-pressed="${selected.has(o.value)}">
          ${o.smartPick ? '<span class="star" aria-label="Smart pick">★</span>' : ''}${esc(o.label)}
        </button>`).join('')}
      <button class="chip soft ${isPick ? 'on' : ''}" data-act="pick" aria-pressed="${!!isPick}">Not sure, you pick</button>
      ${isText ? '' : `<button class="chip soft ${showOwn ? 'on' : ''}" data-act="own">Type your own answer</button>`}
    </div>
    ${isPreset ? '<p class="note">Filled in from an earlier answer. Tap to confirm or change it.</p>' : ''}
    ${isPick ? `<p class="note">We'll go with: <b>${esc(toArray(q.default).join(', '))}</b>. The prompt says it's a sensible default.</p>` : ''}
    <div class="field" data-el="own" ${showOwn ? '' : 'hidden'}>
      <textarea data-input="own" rows="${isText ? 4 : 2}" placeholder="${esc(q.placeholder || 'Type your answer')}" aria-label="${esc(q.text)}">${esc(isPick ? '' : text)}</textarea>
      ${isText ? '' : '<div class="own-row"><button class="btn small primary" data-act="own-done">Done</button></div>'}
    </div>
    ${q.multi || isText ? `<div class="next-row"><button class="btn primary wide" data-act="next">Next ${icon('arrow')}</button></div>` : ''}`;
}

function renderResult() {
  topbar.hidden = true;
  bottombar.hidden = true;
  const r = S.result;
  const lvl = levelFor(r.score);
  const tips = r.tips || [];
  view.innerHTML = `
    <div class="result-head">
      <button class="icon-btn" data-act="${r.fromHistory ? 'home' : 'result-back'}" aria-label="Back">${icon(r.fromHistory ? 'close' : 'back')}</button>
      <h1>Your prompt</h1>
    </div>
    <div class="score-card">${meterHTML({ score: 0, level: lvl }, `<span class="progress-hint">${esc(S.data.types.types[r.type].label)}</span>`)}</div>
    <div class="prompt-card"><pre data-el="prompt">${esc(r.prompt)}</pre></div>
    <div class="actions">
      <button class="btn primary span" data-act="copy">${icon('copy')} <span>Copy</span></button>
      <a class="btn" data-act="open" data-tool="claude" href="${esc(toolLink('claude', r.prompt))}" target="_blank" rel="noopener">${icon('external')} Open in Claude</a>
      <a class="btn" data-act="open" data-tool="chatgpt" href="${esc(toolLink('chatgpt', r.prompt))}" target="_blank" rel="noopener">${icon('external')} Open in ChatGPT</a>
      <button class="btn" data-act="edit">${icon('edit')} Edit answers</button>
      <button class="btn" data-act="new">${icon('plus')} Start new</button>
    </div>
    ${tips.length ? `
      <div class="section-title">Make it stronger</div>
      <div class="list tips">
        ${tips.map((t) => `<button class="row tip-btn" data-act="tip" data-q="${esc(t.id)}"><span class="grow"><b>${esc(t.text)}</b></span><span class="plus">+${t.gain}%</span></button>`).join('')}
      </div>` : ''}`;
  // Animate the score bar from zero.
  const sc = { score: r.score, level: lvl };
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const fill = $('.meter-fill', view);
    if (fill) fill.style.width = `${sc.score}%`;
    const small = $('.strength-label small', view);
    if (small) small.textContent = `${sc.score}%`;
  }));
}

// ---------- Prompt and history ----------
function tipsFor(d, answers, idea) {
  const now = score(d, answers, idea);
  if (now.score >= 100) return [];
  return missing(d, answers).slice(0, 3).map((m) => {
    const after = Math.min(100, Math.round(now.score + m.gain));
    const lvl = levelFor(after);
    const text = lvl.key !== now.level.key ? `Add ${m.q.tip} to lift this to ${lvl.label}` : `Add ${m.q.tip} for a stronger prompt`;
    return { id: m.q.id, text: text.charAt(0).toUpperCase() + text.slice(1), gain: Math.max(1, Math.round(m.gain)) };
  });
}

function makePrompt(force = false) {
  const d = def();
  const sc = currentScore();
  if (!force && sc.score < 60) return showNudge(answersToReach(d, S.session.answers, S.session.idea, 60));
  const prompt = buildPrompt(d, S.session);
  S.session.done = true;
  saveSession();
  S.result = { prompt, score: sc.score, type: S.session.type, tips: tipsFor(d, S.session.answers, S.session.idea), fromHistory: false };
  saveHistory(prompt, sc.score);
  go('result', 'fwd');
}

function saveHistory(prompt, sc) {
  const s = S.session;
  const title = clean(s.idea).replace(/\n/g, ' ') || `${S.data.types.types[s.type].label} prompt`;
  const item = { id: s.id, type: s.type, title, prompt, score: sc, at: Date.now(), idea: s.idea, answers: s.answers, extras: s.extras };
  const list = store.get(HISTORY_KEY, []).filter((h) => h.id !== s.id);
  list.unshift(item);
  store.set(HISTORY_KEY, list.slice(0, HISTORY_MAX));
}

function openHistory(id) {
  const h = store.get(HISTORY_KEY, []).find((x) => x.id === id);
  if (!h || !S.defs[h.type]) return;
  S.session = { id: h.id, type: h.type, idea: h.idea || '', answers: h.answers || {}, extras: h.extras || { notes: '', reference: '' }, stepId: 'idea', editing: false };
  S.result = { prompt: h.prompt, score: h.score, type: h.type, tips: tipsFor(S.defs[h.type], S.session.answers, S.session.idea), fromHistory: true };
  go('result', 'fwd');
}

function showNudge(n) {
  const words = ['', 'One more answer', 'Two more answers', 'Three more answers'];
  const lead = words[n] || 'A few more answers';
  sheet.innerHTML = `
    <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="nudge-title">
      <h2 id="nudge-title">${lead} would make this Strong</h2>
      <p>It's your call. You can always come back and add more.</p>
      <div class="stack">
        <button class="btn primary wide" data-act="keep-going">Keep going</button>
        <button class="btn wide" data-act="make-now">Make it now</button>
      </div>
    </div>`;
  sheet.hidden = false;
  $('[data-act="keep-going"]', sheet).focus();
}

// ---------- Result actions ----------
function toolLink(tool, prompt) {
  const base = tool === 'claude' ? 'https://claude.ai/new' : 'https://chatgpt.com/';
  const url = `${base}?q=${encodeURIComponent(prompt)}`;
  return url.length > MAX_URL ? base : url;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function formatDate(ts) {
  const d = new Date(ts);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

// ---------- Answer handling ----------
function setAns(qid, answer) {
  S.session.answers = setAnswer(def(), S.session.answers, qid, answer);
  saveSession();
}

function rerenderQuestion() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

function onOption(btn) {
  const q = def().byId[S.session.stepId];
  const opt = q.options.find((o) => o.value === btn.dataset.val);
  const a = S.session.answers[q.id];

  if (opt && opt.prefill) {
    // Detail chips open the text box with a starter, e.g. "Budget: ".
    const box = $('[data-el="own"]', view);
    const ta = $('[data-input="own"]', view);
    box.hidden = false;
    const cur = ta.value.replace(/\s+$/, '');
    ta.value = cur ? `${cur}\n${opt.prefill}` : opt.prefill;
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
    if (q.input === 'text') saveTyped(q, ta.value);
    return;
  }

  if (q.multi) {
    const values = new Set(a && (a.kind === 'chip' || a.kind === 'preset') ? a.values : []);
    if (values.has(opt.value)) values.delete(opt.value);
    else values.add(opt.value);
    const text = a && a.kind !== 'pick' ? a.text : '';
    const list = q.options.map((o) => o.value).filter((v) => values.has(v));
    setAns(q.id, list.length || text ? { kind: list.length ? 'chip' : 'typed', values: list, text } : null);
    rerenderQuestion();
    updateMeter();
    return;
  }

  setAns(q.id, { kind: 'chip', values: [opt.value] });
  rerenderQuestion();
  updateMeter();
  autoAdvance();
}

function saveTyped(q, raw) {
  const text = clean(raw);
  const a = S.session.answers[q.id];
  if (q.multi) {
    const values = a && a.kind === 'chip' ? a.values : [];
    setAns(q.id, values.length || text ? { kind: values.length ? 'chip' : 'typed', values, text } : null);
  } else {
    setAns(q.id, text ? { kind: 'typed', values: [], text } : (a && a.kind === 'typed' ? null : a));
  }
  updateMeter();
}

// ---------- Events ----------
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const q = S.session && S.screen === 'flow' ? def().byId[S.session.stepId] : null;

  switch (act) {
    case 'type': {
      const idea = S.screen === 'confirm' ? S.confirm.text : '';
      newSession(el.dataset.type, idea);
      go('flow', 'fwd');
      break;
    }
    case 'show-types':
      $('[data-el="alt-types"]', view).hidden = false;
      $('[data-el="alt-types"]', view).scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    case 'home':
      go('home', 'back');
      break;
    case 'resume':
      S.session = store.get(SESSION_KEY, null);
      if (S.session && S.defs[S.session.type]) go('flow', 'fwd');
      break;
    case 'history':
      openHistory(el.dataset.id);
      break;
    case 'clear-history':
      store.remove(HISTORY_KEY);
      render();
      break;
    case 'theme': {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      $('meta[name="theme-color"]').setAttribute('content', next === 'light' ? '#f6f6fa' : '#0c0d12');
      try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
      render();
      break;
    }
    case 'install':
      if (S.installEvent) {
        S.installEvent.prompt();
        await S.installEvent.userChoice.catch(() => null);
        S.installEvent = null;
        render();
      }
      break;
    case 'back':
      prevStep();
      break;
    case 'skip':
      if (q) setAns(q.id, { kind: 'skip', values: [] });
      nextStep();
      break;
    case 'next':
      if (q) {
        const ta = $('[data-input="own"]', view);
        if (ta && !ta.closest('[hidden]')) saveTyped(q, ta.value);
      }
      nextStep();
      break;
    case 'make':
      makePrompt(false);
      break;
    case 'keep-going':
      sheet.hidden = true;
      break;
    case 'make-now':
      sheet.hidden = true;
      makePrompt(true);
      break;
    case 'example': {
      const ta = $('[data-input="idea"]', view);
      ta.value = el.dataset.val;
      S.session.idea = el.dataset.val;
      saveSession();
      updateMeter();
      ta.focus();
      break;
    }
    case 'opt':
      onOption(el);
      break;
    case 'pick':
      setAns(q.id, pickAnswer(q));
      rerenderQuestion();
      updateMeter();
      autoAdvance();
      break;
    case 'own': {
      const box = $('[data-el="own"]', view);
      box.hidden = false;
      el.classList.add('on');
      $('textarea', box).focus();
      break;
    }
    case 'own-done': {
      const ta = $('[data-input="own"]', view);
      saveTyped(q, ta.value);
      if (!q.multi && clean(ta.value)) nextStep();
      else rerenderQuestion();
      break;
    }
    case 'copy': {
      const ok = await copyText(S.result.prompt);
      const label = $('span', el);
      if (ok) {
        el.classList.add('copied');
        el.innerHTML = `${icon('check')} <span>Copied</span>`;
        setTimeout(() => { el.classList.remove('copied'); el.innerHTML = `${icon('copy')} <span>Copy</span>`; }, 2000);
      } else {
        if (label) label.textContent = 'Copy';
        selectPrompt();
        toast('Select the prompt and copy it');
      }
      break;
    }
    case 'open': {
      // The link opens by itself; copy at the same time as a fallback.
      const ok = await copyText(S.result.prompt);
      const full = toolLink(el.dataset.tool, S.result.prompt);
      if (!full.includes('?q=')) toast(ok ? 'Prompt copied. Paste it in.' : 'Prompt too long for a link. Copy it, then paste it in.');
      else if (ok) toast('Prompt copied too, just in case');
      break;
    }
    case 'edit':
      S.session.editing = true;
      S.session.stepId = 'idea';
      saveSession();
      go('flow', 'back');
      break;
    case 'tip':
      S.session.editing = true;
      goStep(el.dataset.q, 'back');
      break;
    case 'result-back':
      goStep(steps().slice(-1)[0], 'back');
      break;
    case 'new':
      store.remove(SESSION_KEY);
      S.session = null;
      go('home', 'back');
      break;
    default:
      break;
  }
});

function selectPrompt() {
  const pre = $('[data-el="prompt"]', view);
  if (!pre) return;
  const range = document.createRange();
  range.selectNodeContents(pre);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-input]');
  if (!el || !S.session) return;
  const kind = el.dataset.input;
  if (kind === 'idea') {
    S.session.idea = el.value;
    saveSession();
    updateMeter();
  } else if (kind === 'notes' || kind === 'reference') {
    S.session.extras[kind] = el.value;
    saveSession();
  } else if (kind === 'own') {
    const q = def().byId[S.session.stepId];
    if (q.input === 'text') saveTyped(q, el.value);
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-form="describe"]');
  if (!form) return;
  e.preventDefault();
  const text = clean(form.elements.describe.value);
  if (!text) return form.elements.describe.focus();
  S.confirm = { text, guess: guessType(text, S.data.types) };
  go('confirm', 'fwd');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sheet.hidden) sheet.hidden = true;
  if (e.key === 'Enter' && !e.shiftKey && e.target.matches('[data-input="own"]')) {
    const q = S.session && def().byId[S.session.stepId];
    if (q && q.input !== 'text') {
      e.preventDefault();
      $('[data-act="own-done"]', view)?.click();
    }
  }
});

sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.hidden = true; });

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  S.installEvent = e;
  if (S.screen === 'home') render();
});

// ---------- Start ----------
async function loadData() {
  const entries = await Promise.all(
    DATA_FILES.map((f) => fetch(`data/${f}.json`, { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${f}.json`);
      return r.json();
    }).then((j) => [f, j]))
  );
  const files = Object.fromEntries(entries);
  S.data = { types: files.types, core: files.core };
  for (const id of files.types.order) S.defs[id] = buildDefinition(id, files.types, files.core, files[id]);
}

async function start() {
  try {
    await loadData();
  } catch (err) {
    view.innerHTML = `<h1 class="q-title">Couldn't load the questions</h1><p class="q-help">${esc(err.message)}. Check your connection and refresh.</p>`;
    return;
  }
  resumeAfterUpdate() || render('fade');
  announceUpdate();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => { /* not available here (e.g. inside a sandboxed preview) */ });
  }
  setTimeout(checkForUpdate, 3000);
  setInterval(checkForUpdate, 30 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate(true);
  });
}

// ---------- Automatic updates ----------
// Phones ask for js/version.js now and then. When it's newer than the running app, the app reloads itself:
// straight away on the home screen or when reopened, otherwise as soon as the person goes back home.
async function checkForUpdate(justOpened = false) {
  if (location.protocol === 'file:') return;
  let latest;
  try {
    const text = await (await fetch(`js/version.js?t=${Date.now()}`, { cache: 'no-store' })).text();
    latest = (text.match(/APP_VERSION\s*=\s*'([^']+)'/) || [])[1];
  } catch { return; }
  if (!latest || latest === APP_VERSION) return;
  S.updateReady = true;
  if (justOpened || S.screen === 'home' || S.screen === 'result') reloadForUpdate(S.screen);
}

function reloadForUpdate(screen) {
  try { sessionStorage.setItem('bmp.resume', S.session && screen !== 'home' ? screen : ''); } catch { /* ignore */ }
  location.reload();
}

// After an update reload, put the person back where they were.
function resumeAfterUpdate() {
  let screen = '';
  try { screen = sessionStorage.getItem('bmp.resume') || ''; sessionStorage.removeItem('bmp.resume'); } catch { return false; }
  const pending = store.get(SESSION_KEY, null);
  if (!screen || !pending || !S.defs[pending.type]) return false;
  S.session = pending;
  if (screen === 'result') makePrompt(true);
  else go('flow', 'fade');
  return true;
}

function announceUpdate() {
  let seen = null;
  try { seen = localStorage.getItem('bmp.version'); localStorage.setItem('bmp.version', APP_VERSION); } catch { return; }
  if (seen && seen !== APP_VERSION) toast(`Updated to version ${APP_VERSION}`);
}

start();
