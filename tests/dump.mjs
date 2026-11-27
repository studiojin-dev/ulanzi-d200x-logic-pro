import { Mcu, NOTE } from '../plugin/com.studiojin.logicpro.ulanziPlugin/plugin/mcu.js';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const mcu = new Mcu(() => {});
let n = 0; mcu.on('change', () => n++);
mcu.open();
await wait(3000);
const on = []; mcu.leds.forEach((v, i) => v && on.push(i.toString(16)));
console.log('connected', mcu.connected, 'changes', n, 'leds on', on.join(' '));
console.log('lcd', JSON.stringify(mcu.lcd.join('')));
if (process.argv[2]) { await mcu.press(NOTE.select + Number(process.argv[2]), 100); await wait(800);
  const on2 = []; mcu.leds.forEach((v, i) => v && on2.push(i.toString(16))); console.log('after select', on2.join(' ')); }
mcu.close(); process.exit(0);
