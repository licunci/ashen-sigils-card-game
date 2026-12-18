// The Ashen Warden: a readable opponent. It spends its Ember on the biggest
// card it can, removes your most dangerous minion with spells, trades only
// when the trade favours it, and otherwise sends damage at your hero. You can
// see its hand size and Ember, so its next turn is a puzzle you can counter:
// bait the bolt with a cheap threat, hide behind a Guard, race its clock.
import { CARDS } from './cards.js';
import { attack, canAfford, legalTargets, playCard, spellTargetKind } from './engine.js';

function handValue(def) {
  if (def.type === 'minion') return def.atk * 2 + def.hp + def.cost;
  return def.cost * 2 + 3;
}

// Pick the Warden's next single action, or null when it is done. The caller
// applies actions one at a time with a pause, so the player can watch.
export function nextWardenAction(state) {
  const foe = state.foe;
  // 1. Play the best affordable card, aiming spells with intent.
  let best = -1; let bestScore = -1; let bestTarget = null;
  foe.hand.forEach((card, i) => {
    if (!canAfford(state, 'foe', i)) return;
    const def = CARDS[card.defId];
    let score = handValue(def);
    let target = null;
    const need = spellTargetKind(def);
    if (def.type === 'spell' && def.effect.kind === 'heal' && foe.hp > foe.maxHp - 4) score = -1;
    if (def.type === 'spell' && def.effect.kind === 'nova' && state.you.board.length < 2) score = -1;
    if (need === 'enemy') {
      const prey = [...state.you.board].sort((a, b) => b.atk - a.atk)[0];
      if (prey && prey.atk >= 3) { target = prey.uid; score += prey.atk; }
      else if (state.you.hp <= def.effect.amount) target = 'hero';
      else score = -1; // hold the bolt for a real threat
    }
    if (need === 'ally') {
      const ally = [...foe.board].sort((a, b) => b.hp - a.hp)[0];
      if (!ally) score = -1; else target = ally.uid;
    }
    if (score > bestScore) { bestScore = score; best = i; bestTarget = target; }
  });
  if (best >= 0 && bestScore >= 0) return { kind: 'play', handIndex: best, target: bestTarget };

  // 2. Attack: favourable trades first, then the hero, Guards permitting.
  const targets = legalTargets(state, 'foe');
  const ready = foe.board.filter((m) => m.canAttack && m.atk > 0)
    .sort((a, b) => b.atk - a.atk);
  for (const attacker of ready) {
    const killable = state.you.board
      .filter((m) => targets.includes(m.uid) && m.hp <= attacker.atk && m.atk >= 3)
      .sort((a, b) => b.atk - a.atk)[0];
    if (killable && attacker.hp > killable.atk) return { kind: 'attack', uid: attacker.uid, target: killable.uid };
  }
  for (const attacker of ready) {
    if (targets.includes('hero')) return { kind: 'attack', uid: attacker.uid, target: 'hero' };
    const guard = state.you.board.find((m) => targets.includes(m.uid));
    if (guard) return { kind: 'attack', uid: attacker.uid, target: guard.uid };
  }
  return null;
}

export function applyWardenAction(state, action) {
  if (action.kind === 'play') return playCard(state, 'foe', action.handIndex, action.target);
  return attack(state, 'foe', action.uid, action.target);
}
