// The calculator. Pure formulas, no AI: the same rooms and rates always give the same total.
import { Logic } from './logic.js';

// Quantities are taken off a room-by-room plan: load-bearing brick walls on strip footings, RCC roof slab, no RCC frame.
// Starting rates: national planning rates, 24 Dec 2026; labour is a Lahore figure. The user's own rates replace them.
const ITEMS = [
  ['cement', 0.5138, 1557, 'Cement', 'سیمنٹ', 'bags', 'بوری', '#8b989d'],
  ['sand', 1.589, 90, 'Sand', 'ریت', 'cu ft', 'مکعب فٹ', '#e6b84c'],
  ['bajri', 1.3612, 130, 'Bajri', 'بجری', 'cu ft', 'مکعب فٹ', '#5d6c73'],
  ['steel', 3.787, 262000, 'Steel', 'سریا', 'tons', 'ٹن', '#2f6d94'],
  ['bricks', 29.03, 20, 'Bricks', 'اینٹیں', 'bricks', 'عدد', '#b4472e'],
  ['labour', 1, 680, 'Labour', 'مزدوری', 'sq ft', 'مربع فٹ', '#1f7355'],
  ['dig', 1, 40, 'Excavation', 'بنیاد کی کھدائی', 'cu ft', 'مکعب فٹ', '#a98b72'],
  ['roof', 1, 150, 'Waterproofing', 'چھت کی حفاظت', 'sq ft', 'مربع فٹ', '#6f7f3a'],
];
const FIN = [
  ['floor', 26, 'Floors and tiles', 'فرش اور ٹائل'],
  ['wood', 19, 'Doors and cupboards', 'دروازے اور الماری'],
  ['bath', 17, 'Sanitary fittings', 'سینیٹری کا کام'],
  ['power', 13, 'Electrical', 'بجلی کا کام'],
  ['paint', 11, 'Paint', 'رنگ و روغن'],
  ['window', 8, 'Windows', 'کھڑکیاں'],
  ['iron', 6, 'Iron work', 'لوہے کا کام'],
];
const // Finishing by city: middle of the December 2026 web guides for Lahore, about 4% less in Peshawar and 5% more in Islamabad.
  LEVELS = [
    [2900, 3850, 5750],
    [3000, 4000, 6000],
    [3150, 4200, 6300],
  ],
  LEVEL = () => LEVELS[D.city] || LEVELS[0],
  // Changing the city loads that city's prices. Prices typed for a city are kept with that city.
  TOCITY = (i) =>
    i === D.city
      ? {}
      : { city: i, rate: (D.rates || {})[i] || {}, rates: { ...(D.rates || {}), [D.city]: D.rate } },
  LV = () => (D.fin === 3 ? num(String(D.myfin).replace(/,/g, '')) || LEVEL()[1] : LEVEL()[D.fin]);
const FIRST = {
  lang: 'en',
  st: 1,
  fin: 1,
  city: 0,
  bn: 2,
  bw: 12,
  bd: 14,
  tn: 2,
  tw: 6,
  td: 7,
  kw: 8,
  kd: 10,
  lw: 14,
  ld: 16,
  tg: 1000,
  tr: 1000,
  gu: 0,
  rt: 0,
  item: 0,
  from: 'Water',
  dr: 1,
  dw: 12,
  dd: 14,
  vd: 6,
  co: 1,
  vu: 1,
  cp: 1,
  pw: 10,
  pd: 16,
  au: 0,
  sw: 0,
  cy: 10,
  bdy: 1,
  nb: 0,
  cn: 2,
  ml: 272,
  myml: '',
  plot: '',
  plotSf: '',
  rc: 6,
  band: 1,
  rate: {},
  pct: {},
  budget: 11,
  myfin: '',
  cut: { wood: 1 },
  paid: {},
  pf: '',
  lay: null,
};
const KEY = 'ghar-kharcha-2',
  LOAD = () => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && d.pct && d.bw) return { ...FIRST, ...d, rt: 0 };
    } catch (e) {}
    return FIRST;
  };
let D = LOAD();
const SAVE = (o) => {
  D = { ...D, ...o };
  try {
    localStorage.setItem(KEY, JSON.stringify(D));
  } catch (e) {}
  try {
    window.dispatchEvent(new Event(KEY));
  } catch (e) {}
};
const L = (en, ur) => (D.lang === 'ur' ? ur : en);
// The rooms of the plan in use. Clearing puts the sample rooms back; city, finish, prices and budget stay. pf = name of the uploaded PDF.
const RKEYS = [
    'st',
    'bn',
    'bw',
    'bd',
    'tn',
    'tw',
    'td',
    'kw',
    'kd',
    'lw',
    'ld',
    'dr',
    'dw',
    'dd',
    'vd',
    'co',
    'vu',
    'cp',
    'pw',
    'pd',
    'plot',
    'plotSf',
    'paid',
    'pf',
    'lay',
  ],
  PICKR = (o) => Object.fromEntries(RKEYS.map((k) => [k, o[k]])),
  ROOM0 = () => PICKR(FIRST),
  CHANGED = () => RKEYS.some((k) => JSON.stringify(D[k]) !== JSON.stringify(FIRST[k]));
const num = (v) => Math.max(0, +v || 0);
// DPR: bitumen coat (0.16 kg) and 500 gauge plastic sheet for each sq ft of DPC, laid, PKR. A planning allowance.
const T9 = 0.75,
  H = 11,
  PL = 1.5,
  DEEP = 3;
// ---- A plan copied from the user's PDF. D.lay.f holds the rooms of each floor in feet: x from the left, y from the rear to the street, sizes to wall centres.
const OPENK = ['porch', 'verandah'],
  SMALLK = ['bath', 'store'],
  UQ = (v) => [...new Set(v)].sort((a, b) => a - b);
