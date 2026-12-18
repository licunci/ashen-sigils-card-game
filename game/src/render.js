// Rendering for Ashen Sigils: builds the whole table as HTML from engine
// state. Cards carry a big cost gem, attack and health badges, a house colour
// band with its shape, and keyword chips, so values read at thumbnail size.
import { CARDS, HOUSES } from './cards.js';
import { BOARD_LIMIT, legalTargets } from './engine.js';

function esc(text) { return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

export function cardHtml(instance, opts = {}) {
  const def = CARDS[instance.defId];
  const house = HOUSES[def.house];
  const hurt = instance.hp < instance.maxHp ? ' hurt' : '';
  const classes = ['card', opts.cls || '', opts.selected ? 'selected' : '',
    opts.playable ? 'playable' : '', opts.ready ? 'ready' : '',
    opts.targetable ? 'targetable' : '', instance.justPlayed ? 'just-played' : ''].join(' ');
  const stats = def.type === 'minion'
    ? `<span class="badge atk" title="Attack">⚔ ${instance.atk}</span>
       <span class="badge hp${hurt}" title="Health">♥ ${instance.hp}</span>`
    : `<span class="badge spell-badge">✦ SPELL</span>`;
  const chips = instance.kw.map((k) => `<span class="chip">${k}</span>`).join('');
  return `<div class="${classes}" data-action="${opts.action || ''}" data-uid="${instance.uid}"
      data-index="${opts.index ?? ''}" style="--house:${house.color};--deep:${house.deep}"
      title="${esc(def.name)} — ${esc(def.text)}">
    <span class="cost" title="Ember cost">${def.cost}</span>
    <span class="house-shape" title="${house.name} house">${house.shape}</span>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${def.icon}</div>
    <div class="card-text">${esc(def.text)}</div>
    <div class="chips">${chips}</div>
    ${stats}
  </div>`;
}

function cardBackHtml(count) {
  let backs = '';
  for (let i = 0; i < count; i++) backs += '<div class="card-back">▲●◆★</div>';
  return `<div class="foe-hand">${backs}<span class="hand-count">${count} in hand</span></div>`;
}

function heroHtml(side, state, ui) {
  const s = state[side];
  const pct = Math.max(0, Math.round((s.hp / s.maxHp) * 100));
  const pips = Array.from({ length: 8 }, (_, i) =>
    `<span class="pip${i < s.energy ? ' lit' : ''}"></span>`).join('');
  const targetable = side === 'foe' && ui.attacker !== null && legalTargets(state, 'you').includes('hero');
  const spellTarget = side === 'foe' && ui.spellTarget === 'enemy';
  return `<div class="hero ${side}${targetable || spellTarget ? ' targetable' : ''}"
      data-action="${side === 'foe' ? 'foe-hero' : ''}">
    <div class="hero-face">${side === 'foe' ? '♜' : '♔'}</div>
    <div class="hero-meta">
      <div class="hero-name">${esc(s.name)}</div>
      <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div>
        <span class="hp-text">♥ ${s.hp} / ${s.maxHp}</span></div>
      <div class="energy" title="Ember">${pips}<span class="energy-text">${s.energy}/${s.maxEnergy} Ember</span></div>
    </div>
    <div class="deck-count" title="Cards left in deck">▦ ${s.deck.length}</div>
  </div>`;
}

function boardHtml(side, state, ui) {
  const targets = ui.attacker !== null ? legalTargets(state, 'you') : [];
  const cards = state[side].board.map((m) => cardHtml(m, {
    cls: 'board-card',
    action: side === 'you' ? 'own-minion' : 'foe-minion',
    ready: side === 'you' && m.canAttack && state.active === 'you',
    selected: ui.attacker === m.uid,
    targetable: side === 'foe' && (targets.includes(m.uid) || ui.spellTarget === 'enemy'),
  })).join('');
  const slots = Array.from({ length: Math.max(0, BOARD_LIMIT - state[side].board.length) },
    () => '<div class="empty-slot"></div>').join('');
  return `<div class="board ${side}-board">${cards}${slots}</div>`;
}

function handHtml(state, ui) {
  return state.you.hand.map((card, i) => {
    const def = CARDS[card.defId];
    const playable = state.active === 'you' && def.cost <= state.you.energy && state.phase === 'play';
    return cardHtml(card, {
      cls: 'hand-card', action: 'hand-card', index: i,
      selected: ui.selectedHand === i, playable,
    });
  }).join('');
}

function titleHtml() {
  const fan = ['comet_dragon', 'dawn_knight', 'reef_warden', 'elder_stag', 'ember_bolt']
    .map((id, i) => {
      const def = CARDS[id];
      const fake = { uid: -i - 1, defId: id, atk: def.atk || 0, hp: def.hp || 0, maxHp: def.hp || 0, kw: def.kw || [] };
      return cardHtml(fake, { cls: `fan-card fan-${i}` });
    }).join('');
  return `<div class="overlay title-screen">
    <div class="title-sigils">▲ <span class="t-tide">●</span> <span class="t-thorn">◆</span> <span class="t-star">★</span></div>
    <h1>ASHEN SIGILS</h1>
    <p class="tagline">A duel of ember, tide, thorn and star. Spend Ember, field minions,
      break the Warden's Guards, and burn its 24 health to ash before it burns yours.</p>
    <div class="fan">${fan}</div>
    <button class="big-button" data-action="start">▶ &nbsp;Begin the Duel</button>
    <p class="howto">Click a card to play it · click a glowing minion, then its target, to attack ·
      <b>E</b> ends your turn · keys <b>1–8</b> pick a card · Guard must be struck first,
      Rush attacks at once, Drain mends your hero.</p>
  </div>`;
}

function endHtml(state) {
  const won = state.winner === 'you';
  return `<div class="overlay end-screen ${won ? 'won' : 'lost'}">
    <div class="end-sigil">${won ? '★' : '▲'}</div>
    <h1>${won ? 'VICTORY' : 'DEFEAT'}</h1>
    <p class="tagline">${won
      ? 'The Warden crumbles. The four sigils burn in your name.'
      : 'Your sigils gutter out. The Warden keeps its table… this time.'}</p>
    <div class="end-stats">
      <div><b>${state.turn}</b><span>turns</span></div>
      <div><b>${state.stats.played}</b><span>cards played</span></div>
      <div><b>${state.stats.slain}</b><span>minions slain</span></div>
      <div><b>${state.stats.damage}</b><span>damage dealt</span></div>
      <div><b>♥ ${Math.max(0, state.you.hp)} – ${Math.max(0, state.foe.hp)}</b><span>final health</span></div>
    </div>
    <button class="big-button" data-action="restart">↻ &nbsp;Duel Again</button>
  </div>`;
}

export function renderTable(state, ui) {
  const logLines = state.log.map((l) => `<div class="log-line">${esc(l)}</div>`).join('');
  const yourTurn = state.active === 'you' && state.phase === 'play';
  return `
  <div class="table">
    <header class="top-row">
      ${heroHtml('foe', state, ui)}
      ${cardBackHtml(state.foe.hand.length)}
      <div class="turn-badge">TURN ${state.turn}<span>${yourTurn ? 'YOUR MOVE' : 'WARDEN'}</span></div>
    </header>
    ${boardHtml('foe', state, ui)}
    <div class="mid-row">
      <div class="log">${logLines}</div>
      <div class="banner">${esc(ui.hint || state.banner || '')}</div>
      <button class="end-turn" data-action="end-turn" ${yourTurn ? '' : 'disabled'}>END TURN ▸</button>
    </div>
    ${boardHtml('you', state, ui)}
    <footer class="bottom-row">
      ${heroHtml('you', state, ui)}
      <div class="hand">${handHtml(state, ui)}</div>
    </footer>
    ${state.phase === 'title' ? titleHtml() : ''}
    ${state.phase === 'over' ? endHtml(state) : ''}
  </div>`;
}
