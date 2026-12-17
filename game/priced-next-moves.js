// No free safe move. The NEXT MOVE rail prices all three
// options in dollars of pouch value, and the prices talk:
// dashing spends secrecy, dousing spends the lampman's
// patience, waiting tolls by the second while Marta resets.
// These are the exact numbers printed on the cover.

export const NEXT_MOVES = [
  {
    key: '1', verb: 'DASH THE LAMPLIGHT', cost: 62,
    detail: 'cross in 1.1s, seen 82% to 97% — near miss, Marta WARY',
  },
  {
    key: '2', verb: 'DOUSE THE LAMP', cost: 48,
    detail: 'dark 6s, Tomas relights, June turns to the smell of oil',
  },
  {
    key: '3', verb: 'WAIT IN THE MAIL SACK', cost: 96,
    detail: 'toll $4/s, Marta cools 82% to 16%, Elias wakes',
  },
];

export const WAIT_TOLL_PER_SECOND = 4;
export const CROSSING_SECONDS = 2.4; // the headline number

export function headline(loot) {
  return `CROSS IN ${CROSSING_SECONDS}s OR LOSE THE $${loot.value.toLocaleString('en-US')} ${loot.name.toUpperCase()}`;
}