const CELLS = (rs) => {
  const X = UQ(rs.flatMap((r) => [r.x, r.x + r.w])),
    Y = UQ(rs.flatMap((r) => [r.y, r.y + r.d])),
    at = (i, j) =>
      i < 0 || j < 0 || i >= X.length - 1 || j >= Y.length - 1
        ? undefined
        : rs.find(
            (r) =>
              (X[i] + X[i + 1]) / 2 > r.x &&
              (X[i] + X[i + 1]) / 2 < r.x + r.w &&
              (Y[j] + Y[j + 1]) / 2 > r.y &&
              (Y[j] + Y[j + 1]) / 2 < r.y + r.d,
          );
  return { X, Y, at };
};
// Straight runs along the grid where tag(roomBefore, roomAfter) gives the same answer. o = 'v' or 'h', f = the fixed coordinate.
const RUNS = (rs, tag) => {
  const { X, Y, at } = CELLS(rs),
    out = [],
    put = (o, f, a, b, t, p, q) => {
      const l = out[out.length - 1];
      if (l && l.o === o && l.f === f && Math.abs(l.b - a) < 1e-6 && l.t === t) {
        l.b = b;
      } else out.push({ o, f, a, b, t, p, q });
    };
  X.forEach((x, i) => {
    for (let j = 0; j < Y.length - 1; j++) {
      const p = at(i - 1, j),
        q = at(i, j),
        t = p === q ? null : tag(p, q);
      if (t) put('v', x, Y[j], Y[j + 1], t, p, q);
    }
  });
  Y.forEach((y, j) => {
    for (let i = 0; i < X.length - 1; i++) {
      const p = at(i, j - 1),
        q = at(i, j),
        t = p === q ? null : tag(p, q);
      if (t) put('h', y, X[i], X[i + 1], t, p, q);
    }
  });
  return out;
};
// The same area as few plain boxes, for slabs in 3D.
const BLOCKS = (rs) => {
  const { X, Y, at } = CELLS(rs),
    out = [];
  for (let j = 0; j < Y.length - 1; j++) {
    let s = -1;
    for (let i = 0; i < X.length; i++) {
      const on = i < X.length - 1 && at(i, j);
      if (on && s < 0) s = i;
      if (!on && s >= 0) {
        const l = out.find(
          (b) =>
            Math.abs(b[0] - X[s]) < 1e-6 &&
            Math.abs(b[0] + b[2] - X[i]) < 1e-6 &&
            Math.abs(b[1] + b[3] - Y[j]) < 1e-6,
        );
        if (l) l[3] = Y[j + 1] - l[1];
        else out.push([X[s], Y[j], X[i] - X[s], Y[j + 1] - Y[j]]);
        s = -1;
      }
    }
  }
  return out;
};
const DOORP = {
  bath: ['passage', 'bed', 'lounge', 'spare', 'store'],
  bed: ['passage', 'lounge', 'stair', 'spare'],
  store: ['passage', 'kitchen', 'store', 'spare', 'lounge', 'bed'],
  kitchen: ['passage', 'lounge', 'drawing'],
  drawing: ['lounge', 'passage', 'porch', 'verandah'],
  spare: ['passage', 'lounge', 'stair'],
  passage: ['lounge', 'stair', 'porch'],
  lounge: ['porch', 'verandah', 'passage', 'stair'],
  stair: ['lounge', 'passage', 'porch'],
};
let LMEM = {};
const LPLAN = (fi = 0) => {
  if (LMEM.lay !== D.lay) LMEM = { lay: D.lay };
  if (LMEM[fi]) return LMEM[fi];
  const F = D.lay.f,
    R = F[fi],
    enc = (q) => !!q && !OPENK.includes(q.k),
    all = F.flat(),
    W = Math.max(...all.map((q) => q.x + q.w)),
    FD = Math.max(...all.map((q) => q.y + q.d));
  const w = RUNS(R, (a, b) =>
      enc(a) || enc(b) ? (enc(a) && enc(b) && SMALLK.includes(a.k) && SMALLK.includes(b.k) ? 4 : 9) : null,
    ),
    V = [],
    HZ = [],
    P = [];
  w.forEach((s) => {
    if (s.t === 4) P.push(s.o === 'v' ? [s.f, s.a, s.f, s.b] : [s.a, s.f, s.b, s.f]);
    else if (s.o === 'v') V.push([s.f, s.a, s.b - s.a]);
    else HZ.push([s.a, s.f, s.b]);
  });
  const id = new Map(R.map((q, i) => [q, i + 1])),
    sh = RUNS(R, (a, b) => (a && b ? id.get(a) * 1000 + id.get(b) : null)),
    G = [],
    done = new Set();
  R.forEach((q) => {
    if (!enc(q)) return;
    const c = sh
        .filter((s) => (s.p === q || s.q === q) && s.b - s.a > 2.9)
        .map((s) => ({ s, k: (s.p === q ? s.q : s.p).k, r: s.p === q ? s.q : s.p })),
      pr = DOORP[q.k] || [];
    c.sort(
      (a, b) =>
        (pr.indexOf(a.k) < 0 ? 99 : pr.indexOf(a.k)) - (pr.indexOf(b.k) < 0 ? 99 : pr.indexOf(b.k)) ||
        b.s.b - b.s.a - (a.s.b - a.s.a),
    );
    const g = c.find((z) => pr.includes(z.k)) || c[0];
    if (!g || done.has(g.s.t)) return;
    done.add(g.s.t);
    const at = (g.s.a + g.s.b) / 2 - 1.4;
    G.push(g.s.o === 'h' ? ['h', at, g.s.f] : ['v', g.s.f, at]);
  });
  if (!fi && !R.some((q) => OPENK.includes(q.k))) {
    const e = RUNS(R, (a, b) => (a && !b && enc(a) ? 'x' : null))
      .filter((s) => s.o === 'h' && s.b - s.a > 4)
      .sort((a, b) => b.f - a.f)[0];
    if (e) G.push(['h', (e.a + e.b) / 2 - 1.4, e.f]);
  }
  // Open sides of a porch or verandah: a beam along each, a column at each end that no wall holds, and between them when a side is over 15 ft (20 ft at the car opening).
  const oe = RUNS(R, (a, b) =>
      (a && OPENK.includes(a.k)) !== (b && OPENK.includes(b.k)) && !enc(a) && !enc(b) ? 'o' : null,
    ),
    near = (x, y) =>
      R.some((q) => enc(q) && x > q.x - 0.2 && x < q.x + q.w + 0.2 && y > q.y - 0.2 && y < q.y + q.d + 0.2),
    pcs = [],
    pc = (x, y) => {
      if (!near(x, y) && !pcs.some((c) => Math.hypot(c[0] - x, c[1] - y) < 1.5)) pcs.push([x, y]);
    };
  oe.forEach((s) => {
    const n = Math.max(1, Math.ceil((s.b - s.a) / (s.o === 'h' ? 20 : 15) - 0.01));
    for (let i = 0; i <= n; i++) {
      const u = s.a + ((s.b - s.a) * i) / n;
      s.o === 'h' ? pc(u, s.f) : pc(s.f, u);
    }
  });
  const cov = R.filter((q) => q.k !== 'porch'),
    po = R.find((q) => q.k === 'porch'),
    per = RUNS(cov, (a, b) => (!a !== !b ? 'e' : null)).reduce((a, s) => a + s.b - s.a, 0),
    st = R.find((q) => q.k === 'stair') || all.find((q) => q.k === 'stair'),
    L9 = V.reduce((a, v) => a + v[2], 0) + HZ.reduce((a, h) => a + h[2] - h[0], 0),
    L4 = P.reduce((a, p) => a + p[2] - p[0] + p[3] - p[1], 0),
    top = BLOCKS(all),
    roofE = RUNS(all, (a, b) => (!a !== !b ? 'e' : null));
  return (LMEM[fi] = {
    lay: 1,
    R,
    V,
    HZ,
    P,
    G,
    pcs,
    cols: [],
    oe,
    pw: po ? po.w : 0,
    pl: po ? po.d : 0,
    vx: po ? po.x : 0,
    py: po ? po.y : 0,
    vw: po ? po.w : 0,
    vd: 0,
    pa: R.filter((q) => q.k === 'porch').reduce((a, q) => a + q.w * q.d, 0),
    pb: oe.reduce((a, s) => a + s.b - s.a, 0),
    W,
    FD,
    Dp: Math.max(...F[0].filter(enc).map((q) => q.y + q.d)),
    y3: Math.max(...F[0].filter(enc).map((q) => q.y + q.d)),
    b3: false,
    open: false,
    hv: false,
    beam: 0,
    nv: 0,
    uv: 0,
    mx: st ? st.x : 0,
    r1: st ? st.y : 0,
    sx: st ? st.w : 0,
    r2: st ? st.d : 10,
    L9,
    L4,
    area: cov.reduce((a, q) => a + q.w * q.d, 0) + (T9 * per) / 2,
    per: roofE.reduce((a, s) => a + s.b - s.a, 0),
    roof: top.reduce((a, b) => a + b[2] * b[3], 0),
    roofE,
    top,
    span: Math.max(
      ...R.filter((q) => ['bed', 'lounge', 'drawing', 'spare'].includes(q.k)).map((q) =>
        q.s ? Math.min(...q.s) : Math.min(q.w, q.d) - T9,
      ),
      0,
    ),
  });
};
// The plan being priced: floor fi of the user's own plan, or our typical plan made from the room list.
const PLAN = (fi = 0) => {
  if (D.lay) return LPLAN(Math.min(fi, D.lay.f.length - 1));
  const c = (v, lo = 3) => Math.max(lo, Math.min(40, num(v))) + T9,
    n = D.bn,
    tb = Math.min(D.tn, n),
    R = [],
    V = [],
    P = [],
    G = [];
  const bw = c(D.bw, 6),
    bd = c(D.bd, 6),
    tw = c(D.tw),
    td = num(D.td) + 0.55,
    k1 = Math.min(n, 2),
    t1 = Math.min(tb, k1),
    sw = t1 ? tw : 0,
    sx = 8.25;
  const r1 = Math.max(bd, t1 * td),
    r2 = Math.max(c(D.ld, 6), c(D.kd, 5)),
    b3 = n > 2,
    t3 = tb > 2,
    hv = num(D.vd) > 0,
    vd = hv ? c(D.vd, 4) : 0,
    r3 = Math.max(D.dr ? c(D.dd, 6) : 0, b3 ? bd : 0, vd);
  const n3 =
      (b3 ? bw + (t3 ? tw : 0) : 0) +
      (D.dr ? c(D.dw, 6) : 0) +
      (D.cp ? Math.max(8.75, Math.min(30, num(D.pw))) : hv ? 8.75 : 4),
    W = Math.max(k1 * bw + sw, sx + c(D.lw, 6) + c(D.kw, 5), n3);
  const add = (k, x, y, w, d) => R.push({ k, x, y, w, d });
  let left = W - k1 * bw - sw,
    st = left >= 5 ? left : 0,
    bx = (left - st) / k1 + bw,
    x = 0;
  const col = (x0, w, y0, dep, list) => {
    let y = y0;
    list.forEach(([k, d], i) => {
      const last = i === list.length - 1;
      const dd = last && y0 + dep - y - d < 3 ? y0 + dep - y : d;
      add(k, x0, y, w, dd);
      y += dd;
      if (y < y0 + dep - 0.1) P.push([x0, y, x0 + w, y]);
    });
    if (y < y0 + dep - 0.1) add('store', x0, y, w, y0 + dep - y);
  };
  add('bed', 0, 0, bx, r1);
  x = bx;
  V.push([0, 0, r1]);
  V.push([x, 0, r1]);
  G.push(['h', x - 3.4, r1]);
  if (t1) {
    col(x, sw, 0, r1, Array(t1).fill(['bath', td]));
    G.push(['v', x, 1.2]);
    if (t1 > 1) G.push(['v', x + sw, td + 1.2]);
    x += sw;
    V.push([x, 0, r1]);
  }
  if (k1 > 1) {
    add('bed', x, 0, bx, r1);
    G.push(['h', x + 0.8, r1]);
    x += bx;
    V.push([x, 0, r1]);
  }
  if (st) {
    add(st > 9 ? 'spare' : 'store', x, 0, st, r1);
    G.push(['h', x + 1, r1]);
    x += st;
    V.push([x, 0, r1]);
  }
  const kx = W - c(D.kw, 5);
  add('stair', 0, r1, sx, r2);
  add('lounge', sx, r1, kx - sx, r2);
  col(kx, W - kx, r1, r2, [['kitchen', c(D.kd, 5)]]);
  [0, kx, W].forEach((v) => V.push([v, r1, r2]));
  V.push([sx, r1, r2 - 4]);
  G.push(['v', kx, r1 + 2]);
  const y3 = r1 + r2;
  x = 0;
  if (b3) {
    if (t3) {
      col(0, tw, y3, r3, [['bath', td]]);
      V.push([0, y3, r3]);
      x = tw;
      G.push(['v', x, y3 + 1.5]);
    }
    V.push([x, y3, r3]);
    add('bed', x, y3, bw, r3);
    G.push(['h', Math.max(x + 1, sx + 1), y3]);
    x += bw;
    V.push([x, y3, r3]);
  }
  const vx = x,
    vw = W - x - (D.dr ? c(D.dw, 6) : 0);
  if (hv) add('verandah', vx, y3, vw, vd);
  G.push(['h', Math.max(vx + 1, Math.min(vx + vw - 4, sx + 3)), y3]);
  if (D.dr) {
    const dx = W - c(D.dw, 6);
    V.push([dx, y3, r3]);
    V.push([W, y3, r3]);
    add('drawing', dx, y3, W - dx, r3);
    G.push(['v', dx, y3 + 1.5]);
  }
  const HZ = [
    [0, 0, W],
    [0, r1, W],
    [0, y3, W],
  ];
  if (b3) HZ.push([0, y3 + r3, vx]);
  if (D.dr) HZ.push([vx + vw, y3 + r3, W]);
  const pw = D.cp ? Math.min(Math.max(8, num(D.pw)), vw) : 0,
    pl = D.cp ? Math.max(8, Math.min(30, num(D.pd))) : 0,
    py = y3 + vd,
    pcs = [];
  if (pw) {
    add('porch', vx, py, pw, pl);
    pcs.push([vx, py + pl], [vx + pw, py + pl]);
  }
  const open = !b3,
    cols = [];
  const nc = Math.max(2, Math.ceil(vw / 11) + 1);
  for (let i = 0; i < nc && hv; i++) {
    if ((i === 0 && !open) || (i === nc - 1 && D.dr)) continue;
    cols.push([vx + (vw * i) / (nc - 1), y3 + vd]);
  }
  if (pw && hv && !(D.dr && pw > vw - 1.5) && !cols.some((c) => Math.abs(c[0] - vx - pw) < 1.5))
    pcs.push([vx + pw, py]);
  if (hv && !cols.length) cols.push([vx, y3 + vd], [vx + vw, y3 + vd]);
  // A verandah or porch slab always stands on columns. nv = floors with a roofed verandah; vu 0 leaves an open terrace upstairs, so its roof, beams and columns stop at the ground floor.
  const nv = hv ? (D.st > 1 && !D.vu ? 1 : D.st) : 0,
    uv = hv ? vw * vd * (D.st - nv) : 0,
    beam = hv ? vw + (open ? vd : 0) + (D.dr ? 0 : vd) : 0;
  const L9 = V.reduce((a, v) => a + v[2], 0) + HZ.reduce((a, h) => a + h[2] - h[0], 0),
    L4 = P.reduce((a, p) => a + p[2] - p[0], 0);
  const area =
    W * (r1 + r2) + (b3 ? vx * r3 : 0) + (D.dr ? (W - vx - vw) * r3 : 0) + vw * vd + (T9 * (W + y3 + r3)) / 1;
  return {
    pcs,
    pw,
    pl,
    py,
    pa: pw * pl,
    pb: pw ? pw + 2 * pl : 0,
    FD: Math.max(y3 + r3, py + pl),
    R,
    V,
    P,
    G,
    HZ,
    cols,
    vx,
    vw,
    vd,
    b3,
    y3,
    r1,
    r2,
    sx,
    W,
    Dp: y3 + r3,
    mx: 0,
    L9,
    L4,
    area,
    per: 2 * (W + y3 + r3) + (uv ? beam : 0),
    open,
    hv,
    beam,
    nv,
    uv,
    span: Math.max(
      ...R.filter((q) => ['bed', 'lounge', 'drawing', 'spare'].includes(q.k)).map(
        (q) => Math.min(q.w, q.d) - T9,
      ),
    ),
  };
};
// Every work in the grey structure with its own mix. Per cu ft: c = cement bags, s = sand, b = bajri; k = bricks, t = steel kg.
// Dry volume factors: concrete 1.54, mortar 1.27. Bricks 13.5 per cu ft. 5% waste on bricks.
// Steel is grade 60, counted bar by bar: #4 = 0.303 kg a foot, #3 = 0.1706 kg a foot, plus 8% for laps and waste.
// Strip footing: runs under every wall, so its length is the wall length. 3 ft wide under 9 inch walls and 2 ft under 4.5 inch partitions.
// Column footings: isolated, 3 x 3 ft, 9 inch thick. These have #4 at 6 inch both ways.
// Strip bars, #4 with 3 inch cover: under 9 inch walls main bars (across) at 6 inch and distribution bars (along) at 9 inch, so 5 long bars. Under partitions both at 9 inch, so 3 long bars. Slabs 6 inch with #4 at 9 inch both ways. Columns 12 x 12 inch, 8 #4, #3 ties at 4.5 inch.
// Beams 9 x 15 inch overall, 8 #4, #3 rings at 6 inch. DPC: 1 inch PCC 1:2:4 over the complete plinth wall width (13.5 inch under 9 inch walls, 9 inch under partitions), hot bitumen coat and one plastic sheet on top. No steel. Assumed: lintel band 9 x 6 inch, 4 #4, #3 rings at 9 inch (without it, separate lintels); stairs #4 at 6 inch and at 9 inch.
const B4 = 0.303,
  B3 = 0.1706,
  LAP = 1.08,
  RC2 = { mix: '1:2:4', c: 0.176, s: 0.44, b: 0.88 },
  RC15 = { mix: '1:1.5:3', c: 0.224, s: 0.42, b: 0.84 },
  PC = { mix: '1:4:8', c: 0.0948, s: 0.474, b: 0.948 },
  BW = { mix: '1:4', c: 0.0509, s: 0.2544, k: 14.175 },
  PLS = { mix: '1:4', c: 0.0093, s: 0.0464 },
  TB = { mix: '1:6', c: 0.00605, s: 0.04535 };
