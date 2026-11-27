// Mackie Control Universal (MCU) emulation over a virtual MIDI port.
// Logic Pro detects the port automatically (device query 0x00 / version 0x13)
// and then streams LED, LCD, timecode and fader state back to us.
import { EventEmitter } from 'node:events';
import easymidi from 'easymidi';

export const PORT_NAME = 'Ulanzi Logic MCU';
const SERIAL = [0x55, 0x4c, 0x5a, 0x30, 0x30, 0x30, 0x31]; // "ULZ0001"

// MCU note numbers (buttons and LEDs share the same numbers).
export const NOTE = {
  recArm: 0x00, solo: 0x08, mute: 0x10, select: 0x18, vpotPress: 0x20,
  assignTrack: 0x28, assignSend: 0x29, assignPan: 0x2a, assignPlugin: 0x2b, assignEq: 0x2c, assignInstrument: 0x2d,
  bankLeft: 0x2e, bankRight: 0x2f, channelLeft: 0x30, channelRight: 0x31, flip: 0x32, global: 0x33,
  nameValue: 0x34, smpteBeats: 0x35,
  shift: 0x46, option: 0x47, control: 0x48, cmdAlt: 0x49,
  save: 0x50, undo: 0x51, cancel: 0x52, enter: 0x53, marker: 0x54, nudge: 0x55,
  cycle: 0x56, drop: 0x57, replace: 0x58, click: 0x59, soloGlobal: 0x5a,
  rewind: 0x5b, forward: 0x5c, stop: 0x5d, play: 0x5e, record: 0x5f,
  up: 0x60, down: 0x61, left: 0x62, right: 0x63, zoom: 0x64, scrub: 0x65,
  faderTouch: 0x68,
};

const CC = { vpot: 0x10, jog: 0x3c, timecode: 0x40 };

function decodeSegment(v) {
  const c = v & 0x3f;
  return String.fromCharCode(c < 0x20 ? c + 0x40 : c);
}

export class Mcu extends EventEmitter {
  constructor(log = () => {}) {
    super();
    this.log = log;
    this.leds = new Uint8Array(128); // 0 off, 1 blink, 2 on
    this.lcd = Array(112).fill(' ');
    this.digits = Array(10).fill(' '); // index 0 = rightmost digit
    this.faders = Array(9).fill(0);    // 14-bit, 8 = master
    this.vpotRing = Array(8).fill(0);
    this.connected = false;
    this._emitTimer = null;
  }

  open() {
    this.out = new easymidi.Output(PORT_NAME, true);
    this.inp = new easymidi.Input(PORT_NAME, true);
    this.inp.on('sysex', (m) => this._onSysex(m.bytes));
    this.inp.on('noteon', ({ note, velocity }) => {
      this.leds[note] = velocity === 127 ? 2 : velocity === 1 ? 1 : 0;
      this._changed('led');
    });
    this.inp.on('cc', ({ controller, value }) => {
      if (controller >= CC.timecode && controller < CC.timecode + 10) {
        this.digits[controller - CC.timecode] = decodeSegment(value);
        this._changed('time');
      } else if (controller >= 0x30 && controller < 0x38) {
        this.vpotRing[controller - 0x30] = value;
        this._changed('ring');
      }
    });
    this.inp.on('pitch', ({ value, channel }) => {
      if (channel < 9) { this.faders[channel] = value; this._changed('fader'); }
    });
    this.log(`virtual MIDI port "${PORT_NAME}" open`);
  }

  close() {
    try { this.inp?.close(); this.out?.close(); } catch (e) { /* ignore */ }
  }

  _sysex(body) { this.out.send('sysex', [0xf0, 0x00, 0x00, 0x66, 0x14, ...body, 0xf7]); }

