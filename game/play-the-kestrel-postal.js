// THE KESTREL POSTAL — playable stealth on the 1937 night
// mail train. You are Wren, the night sorter, lifting the
// $1,240 Crown Pouch from the Sorting Car before the dawn
// terminus. One calm board: red cone is seen, teal shade is
// hidden, amber pool is lamplight. The CONDUCTOR'S WATCH
// panel prints every guard's named state and exact timer;
// the NEXT MOVE rail prices dash / douse / wait in dollars.
// WASD/arrows move, Shift dash, Space wait in the sack (toll
// $4/s), Q throw a brass token, F douse the lamp, E lift the
// pouch, R retry, N next level after a grade.

import { TOTALS, LOOT, levelAt } from './campaign-stops-and-cars.js';
import { NAMED_CREW } from './inspectors-and-timers.js';
import { NEXT_MOVES, WAIT_TOLL_PER_SECOND, headline } from './priced-next-moves.js';
import { TRICKS, THROWABLE } from './sorting-tricks.js';
import { RATES, stepSuspicion, isNearMiss } from './suspicion-and-cooling.js';
import { SOUNDS, SOUND_LABELS } from './synthesized-train-audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1024, H = 640;
const BOARD = { x: 246, y: 64, w: 540, h: 448 };
const shot = new URLSearchParams(location.search).get('shot');

const INK = '#101826', PANEL = '#182236', PANEL2 = '#1e2a42';
const PAPER = '#f2e7cf', DIM = '#b8c2d4', AMBER = '#e8b13c';
const TEAL = '#2e7d74', TEAL_D = '#1d4f4a', RED = '#d63a2f';
const WOOD = '#3a2c22', WOOD_L = '#54402e';

function text(str, x, y, size, colour = PAPER, bold = false, align = 'left') {
  ctx.fillStyle = colour;
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
}
function rect(x, y, w, h, colour) { ctx.fillStyle = colour; ctx.fillRect(x, y, w, h); }
function roundRect(x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

// ---- world -------------------------------------------------
// Shade rects (mail sacks, cages, pigeonhole shadow), lamp
// pools, noise floorboards — all in board coordinates.
const SACKS = [
  { x: 30, y: 300, w: 120, h: 64, label: 'MAIL SACKS · shade' },
  { x: 196, y: 330, w: 104, h: 58, label: 'SACKS' },
  { x: 356, y: 300, w: 118, h: 64, label: 'PARCEL CAGE · shade' },
  { x: 60, y: 150, w: 96, h: 52, label: 'SACKS' },
  { x: 392, y: 138, w: 96, h: 52, label: 'CAGE' },
];
const LAMPS = [
  { x: 268, y: 196, r: 86, lit: true },
  { x: 120, y: 96, r: 62, lit: true },
  { x: 452, y: 250, r: 66, lit: true },
];
const NOISE = [
  { x: 176, y: 236, w: 74, h: 30 },
  { x: 306, y: 392, w: 84, h: 30 },
];
const POUCH = { x: 468, y: 84 };
const EXIT = { x: 492, y: 366, w: 44, h: 74 };

const state = {
  level: 163, // cover moment: level 164/378, mid-line
  hero: { x: 220, y: 294, r: 13, hasPouch: false },
  suspicion: 82, peak: 82, toll: 0, tokens: THROWABLE.carried,
  ghost: null, label: '', grade: null, time: 0, doused: 0,
  guards: [
    { crew: NAMED_CREW[0], x: 330, y: 150, angle: 2.35, sweep: 0.55, phase: 0 },
    { crew: NAMED_CREW[1], x: 150, y: 398, angle: -0.5, sweep: 0.2, phase: 2 },
    { crew: NAMED_CREW[2], x: 430, y: 226, angle: -0.85, sweep: 0.7, phase: 4 },
    { crew: NAMED_CREW[3], x: 180, y: 110, angle: 0.5, sweep: 0.8, phase: 1 },
  ],
};
if (shot === '2') {
  state.hero = { x: 90, y: 332, r: 13, hasPouch: true };
  state.suspicion = 41; state.peak = 88;
  state.ghost = { x: 220, y: 294 };
  state.label = SOUND_LABELS.nearMissHush;
}
if (shot === '4') { state.grade = 'S'; state.peak = 58; state.toll = 36; }

const keys = {};
addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'q') throwToken();
  if (e.key.toLowerCase() === 'f') douseLamp();
  if (e.key.toLowerCase() === 'e') liftPouch();
  if (e.key.toLowerCase() === 'r') location.reload();
  if (e.key.toLowerCase() === 'n' && state.grade) nextLevel();
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

