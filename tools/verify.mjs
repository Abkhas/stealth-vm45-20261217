// Cover-number audit for THE KESTREL POSTAL. Sums the
// campaign tables, rides the patience bot over all 378
// levels, and prints the recovery curve the Watch panel
// quotes. Exits non-zero if the bot is ever seen, so the
// sheet can never claim a count the code did not earn.
// Run: node tools/verify.mjs

import { TOTALS } from '../game/campaign-stops-and-cars.js';
import { INSPECTOR_KINDS, NAMED_CREW } from '../game/inspectors-and-timers.js';
import { TRICKS } from '../game/sorting-tricks.js';
import { verifyAll } from '../game/bot-rides-every-stop.js';
import { recoveryCurve } from '../game/suspicion-and-cooling.js';

const bot = verifyAll();
const report = {
  levels: TOTALS.levels,
  stopsTimesCars: `${TOTALS.stops} x ${TOTALS.cars}`,
  medals: TOTALS.medals,
  coverKinds: TOTALS.coverKinds,
  inspectorKinds: INSPECTOR_KINDS.length,
  namedCrew: NAMED_CREW.map((g) => `${g.name}, ${g.role}, ${g.state}`),
  tricks: TRICKS.length,
  botUnseen: `${bot.unseen}/${bot.levels}`,
  botWorstPeak: bot.worstPeak,
  botWorstLevel: bot.worstLevel,
  martaRecovery: recoveryCurve(),
};
console.log(JSON.stringify(report, null, 2));
if (bot.unseen !== bot.levels) {
  console.error('FAIL: patience bot was seen; cover counts may not print');
  process.exit(1);
}
console.log('OK: every cover number is measured from the data');
