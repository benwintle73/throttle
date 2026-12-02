// Every inline <script> in the Weather page and every .js file in the folder must parse. Usage: node tools/check-weather.mjs weather-dev
import { readFileSync, readdirSync } from 'node:fs';
const dir = process.argv[2] || 'weather-dev'; let bad = 0;
const parse = (n, c) => { try { new Function(c.replace(/\bimport\(/g, 'imp(')); } catch (e) { console.error(`✗ ${n}: ${e.message}`); bad++; } };
const html = readFileSync(`${dir}/index.html`, 'utf8');
[...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].forEach((m, i) => parse(`${dir}/index.html script ${i}`, m[1]));
for (const f of readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'sw.js')) parse(`${dir}/${f}`, readFileSync(`${dir}/${f}`, 'utf8'));
if (/rain3d\.js|skyview-engine/.test(readdirSync(dir).join(' '))){ console.error('✗ a copy of the SkyView engine is in ' + dir + ': SkyView lives only in skyview360.github.io'); bad++; }
if (bad){ console.error(`checks FAILED (${bad})`); process.exit(1); } console.log(`checks passed (${dir})`);