// One floor of stairs: 8 ft wide room, two flights 3.75 ft wide, risers of 7 inches or less, 10 inch treads, 6 inch waist, 8 x 4 ft landing. Steps are concrete triangles on the waist.
const FLOORS = () => Array.from({ length: D.st }, (_, i) => PLAN(i)),
  SUMF = (g) => FLOORS().reduce((a, p) => a + g(p), 0),
  KN = (p, ...k) => p.R.filter((q) => k.includes(q.k)).length,
  ROOMN = (p) => KN(p, 'bed', 'lounge', 'drawing', 'spare', 'kitchen'),
  DOORN = (p) => ROOMN(p) + KN(p, 'bath', 'store'),
  OPENN = (p) => DOORN(p) * 24.5 + ROOMN(p) * 20 + KN(p, 'bath') * 3;
const STAIR = () => {
  const h = H + 0.5,
    n = 2 * Math.ceil((h * 12) / 7 / 2),
    r = h / n,
    t = 10 / 12,
    sw = D.lay && PLAN().sx ? Math.max(6, Math.min(12, PLAN().sx)) : 8,
    w = sw / 2 - 0.25,
    k = n - 2,
    a = k * Math.hypot(r, t) * w,
    waist = a * 0.5,
    land = sw * 2,
    steps = ((k * r * t) / 2) * w;
  return { n, r: r * 12, w, waist, land, steps, q: waist + land + steps, a: a + sw * 4 };
};
// Fits a room's name and size inside its box: tries one line each, a split name, or name and size on one line, from the largest type down. The size is dropped only when nothing else fits.
const FIT = (name, dim, x, y, w, h, mx = 14) => {
  const ar = (s) => /[\u0600-\u06ff]/.test(s),
    wd = (s, f) =>
      [...s].reduce(
        (a, c) => a + (ar(c) ? 0.46 : /[MWmw]/.test(c) ? 0.86 : /[ilIjtf.,' ]/.test(c) ? 0.33 : 0.6),
        0,
      ) * f,
    lh = (s, f) => f * (ar(s) ? 1.7 : 1.14),
    ws = name.split(' '),
    two = ws.length > 1 && ws.slice(1).join(' ').length > 2 ? [ws[0], ws.slice(1).join(' ')] : null;
  const go = (L, lo) => {
    for (let f = mx; f >= lo; f -= 0.5)
      for (const c of L)
        if (c.every((s) => wd(s, f) <= w - 5) && c.reduce((a, s) => a + lh(s, f), 0) <= h - 3) return [c, f];
    return null;
  };
  const [c, f] = (dim &&
    go(
      [
        [name, dim],
        ...(two ? [[...two, dim]] : []),
        [name + ' ' + (ar(name) ? '\u2066' + dim + '\u2069' : dim)],
      ],
      8.5,
    )) ||
    go([[name], ...(two ? [two] : [])], 6.5) || [wd(name, 6.5) > w ? [] : [name], 6.5];
  let t = y + (h - c.reduce((a, s) => a + lh(s, f), 0)) / 2;
  return c.map((s) => {
    const l = lh(s, f),
      b = t + l * (ar(s) ? 0.66 : 0.8);
    t += l;
    return { x: +(x + w / 2).toFixed(1), y: +b.toFixed(1), fs: f, t: s, b: s === dim ? 500 : 700 };
  });
};
// Foundation: 4 inch PCC (fixed) under an RCC strip of 6, 9 or 12 inches, chosen by the user. Column footings stay 9 inches.
const PCCT = 4,
  RCT = () => ([6, 9, 12].includes(+D.rc) ? +D.rc : 6);
const DPA = () => {
    const p = PLAN();
    return p.L9 * 1.125 + p.L4 * 0.75;
  },
  DPR = 60;
const WORKS = () => {
  const p = PLAN(),
    n = D.st,
    ns = p.sx ? n : 0,
    mu = p.sx * p.r2,
    mw = p.sx ? 2 * (p.sx + p.r2) * 0.75 * 8 - 24.5 * 0.7 : 0,
    ups = D.lay ? FLOORS().slice(1) : [],
    cu = ups.reduce((a, q) => a + q.pcs.length, 0),
    ub = ups.reduce((a, q) => a + q.pb, 0),
    rc = RCT() / 12,
    pc = PCCT / 12,
    up = DEEP - pc - rc + PL,
    uc = DEEP - pc - 0.75 + PL,
    colH = p.nv * (H + 0.5) + uc,
    nc = p.cols.length,
    np = p.pcs.length,
    pb = p.pb,
    pa = p.pa,
    sl = SUMF((q) => q.area) - ns * (D.lay ? p.sx * 10 : 80) - p.uv + mu + pa;
  const op = SUMF(OPENN),
    lin = D.band ? SUMF((q) => q.L9) * 0.375 : SUMF((q) => DOORN(q) * 4.5 + ROOMN(q) * 6.5) * 0.375,
    base =
      p.L9 * (2.8125 + Math.max(0, up - 1.5) * 1.125) +
      p.L4 * (1.3125 + Math.max(0, up - 1) * 0.75) -
      DPA() / 12,
    floor = SUMF((q) => q.area - q.L9 * 0.75 - q.L4 * 0.375);
  const bdL = lin / 0.375,
    w = (id, en, ur, x, q, l4 = 0, l3 = 0, bar = '', un = 'cu ft') => ({
      l4,
      l3,
      bar,
      id,
      en,
      ur,
      un,
      mix: x.mix,
      q,
      c: x.c * q,
      s: x.s * q,
      b: (x.b || 0) * q,
      k: (x.k || 0) * q,
      t: ((l4 * B4 + l3 * B3) * LAP) / 1000,
    });
  return [
    w('pf', 'PCC, foundations', 'پی سی سی، بنیاد', PC, (p.L9 * 3 + p.L4 * 2 + (nc + np) * 9) * pc),
    w('pl', 'PCC, floors', 'پی سی سی، فرش', PC, (p.area + pa) * 0.3),
    w('sf', 'Strip footing, 3 ft', 'RCC پٹی، 3 فٹ', RC2, p.L9 * 3 * rc, p.L9 * (2 * 2.5 + 5), 0, '6", 9"'),
    w('s2', 'Strip footing, 2 ft', 'RCC پٹی، 2 فٹ', RC2, p.L4 * 2 * rc, p.L4 * (1.5 / 0.75 + 3), 0, '9", 9"'),
    w(
      'ft',
      'RCC column footings',
      'کالم کی بنیاد',
      RC2,
      (nc + np) * 3 * 3 * 0.75,
      (nc + np) * 30,
      0,
      '#4 @ 6"',
    ),
    w('bf', 'Brickwork, foundation', 'چنائی، بنیاد', BW, base),
    w('dp', 'DPC, 1 inch PCC', 'ڈی پی سی، 1 انچ', RC2, DPA() / 12),
    w('b9', 'Brick walls, 9"', 'دیوار، 9 انچ', BW, SUMF((q) => q.L9) * 0.75 * H - op * 0.7 - lin),
    w('b4', 'Brick walls, 4.5"', 'دیوار، 4.5 انچ', BW, SUMF((q) => q.L4) * 0.375 * H),
    w('bp', 'Parapet, mumty walls', 'پردہ اور ممٹی', BW, p.per * 0.75 * 2.5 + mw),
    w(
      'bd',
      D.band ? 'Lintel band' : 'RCC lintels',
      D.band ? 'لنٹل کی پٹی' : 'لنٹل',
      RC2,
      lin,
      bdL * 4,
      (bdL / 0.75) * 2,
      '4 #4',
    ),
    w(
      'cl',
      'RCC columns',
      'کالم',
      RC15,
      nc * (p.nv * H + uc) + np * (H + uc) + cu * H,
      nc * 8 * (colH + 1 + p.nv * 1.67) + np * 8 * (H + 0.5 + uc + 2.67) + cu * 8 * (H + 2.17),
      (nc * (colH / 0.375 + 1) + np * ((H + 0.5 + uc) / 0.375 + 1) + cu * ((H + 0.5) / 0.375 + 1)) * 3.5,
      '8 #4',
    ),
    w(
      'bm',
      'RCC beams',
      'RCC بیم',
      RC2,
      (p.nv * p.beam + pb + ub) * 0.75 * 0.75,
      p.nv * 8 * (p.beam + 3) + (pb ? 8 * (pb + 9) : 0) + (ub ? 8 * (ub + 9) : 0),
      (p.nv * p.beam + pb + ub) * 2 * 3.5,
      '8 #4',
    ),
    w('sl', 'RCC slabs', 'سلیب', RC2, sl * 0.5, (sl * 2) / 0.75, 0, '#4 @ 9"'),
    w('sr', 'RCC stairs', 'سیڑھی', RC2, ns * STAIR().q, ns * STAIR().a * (2 + 1 / 0.75), 0, '#4 @ 6"'),
    w(
      'ps',
      'Plaster',
      'پلستر',
      PLS,
      SUMF((q) => (q.L9 + q.L4) * H * 2 + q.area) - op * 1.6 - p.uv + p.per * 5 + (mw / 0.75) * 2 + mu + pa,
      0,
      0,
      '',
      'sq ft',
    ),
    w('tb', 'Tile bed, floors', 'ٹائل کا مصالحہ', TB, floor + pa, 0, 0, '', 'sq ft'),
  ];
};
const TAKE = () => {
  const p = PLAN(),
    n = D.st,
    mu = p.sx * p.r2,
    W = WORKS(),
    S = (k) => W.reduce((a, x) => a + x[k], 0),
    V = (...ids) => W.filter((x) => ids.includes(x.id)).reduce((a, x) => a + x.q, 0);
  return {
    cement: S('c'),
    sand: S('s'),
    bajri: S('b'),
    steel: S('t'),
    bricks: S('k'),
    labour: AREA() + mu + p.pa,
    dig: (p.L9 * 3 + p.L4 * 2 + (p.cols.length + p.pcs.length) * 9) * DEEP,
    roof: D.lay ? p.roof : p.area + p.pa,
    pcc: V('pf', 'pl', 'dp'),
    base: V('bf') + 2 * V('sf', 's2', 'ft'),
    wall: V('b9', 'b4', 'bp'),
    rcc: V('bd', 'cl', 'bm', 'sl', 'sr'),
  };
};
// One marla is 272.25 sq ft by the old revenue measure, 250 in some schemes and 225 in DHA and Bahria Town.
const MARLAS = [
    [272, 272.25],
    [250, 250],
    [225, 225],
  ],
  MSIZE = () =>
    D.ml === 1
      ? Math.max(50, Math.min(1000, num(D.myml) || 272.25))
      : (MARLAS.find((x) => x[0] === D.ml) || MARLAS[0])[1],
  MARLA = (a) => a / MSIZE(),
  FOOT = () => PLAN().area + PLAN().pa;
const PORCH = () => PLAN().pa,
  AREA = () => SUMF((q) => q.area) - PLAN().uv,
  MUM = () => {
    const p = PLAN();
    return p.sx * p.r2;
  };

// Steel is in metric tons (1 ton = 1,000 kg). A steel price typed per kg is read as per ton.
// Web prices checked 30 December 2026, for Peshawar, Lahore, Islamabad. Cement: Pakistan Bureau of Statistics, 24 Dec. Sand, bajri, bricks: the same bureau, Nov.
// Steel: dealer lists for grade 60, 258,000 to 265,000 a ton. In the finished app a server refreshes these.
// PRICES is the only dated set. The app reads a newer one from prices.json when it opens (see src/prices.ts) ; if it can't, these are used.
let PRICES = {
  updated: '2026-12-30',
  cement: [1495, 1622, 1468],
  sand: [107, 87, 138],
  bajri: [109, 178, 165],
  bricks: [23, 26.83, 27.22],
  steel: [262000, 262000, 262000],
  dates: { cement: '2026-12-24', sand: '2026-11', bajri: '2026-11', bricks: '2026-11', steel: '2026-12-28' },
};
const PKEYS = ['cement', 'sand', 'bajri', 'bricks', 'steel'],
  PDAY = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s));
