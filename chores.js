/* ============ Around the house: little chores you share ============
   Plants get thirsty, dishes pile up after cooking, the floor wants sweeping...
   Whoever does a chore, it's done for both of you, and the other one sees who did it. */
const H = 3600e3;
const CHORES = [
  { id: 'plants', icon: '🪴', name: 'Water the plants', every: 20 * H, room: 'home_living', props: ['plant', 'monstera'], need: 'The plants are thirsty', did: 'watered the plants', fx: 'drops' },
  { id: 'dishes', icon: '🍽️', name: 'Wash the dishes', room: 'home_kitchen', props: ['sink'], need: 'Dishes are waiting in the sink', did: 'washed the dishes', fx: 'bubbles' },
  { id: 'bed', icon: '🛏️', name: 'Make the bed', daily: true, room: 'home_bed', props: [], need: 'The bed is still messy', did: 'made the bed', fx: 'hearts' },
  { id: 'trash', icon: '🗑️', name: 'Take out the trash', every: 48 * H, room: 'home_kitchen', props: [], need: 'The trash is full', did: 'took out the trash', fx: 'dust' },
  { id: 'sweep', icon: '🧹', name: 'Sweep and tidy up', every: 72 * H, room: 'home_living', props: [], need: 'The floor needs sweeping', did: 'swept and tidied up', fx: 'dust' },
  { id: 'laundry', icon: '🧺', name: 'Do the laundry', every: 96 * H, room: 'home_bath', props: ['towel'], need: 'The laundry basket is full', did: 'did the laundry', fx: 'bubbles' },
];
const choreRec = id => (home.chores || {})[id] || null;
function choreDue(c) {
  if (c.id === 'dishes') return (home.dishes || 0) > 0;
  const r = choreRec(c.id); if (!r) return false;
  if (c.daily) { const d = new Date(), morning = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 7).getTime(); return d.getTime() >= morning && r.at < morning; }
  return Date.now() - r.at > c.every;
}
const choresDue = () => CHORES.filter(choreDue);
const choreForProp = t => CHORES.find(c => c.props.includes(t) && choreDue(c));
const atHome = () => cityOf(me.scene) === 'home';

/* a brand-new home starts tidy, so you're not greeted by a list of chores */
let choresInitAt = Date.now();
function choresInit() {
  if (home.chores || Date.now() - choresInitAt < 4000) return;
  const now = Date.now(), c = {}; CHORES.forEach(x => { if (x.id !== 'dishes') c[x.id] = { at: now - Math.random() * (x.every || 12 * H) * .5, by: '' }; });
  homeWrite({ chores: c });
}

function doChore(id) {
  const c = CHORES.find(x => x.id === id); if (!c || !me.who) return;
  if (!choreDue(c)) { toast(c.icon + ' Already done. Nothing to do here right now.'); return; }
  if (me.scene !== c.room) { goScene(c.room); toast(c.icon + ' You go home to ' + c.name.toLowerCase() + '.'); setTimeout(() => finishChore(c), 900); return; }
  finishChore(c);
}
function finishChore(c) {
  const patch = { chores: { ...(home.chores || {}), [c.id]: { at: Date.now(), by: me.who } } };
  if (c.id === 'dishes') patch.dishes = 0;
  homeWrite(patch);
  choreFx(c);
  toast(c.icon + ' You ' + c.did + '. ' + pick(['Thank you!', 'The home feels nicer.', 'Lovely.', otherName() + ' will notice.']));
  if (drawer === 'do') RENDER.do();
  updChoreBadge();
}
function choreFx(c) {
  if (viewScene !== me.scene) return;
  let spots = S.props.filter(p => c.props.includes(p.t)).map(p => { const [w, d] = dims(p); return [p.x + w / 2, p.y + d / 2]; });
  if (!spots.length) spots = [[me.x, me.y]];
  for (const [gx, gy] of spots) {
    const [sx, sy] = iso(gx, gy);
    for (let i = 0; i < 7; i++) {
      if (c.fx === 'drops') parts.push({ x: sx + Math.random() * 14 - 7, y: sy - 30 - Math.random() * 10, vy: 16 + Math.random() * 10, life: 1.2, drop: true });
      else if (c.fx === 'bubbles') parts.push({ x: sx + Math.random() * 18 - 9, y: sy - 18, vy: -10, life: 2.2, r: 1.5 + Math.random() * 2.5, bub: true });
      else if (c.fx === 'dust') parts.push({ x: sx + Math.random() * 30 - 15, y: sy - 6 - Math.random() * 6, vy: -6, life: 1.4, dust: true });
      else parts.push({ x: sx + Math.random() * 20 - 10, y: sy - 40, vy: -10, life: 2, c: '#E2384D' });
    }
  }
}

