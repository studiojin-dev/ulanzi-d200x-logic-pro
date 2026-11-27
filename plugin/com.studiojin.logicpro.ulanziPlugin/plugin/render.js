// SVG icon rendering (200x200), returned as data URLs for setBaseDataIcon.
import { t } from './i18n.js';

const S = 200;
const FONT = "-apple-system, 'SF Pro Display', 'Apple SD Gothic Neo', Helvetica, sans-serif";
const MONO = "'SF Mono', Menlo, monospace";

export const COLOR = {
  bg: '#16161a', panel: '#232329', dim: '#6b6b76', text: '#f4f4f6',
  play: '#33c26b', rec: '#ef4444', cycle: '#f5b301', click: '#4aa3ff',
  mute: '#38bdf8', solo: '#facc15', arm: '#ef4444', synth: '#c084fc', mix: '#4aa3ff',
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const doc = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${body}</svg>`;
const url = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const text = (t, x, y, size, { color = COLOR.text, weight = 700, font = FONT, anchor = 'middle' } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(t)}</text>`;

function fit(t, max, size) {
  const len = [...String(t)].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e80 ? 1.7 : 1), 0);
  return len > max ? Math.max(18, Math.floor(size * max / len)) : size;
}

// Glyphs drawn in a 200x200 box, centered around y≈82.
const GLYPH = {
  play: '<path d="M78 50 L138 82 L78 114 Z" fill="currentColor"/>',
  stop: '<rect x="72" y="52" width="60" height="60" rx="6" fill="currentColor"/>',
  playStop: '<path d="M58 52 L102 82 L58 112 Z" fill="currentColor"/><rect x="112" y="56" width="14" height="52" rx="3" fill="currentColor"/><rect x="134" y="56" width="14" height="52" rx="3" fill="currentColor"/>',
  record: '<circle cx="100" cy="82" r="32" fill="currentColor"/>',
  cycle: '<path d="M62 82 a38 30 0 0 1 76 0" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><path d="M138 82 a38 30 0 0 1 -76 0" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><path d="M126 74 L146 70 L142 92 Z" fill="currentColor"/><path d="M74 90 L54 94 L58 72 Z" fill="currentColor"/>',
  click: '<path d="M80 116 L92 48 L108 48 L120 116 Z" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path d="M100 98 L126 58" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
  rewind: '<path d="M100 82 L140 54 L140 110 Z M60 82 L100 54 L100 110 Z" fill="currentColor"/>',
  forward: '<path d="M100 82 L60 54 L60 110 Z M140 82 L100 54 L100 110 Z" fill="currentColor"/>',
  toStart: '<rect x="58" y="54" width="10" height="56" fill="currentColor"/><path d="M70 82 L140 50 L140 114 Z" fill="currentColor"/>',
  undo: '<path d="M70 70 L100 46 L100 62 C132 62 146 80 140 112 C130 92 120 86 100 86 L100 100 Z" fill="currentColor"/>',
  redo: '<path d="M130 70 L100 46 L100 62 C68 62 54 80 60 112 C70 92 80 86 100 86 L100 100 Z" fill="currentColor"/>',
  save: '<rect x="66" y="50" width="68" height="66" rx="6" fill="none" stroke="currentColor" stroke-width="8"/><rect x="82" y="50" width="36" height="20" fill="currentColor"/>',
  up: '<path d="M100 48 L136 100 L64 100 Z" fill="currentColor"/>',
  down: '<path d="M100 116 L136 64 L64 64 Z" fill="currentColor"/>',
  left: '<path d="M62 82 L118 46 L118 118 Z" fill="currentColor"/>',
  right: '<path d="M138 82 L82 46 L82 118 Z" fill="currentColor"/>',
  bankL: '<path d="M54 82 L94 54 L94 110 Z M96 82 L136 54 L136 110 Z" fill="currentColor"/>',
  bankR: '<path d="M146 82 L106 54 L106 110 Z M104 82 L64 54 L64 110 Z" fill="currentColor"/>',
  letter: null,
};

