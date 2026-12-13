const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = file => fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8');

function start(storage = new Map(), seed = 1507, scripted = []) {
  const context = {
    console,
    Math: Object.create(Math, {random: {value: () => {
      if (scripted.length) return scripted.shift();
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }}}),
    localStorage: {
      getItem(key) {
        return storage.get(key) ?? null;
      },
      setItem(key, value) {
        storage.set(key, String(value));
      },
      removeItem(key) {
        storage.delete(key);
      }
    }
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(source('roster.js'), context);
  vm.runInContext(source('engine.js'), context);
  assert.ok(context.G);
  return context.G;
}

function success(r) {
  assert.strictEqual(r.ok, true, JSON.stringify(r));
  return r;
}

function rejected(run, g) {
  const before = JSON.stringify(g.s);
  const result = run();
  assert.strictEqual(result.ok, false, JSON.stringify(result));
  assert.strictEqual(JSON.stringify(g.s), before);
}

const store = new Map();
const g = start(store);
const cash = () => assert.equal(g.s.money, 1980 + g.s.stats.income - g.s.stats.expense);
const total = xs => xs.reduce((a, b) => a + b, 0);
assert.equal(g.s.day, 1);
assert.equal(g.s.level, 1);
assert.equal(g.s.hot, 0);
assert.equal(g.s.orders.length, 4);
assert.equal(g.quota(), 6);
assert.equal(g.battleLeft(), 3);
assert.equal(g.s.owned.filter(Boolean).length, 3);
assert.equal(g.s.seen.filter(Boolean).length, 3);
assert.equal(g.cards.length, 1200);
assert.equal(g.packs.length, 36);
assert.equal(g.sets.length, 12);
assert.equal(new Set(g.cards.map(c => c.name)).size, 300);
assert.equal(new Set(g.cards.map(c => c.skill)).size, 600);
assert.equal(new Set(g.cards.map(c => c.desc)).size, 600);
assert.ok(g.cards.every(c => !!c.name && !!c.desc && !!c.skill));
assert.deepEqual([...g.cards.filter(c => g.s.owned[c.id]).map(c => c.id)], [10,35,60]);
for (const c of g.cards) {
  const i = c.id % 25;
  assert.equal(c.foil, c.id % 600 >= 300);
  assert.equal(c.baby, c.id >= 600);
  assert.equal(c.name, g.cards[c.id % 300].name);
  assert.equal(c.set, Math.floor((c.id % 300) / 25));
  assert.equal(c.element, [0,1,2,1,2,0,2,1,0,0,2,1][c.set]);
  assert.equal(c.rank, c.baby ? +(i >= 17) : i < 10 ? 0 : i < 17 ? 1 : i < 22 ? 2 : i < 24 ? 3 : 4);
  if (c.foil) assert.equal(c.value, Math.round(g.cards[c.id - 300].value * 2.25));
  if (c.rank === 4 && !c.foil) assert.ok(c.value >= 5000 && c.value <= 18000);
  if (c.rank === 3 && !c.foil) assert.ok(c.value >= 300 && c.value <= 600);
  if (c.baby) assert.ok(c.atk < g.cards[c.id - 600].atk && c.hp < g.cards[c.id - 600].hp);
}
// Exact opening EV, including rounding of foil and hot prices. Evaluate every series at maximum demand.
const costTable = [[],[],[]];
for (const pack of g.packs) {
  const {set, tier, odds, lastOdds, foil} = pack;
  assert.equal(pack.id, set + tier * 12);
  assert.equal(pack.guarantee, [1,2,2][tier]);
  assert.ok(Math.abs(total(odds)-1) < 1e-9 && Math.abs(total(lastOdds)-1) < 1e-9);
  let ev = 0;
  for (let rank=0;rank<5;rank++) {
    const pool = g.cards.filter(c => c.set === set && !c.foil && c.rank === rank);
    assert.equal(pool.length, [27,15,5,2,1][rank]);
    const avg = total(pool.map(c => (1-foil)*Math.round(c.value*1.2) +
      foil*Math.round(g.cards[c.id+300].value*1.2))) / pool.length;
    ev += avg * (4*odds[rank] + lastOdds[rank]);
  }
  assert.ok(ev < pack.cost, 'Profitable pack opening loop: ' + pack.id + ' EV ' + ev);
  costTable[tier].push(ev);
}
for (const [tier, list] of costTable.entries()) {
  const p = g.packs[tier*12];
  const oddsUR = (1 - (1-p.odds[4])**4*(1-p.lastOdds[4])) * 100;
  console.log(p.tier, 'hot EV', Math.min(...list).toFixed(2), Math.max(...list).toFixed(2), 'cost', p.cost, 'UR per pack', oddsUR.toFixed(4) + '%');
}
assert.equal(g.persisted, true);
assert.equal(start(store).exportSave(), g.exportSave());
for (let i = 0; i < g.s.orders.length; i++) assert.equal(g.s.orders[i].name, g.customers[i]);
for (const bad of [NaN, Infinity, -1, null, true, '1', 1.1, 99, {}]) {
  for (const fn of ['open', 'buy', 'sellPack', 'sellCard', 'lock', 'fulfill']) rejected(() => g[fn](bad), g);
}
for (const bad of [0, -1, 1.1, NaN, null, {}, 1e10, '1', true]) {
  for (const fn of ['buy', 'sellPack', 'sellCard']) rejected(() => g[fn](fn === 'sellCard' ? 10 : 0, bad), g);
}
rejected(() => g.upgrade(), g);
rejected(() => g.sellDup(), g);
rejected(() => g.open(4), g);
rejected(() => g.fulfill(3), g);
for (let i = 0; i < 3; i++) {
  const order = g.s.orders[i];
  const beforeMoney = g.s.money;
  const beforeQty = g.s.stock[order.item];
  success(g.fulfill(i));
  assert.equal(g.s.stock[order.item], beforeQty - order.qty);
  assert.equal(g.s.money, beforeMoney + order.price);
  assert.equal(g.s.orders[i].done, true);
  assert.equal(g.s.mission.progress, i + 1);
  assert.equal(g.quota(), 6);
  rejected(() => g.fulfill(i), g);
  cash();
}
success(g.buy(0, 6));
success(g.sellPack(0, 6));
assert.equal(g.quota(), 0);
rejected(() => g.sellPack(0), g);
success(g.lock(10));
rejected(() => g.sellCard(10), g);
success(g.lock(10));
success(g.sellCard(10));
assert.equal(g.s.owned[10], 0);
assert.equal(g.s.seen[10], true);
rejected(() => g.lock(10), g);
for (let i = 0; i < 3; i++) {
  const won = i !== 1;
  const r = success(g.finishBattle(i, won));
  assert.equal(r.price, won ? g.rewards[i] : g.lossReward);
  assert.equal(g.battleLeft(), 2 - i);
  assert.equal(g.s.won[i], +won);
}
cash();
rejected(() => g.finishBattle(0, false), g);
const m = g.s.mission;
const d1 = {income: g.s.income, expense: g.s.expense, money: g.s.money};
const day = success(g.nextDay());
assert.equal(day.bonus, m.reward);
assert.equal(day.income, d1.income + m.reward);
assert.equal(day.expense, d1.expense);
assert.equal(g.s.money, d1.money + m.reward);
assert.notEqual(g.s.mission.id, m.id);
assert.notEqual(g.s.hot, 0);
assert.equal(g.s.orders.length, 4);
assert.equal(g.s.income, 0);
assert.equal(g.s.expense, 0);
assert.equal(g.s.sold, 0);
assert.equal(g.s.battles, 0);
assert.equal(start(store).exportSave(), g.exportSave());
console.log('Basic operations, daily challenge, ledgers, locking and transaction safety passed');

const saved = g.exportSave();
for (const bad of [null, '', '{', '[]', '{}', 'x'.repeat(100000)]) {
  rejected(() => g.importSave(bad), g);
}
for (const corrupt of [
  s => {s.orders[0].name = '<script>alert()</script>';},
  s => {s.orders[0].type = '<img>';},
  s => {s.orders[0].qty = -1;},
  s => {s.orders[0].price = 987654;},
  s => {s.owned[0] = '5';},
  s => {s.stock = [];},
  s => {s.level = 6;},
  s => {s.stats.income = -5;},
  s => {s.hot = '1';},
  s => {s.hot = 3;},
  s => {s.stock[3] = 1;},
  s => {s.seen[1199] = true;},
  s => {s.orders[0].item = 3;},
  s => {s.locked[2] = true;},
  s => {s.mission.progress = 99;},
  s => {s.mission.id = 99;},
  s => {s.battles = 99;}
]) {
  const raw = JSON.parse(saved);
  corrupt(raw);
  rejected(() => g.importSave(JSON.stringify(raw)), g);
}
const edited = JSON.parse(saved);
edited.inject = '<script>';
edited.mission.desc = '<img>';
edited.mission.reward = 100000;
edited.orders[0].untrusted = true;
edited.stats.untrusted = true;
success(g.importSave(JSON.stringify(edited)));
assert.equal(g.exportSave(), saved);
success(g.reset());
assert.equal(g.s.day, 1);
success(g.importSave(saved));
assert.equal(g.exportSave(), saved);
assert.equal(start(store).exportSave(), saved);
const blocked = start(null);
assert.equal(blocked.persisted, false);
success(blocked.open(1));
assert.equal(blocked.persisted, false);
success(blocked.importSave(saved));
assert.equal(blocked.exportSave(), saved);
const firstCard = start(new Map(), 1, [0,0,.9,0,0,.9]);
success(firstCard.open(0));
assert.ok(firstCard.s.owned[0]);
success(firstCard.lock(0));
rejected(() => firstCard.fulfill(3), firstCard);
success(firstCard.lock(0));
success(firstCard.sellDup());
const beforeCard = firstCard.s.money;
success(firstCard.fulfill(3));
assert.equal(firstCard.s.money, beforeCard + firstCard.s.orders[3].price);
assert.equal(firstCard.s.owned[0], 0);
assert.equal(firstCard.s.seen[0], true);
rejected(() => firstCard.fulfill(3), firstCard);
console.log('Save reload, export, validation, filtering and blocked-storage fallback passed');

success(g.reset());
g.s.money = 50000000;
function verifyUnlocked(level) {
  assert.equal(g.sets.filter((_, i) => g.unlocked(i)).length, [0,3,6,8,10,12][level]);
  for (const pack of g.packs) {
    assert.equal(g.requiredLevel(pack.set), [1,1,1,2,2,2,3,3,4,4,5,5][pack.set]);
    if (!g.unlocked(pack.set)) rejected(() => g.buy(pack.id), g);
  }
  for (let i=0;i<24;i++) {
    assert.ok(g.unlocked(g.s.hot));
    for (const order of g.s.orders) {
      const kind = order.type === 'pack' ? g.packs : g.cards;
      assert.ok(g.unlocked(kind[order.item].set));
      if (order.type === 'card' && g.cards[order.item].rank > 1) assert.ok(g.s.owned[order.item] > 1);
    }
    success(g.nextDay());
  }
}
verifyUnlocked(1);
for (let level = 1; level <= 4; level++) {
  const quota = g.quota(), battles = g.battleLeft();
  const mission = JSON.stringify(g.s.mission);
  success(g.upgrade());
  assert.equal(g.quota(), quota + 2);
  assert.equal(g.battleLeft(), battles + 1);
  assert.equal(g.s.level, level + 1);
  assert.equal(JSON.stringify(g.s.mission), mission);
  success(g.nextDay());
  assert.equal(g.s.orders.length, 4 + level);
  assert.equal(new Set(g.s.orders.map(o => o.name)).size, g.s.orders.length);
  verifyUnlocked(level+1);
}
assert.equal(g.upgradeCost(), 0);
rejected(() => g.upgrade(), g);
for (const pack of g.packs) {
  const count = 500;
  success(g.buy(pack.id, count));
  const before = total(g.s.owned);
  const beforeFoils = g.s.stats.foils;
  const seen = [...g.s.seen];
  for (let k = 0; k < count; k++) {
    const r = success(g.open(pack.id));
    assert.equal(r.ids.length, 5);
    for (let i = 0; i < 5; i++) {
      const id = r.ids[i], card = g.cards[id];
      assert.equal(card.set, pack.set);
      assert.equal(r.fresh[i], !seen[id]);
      seen[id] = true;
      if (i === 4) assert.ok(card.rank >= pack.guarantee);
    }
  }
  assert.ok(Math.abs((g.s.stats.foils - beforeFoils) / (count * 5) - pack.foil) < .05);
  assert.equal(total(g.s.owned) - before, count * 5);
}
assert.ok(g.s.seen.filter(Boolean).length > 1150);
// Inject exact random values to reach both forms of each card without relying on rare natural pulls.
const forced = [];
const scripted = start(new Map(), 780, forced);
scripted.s.money = 50000000;
while(scripted.s.level < 5) success(scripted.upgrade());
for (const set of scripted.sets.keys()) {
  success(scripted.buy(set,100));
  const p = scripted.packs[set];
  for (const rank of scripted.ranks.keys()) {
    const pool = scripted.cards.filter(c => c.set===set && !c.foil && c.rank===rank);
    for (const [index,card] of pool.entries()) {
      for (const isFoil of [false,true]) {
        forced.push(total(p.odds.slice(0,rank)) + p.odds[rank]/2, (index+.5)/pool.length, isFoil ? 0 : .9999);
        assert.equal(success(scripted.open(set)).ids[0], card.id + (isFoil ? 300 : 0));
      }
    }
  }
}
assert.ok(scripted.s.seen.every(Boolean));
for (const c of g.cards) {
  g.s.seen[c.id] = true;
  g.s.owned[c.id] += 2;
}
success(g.lock(0));
const locked = g.s.owned[0];
const quote = g.dup(0);
const price = g.s.money;
const sale = success(g.sellDup(0));
assert.equal(sale.qty, quote.qty);
assert.equal(price + quote.price, g.s.money);
assert.equal(g.s.owned[0], locked);
assert.equal(g.dup(0).qty, 0);
assert.equal(g.s.owned[1], 1);
assert.ok(g.s.owned[25] > 1);
success(g.sellDup());
assert.equal(g.s.owned[0], locked);
success(g.lock(0));
success(g.sellDup());
assert.ok(g.s.owned.every(n => n === 1));
assert.equal(g.dup().qty, 0);
assert.equal(start(store).exportSave(), g.exportSave());
console.log('Upgrades, all 1200 cards reachable, 18000 random packs, foil rates, guarantees, new-card flags, repeat sale passed');

const tasks = new Set();
for (let i = 0; i < 100; i++) {
  const m = g.s.mission;
  tasks.add(m.id);
  for (const order of g.s.orders.filter(o => o.type === 'pack')) {
    success(g.buy(order.item, order.qty));
    success(g.fulfill(order.id));
  }
  success(g.buy(0, 32));
  success(g.sellPack(0, g.quota()));
  for (let j = 0; j < 11; j++) success(g.open(0));
  success(g.sellDup());
  while (g.battleLeft()) success(g.finishBattle(2, true));
  assert.equal(m.progress, m.target, m.desc);
  const previous = g.s.hot;
  assert.equal(success(g.nextDay()).bonus, m.reward);
  assert.notEqual(g.s.hot, previous);
  assert.notEqual(g.s.mission.id, m.id);
  assert.equal(start(store).exportSave(), g.exportSave());
}
assert.equal(tasks.size, 7);
assert.ok(g.achievements().every(a => a.done));
success(g.reset());
g.s.money = 2;
assert.equal(success(g.nextDay()).aid, g.packs[0].cost-2);
success(g.buy(0));
assert.equal(g.s.money, 0);
console.log('100 days, 7 mission types,', g.achievements().length, 'achievements, daily refresh and aid passed');
