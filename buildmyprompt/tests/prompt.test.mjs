// Run with: node --test tests/
// Set UPDATE=1 to rewrite the expected prompts after a deliberate change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { cases, def, typesIndex } from './fixtures.mjs';
import { buildPrompt, DEFAULT_NOTE, ITERATE_LINE } from '../js/prompt.js';
import { score, setAnswer, visibleQuestions, visibleOptions, guessType, answersToReach, missing, levelFor } from '../js/engine.js';

for (const [type, make] of Object.entries(cases)) {
  test(`prompt: ${type}`, () => {
    const { d, state } = make();
    const out = buildPrompt(d, state);
    const file = new URL(`./expected/${type}.txt`, import.meta.url);
    if (process.env.UPDATE || !existsSync(file)) writeFileSync(file, out + '\n');
    assert.equal(out + '\n', readFileSync(file, 'utf8'));
    assert.ok(!/not specified/i.test(out));
    if (!['image'].includes(type)) assert.ok(out.startsWith(d.role));
  });
}

test('every type file loads, and weights add up to 100 with everything showing', () => {
  for (const id of typesIndex.order) {
    const d = def(id);
    const total = d.questions.reduce((s, q) => s + q.points, 0);
    assert.ok(Math.abs(total - 100) < 1e-9, `${id} totals ${total}`);
    for (const q of d.questions) {
      assert.ok(q.text && q.promptLine !== undefined || q.section === 'nextStep', `${q.id} needs text and promptLine`);
      assert.ok(q.default !== undefined, `${q.id} needs a default`);
      assert.ok(q.input === 'text' || q.options.length >= 2, `${q.id} needs options`);
    }
  }
});

test('skipped questions are left out completely', () => {
  const d = def('video');
  let a = setAnswer(d, {}, 'video.style', { kind: 'skip', values: [] });
  const out = buildPrompt(d, { idea: '', answers: a });
  assert.ok(!out.includes('Style:'));
  assert.ok(!out.includes('Details:'));
});

test('"You pick" is written as a firm default and earns half', () => {
  const d = def('video');
  const a = setAnswer(d, {}, 'video.length', { kind: 'pick', values: ['15 seconds'] });
  assert.ok(buildPrompt(d, { answers: a }).includes(`- Length: 15 seconds${DEFAULT_NOTE}`));
  const full = setAnswer(d, {}, 'video.length', { kind: 'chip', values: ['15 seconds'] });
  assert.equal(score(d, a).earned * 2, score(d, full).earned);
});

test('sets pre-fills later questions but never overwrites a choice', () => {
  const d = def('video');
  let a = setAnswer(d, {}, 'video.platform', { kind: 'chip', values: ['YouTube'] });
  assert.deepEqual(a['video.ratio'], { kind: 'preset', values: ['16:9 wide'], from: 'video.platform' });
  a = setAnswer(d, a, 'video.length', { kind: 'chip', values: ['60 seconds'] });
  a = setAnswer(d, a, 'video.platform', { kind: 'chip', values: ['TikTok'] });
  assert.deepEqual(a['video.ratio'].values, ['9:16 vertical']);
  assert.deepEqual(a['video.length'].values, ['60 seconds']);
});

test('showIf hides questions and options, and hidden ones come off the total', () => {
  const d = def('website');
  const before = visibleQuestions(d, {}).length;
  const a = setAnswer(d, {}, 'website.build', { kind: 'chip', values: ['Webflow'] });
  assert.equal(visibleQuestions(d, a).length, before - 1);
  const s = score(d, a);
  assert.ok(Math.abs(s.possible - (100 - d.byId['website.hosting'].points)) < 1e-9);

  const g = def('game');
  const ga = setAnswer(g, {}, 'game.where', { kind: 'chip', values: ['Desktop browser'] });
  assert.deepEqual(visibleOptions(g.byId['game.controls'], ga, 'game').map((o) => o.label), ['Keyboard', 'Mouse', 'Gamepad']);
  assert.ok(!visibleOptions(def('video').byId['core.limits'], {}, 'video').some((o) => o.label === 'Length or size'));
});

test('score: idea bonus, cap at 100, and levels', () => {
  const d = def('video');
  assert.equal(score(d, {}, '').score, 0);
  assert.equal(score(d, {}, 'A reel').score, 10);
  const who = setAnswer(d, {}, 'core.who', { kind: 'chip', values: ['Customers'] });
  assert.equal(score(d, who, '').score, 15);
  assert.equal(levelFor(29).label, 'Basic');
  assert.equal(levelFor(30).label, 'Good');
  assert.equal(levelFor(60).label, 'Strong');
  assert.equal(levelFor(85).label, 'World class');
  const { d: vd, state } = cases.video();
  assert.ok(score(vd, state.answers, state.idea).score <= 100);
});

test('nudge counts answers to Strong, and tips rank the biggest gaps', () => {
  const d = def('video');
  let a = setAnswer(d, {}, 'core.who', { kind: 'chip', values: ['Customers'] });
  a = setAnswer(d, a, 'core.purpose', { kind: 'chip', values: ['Inform'] });
  const n = answersToReach(d, a, 'A reel', 60);
  assert.ok(n >= 1 && n <= 5, `got ${n}`);
  assert.equal(missing(d, a)[0].q.id, 'video.platform');
});

test('guessing the type from free text', () => {
  assert.equal(guessType('A 15 second reel for our gym', typesIndex), 'video');
  assert.equal(guessType('a logo for my bakery', typesIndex), 'image');
  assert.equal(guessType('email to members about new hours', typesIndex), 'writing');
  assert.equal(guessType('landing page for the January offer', typesIndex), 'website');
  assert.equal(guessType('an app to track my workouts', typesIndex), 'app');
  assert.equal(guessType('a puzzle game for kids', typesIndex), 'game');
  assert.equal(guessType('a meal plan', typesIndex), null);
});

test('image prompts ask for the image itself, not a prompt or questions', () => {
  const { d, state } = cases.image();
  const out = buildPrompt(d, state);
  assert.ok(!out.includes(d.role));
  assert.ok(!/ask me up to 3 questions/.test(out));
  assert.ok(!/alternative/i.test(out));
  assert.ok(out.endsWith(ITERATE_LINE));
  assert.ok(!out.includes('Made with'));
});

test('video goes direct only when an AI video tool is chosen', () => {
  const d = def('video');
  const editor = setAnswer(d, {}, 'video.tool', { kind: 'chip', values: ['A human editor'] });
  assert.ok(buildPrompt(d, { answers: editor }).startsWith(d.role));
  const runway = setAnswer(d, {}, 'video.tool', { kind: 'chip', values: ['Runway'] });
  const out = buildPrompt(d, { answers: runway });
  assert.ok(!out.includes(d.role) && out.startsWith('Task:') && out.includes('Generate the video now'));
});

test('every chat prompt ends by asking to keep improving it together', () => {
  for (const type of ['writing', 'website', 'app', 'game', 'other', 'image']) {
    const { d, state } = cases[type]();
    assert.ok(buildPrompt(d, state).endsWith(ITERATE_LINE), type);
  }
  const d = def('video');
  const runway = setAnswer(d, {}, 'video.tool', { kind: 'chip', values: ['Runway'] });
  assert.ok(!buildPrompt(d, { answers: runway }).includes(ITERATE_LINE));
});

test('version number is set', async () => {
  const { APP_VERSION } = await import('../js/version.js');
  assert.match(APP_VERSION, /^\d+\.\d+(\.\d+)?$/);
});
