// Live check of MCU behaviours against a running Logic Pro (no Ulanzi Studio needed).
// Only touches the playhead, view zoom and the assignment mode — never edits the project.
import { Mcu, NOTE } from '../plugin/com.studiojin.logicpro.ulanziPlugin/plugin/mcu.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const mcu = new Mcu((...a) => console.log('[mcu]', ...a));
mcu.open();
for (let i = 0; i < 50 && !mcu.connected; i++) await wait(100);
await wait(800);
const pos = () => mcu.position().text;
const sel = mcu.selectedStrip();
console.log('connected', mcu.connected, '| position', pos(), '| selected strip', sel,
  '| names', Array.from({ length: 8 }, (_, i) => mcu.lcdTop(i)).join(','));
console.log('faders', mcu.faders.slice(0, 5).join(','), '| pan values', Array.from({ length: 5 }, (_, i) => mcu.lcdBottom(i)).join(','));

// 1) move playhead forward, then Option+Rewind → expect bar 1
await mcu.press(NOTE.forward); await wait(150); await mcu.press(NOTE.forward); await wait(400);
const before = pos();
await mcu.pressWith(NOTE.option, NOTE.rewind); await wait(500);
console.log('toStart:', before, '→', pos());

// 2) zoom mode + right arrow
await mcu.press(NOTE.zoom); await wait(200);
console.log('zoom LED', mcu.led(NOTE.zoom));
await mcu.press(NOTE.right); await wait(200); await mcu.press(NOTE.left); await wait(200);
await mcu.press(NOTE.zoom); await wait(200);
console.log('zoom LED after toggle', mcu.led(NOTE.zoom));

// 3) select next strip and back
if (sel >= 0 && sel < 7) {
  await mcu.press(NOTE.select + sel + 1); await wait(300);
  console.log('select →', mcu.selectedStrip());
  await mcu.press(NOTE.select + sel); await wait(300);
  console.log('select back →', mcu.selectedStrip());
}
mcu.close();
process.exit(0);
