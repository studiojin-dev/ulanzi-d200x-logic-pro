// Builds plugin resource icons and the Logic Pro D200X profile into dist/.
// Usage: node scripts/build.mjs [--deck-dir <UlanziDeck dir>] [--lang ko|en] [--device <UUID>] [--logic <app path>]
// The device UUID and Logic app path are read from this Mac unless given.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
process.env.LOGICPRO_LANG = arg('--lang') || process.env.LOGICPRO_LANG || systemLanguage();
const R = await import('../plugin/com.studiojin.logicpro.ulanziPlugin/plugin/render.js');
const { t } = await import('../plugin/com.studiojin.logicpro.ulanziPlugin/plugin/i18n.js');

function systemLanguage() {
  try { return execFileSync('defaults', ['read', '-g', 'AppleLanguages'], { encoding: 'utf8' }).match(/[a-z]{2}(?:[-_][A-Za-z]+)*/)[0]; }
  catch (e) { return 'en'; }
}

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PLUGIN_DIR = path.join(ROOT, 'plugin/com.studiojin.logicpro.ulanziPlugin');
const DECK = arg('--deck-dir') || path.join(os.homedir(), 'Library/Application Support/Ulanzi/UlanziDeck');

const MANIFEST = JSON.parse(fs.readFileSync(path.join(PLUGIN_DIR, 'manifest.json'), 'utf8'));
const PLUGIN = { Name: MANIFEST.Name, UUID: MANIFEST.UUID, Version: MANIFEST.Version };
// --export <file.ulanziDeckProfile>: a shareable profile (Workshop preset) with relative icon
// paths and no device/user-specific data, like Ulanzi's own shared profiles.
const EXPORT = arg('--export');
const DEVICE = { Model: 'D200X', UUID: arg('--device') || (EXPORT ? '0000000000000000' : findDevice()) };
const LOGIC_APP = arg('--logic') || (EXPORT ? '/Applications/Logic Pro.app' : findLogic());

// The profile is bound to one device; take the first D200X Ulanzi Studio has seen.
function findDevice() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(DECK, 'Config/device_source.json'), 'utf8'));
    const d = (cfg.Devices || []).find((x) => x.Model === 'D200X' || x.Type === 'D200X');
    if (d?.UUID) return d.UUID;
  } catch (e) { /* fall through */ }
  console.error('No D200X found in Ulanzi Studio. Connect the D200X, open Ulanzi Studio once, then run again (or pass --device <UUID>).');
  process.exit(1);
}
// Logic Pro ships as "Logic Pro.app" (one-time purchase) or "Logic Pro Creator Studio.app" (subscription).
function findLogic() {
  const apps = fs.readdirSync('/Applications').filter((n) => /^Logic Pro.*\.app$/.test(n));
  const pick = apps.find((n) => n === 'Logic Pro.app') || apps[0];
  if (!pick) console.warn('! Logic Pro not found in /Applications — the profile will not auto-switch. Pass --logic <path>.');
  return pick ? path.join('/Applications', pick) : '';
}
// Fixed ids so re-installing replaces the same profile instead of adding copies.
const PROFILE_ID = '7a1c0e52-1d2b-4c43-9a51-10c1c0de0001';
const PAGE_IDS = ['7a1c0e52-1d2b-4c43-9a51-10c1c0de0101', '7a1c0e52-1d2b-4c43-9a51-10c1c0de0102', '7a1c0e52-1d2b-4c43-9a51-10c1c0de0103'];

const decode = (dataUrl) => Buffer.from(dataUrl.split(',')[1], 'base64');
let idSeq = 0;
const actionId = (page) => `7a1c0e52-1d2b-4c43-9a51-${String(page).padStart(4, '0')}${String(++idSeq).padStart(8, '0')}`;

// ---------- plugin resources ----------
function writePluginResources() {
  const dir = path.join(PLUGIN_DIR, 'resources');
  fs.mkdirSync(dir, { recursive: true });
  const icons = {
    'plugin.svg': R.key({ letter: 'L', label: 'Logic Pro', active: true, color: R.COLOR.play }),
    'button.svg': R.key({ glyph: 'playStop', label: 'Transport' }),
    'track.svg': R.key({ letter: 'M S R', label: 'Track' }),
    'info.svg': R.info({ track: 'Track', position: '1.1.1.1', mode: 'smpte', connected: true }),
    'synthkey.svg': R.key({ letter: '♪', label: 'Synth', active: true, color: R.COLOR.synth }),
    'knob.svg': R.knob({ title: 'Knob', value: '◀ ▶', color: R.COLOR.mix }),
  };
  for (const [f, u] of Object.entries(icons)) svgToPng(decode(u), path.join(dir, f.replace(/\.svg$/, '.png')));
}

// ---------- profile ----------
const hotkeyIcon = (glyphOrLetter, label, color) =>
  R.key({ ...(glyphOrLetter.length > 3 ? { glyph: glyphOrLetter } : { letter: glyphOrLetter }), label, active: !!color, color: color || R.COLOR.text });

