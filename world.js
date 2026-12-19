/* ============ the places ============ */
// kind: room (back walls), out (open air), map (travel map)
// deco: things painted on the back walls; door/arch deco with `to` lead elsewhere
// exits: floor tiles that lead somewhere (shown with a little arrow)
const P = (t, x, y, o = {}) => ({ t, x, y, r: 0, ...o });
const SC = {};

/* ----- HOME (editable) ----- */
SC.home_living = { name: 'Living room', city: 'home', kind: 'room', w: 8, h: 7, floor: 'wood', wallc: 'cream', editable: true, spawn: [3, 5],
  deco: [{ kind: 'window', wall: 'R', at: 2, span: 2, view: 'garden' }, { kind: 'painting', wall: 'R', at: 5.2, c: '#3D58B0' }, { kind: 'door', wall: 'L', at: 1, to: 'home_kitchen', label: 'Kitchen' }, { kind: 'door', wall: 'L', at: 4, to: 'home_bed', label: 'Bedroom' }, { kind: 'lights', wall: 'R' }, { kind: 'screen', wall: 'L', at: 5.4 }],
  props: [P('rug', 2, 2, { c: '#5E7FA8' }), P('couch', 2, 1), P('lamp', 1, 1), P('coffeetable', 3, 3), P('bookshelf', 5, 0), P('bookshelf', 6, 0), P('recordplayer', 7, 0), P('armchair', 6, 3, { c: '#7E2A2A' }), P('gametable', 5, 5), P('mailbox', 0, 6), P('plant', 7, 6), P('monstera', 0, 0)],
  acts: [['movie', 'Movie night'], ['read', 'Read together'], ['music', 'Put on a record'], ['games', 'Play a game'], ['build', 'Rearrange the room']] };
SC.home_kitchen = { name: 'Kitchen', city: 'home', kind: 'room', w: 7, h: 6, floor: 'tiles', wallc: 'sage', editable: true, spawn: [2, 4],
  deco: [{ kind: 'window', wall: 'R', at: 3, span: 2, view: 'garden' }, { kind: 'door', wall: 'L', at: 3, to: 'home_living', label: 'Living room' }],
  props: [P('fridge', 0, 0), P('counter', 1, 0), P('stove', 2, 0), P('sink', 3, 0), P('counter', 4, 0), P('coffeemaker', 5, 0), P('cupboard', 6, 0), P('table', 3, 3), P('chair', 2, 3, { r: 1 }), P('chair', 3, 2), P('plant', 6, 5), P('kilim', 2, 2, { c: '#C51F2F' })],
  acts: [['coffee', 'Make coffee or tea'], ['cook', 'Cook together'], ['fridge', 'What we have at home'], ['table', 'Choose cups and plates'], ['eat', 'Sit down and eat'], ['build', 'Rearrange the room']] };
SC.home_bed = { starry: true, name: 'Bedroom', city: 'home', kind: 'room', w: 7, h: 6, floor: 'herring', wallc: 'blush', editable: true, spawn: [2, 4],
  deco: [{ kind: 'window', wall: 'R', at: 1, span: 2, view: 'garden' }, { kind: 'door', wall: 'L', at: 1, to: 'home_living', label: 'Living room' }, { kind: 'door', wall: 'L', at: 4, to: 'home_bath', label: 'Bathroom' }, { kind: 'lights', wall: 'R' }],
  props: [P('bed', 3, 0, { c: '#B7283A' }), P('lamp', 5, 0), P('rug', 2, 3, { c: '#E8A0B0' }), P('desk', 4, 4), P('chair', 4, 3), P('plant', 6, 5), P('lowshelf', 0, 2, { r: 1 })],
  acts: [['pj', 'Pyjamas on or off'], ['glasses', 'Glasses off or on'], ['sleep', 'Lie down and look at the stars'], ['read', 'Read in bed'], ['postit', 'Leave a note on the table'], ['light', 'Lights on or off'], ['build', 'Rearrange the room']] };
SC.home_bath = { name: 'Bathroom', city: 'home', kind: 'room', w: 6, h: 5, floor: 'mint', wallc: 'tile', editable: true, spawn: [2, 3],
  deco: [{ kind: 'window', wall: 'R', at: 4, view: 'garden' }, { kind: 'door', wall: 'L', at: 2, to: 'home_bed', label: 'Bedroom' }],
  props: [P('bathtub', 2, 0), P('basin', 0, 0), P('towel', 5, 2), P('plant', 5, 4), P('candles', 4, 0)],
  acts: [['brush', 'Brush teeth together'], ['bath', 'Bubble bath'], ['build', 'Rearrange the room']] };

