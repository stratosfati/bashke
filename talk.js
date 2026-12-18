/* Conversations with the people in the city, written by hand.
   Each person has their own little life and voice. They listen for what you talk about
   (books, love, food, the city, design, research, music, the weather, home...) and answer in kind.
   No outside service is used: everything they can say is in this file. */
const pick = a => a[Math.floor(Math.random() * a.length)];
const TOPICS = [
  ['hello', /\b(hi|hey|hello|hallo|bonjour|salut|tung|tungjatjeta|përshëndetje|pershendetje|mirëdita|miredita|servus|moin|hola|ciao|good (morning|evening))\b/i],
  ['bye', /\b(bye|goodbye|see you|ciao|au revoir|tschüss|tschuss|mirupafshim|natën|naten|good ?night)\b/i],
  ['thanks', /\b(thank|thanks|merci|danke|faleminderit|flm|grazie)\b/i],
  ['howareyou', /(how are you|how r u|how's it going|ça va|ca va|si je|si jeni|wie geht)/i],
  ['who', /(who are you|your name|what do you do|tell me about you|about yourself|what are you doing)/i],
  ['recommend', /(recommend|suggest|what should i read|good book|which book|book for)/i],
  ['books', /\b(book|books|read|reading|novel|poem|poetry|story|stories|library|author|page|libër|liber|lexo)\b/i],
  ['love', /\b(love|in love|girlfriend|partner|together|miss (her|you|him)|kiss|heart|relationship|dashuri|zemër|zemer|far apart|long distance)\b/i],
  ['food', /\b(food|eat|hungry|cook|cooking|recipe|dinner|lunch|breakfast|vegetarian|vegan|coffee|tea|bread|croissant|macchiato|fridge|ushqim|kafe)\b/i],
  ['design', /\b(design|architecture|architect|building|chair|furniture|object|space|square|public space|city planning|urban|industrial)\b/i],
  ['research', /\b(research|phd|thesis|anthropolog\w*|fieldwork|activis\w*|protest|memory|archive|interview|oral history|kosov\w*|1990s|90s|balkan\w*)\b/i],
  ['music', /\b(music|song|sing|guitar|piano|record|album|dance|këngë|kenge)\b/i],
  ['weather', /\b(weather|rain|raining|sun|sunny|snow|cold|warm|wind|cloud|cloudy|shi|diell|borë|bore)\b/i],
  ['city', /\b(paris|münster|munster|prishtina|prishtinë|pristina|city|street|river|seine|lake|aasee|germia|boulevard|travel|visit|trip)\b/i],
  ['home', /\b(home|house|apartment|attic|room|move in|live together|shtëpi|shtepi)\b/i],
  ['sad', /\b(sad|tired|lonely|stressed|anxious|bad day|exhausted|homesick|i feel down|cry|crying|overwhelmed)\b/i],
  ['happy', /\b(happy|great day|excited|good news|so good|amazing|wonderful|lovely|beautiful)\b/i],
  ['life', /\b(life|meaning|dream|dreams|time|future|why|believe|think about|wonder|philosoph\w*|soul|universe|stars?)\b/i],
  ['joke', /\b(joke|funny|laugh|silly)\b/i],
  ['game', /\b(are you real|is this a game|a game|character|npc|robot|ai)\b/i],
];
const FALLBACK_Q = [
  'What brought you here today?', 'What are you two up to?', 'What was the best part of your day so far?', 'What are you reading at the moment?',
  'Tell me something you noticed on the way here.', 'Where would you go if you had one free afternoon?', 'What does your ideal evening look like?',
];
const SHARED = {
  thanks: ['Of course. Any time.', 'Oh, it\u2019s nothing. Come back soon.', 'With pleasure, really.'],
  bye: ['Go gently, you two.', 'See you soon. I\u2019ll be here.', 'Bye for now. Look after each other.'],
  sad: ['Some days are heavy. Sit for a while, nobody needs anything from you here.', 'I\u2019m sorry it\u2019s a hard day. Is there someone you can tell how you feel? It helps more than it should.', 'Be soft with yourself today. Even small things count, like a warm drink and a walk.'],
  happy: ['That makes me happy too. Tell me more?', 'Oh, I love that. Hold on to days like this.', 'You\u2019re glowing a little, you know.'],
  game: ['Maybe I\u2019m a character in a little game somebody made for the two of you. If so, it\u2019s a nice game to live in.', 'Real enough to be glad you stopped by.'],
  joke: ['Why did the book go to the doctor? It had a bad case of loose pages. ...I\u2019ll see myself out.', 'A pigeon walked into a café and ordered a crumb. Very modest pigeon.', 'I know one joke, and I always forget the ending. That\u2019s the joke now.'],
  love: ['Love across a distance is still love. Maybe it even learns to speak more clearly.', 'You two look like you share a secret language.', 'The best love stories are the small ones. Who makes the coffee, who remembers the umbrella.'],
  life: ['I think we mostly find meaning sideways, while doing something else. Like reading, or walking.', 'Sometimes I think a life is just a long conversation with a few people. Choose them well.', 'I don\u2019t know the big answers. I like the small questions better anyway.'],
};
const VOICE = {
  sylvie: {
    hello: ['Bonjour! Come in, it\u2019s warm inside.', 'Hello! Mind the box, I\u2019m still unpacking.'],
    howareyou: ['Busy, happily. Someone donated a whole library of poetry.', 'Good! Apart from my pencil, which has run away again.'],
    who: ['I\u2019m Sylvie, I work the till. I grew up in Lyon and came to Paris for one summer. That was fifteen years ago.', 'I stamp every book that leaves the shop. It\u2019s my favourite part of the job.'],
    books: ['Every book in here has been in somebody\u2019s hands before. I like that.', 'The front room is for wandering. The back room is for getting lost. Upstairs is for staying.'],
    city: ['Paris is best on foot and a bit lost.', 'Walk along the river, then come back and tell me what you saw.'],
    food: ['There\u2019s a crêpe stand by Notre-Dame. Lemon and sugar, nothing else.'],
    design: ['People photograph our shelves more than our books. I don\u2019t mind, they\u2019re beautiful shelves.'],
    research: ['Nour in the back room studies people in bookshops. Go and talk to her, she\u2019ll ask you a hundred questions.'],
    weather: ['When it rains, the shop fills up. Rain is good for books.'],
    home: ['A home needs a shelf that\u2019s a bit too full. That\u2019s my only rule.'],
  },
  nour: {
    hello: ['Ah, welcome. Sit, if you like.', 'Hello. You look like people with a story.'],
    howareyou: ['Very well. I\u2019ve counted three people today who smelled a book before opening it.'],
    who: ['I\u2019m Nour. I was an anthropologist in Marseille for many years, and before that a girl in Beirut who listened to everyone\u2019s stories.', 'Now I do a tiny study of my own: how people behave in bookshops. Nobody pays me. It\u2019s the best job I\u2019ve had.'],
    research: ['The most important thing in fieldwork is to stay long enough to be bored. That\u2019s when people tell you the truth.', 'Memory after war lives in kitchens and songs as much as in archives. Ask what people cooked. Ask what they sang.', 'Activism in the nineties in Kosovo is such an important story, the parallel schools, the people who organised in living rooms. Whoever studies it is keeping something alive.', 'Oral history is a kind of love. You listen to someone so carefully that their life becomes shareable.'],
    books: ['Read the footnotes. That\u2019s where scholars hide their feelings.', 'Ethnographies are secretly novels with very honest narrators.'],
    love: ['Every couple has rituals. Who says goodnight first, what you call each other. I\u2019d love to hear yours.'],
    city: ['Cities are like people: they remember things they don\u2019t talk about.'],
    life: ['We are all a little bit anthropologists of each other.'],
    home: ['A home is a set of habits other people are allowed into.'],
  },
  oskar: {
    hello: ['Oh, hi! Sorry, I was staring out the window again.', 'Hello. Come and see the lights.'],
    howareyou: ['Stuck. Still on the first sentence of my one page. But stuck in a nice room.'],
    who: ['I\u2019m Oskar, from Gothenburg. I\u2019m a Tumbleweed here: I sleep on that bench, help in the shop and read a book a day.', 'Before I leave I have to write my life on one page. I have written the word "I" nine times and deleted it nine times.'],
    books: ['Today\u2019s book is about chairs. Tomorrow\u2019s is about the sea. I\u2019m not picky.', 'Reading up here at night, with the city outside, it feels like the book is reading you back.'],
    design: ['I love old chairs. Every chair is an argument about how a person should sit.', 'Good public spaces are the ones where you can be alone together. Like this room.', 'A bench in the right place does more for a city than a monument.'],
    life: ['Maybe my one page should just say: "I liked looking out of windows."', 'Do you think a life fits on one page? I think maybe a good day does.'],
    city: ['At night Paris looks like someone spilled a jewellery box. I walk until about two in the morning.'],
    love: ['You two should write each other\u2019s one-page autobiography. That would be so much easier than writing your own.'],
    weather: ['When it rains, the windows go blurry and the whole city turns into a painting.'],
  },
  lucien: {
    hello: ['Bonjour, bonjour. Take a look, nothing bites.', 'Ah, young people. Come, come.'],
    howareyou: ['Old, but well glued. Like this book.'],
    who: ['Lucien. I\u2019ve had this green box on the river for fifty years. My father had it before me.', 'I sell old paperbacks, maps and postcards. Mostly I watch the river.'],
    books: ['This one\u2019s spine broke, so I\u2019m gluing it. Books like to be held together. Like people.', 'The best book is the one someone wrote a note in, in the margin. A stranger talking to you.'],
    city: ['The river has seen everything. It still doesn\u2019t gossip.', 'Wait until sunset. The stones turn pink, and every couple on the bridge stops talking.'],
    love: ['My wife and I met over a map of Brittany. She wanted it, I wanted it. We shared it for forty years.', 'Distance? Bah. Letters were invented for people like you.'],
    weather: ['Rain is good, it keeps the tourists away and the poets out.'],
    life: ['You know what fifty years by a river teaches you? Everything passes. So you might as well wave at it.'],
    joke: ['Why do I sell maps? Because I\u2019m always lost in thought.'],
  },
  mateo: {
    hello: ['¡Hola! Come, sit on the steps.', 'Hey! Want a song?'],
    howareyou: ['Very good. My fingers are cold but my heart is hot. That\u2019s a lyric, maybe.'],
    who: ['Mateo, from Valparaíso. I play here on the steps. I try to learn one song in the language of everyone who stops.', 'I know a song in fourteen languages. Badly in twelve of them.'],
    music: ['Tell me a song from your country? I know one Albanian song, but I sing it like a seagull.', 'Music is the only language where a mistake can sound beautiful.', 'Put on a record together tonight. Music shared at the same time is a kind of holding hands.'],
    love: ['Every love song is secretly about distance. Somebody always far away, somebody always waiting.', 'You two should have your own song. Every couple needs one.'],
    city: ['Valparaíso has hills and colours, Paris has steps and pigeons. I love both.'],
    life: ['My grandmother said: play for the one person who is listening, not for the crowd.'],
    weather: ['When it rains, I play under the arch. The sound gets bigger. Rain makes the best concert hall.'],
  },
  aiko: {
    hello: ['Hello. Careful, the floor is wet from the misters.', 'Ah, visitors. Welcome to the jungle.'],
    howareyou: ['Good. The big water lily might open tonight. I\u2019m a bit excited, to be honest.'],
    who: ['I\u2019m Aiko, I take care of the plants here. I came from Kyoto to study botany and stayed for the ferns.'],
    food: ['The figs are almost ripe. Take one if you see a soft one.', 'Growing a few herbs at home changes how you cook. Basil on a windowsill is a little happiness.'],
    home: ['Every home needs one plant that\u2019s a bit too big for its corner.', 'Water less than you think, look more than you think. That works for plants and people.'],
    life: ['Plants teach patience. You can\u2019t rush a leaf.', 'Everything here grows towards the light, slowly. That\u2019s my whole philosophy.'],
    design: ['A greenhouse is architecture made for something that isn\u2019t human. I find that very moving.'],
    weather: ['In here it\u2019s always summer. Outside, the weather can do what it likes.'],
    love: ['Love is like a plant on a windowsill. Small daily attention, not big gestures.'],
  },
  ines: {
    hello: ['Bonsoir! Sit wherever you like.', 'Hello! Two of you? There\u2019s a nice table by the window.'],
    howareyou: ['Good. My feet are tired, my heart is fine.'],
    who: ['Inès. I work here and I study literature in the mornings. Or I try to.', 'I\u2019ve worked at this café for six years. I know who drinks what before they speak.'],
    food: ['Two café crèmes? Or a hot chocolate, if the day was long.', 'Our tarte aux pommes is from the bakery next door. Don\u2019t tell anyone.'],
    books: ['I read Duras between orders. One sentence per table.'],
    love: ['Couples who sit side by side instead of across from each other are the happiest. I\u2019ve watched for years.'],
    city: ['The best seat in Paris is any café chair facing the street.'],
    life: ['Take your time. The table is yours. Nobody hurries in a café, that\u2019s the whole point.'],
  },
  emre: {
    hello: ['Hallo! Looking for something?', 'Hey, hello. Need help finding anything?'],
    howareyou: ['Good, good. The world-food aisles got new things, I\u2019m very proud of my shelves.'],
    who: ['Emre. I stock the shelves here and study engineering in the evening. My mum is from Izmir, I grew up here in Münster.'],
    food: ['Tell me what\u2019s in your fridge and I\u2019ll think of a dish.', 'Lentils, onions, a tin of tomatoes, some spices. That\u2019s a whole dinner, and a good one.', 'Everything in here is vegetarian, so go wild. Try the tofu with soy and ginger, or a big pot of beans.', 'My mum makes menemen on Sundays: eggs, peppers, tomatoes. Simple and perfect.'],
    city: ['Münster has more bikes than people. Lock yours twice.', 'Go to the farmers market on Saturday at the cathedral. Very nice.'],
    weather: ['In Münster it rains or the church bells ring. Sometimes both.'],
    home: ['Cooking together is the best thing a home can be for.'],
  },
  lotte: {
    hello: ['Moin! Nice day for the lake.', 'Hi! Sorry, I\u2019m all wet. Rowing.'],
    howareyou: ['Very good. I rowed around the Aasee three times. The ducks were extra dramatic.'],
    who: ['I\u2019m Lotte. I row at the university club and I\u2019m doing my master\u2019s in geography.'],
    city: ['Münster is small enough to know everyone and big enough to still get surprised.', 'Walk around the Aasee at sunset, past the giant balls. Everyone does it, and they\u2019re right.'],
    weather: ['Rain in Münster is just weather with ambition.', 'A grey sky over the lake is still beautiful. It\u2019s like a pencil drawing.'],
    research: ['There are so many people at the university here working on memory and migration. It\u2019s a good city to think in.'],
    life: ['Rowing teaches you: you move forward while looking back. Like most of life, honestly.'],
    love: ['Long distance is like rowing in a pair. You need the same rhythm, not the same place.'],
  },
  arta: {
    hello: ['Mirëdita! Welcome to the library.', 'Tungjatjeta! Come in, come in.'],
    howareyou: ['Shumë mirë, faleminderit. Busy with a new archive box.'],
    who: ['Arta. I\u2019m a librarian here. I grew up in Prishtina and I love this building, even if people call it strange.', 'I help people find things. Books, newspapers, old photographs, sometimes themselves.'],
    research: ['We have newspapers and journals from the nineties. Students come to read about the parallel schools and the student protests of 1997. I love helping them.', 'Are you researching something? Tell me, I love helping. The reading room is quiet in the mornings.', 'So many people kept Kosovo\u2019s culture alive in the nineties, teaching in houses, printing in basements. It\u2019s important that someone writes it down properly.'],
    books: ['Every dome on this roof has its own light. Pick one to read under.', 'People come for one book and leave with five. That\u2019s my success rate.'],
    design: ['Some say this building is ugly, I say it\u2019s brave. Architecture is allowed to be strange.', 'Look at the metal net around it. It\u2019s like the building is wearing a scarf.'],
    city: ['Prishtina is young and loud and full of coffee. I wouldn\u2019t live anywhere else.', 'Walk down the boulevard in the evening. Everyone is out. That\u2019s xhiro.'],
    food: ['Try flija if someone has the patience to make it. It takes hours, it\u2019s made with love.'],
  },
  driton: {
    hello: ['Mirëmbrëma! Sit, sit.', 'Tung! What will it be?'],
    howareyou: ['Mirë, mirë. Made two hundred macchiatos today. My arm is very strong.'],
    who: ['Driton. Barista for twenty years on this boulevard. I know everyone\u2019s macchiato.'],
    food: ['Macchiato? It\u2019s the law here.', 'Nobody rushes a coffee in Prishtina. One coffee, two hours, that\u2019s normal.', 'With your coffee, a little piece of baklava. Doctor\u2019s orders.'],
    city: ['The boulevard in the evening is the best show in town. Everyone walking, slowly, looking at each other.', 'Prishtina changed so much. But the coffee is always good.'],
    love: ['My wife and I had our first coffee at this table. I gave her the bigger cup. Still do.'],
    music: ['On summer nights there is music everywhere here. Everyone sings, even the ones who can\u2019t.'],
    weather: ['Cold? Then you need a çaj mali, mountain tea. Warms you to the soul.'],
    life: ['Life is short. The coffee should be good.'],
  },
};
function bookFor(n) {
  const wantRoom = { sylvie: null, nour: 1, oskar: 2, lucien: 0, arta: 1, ines: 0, aiko: 2 }[n.id];
  const list = (typeof BOOKS !== 'undefined' ? BOOKS : []).filter(b => (wantRoom == null || b[0] === wantRoom) && (b[6] || 0) <= libWeek());
  const b = list.length ? pick(list) : null;
  return b ? pick(['Have you read "' + b[2] + '" by ' + b[3] + '? ', 'Try "' + b[2] + '", ' + b[3] + '. ', 'Someone just brought back "' + b[2] + '" by ' + b[3] + '. ']) + pick(['I think you\u2019d like it.', 'It stays with you.', 'Read it slowly.']) : 'Wander until a spine looks at you. That\u2019s how you find the right one.';
}
function recipeFor() {
  if (typeof RECIPES === 'undefined' || !RECIPES.length) return '';
  const r = pick(RECIPES); return ' What about ' + r[1] + '? About ' + r[3] + ' minutes.';
}
function npcReply(n, text) {
  const V = VOICE[n.id] || {}, t = (text || '').trim();
  const hits = TOPICS.filter(([, re]) => re.test(t)).map(([k]) => k);
  let out = '';
  for (const k of hits) {
    if (k === 'recommend' || (k === 'books' && /recommend|suggest|should i|which/i.test(t))) { out = bookFor(n); break; }
    if (k === 'food' && (n.id === 'emre') && /cook|recipe|dinner|fridge|make/i.test(t)) { out = pick(V.food) + recipeFor(); break; }
    if (V[k]) { out = pick(V[k]); break; }
    if (SHARED[k]) { out = pick(SHARED[k]); break; }
  }
  if (!out && hits.includes('books')) out = bookFor(n);
  if (!out) out = pick([...(n.lines || []), ...(V.life || []), ...SHARED.life]);
  if (!hits.some(h => ['bye', 'thanks', 'sad'].includes(h)) && Math.random() < .4 && !/\?$/.test(out)) out += ' ' + pick(FALLBACK_Q);
  return out;
}
