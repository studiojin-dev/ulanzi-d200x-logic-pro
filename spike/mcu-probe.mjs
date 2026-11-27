// Spike: 가상 MIDI 포트로 Mackie Control 장치를 흉내내고 Logic과 주고받는 메시지를 기록한다.
// 실행: node mcu-probe.mjs
// 명령: curl 'http://127.0.0.1:47800/btn?n=play'  (play|stop|rec|cycle|click|left|right)
//       curl 'http://127.0.0.1:47800/vpot?i=0&d=1'  (V-Pot i를 d만큼 회전, d<0 = 왼쪽)
//       curl 'http://127.0.0.1:47800/state'
import easymidi from 'easymidi';
import http from 'node:http';

const PORT_NAME = 'Ulanzi Logic MCU';
const out = new easymidi.Output(PORT_NAME, true); // Logic 입장에선 MIDI 입력(소스)
const inp = new easymidi.Input(PORT_NAME, true);  // Logic 입장에선 MIDI 출력(목적지)

const SERIAL = [0x55, 0x4c, 0x5a, 0x30, 0x30, 0x30, 0x31]; // "ULZ0001"
const BTN = { rec: 0x5f, play: 0x5e, stop: 0x5d, rw: 0x5b, ff: 0x5c, cycle: 0x56, click: 0x59,
  left: 0x30, right: 0x31, bankL: 0x2e, bankR: 0x2f, inst: 0x2d, plugin: 0x2b, pan: 0x2a, flip: 0x32 };
const NOTE_NAME = Object.fromEntries(Object.entries(BTN).map(([k, v]) => [v, k]));

const state = { leds: {}, lcd: Array(112).fill(' '), timecode: Array(10).fill(' '), handshake: [], counts: {} };
const ts = () => new Date().toISOString().slice(11, 23);
const hex = (a) => a.map((b) => b.toString(16).padStart(2, '0')).join(' ');
const bump = (k) => (state.counts[k] = (state.counts[k] || 0) + 1);

function sysex(body) { out.send('sysex', [0xf0, 0x00, 0x00, 0x66, 0x14, ...body, 0xf7]); }

inp.on('sysex', ({ bytes }) => {
  bump('sysex');
  const cmd = bytes[5];
  if (bytes[1] === 0x00 && bytes[2] === 0x00 && bytes[3] === 0x66 && bytes[4] === 0x14) {
    if (cmd === 0x00) { // device query
      state.handshake.push('query');
      sysex([0x01, ...SERIAL, 0x01, 0x02, 0x03, 0x04]);
    } else if (cmd === 0x02) { // host connection reply
      state.handshake.push('host-reply');
      sysex([0x03, ...SERIAL]);
    } else if (cmd === 0x12) { // LCD 업데이트: offset, chars...
      const off = bytes[6];
      bytes.slice(7, -1).forEach((c, i) => (state.lcd[off + i] = String.fromCharCode(c)));
      return;
    } else if (cmd === 0x13) { // firmware version request → "V1.02"
      state.handshake.push('ver-req');
      sysex([0x14, 0x56, 0x31, 0x2e, 0x30, 0x32]);
    }
  }
  console.log(ts(), 'SYSEX', hex(bytes).slice(0, 120));
});
inp.on('noteon', ({ note, velocity }) => {
  bump('noteon');
  state.leds[NOTE_NAME[note] || `n${note}`] = velocity === 127 ? 'on' : velocity === 1 ? 'blink' : 'off';
  if (NOTE_NAME[note]) console.log(ts(), 'LED', NOTE_NAME[note], velocity);
});
inp.on('cc', ({ controller, value }) => {
  bump('cc');
  if (controller >= 0x40 && controller <= 0x49) { // 타임코드/BBT 7세그먼트 (0x40 = 맨 오른쪽 자리)
    state.timecode[controller - 0x40] = String.fromCharCode((value & 0x3f) < 0x20 ? (value & 0x3f) + 0x40 : value & 0x3f);
  }
});
inp.on('pitch', () => bump('pitch'));

function press(note) {
  out.send('noteon', { note, velocity: 127, channel: 0 });
  setTimeout(() => out.send('noteon', { note, velocity: 0, channel: 0 }), 60);
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/btn' && BTN[u.searchParams.get('n')] !== undefined) press(BTN[u.searchParams.get('n')]);
  else if (u.pathname === '/vpot') {
    const i = Number(u.searchParams.get('i') || 0), d = Number(u.searchParams.get('d') || 1);
    out.send('cc', { controller: 0x10 + i, value: d < 0 ? 0x40 + Math.min(-d, 15) : Math.min(d, 15), channel: 0 });
  } else if (u.pathname === '/vpotpress') press(0x20 + Number(u.searchParams.get('i') || 0));
  const lcd = state.lcd.join('');
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ leds: state.leds, handshake: state.handshake, counts: state.counts,
    lcdTop: lcd.slice(0, 56), lcdBottom: lcd.slice(56), timecode: [...state.timecode].reverse().join('') }, null, 1));
}).listen(47800, '127.0.0.1');

console.log(ts(), `virtual ports "${PORT_NAME}" ready; http://127.0.0.1:47800`);