function svgToPng(svgBuf, pngPath) {
  const tmp = pngPath.replace(/\.png$/, '.svg');
  fs.writeFileSync(tmp, svgBuf);
  execFileSync('sips', ['-s', 'format', 'png', tmp, '--out', pngPath], { stdio: 'ignore' });
  fs.rmSync(tmp);
}

function buildPage(pageIdx, spec, outDir, finalDir) {
  const pageId = PAGE_IDS[pageIdx];
  const pageOut = path.join(outDir, 'Profiles', pageId);
  const pageFinal = path.join(finalDir, 'Profiles', pageId);
  fs.mkdirSync(path.join(pageOut, 'Images'), { recursive: true });
  fs.mkdirSync(path.join(pageOut, 'Files'), { recursive: true });
  const keypad = {}; const encoder = {};

  const image = (name, dataUrl) => {
    const rel = `Images/${name}.png`;
    svgToPng(decode(dataUrl), path.join(pageOut, rel));
    return { Icon: EXPORT ? rel : path.join(pageFinal, rel), IconRel: rel, Text: '' };
  };

  for (const [pos, k] of Object.entries(spec.keys)) {
    if (k.plugin) {
      keypad[pos] = {
        Action: `${PLUGIN.UUID}.${k.plugin}`, ActionID: actionId(pageIdx), ActionParam: k.param || {},
        LinkedTitle: true, Name: k.name, Plugin: PLUGIN, State: 0,
        ViewParam: [image(`p${pageIdx}_${pos}`, k.preview)],
      };
    } else if (k.hotkey) {
      keypad[pos] = {
        Action: 'com.ulanzi.ulanzideck.system.hotkey', ActionID: actionId(pageIdx),
        ActionParam: { Action: 'com.ulanzi.ulanzideck.system.hotkey', Hotkey: k.hotkey },
        LinkedTitle: true, Name: '快捷键', Plugin: { Name: '系统', UUID: '', Version: '1.0' }, State: 0,
        ViewParam: [image(`h${pageIdx}_${pos}`, hotkeyIcon(k.icon, k.label, k.color))],
      };
    }
  }
  // Fixed D200X slots: page arrows, the wide info window.
  const sysPage = (dir, name, png) => ({
    Action: `com.ulanzi.ulanzideck.page.${dir}`, ActionID: actionId(pageIdx), ActionParam: {}, LinkedTitle: true, Name: name,
    Plugin: { Name: '페이지', UUID: 'com.ulanzi.deck.page', Version: '1.0' },
    ViewParam: [{ Icon: EXPORT ? '' : path.join(DECK, 'System/Plugins/com.ulanzi.deck.page/Images', png), IconRel: '' }],
  });
  keypad['0_3'] = sysPage('prev', t('prevPage'), 'btn_previousPage.png');
  keypad['1_3'] = sysPage('next', t('nextPage'), 'btn_nextPage.png');
  keypad['3_2'] = {
    Action: 'com.ulanzi.ulanzideck.smallwindow.window', ActionID: actionId(pageIdx), ActionParam: { SmallViewMode: 1 },
    LinkedTitle: true, Name: '배경 설정', Plugin: {}, ViewParam: [{ Icon: '' }],
  };

  spec.knobs.forEach((param, i) => {
    const pos = `${2 + i}_3`;
    encoder[pos] = {
      Action: `${PLUGIN.UUID}.knob`, ActionID: actionId(pageIdx), ActionParam: param,
      LinkedTitle: true, Name: 'Knob', Plugin: PLUGIN, State: 0,
      ViewParam: [image(`k${pageIdx}_${pos}`, R.knob({ title: param.title, value: '', color: param.color || R.COLOR.mix }))],
    };
    delete param.title; delete param.color;
  });

  fs.writeFileSync(path.join(pageOut, 'manifest.json'), JSON.stringify({
    Controllers: [{ Actions: encoder, Type: 'Encoder' }, { Actions: keypad, Type: 'Keypad' }], Icon: '', Name: spec.name,
  }, null, 1));
  return pageId;
}

// Plugin-key preview icons (the plugin redraws them live once running).
const btn = (btnName, label, glyph, color) => ({ plugin: 'button', name: label, param: { btn: btnName }, preview: R.key({ glyph, label, color }) });
const trk = (fn, label, opts) => ({ plugin: 'track', name: label, param: { fn }, preview: R.key({ ...opts, label }) });
const syn = (fn, label, opts) => ({ plugin: 'synthkey', name: label, param: { fn }, preview: R.key({ ...opts, label, color: R.COLOR.synth }) });
const info = { plugin: 'info', name: t('info'), preview: R.info({ connected: false }) };
const hk = (hotkey, icon, label, color) => ({ hotkey, icon, label, color });