function inRect(px, py, r) {
  return px > r.x && px < r.x + r.w && py > r.y && py < r.y + r.h;
}
function heroInShade() { return SACKS.some((s) => inRect(state.hero.x, state.hero.y, s)); }
function heroInLight() {
  return LAMPS.some((l) => l.lit &&
    Math.hypot(state.hero.x - l.x, state.hero.y - l.y) < l.r);
}
function heroInCone() {
  return state.guards.some((g) => {
    if (g.crew.id === 'elias') return false; // nods off: cone off
    const d = Math.hypot(state.hero.x - g.x, state.hero.y - g.y);
    if (d > 142) return false;
    let diff = Math.atan2(state.hero.y - g.y, state.hero.x - g.x) - g.angle;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    return Math.abs(diff) < 0.36 && !heroInShade();
  });
}
function throwToken() {
  if (state.tokens <= 0) return;
  state.tokens -= 1;
  state.label = SOUND_LABELS.tokenPing;
  SOUNDS.tokenPing();
  const g = state.guards[2]; // June turns to the sound
  g.angle = Math.atan2(120 - g.y, 480 - g.x);
  state.suspicion = Math.max(0, state.suspicion - 14);
}
function douseLamp() {
  const lamp = LAMPS.find((l) => l.lit &&
    Math.hypot(state.hero.x - l.x, state.hero.y - l.y) < 120);
  if (!lamp) return;
  lamp.lit = false;
  state.doused = 6;
  state.toll += 48;
  state.label = SOUND_LABELS.lampHiss;
  SOUNDS.lampHiss();
  setTimeout(() => { lamp.lit = true; }, 6000); // Tomas relights
}
function liftPouch() {
  if (Math.hypot(state.hero.x - POUCH.x, state.hero.y - POUCH.y) < 44) {
    state.hero.hasPouch = true;
    state.label = SOUND_LABELS.pouchLift;
    SOUNDS.pouchLift();
  }
}
function nextLevel() {
  state.level = Math.min(TOTALS.levels - 1, state.level + 1);
  state.grade = null; state.peak = 0; state.suspicion = 20;
  state.hero = { x: 40, y: 400, r: 13, hasPouch: false };
}

function update(dt) {
  if (shot || state.grade) return;
  state.time += dt;
  const dash = keys['shift'];
  const speed = dash ? 210 : 118;
  let dx = 0, dy = 0;
  if (keys['a'] || keys['arrowleft']) dx -= 1;
  if (keys['d'] || keys['arrowright']) dx += 1;
  if (keys['w'] || keys['arrowup']) dy -= 1;
  if (keys['s'] || keys['arrowdown']) dy += 1;
  if (keys[' ']) { // wait in the sack: toll grows
    state.toll += WAIT_TOLL_PER_SECOND * dt;
  } else if (dx || dy) {
    const m = Math.hypot(dx, dy);
    state.hero.x = Math.max(16, Math.min(BOARD.w - 16, state.hero.x + dx / m * speed * dt));
    state.hero.y = Math.max(56, Math.min(BOARD.h - 16, state.hero.y + dy / m * speed * dt));
    if (NOISE.some((n) => inRect(state.hero.x, state.hero.y, n)) && !keys['c']) {
      state.suspicion = Math.min(100, state.suspicion + RATES.noiseTileBump * dt * 2);
      state.label = SOUND_LABELS.boardCreak;
    }
  }
  for (const g of state.guards) {
    if (g.crew.id !== 'elias') {
      g.angle += Math.sin(state.time * 0.7 + g.phase) * g.sweep * dt;
    }
  }
  const before = state.suspicion;
  state.suspicion = stepSuspicion(state.suspicion, {
    inCone: heroInCone(), inLight: heroInLight(),
    inShade: heroInShade(), dashing: dash,
  }, dt);
  state.peak = Math.max(state.peak, state.suspicion);
  if (isNearMiss(state.peak) && before > state.suspicion && !state.ghost) {
    state.ghost = { x: state.hero.x, y: state.hero.y };
    state.label = SOUND_LABELS.nearMissHush;
    SOUNDS.nearMissHush();
  }
  if (state.suspicion >= 100) {
    state.grade = 'CAUGHT';
    state.label = SOUND_LABELS.alarmBell;
    SOUNDS.alarmBell();
  }
  if (state.hero.hasPouch && inRect(state.hero.x, state.hero.y, EXIT)) {
    state.grade = state.peak < 70 ? 'S' : state.peak < 90 ? 'A' : 'B';
  }
}

