// Sums the campaign data and rides the patience bot over all
// 378 levels, so every number on the cover is measured, not
// claimed. Run: node tools/verify.mjs
import { TOTALS } from '../game/campaign-stops-and-cars.js';
import { INSPECTOR_KINDS, NAMED_CREW } from '../game/inspectors-and-timers.js';
import { TRICKS } from '../game/sorting-tricks.js';
import { verifyAll } from '../game/bot-rides-every-stop.js';
import { recoveryCurve } from '../game/suspicion-and-cooling.js';

const bot = verifyAll();
console.log(JSON.stringify({
  ...TOTALS,
  inspectorKinds: INSPECTOR_KINDS.length,
  namedCrew: NAMED_CREW.map((g) => `${g.name} (${g.role})`),
  tricks: TRICKS.length,
  bot,
  recovery: recoveryCurve(),
}, null, 2));
if (bot.unseen !== bot.levels) {
  console.error('bot was seen on a level');
  process.exit(1);
}
