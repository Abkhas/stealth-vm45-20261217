// Suspicion is a number with a published curve, not a vibe.
// In a red cone it climbs; in lamplight it climbs slower; in
// shade it cools. Peaking at 70-99% is a NEAR MISS: the guard
// goes WARY, a ghost marks where she thinks you are, and the
// Watch panel prints the drop as you cool — 82% to 16% in 6s
// behind the mail sacks is this file's arithmetic, on the sheet.

export const RATES = {
  inConePerSecond: 46,
  inLamplightPerSecond: 19,
  dashMultiplier: 1.8,
  coolInShadePerSecond: 11,
  coolInPigeonholePerSecond: 14,
  noiseTileBump: 22, // stepping on loose boards, heard 3 tiles
  nearMissFloor: 70,
  alarmAt: 100,
};

export function stepSuspicion(value, { inCone, inLight, inShade, dashing }, dt) {
  let rate = 0;
  if (inCone) rate += RATES.inConePerSecond;
  else if (inLight) rate += RATES.inLamplightPerSecond;
  if (dashing && rate > 0) rate *= RATES.dashMultiplier;
  if (inShade && !inCone) rate = -RATES.coolInShadePerSecond;
  return Math.max(0, Math.min(RATES.alarmAt, value + rate * dt));
}

export function isNearMiss(peak) {
  return peak >= RATES.nearMissFloor && peak < RATES.alarmAt;
}

// The recovery the cover prints: Marta at 82%, you hidden
// behind the sacks, six seconds of shade.
export function recoveryCurve(from = 82, seconds = 6) {
  let value = from;
  const points = [Math.round(value)];
  for (let s = 0; s < seconds; s += 1) {
    value = stepSuspicion(value, { inShade: true }, 1);
    points.push(Math.round(value));
  }
  return { from, to: Math.round(value), seconds, points };
}
