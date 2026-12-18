/* Simple, big picture icons for menus (emoji, so they look sharp on every phone and laptop). */
const SEC_ICON = { fruitveg: '🥕', bakery: '🥖', dairy: '🧀', veggie: '🌱', pantry: '🫙', frozen: '❄️', german: '🥨', italian: '🍝', chinese: '🥢', japanese: '🍙', korean: '🌶️', albanian: '🫑', turkish: '🧆', indian: '🍛', mexican: '🌮' };
const ITEM_ICON = {
  onion: '🧅', garlic: '🧄', potato: '🥔', carrot: '🥕', tomato: '🍅', cherrytom: '🍅', cucumber: '🥒', pepper: '🫑', zucchini: '🥒', eggplant: '🍆', cabbage: '🥬', spinach: '🥬', leek: '🥬', mushroom: '🍄', cauliflower: '🥦', broccoli: '🥦', scallion: '🌿', chili: '🌶️', ginger: '🫚', lemon: '🍋', parsley: '🌿', chives: '🌿', apple: '🍎', banana: '🍌', avocado: '🥑',
  bread: '🍞', baguette: '🥖', flatbread: '🫓', eggs: '🥚', butter: '🧈', milk: '🥛', yogurt: '🥣', quark: '🥣', cream: '🥛', sourcream: '🥣', feta: '🧀', mozzarella: '🧀', parmesan: '🧀', cheese: '🧀',
  tofu: '⬜', smokedtofu: '🟫', tempeh: '🟫', soymince: '🌱', vegsausage: '🌭', pasta: '🍝', rice: '🍚', flour: '🌾', oats: '🌾', redlentil: '🫘', chickpeas: '🫘', whitebeans: '🫘', kidney: '🫘', cantom: '🥫', tompaste: '🥫', oliveoil: '🫒', oil: '🌻', vinegar: '🍶', sugar: '🧂', paprika: '🌶️', cumin: '🧂', stock: '🥣', honey: '🍯', peanutbutter: '🥜', mayo: '🫙',
  peas: '🟢', frozenspinach: '🥬', dumplings: '🥟', spaetzle: '🍜', sauerkraut: '🥬', mustard: '🌭', ryebread: '🍞', arborio: '🍚', passata: '🥫', pesto: '🌿', gnocchi: '🥔', olives: '🫒', soy: '🍶', sesameoil: '🍶', noodles: '🍜', oyster: '🍶', chilibean: '🌶️', bokchoy: '🥬',
  miso: '🥣', udon: '🍜', nori: '🍙', sushirice: '🍚', mirin: '🍶', dashi: '🥣', panko: '🍞', furikake: '🍙', gochujang: '🌶️', kimchi: '🥬', gochugaru: '🌶️', glassnoodle: '🍜', ricecake: '🍡', sesame: '🌰', filo: '🥧', ajvar: '🫑', cornmeal: '🌽', kajmak: '🧈', bulgur: '🌾', tahini: '🫙', peppaste: '🫑', halloumi: '🧀', sumac: '🧂',
  garam: '🧂', turmeric: '🧂', coconut: '🥥', ghee: '🧈', tortilla: '🫓', blackbeans: '🫘', corn: '🌽', salsa: '🍅',
};
const CAT_ICON = { book: '📚', quote: '✍️', food: '☕', made: '🍲', found: '✨' };
const itemIcon = id => ITEM_ICON[id] || (typeof ITEMS !== 'undefined' && SEC_ICON[(ITEMS.find(i => i[0] === id) || [])[2]]) || '🛒';
