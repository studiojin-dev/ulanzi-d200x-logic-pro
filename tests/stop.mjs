import { Mcu, NOTE } from '../plugin/com.studiojin.logicpro.ulanziPlugin/plugin/mcu.js';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const mcu = new Mcu(() => {});
mcu.open(); await wait(2500);
console.log('before ff', mcu.led(NOTE.forward), 'pos', mcu.position().text);
await mcu.press(NOTE.stop); await wait(800);
console.log('after stop ff', mcu.led(NOTE.forward), 'stop', mcu.led(NOTE.stop), 'pos', mcu.position().text);
mcu.close(); process.exit(0);
