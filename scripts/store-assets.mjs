// Builds Ulanzi Workshop upload assets into dist/store/:
//   com.studiojin.logicpro.ulanziPlugin.zip  (plugin folder at the zip root, like marketplace plugins)
//   cover-plugin.png 1:1  (1000x1000)  Workshop plugin cover
//   cover-preset.png 2:1  (1200x600)   Workshop preset (profile) cover
//   banner-1.png     3:2  (1500x1000)  page 1 · Record & Mix
//   banner-2.png     3:2  (1500x1000)  page 3 · Synth
// Needs rsvg-convert (brew install librsvg). Run scripts/package.sh first for node_modules.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

process.env.LOGICPRO_LANG = 'en';
const R = await import('../plugin/com.studiojin.logicpro.ulanziPlugin/plugin/render.js');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PLUGIN = 'com.studiojin.logicpro.ulanziPlugin';
const OUT = path.join(ROOT, 'dist/store');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const FONT = "-apple-system, 'SF Pro Display', Helvetica, sans-serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const img = (dataUrl, x, y, size) => `<image x="${x}" y="${y}" width="${size}" height="${size}" href="${dataUrl}"/>`;
const text = (t, x, y, size, color = '#f4f4f6', weight = 700, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(t)}</text>`;

function toPng(svg, file, w, h) {
  const tmp = path.join(OUT, '_tmp.svg');
  fs.writeFileSync(tmp, svg);
  execFileSync('rsvg-convert', ['-w', String(w), '-h', String(h), '-o', path.join(OUT, file), tmp]);
  fs.rmSync(tmp);
}

// Device mock: 5x3 keys + bottom row (page arrows, 3 knobs), as on the D200X.
function device(keys, knobs, x, y, cell, gap) {
  let s = `<rect x="${x - 28}" y="${y - 28}" width="${5 * cell + 4 * gap + 56}" height="${4 * cell + 3 * gap + 56}" rx="36" fill="#0b0b0d" stroke="#2a2a31" stroke-width="3"/>`;
  keys.forEach((k, i) => { if (k) s += img(k, x + (i % 5) * (cell + gap), y + Math.floor(i / 5) * (cell + gap), cell); });
  const by = y + 3 * (cell + gap);
  s += img(R.key({ glyph: 'left', label: 'Page' }), x, by, cell) + img(R.key({ glyph: 'right', label: 'Page' }), x + cell + gap, by, cell);
  knobs.forEach((k, i) => { s += img(k, x + (2 + i) * (cell + gap), by, cell); });
  return s;
}

const C = R.COLOR;
const page1 = [
  R.key({ glyph: 'playStop', label: 'Play/Stop', active: true, color: C.play }), R.key({ glyph: 'record', label: 'Record', color: C.rec }),
  R.key({ glyph: 'toStart', label: 'To Start' }), R.key({ glyph: 'cycle', label: 'Cycle', active: true, color: C.cycle }),
  R.key({ glyph: 'click', label: 'Metronome', active: true, color: C.click }),
  R.key({ letter: 'M', label: 'Mute' }), R.key({ letter: 'S', label: 'Solo', active: true, color: C.solo }),
  R.key({ letter: 'R', label: 'Rec Arm', active: true, color: C.arm }), R.key({ glyph: 'undo', label: 'Undo' }), R.key({ glyph: 'save', label: 'Save' }),
  R.key({ glyph: 'up', label: 'Prev Track' }), R.key({ glyph: 'down', label: 'Next Track' }),
  R.info({ track: 'Synth', position: '12.3.1.1', mode: 'beats', connected: true }), null, null,
];
const knobs1 = [
  R.knob({ title: 'Jog', value: '12.3', hint: 'Press: play/stop', color: C.play }),
  R.knob({ title: 'Volume', value: '76%', hint: 'Press: mute', meter: 0.76, color: C.mix }),
  R.knob({ title: 'Pan', value: '-12', hint: 'Left ↔ Right', color: C.mix }),
];
const page3 = [
  R.bank({ num: 1, names: ['Delay', 'Cutoff', 'LFO'], active: true }), R.bank({ num: 2, names: ['Unison', 'Reverb', 'Res'], active: false }),
  R.bank({ num: 3, names: ['Gate', 'Growl'], active: false }), R.key({ letter: 'R', label: 'Rec Arm', active: true, color: C.arm }),
  R.key({ glyph: 'click', label: 'Metronome' }),
  R.key({ glyph: 'up', label: 'Prev Track' }), R.key({ glyph: 'down', label: 'Next Track' }),
  R.key({ letter: '♪', label: 'Link Synth', active: true, color: C.synth }), R.key({ letter: 'Y', label: 'Smart Ctrl', active: true, color: C.synth }),
  R.key({ glyph: 'playStop', label: 'Play/Stop' }),
  R.info({ track: 'Synth', position: '4.1.1.1', mode: 'beats', connected: true }), R.key({ letter: 'V', label: 'Plug-ins' }),
  R.key({ glyph: 'record', label: 'Record', color: C.rec }), null, null,
];
const knobs3 = [
  R.knob({ title: 'Delay', value: '24.0 %', hint: 'echo', color: C.synth, badge: 'B1' }),
  R.knob({ title: 'Cutoff', value: '68.50', hint: 'brightness', color: C.synth, badge: 'B1' }),
  R.knob({ title: 'LFO', value: '0.35', hint: 'wobble', color: C.synth, badge: 'B1' }),
];

const bg = (w, h) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d1b2e"/><stop offset="1" stop-color="#0d0d12"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>`;