// A new set is used only if it is complete, not older, not from the future, and no price is below half or above double the one in use.
const SETPRICES = (p) => {
  try {
    if (!p || !PDAY(p.updated) || p.updated < PRICES.updated || new Date(p.updated) > Date.now() + 864e5)
      return false;
    for (const k of PKEYS) {
      if (!Array.isArray(p[k]) || p[k].length !== 3 || !/^\d{4}-\d\d(-\d\d)?$/.test((p.dates || {})[k]))
        return false;
      for (let i = 0; i < 3; i++)
        if (!(p[k][i] >= PRICES[k][i] / 2 && p[k][i] <= PRICES[k][i] * 2)) return false;
    }
    PRICES = { updated: p.updated, dates: { ...p.dates } };
    PKEYS.forEach((k) => {
      PRICES[k] = p[k].slice();
    });
    try {
      window.dispatchEvent(new Event(KEY));
    } catch (e) {}
    return true;
  } catch (e) {
    return false;
  }
};
const MEN = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  MUR = [
    'جنوری',
    'فروری',
    'مارچ',
    'اپریل',
    'مئی',
    'جون',
    'جولائی',
    'اگست',
    'ستمبر',
    'اکتوبر',
    'نومبر',
    'دسمبر',
  ];
const DAY = (s, ur, sh) => {
    const [y, mo, d] = s.split('-').map(Number),
      n = (ur ? MUR : MEN)[mo - 1];
    return (d ? d + ' ' : '') + (sh && !ur ? n.slice(0, 3) : n) + ' ' + y;
  },
  TODAY = () => {
    const d = new Date(),
      z = (v) => String(v).padStart(2, '0');
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  };
const WEB = (i) => (PRICES[i[0]] || [])[D.city] ?? i[2],
  NC = (v) => num(String(v).replace(/,/g, ''));