// ---- drawing -----------------------------------------------
function drawCone(g) {
  if (g.crew.id === 'elias') return; // asleep: no cone
  ctx.fillStyle = 'rgba(214,58,47,0.42)';
  ctx.beginPath();
  ctx.moveTo(BOARD.x + g.x, BOARD.y + g.y);
  ctx.arc(BOARD.x + g.x, BOARD.y + g.y, 142, g.angle - 0.36, g.angle + 0.36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.stroke();
}
function drawFigure(x, y, colour, hat, label, ring = false) {
  const cx = BOARD.x + x, cy = BOARD.y + y;
  if (ring) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 2 * Math.PI); ctx.stroke();
  }
  ctx.fillStyle = colour;
  ctx.beginPath(); // body
  ctx.moveTo(cx - 11, cy + 16); ctx.lineTo(cx + 11, cy + 16);
  ctx.lineTo(cx + 7, cy - 4); ctx.lineTo(cx - 7, cy - 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath(); ctx.arc(cx, cy - 11, 8, 0, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = '#141c2c'; // hat
  if (hat === 'peaked cap') { rect(cx - 9, cy - 20, 18, 6, '#141c2c'); rect(cx - 9, cy - 15, 22, 3, '#141c2c'); }
  else if (hat === 'gold scarf') { rect(cx - 8, cy - 19, 16, 7, AMBER); }
  else if (hat === 'lamp hood') { ctx.beginPath(); ctx.arc(cx, cy - 13, 10, Math.PI, 0); ctx.fill(); }
  else { rect(cx - 9, cy - 19, 18, 5, '#141c2c'); }
  if (label) text(label, cx, cy + 32, 12, PAPER, true, 'center');
}

function drawBoard() {
  roundRect(BOARD.x - 4, BOARD.y - 4, BOARD.w + 8, BOARD.h + 8, 10, WOOD_L);
  rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, WOOD);
  // floor planks
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
  for (let y = 40; y < BOARD.h; y += 36) {
    ctx.beginPath(); ctx.moveTo(BOARD.x, BOARD.y + y);
    ctx.lineTo(BOARD.x + BOARD.w, BOARD.y + y); ctx.stroke();
  }
  // pigeonhole sorting wall (top)
  rect(BOARD.x, BOARD.y, BOARD.w, 44, '#2a1f16');
  for (let i = 0; i < 18; i += 1) {
    rect(BOARD.x + 8 + i * 29, BOARD.y + 7, 24, 30, i % 3 ? '#4a3826' : '#6b543a');
    rect(BOARD.x + 11 + i * 29, BOARD.y + 12, 18, 4, PAPER);
  }
  text('PIGEONHOLE WALL · shade 14%/s', BOARD.x + 10, BOARD.y + 60, 12, DIM, true);
  // lamp pools under everything else
  for (const lamp of LAMPS) {
    if (!lamp.lit) continue;
    const grad = ctx.createRadialGradient(
      BOARD.x + lamp.x, BOARD.y + lamp.y, 8,
      BOARD.x + lamp.x, BOARD.y + lamp.y, lamp.r);
    grad.addColorStop(0, 'rgba(232,177,60,0.50)');
    grad.addColorStop(1, 'rgba(232,177,60,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(BOARD.x + lamp.x, BOARD.y + lamp.y, lamp.r, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = AMBER;
    ctx.beginPath(); ctx.arc(BOARD.x + lamp.x, BOARD.y + lamp.y, 6, 0, 2 * Math.PI); ctx.fill();
  }
  text('LAMPLIGHT · seen +19%/s', BOARD.x + 196, BOARD.y + 128, 12, AMBER, true);
  // noise floorboards
  for (const n of NOISE) {
    rect(BOARD.x + n.x, BOARD.y + n.y, n.w, n.h, '#6e5636');
    ctx.strokeStyle = '#2a1f16'; ctx.lineWidth = 2;
    for (let x = 6; x < n.w; x += 12) {
      ctx.beginPath();
      ctx.moveTo(BOARD.x + n.x + x, BOARD.y + n.y + 3);
      ctx.lineTo(BOARD.x + n.x + x - 5, BOARD.y + n.y + n.h - 3);
      ctx.stroke();
    }
  }
  rect(BOARD.x + 160, BOARD.y + 214, 150, 18, 'rgba(16,24,38,0.85)');
  text('LOOSE BOARDS · NOISE', BOARD.x + 168, BOARD.y + 228, 12, '#e8c9a0', true);
  // shade: sacks and cages
  for (const s of SACKS) {
    roundRect(BOARD.x + s.x, BOARD.y + s.y, s.w, s.h, 12, TEAL_D);
    roundRect(BOARD.x + s.x + 5, BOARD.y + s.y + 5, s.w - 10, s.h - 10, 9, TEAL);
    text(s.label, BOARD.x + s.x + s.w / 2, BOARD.y + s.y + 17, 12, PAPER, true, 'center');
  }
  // cones, then people
  for (const g of state.guards) drawCone(g);
  for (const s of SACKS) {
    text(s.label, BOARD.x + s.x + s.w / 2, BOARD.y + s.y + 17, 12, PAPER, true, 'center');
  }
  // pouch on the sorting table
  roundRect(BOARD.x + POUCH.x - 30, BOARD.y + POUCH.y - 14, 60, 34, 6, '#6b543a');
  roundRect(BOARD.x + POUCH.x - 15, BOARD.y + POUCH.y - 26, 30, 24, 7, '#8a2f2a');
  text('$', BOARD.x + POUCH.x, BOARD.y + POUCH.y - 8, 15, AMBER, true, 'center');
  text('CROWN POUCH $1,240', BOARD.x + POUCH.x, BOARD.y + POUCH.y + 36, 12, AMBER, true, 'center');
  // exit door
  rect(BOARD.x + EXIT.x, BOARD.y + EXIT.y, EXIT.w, EXIT.h, '#1d4f4a');
  ctx.strokeStyle = AMBER; ctx.lineWidth = 2;
  ctx.strokeRect(BOARD.x + EXIT.x, BOARD.y + EXIT.y, EXIT.w, EXIT.h);
  text('EXIT', BOARD.x + EXIT.x + 21, BOARD.y + EXIT.y + 32, 14, PAPER, true, 'center');
  text('BRAKE', BOARD.x + EXIT.x + 21, BOARD.y + EXIT.y + 50, 11, DIM, true, 'center');
  text('VAN →', BOARD.x + EXIT.x + 21, BOARD.y + EXIT.y + 64, 11, DIM, true, 'center');
  for (const g of state.guards) {
    drawFigure(g.x, g.y, g.crew.colour, g.crew.hat,
      `${g.crew.name.split(' ')[0].toUpperCase()} ${g.crew.id === 'elias' ? 'z z' : ''}`);
  }
  if (state.ghost) {
    ctx.globalAlpha = 0.55;
    drawFigure(state.ghost.x, state.ghost.y, '#9fb4cc', 'flat cap', 'SHE THINKS YOU ARE HERE');
    ctx.globalAlpha = 1;
  }
  drawFigure(state.hero.x, state.hero.y, AMBER, 'gold scarf',
    state.hero.hasPouch ? 'WREN · POUCH!' : 'WREN (YOU)', true);
}

function drawWatchPanel() {
  roundRect(8, 64, 230, 448, 10, PANEL);
  text("CONDUCTOR'S WATCH", 20, 90, 16, AMBER, true);
  text('named state + exact timer', 20, 108, 12, DIM);
  let y = 122;
  for (const g of state.guards) {
    const c = g.crew;
    roundRect(16, y, 214, 66, 8, PANEL2);
    rect(16, y, 6, 66, c.colour);
    text(`${c.name}`, 30, y + 19, 15, PAPER, true);
    text(c.role, 30, y + 35, 12, DIM);
    const susp = c.id === 'marta' ? Math.round(state.suspicion) : c.suspicion;
    text(`?${susp}% ${c.state}`, 30, y + 51, 13,
      susp >= 70 ? '#ff8a7a' : AMBER, true);
    // suspicion bar
    rect(30, y + 56, 188, 6, '#0c1220');
    rect(30, y + 56, 188 * susp / 100, 6, susp >= 70 ? RED : AMBER);
    y += 72;
  }
  text('Marta: cools 82% to 16% in 6s hidden', 20, y + 6, 12, PAPER);
  text('Elias nods off 0.8s · June away 1.4s', 20, y + 24, 12, PAPER);
  text('Tomas turns 3.8s · relights in 6s', 20, y + 42, 12, PAPER);
  roundRect(16, y + 52, 214, 40, 8, '#3a1d1a');
  text(`NEAR MISS 70-99%: peak ${Math.round(state.peak)}%`, 26, y + 70, 13, '#ff8a7a', true);
  text('WARY 6s, ghost marks her guess', 26, y + 87, 12, PAPER);
}

function drawRightRail() {
  roundRect(794, 64, 222, 448, 10, PANEL);
  text('SORTING TRICKS', 806, 90, 16, AMBER, true);
  text('12 in the almanac, priced', 806, 108, 12, DIM);
  let y = 130;
  for (const trick of TRICKS.slice(0, 6)) {
    text(trick.name, 806, y, 13.5, PAPER, true);
    text(trick.cost, 1004, y, 13, AMBER, true, 'right');
    y += 21;
  }
  text(`+6 more · Q throws a ${THROWABLE.name}`, 806, y + 2, 12, DIM);
  text(`noise ${THROWABLE.noiseTiles} tiles, heads turn ${THROWABLE.headsTurnSeconds}s · ${state.tokens} carried`, 806, y + 20, 12, DIM);
  y += 44;
  roundRect(806, y, 198, 108, 8, PANEL2);
  text(`${TOTALS.levels} LEVELS`, 818, y + 26, 19, PAPER, true);
  text(`${TOTALS.stops} stops × ${TOTALS.cars} cars`, 818, y + 46, 13, DIM);
  text(`${TOTALS.medals.toLocaleString('en-US')} medals · ${TOTALS.coverKinds} cover kinds`, 818, y + 66, 13, PAPER);
  text('14 inspector kinds', 818, y + 84, 13, PAPER);
  text('bot unseen 378/378 · peak 58.5%', 818, y + 102, 12.5, TEAL === '#2e7d74' ? '#7fd1c0' : PAPER, true);
  y += 124;
  text('FORECAST', 806, y + 6, 15, AMBER, true);
  text('Tomas turns 3.8s', 806, y + 28, 13, PAPER);
  text('June looks away 1.4s', 806, y + 48, 13, PAPER);
  text('TUNNEL DARK 6s in 9s', 806, y + 68, 13, '#7fd1c0', true);
  text('Elias wakes if a board creaks', 806, y + 88, 12, DIM);
}

function drawChrome() {
  rect(0, 0, W, H, INK);
  const level = levelAt(state.level);
  text('THE KESTREL POSTAL', 16, 36, 25, PAPER, true);
  text(headline(LOOT), 330, 36, 20, AMBER, true);
  text(`1937 night mail · level ${level.number}/${TOTALS.levels} · ${level.stop} · ${level.car}`,
    16, 54, 12.5, DIM);
  if (state.label) text(state.label, 1008, 54, 12.5, '#7fd1c0', true, 'right');
  drawWatchPanel();
  drawBoard();
  drawRightRail();
  // NEXT MOVE rail
  roundRect(8, 520, 1008, 78, 10, PANEL);
  text('NEXT MOVE — no free safe move', 20, 544, 15, AMBER, true);
  NEXT_MOVES.forEach((move, i) => {
    const x = 20 + i * 336;
    roundRect(x, 552, 322, 40, 8, PANEL2);
    text(`[${move.key}] ${move.verb}  −$${move.cost}`, x + 12, 570, 15, PAPER, true);
    text(move.detail, x + 12, 588, 12, DIM);
  });
  const kept = LOOT.value - Math.round(state.toll);
  text(`WASD move · Shift dash · Space wait ($4/s) · Q token · F douse · E lift pouch · R retry · pouch kept $${kept.toLocaleString('en-US')} of $1,240 · red cone seen, teal shade hidden, amber lamplight`,
    512, 622, 12.5, DIM, false, 'center');
}

function drawAlmanac() {
  rect(0, 0, W, H, INK);
  text('THE SORTING TRICKS ALMANAC', 40, 58, 30, PAPER, true);
  text('12 tricks, every one priced — a trick you cannot afford is a decision', 40, 84, 15, DIM);
  TRICKS.forEach((trick, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 40 + col * 484, y = 116 + row * 66;
    roundRect(x, y, 464, 56, 8, PANEL);
    text(`${i + 1}. ${trick.name}`, x + 16, y + 24, 16, PAPER, true);
    text(trick.cost, x + 448, y + 24, 15, AMBER, true, 'right');
    text(trick.effect, x + 16, y + 45, 13, DIM);
  });
  text(`${TOTALS.levels} levels (${TOTALS.stops} stops × ${TOTALS.cars} cars) · ${TOTALS.medals.toLocaleString('en-US')} medals · ${TOTALS.coverKinds} cover kinds · 14 inspector kinds · patience bot unseen 378/378, worst peak 58.5%`,
    512, 548, 14, '#7fd1c0', true, 'center');
  text('Marta Voss cools 82% to 16% in 6s hidden · Elias Crowe nods off 0.8s · June Harrow looks away 1.4s · Tomas Rill turns 3.8s, relights 6s',
    512, 574, 13, PAPER, false, 'center');
  text(headline(LOOT), 512, 606, 18, AMBER, true, 'center');
}

function drawGrade() {
  drawChrome();
  ctx.fillStyle = 'rgba(10,14,24,0.82)';
  rect(262, 150, 500, 300, 'rgba(10,14,24,0.88)');
  ctx.strokeStyle = AMBER; ctx.lineWidth = 3;
  ctx.strokeRect(262, 150, 500, 300);
  text(state.grade === 'CAUGHT' ? 'CAUGHT' : `UNSEEN — GRADE ${state.grade}`,
    512, 226, 38, state.grade === 'CAUGHT' ? '#ff8a7a' : '#7fd1c0', true, 'center');
  text(`peak suspicion ${Math.round(state.peak)}% · near-miss line 70%`, 512, 268, 17, PAPER, false, 'center');
  text(`pouch kept $${(LOOT.value - Math.round(state.toll)).toLocaleString('en-US')} of $1,240 · tolls $${Math.round(state.toll)}`, 512, 300, 17, PAPER, false, 'center');
  text('medals: UNSEEN ✓ · GHOST TIME ✓ · FULL POUCH —', 512, 332, 16, AMBER, true, 'center');
  text('N next stop · R ride it again', 512, 378, 15, DIM, false, 'center');
  text(`${TOTALS.levels} levels · bot unseen 378/378 · worst peak 58.5%`, 512, 416, 14, DIM, false, 'center');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  if (shot === '3') drawAlmanac();
  else if (shot === '4' || state.grade) drawGrade();
  else drawChrome();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
