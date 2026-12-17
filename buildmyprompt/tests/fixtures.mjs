// One set of answers per type, used by prompt.test.mjs.
import { readFileSync } from 'node:fs';
import { buildDefinition, setAnswer } from '../js/engine.js';

const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url)));
export const typesIndex = load('types');
export const core = load('core');
export const def = (id) => buildDefinition(id, typesIndex, core, load(id));

const chip = (...values) => ({ kind: 'chip', values });
const typed = (text) => ({ kind: 'typed', values: [], text });
const pick = (d, id) => ({ kind: 'pick', values: [].concat(d.byId[id].default) });
const skip = { kind: 'skip', values: [] };

// Applies answers in order through setAnswer, so `sets` pre-fills happen as they would in the app.
function run(d, list) {
  let answers = {};
  for (const [id, a] of list) answers = setAnswer(d, answers, id, typeof a === 'function' ? a(d, id) : a);
  return answers;
}

export const cases = {
  video: () => {
    const d = def('video');
    return { d, state: {
      idea: "A 15-second Instagram Reel promoting our gym's January joining offer",
      answers: run(d, [
        ['core.who', typed('local adults who want to get fit in the new year')],
        ['core.purpose', typed('get people to sign up online')],
        ['core.great', chip('Premium')],
        ['core.tone', chip('Energetic', 'Friendly')],
        ['core.limits', typed('must show the gym logo at the end')],
        ['video.platform', chip('Instagram Reel')],
        ['video.style', typed('cinematic live action')],
        ['video.sound', typed('upbeat music with bold captions')],
        ['video.hook', typed('a bold question in the first 2 seconds')],
        ['video.cta', typed('"Join online today"')],
        ['video.tool', skip],
      ]),
    } };
  },
  image: () => {
    const d = def('image');
    return { d, state: {
      idea: 'A logo for a 24/7 gym called No Limits',
      answers: run(d, [
        ['core.who', chip('Local community')],
        ['core.purpose', chip('Build trust')],
        ['core.great', chip('Bold', 'Simple')],
        ['core.tone', pick],
        ['image.kind', chip('Logo')],
        ['image.style', chip('Minimal')],
        ['image.colours', typed('Black and electric blue')],
        ['image.text', typed('Headline: NO LIMITS')],
        ['image.include', chip('Logo')],
        ['image.tool', chip('Midjourney')],
      ]),
    } };
  },
  writing: () => {
    const d = def('writing');
    return { d, state: {
      idea: 'An email to members about our new 24/7 opening hours',
      answers: run(d, [
        ['core.who', chip('Customers')],
        ['core.purpose', chip('Inform')],
        ['core.great', pick],
        ['core.tone', chip('Friendly', 'Straight to the point')],
        ['core.limits', skip],
        ['writing.kind', chip('Email')],
        ['writing.length', pick],
        ['writing.points', typed('  Doors open 24/7 from 1 February\nSame price,   no lock-in  ')],
        ['writing.cta', chip('Click a link')],
        ['writing.format', chip('Plain paragraphs', 'With subject line')],
        ['writing.voice', chip('The business (we)')],
      ]),
      extras: { notes: 'Our members are mostly shift workers', reference: '' },
    } };
  },
  website: () => {
    const d = def('website');
    return { d, state: {
      idea: 'Landing page for our January joining offer',
      answers: run(d, [
        ['core.who', chip('Local community')],
        ['core.purpose', chip('Promote an offer')],
        ['core.limits', typed('Deadline: live by 28 December\nBrand colours or fonts: black and lime green')],
        ['website.kind', chip('Landing page')],
        ['website.action', chip('Join or sign up')],
        ['website.look', chip('Modern dark')],
        ['website.features', chip('Contact form', 'Reviews', 'Map')],
        ['website.build', chip('WordPress')],
        ['website.content', pick],
      ]),
    } };
  },
  app: () => {
    const d = def('app');
    return { d, state: {
      idea: 'A tracker for my weekly workouts',
      answers: run(d, [
        ['core.who', chip('Just me')],
        ['core.purpose', chip('Personal use')],
        ['core.great', chip('Simple')],
        ['core.tone', chip('Energetic')],
        ['app.kind', chip('Web app or PWA')],
        ['app.does', typed('Log each workout and show my weekly streak')],
        ['app.screens', chip('Home', 'Add or edit', 'Dashboard')],
        ['app.accounts', chip('No login')],
        ['app.data', chip('Saved on device')],
        ['app.stack', chip('Plain JS PWA')],
        ['app.offline', chip('Yes')],
      ]),
    } };
  },
  game: () => {
    const d = def('game');
    return { d, state: {
      idea: '',
      answers: run(d, [
        ['core.who', chip('Kids')],
        ['core.purpose', chip('Entertain')],
        ['game.genre', chip('Endless runner')],
        ['game.where', chip('Phone browser')],
        ['game.look', chip('Pixel art')],
        ['game.extras', { kind: 'chip', values: ['Sound effects', 'Power-ups'], text: 'A daily challenge' }],
      ]),
    } };
  },
  other: () => {
    const d = def('other');
    return { d, state: {
      idea: 'a 4-week meal plan for building muscle',
      answers: run(d, [
        ['core.who', chip('Beginners')],
        ['core.purpose', chip('Teach')],
        ['core.limits', typed('Budget: $120 a week\nMust avoid: nuts')],
        ['other.format', chip('Table')],
        ['other.depth', chip('Deep')],
        ['other.ask', chip('No')],
      ]),
    } };
  },
};
