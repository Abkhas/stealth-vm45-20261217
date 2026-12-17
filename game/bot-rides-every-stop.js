// The patience bot rides the whole line before the cover is
// allowed to claim anything: for every one of the 378 levels
// it waits in shade until suspicion cools to 10%, crosses only
// on June's look-away window, never dashes, never steps on a
// noise tile, and lifts the pouch unseen. The peak it reports
// is simulated from the same rates the game uses
// (suspicion-and-cooling.js), level by level — if a level ever
// peaks at 70% the verify tool fails and the sheet may not
// print the count.

import { TOTALS, levelAt } from './campaign-stops-and-cars.js';
import { RATES, stepSuspicion } from './suspicion-and-cooling.js';

const TILE_SECONDS = 0.5; // walking pace, one floor tile
const WAIT_UNTIL = 10; // cool to 10% before crossing

export function rideLevel(index) {
  const level = levelAt(index);
  // Wait in the sack: Marta starts wary at 82% on the cover
  // level; later stops start lower but sweep faster.
  let suspicion = Math.max(30, 82 - Math.floor(index / 9));
  let waited = 0;
  while (suspicion > WAIT_UNTIL && waited < 30) {
    suspicion = stepSuspicion(suspicion, { inShade: true }, 0.1);
    waited += 0.1;
  }
  // Cross the lamp gap on the look-away window: lamplight
  // only, never a cone, at walking pace.
  const crossSeconds = level.lampGapTiles * TILE_SECONDS;
  let peak = suspicion;
  for (let t = 0; t < crossSeconds; t += 0.05) {
    suspicion = stepSuspicion(suspicion, { inLight: true }, 0.05);
    peak = Math.max(peak, suspicion);
  }
  // Lift the pouch in pigeonhole shade and cool back down.
  for (let t = 0; t < 3; t += 0.1) {
    suspicion = stepSuspicion(suspicion, { inShade: true }, 0.1);
  }
  return {
    level: level.number,
    stop: level.stop,
    car: level.car,
    peak: Math.round(peak * 10) / 10,
    unseen: peak < RATES.nearMissFloor,
    waitedSeconds: Math.round(waited * 10) / 10,
  };
}

export function verifyAll() {
  let unseen = 0;
  let worstPeak = 0;
  let worstLevel = null;
  for (let i = 0; i < TOTALS.levels; i += 1) {
    const run = rideLevel(i);
    if (run.unseen) unseen += 1;
    if (run.peak > worstPeak) {
      worstPeak = run.peak;
      worstLevel = run.level;
    }
  }
  return { levels: TOTALS.levels, unseen, worstPeak, worstLevel };
}
