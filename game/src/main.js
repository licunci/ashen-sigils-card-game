// Ashen Sigils entry point: wires mouse and keyboard to the engine, runs the
// Warden's turn action by action so it can be watched, and builds the staged
// scenes the maker's screenshots are taken from (?shot=title|battle|win|lose).
import { CARDS } from './cards.js';
import {
  attack, canAfford, endTurn, log, makeInstance, newGame, playCard, spellTargetKind,
} from './engine.js';
import { applyWardenAction, nextWardenAction } from './ai.js';
import { renderTable } from './render.js';

const app = document.getElementById('app');
let state = newGame(20261218);
let ui = { selectedHand: null, attacker: null, spellTarget: null, hint: '' };
let wardenTimer = null;

function draw() { app.innerHTML = renderTable(state, ui); }

function clearSelection() {
  ui = { selectedHand: null, attacker: null, spellTarget: null, hint: '' };
}

function startDuel() {
  clearTimeout(wardenTimer);
  state = newGame(Date.now() % 100000000);
  state.phase = 'play';
  clearSelection();
  ui.hint = 'Your move: play a glowing card, or attack.';
  draw();
}

function runWarden() {
  const step = () => {
    if (state.phase === 'over') { draw(); return; }
    const action = nextWardenAction(state);
    if (!action) {
      endTurn(state);
      ui.hint = 'Your move: play a glowing card, or attack.';
      draw();
      return;
    }
    applyWardenAction(state, action);
    draw();
    wardenTimer = setTimeout(step, 780);
  };
  wardenTimer = setTimeout(step, 650);
}

function finishPlayerTurn() {
  clearSelection();
  endTurn(state);
  ui.hint = 'The Warden moves…';
  draw();
  if (state.phase !== 'over') runWarden();
}

function pickHandCard(index) {
  if (state.phase !== 'play' || state.active !== 'you') return;
  const card = state.you.hand[index];
  if (!card) return;
  const def = CARDS[card.defId];
  if (!canAfford(state, 'you', index)) {
    ui.hint = def.cost > state.you.energy
      ? `${def.name} needs ${def.cost} Ember — you have ${state.you.energy}.`
      : 'Your board is full: five minions at most.';
    draw();
    return;
  }
  const need = spellTargetKind(def);
  if (need) {
    ui = { selectedHand: index, attacker: null, spellTarget: need,
      hint: need === 'enemy' ? `Choose a foe for ${def.name}.` : `Choose a friendly minion for ${def.name}.` };
    draw();
    return;
  }
  clearSelection();
  playCard(state, 'you', index);
  draw();
}

function clickOwnMinion(uid) {
  if (state.phase !== 'play' || state.active !== 'you') return;
  if (ui.spellTarget === 'ally' && ui.selectedHand !== null) {
    const index = ui.selectedHand;
    clearSelection();
    playCard(state, 'you', index, uid);
    draw();
    return;
  }
  const minion = state.you.board.find((m) => m.uid === uid);
  if (!minion) return;
  if (!minion.canAttack) {
    ui.hint = minion.justPlayed && !minion.kw.includes('Rush')
      ? `${CARDS[minion.defId].name} just landed and must wait a turn (Rush strikes at once).`
      : `${CARDS[minion.defId].name} has already attacked this turn.`;
    draw();
    return;
  }
  ui = { selectedHand: null, attacker: uid, spellTarget: null,
    hint: `${CARDS[minion.defId].name} ready — click a red target.` };
  draw();
}

function clickFoeTarget(target) {
  if (state.phase !== 'play' || state.active !== 'you') return;
  if (ui.spellTarget === 'enemy' && ui.selectedHand !== null) {
    const index = ui.selectedHand;
    clearSelection();
    playCard(state, 'you', index, target);
    draw();
    return;
  }
  if (ui.attacker !== null) {
    const attacker = ui.attacker;
    clearSelection();
    if (!attack(state, 'you', attacker, target)) {
      ui.hint = 'A Guard blocks that path — strike the Guard first.';
    }
    draw();
  }
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'start' || action === 'restart') startDuel();
  else if (action === 'end-turn' && state.active === 'you' && state.phase === 'play') finishPlayerTurn();
  else if (action === 'hand-card') pickHandCard(Number(el.dataset.index));
  else if (action === 'own-minion') clickOwnMinion(Number(el.dataset.uid));
  else if (action === 'foe-minion') clickFoeTarget(Number(el.dataset.uid));
  else if (action === 'foe-hero') clickFoeTarget('hero');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && state.phase !== 'play') startDuel();
  else if ((event.key === 'e' || event.key === 'E') && state.active === 'you' && state.phase === 'play') finishPlayerTurn();
  else if (event.key === 'Escape') { clearSelection(); draw(); }
  else if (/^[1-8]$/.test(event.key)) pickHandCard(Number(event.key) - 1);
});

// ---- staged scenes for the maker's screenshots: real engine states, posed
// mid-duel so every screenshot shows the game as it actually renders.
function place(side, defId, opts = {}) {
  const m = makeInstance(defId);
  if (opts.atk) m.atk = opts.atk;
  if (opts.hp) { m.hp = opts.hp; }
  m.canAttack = !!opts.ready;
  state[side].board.push(m);
  return m;
}
function hold(side, defIds) {
  state[side].hand = defIds.map(makeInstance);
}

function stageBattle() {
  state = newGame(7);
  state.phase = 'play';
  state.turn = 6;
  state.you.hp = 17; state.foe.hp = 14;
  state.you.energy = 5; state.you.maxEnergy = 7;
  state.foe.energy = 0; state.foe.maxEnergy = 6;
  state.you.board = []; state.foe.board = [];
  place('foe', 'reef_warden', { hp: 4 });
  place('foe', 'ash_hound', {});
  place('foe', 'star_acolyte', { hp: 1 });
  place('you', 'dawn_knight', { hp: 3, ready: true });
  place('you', 'elder_stag', { ready: true });
  place('you', 'thorn_scout', { ready: true });
  hold('you', ['ember_bolt', 'magma_brute', 'second_wind', 'cinder_imp', 'mend']);
  hold('foe', ['wildfire', 'briar_wall', 'sigil_surge', 'storm_serpent']);
  state.log = [
    'The Ashen Warden plays Reef Warden (3 Ember).',
    'Ash Hound (3) trades with Dawn Knight (4).',
    'Drain mends You for 5.',
    'Turn 6: your Ember refills.',
  ];
  ui = { selectedHand: 0, attacker: null, spellTarget: 'enemy', hint: 'Choose a foe for Ember Bolt — or break the Guard first.' };
}

function stageEnd(won) {
  stageBattle();
  clearSelection();
  state.phase = 'over';
  state.winner = won ? 'you' : 'foe';
  state.turn = 9;
  state.you.hp = won ? 11 : 0;
  state.foe.hp = won ? 0 : 6;
  state.stats = { played: 13, slain: 7, damage: 24 };
  log(state, won ? 'Comet Dragon strikes The Ashen Warden for 8.' : 'Magma Brute strikes You for 6.');
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'battle') stageBattle();
else if (shot === 'win') stageEnd(true);
else if (shot === 'lose') stageEnd(false);
else if (shot === 'play') { state.phase = 'play'; ui.hint = 'Your move: play a glowing card, or attack.'; }
draw();