/* ----- PARIS ----- */
SC.seine = { name: 'Along the Seine', city: 'paris', kind: 'out', w: 10, h: 8, floor: 'cobble', spawn: [4, 6], water: [[0, 0, 10, 2]],
  props: [P('railing', 2, 2, { locksKey: true }), P('railing', 3, 2, { locksKey: true }), P('railing', 4, 2, { locksKey: true }), P('railing', 5, 2), P('bouquiniste', 0, 2), P('bouquiniste', 7, 2), P('lamppost', 6, 3), P('lamppost', 1, 5), P('bench', 3, 4), P('tree', 9, 4), P('tree', 0, 7), P('boat', 1, 0)],
  exits: [{ x: 9, y: 6, to: 'shop_front', label: 'Bookshop' }], npcs: ['lucien'],
  acts: [['sunset', 'Sit and watch the river'], ['lock', 'Add a love lock'], ['selfie', 'Take a photo']] };
SC.shop_front = { name: 'Shakespeare and Company', city: 'paris', kind: 'room', w: 8, h: 7, floor: 'darkwood', wallc: 'wood', spawn: [3, 5], room: 0,
  deco: [{ kind: 'shelves', wall: 'R', at: 0, span: 8, room: 0 }, { kind: 'shelves', wall: 'L', at: 3, span: 4, room: 0 }, { kind: 'stairs', wall: 'L', at: 0, to: 'shop_up', label: 'Upstairs' }, { kind: 'arch', wall: 'L', at: 1.7, to: 'shop_back', label: 'Back room' }, { kind: 'lights', wall: 'R' }],
  props: [P('kilim', 2, 2, { c: '#7E2A2A' }), P('bench', 3, 2), P('counterShop', 6, 5), P('bookshelf', 7, 2), P('bookshelf', 7, 3), P('cat', 1, 0)],
  exits: [{ x: 4, y: 6, to: 'seine', label: 'The river' }], npcs: ['sylvie'],
  acts: [['browse', 'Browse the shelves'], ['readbook', 'Read together on the bench']] };
SC.shop_back = { name: 'Bookshop back room', city: 'paris', kind: 'room', w: 7, h: 6, floor: 'darkwood', wallc: 'green', spawn: [2, 4], room: 1,
  deco: [{ kind: 'shelves', wall: 'R', at: 0, span: 7, room: 1 }, { kind: 'shelves', wall: 'L', at: 2, span: 4, room: 1 }, { kind: 'arch', wall: 'L', at: 0.3, to: 'shop_front', label: 'Front room' }, { kind: 'notes', wall: 'L', at: 1.3 }],
  props: [P('armchair', 5, 2, { c: '#7E2A2A' }), P('lamp', 6, 2), P('rug', 2, 2, { c: '#3E5E4F' }), P('desk', 1, 4, { c: '#6B3F22' })],
  npcs: ['nour'], acts: [['browse', 'Browse the shelves'], ['readbook', 'Read in the armchair']] };
SC.shop_up = { name: 'Reading room upstairs', city: 'paris', kind: 'room', w: 8, h: 7, floor: 'darkwood', wallc: 'night', spawn: [3, 5], room: 2, moody: true,
  deco: [{ kind: 'window', wall: 'R', at: 1, span: 2, view: 'paris', z1: 58 }, { kind: 'window', wall: 'R', at: 3.5, span: 2, view: 'paris', eiffel: true, z1: 58 }, { kind: 'window', wall: 'R', at: 6, span: 1.6, view: 'paris', z1: 58 }, { kind: 'shelves', wall: 'L', at: 2, span: 5, room: 2 }, { kind: 'stairs', wall: 'L', at: 0, to: 'shop_front', label: 'Downstairs' }, { kind: 'lights', wall: 'R' }],
  props: [P('rug', 2, 2, { c: '#74262B' }), P('couch', 3, 2, { c: '#244A3E' }), P('piano', 0, 5, { r: 1 }), P('lamp', 2, 1), P('lamp', 6, 1), P('lowshelf', 6, 4, { r: 1 }), P('cat', 5, 2), P('candles', 4, 4)],
  npcs: ['oskar'], acts: [['couch', 'Curl up on the couch'], ['readbook', 'Read together'], ['piano', 'Play the old piano'], ['browse', 'Browse the shelves']] };
