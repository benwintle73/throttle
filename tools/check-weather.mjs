// Every inline <script> in the Weather page and every .js file in the folder must parse. Usage: node tools/check-weather.mjs weather-dev
import { readFileSync, readdirSync } from 'node:fs';
const dir = process.argv[2] || 'weather-dev'; let bad = 0;
const parse = (n, c) => { try { new Function(c.replace(/\bimport\(/g, 'imp(')); } catch (e) { console.error(`✗ ${n}: ${e.message}`); bad++; } };
const html = readFileSync(`${dir}/index.html`, 'utf8');
[...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].forEach((m, i) => parse(`${dir}/index.html script ${i}`, m[1]));
for (const f of readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'sw.js')) parse(`${dir}/${f}`, readFileSync(`${dir}/${f}`, 'utf8'));
if (/rain3d\.js|skyview-engine/.test(readdirSync(dir).join(' '))){ console.error('✗ a copy of the SkyView engine is in ' + dir + ': SkyView lives only in skyview360.github.io'); bad++; }
// the update checker reads the version from the page: exactly one "const APP_VERSION = '…'" and the checker's patterns intact (otherwise the app reloads in a loop)
if ((html.match(/^const APP_VERSION = '[^']+'/gm) || []).length !== 1){ console.error('✗ expected exactly one "const APP_VERSION = ..." line'); bad++; }
if ((html.match(/t\.match\(\/APP_VERSION = '\(/g) || []).length < 2){ console.error('✗ the update checker\'s APP_VERSION pattern is broken (would reload in a loop)'); bad++; }
if (bad){ console.error(`checks FAILED (${bad})`); process.exit(1); } console.log(`checks passed (${dir})`);