  _onSysex(b) {
    if (b[1] !== 0x00 || b[2] !== 0x00 || b[3] !== 0x66 || b[4] !== 0x14) return;
    const cmd = b[5];
    if (cmd === 0x00) {
      this._sysex([0x01, ...SERIAL, 0x01, 0x02, 0x03, 0x04]);
    } else if (cmd === 0x02) {
      this._sysex([0x03, ...SERIAL]);
    } else if (cmd === 0x13) {
      this._sysex([0x14, 0x56, 0x31, 0x2e, 0x30, 0x32]); // "V1.02"
    } else if (cmd === 0x12) {
      const off = b[6];
      for (let i = 7; i < b.length - 1; i++) this.lcd[off + i - 7] = String.fromCharCode(b[i]);
      this._changed('lcd');
    }
    // Any host command after the query/version phase means Logic is driving us.
    if (cmd !== 0x00 && cmd !== 0x13 && !this.connected) {
      this.connected = true; this.log('Logic connected'); this._changed('connect');
    }
  }

  // Coalesce bursts of MIDI feedback into one 'change' event per ~40 ms.
  _changed(kind) {
    this._kinds = (this._kinds || new Set()).add(kind);
    if (this._emitTimer) return;
    this._emitTimer = setTimeout(() => {
      const kinds = this._kinds; this._kinds = null; this._emitTimer = null;
      this.emit('change', kinds);
    }, 40);
  }

  // ---- output helpers ----
  noteDown(note) { this.out?.send('noteon', { note, velocity: 127, channel: 0 }); }
  noteUp(note) { this.out?.send('noteon', { note, velocity: 0, channel: 0 }); }
  press(note, holdMs = 40) {
    this.noteDown(note);
    return new Promise((r) => setTimeout(() => { this.noteUp(note); r(); }, holdMs));
  }
  async pressWith(modifier, note) {
    this.noteDown(modifier);
    await this.press(note);
    this.noteUp(modifier);
  }
  vpot(strip, delta) {
    const n = Math.max(1, Math.min(15, Math.abs(delta)));
    this.out?.send('cc', { controller: CC.vpot + strip, value: delta < 0 ? 0x40 + n : n, channel: 0 });
  }
  jog(delta) {
    const n = Math.max(1, Math.min(15, Math.abs(delta)));
    this.out?.send('cc', { controller: CC.jog, value: delta < 0 ? 0x40 + n : n, channel: 0 });
  }
  moveFader(strip, delta) {
    const v = Math.max(0, Math.min(16383, this.faders[strip] + delta));
    this.faders[strip] = v;
    this.noteDown(NOTE.faderTouch + strip);
    this.out?.send('pitch', { value: v, channel: strip });
    clearTimeout(this._touchTimers?.[strip]);
    this._touchTimers = this._touchTimers || [];
    this._touchTimers[strip] = setTimeout(() => this.noteUp(NOTE.faderTouch + strip), 400);
  }

  // ---- state readers ----
  led(note) { return this.leds[note]; }
  isOn(note) { return this.leds[note] > 0; }
  lcdTop(strip) { return this.lcd.slice(strip * 7, strip * 7 + 7).join('').trim(); }
  lcdBottom(strip) { return this.lcd.slice(56 + strip * 7, 56 + strip * 7 + 7).join('').trim(); }
  selectedStrip() {
    for (let i = 0; i < 8; i++) if (this.leds[NOTE.select + i]) return i;
    return -1;
  }
  // "  5 1 1  1" → { bar:'5', beat:'1', div:'1', tick:'1' } in Beats mode.
  position() {
    const s = [...this.digits].reverse().join('');
    const beatsMode = this.isOn(0x72); // Beats LED
    if (beatsMode) {
      return { mode: 'beats', text: `${s.slice(0, 3).trim()}.${s.slice(3, 5).trim()}.${s.slice(5, 7).trim()}.${s.slice(7).trim()}` };
    }
    return { mode: 'smpte', text: `${s.slice(0, 3).trim()}:${s.slice(3, 5)}:${s.slice(5, 7)}:${s.slice(7)}` };
  }
}