const PAGES = [
  { name: t('pageRecMix'), keys: {
      '0_0': btn('playStop', t('playStop'), 'playStop'), '1_0': btn('record', t('record'), 'record'),
      '2_0': hk('Return', 'toStart', t('toStart')), '3_0': btn('cycle', t('cycle'), 'cycle'), '4_0': btn('click', t('click'), 'click'),
      '0_1': trk('mute', t('mute'), { letter: 'M' }), '1_1': trk('solo', t('solo'), { letter: 'S' }), '2_1': trk('recArm', t('recArm'), { letter: 'R' }),
      '3_1': hk('⌘ Z', 'undo', t('undo')), '4_1': hk('⌘ S', 'save', t('save')),
      '0_2': trk('prev', t('prevTrack'), { glyph: 'up' }), '1_2': trk('next', t('nextTrack'), { glyph: 'down' }), '2_2': info },
    knobs: [{ fn: 'jog', title: t('jog') }, { fn: 'volume', title: t('volume') }, { fn: 'pan', title: t('pan') }] },
  { name: t('pageEdit'), keys: {
      '0_0': hk('⌘ Z', 'undo', t('undo')), '1_0': hk('⇧ ⌘ Z', 'redo', t('redo')), '2_0': hk('⌘ X', '✂', t('cut')),
      '3_0': hk('⌘ C', '⧉', t('copy')), '4_0': hk('⌘ V', '⎘', t('paste')),
      '0_1': hk('X', 'X', t('mixer')), '1_1': hk('E', 'E', t('editors')), '2_1': hk('I', 'I', t('inspector')),
      '3_1': hk('Y', 'Y', 'Smart Ctrl', R.COLOR.synth), '4_1': hk('B', 'B', t('browsers')),
      '0_2': hk('⌘ 4', '♪', t('pianoRoll')), '1_2': hk("⌥ '", '◆', t('marker'), R.COLOR.cycle), '2_2': hk('U', 'U', t('cycleSel'), R.COLOR.cycle) },
    knobs: [{ fn: 'zoomH', title: t('zoomH'), color: R.COLOR.click }, { fn: 'zoomV', title: t('zoomV'), color: R.COLOR.click }, { fn: 'jog', title: t('jog') }] },
  { name: t('pageSynth'), keys: {
      ...Object.fromEntries([0, 1, 2].map((b) => [`${b}_0`, { plugin: 'synthkey', name: `${t('bank')} ${b + 1}`, param: { fn: `bank${b}` },
        preview: R.bank({ num: b + 1, names: [], active: b === 0 }) }])),
      '3_0': trk('recArm', t('recArm'), { letter: 'R' }), '4_0': btn('click', t('click'), 'click'),
      '0_1': trk('prev', t('prevTrack'), { glyph: 'up' }), '1_1': trk('next', t('nextTrack'), { glyph: 'down' }),
      '2_1': syn('reenter', t('connectSynth'), { letter: '♪' }), '3_1': hk('Y', 'Y', 'Smart Ctrl', R.COLOR.synth), '4_1': btn('playStop', t('playStop'), 'playStop'),
      '0_2': info, '1_2': hk('V', 'V', t('pluginWindows')), '2_2': btn('record', t('record'), 'record') },
    knobs: [0, 1, 2].map((slot) => ({ fn: 'synth', slot, title: `${t('synth')} ${slot + 1}`, color: R.COLOR.synth })) },
];

function buildProfile() {
  const name = `${PROFILE_ID}.ulanziProfile`;
  const out = path.join(ROOT, 'dist/profile', name);
  const finalDir = path.join(DECK, 'ProfilesV2', name);
  fs.rmSync(path.join(ROOT, 'dist/profile'), { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const pages = PAGES.map((spec, i) => buildPage(i, spec, out, finalDir));
  fs.writeFileSync(path.join(out, 'icon_logic.png'), Buffer.alloc(0));
  svgToPng(decode(R.key({ letter: 'L', label: 'Logic Pro', active: true, color: R.COLOR.play })), path.join(out, 'icon_logic.png'));
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({
    App: LOGIC_APP, Device: DEVICE, Icon: 'icon_logic.png', Name: t('profileName'),
    Pages: { Current: pages[0], Pages: pages }, Version: '2.0',
  }));
  return out;
}

writePluginResources();
const built = buildProfile();
if (EXPORT) {
  // .ulanziDeckProfile = "#Version: 2\n" header + zip of the .ulanziProfile folder.
  const tmpZip = path.join(ROOT, 'dist/profile/_export.zip');
  execFileSync('zip', ['-r', '-X', '-q', tmpZip, path.basename(built), '-x', '*.DS_Store'], { cwd: path.dirname(built) });
  const target = path.resolve(EXPORT);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, Buffer.concat([Buffer.from('#Version: 2\n'), fs.readFileSync(tmpZip)]));
  fs.rmSync(tmpZip);
  console.log('exported →', target);
} else {
  console.log('profile →', built);
}