SC.sacre = { name: 'Sacré-Cœur steps', city: 'paris', kind: 'out', w: 10, h: 9, floor: 'stone', spawn: [5, 7],
  props: [P('dome', 3, 0), P('autumntree', 0, 0), P('autumntree', 1, 1), P('tree', 8, 0), P('tree', 9, 1), P('steps', 3, 3), P('steps', 4, 3), P('steps', 5, 3), P('bench', 1, 5), P('bench', 7, 5), P('lamppost', 2, 3), P('lamppost', 7, 3), P('flowers', 0, 3), P('flowers', 9, 3)],
  npcs: ['mateo'], acts: [['steps', 'Sit on the steps'], ['selfie', 'Take a photo'], ['music', 'Ask Mateo for a song']] };
SC.greenhouse = { name: 'The glasshouse', city: 'paris', kind: 'room', w: 9, h: 7, floor: 'path', wallc: 'glass', glass: true, spawn: [4, 5], water: [[2, 1, 4, 2]],
  props: [P('lilypads', 2, 1), P('monstera', 0, 0), P('monstera', 7, 0), P('plant', 8, 2), P('bush', 0, 3), P('bush', 8, 5), P('tree', 0, 6), P('bench', 3, 4), P('flowers', 6, 1), P('flowers', 7, 3)],
  npcs: ['aiko'], acts: [['dance', 'Dance'], ['fish', 'Watch the fish'], ['bench', 'Sit by the pond']] };
SC.paris_cafe = { name: 'Corner café', city: 'paris', kind: 'out', w: 9, h: 7, floor: 'cobble', spawn: [4, 6],
  props: [P('cafeb', 0, 0, { c: '#2F5E46' }), P('cafeb', 2, 0, { c: '#7E1A27' }), P('cafeb', 4, 0, { c: '#C99A2E' }), P('parasol', 2, 3, { c: '#C51F2F' }), P('cafetable', 2, 3), P('chair', 1, 3, { r: 1 }), P('chair', 2, 2), P('parasol', 5, 3, { c: '#2C4596' }), P('cafetable', 5, 3), P('chair', 4, 3, { r: 1 }), P('chair', 5, 2), P('lamppost', 8, 2), P('tree', 8, 6), P('bikes', 6, 0)],
  npcs: ['ines'], acts: [['cafe', 'Sit down for a coffee'], ['order', 'Order something']] };

/* ----- MÜNSTER ----- */
SC.market = { name: 'Supermarket', city: 'munster', kind: 'room', w: 9, h: 7, floor: 'shop', wallc: 'white', spawn: [4, 6],
  deco: [{ kind: 'aisles', wall: 'R', at: 0, span: 9 }, { kind: 'aisles2', wall: 'L', at: 1, span: 6 }],
  props: [P('stall', 1, 3, { c: '#2F8F4E' }), P('stall', 4, 3, { c: '#C99A2E', bakery: true }), P('fridge', 8, 3), P('fridge', 8, 4), P('fridge', 8, 5)],
  npcs: ['emre'], acts: [['shop', 'Browse the aisles'], ['fridge', 'What we have at home']] };
SC.aasee = { name: 'Aasee lake', city: 'munster', kind: 'out', w: 10, h: 8, floor: 'grass', spawn: [5, 6], water: [[0, 0, 6, 3]],
  props: [P('sculptureballs', 7, 0), P('tree', 9, 3), P('tree', 0, 4), P('tree', 1, 7), P('bench', 3, 4), P('bench', 6, 5), P('lamppost', 5, 3), P('bikes', 7, 7), P('flowers', 9, 6)],
  npcs: ['lotte'], acts: [['sunset', 'Sit by the water'], ['ducks', 'Watch the ducks'], ['selfie', 'Take a photo']] };
SC.prinzipal = { name: 'Prinzipalmarkt', city: 'munster', kind: 'out', w: 10, h: 7, floor: 'cobble', spawn: [5, 5],
  props: [P('arcade', 0, 0), P('arcade', 3, 0), P('arcade', 6, 0), P('bikes', 1, 3), P('bikes', 7, 3), P('lamppost', 4, 3), P('stall', 4, 5, { c: '#C51F2F' }), P('bench', 8, 5)],
  acts: [['stroll', 'Walk under the arcades'], ['market', 'Farmers market finds']] };
