// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAVE, FIRST, TOTAL, PLAN, WORKS, MARLA, ITEMS, FIN, COST, FITEM, GEXT, FEXT, DPA, STAIR, FIT, ROOM0, CHANGED, D, TSIZE, TSTEEL, GN, NPL, SETPRICES, DAY, CONN, SITE, KEEP, STAGES, TRADES, TCOST } from '../src/engine/calculator.js';
import { PDF } from '../src/engine/report.js';
import { READ, SAMPLE } from '../src/engine/planReader.js';

const pkr = (v) => Math.round(v * 1000) * 1000;
const sum = (a) => a.reduce((s, v) => s + pkr(v), 0);
const house = (change) => SAVE({ ...FIRST, ...change });

test('sample house total in each city', () => {
  for (const [city, total] of [[0, 14170000], [1, 15217000], [2, 15296000]]) {
    house({ city });
    assert.equal(pkr(TOTAL()), total);
  }
});

test('items and payment stages always add up to the total', () => {
  for (const st of [1, 2]) for (const bn of [1, 2, 3]) for (const cp of [0, 1]) for (const fin of [0, 1, 2]) for (const city of [0, 1, 2]) {
    house({ st, bn, cp, fin, city });
    const items = sum(ITEMS.map(COST)) + sum(FIN.map(FITEM)) + pkr(GEXT()) + pkr(FEXT()) + pkr(CONN()) + pkr(KEEP());
    assert.equal(items, pkr(TOTAL()));
    assert.equal(sum(STAGES().map((s) => s[2])), pkr(TOTAL()));
  }
});

test('a typed labour rate changes the total by that labour, in the house and the boundary wall, plus street lines and safety money', () => {
  house({});
  const before = TOTAL(), wall = GEXT(), old = TCOST(TRADES().find((t) => t.k === 'mbri'));
  house({ rate: { mbri: '100' } });
  const now = TCOST(TRADES().find((t) => t.k === 'mbri'));
  assert.ok(now > old);
  assert.ok(Math.abs(TOTAL() - before - (now - old + GEXT() - wall) * 1.02 * 1.1) < 0.0035);
});

test('plan reader finds the rooms in the sample plan', () => {
  const r = READ(SAMPLE);
  assert.equal(r.put.bn, 2);
  assert.deepEqual([r.put.pw, r.put.pd], [11, 17]);
});

test('the PDF report has seven pages', () => {
  house({});
  assert.match(PDF(), /\/Count 7/);
});

test('strip footing runs the full wall length, and column footings are 3 x 3 ft x 9 inch', () => {
  house({ bn: 3, tn: 3 });
  const p = PLAN(), q = (id) => WORKS().find((w) => w.id === id).q;
  assert.ok(Math.abs(q('sf') - p.L9 * 3 * 0.5) < 1e-6);
  assert.ok(Math.abs(q('s2') - p.L4 * 2 * 0.5) < 1e-6);
  assert.ok(Math.abs(q('ft') - (p.cols.length + p.pcs.length) * 9 * 0.75) < 1e-6);
});

test('strip footing bars: 6 and 9 inch under 9 inch walls, 9 and 9 inch under partitions', () => {
  house({});
  const p = PLAN(), bars = (id) => WORKS().find((w) => w.id === id).l4;
  assert.ok(Math.abs(bars('sf') - p.L9 * (5 + 5)) < 1e-6);
  assert.ok(Math.abs(bars('s2') - p.L4 * (2 + 3)) < 1e-6);
});

test('one marla is 272.25, 250 or 225 sq ft', () => {
  for (const [ml, size] of [[272, 272.25], [250, 250], [225, 225]]) {
    house({ ml });
    assert.equal(MARLA(size * 5), 5);
  }
});

test('a plan without a verandah, porch or columns gets none', () => {
  const line = (s, x, y) => ({ s, x, y, w: s.length * 4, h: 8, p: 1 });
  const r = READ([line('BED ROOM', 100, 400), line(`12'-0" X 14'-0"`, 95, 390), line('KITCHEN', 250, 400), line(`8'-0" X 10'-0"`, 245, 390)]);
  assert.deepEqual([r.put.vd, r.put.cp, r.put.co], [0, 0, 0]);
  house(r.put);
  const p = PLAN();
  assert.ok(!p.R.some((q) => q.k === 'verandah' || q.k === 'porch'));
  assert.equal(p.cols.length + p.pcs.length, 0);
  for (const id of ['ft', 'cl', 'bm']) assert.equal(WORKS().find((w) => w.id === id).q, 0);
});

test('the user can type a marla size', () => {
  house({ ml: 1, myml: '216' });
  assert.equal(MARLA(2160), 10);
});

