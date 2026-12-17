// THE KESTREL POSTAL campaign: the 1937 night mail train runs
// 42 stops from Harrowgate Junction to the dawn terminus, and
// every stop re-crews 9 cars. 42 x 9 = 378 levels, 3 medals a
// level (UNSEEN / GHOST TIME / FULL POUCH) = 1,134 medals.
// Every count on the cover is summed from this file by
// tools/verify.mjs; nothing is typed onto the sheet by hand.

export const STOPS = [
  'Harrowgate Junction', 'Millbeck Halt', 'Cinderford Sidings',
  'Aldermarsh', 'Fenwick Crossing', 'Brackenholme', 'Ostler Yard',
  'Widowmere', 'Kettledrum Bridge', 'Sallowgate', 'Rookery Tunnel',
  'Pellinore', 'Gorsefield', 'Tannery Row', 'Larkspur Cutting',
  'Emberton', 'Vestry Lane', 'Coldharbour', 'Marrowgate',
  'Thistledown', 'Brinewell', 'Otterford', 'Holloway Bank',
  'Sparrowhawk Rise', 'Grimshaw', 'Willowdene', 'Copperfield Row',
  'Nethercott', 'Amberley', 'Foxglove Junction', 'Dunmore',
  'Saltwick', 'Heronfleet', 'Briarcombe', 'Tallowgate',
  'Wexford Marsh', 'Kilnsey', 'Ravenholme', 'Portmellon',
  'Ashgrove', 'Lanternwick', 'Dawn Terminus',
];

export const CARS = [
  'Sorting Car', 'Parcel Cage', 'Registered Vault', 'Dining Car (dark)',
  'Letter Press', 'Brake Van', 'Luggage Racks', 'Lamp Room',
  "Guard's Compartment",
];

// 18 kinds of cover: shade you can stand in, each with its own
// rule. "Shade" tiles are where suspicion cools; "noise" tiles
// are floor you cross at a price.
export const COVER_KINDS = [
  { name: 'mail sack row', rule: 'shade, cools 11%/s' },
  { name: 'pigeonhole shadow', rule: 'shade, cools 14%/s' },
  { name: 'parcel cage', rule: 'shade, rattles if dashed past' },
  { name: 'sorting table underside', rule: 'shade, slow crawl' },
  { name: 'canvas curtain', rule: 'shade, tears after 2 uses' },
  { name: 'coal scuttle', rule: 'shade, leaves soot trail' },
  { name: 'luggage rack', rule: 'shade, climb 1.2s' },
  { name: 'dining booth', rule: 'shade, dark car only' },
  { name: 'letter-press frame', rule: 'shade, ink on hands' },
  { name: 'brake wheel housing', rule: 'shade, narrow' },
  { name: 'lamp locker', rule: 'shade, douse from inside' },
  { name: 'timetable board', rule: 'shade, feint bonus' },
  { name: 'water tank', rule: 'shade, drips mask noise' },
  { name: 'guard bunk', rule: 'shade, sleeper may wake' },
  { name: 'doorway draught', rule: 'shade, cone bends past' },
  { name: 'tunnel dark', rule: 'whole car shade, 6s' },
  { name: 'loose floorboards', rule: 'NOISE tile, heard 3 tiles' },
  { name: 'rattling cage floor', rule: 'NOISE tile, heard 4 tiles' },
];

export const LOOT = {
  name: 'Crown Pouch',
  detail: 'registered pouch, sealed at Harrowgate',
  value: 1240,
  seenDecayPerSecond: 18, // a pouch seen in a cone loses $18/s
};

export function levelAt(index) {
  const stop = Math.floor(index / CARS.length);
  const car = index % CARS.length;
  return {
    index,
    number: index + 1,
    stop: STOPS[stop],
    car: CARS[car],
    // Difficulty rises along the line: cones sweep faster and
    // the dark between lamps gets shorter near the terminus.
    sweepSeconds: Math.max(2.2, 4.6 - stop * 0.05),
    lampGapTiles: Math.max(2, 5 - Math.floor(stop / 12)),
    guardCount: 2 + (car % 3) + (stop > 28 ? 1 : 0),
  };
}

export const TOTALS = {
  stops: STOPS.length,
  cars: CARS.length,
  levels: STOPS.length * CARS.length,
  medals: STOPS.length * CARS.length * 3,
  coverKinds: COVER_KINDS.length,
};
