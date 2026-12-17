// Turns answers into the seven-part prompt. Template only, no AI call.
import { visibleQuestions, hasAnswer, conditionHolds } from './engine.js';

export const DEFAULT_NOTE = ' (a sensible default; adjust if needed)';
export const ASK_LINE = 'If anything important is missing, ask me up to 3 questions before you start.';
export const ITERATE_LINE = "After the first version, ask me what to change, and keep improving it with me until I say it's done.";

export const clean = (s) =>
  String(s ?? '')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();

const endsSentence = (s) => /[.!?…"'”’]$/.test(s);
const sentence = (s) => (endsSentence(s) ? s : `${s}.`);
const lowerFirst = (s) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const capFirst = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const lines = (text) => clean(text).split('\n').map((l) => l.trim()).filter(Boolean);

// The answer as words: chips (lowercased in sentences where the question asks), then any typed text.
export function answerParts(q, a) {
  const chips = (a.values || []).map((v) => clean(v)).map((v) => (q.lowercase ? lowerFirst(v) : v));
  const typed = a.text ? lines(a.text) : [];
  return [...chips, ...typed];
}

function valueText(q, a) {
  return answerParts(q, a).join(q.input === 'text' ? '; ' : ', ');
}

const note = (q, a) => (a.kind === 'pick' && q.input !== 'text' ? DEFAULT_NOTE : '');

function promptLine(q, a) {
  if (a.values && a.values.length === 1 && !a.text) {
    const opt = q.options.find((o) => o.value === a.values[0]);
    if (opt && opt.promptLine) return opt.promptLine;
  }
  return (q.promptLine || '{value}').replace('{value}', valueText(q, a)) + note(q, a);
}

function taskLine(def, idea) {
  const text = clean(idea).replace(/\n/g, ' ');
  if (!text) return def.id === 'other' ? null : `Task: Create ${def.meta.noun}.`;
  if (/^(create|make|write|design|build|draft|plan|generate|produce|develop|help)\b/i.test(text)) return `Task: ${sentence(capFirst(text))}`;
  if (/^(a|an|the|one|some|my|our)\b/i.test(text) || /^\d/.test(text)) {
    const t = /^(A|An|The|One|Some|My|Our)\b/.test(text) ? text[0].toLowerCase() + text.slice(1) : text;
    return `Task: Create ${sentence(t)}`;
  }
  return `Task: Create ${def.meta.noun}: ${sentence(text)}`;
}

function outputLine(def, answers) {
  if (def.outputBy) {
    for (const [qid, map] of Object.entries(def.outputBy)) {
      const a = answers[qid];
      if (hasAnswer(a) && a.values) {
        const hit = a.values.find((v) => map[v]);
        if (hit) return map[hit];
      }
    }
  }
  return def.outputLine;
}

// `when` must actually match: an unanswered question means not direct.
function whenMatches(when, answers) {
  return Object.keys(when).every((qid) => hasAnswer(answers[qid]) && answers[qid].values?.length) && conditionHolds(when, answers);
}

// state: { idea, answers, extras: { notes, reference } }
export function buildPrompt(def, state) {
  const answers = state.answers || {};
  const extras = state.extras || {};
  // Direct mode: the prompt is pasted straight into an image or video tool, so it asks for the thing itself,
  // with no role, no "write me a prompt" and no questions back.
  const direct = !!def.direct && (!def.direct.when || whenMatches(def.direct.when, answers));
  const answered = visibleQuestions(def, answers)
    .filter((q) => hasAnswer(answers[q.id]))
    .filter((q) => !(direct && q.omitInDirect));
  const bySection = (s) => answered.filter((q) => q.section === s);

  const blocks = [];
  if (!direct) blocks.push([def.role]);

  const task = taskLine(def, state.idea);
  if (task) blocks.push([task]);

  blocks.push(
    [...bySection('audience'), ...bySection('purpose')].map((q) => sentence(promptLine(q, answers[q.id])))
  );

  const details = bySection('details').map((q) => `- ${promptLine(q, answers[q.id])}`);
  if (details.length) blocks.push(['Details:', ...details]);

  const tail = [];
  const style = bySection('style').flatMap((q) => {
    const a = answers[q.id];
    const parts = answerParts(q, a);
    return a.kind === 'pick' ? [parts.join(', ') + DEFAULT_NOTE] : parts;
  });
  if (style.length) tail.push(`Style and tone: ${sentence(style.join(', '))}`);

  const limits = [];
  for (const q of bySection('limits')) {
    const a = answers[q.id];
    if (q.input === 'text') limits.push(...answerParts(q, a));
    else limits.push(promptLine(q, a));
  }
  limits.push(...def.fixedLimits);
  if (limits.length === 1) tail.push(`Limits: ${sentence(limits[0])}`);
  else if (limits.length > 1) tail.push('Limits:', ...limits.map((l) => `- ${l}`));

  const notes = clean(extras.notes);
  if (notes) tail.push(`Also: ${sentence(notes.replace(/\n/g, ' '))}`);
  const ref = clean(extras.reference);
  if (ref) tail.push(`Reference: ${ref}`);
  if (tail.length) blocks.push(tail);

  if (direct) {
    blocks.push([def.direct.closing, ...(def.direct.iterate ? [ITERATE_LINE] : [])]);
    return blocks.filter((b) => b.length).map((b) => b.join('\n')).join('\n\n');
  }

  const next = bySection('nextStep').map((q) => promptLine(q, answers[q.id]));
  blocks.push([`Output: ${outputLine(def, answers)}`, next.length ? next[0] : ASK_LINE, ITERATE_LINE]);

  return blocks
    .filter((b) => b.length)
    .map((b) => b.join('\n'))
    .join('\n\n');
}
