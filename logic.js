// Kirana Rush: a corner shop where everybody wants credit and nobody has change.
export const GOODS = { milk: ['Milk', 28], bread: ['Bread', 40], eggs: ['Egg', 7], noodles: ['Noodles', 14], soap: ['Soap', 33], chips: ['Chips', 20], tea: ['Tea', 46], biscuits: ['Biscuits', 10], salt: ['Salt', 24], matches: ['Matches', 2] };
export const NOTES = [500, 200, 100, 50, 20, 10, 5, 2, 1], DAYS = 5, LONG = 75, SEATS = 3, COST = 0.6, RENT = 2100, START = { 500: 0, 200: 0, 100: 2, 50: 3, 20: 5, 10: 8, 5: 6, 2: 8, 1: 8 };
// trust: how often the money really comes back. calm: how slowly they become angry. toffee: how many toffees they accept as change.
export const PEOPLE = {
  sharma: { name: 'Sharma Uncle', trust: 0.95, calm: 1, toffee: 3, ask: 'Put it in the book. I have never missed a payment since 1987.' },
  bunty: { name: 'Bunty', trust: 0.1, calm: 1.3, toffee: 12, ask: 'Papa will pay. He does not know it yet, but he will.' },
  dadi: { name: 'Dadi', trust: 0.9, calm: 1.6, toffee: 4, ask: 'I left my purse under the pillow, beta.' },
  pinky: { name: 'Pinky Aunty', trust: 0.75, calm: 0.75, toffee: 2, ask: 'Write it down, na? We are practically family.' },
  hero: { name: 'Gym Bhaiya', trust: 0.35, calm: 0.85, toffee: 1, ask: 'These shorts have no pockets, bro.' },
  prof: { name: 'Professor', trust: 1, calm: 0.8, toffee: 0, ask: 'I seem to have brought a library card and no money.' },
  star: { name: 'Influencer', trust: 0.05, calm: 0.9, toffee: 5, ask: 'I can pay you in exposure!' },
  cop: { name: 'Hawaldar', trust: 0.5, calm: 0.9, toffee: 3, ask: 'You know where I work. I know where you work.' },
};
export const sum = (m) => Object.entries(m).reduce((s, [n, k]) => s + n * k, 0);
export const bill = (c) => Object.entries(c.wants).reduce((s, [g, n]) => s + GOODS[g][1] * n, 0);
export function shop(r = Math.random) { const w = { r, day: 1, t: 0, next: 0.5, till: { ...START }, tray: {}, toffees: 0, line: Array(SEATS).fill(null), at: null, book: {}, name: 5, goods: 0, sold: 0, lost: 0, news: [], over: false, id: 0, seen: [] }; return w; }
const pick = (w, l) => l[Math.floor(w.r() * l.length)];
function visitor(w) {
  const here = w.line.filter(Boolean).map((c) => c.who), who = pick(w, Object.keys(PEOPLE).filter((k) => !here.includes(k) && w.seen.at(-1) !== k)), wants = {}, kinds = 1 + Math.floor(w.r() * Math.min(3, 1 + w.day * 0.6)); w.seen.push(who);
  for (let i = 0; i < kinds; i++) wants[pick(w, Object.keys(GOODS))] = 1 + Math.floor(w.r() * (w.r() < 0.3 ? 3 : 2));
  const c = { id: w.id++, who, wants, got: {}, stage: 'order', mood: 1, had: false }; c.total = bill(c); c.pays = w.r() < 0.42 ? 'book' : 'cash'; c.cash = purse(w, c.total); c.small = w.r() < 0.6; return c;
}
// People come with the big note they got from the machine, of course.
export function purse(w, total) { const big = NOTES.filter((n) => n >= total); if (!big.length) return { 500: Math.ceil(total / 500) }; const u = w.r(); if (u < 0.2) return change(START, total) ?? { [big.at(-1)]: 1 }; if (u < 0.75) return { [big.at(-1)]: 1 }; return { [big[Math.max(0, big.length - 2)]]: 1 }; }
// The fewest notes from this till that make this amount, or null
export function change(till, need) { const go = (i, left) => { if (!left) return {}; if (i >= NOTES.length) return null; const n = NOTES[i]; for (let k = Math.min(till[n] ?? 0, Math.floor(left / n)); k >= 0; k--) { const m = go(i + 1, left - k * n); if (m) return k ? { ...m, [n]: k } : m; } return null; }; return go(0, need); }
const move = (from, to, m) => { for (const [n, k] of Object.entries(m)) { from[n] = (from[n] ?? 0) - k; to[n] = (to[n] ?? 0) + k; } };
const leave = (w, i, how) => { const c = w.line[i]; w.line[i] = null; if (w.at === i) { w.at = null; move(w.tray, w.till, { ...w.tray }); w.tray = {}; w.toffees = 0; } w.news.push([how, c]); };
const angry = (w, i, how) => { w.name = Math.max(0, w.name - 1); w.lost++; leave(w, i, how); if (!w.name) { w.over = true; w.why = 'name'; } };
export function step(w, dt) {
  if (w.over || w.shut) return w; w.t += dt; w.next -= dt;
  if (w.t < LONG && w.next <= 0) { const i = w.line.indexOf(null); if (i >= 0) { w.line[i] = visitor(w); w.next = Math.max(2.6, 7 - w.day * 0.75) * (0.7 + w.r() * 0.6); w.news.push(['come', w.line[i]]); } else w.next = 1; }
  w.line.forEach((c, i) => { if (!c || w.over) return; c.mood -= (dt / (46 - w.day * 1.8)) / PEOPLE[c.who].calm; if (c.mood <= 0) angry(w, i, 'gone'); });
  if (!w.over && w.t >= LONG && !w.line.some(Boolean)) night(w); return w;
}
// The shop closes. The man with the van wants his money for the goods, and some of the people in the book remember to pay.
function night(w) { w.shut = true; w.van = Math.round(w.goods * COST); w.goods = 0; for (let n = w.van; n > 0; n--) { const m = change(w.till, n); if (m) { move(w.till, {}, m); break; } } w.paid = []; w.owed = []; for (const [who, n] of Object.entries(w.book)) { if (!n) continue; if (w.r() < PEOPLE[who].trust) { w.paid.push([who, n]); w.book[who] = 0; coins(w, n); } else w.owed.push([who, n]); } if (w.day >= DAYS) { w.over = true; w.why = sum(w.till) >= RENT ? 'rent' : 'poor'; } }
function coins(w, n) { for (const k of NOTES) { const m = Math.floor(n / k); w.till[k] += m; n -= m * k; } }
export function morning(w) { if (w.over || !w.shut) return; w.day++; w.t = 0; w.next = 0.5; w.shut = false; w.name = Math.min(5, w.name + 1); // the bank gives small coins for one big note
  let big = [100, 200, 500].find((n) => w.till[n] > 0); if (big) { w.till[big]--; const gift = change({ 50: 1, 20: 2, 10: 3, 5: 4, 2: 5, 1: 5, 100: 9 }, big); move({}, w.till, gift); } }