const RATE = (i) => {
    if (i[0] === 'labour') return (LABG() * 1e6) / (TAKE().labour || 1);
    const v = NC(D.rate[i[0]] ?? WEB(i));
    return i[0] === 'steel' && v > 0 && v < 5000 ? v * 1000 : v;
  },
  FQ = (q, u) => (u === 'tons' ? q.toFixed(2) : F(q)),
  QTY = (i) => TAKE()[i[0]],
  KR = (v) => Math.round(v * 1000) / 1000,
  COST = (i) =>
    i[0] === 'labour' ? LABG() : KR((QTY(i) * RATE(i) + (i[0] === 'roof' ? DPA() * DPR : 0)) / 1e6);
// Labour by trade. Lahore rates, Dec 2026, times the city factor of ConstructionCostPK (Peshawar 0.87, Islamabad 1.08), except the electrician.
// Concrete, steel, bricks, plaster and tiles: Punjab schedule of rates (MRS), July to December 2026. Shuttering 65 a sq ft is the schedule's RCC labour less its plain concrete labour, spread over the shuttered area.
// Electrician: Pakistan Bureau of Statistics, October 2026, for each city. Carpenter, painter, plumber: middle of published market ranges. Welder: PKR 4,500 a day with a helper, 12 sq ft a day, our estimate.
// Assumed counts: light and socket points by room, one 6 x 7 ft wardrobe a bedroom, 50 sq ft of kitchen cupboards, bath tiles to 7 ft, 36 sq ft of kitchen wall tiles.
const LABF = [0.87, 1, 1.08],
  POINTS = {
    bed: 10,
    bath: 5,
    lounge: 14,
    kitchen: 10,
    drawing: 10,
    spare: 8,
    stair: 3,
    verandah: 4,
    store: 2,
    porch: 2,
    passage: 3,
  };
const TRADES = () => {
  const p = PLAN(),
    n = D.st,
    W = WORKS(),
    V = (...a) => W.filter((x) => a.includes(x.id)).reduce((s, x) => s + x.q, 0),
    C = (k) => SUMF((q) => KN(q, k)),
    rooms = SUMF(ROOMN),
    doors = SUMF(DOORN),
    kit = D.lay ? C('kitchen') : n,
    wt =
      SUMF((q) =>
        q.R.filter((z) => z.k === 'bath').reduce((s, z) => s + 2 * (z.w + z.d - 2 * T9) * 7 - 17.5, 0),
      ) +
      kit * 36,
    F9 = LABF[D.city] ?? 1;
  const t = (k, g, en, ur, q, un, uu, r) => ({
      k,
      g,
      en,
      ur,
      q,
      un,
      uu,
      web: Math.round((r * F9) / (r > 1000 ? 10 : 1)) * (r > 1000 ? 10 : 1),
    }),
    sf = ['sq ft', 'مربع فٹ'],
    cf = ['cu ft', 'مکعب فٹ'];
  return [
    t(
      'mcon',
      'grey',
      'Concrete mason',
      'کنکریٹ کا مستری',
      V('pf', 'pl', 'sf', 's2', 'ft', 'dp', 'bd', 'cl', 'bm', 'sl', 'sr'),
      ...cf,
      140,
    ),
    t(
      'mshu',
      'grey',
      'Shuttering carpenter',
      'شٹرنگ کا کاریگر',
      V('sl', 'sr') / 0.5 +
        V('bd') / 0.375 +
        V('cl', 'bm') * 4 +
        ((p.L9 + p.L4) * RCT()) / 6 +
        V('ft') / 0.75,
      ...sf,
      65,
    ),
    t(
      'mste',
      'grey',
      'Steel fixer',
      'سریا باندھنے والا',
      W.reduce((s, x) => s + x.t, 0),
      'tons',
      'ٹن',
      11000,
    ),
    t('mbri', 'grey', 'Brick mason', 'اینٹوں کا مستری', V('bf', 'b9', 'b4', 'bp'), ...cf, 87),
    t('mpla', 'grey', 'Plaster mason', 'پلستر کا مستری', V('ps'), ...sf, 38),
    t('mtil', 'floor', 'Tile mistri', 'ٹائل کا مستری', V('tb') + wt, ...sf, 80),
    t('mdoo', 'wood', 'Carpenter, doors', 'ترکھان، دروازے', doors, 'doors', 'دروازے', 11800),
    t('mcup', 'wood', 'Carpenter, cupboards', 'ترکھان، الماریاں', C('bed') * 42 + kit * 50, ...sf, 460),
    t('mplu', 'bath', 'Plumber', 'پلمبر', AREA(), ...sf, 65),
    {
      ...t(
        'mele',
        'power',
        'Electrician',
        'الیکٹریشن',
        SUMF((z) => z.R.reduce((s, q) => s + (POINTS[q.k] || 0), 0)),
        'points',
        'پوائنٹ',
        1,
      ),
      web: [332, 319, 487][D.city],
    },
    t('mwal', 'paint', 'Painter, walls', 'پینٹر، دیواریں', Math.max(0, V('ps') - wt), ...sf, 20),
    t('mpol', 'paint', 'Painter, doors', 'پالش والا، دروازے', doors, 'doors', 'دروازے', 2750),
    t('mwel', 'iron', 'Welder', 'ویلڈر', (rooms * 20 + C('bath') * 3 + 40 * n) / 12, 'days', 'دن', 4500),
  ];
};
// Where each labour rate comes from, and its unit in words.
const LSRC = (k) =>
  ({
    mcon: L('Punjab schedule', 'پنجاب شیڈول'),
    mste: L('Punjab schedule', 'پنجاب شیڈول'),
    mbri: L('Punjab schedule', 'پنجاب شیڈول'),
    mpla: L('Punjab schedule', 'پنجاب شیڈول'),
    mtil: L('Punjab schedule', 'پنجاب شیڈول'),
    mele: L('Statistics Bureau', 'ادارہ شماریات'),
    mshu: L('our estimate', 'ہمارا اندازہ'),
    mwel: L('our estimate', 'ہمارا اندازہ'),
  })[k] || L('market rate', 'مارکیٹ ریٹ');
const LUNIT = (t) =>
  L(
    'per ' + ({ tons: 'ton', doors: 'door', points: 'point', days: 'day' }[t.un] || t.un),
    'فی ' + ({ doors: 'دروازہ' }[t.un] || t.uu),
  );
const TRATE = (t) => (D.rate[t.k] == null ? t.web : NC(D.rate[t.k])),
  TCOST = (t) => KR((t.q * TRATE(t)) / 1e6),
  LABG = () =>
    TRADES()
      .filter((t) => t.g === 'grey')
      .reduce((a, t) => a + TCOST(t), 0);
