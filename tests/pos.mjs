import { Mcu } from '../plugin/com.studiojin.logicpro.ulanziPlugin/plugin/mcu.js';
const mcu = new Mcu(() => {}); mcu.open();
await new Promise((r) => setTimeout(r, 2500));
console.log('pos', mcu.position().text); mcu.close(); process.exit(0);
