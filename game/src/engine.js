// Duel engine for Ashen Sigils: pure rules, no DOM. The renderer and the AI
// both drive the game through these functions, so a move is legal in exactly
// one place. Sides are 'you' and 'foe'; the foe is the Ashen Warden.
import { CARDS, DECK_RECIPE } from './cards.js';

export const HERO_HP = 24;
export const BOARD_LIMIT = 5;
export const HAND_LIMIT = 8;

let uidCounter = 1;
export function makeInstance(defId) {
  const def = CARDS[defId];
  return {
    uid: uidCounter++, defId, atk: def.atk || 0, hp: def.hp || 0,
    maxHp: def.hp || 0, kw: [...(def.kw || [])], canAttack: false, justPlayed: false,
  };
}

// Small deterministic RNG so screenshot scenes and tests are reproducible.
export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function shuffledDeck(rng) {
  const deck = DECK_RECIPE.map(makeInstance);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function freshSide(name, rng) {
  return {
    name, hp: HERO_HP, maxHp: HERO_HP, energy: 0, maxEnergy: 0,
    hand: [], board: [], deck: shuffledDeck(rng), fatigue: 0,
  };
}

export function newGame(seed = Date.now()) {
  const rng = seededRng(seed);
  const state = {
    phase: 'title', turn: 1, active: 'you', winner: null,
    you: freshSide('You', rng), foe: freshSide('The Ashen Warden', rng),
    log: ['The sigils are lit. Your move.'], banner: '', stats: { played: 0, slain: 0, damage: 0 },
  };
  for (let i = 0; i < 4; i++) { drawCard(state, 'you'); drawCard(state, 'foe'); }
  startTurn(state, 'you');
  return state;
}

export function other(side) { return side === 'you' ? 'foe' : 'you'; }

export function drawCard(state, side) {
  const s = state[side];
  if (s.deck.length === 0) {
    s.fatigue += 1;
    hurtHero(state, side, s.fatigue);
    log(state, `${s.name} has no cards left and takes ${s.fatigue} fatigue.`);
    return null;
  }
  const card = s.deck.pop();
  if (s.hand.length >= HAND_LIMIT) { log(state, `${s.name} burns a card: hand is full.`); return null; }
  s.hand.push(card);
  return card;
}

export function startTurn(state, side) {
  const s = state[side];
  state.active = side;
  s.maxEnergy = Math.min(8, s.maxEnergy + 1);
  s.energy = s.maxEnergy;
  for (const m of s.board) { m.canAttack = true; m.justPlayed = false; }
  drawCard(state, side);
}

export function log(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.shift();
}

export function hurtHero(state, side, amount) {
  const s = state[side];
  s.hp -= amount;
  if (side === 'foe') state.stats.damage += amount;
  if (s.hp <= 0 && !state.winner) {
    state.winner = other(side);
    state.phase = 'over';
  }
}

function sweepDead(state) {
  for (const side of ['you', 'foe']) {
    const dead = state[side].board.filter((m) => m.hp <= 0);
    for (const m of dead) {
      log(state, `${CARDS[m.defId].name} shatters into ash.`);
      if (side === 'foe') state.stats.slain += 1;
    }
    state[side].board = state[side].board.filter((m) => m.hp > 0);
  }
}

// Does this spell need the player to pick a target, and on which side?
export function spellTargetKind(def) {
  if (def.type !== 'spell') return null;
  if (def.effect.kind === 'blast') return 'enemy';
  if (def.effect.kind === 'buff') return 'ally';
  return null;
}

export function canAfford(state, side, handIndex) {
  const card = state[side].hand[handIndex];
  if (!card) return false;
  const def = CARDS[card.defId];
  if (def.cost > state[side].energy) return false;
  if (def.type === 'minion' && state[side].board.length >= BOARD_LIMIT) return false;
  return true;
}

// Play hand[handIndex] for `side`. target is a minion uid or 'hero' for
// targeted spells. Returns true when the play happened.
export function playCard(state, side, handIndex, target = null) {
  if (state.phase === 'over' || !canAfford(state, side, handIndex)) return false;
  const s = state[side];
  const foeSide = other(side);
  const card = s.hand[handIndex];
  const def = CARDS[card.defId];
  const need = spellTargetKind(def);
  if (need && target === null) return false;
  s.energy -= def.cost;
  s.hand.splice(handIndex, 1);
  if (side === 'you') state.stats.played += 1;
  state.banner = `${s.name} plays ${def.name}`;
  log(state, `${s.name} plays ${def.name} (${def.cost} Ember).`);
  if (def.type === 'minion') {
    card.canAttack = card.kw.includes('Rush');
    card.justPlayed = true;
    s.board.push(card);
    return true;
  }
  const e = def.effect;
  if (e.kind === 'blast') {
    if (target === 'hero') hurtHero(state, foeSide, e.amount);
    else { const m = state[foeSide].board.find((x) => x.uid === target); if (m) m.hp -= e.amount; }
    log(state, `Ember Bolt scorches for ${e.amount}.`);
  } else if (e.kind === 'nova') {
    for (const m of state[foeSide].board) m.hp -= e.amount;
    log(state, `Wildfire washes over the enemy board for ${e.amount}.`);
  } else if (e.kind === 'heal') {
    s.hp = Math.min(s.maxHp, s.hp + e.amount);
    log(state, `${s.name} mends ${e.amount} health.`);
  } else if (e.kind === 'draw') {
    for (let i = 0; i < e.amount; i++) drawCard(state, side);
    log(state, `${s.name} draws ${e.amount} cards.`);
  } else if (e.kind === 'buff') {
    const m = s.board.find((x) => x.uid === target);
    if (m) { m.atk += e.atk; m.hp += e.hp; m.maxHp += e.hp; }
    log(state, `Overgrow fattens a minion by +${e.atk}/+${e.hp}.`);
  } else if (e.kind === 'energy') {
    s.energy += e.amount;
    log(state, `${s.name} surges with ${e.amount} extra Ember.`);
  }
  sweepDead(state);
  return true;
}

// Legal attack targets for `side`: Guard minions block the way to everything
// else, including the hero.
export function legalTargets(state, side) {
  const foeBoard = state[other(side)].board;
  const guards = foeBoard.filter((m) => m.kw.includes('Guard'));
  if (guards.length > 0) return guards.map((m) => m.uid);
  return [...foeBoard.map((m) => m.uid), 'hero'];
}

export function attack(state, side, attackerUid, target) {
  if (state.phase === 'over') return false;
  const s = state[side];
  const foeSide = other(side);
  const attacker = s.board.find((m) => m.uid === attackerUid);
  if (!attacker || !attacker.canAttack || attacker.atk <= 0) return false;
  if (!legalTargets(state, side).includes(target)) return false;
  attacker.canAttack = false;
  const aName = CARDS[attacker.defId].name;
  if (target === 'hero') {
    hurtHero(state, foeSide, attacker.atk);
    state.banner = `${aName} hits ${state[foeSide].name} for ${attacker.atk}`;
    log(state, `${aName} strikes ${state[foeSide].name} for ${attacker.atk}.`);
  } else {
    const defender = state[foeSide].board.find((m) => m.uid === target);
    defender.hp -= attacker.atk;
    attacker.hp -= defender.atk;
    state.banner = `${aName} trades with ${CARDS[defender.defId].name}`;
    log(state, `${aName} (${attacker.atk}) trades with ${CARDS[defender.defId].name} (${defender.atk}).`);
  }
  if (attacker.kw.includes('Drain') && attacker.hp > 0) {
    s.hp = Math.min(s.maxHp, s.hp + attacker.atk);
    log(state, `Drain mends ${s.name} for ${attacker.atk}.`);
  }
  sweepDead(state);
  return true;
}

export function endTurn(state) {
  if (state.phase === 'over') return;
  const next = other(state.active);
  if (next === 'you') state.turn += 1;
  startTurn(state, next);
  log(state, next === 'you' ? `Turn ${state.turn}: your Ember refills.` : 'The Warden considers its hand…');
}