/** Generic key: glyph or big letter, label underneath, colored when active. */
export function key({ glyph, letter, label, active = false, color = COLOR.text, blink = false }) {
  const fg = active ? color : '#d4d4da';
  const bg = active ? `<rect x="0" y="0" width="${S}" height="${S}" rx="0" fill="${color}" opacity="0.16"/>` : '';
  const ring = active ? `<rect x="6" y="6" width="${S - 12}" height="${S - 12}" rx="22" fill="none" stroke="${color}" stroke-width="${blink ? 4 : 6}" ${blink ? 'stroke-dasharray="14 10"' : ''}/>` : '';
  let art = '';
  if (glyph && GLYPH[glyph]) art = `<g style="color:${fg}" color="${fg}">${GLYPH[glyph]}</g>`;
  else if (letter) art = text(letter, 100, 108, fit(letter, 3, 72), { color: fg, weight: 800 });
  return url(doc(`<rect width="${S}" height="${S}" fill="${COLOR.bg}"/>${bg}${ring}${art}${text(label, 100, 170, fit(label, 7, 30), { color: active ? COLOR.text : '#a9a9b3', weight: 600 })}`));
}

/** Synth bank key: bank number + the real parameter names its 3 knobs control. */
export function bank({ num, names, active, color = COLOR.synth }) {
  const bg = active ? `<rect width="${S}" height="${S}" fill="${color}" opacity="0.16"/><rect x="6" y="6" width="${S - 12}" height="${S - 12}" rx="22" fill="none" stroke="${color}" stroke-width="6"/>` : '';
  const rows = names.length
    ? names.map((n, i) => text(n || '—', 100, 92 + i * 38, fit(n || '—', 8, 32), { color: active ? COLOR.text : '#c4c4cc', weight: 600 })).join('')
    : text(t('connectSynth'), 100, 120, 30, { color: COLOR.dim, weight: 600 });
  return url(doc(`<rect width="${S}" height="${S}" fill="${COLOR.bg}"/>${bg}
    ${text(`${t('bank')} ${num}`, 100, 50, 30, { color, weight: 800 })}${rows}`));
}

/** Info key: track name + position. */
export function info({ track, position, mode, connected }) {
  if (!connected) {
    return url(doc(`<rect width="${S}" height="${S}" fill="${COLOR.bg}"/>${text('Logic', 100, 86, 40)}${text(t('waiting'), 100, 130, 28, { color: COLOR.dim })}`));
  }
  return url(doc(`<rect width="${S}" height="${S}" fill="${COLOR.bg}"/>
    <rect x="10" y="12" width="180" height="84" rx="14" fill="${COLOR.panel}"/>
    ${text(position, 100, 68, fit(position, 9, 36), { font: MONO, color: '#9ef0b8' })}
    ${text(mode === 'beats' ? t('barsBeats') : 'SMPTE', 100, 126, 22, { color: COLOR.dim, weight: 500 })}
    ${text(track || '—', 100, 172, fit(track || '—', 7, 36))}`));
}

/** Knob display: title, value, optional hint and a 0..1 meter. */
export function knob({ title, value, hint, meter = null, color = COLOR.mix, badge }) {
  const bar = meter === null ? '' : `<rect x="20" y="150" width="160" height="12" rx="6" fill="${COLOR.panel}"/>
    <rect x="20" y="150" width="${Math.max(6, 160 * Math.max(0, Math.min(1, meter)))}" height="12" rx="6" fill="${color}"/>`;
  // Small bank badge in the top-right corner; the title sits below it so they never overlap.
  const b = badge ? `<rect x="150" y="6" width="44" height="26" rx="8" fill="${color}"/>${text(badge, 172, 26, 18, { color: '#111' })}` : '';
  return url(doc(`<rect width="${S}" height="${S}" fill="${COLOR.bg}"/>${b}
    ${text(title, 100, badge ? 72 : 62, fit(title, 7, badge ? 34 : 38), { color })}
    ${text(value, 100, 112, fit(value, 7, 40), { font: MONO })}
    ${hint ? text(hint, 100, 186, fit(hint, 8, 24), { color: COLOR.dim, weight: 500 }) : ''}
    ${bar}`));
}