/* the other one did something: tell this one */
let choreSeen = null;
function choreNews() {
  const cur = home.chores || {};
  if (choreSeen) for (const c of CHORES) { const a = choreSeen[c.id], b = cur[c.id]; if (b && b.by && b.by !== me.who && (!a || a.at !== b.at)) toast(c.icon + ' ' + (NAME[b.by] || '') + ' ' + c.did + '.'); }
  choreSeen = JSON.parse(JSON.stringify(cur));
  updChoreBadge();
}

/* reminders: a number on the "Do" button, and a gentle note once in a while */
let choreNagged = {};
function updChoreBadge() {
  const tool = document.querySelector('.tool[data-p="do"]'); if (!tool) return;
  let b = tool.querySelector('b'); if (!b) { b = document.createElement('b'); tool.append(b); }
  const n = me.who ? choresDue().length : 0; b.textContent = n ? String(n) : ''; b.hidden = !n;
}
function choreRemind() {
  if (!me.who) return; choresInit(); updChoreBadge();
  const due = choresDue(); if (!due.length) return;
  const c = due.find(x => !choreNagged[x.id] || Date.now() - choreNagged[x.id] > (atHome() ? 15 : 45) * 60e3); if (!c) return;
  choreNagged[c.id] = Date.now();
  toast('🏠 ' + c.need + (atHome() ? '. Tap "Do" to help.' : '. When you\u2019re home, tap "Do".'));
}
setInterval(choreRemind, 60e3); setTimeout(choreRemind, 6000);

/* little signs above things that need care, drawn as readable labels */
function choreSigns() {
  if (!atHome() || viewScene !== me.scene) return;
  for (const c of choresDue()) {
    if (c.props.length) for (const p of S.props) { if (!c.props.includes(p.t)) continue; const [w, d] = dims(p); const [sx, sy] = iso(p.x + w / 2, p.y + d / 2, 34); nameTag(c.icon + ' ' + (c.id === 'plants' ? 'water me' : c.id === 'dishes' ? 'dishes' : 'laundry'), sx, sy - 8, 'rgba(47,94,70,.92)', '#fff'); }
    else if (me.scene === c.room) { const [sx, sy] = iso(S.w / 2, S.h / 2, 0); nameTag(c.icon + ' ' + c.need.toLowerCase(), sx, sy, 'rgba(47,94,70,.92)', '#fff'); }
  }
}

/* the list, shown in the "Do" panel */
function choresHTML() {
  const rows = CHORES.map(c => {
    const due = choreDue(c), r = choreRec(c.id);
    const st = due ? `<span class="due">${esc(c.need)}</span>` : r && r.by ? `Done by ${esc(r.by === me.who ? 'you' : NAME[r.by] || '')} · ${when(r.at)}` : 'All good';
    return `<li class="${due ? 'isdue' : ''}"><span class="ic" aria-hidden="true">${c.icon}</span><span class="cn"><b>${esc(c.name)}</b><small>${st}</small></span>${due ? `<button class="btn love" data-chore="${c.id}">${me.scene === c.room ? 'Do it' : 'Go do it'}</button>` : '<span class="ok" aria-label="done">✓</span>'}</li>`;
  }).join('');
  const n = choresDue().length;
  return `<h4>🏠 Around the house ${n ? `<span class="muted">(${n} to do)</span>` : '<span class="muted">(all done)</span>'}</h4><ul class="chores">${rows}</ul>`;
}
$('dBody').addEventListener('click', e => { const b = e.target.closest('[data-chore]'); if (b) doChore(b.dataset.chore); });