SC.ulb = { name: 'Jeta\u2019s PhD corner', city: 'munster', kind: 'room', editable: true, w: 7, h: 6, floor: 'carpet', wallc: 'white', spawn: [3, 4],
  deco: [{ kind: 'window', wall: 'R', at: 1, span: 2, view: 'garden' }, { kind: 'shelves', wall: 'L', at: 1, span: 5, room: 1 }, { kind: 'board', wall: 'R', at: 4.2 }],
  props: [P('desk', 2, 2), P('desk', 4, 2), P('chair', 3, 1), P('chair', 4, 1), P('lamp', 6, 0), P('plant', 6, 5), P('bookshelf', 6, 2)],
  acts: [['study', 'Study side by side'], ['notes', 'Write in the notebook'], ['build', 'Rearrange the corner']] };

/* ----- PRISHTINA ----- */
SC.nea = { name: 'NEA Tattoo Studio', city: 'prishtina', kind: 'room', w: 7, h: 6, floor: 'terrazzo', wallc: 'studio', studio: true, warm: true, editable: true, spawn: [3, 4],
  deco: [{ kind: 'window', wall: 'L', at: .6, span: 2, view: 'street', z0: 30, z1: 56 }, { kind: 'door', wall: 'L', at: 4, to: 'boulevard', label: 'Out to the boulevard' },
    { kind: 'flash', wall: 'R', at: 1.9, n: 6 }, { kind: 'mirror', wall: 'R', at: 1.1 }, { kind: 'flash', wall: 'R', at: 3.4, n: 3 },
    { kind: 'ledge', wall: 'R', items: [[.4, 'plant'], [2.6, 'guitar'], [4.4, 'plant']] }, { kind: 'ledge', wall: 'L', items: [[3.2, 'plant']] }],
  props: [P('inkdesk', 0, 0), P('metalrack', 6, 0), P('ringlight', 5, 0), P('tattoobed', 4, 1, { r: 1 }), P('stool', 3, 2), P('kilim', 1, 3, { c: '#B7283A' }),
    P('armchair', 1, 4, { c: '#B07A52' }), P('armchair', 2, 4, { c: '#B07A52' }), P('plant', 6, 5), P('monstera', 0, 5),
    P('pendant', 1, 1), P('pendant', 3, 1), P('pendant', 5, 3)],
  acts: [['tattoo', 'Give a tattoo'], ['draw', 'Draw new flash'], ['wait', 'Sit in the armchairs'], ['music', 'Put on a record'], ['light', 'Lights on or off'], ['build', 'Rearrange the studio']] };

SC.prlib = { name: 'National Library', city: 'prishtina', kind: 'out', w: 10, h: 8, floor: 'stone', spawn: [5, 6],
  props: [P('library', 3, 0), P('tree', 0, 1), P('tree', 9, 2), P('bench', 1, 5), P('bench', 7, 5), P('lamppost', 2, 3), P('lamppost', 7, 3), P('flowers', 0, 4)],
  npcs: ['arta'], acts: [['steps', 'Sit outside and read'], ['selfie', 'Take a photo']] };
SC.boulevard = { name: 'Mother Teresa Boulevard', city: 'prishtina', kind: 'out', w: 10, h: 7, floor: 'stone', spawn: [5, 5],
  props: [P('building', 0, 0, { c: '#D9CDB8', h: 60 }), P('cafeb', 2, 0, { c: '#2C4596' }), P('building', 4, 0, { c: '#E3D9C8', h: 46 }), P('cafeb', 6, 0, { c: '#C51F2F' }), P('building', 8, 0, { c: '#BFB7AA', h: 54 }), P('tree', 0, 4), P('tree', 9, 4), P('cafetable', 3, 3), P('chair', 2, 3, { r: 1 }), P('chair', 3, 2), P('cafetable', 6, 3), P('chair', 5, 3, { r: 1 }), P('chair', 6, 2), P('bench', 4, 6), P('newborn', 7, 6)],
  npcs: ['driton'], acts: [['cafe', 'Sit for a macchiato'], ['order', 'Order two macchiatos'], ['stroll', 'Walk the boulevard']] };
