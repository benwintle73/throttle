// Flow engine and strength score. Pure logic: no DOM, so it runs in the browser and in Node tests.

export const TYPE_POINTS = 55;
export const IDEA_BONUS = 10;

export const LEVELS = [
  { min: 85, key: 'world', label: 'World class' },
  { min: 60, key: 'strong', label: 'Strong' },
  { min: 30, key: 'good', label: 'Good' },
  { min: 0, key: 'basic', label: 'Basic' },
];
export const levelFor = (score) => LEVELS.find((l) => score >= l.min);

export const toArray = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

function normalizeQuestion(q) {
  return {
    ...q,
    input: q.input || 'chips',
    multi: !!q.multi,
    section: q.section || 'details',
    options: (q.options || []).map((o) => ({ ...o, value: o.value ?? o.label })),
  };
}

// Merge core.json and a type file into one definition the app walks through.
export function buildDefinition(typeId, typesIndex, core, typeFile) {
  const meta = typesIndex.types[typeId];
  const rawTotal = typeFile.questions.reduce((s, q) => s + (q.weight || 0), 0) || 1;
  const coreQs = core.questions.map((q) => ({ ...q, points: q.weight || 0 }));
  const typeQs = typeFile.questions.map((q) => ({ ...q, points: ((q.weight || 0) / rawTotal) * TYPE_POINTS }));
  const questions = [...coreQs, ...typeQs].map(normalizeQuestion);
  return {
    id: typeId,
    meta,
    role: typeFile.role,
    outputLine: typeFile.outputLine,
    outputBy: typeFile.outputBy || null,
    direct: typeFile.direct || null,
    fixedLimits: typeFile.fixedLimits || [],
    ideaText: typeFile.ideaText || 'Describe it in a line',
    ideaHelp: typeFile.ideaHelp || 'One sentence is plenty. You can skip this.',
    ideaExamples: typeFile.ideaExamples || [],
    questions,
    byId: Object.fromEntries(questions.map((q) => [q.id, q])),
  };
}

// An answer is { kind: 'chip' | 'typed' | 'pick' | 'preset' | 'skip', values: [], text?: '', from?: qid }.
export const hasAnswer = (a) => !!a && a.kind !== 'skip' && ((a.values && a.values.length) || (a.text && a.text.trim()));

export function credit(a) {
  if (!hasAnswer(a)) return 0;
  return a.kind === 'pick' || a.kind === 'preset' ? 0.5 : 1;
}

function matches(cond, values) {
  if (Array.isArray(cond)) return values.some((v) => cond.includes(v));
  if (cond && Array.isArray(cond.not)) return !values.some((v) => cond.not.includes(v));
  return true;
}

// showIf only hides when an earlier answer clearly rules it out. Unanswered, skipped or typed answers keep it showing.
export function conditionHolds(showIf, answers) {
  if (!showIf) return true;
  return Object.entries(showIf).every(([qid, cond]) => {
    const a = answers[qid];
    if (!hasAnswer(a) || !a.values || !a.values.length) return true;
    return matches(cond, a.values);
  });
}

export const isVisible = (q, answers) => conditionHolds(q.showIf, answers);
export const visibleQuestions = (def, answers) => def.questions.filter((q) => isVisible(q, answers));

export function visibleOptions(q, answers, typeId) {
  return q.options.filter(
    (o) => conditionHolds(o.showIf, answers) && !(o.hideForTypes && o.hideForTypes.includes(typeId))
  );
}

export function pickAnswer(q) {
  return { kind: 'pick', values: toArray(q.default) };
}

// Set or clear an answer, then apply `sets` pre-fills. Pre-fills never overwrite something the user chose.
export function setAnswer(def, answers, qid, answer) {
  const next = { ...answers };
  for (const [k, a] of Object.entries(next)) {
    if (a.kind === 'preset' && a.from === qid) delete next[k];
  }
  if (answer) next[qid] = answer;
  else delete next[qid];

  if (answer && (answer.kind === 'chip' || answer.kind === 'pick')) {
    const q = def.byId[qid];
    for (const v of answer.values || []) {
      const opt = q && q.options.find((o) => o.value === v);
      if (!opt || !opt.sets) continue;
      for (const [tid, tval] of Object.entries(opt.sets)) {
        const existing = next[tid];
        if (!existing || existing.kind === 'preset') next[tid] = { kind: 'preset', values: toArray(tval), from: qid };
      }
    }
  }
  return next;
}

export function score(def, answers, idea) {
  const vis = visibleQuestions(def, answers);
  const possible = vis.reduce((s, q) => s + q.points, 0);
  const earned = vis.reduce((s, q) => s + q.points * credit(answers[q.id]), 0);
  const base = possible ? (earned / possible) * 100 : 0;
  const value = Math.min(100, Math.round(base + (idea && idea.trim() ? IDEA_BONUS : 0)));
  return { score: value, level: levelFor(value), possible, earned };
}

// Visible questions that could still earn points, biggest gain first.
export function missing(def, answers) {
  const vis = visibleQuestions(def, answers);
  const possible = vis.reduce((s, q) => s + q.points, 0) || 1;
  return vis
    .map((q) => ({ q, gain: (q.points * (1 - credit(answers[q.id]))) / possible * 100 }))
    .filter((m) => m.gain > 0.01)
    .sort((a, b) => b.gain - a.gain);
}

// How many of the biggest missing answers it would take to reach a target score.
export function answersToReach(def, answers, idea, target) {
  let current = score(def, answers, idea).score;
  if (current >= target) return 0;
  let n = 0;
  for (const m of missing(def, answers)) {
    current += m.gain;
    n += 1;
    if (Math.round(current) >= target) return n;
  }
  return n;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Guess the type from free text. Returns a type id or null.
export function guessType(text, typesIndex) {
  const t = ` ${String(text || '').toLowerCase()} `;
  let best = null;
  let bestScore = 0;
  for (const id of typesIndex.order) {
    const kws = typesIndex.types[id].keywords || [];
    let s = 0;
    for (const k of kws) {
      if (new RegExp(`\\b${escapeRe(k)}(s|es)?\\b`).test(t)) s += k.includes(' ') ? 2 : 1;
    }
    if (s > bestScore) {
      best = id;
      bestScore = s;
    }
  }
  return best;
}