// Cover 1:1 (plugin covers in the Workshop must be square)
toPng(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000">${bg(1000, 1000)}
  ${text('Logic Pro', 500, 120, 96, '#f4f4f6', 800, 'middle')}
  ${text('for Ulanzi D200X', 500, 182, 42, '#c084fc', 600, 'middle')}
  ${text('Live transport state · synth knobs with real names', 500, 236, 26, '#b9b9c4', 500, 'middle')}
  ${device(page1, knobs1, 97, 290, 150, 14)}</svg>`, 'cover-plugin.png', 1000, 1000);

// Cover 2:1 for the profile (preset) listing
toPng(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600">${bg(1200, 600)}
  ${text('Logic Pro', 70, 230, 92)}
  ${text('D200X Profile', 74, 296, 44, '#c084fc', 600)}
  ${text('Record · Mix  /  Edit · Windows  /  Synth', 76, 384, 26, '#b9b9c4', 500)}
  ${text('3 pages · needs the Logic Pro plugin', 76, 428, 26, '#b9b9c4', 500)}
  ${text('Mackie Control compatible · auto-detected', 76, 500, 22, '#7d7d8a', 500)}
  ${device(page1, knobs1, 640, 96, 96, 10)}</svg>`, 'cover-preset.png', 1200, 600);

// Banners 3:2
const banner = (title, sub, keys, knobs, file) => toPng(`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000">${bg(1500, 1000)}
  ${text(title, 750, 120, 64, '#f4f4f6', 800, 'middle')}
  ${text(sub, 750, 180, 30, '#b9b9c4', 500, 'middle')}
  ${device(keys, knobs, 340, 270, 150, 16)}</svg>`, file, 1500, 1000);
banner('Record · Mix', 'Keys light up with Logic’s state — play, cycle, solo, record arm', page1, knobs1, 'banner-1.png');
banner('Synth', 'Turn real synth parameters — names, values and plain-language hints', page3, knobs3, 'banner-2.png');

// Plugin zip with the plugin folder at its root (marketplace format)
const release = fs.readdirSync(path.join(ROOT, 'dist')).filter((n) => /^LogicPro-D200X-v[\d.]+$/.test(n)).sort().pop();
if (!release) throw new Error('Run scripts/package.sh first');
// Plain Info-ZIP archive (no macOS extras, no symlinks) — the Workshop validator rejects others.
execFileSync('zip', ['-r', '-X', '-q', path.join(OUT, `${PLUGIN}.zip`), PLUGIN, '-x', '*.DS_Store'], { cwd: path.join(ROOT, 'dist', release, 'plugin') });
console.log('store assets →', OUT, fs.readdirSync(OUT).join(', '));