export function serve(w, i) { if (w.at === i || !w.line[i]) return; if (w.at !== null) { move(w.tray, w.till, { ...w.tray }); w.tray = {}; w.toffees = 0; } w.at = i; }
export function put(w, g) { const c = w.line[w.at]; if (!c || c.stage !== 'order') return null; if ((c.got[g] ?? 0) >= (c.wants[g] ?? 0)) { c.mood -= 0.12; return 'wrong'; } c.got[g] = (c.got[g] ?? 0) + 1; if (Object.entries(c.wants).every(([k, n]) => c.got[k] === n)) c.stage = c.pays === 'book' ? 'book' : 'pay'; return c.stage === 'order' ? 'ok' : 'full'; }
export const due = (c) => sum(c.cash) - c.total;
export function give(w, n) { const c = w.line[w.at]; if (c?.stage !== 'pay' || (w.till[n] ?? 0) < 1) return false; move(w.till, w.tray, { [n]: 1 }); return true; }
export function back(w, n) { if (w.tray[n] > 0) move(w.tray, w.till, { [n]: 1 }); }
export function toffee(w) { const c = w.line[w.at]; if (c?.stage !== 'pay') return false; if (w.toffees >= PEOPLE[c.who].toffee) { c.mood -= 0.15; return false; } w.toffees++; return true; }
// "Do you have it smaller?" Once for each person, and only some of them do
export function smaller(w) { const c = w.line[w.at]; if (c?.stage !== 'pay' || c.had || !due(c)) return null; c.had = true; c.mood -= 0.1; if (!c.small) return false; c.cash = change({ 500: 9, 200: 9, 100: 9, 50: 9, 20: 9, 10: 9, 5: 9, 2: 9, 1: 9 }, c.total); return true; }
export function pay(w) {
  const c = w.line[w.at]; if (c?.stage !== 'pay') return null; const given = sum(w.tray) + w.toffees, d = due(c); if (given < d) { c.mood -= 0.2; return 'less'; }
  for (const n in c.cash) w.till[n] = (w.till[n] ?? 0) + c.cash[n]; w.tray = {}; const extra = given - d; w.sold++; w.goods += c.total; w.toffees = 0; const i = w.at; leave(w, i, extra ? 'lucky' : 'paid'); return extra ? 'lucky' : 'paid';
}
export function credit(w, yes) { const c = w.line[w.at]; if (c?.stage !== 'book') return null; if (yes) { w.book[c.who] = (w.book[c.who] ?? 0) + c.total; w.sold++; w.goods += c.total; leave(w, w.at, 'book'); return 'book'; } if (w.r() < 0.55) { c.stage = 'pay'; c.found = true; c.mood -= 0.1; return 'found'; } leave(w, w.at, 'without'); return 'without'; }