SC.germia = { name: 'Germia Park', city: 'prishtina', kind: 'out', w: 10, h: 8, floor: 'grass', spawn: [5, 6],
  props: [P('tree', 0, 0), P('tree', 2, 0), P('tree', 4, 0, { c: '#2F6B3C' }), P('tree', 7, 0), P('tree', 9, 1), P('tree', 0, 3), P('tree', 9, 4), P('tree', 1, 7, { c: '#2F6B3C' }), P('bench', 4, 3), P('flowers', 6, 4), P('bush', 8, 6), P('kilim', 3, 5, { c: '#B7171F' })],
  acts: [['picnic', 'Have a picnic'], ['walk', 'Walk in the woods']] };

/* ----- TRAVEL MAPS ----- */
SC.world = { name: 'Where to?', city: 'world', kind: 'map', w: 12, h: 10, floor: 'map', water: [[0, 0, 1, 10], [1, 9, 11, 1], [10, 0, 2, 2]],
  props: [P('notredame', 1, 1, { go: 'paris_map', label: 'Paris' }), P('arcade', 6, 0, { go: 'munster_map', label: 'Münster' }), P('house', 4, 5, { go: 'home_living', label: 'Our home' }), P('library', 8, 6, { go: 'prishtina_map', label: 'Prishtina' }), P('tree', 2, 7), P('tree', 3, 8), P('tree', 7, 4), P('tree', 11, 4), P('bush', 6, 8), P('bush', 1, 5)] };
SC.paris_map = { name: 'Paris', city: 'paris', kind: 'map', w: 12, h: 10, floor: 'map', water: [[0, 4, 12, 2]],
  props: [P('notredame', 5, 4, { label: 'Notre-Dame' }), P('shopfront', 2, 6, { go: 'shop_front', label: 'Shakespeare and Company' }), P('bouquiniste', 9, 6, { go: 'seine', label: 'Along the Seine' }), P('dome', 8, 0, { go: 'sacre', label: 'Sacré-Cœur' }), P('greenhouseb', 7, 8, { go: 'greenhouse', label: 'The glasshouse' }), P('cafeb', 3, 1, { go: 'paris_cafe', label: 'Corner café', c: '#7E1A27' }), P('station', 0, 0, { go: 'world', label: 'World map' }), P('tree', 5, 8), P('tree', 11, 2), P('tree', 0, 2)] };
SC.munster_map = { name: 'Münster', city: 'munster', kind: 'map', w: 12, h: 10, floor: 'map', water: [[0, 6, 5, 4]],
  props: [P('arcade', 4, 1, { go: 'prinzipal', label: 'Prinzipalmarkt' }), P('supermarket', 9, 1, { go: 'market', label: 'Supermarket' }), P('sculptureballs', 2, 3, { go: 'aasee', label: 'Aasee lake' }), P('castle', 7, 6, { go: 'ulb', label: 'Jeta\u2019s PhD corner' }), P('station', 0, 0, { go: 'world', label: 'World map' }), P('bikes', 5, 4), P('tree', 11, 5), P('tree', 11, 8), P('tree', 6, 9)] };
SC.prishtina_map = { name: 'Prishtina', city: 'prishtina', kind: 'map', w: 12, h: 10, floor: 'map',
  props: [P('library', 2, 0, { go: 'prlib', label: 'National Library' }), P('station', 7, 0, { go: 'world', label: 'World map' }),
    P('building', 0, 4, { h: 40, c: '#B9C9AE', go: 'nea', label: 'NEA Tattoo Studio' }), P('newborn', 5, 4, { label: 'NEWBORN' }),
    P('cafeb', 10, 5, { go: 'boulevard', label: 'Mother Teresa Boulevard', c: '#2C4596' }), P('building', 10, 8, { h: 30, c: '#D9CDB8' }),
    P('tree', 6, 8, { go: 'germia', label: 'Germia Park', c: '#2F6B3C' }), P('tree', 5, 9, { c: '#2F6B3C' }), P('tree', 7, 9, { c: '#2F6B3C' })] };

const CITY_MAP = { home: 'world', paris: 'paris_map', munster: 'munster_map', prishtina: 'prishtina_map', world: 'world' };
const CITY_NAME = { home: 'Home', paris: 'Paris', munster: 'Münster', prishtina: 'Prishtina', world: 'The map' };
const TRAVEL = { paris: 'Taking the night train to Paris…', munster: 'Cycling into Münster…', prishtina: 'Landing in Prishtina…', home: 'Going home…' };
