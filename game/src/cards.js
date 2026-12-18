// Card catalogue for Ashen Sigils: four sigil houses, each told apart by
// colour and shape as well as name. Every card is an original design.
export const HOUSES = {
  ember: { name: 'Ember', shape: '▲', color: '#e4572e', deep: '#7a2410' },
  tide: { name: 'Tide', shape: '●', color: '#2e86e4', deep: '#123a63' },
  thorn: { name: 'Thorn', shape: '◆', color: '#3fae5a', deep: '#174d27' },
  star: { name: 'Star', shape: '★', color: '#e9b949', deep: '#6d5210' },
};

export const CARDS = {
  cinder_imp:      { name: 'Cinder Imp',      house: 'ember', cost: 1, atk: 2, hp: 1, type: 'minion', icon: '♨', kw: ['Rush'], text: 'Rush. Strikes the turn it lands.' },
  ash_hound:       { name: 'Ash Hound',       house: 'ember', cost: 2, atk: 3, hp: 2, type: 'minion', icon: '♞', kw: [], text: 'A loyal nose for weak prey.' },
  magma_brute:     { name: 'Magma Brute',     house: 'ember', cost: 5, atk: 6, hp: 5, type: 'minion', icon: '♜', kw: [], text: 'Slow, then suddenly everywhere.' },
  ember_bolt:      { name: 'Ember Bolt',      house: 'ember', cost: 2, type: 'spell', icon: '⚡', kw: [], effect: { kind: 'blast', amount: 3 }, text: 'Deal 3 damage to any foe.' },
  wildfire:        { name: 'Wildfire',        house: 'ember', cost: 4, type: 'spell', icon: '✹', kw: [], effect: { kind: 'nova', amount: 2 }, text: 'Deal 2 damage to every enemy minion.' },
  tide_sprite:     { name: 'Tide Sprite',     house: 'tide', cost: 1, atk: 1, hp: 3, type: 'minion', icon: '♟', kw: ['Drain'], text: 'Drain. Its bite mends your hero.' },
  reef_warden:     { name: 'Reef Warden',     house: 'tide', cost: 3, atk: 2, hp: 6, type: 'minion', icon: '♝', kw: ['Guard'], text: 'Guard. Foes must strike it first.' },
  storm_serpent:   { name: 'Storm Serpent',   house: 'tide', cost: 6, atk: 7, hp: 6, type: 'minion', icon: '♛', kw: [], text: 'It counts ships the way you count coins.' },
  second_wind:     { name: 'Second Wind',     house: 'tide', cost: 2, type: 'spell', icon: '➤', kw: [], effect: { kind: 'draw', amount: 2 }, text: 'Draw 2 cards.' },
  thorn_scout:     { name: 'Thorn Scout',     house: 'thorn', cost: 2, atk: 2, hp: 3, type: 'minion', icon: '♣', kw: ['Rush'], text: 'Rush. Paths appear where it walks.' },
  briar_wall:      { name: 'Briar Wall',      house: 'thorn', cost: 3, atk: 1, hp: 7, type: 'minion', icon: '♠', kw: ['Guard'], text: 'Guard. A hedge with opinions.' },
  elder_stag:      { name: 'Elder Stag',      house: 'thorn', cost: 5, atk: 5, hp: 6, type: 'minion', icon: '♞', kw: ['Drain'], text: 'Drain. The forest pays its debts.' },
  overgrow:        { name: 'Overgrow',        house: 'thorn', cost: 2, type: 'spell', icon: '✿', kw: [], effect: { kind: 'buff', atk: 2, hp: 3 }, text: 'Give a friendly minion +2/+3.' },
  star_acolyte:    { name: 'Star Acolyte',    house: 'star', cost: 2, atk: 2, hp: 2, type: 'minion', icon: '☾', kw: [], text: 'Reads tomorrow in tonight.' },
  dawn_knight:     { name: 'Dawn Knight',     house: 'star', cost: 4, atk: 4, hp: 5, type: 'minion', icon: '♔', kw: ['Guard'], text: 'Guard. First light, last word.' },
  comet_dragon:    { name: 'Comet Dragon',    house: 'star', cost: 7, atk: 8, hp: 8, type: 'minion', icon: '☄', kw: ['Rush'], text: 'Rush. It arrives already leaving.' },
  mend:            { name: 'Mend',            house: 'star', cost: 3, type: 'spell', icon: '✚', kw: [], effect: { kind: 'heal', amount: 6 }, text: 'Restore 6 health to your hero.' },
  sigil_surge:     { name: 'Sigil Surge',     house: 'star', cost: 1, type: 'spell', icon: '✦', kw: [], effect: { kind: 'energy', amount: 2 }, text: 'Gain 2 Ember this turn.' },
};

// A 24-card deck both duelists draw from: cheap openers, mid-game guards and
// drains, two finishers, and spells that answer a board or refill a hand.
export const DECK_RECIPE = [
  'cinder_imp', 'cinder_imp', 'tide_sprite', 'tide_sprite', 'sigil_surge',
  'ash_hound', 'ash_hound', 'thorn_scout', 'star_acolyte', 'ember_bolt',
  'second_wind', 'overgrow', 'reef_warden', 'briar_wall', 'dawn_knight',
  'ember_bolt', 'mend', 'wildfire', 'magma_brute', 'elder_stag',
  'storm_serpent', 'comet_dragon', 'thorn_scout', 'star_acolyte',
];

export function cardDef(id) { return CARDS[id]; }
export function houseOf(id) { return HOUSES[CARDS[id].house]; }