// Finishing prices already include labour. Only a labour rate typed by the user changes the total, by the difference.
// Labour for each sq ft of covered area: all floors, mumty and porch.
const LSFT = (grey) =>
  (TRADES()
    .filter((t) => (t.g === 'grey') === grey)
    .reduce((a, t) => a + TCOST(t), 0) *
    1e6) /
  (TAKE().labour || 1);
const LDIF = (g) =>
  TRADES()
    .filter((t) => t.g !== 'grey' && (!g || t.g === g))
    .reduce((a, t) => a + TCOST(t) - KR((t.q * t.web) / 1e6), 0);
const GREYB = () => ITEMS.reduce((a, i) => a + COST(i), 0),
  GREY = () => GREYB() + GEXT();
const PCT = (f) => D.pct[f[0]] ?? f[1];
const FITEM = (f) => KR(((((AREA() + (MUM() + PORCH()) / 2) * LV()) / 1e6) * PCT(f)) / 100 + LDIF(f[0])),
  FINB = () => FIN.reduce((a, f) => a + FITEM(f), 0),
  FINISH = () => FINB() + FEXT();
// Underground tank, all RCC 1:2:4: 6 inch base slab, walls and top slab, the top slab level with the ground, 4.5 ft of water and 6 inches free above it, on 4 inch PCC.
// Water stopper Rs 300 a foot (listed at 240 to 350, Dec 2026). Shuttering 90, concrete and steel labour 120, inside waterproofing 100 and the PKR 15,000 fittings are planning allowances.
// Gallons: UK = 4.546 litres = 0.16054 cu ft, US = 3.785 litres = 0.13368 cu ft. Inside length and width go up to the next half foot; inside depth is 5 ft.
const GN = () => (D.gu ? 'US' : 'UK'),
  GU = () => (D.gu ? 'امریکی' : 'برطانوی'),
  GCF = () => (D.gu ? 0.13368 : 0.16054),
  GLT = () => (D.gu ? 3.785 : 4.546);
const TSIZE = () => {
  const v = D.tg * GCF(),
    a = v / 4.5,
    up = (x) => Math.ceil(x * 2 - 0.001) / 2,
    w = up(Math.sqrt(a) - 0.25),
    l = up(a / w);
  return { l, w, h: 5, v, water: v / (l * w), litres: D.tg * GLT() };
};
// Tank steel, counted bar by bar: #4 at 6 inches both ways, one layer in the base, walls and top. Cover 2 inches. Each upright bar bends 1 ft into both slabs; each ring laps 1 ft at the four corners.
const TSTEEL = () => {
  const { l, w, h } = TSIZE(),
    lo = l + 1,
    wo = w + 1,
    per = 2 * (l + w + 1),
    n = (x) => Math.floor(x / 0.5 + 0.001) + 1,
    slab = n(wo) * (lo - 1 / 3) + n(lo) * (wo - 1 / 3),
    nu = Math.round(per / 0.5),
    up = nu * (h + 3),
    nr = n(h),
    ring = nr * (per + 4),
    ft = 2 * slab + up + ring;
  return {
    nl: n(wo),
    ns: n(lo),
    ll: lo - 1 / 3,
    ls: wo - 1 / 3,
    slab,
    nu,
    lu: h + 3,
    up,
    nr,
    lr: per + 4,
    ring,
    ft,
    kg: ft * B4 * LAP,
  };
};
const TANK = () => {
  const { l, w, h } = TSIZE(),
    lo = l + 1,
    wo = w + 1,
    per = 2 * (l + w + 1),
    r = (k) => RATE(ITEMS.find((x) => x[0] === k)),
    mix = 0.176 * r('cement') + 0.44 * r('sand') + 0.88 * r('bajri') + 120,
    lean = 0.095 * r('cement') + 0.474 * r('sand') + 0.948 * r('bajri') + 60,
    bs = lo * wo * 0.5,
    wl = per * 0.5 * h;
  return [
    ['Excavation, backfill', 'کھدائی اور بھرائی', (lo + 3) * (wo + 3) * 6.33, 'cu ft', 'مکعب فٹ', r('dig')],
    ['PCC under base, 4"', 'نیچے پی سی سی', ((lo + 1) * (wo + 1)) / 3, 'cu ft', 'مکعب فٹ', lean],
    ['RCC base slab, 6"', 'نچلی سلیب', bs, 'cu ft', 'مکعب فٹ', mix],
    ['RCC walls, 6"', 'دیواریں', wl, 'cu ft', 'مکعب فٹ', mix],
    ['RCC top slab, 6"', 'اوپر کی سلیب', bs, 'cu ft', 'مکعب فٹ', mix],
    ['Steel', 'سریا', TSTEEL().kg / 1000, 'tons', 'ٹن', r('steel')],
    ['Shuttering', 'شٹرنگ', 2 * (l + w) * h + 2 * (lo + wo) * h + l * w, 'sq ft', 'مربع فٹ', 90],
    ['Water stopper, 9" PVC', 'واٹر سٹاپر', per * 1.1, 'ft', 'فٹ', 300],
    ['Waterproofing inside', 'اندر واٹر پروفنگ', l * w + 2 * (l + w) * h, 'sq ft', 'مربع فٹ', 100],
    ['Manhole, ladder, pipes', 'ڈھکن، سیڑھی، پائپ', 1, 'job', 'کام', 15000],
  ].map(([n, u, q, e, w, p]) => ({ n, u, q, e, w, p, v: KR((q * p) / 1e6) }));
};
// Roof tank. Plastic: most brands stop at 500 gallons (about 2,000 litres), so larger storage is several tanks at PKR 40,000 each (Dec 2026).
// RCC: 6 inch base, walls and top, same rates as the underground tank, no wider than the mumty. Motor and pipe: PKR 40,000 allowance.
const NPL = () => Math.ceil(D.tr / 500),
  RDIM = () => {
    const a = (D.tr * GCF()) / 4.5,
      s = Math.min(6.75, Math.sqrt(a));
    return [s, a / s];
  };
const RTANK = () => {
  const r = (k) => RATE(ITEMS.find((x) => x[0] === k)),
    mix = 0.176 * r('cement') + 0.44 * r('sand') + 0.88 * r('bajri') + 120,
    [s, l] = RDIM(),
    o = s + 1,
    q = l + 1,
    bs = o * q * 0.5,
    wl = 2 * (s + l + 1) * 0.5 * 5,
    pr = 2 * (s + l) * 5;
  return (
    D.rt
      ? [
          ['RCC base slab, 6"', 'نچلی سلیب', bs, 'cu ft', 'مکعب فٹ', mix],
          ['RCC walls, 6"', 'دیواریں', wl, 'cu ft', 'مکعب فٹ', mix],
          ['RCC top slab, 6"', 'اوپر کی سلیب', bs, 'cu ft', 'مکعب فٹ', mix],
          ['Steel', 'سریا', ((2 * bs + wl) * 3.15) / 1000, 'tons', 'ٹن', r('steel')],
          ['Shuttering', 'شٹرنگ', pr + 2 * (o + q) * 5 + s * l + o * q, 'sq ft', 'مربع فٹ', 90],
          ['Water stopper, 9" PVC', 'واٹر سٹاپر', 2 * (s + l + 1) * 1.1, 'ft', 'فٹ', 300],
          ['Waterproofing inside', 'اندر واٹر پروفنگ', s * l + pr, 'sq ft', 'مربع فٹ', 100],
          ['Manhole, ladder, pipes', 'ڈھکن، سیڑھی، پائپ', 1, 'job', 'کام', 15000],
        ]
      : [['Plastic, 500 gallons', 'پلاسٹک، 500 گیلن', NPL(), NPL() > 1 ? 'tanks' : 'tank', 'ٹینک', 40000]]
  ).map(([n, u, q, e, w, p]) => ({ n, u, q, e, w, p, v: KR((q * p) / 1e6) }));
};
// Full weight in metric tons: water plus the concrete of an RCC tank at 68 kg a cu ft.
const RWT = () => {
  const [s, l] = RDIM();
  return D.rt
    ? (D.tr * GLT()) / 1000 + ((s + 1) * (l + 1) + (s + l + 1) * 5) * 0.068
    : (NPL() * 500 * GLT()) / 1000;
};
// Where the roof tanks stand on the mumty: centre x, and distance from its lower wall.
const TPOS = () => {
  const w = PLAN().sx || 6,
    n = NPL();
  return n > 3
    ? [0, 1, 2, 3].map((k) => [w * (k % 2 ? 0.75 : 0.25), 2.4 + (k > 1 ? 4.3 : 0)])
    : Array.from({ length: n }, (_, k) => [w / 2, (n > 1 ? 2.6 : 4.4) + k * 4.4]);
};
const WTR = () => [TANK(), RTANK()].map((t) => KR(t.reduce((a, x) => a + x.v, 0))).concat(0.04);
const WATER = () => WTR().reduce((a, v) => a + v, 0);
// Open spaces by bylaw. Rows: [plot up to this many marla, front, rear, one side, other side, most ground cover %]. marla = the size that authority uses.
// PDA: Peshawar Building Control Regulations 2024, approved schemes. DHA Peshawar: residential byelaws, table 2. LDA: regulations 2019, approved schemes. DHA Lahore: regulations 2026, clause 22.
// CDA goes by plot frontage in feet, not marla. Street: least width for a new scheme (PDA access road 30 ft, CDA 40 ft, Punjab 30 ft). DHA does not publish one, so 30 ft is used. Always confirm with the authority.
const AUTH = [
  [
    {
      id: 'pda',
      n: 'PDA',
      ml: 272,
      st: 30,
      t: [
        [7, 0, 10, 0, 0, 75],
        [10, 10, 10, 5, 0, 65],
        [20, 10, 10, 5, 0, 62],
        [40, 20, 15, 5, 5, 55],
        [1e9, 30, 15, 8, 8, 30],
      ],
    },
    {
      id: 'dhap',
      n: 'DHA',
      ml: 225,
      st: 30,
      t: [
        [6, 5, 3, 0, 0, 85],
        [9, 7, 3, 3, 0, 75],
        [15, 10, 5, 5, 0, 70],
        [25, 15, 7, 5, 5, 68],
        [35, 18, 10, 6, 6, 65],
        [60, 20, 12, 8, 8, 60],
        [1e9, 30, 15, 10, 10, 55],
      ],
    },
  ],
  [
    {
      id: 'lda',
      n: 'LDA',
      ml: 225,
      st: 30,
      t: [
        [5, 5, 5, 0, 0, 80],
        [10, 5, 5, 0, 0, 75],
        [20, 10, 7, 5, 0, 70],
        [30, 10, 7, 5, 0, 65],
        [40, 10, 7, 5, 5, 60],
        [1e9, 20, 10, 10, 10, 55],
      ],
    },
    {
      id: 'dhal',
      n: 'DHA',
      ml: 225,
      st: 30,
      t: [
        [6, 5, 3, 3, 0, 100],
        [7, 7, 3, 3, 0, 100],
        [8, 8, 4, 4, 0, 100],
        [9, 9, 5.4, 4.75, 0, 100],
        [15, 10.75, 5.4, 5.4, 0, 100],
        [1e9, 15.75, 5.4, 5.4, 5.4, 100],
      ],
    },
  ],
  [
    {
      id: 'cda',
      n: 'CDA',
      ml: 225,
      st: 40,
      fr: 1,
      t: [
        [30, 5, 5, 0, 0, 100],
        [40, 6, 6, 0, 0, 100],
        [50, 10, 5, 4, 0, 100],
        [70, 15, 10, 5, 5, 100],
        [1e9, 20, 10, 10, 10, 100],
      ],
    },
  ],
];
const AUT = () => {
    const a = AUTH[D.city] || AUTH[0];
    return a[D.au] || a[0];
  },
  STREET = () => num(D.sw) || AUT().st;