test('the plot leaves the open spaces the bylaws ask for', () => {
  house({});
  let s = SITE();
  assert.deepEqual([s.a.id, s.f, s.need, s.s1, s.s2], ['pda', 10, 10, 5, 0]);
  assert.ok(s.r >= s.need - 1e-9 && s.open > 0);
  for (const city of [0, 1, 2]) for (const au of [0, 1]) for (const bn of [1, 2, 3]) {
    house({ city, au, bn, cy: 5 });
    s = SITE();
    assert.ok(s.r >= s.need - 1e-9);
    assert.ok((s.area - s.open) / s.area <= s.cov / 100 + 1e-9);
  }
});

test('grey structure holds the underground tank and boundary, finishing holds the roof tanks and gate', () => {
  house({});
  const full = TOTAL();
  assert.ok(Math.abs(GEXT() - 0.258 - 1.079) < 0.002);
  assert.ok(Math.abs(FEXT() - 0.08 - 0.04 - 0.14) < 1e-9);
  house({ bdy: 0 });
  assert.ok(TOTAL() < full);
});

test('the DPC is 1 inch PCC over the full plinth width, with no steel', () => {
  for (const band of [0, 1]) {
    house({ band });
    const p = PLAN(), d = WORKS().find((w) => w.id === 'dp');
    assert.ok(Math.abs(DPA() - (p.L9 * 1.125 + p.L4 * 0.75)) < 1e-9);
    assert.ok(Math.abs(d.q - DPA() / 12) < 1e-9);
    assert.equal(d.t, 0);
  }
});

test('one 500 gallon roof tank costs half of two', () => {
  house({ tr: 500 });
  assert.equal(NPL(), 1);
  assert.ok(Math.abs(FEXT() - 0.04 - 0.04 - 0.14) < 1e-9);
});

test('stairs are worked out from the floor height', () => {
  const s = STAIR();
  assert.equal(s.n, 20);
  assert.ok(Math.abs(s.r - 6.9) < 1e-9);
  assert.ok(Math.abs(s.q - (18 * Math.hypot(0.575, 10 / 12) * 3.75 * 0.5 + 16 + 18 * 0.575 * (10 / 12) / 2 * 3.75)) < 1e-9);
});

test('new prices change the total and the date, and bad prices are refused', () => {
  house({});
  const before = TOTAL();
  const good = JSON.parse(readFileSync(new URL('../public/prices.json', import.meta.url)));
  assert.equal(SETPRICES(good), true);
  assert.equal(TOTAL(), before);
  assert.equal(SETPRICES({ ...good, cement: [15, 1622, 1468] }), false);
  assert.equal(SETPRICES({ ...good, updated: '2026-01-01' }), false);
  assert.equal(SETPRICES({ ...good, updated: '2999-01-01' }), false);
  assert.equal(SETPRICES({ ...good, sand: undefined }), false);
  assert.equal(TOTAL(), before);
  assert.equal(SETPRICES({ ...good, cement: [1600, 1700, 1600] }), true);
  assert.ok(TOTAL() > before);
  assert.equal(DAY('2026-12-30'), '30 December 2026');
});

test('every verandah and porch roof stands on columns, on each floor that has one', () => {
  for (const st of [1, 2]) for (const bn of [1, 2, 3]) for (const dr of [0, 1]) for (const cp of [0, 1]) for (const co of [0, 1]) {
    house({ st, bn, tn: bn, dr, cp, co });
    const p = PLAN();
    assert.ok(p.cols.length >= 1 && p.nv === st);
    if (cp) assert.ok(p.pcs.length >= 2);
    assert.ok(WORKS().find((w) => w.id === 'cl').q > 0);
  }
  house({ st: 2 });
  const roofed = [TOTAL(), WORKS().find((w) => w.id === 'cl').q];
  house({ st: 2, vu: 0 });
  assert.equal(PLAN().nv, 1);
  assert.ok(TOTAL() < roofed[0] && WORKS().find((w) => w.id === 'cl').q < roofed[1]);
});

test('room labels always fit inside their room', () => {
  for (const [w, h] of [[30, 25], [45, 30], [70, 24], [90, 90], [160, 12], [26, 90]]) for (const [n, d] of [['Bedroom', '13 × 14'], ['Spare room', '9 × 14'], ['Bath', '7 × 7'], ['کچن', '8 × 10']]) {
    const out = FIT(n, d, 100, 200, w, h);
    assert.ok(out.length >= 1 || w <= 30); // a name too wide for a narrow passage is left out
    for (const l of out) assert.ok(l.y > 200 && l.y < 200 + h + 1 && l.fs <= 14 && l.fs >= 6.5);
  }
});

