// The crew of the Kestrel Postal. Four named inspectors ride
// every car the cover shows; the campaign rotates 14 kinds in
// all. Each kind is one silhouette, one colour, one hat, one
// tool — and one named state with an exact timer, printed in
// the CONDUCTOR'S WATCH panel so the player learns the system
// instead of guessing at a hint line.

export const NAMED_CREW = [
  {
    id: 'marta', name: 'Marta Voss', role: 'Chief Inspector',
    colour: '#e8b13c', hat: 'peaked cap', tool: 'brass seal press',
    state: 'LOSING INTEREST', timer: 'cools 82% to 16% in 6s hidden',
    suspicion: 82, behaviour: 'wary: hunts the ghost where she last saw you',
  },
  {
    id: 'elias', name: 'Elias Crowe', role: 'Brakeman',
    colour: '#7fb069', hat: 'flat cap', tool: 'brake key on a chain',
    state: 'NODS OFF', timer: 'asleep in 0.8s, wakes if a board creaks',
    suspicion: 12, behaviour: 'cone shrinks to nothing while he dozes',
  },
  {
    id: 'june', name: 'June Harrow', role: 'Parcel Clerk',
    colour: '#4ea8a0', hat: 'gold scarf', tool: 'parcel labels',
    state: 'LOOKS AWAY', timer: 'turns to the cage in 1.4s, away 2.6s',
    suspicion: 34, behaviour: 'her turn is the crossing window',
  },
  {
    id: 'tomas', name: 'Tomas Rill', role: 'Lampman',
    colour: '#d97b4f', hat: 'lamp hood', tool: 'oil lamp, long lighter',
    state: 'TURNS', timer: 'sweeps the lamp back in 3.8s',
    suspicion: 47, behaviour: 'relights a doused lamp in 6s',
  },
];

// 14 inspector kinds across the campaign; the four above are
// the named regulars, the rest board at later stops.
export const INSPECTOR_KINDS = [
  'Chief Inspector', 'Brakeman', 'Parcel Clerk', 'Lampman',
  'Ticket Punch', 'Vault Warden', 'Night Porter', 'Mail Guard',
  'Signalman', 'Customs Officer', 'Dining Steward', 'Fireman',
  'Station Master', 'Relief Conductor',
];

// The state vocabulary the Watch panel prints. Every state has
// a timer the player can plan around; no state is a mood.
export const GUARD_STATES = [
  { state: 'PATROL', timer: 'turns every sweepSeconds' },
  { state: 'LOSING INTEREST', timer: 'cools 11%/s in shade' },
  { state: 'NODS OFF', timer: '0.8s to sleep, cone off' },
  { state: 'LOOKS AWAY', timer: '1.4s to turn, away 2.6s' },
  { state: 'WARY', timer: 'after a 70-99% near miss, hunts ghost 6s' },
  { state: 'HEARD YOU', timer: 'noise tile: turns to the sound in 0.6s' },
  { state: 'RELIGHTING', timer: 'doused lamp back in 6s' },
  { state: 'ALARM', timer: '100%: pouch lost, level over' },
];
