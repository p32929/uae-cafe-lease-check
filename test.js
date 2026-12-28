// Run: node test.js
const assert = require('assert');
const { read, check } = require('./calc.js').LeaseCheck;
const good = { cash: '500,000', sign: '19000', rent: '189000', cheques: '4', build: '3', open: '385000', shut: '10000', run: '62000', sales: '95000' };

// Worked out by hand: 4 cheques of 47,250 on signing day and in months 4, 7 and 10.
// Building months 1 to 3 cost 385,000 / 3 + 10,000 each; an open month brings 95,000 - 62,000 = 33,000.
const hand = [433750, 295416.67, 157083.33, 18750, 4500, 37500, 70500, 56250, 89250, 122250, 108000, 141000, 174000];
const r = check(read(good).values);
hand.forEach((h, m) => assert(Math.abs(r.months[m].left - h) < 0.01, `month ${m}: ${r.months[m].left}, by hand ${h}`));
assert.strictEqual(r.low.m, 4); assert.strictEqual(r.firstBelow, null);
assert.strictEqual(r.openMonth, 17250); assert.strictEqual(Math.round(r.afterNextCheque), 126750);

// Rent months for every number of cheques
const due = { 1: [0], 2: [0, 7], 3: [0, 5, 9], 4: [0, 4, 7, 10], 6: [0, 3, 5, 7, 9, 11], 12: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
for (const n in due) assert.deepStrictEqual(check(read({ ...good, cheques: n }).values).months.filter(x => x.rent).map(x => x.m), due[n]);

// Open at once: all costs before opening fall on signing day. Building for 12 months: no sales.
assert.strictEqual(check(read({ ...good, build: '0' }).values).months[0].left, 500000 - 19000 - 47250 - 385000);
assert(check(read({ ...good, build: '12' }).values).months.every(x => x.into === 0));
// 0 left is not "cash runs out"; one dirham less is
const zero = { cash: '29000', sign: '19000', rent: '120000', cheques: '12', build: '0', open: '0', shut: '0', run: '10000', sales: '20000' };
assert.strictEqual(check(read(zero).values).firstBelow, null);
assert.strictEqual(check(read({ ...zero, cash: '28999' }).values).firstBelow.m, 0);

// Wrong input: always a message for that field, never a number
let n = 0;
const bad = ['', '   ', 'abc', '-5', '−5', '1e6', '180.000', '180 000', '1,80,000', '180,00', 'AED 5000', '5000 AED', '١٠٠٠', 'NaN', 'Infinity', '0x10', '999999999999', '5k', '1.2.3', '+5000', undefined, null];
for (const id of Object.keys(good)) for (const v of bad) {
  const x = read({ ...good, [id]: v }); n++;
  assert(!x.ok && x.errors[id].length > 15 && Object.keys(x.errors).length === 1 && !(id in x.values), `${id} = ${v}`);
}
for (const [id, v] of [['rent', '0'], ['rent', '4999'], ['run', '0'], ['run', '999'], ['sales', '90'], ['build', '13'], ['build', '2.5'], ['cheques', '5'], ['cheques', '0']]) { n++; assert(read({ ...good, [id]: v }).errors[id], `${id} = ${v}`); }
assert.strictEqual(Object.keys(read({}).errors).length, 9);
for (const id of ['cash', 'sign', 'open', 'shut', 'sales']) assert(read({ ...good, [id]: '0' }).ok, id + ' may be 0');
console.log(`all right: 13 months by hand, 6 cheque plans, ${n} wrong inputs refused`);