// The smallest plot that holds this house with the open spaces its authority asks for. The rear space is the courtyard, never less than the user's own size.
const SITE = () => {
  const p = PLAN(),
    a = AUT(),
    w = p.W + T9,
    d = p.FD + T9,
    size = MARLAS.find((x) => x[0] === a.ml)[1];
  let o;
  for (const [mx, f, r, s1, s2, cov] of a.t) {
    const pw = w + s1 + s2,
      back = Math.max(r, num(D.cy)),
      pl = Math.max(d + f + back, FOOT() / (cov / 100) / pw),
      area = pw * pl;
    o = { p, a, f, r: pl - d - f, need: r, s1, s2, cov, pw, pl, area, w, d };
    if ((a.fr ? pw : area / size) <= mx) break;
  }
  const L1 = o.s1 ? 0 : p.b3 ? p.Dp : p.y3,
    L2 = o.s2 ? 0 : D.dr ? p.Dp : p.y3;
  return {
    ...o,
    open: Math.max(0, o.area - FOOT()),
    wall: Math.max(
      0,
      2 * (o.pw + o.pl) -
        12 -
        L1 -
        L2 -
        Math.min(2, num(D.nb)) * o.pl +
        (D.nb > 0 ? L2 : 0) +
        (D.nb > 1 ? L1 : 0),
    ),
  };
};
// Boundary wall, 9 inch brick, 7 ft high (most bylaws stop at 7 ft), for each running foot: a 2 ft x 6 inch PCC bed, brick steps of 18 and 13.5 inch, 9 inch wall, 13.5 inch pillars every 10 ft, DPC, plaster on both sides and the top.
// Rates here are material and labour together. Open floors are 4 inch PCC. The house wall does the job where it stands on the plot line, so that length is left out.
const BWALL = () => {
  const s = SITE(),
    r = (k) => RATE(ITEMS.find((x) => x[0] === k)),
    T = TRADES(),
    l = (k) => TRATE(T.find((t) => t.k === k)),
    mat = (x) => x.c * r('cement') + x.s * r('sand') + (x.b || 0) * r('bajri') + (x.k || 0) * r('bricks'),
    n = D.bdy ? s.wall : 0,
    cf = ['cu ft', 'مکعب فٹ'],
    sf = ['sq ft', 'مربع فٹ'];
  return [
    ['Wall excavation', 'دیوار کی کھدائی', n * 5, ...cf, r('dig')],
    ['PCC bed, 6"', 'نیچے پی سی سی', n, ...cf, mat(PC) + l('mcon')],
    ['Brickwork, 9"', 'چنائی، 9 انچ', n * 7.65, ...cf, mat(BW) + l('mbri')],
    ['DPC, 1", bitumen, sheet', 'ڈی پی سی، 1 انچ', n * 0.75, ...sf, (mat(RC2) + l('mcon')) / 12 + DPR],
    ['Plaster, both sides', 'پلستر، دونوں طرف', n * 15, ...sf, mat(PLS) + l('mpla')],
    ['Open floor, 4" PCC', 'کھلی جگہ کا فرش', s.open / 3, ...cf, mat(PC) + l('mcon')],
  ].map(([n1, u, q, e, w, p]) => ({ n: n1, u, q, e, w, p, v: KR((q * p) / 1e6) }));
};
// Main gate: PKR 140,000, the typical figure in a Lahore price list (80,000 to 200,000), September 2026.
const GATE = () => (D.bdy ? 0.14 : 0);
// What sits inside grey structure and finishing beside the house itself.
const SUMV = (a) => KR(a.reduce((s, x) => s + x.v, 0)),
  UTANK = () => WTR()[0],
  BWC = () => SUMV(BWALL()),
  GEXT = () => UTANK() + BWC(),
  FEXT = () => WTR()[1] + WTR()[2] + GATE();
// Joining the street lines for sewer, water and gas: a share of grey structure and finishing. 2% is a planning figure, close to the PKR 150,000 to 250,000 a house in price lists.
const CONN = () => KR(((GREY() + FINISH()) * num(D.cn)) / 100);
const SAFE = 0.1,
  SUBT = () => GREY() + FINISH() + CONN(),
  KEEP = () => KR(SUBT() * SAFE),
  TOTAL = () => SUBT() + KEEP();
const M = (v) => (Math.round(v * 100 + 1e-6) / 100).toFixed(2),
  PKR = (v) => L('PKR ' + M(v) + ' million', M(v) + ' ملین روپے');
const N = (v) => (Math.round(v * 1000) * 1000).toLocaleString('en-US'),
  RS = (v) => L('PKR ' + N(v), N(v) + ' روپے');
