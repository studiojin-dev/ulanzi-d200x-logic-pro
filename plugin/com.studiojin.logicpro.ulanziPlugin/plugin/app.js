// Logic Pro for Ulanzi D200X — main service.
// Emulates a Mackie Control over a virtual MIDI port and maps D200X keys/knobs to it.
import fs from 'node:fs';
import UlanziApi, { Utils } from './plugin-common-node/index.js';
import { Mcu, NOTE } from './mcu.js';
import * as R from './render.js';
import { hintFor } from './hints.js';
import { t } from './i18n.js';

const PLUGIN_UUID = 'com.studiojin.logicpro.mcu';
const A = {
  button: `${PLUGIN_UUID}.button`,
  track: `${PLUGIN_UUID}.track`,
  info: `${PLUGIN_UUID}.info`,
  synthKey: `${PLUGIN_UUID}.synthkey`,
  knob: `${PLUGIN_UUID}.knob`,
};

// Log to <plugin>/logicpro.log (reset on start) — the host does not surface plugin stdout.
const LOG_FILE = `${Utils.getPluginPath()}/logicpro.log`;
try { fs.writeFileSync(LOG_FILE, ''); } catch (e) { /* read-only install */ }
const log = (...a) => {
  const line = `${new Date().toISOString().slice(11, 23)} ${a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`;
  try { fs.appendFileSync(LOG_FILE, line); } catch (e) { /* ignore */ }
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- transport / global buttons ----
const BUTTONS = {
  playStop: { label: t('playStop'), glyph: 'playStop', led: NOTE.play, color: R.COLOR.play },
  play: { label: t('play'), glyph: 'play', note: NOTE.play, color: R.COLOR.play },
  stop: { label: t('stop'), glyph: 'stop', note: NOTE.stop, color: R.COLOR.text },
  record: { label: t('record'), glyph: 'record', note: NOTE.record, color: R.COLOR.rec },
  cycle: { label: t('cycle'), glyph: 'cycle', note: NOTE.cycle, color: R.COLOR.cycle },
  click: { label: t('click'), glyph: 'click', note: NOTE.click, color: R.COLOR.click },
  // Logic shuttles continuously after RW/FF until Stop, so a second press stops.
  rewind: { label: t('rewind'), glyph: 'rewind', note: NOTE.rewind, color: R.COLOR.click, shuttle: true },
  forward: { label: t('forward'), glyph: 'forward', note: NOTE.forward, color: R.COLOR.click, shuttle: true },
  zoom: { label: t('zoom'), letter: 'Z', note: NOTE.zoom, color: R.COLOR.click },
  scrub: { label: t('scrub'), letter: 'S', note: NOTE.scrub, color: R.COLOR.click },
};

const TRACK_FN = {
  mute: { label: t('mute'), letter: 'M', base: NOTE.mute, color: R.COLOR.mute },
  solo: { label: t('solo'), letter: 'S', base: NOTE.solo, color: R.COLOR.solo },
  recArm: { label: t('recArm'), letter: 'R', base: NOTE.recArm, color: R.COLOR.arm },
  prev: { label: t('prevTrack'), glyph: 'up' },
  next: { label: t('nextTrack'), glyph: 'down' },
};

const SYNTH_FN = {
  bank0: { label: `${t('bank')} 1`, letter: '1', bank: 0 },
  bank1: { label: `${t('bank')} 2`, letter: '2', bank: 1 },
  bank2: { label: `${t('bank')} 3`, letter: '3', bank: 2 },
  pagePrev: { label: t('prev8'), glyph: 'bankL' },
  pageNext: { label: t('next8'), glyph: 'bankR' },
  reenter: { label: t('connectSynth'), letter: '♪' },
};

// ---- runtime state ----
const $UD = new UlanziApi();
const mcu = new Mcu(log);
const instances = new Map(); // context -> { action, settings, lastIcon }
let synthBank = 0;            // shared across all synth knobs (0..2 → params 0-2, 3-5, 6-7)
let instEdit = { active: false, strip: -1 }; // we entered Instrument edit for this strip
let lastSelected = -1;
const trackNames = Array(8).fill('');

const actionOf = (context) => ($UD.decodeContext(context) || {}).uuid || '';

function upsert(msg) {
  const context = msg.context;
  if (!context) return null;
  const prev = instances.get(context);
  const param = msg.param && Object.keys(msg.param).length ? msg.param : null;
  const inst = prev || { action: actionOf(context), settings: {}, lastIcon: '' };
  if (param) inst.settings = { ...inst.settings, ...param };
  if (!prev) log('instance', inst.action.split('.').pop(), msg.key || '', inst.settings);
  instances.set(context, inst);
  return inst;
}

// ---- mode management ----
function inInstrumentAssign() { return mcu.isOn(NOTE.assignInstrument); }

async function ensureTrackView() {
  // Pan/track view keeps strip names = track names; leave Instrument edit if needed.
  if (inInstrumentAssign() || !mcu.isOn(NOTE.assignPan)) {
    await mcu.press(NOTE.assignPan);
    instEdit = { active: false, strip: -1 };
    await wait(80);
  }
}

async function ensureSynth() {
  const sel = mcu.selectedStrip();
  if (sel < 0) return false;
  if (instEdit.active && instEdit.strip === sel && inInstrumentAssign()) return true;
  if (inInstrumentAssign()) { await mcu.press(NOTE.assignPan); await wait(120); }
  await mcu.press(NOTE.assignInstrument);
  await wait(150);
  await mcu.press(NOTE.vpotPress + sel);
  await wait(200);
  instEdit = { active: true, strip: sel };
  paramNames.fill(''); paramValues.fill('');
  refreshParamNames(true);
  return true;
}

// Parameter names/values shown on bank keys and knobs. While a V-Pot turns, Logic
// writes that parameter's long name/value across neighbouring LCD cells for ~2 s,
// so names are cached and only refreshed after the knobs have been still for a while,
// and during a turn only the turned parameter's value is updated.
const STILL_MS = 2600;
const paramNames = Array(8).fill('');
const paramValues = Array(8).fill('');
let lastRotateAt = 0;
let lastRotatedIdx = -1;
let nameRefreshTimer = null;
const turning = () => Date.now() - lastRotateAt < STILL_MS;
function refreshParamNames(force = false) {
  if (!instEdit.active) return;
  const still = force || !turning();
  for (let i = 0; i < 8; i++) {
    if (still) paramNames[i] = mcu.lcdTop(i);
    if (still || i === lastRotatedIdx) {
      const v = mcu.lcdBottom(i);
      if (v || still) paramValues[i] = v;
    }
  }
}
function noteRotation(idx = -1) {
  lastRotateAt = Date.now();
  lastRotatedIdx = idx;
  clearTimeout(nameRefreshTimer);
  nameRefreshTimer = setTimeout(() => { refreshParamNames(); renderAll(); }, STILL_MS + 100);
}

async function selectRelative(dir) {
  await ensureTrackView();
  let sel = mcu.selectedStrip();
  if (sel < 0) sel = dir > 0 ? -1 : 8;
  let target = sel + dir;
  if (target > 7) { await mcu.press(NOTE.channelRight); await wait(120); target = 7; }
  if (target < 0) { await mcu.press(NOTE.channelLeft); await wait(120); target = 0; }
  await mcu.press(NOTE.select + target);
}

// ---- rendering ----
function selectedTrackName() {
  const sel = mcu.selectedStrip();
  return sel >= 0 ? trackNames[sel] : '';
}

function iconFor(inst) {
  const s = inst.settings;
  switch (inst.action) {
    case A.button: {
      const b = BUTTONS[s.btn] || BUTTONS.playStop;
      const ledNote = b.led ?? b.note;
      const state = b.noLed ? 0 : mcu.led(ledNote);
      return R.key({ ...b, active: state > 0, blink: state === 1 });
    }
    case A.track: {
      const f = TRACK_FN[s.fn] || TRACK_FN.mute;
      const sel = mcu.selectedStrip();
      const state = f.base !== undefined && sel >= 0 ? mcu.led(f.base + sel) : 0;
      return R.key({ ...f, active: state > 0, blink: state === 1 });
    }
    case A.info: {
      const p = mcu.position();
      return R.info({ track: selectedTrackName(), position: p.text, mode: p.mode, connected: mcu.connected });
    }
    case A.synthKey: {
      const f = SYNTH_FN[s.fn] || SYNTH_FN.bank0;
      if (f.bank !== undefined) {
        // Names come from the MCU LCD and differ per instrument/preset, so show them as-is.
        const names = instEdit.active
          ? [0, 1, 2].map((k) => f.bank * 3 + k).filter((i) => i <= 7).map((i) => paramNames[i])
          : [];
        return R.bank({ num: f.bank + 1, names, active: f.bank === synthBank });
      }
      const active = s.fn === 'reenter' && instEdit.active;
      return R.key({ ...f, active, color: R.COLOR.synth });
    }
    case A.knob: return knobIcon(s);
    default: return '';
  }
}

function knobIcon(s) {
  const sel = mcu.selectedStrip();
  switch (s.fn) {
    case 'jog': return R.knob({ title: t('jog'), value: mcu.position().text.split('.').slice(0, 2).join('.'), hint: t('hintPlayStop'), color: R.COLOR.play });
    case 'volume': {
      const v = sel >= 0 ? mcu.faders[sel] / 16383 : 0;
      return R.knob({ title: t('volume'), value: sel >= 0 ? `${Math.round(v * 100)}%` : '—', hint: t('hintMute'), meter: v, color: R.COLOR.mix });
    }
    case 'pan': {
      const val = sel >= 0 && !instEdit.active ? mcu.lcdBottom(sel) : '';
      return R.knob({ title: t('pan'), value: val || '—', hint: t('hintPan'), color: R.COLOR.mix });
    }
    case 'synth': {
      const slot = Number(s.slot || 0);
      const idx = synthBank * 3 + slot;
      if (!instEdit.active) return R.knob({ title: `${t('knob')} ${slot + 1}`, value: t('turnToLink'), hint: t('selectSynthTrack'), color: R.COLOR.synth, badge: `B${synthBank + 1}` });
      if (idx > 7) return R.knob({ title: '—', value: '', hint: t('hintNextBank'), color: R.COLOR.synth, badge: `B${synthBank + 1}` });
      const name = paramNames[idx];
      return R.knob({ title: name || '—', value: paramValues[idx], hint: hintFor(name), color: R.COLOR.synth, badge: `B${synthBank + 1}` });
    }
    case 'zoomH': return R.knob({ title: t('zoomH'), value: '◀ ▶', hint: t('hintPlayStop'), color: R.COLOR.click });
    case 'zoomV': return R.knob({ title: t('zoomV'), value: '▼ ▲', hint: t('hintPlayStop'), color: R.COLOR.click });
    default: return R.knob({ title: '?', value: '' });
  }
}

function render(context) {
  const inst = instances.get(context);
  if (!inst) return;
  const icon = iconFor(inst);
  if (icon && icon !== inst.lastIcon) {
    inst.lastIcon = icon;
    $UD.setBaseDataIcon(context, icon);
  }
}
const renderAll = () => { for (const c of instances.keys()) render(c); };

// Track names are only valid on the LCD top row while not in Instrument edit.
let lastTopLogged = '';
let instOffSince = 0;
mcu.on('change', (kinds) => {
  // On (re)connect Logic may still be in Instrument mode from an earlier session:
  // return to track view so track names and our mode tracking start from a known state.
  if (kinds.has('connect')) setTimeout(() => { if (inInstrumentAssign() && !instEdit.active) ensureTrackView().then(renderAll); }, 1000);
  const top = mcu.lcd.slice(0, 56).join('');
  if (kinds.has('lcd') && top !== lastTopLogged) {
    lastTopLogged = top;
    log('lcd', instEdit.active ? 'inst' : 'track', turning() ? 'turning' : 'still', JSON.stringify(top));
  }
  if (kinds.has('lcd')) {
    if (instEdit.active) refreshParamNames();
    else if (!inInstrumentAssign() && !turning()) for (let i = 0; i < 8; i++) trackNames[i] = mcu.lcdTop(i);
  }
  // Leave synth mode only if the Instrument LED stays off (it can blink during updates).
  if (instEdit.active && !inInstrumentAssign()) {
    instOffSince = instOffSince || Date.now();
    if (Date.now() - instOffSince > 500) { log('instrument mode left'); instEdit = { active: false, strip: -1 }; instOffSince = 0; }
    else setTimeout(() => mcu.emit('change', new Set(['led'])), 550);
  } else instOffSince = 0;
  const sel = mcu.selectedStrip();
  if (sel !== lastSelected) {
    const wasSynth = instEdit.active;
    lastSelected = sel;
    if (wasSynth && sel >= 0 && sel !== instEdit.strip && !instEdit.busy) {
      instEdit.busy = true;
      ensureSynth().finally(() => { instEdit.busy = false; renderAll(); });
    }
  }
  renderAll();
});

// ---- key handlers ----
async function onKey(inst) {
  const s = inst.settings;
  if (inst.action === A.button) {
    const b = BUTTONS[s.btn] || BUTTONS.playStop;
    if (s.btn === 'playStop' || !s.btn) return mcu.press(mcu.isOn(NOTE.play) ? NOTE.stop : NOTE.play);
    if (b.shuttle && mcu.isOn(b.note)) return mcu.press(NOTE.stop);
    return mcu.press(b.note);
  }
  if (inst.action === A.track) {
    if (s.fn === 'prev') return selectRelative(-1);
    if (s.fn === 'next') return selectRelative(1);
    const f = TRACK_FN[s.fn] || TRACK_FN.mute;
    const sel = mcu.selectedStrip();
    if (sel < 0) return;
    if (instEdit.active) await ensureTrackView(); // channel buttons act on tracks only in track view
    return mcu.press(f.base + sel);
  }
  if (inst.action === A.synthKey) {
    const f = SYNTH_FN[s.fn] || SYNTH_FN.bank0;
    if (f.bank !== undefined) { synthBank = f.bank; await ensureSynth(); return renderAll(); }
    if (s.fn === 'reenter') { instEdit = { active: false, strip: -1 }; await ensureSynth(); return renderAll(); }
    if (await ensureSynth()) return mcu.press(s.fn === 'pageNext' ? NOTE.bankRight : NOTE.bankLeft);
  }
}

$UD.onKeyDown((msg) => {
  const inst = upsert(msg);
  log('keydown', inst?.action.split('.').pop(), inst?.settings);
  if (inst) onKey(inst).catch((e) => log('key error', e)).finally(() => render(msg.context));
});

// ---- knob handlers ----
const dialPress = new Map(); // context -> rotatedWhilePressed

async function onRotate(inst, dir, fast) {
  const s = inst.settings;
  const step = fast ? 4 : 1;
  const sel = mcu.selectedStrip();
  switch (s.fn) {
    case 'jog': return mcu.jog(dir * step);
    case 'volume': if (sel >= 0) mcu.moveFader(sel, dir * (fast ? 800 : 160)); return;
    case 'pan':
      await ensureTrackView();
      if (sel >= 0) mcu.vpot(sel, dir * step);
      return;
    case 'synth': {
      if (!(await ensureSynth())) return;
      const idx = synthBank * 3 + Number(s.slot || 0);
      if (idx <= 7) mcu.vpot(idx, dir * step);
      return;
    }
    case 'zoomH':
    case 'zoomV': {
      // MCU zoom mode: cursor left/right = horizontal, down/up = vertical zoom.
      if (!mcu.isOn(NOTE.zoom)) { await mcu.press(NOTE.zoom); await wait(60); }
      const note = s.fn === 'zoomH' ? (dir > 0 ? NOTE.right : NOTE.left) : (dir > 0 ? NOTE.up : NOTE.down);
      for (let i = 0; i < step; i++) await mcu.press(note, 20);
      clearTimeout(zoomTimer);
      zoomTimer = setTimeout(() => { if (mcu.isOn(NOTE.zoom)) mcu.press(NOTE.zoom); }, 1500);
      return;
    }
  }
}
let zoomTimer = null;

async function onKnobPress(inst) {
  const s = inst.settings;
  const sel = mcu.selectedStrip();
  switch (s.fn) {
    case 'jog': return mcu.press(mcu.isOn(NOTE.play) ? NOTE.stop : NOTE.play);
    case 'volume':
      if (sel < 0) return;
      if (instEdit.active) await ensureTrackView();
      return mcu.press(NOTE.mute + sel);
    case 'pan': await ensureTrackView(); if (sel >= 0) return mcu.press(NOTE.vpotPress + sel); return;
    case 'synth': synthBank = (synthBank + 1) % 3; await ensureSynth(); return renderAll();
    case 'zoomH':
    case 'zoomV': return mcu.press(mcu.isOn(NOTE.play) ? NOTE.stop : NOTE.play);
  }
}

function rotateHandler(dir, fast) {
  return (msg) => {
    const inst = upsert(msg);
    if (!inst) return;
    if (fast) dialPress.set(msg.context, true);
    log('rotate', inst.settings.fn, dir, fast ? 'fast' : '');
    if (inst.settings.fn === 'synth') noteRotation(synthBank * 3 + Number(inst.settings.slot || 0));
    else if (inst.settings.fn === 'pan') noteRotation(mcu.selectedStrip());
    onRotate(inst, dir, fast).catch((e) => log('rotate error', e));
  };
}
$UD.onDialRotateLeft(rotateHandler(-1, false));
$UD.onDialRotateRight(rotateHandler(1, false));
$UD.onDialRotateHoldLeft(rotateHandler(-1, true));
$UD.onDialRotateHoldRight(rotateHandler(1, true));
$UD.onDialDown((msg) => { upsert(msg); dialPress.set(msg.context, false); });
$UD.onDialUp((msg) => {
  const inst = upsert(msg);
  const rotated = dialPress.get(msg.context);
  dialPress.delete(msg.context);
  if (inst && rotated === false) onKnobPress(inst).catch((e) => log('press error', e)).finally(renderAll);
});

// ---- lifecycle ----
// When the synth page appears, connect to the selected track's instrument right away
// so bank keys and knobs show real parameter names without a first "dummy" turn.
let autoSynthTimer = null;
function maybeAutoSynth(inst) {
  const isSynth = inst.action === A.synthKey || (inst.action === A.knob && inst.settings.fn === 'synth');
  if (!isSynth || instEdit.active || !mcu.connected) return;
  clearTimeout(autoSynthTimer);
  autoSynthTimer = setTimeout(() => ensureSynth().then(renderAll).catch((e) => log('auto synth', e)), 300);
}
$UD.onAdd((msg) => { const i = upsert(msg); if (i) { render(msg.context); maybeAutoSynth(i); } });
$UD.onParamFromApp((msg) => { const i = upsert(msg); if (i) { i.lastIcon = ''; render(msg.context); } });
$UD.onDidReceiveSettings((msg) => { const i = upsert(msg); if (i) { i.lastIcon = ''; render(msg.context); } });
$UD.onSetActive((msg) => { const i = upsert(msg); if (i) { i.lastIcon = ''; render(msg.context); } });
$UD.onClear((msg) => {
  for (const item of msg.param || []) if (item.context) instances.delete(item.context);
});
$UD.onConnected(() => log('connected to Ulanzi Studio'));

mcu.open();
$UD.connect(PLUGIN_UUID);

// Redraw position-based icons while Logic plays (timecode arrives as many small CCs).
setInterval(() => { if (mcu.connected) for (const [c, i] of instances) if (i.action === A.info || i.settings.fn === 'jog') render(c); }, 250);

process.on('SIGTERM', () => { mcu.close(); process.exit(0); });
process.on('uncaughtException', (e) => log('uncaught', e));