test('foundation PCC stays 4 inches and only the RCC strip gets thicker', () => {
  const q = (id) => WORKS().find((w) => w.id === id).q;
  house({});
  const p = PLAN(), pcc = q('pf'), rcc = q('sf'), brick = q('bf'), cost = TOTAL();
  assert.ok(Math.abs(pcc - (p.L9 * 3 + p.L4 * 2 + (p.cols.length + p.pcs.length) * 9) / 3) < 1e-9);
  house({ rc: 12, pcc: 12 });
  assert.equal(q('pf'), pcc);
  assert.ok(Math.abs(q('sf') - 2 * rcc) < 1e-9);
  assert.ok(q('bf') < brick && TOTAL() > cost);
});

test('the underground tank holds its gallons, UK or US, and its steel is counted bar by bar', () => {
  for (const [gu, cf] of [[0, 0.16054], [1, 0.13368]]) for (const tg of [1000, 1500, 2000]) {
    house({ gu, tg });
    const z = TSIZE();
    assert.ok(Math.abs(z.v - tg * cf) < 1e-9);
    assert.ok(z.l * z.w * 4.5 >= z.v && z.water <= 4.5 && z.l >= z.w);
  }
  house({});
  assert.equal(GN(), 'UK');
  const z = TSIZE(), s = TSTEEL();
  assert.deepEqual([z.l, z.w, z.h], [6, 6, 5]);
  assert.ok(Math.abs(s.ft - (2 * 2 * 15 * (7 - 1 / 3) + 52 * 8 + 11 * 30)) < 1e-6);
  assert.ok(Math.abs(s.kg - s.ft * 0.303 * 1.08) < 1e-6);
});

test('clearing the plan brings back the sample rooms and keeps the city and prices', () => {
  house({ bn: 3, kw: '13', kd: '15', cp: 0, pf: 'old.pdf', city: 1, rate: { cement: '1500' } });
  assert.equal(CHANGED(), true);
  SAVE(ROOM0());
  assert.equal(CHANGED(), false);
  assert.deepEqual([D.bn, D.kw, D.kd, D.cp, D.pf, D.city, D.rate.cement], [2, 8, 10, 1, '', 1, '1500']);
});

const plan = (name) => {
  const { L, ...parts } = JSON.parse(readFileSync(new URL('./fixtures/' + name + '.json', import.meta.url), 'utf8'));
  return Object.assign(L, { sq: parts.sq, box: parts.box, seg: parts.seg });
};

test('a two-floor PDF is copied floor by floor, with its own rooms', () => {
  const r = READ(plan('two-floor-plan')), [ground, first] = r.put.lay.f;
  assert.equal(r.put.lay.f.length, 2);
  const names = (f) => f.map((q) => q.n).join('|');
  assert.match(names(ground), /Kitchen/);
  assert.doesNotMatch(names(first), /Kitchen/);
  assert.match(names(first), /Study/);
  assert.equal(first.find((q) => /over porch/i.test(q.n)).k, 'bed');
  assert.equal([...ground, ...first].filter((q) => q.k === 'bed').length, 6);
  assert.equal([...ground, ...first].filter((q) => q.k === 'bath').length, 4);
  for (const q of [...ground, ...first]) if (q.s) assert.ok(Math.abs(q.w - q.s[0]) < 1.4 && Math.abs(q.d - q.s[1]) < 1.4, q.n + ' ' + q.w + ' x ' + q.d);
  house({ ...r.put });
  assert.equal(PLAN(0).R.filter((q) => q.k === 'porch').length, 1);
  assert.equal(PLAN(1).R.filter((q) => q.k === 'porch').length, 0);
});

test('a copied plan adds up: items, stages and total agree in every city and finish', () => {
  for (const name of ['two-floor-plan', 'line-drawn-plan']) for (const city of [0, 1, 2]) for (const fin of [0, 1, 2]) {
    house({ ...READ(plan(name)).put, city, fin });
    const items = sum(ITEMS.map(COST)) + sum(FIN.map(FITEM)) + pkr(GEXT()) + pkr(FEXT()) + pkr(CONN()) + pkr(KEEP());
    assert.equal(items, pkr(TOTAL()));
    assert.equal(sum(STAGES().map((s) => s[2])), pkr(TOTAL()));
  }
});

test('a note about columns in small print is not read as a drawn column', () => {
  assert.equal(READ(plan('two-floor-plan')).put.co, 0);
});

test('Reset removes a copied plan', () => {
  house({});
  const before = TOTAL();
  house({ ...READ(plan('two-floor-plan')).put });
  assert.ok(D.lay && TOTAL() > before);
  SAVE(ROOM0());
  assert.ok(!D.lay);
  assert.equal(TOTAL(), before);
});