const F = (v) => Math.round(v).toLocaleString('en-US');
const ON = (v) => ({
  on: v,
  bg: v ? '#1b2a33' : '#ffffff',
  fg: v ? '#ffffff' : '#1b2a33',
  bd: v ? '#1b2a33' : '#b3c1c6',
});
class Shared extends Logic {
  componentDidMount() {
    this.sync = () => {
      D = LOAD();
      this.setState({});
    };
    try {
      window.addEventListener(KEY, this.sync);
      window.addEventListener('storage', this.sync);
    } catch (e) {}
  }
  componentWillUnmount() {
    try {
      window.removeEventListener(KEY, this.sync);
      window.removeEventListener('storage', this.sync);
    } catch (e) {}
  }
  put(o) {
    SAVE(o);
    this.setState({});
  }
  base() {
    const u = D.lang === 'ur';
    return {
      dir: u ? 'rtl' : 'ltr',
      lang: D.lang,
      lh: u ? 1.9 : 1.25,
      h1: u ? '25px' : '31px',
      brand: L('Ghar Kharcha', 'گھر خرچہ'),
      other: u ? 'English' : 'اردو',
      flip: () => this.put({ lang: u ? 'en' : 'ur' }),
      backL: L('Back', 'واپس'),
      mir: u ? -1 : 1,
      nlh: u ? 1.7 : 1.25,
      navL: L('Main menu', 'مینو'),
      nRooms: L('Rooms', 'کمرے'),
      nCost: L('Cost', 'خرچہ'),
      nFit: L('Budget', 'بجٹ'),
      nPay: L('Payments', 'ادائیگی'),
      nSend: L('Send', 'بھیجیں'),
    };
  }
  house(pid) {
    const g = GREY(),
      t = g + FINISH() || 1,
      n = D.st;
    return {
      pid,
      houseL: L(
        'A house, part bare brick and part finished. The split shows how the money divides.',
        'ایک گھر، آدھا اینٹوں کا اور آدھا مکمل',
      ),
      split: (51 + (240 * g) / t).toFixed(1),
      floors: Array.from({ length: n }, (_, i) => ({ y: -65 * i + 'px', d: i ? '#2f6d94' : '#a8321c' })),
      roofY: -65 * (n - 1) + 'px',
      scale: 1,
    };
  }
}
const TEX = {
  cement:
    'linear-gradient(0deg, #6d7a80 1px, transparent 1px) 0 0/100% 12px, linear-gradient(90deg, #6d7a80 1px, transparent 1px) 0 0/22px 100%, #aab5b9',
  sand: 'radial-gradient(#a97a17 1px, transparent 1.4px) 0 0/6px 6px, #eec665',
  bajri: 'radial-gradient(#a3b0b5 2.4px, transparent 3px) 0 0/9px 9px, #48565d',
  steel: 'repeating-linear-gradient(90deg, #2f6d94 0 5px, #17455f 5px 7px, #8fb8d0 7px 10px)',
  bricks:
    'linear-gradient(0deg, #e2b3a4 1.5px, transparent 1.5px) 0 0/100% 9px, linear-gradient(90deg, #e2b3a4 1.5px, transparent 1.5px) 0 0/18px 100%, #b4472e',
  labour: '#1f7355',
  dig: 'repeating-linear-gradient(45deg, #a98b72 0 5px, #8d7059 5px 10px)',
  roof: 'repeating-linear-gradient(0deg, #37474f 0 5px, #5b6e77 5px 10px)',
};
const REBAL = (id, v) => {
  v = Math.max(0, Math.min(70, v));
  const o = FIN.filter((f) => f[0] !== id),
    s = o.reduce((a, f) => a + PCT(f), 0) || 1,
    r = o.map((f) => [f[0], ((100 - v) * PCT(f)) / s]),
    out = { [id]: v };
  let left = 100 - v;
  r.forEach((x) => {
    out[x[0]] = Math.floor(x[1]);
    left -= out[x[0]];
  });
  r.sort((a, b) => (b[1] % 1) - (a[1] % 1))
    .slice(0, left)
    .forEach((x) => {
      out[x[0]] += 1;
    });
  return out;
};
const CUTS = () => {
  const c = [],
    n = D.st;
  if (n > 1)
    c.push(
      [
        'floor',
        L('Build first floor later', 'فرسٹ فلور بعد میں بنائیں'),
        L('Build its foundation now.', 'بنیاد ابھی اسی حساب سے بنوائیں۔'),
      ],
      [
        'up',
        L('Finish ground floor', 'پہلے گراؤنڈ فلور مکمل کریں'),
        L('Finish upstairs later.', 'نیچے رہیں، اوپر بعد میں مکمل کریں۔'),
      ],
    );
  if (n === 1)
    c.push([
      'paint',
      L('Do the final paint later', 'آخری رنگ بعد میں کریں'),
      L('Use one base coat for now.', 'ابھی صرف ایک تہہ لگائیں۔'),
    ]);
  if (LEVEL().some((v) => v < LV()))
    c.push([
      'level',
      L('Choose simpler finish', 'سادہ فنشنگ رکھیں'),
      L('Upgrade tiles later.', 'ٹائل اور فٹنگ بعد میں بدل لیں۔'),
    ]);
  c.push([
    'wood',
    L('Add cupboards later', 'الماریاں بعد میں لگوائیں'),
    L('Leave space for them.', 'جگہ تیار رکھیں، بعد میں لگوا لیں۔'),
  ]);
  if (D.bdy)
    c.push([
      'wall',
      L('Build the boundary wall later', 'چار دیواری بعد میں بنائیں'),
      L('Wall and gate only.', 'صرف دیوار اور گیٹ۔'),
    ]);
  return c;
};
const NOW = (cut) => {
  const n = D.st,
    k = cut.floor && n > 1 ? (n - 1) / n : 1,
    left = Math.round(n * k),
    lv = cut.level
      ? (LEVEL()
          .filter((v) => v < LV())
          .pop() ?? LV())
      : LV();
  let f = ((AREA() * k + (MUM() + PORCH()) / 2) * lv) / 1e6;
  if (cut.up && left > 1) f *= (left - 1) / left;
  if (cut.wood) f *= 1 - PCT(FIN[1]) / 200;
  if (cut.paint && n === 1) f *= 1 - PCT(FIN[4]) / 200;
  f += LDIF() * k;
  const g = GREYB() * k + GEXT() - (cut.wall ? BWC() - BWALL()[5].v : 0),
    e = FEXT() - (cut.wall ? GATE() : 0);
  return (g + f + e) * (1 + num(D.cn) / 100) * (1 + SAFE);
};
const STAGES = () => {
  const g = GREYB(),
    f = FINB(),
    n = D.st,
    q = TAKE(),
    b = q.base + q.pcc * 0.8,
    fd = (0.84 * b) / (b + q.wall + q.rcc * 2.5),
    fl =
      n > 1
        ? [L('Ground floor', 'گراؤنڈ فلور اور چھت'), L('First floor, mumty', 'فرسٹ فلور، چھت، ممٹی')]
        : [L('Ground floor, mumty', 'گراؤنڈ فلور، چھت، ممٹی')];
  const fix = (a, t) => {
      let r = 0;
      return a.map((v, i) => {
        const x = i === a.length - 1 ? t - r : KR(v);
        r += x;
        return x;
      });
    },
    gs = fix([g * fd, ...fl.map(() => (g * (0.84 - fd)) / n), g * 0.16], g),
    fs = fix([f * 0.17, f * 0.56, f * 0.27], f);
  return [
    ['s0', L('Foundation', 'بنیاد'), gs[0]],
    ...fl.slice(0, n).map((x, i) => ['f' + i, x, gs[i + 1]]),
    ['s1', L('Plaster, waterproofing', 'پلستر اور چھت کی حفاظت'), gs[n + 1]],
    ['s6', L('Underground tank, boundary', 'زیرِ زمین ٹینک، چار دیواری'), GEXT()],
    ['s2', L('Pipes and wiring', 'پائپ اور وائرنگ'), fs[0]],
    ['s3', L('Floors, doors, windows', 'فرش، دروازے، کھڑکیاں'), fs[1]],
    ['s4', L('Paint, roof tanks, gate', 'رنگ، چھت کے ٹینک، گیٹ'), fs[2] + FEXT()],
    ['s7', L('Street connections', 'گلی کی لائنوں سے کنکشن'), CONN()],
    ['s5', L('Safety money', 'ہنگامی رقم، ضرورت ہو تو'), KEEP()],
  ];
};

export {
  ITEMS,
  FIN,
  LEVELS,
  LEVEL,
  TOCITY,
  LV,
  FIRST,
  KEY,
  LOAD,
  D,
  SAVE,
  L,
  RKEYS,
  PICKR,
  ROOM0,
  CHANGED,
  num,
  T9,
  H,
  PL,
  DEEP,
  OPENK,
  SMALLK,
  UQ,
  CELLS,
  RUNS,
  BLOCKS,
  DOORP,
  LMEM,
  LPLAN,
  PLAN,
  B4,
  B3,
  LAP,
  RC2,
  RC15,
  PC,
  BW,
  PLS,
  TB,
  FLOORS,
  SUMF,
  KN,
  ROOMN,
  DOORN,
  OPENN,
  STAIR,
  FIT,
  PCCT,
  RCT,
  DPA,
  DPR,
  WORKS,
  TAKE,
  MARLAS,
  MSIZE,
  MARLA,
  FOOT,
  PORCH,
  AREA,
  MUM,
  PRICES,
  PKEYS,
  PDAY,
  SETPRICES,
  MEN,
  MUR,
  DAY,
  TODAY,
  WEB,
  NC,
  RATE,
  FQ,
  QTY,
  KR,
  COST,
  LABF,
  POINTS,
  TRADES,
  LSRC,
  LUNIT,
  TRATE,
  TCOST,
  LABG,
  LSFT,
  LDIF,
  GREYB,
  GREY,
  PCT,
  FITEM,
  FINB,
  FINISH,
  GN,
  GU,
  GCF,
  GLT,
  TSIZE,
  TSTEEL,
  TANK,
  NPL,
  RDIM,
  RTANK,
  RWT,
  TPOS,
  WTR,
  WATER,
  AUTH,
  AUT,
  STREET,
  SITE,
  BWALL,
  GATE,
  SUMV,
  UTANK,
  BWC,
  GEXT,
  FEXT,
  CONN,
  SAFE,
  SUBT,
  KEEP,
  TOTAL,
  M,
  PKR,
  N,
  RS,
  F,
  ON,
  Shared,
  TEX,
  REBAL,
  CUTS,
  NOW,
  STAGES,
};
