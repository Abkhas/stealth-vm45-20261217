// The Sorting Tricks almanac: 12 named tricks, each priced in
// dollars of pouch value or seconds of exposure. The cover
// rail prints the first six; the almanac screen prints all 12.
// A trick you cannot afford is a decision, not a dead button.

export const TRICKS = [
  { name: 'Token Toss', cost: '$9', effect: 'throw a brass token: noise 3 tiles, heads turn 2.6s' },
  { name: 'Lamp-Douse', cost: '$48', effect: 'kill a lamp: dark 6s, Tomas relights' },
  { name: 'Sack-Dive', cost: '$4/s', effect: 'hide in a mail sack: cool 11%/s, toll grows' },
  { name: 'Floorboard Creep', cost: '2x time', effect: 'cross noise tiles silent, half speed' },
  { name: 'Pigeonhole Slip', cost: '$15', effect: 'through the sorting wall, cool 14%/s' },
  { name: 'Timetable Feint', cost: '$21', effect: 'point at the board: one guard looks away 1.4s' },
  { name: 'Cage Rattle', cost: '$12', effect: 'shake a parcel cage: June comes to check' },
  { name: 'Soot Trail', cost: '$7', effect: 'coal scuttle shade, trail fades in 8s' },
  { name: 'Curtain Tear', cost: '$18', effect: 'canvas shade, tears after 2 uses' },
  { name: 'Bunk Breath', cost: '$26', effect: 'hide by the sleeper: wake risk each second' },
  { name: 'Draught Bend', cost: '$11', effect: 'doorway shade bends a cone past you' },
  { name: 'Tunnel Count', cost: 'free', effect: 'count to the tunnel: whole car dark 6s' },
];

export const THROWABLE = {
  name: 'brass sorting token',
  noiseTiles: 3,
  headsTurnSeconds: 2.6,
  carried: 5,
};
