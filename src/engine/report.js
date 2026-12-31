import {
  ITEMS,
  FIN,
  LV,
  D,
  num,
  T9,
  H,
  RUNS,
  BLOCKS,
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
  STAIR,
  FIT,
  PCCT,
  RCT,
  DPA,
  DPR,
  WORKS,
  TAKE,
  MSIZE,
  MARLA,
  FOOT,
  PORCH,
  AREA,
  MUM,
  PRICES,
  DAY,
  TODAY,
  RATE,
  FQ,
  QTY,
  KR,
  COST,
  TRADES,
  TRATE,
  TCOST,
  LSFT,
  GREY,
  PCT,
  FITEM,
  FINISH,
  GN,
  TSIZE,
  TSTEEL,
  TANK,
  NPL,
  RDIM,
  RTANK,
  TPOS,
  WTR,
  AUT,
  STREET,
  SITE,
  BWALL,
  GATE,
  UTANK,
  BWC,
  FEXT,
  CONN,
  KEEP,
  TOTAL,
  PKR,
  N,
  F,
} from './calculator.js';

// Plot plan with half the street in front, the lines under it, the boundary wall, open spaces and the house. Used on screen and in the PDF.
const SITEDRAW = (w, h, say) => {
  const s = SITE(),
    p = s.p,
    half = STREET() / 2,
    k = Math.min((w - 210) / s.pw, (h - 34) / (s.pl + half)),
    x0 = (w - s.pw * k) / 2,
    y0 = 20,
    X = (v) => +(x0 + v * k).toFixed(1),
    Y = (v) => +(y0 + v * k).toFixed(1),
    sh = [],
    tx = [],
    hx = s.s1 + T9 / 2,
    hy = s.r + T9 / 2,
    rc = (x, y, a, b, f) =>
      sh.push({
        d: 'M' + X(x) + ' ' + Y(y) + 'H' + X(x + a) + 'V' + Y(y + b) + 'H' + X(x) + 'z',
        f,
        s: 'none',
        w: 0,
        da: 'none',
      }),
    ln = (d, c, wd, da = 'none') => sh.push({ d, f: 'none', s: c, w: wd, da }),
    t = (x, y, v, a = 'middle', z = 13.5, c = '#1b2a33') =>
      tx.push({ x: +x.toFixed(1), y: +y.toFixed(1), t: v, a, z, c });
  sh.push({
    d: 'M0 ' + Y(s.pl) + 'H' + w + 'V' + Y(s.pl + half) + 'H0z',
    f: '#b9c3c7',
    s: 'none',
    w: 0,
    da: 'none',
  });
  ln('M0 ' + Y(s.pl + half) + 'H' + w, '#ffffff', 3, '12 8');
  rc(0, 0, s.pw, s.pl, '#e6ecdf');
  p.R.forEach((q) =>
    rc(
      hx + q.x,
      hy + q.y,
      q.w,
      q.d,
      q.k === 'porch' ? '#c3cdd1' : q.k === 'verandah' ? '#dfe5e7' : '#fdf0c9',
    ),
  );
  ln(
    p.V.map(([x, y, l]) => 'M' + X(hx + x) + ' ' + Y(hy + y) + 'V' + Y(hy + y + l)).join('') +
      p.HZ.map(([a, y, b]) => 'M' + X(hx + a) + ' ' + Y(hy + y) + 'H' + X(hx + b)).join(''),
    '#a8321c',
    Math.max(1.5, 0.75 * k),
  );
  const gx = Math.max(1, Math.min(s.pw - 13, p.pw ? hx + p.vx + p.pw / 2 - 6 : hx + p.vx + 1));
  if (D.bdy) {
    ln(
      'M' +
        X(gx) +
        ' ' +
        Y(s.pl) +
        'H' +
        X(0) +
        'V' +
        Y(0) +
        'H' +
        X(s.pw) +
        'V' +
        Y(s.pl) +
        'H' +
        X(gx + 12),
      '#1b2a33',
      Math.max(2, 0.75 * k),
    );
    ln('M' + X(gx) + ' ' + Y(s.pl) + 'H' + X(gx + 12), '#f7c948', 4);
  } else
    ln('M' + X(0) + ' ' + Y(0) + 'H' + X(s.pw) + 'V' + Y(s.pl) + 'H' + X(0) + 'z', '#6d7f87', 1.5, '6 4');
  [
    [0.3, '#7a4a2b', say('Sewer', 'سیوریج')],
    [0.56, '#2f6d94', say('Water', 'پانی')],
    [0.82, '#c98a00', say('Gas', 'گیس')],
  ].forEach(([f, c, n], i) => {
    const y = Y(s.pl + half * f),
      x = X(s.pw * (0.62 + i * 0.12));
    ln('M0 ' + y + 'H' + (w - 58), c, 3);
    ln('M' + x + ' ' + y + 'V' + Y(s.pl - 1.5), c, 2.5);
    t(w - 53, y + 4.5, n, 'start', 12.5, c);
  });
  t(
    X(s.pw / 2),
    Y(s.r / 2) + 5,
    say('Courtyard ' + Math.round(s.r) + ' ft', 'صحن ' + Math.round(s.r) + ' فٹ'),
    'middle',
    12.5,
  );
  {
    const c = p.lay && p.R.find((q) => q.k === 'lounge');
    t(
      c ? X(hx + c.x + c.w / 2) : X(hx + (p.sx + p.W) / 2 - 2),
      Y(c ? hy + c.y + c.d / 2 : hy + p.r1 + p.r2 * 0.5) + 5,
      say('House', 'گھر'),
      'middle',
      16,
    );
  }
  if (s.f) {
    t(X(s.pw) + 8, Y(s.pl - s.f / 2) + 5, say('Front ' + s.f + ' ft', 'سامنے ' + s.f + ' فٹ'), 'start');
  }
  if (s.s1) t(X(0) - 8, Y(s.pl * 0.4), say('Side ' + s.s1 + ' ft', 'سائیڈ ' + s.s1 + ' فٹ'), 'end');
  if (s.s2) t(X(s.pw) + 8, Y(s.pl * 0.4), say('Side ' + s.s2 + ' ft', 'سائیڈ ' + s.s2 + ' فٹ'), 'start');
  t(X(s.pw / 2), 13, Math.ceil(s.pw) + ' ft');
  t(X(0) - 8, Y(s.pl * 0.62), Math.ceil(s.pl) + ' ft', 'end');
  if (D.bdy) t(X(s.pw) + 8, Y(s.pl * 0.16), say('Boundary wall', 'چار دیواری'), 'start');
  if (D.bdy) t(X(0) - 8, Y(s.pl) - 6, say('Gate 12 ft', 'گیٹ 12 فٹ'), 'end');
  t(6, Y(s.pl) + 14, say('Street ' + STREET() + ' ft', 'گلی ' + STREET() + ' فٹ'), 'start', 12.5);
  return { sh, tx, k };
};
// 3D model and BOQ paper, both made from the same PLAN() and TAKE() as the cost.
const PR = (x, y, w, d, z, h, c, lv, o) => ({
  p: [
    [x, y],
    [x + w, y],
    [x + w, y + d],
    [x, y + d],
  ],
  z,
  h,
  c,
  lv,
  ...o,
});
const HOUSE = (inside) => {
  const p = PLAN(D.lay && inside > 1 ? 1 : 0),
    E = [],
    n = inside ? 1 : D.st,
    FH = H + 0.5,
    t = T9 / 2,
    B0 = 1.5,
    WALL = '#ecd9a8',
    WHITE = '#f7f5ef',
    ye = p.y3 + p.vd;
  const WF = (p) => {
    const rm = p.R.filter((q) => q.k !== 'verandah' && q.k !== 'porch'),
      hit = (x, y) => rm.some((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.d);
    const win = [];
    if (!inside)
      rm.forEach((q) => {
        const ww = { bed: 4.5, lounge: 4.5, drawing: 4.5, spare: 4, kitchen: 3.5, bath: 1.6 }[q.k];
        if (!ww) return;
        [
          ['h', q.x, q.y, q.w, -1],
          ['h', q.x, q.y + q.d, q.w, 1],
          ['v', q.x, q.y, q.d, -1],
          ['v', q.x + q.w, q.y, q.d, 1],
        ].forEach(([o, x, y, l, s]) => {
          const m = l / 2,
            mx = o === 'h' ? x + m : x + s * 1.2,
            my = o === 'h' ? y + s * 1.2 : y + m;
          if (hit(mx, my) || l < ww + 1.5) return;
          win.push({
            o,
            f: o === 'h' ? y : x,
            a: (o === 'h' ? x : y) + m - ww / 2,
            b: (o === 'h' ? x : y) + m + ww / 2,
            s,
            z: q.k === 'bath' ? [6, 8] : [3, 7],
          });
        });
      });
    const W = [
      ...p.V.map(([x, y, l]) => ['v', x, y, y + l, T9]),
      ...p.HZ.map(([a, y, b]) => ['h', y, a, b, T9]),
    ];
    if (inside)
      p.P.forEach(([a, b, c, d]) => W.push(a === c ? ['v', a, b, d, T9 / 2] : ['h', b, a, c, T9 / 2]));
    const wall = (i) =>
      W.forEach(([o, f, a, b, th]) => {
        const z = B0 + i * FH,
          dr = p.G.filter((g) => g[0] === o && Math.abs((o === 'h' ? g[2] : g[1]) - f) < 0.01)
            .map((g) => {
              const s = o === 'h' ? g[1] : g[2];
              return { a: s, b: s + (o === 'h' ? 2.8 : 2.6) };
            })
            .filter((g) => g.b > a && g.a < b),
          wn = win.filter(
            (w) =>
              w.o === o &&
              Math.abs(w.f - f) < 0.01 &&
              w.a >= a &&
              w.b <= b &&
              !dr.some((g) => g.b > w.a - 0.3 && g.a < w.b + 0.3),
          );
        const j0 = W.some((q) => q[0] === o && Math.abs(q[1] - f) < 0.01 && Math.abs(q[3] - a) < 0.01)
            ? 0
            : t - 0.03,
          j1 = W.some((q) => q[0] === o && Math.abs(q[1] - f) < 0.01 && Math.abs(q[2] - b) < 0.01)
            ? 0
            : t - 0.03,
          cut = [a, b];
        [...dr, ...wn].forEach((g) => cut.push(Math.max(a, g.a), Math.min(b, g.b)));
        (o === 'h' ? p.V.map((v) => v[1 - 1]) : p.HZ.map((v) => v[1])).forEach((v) => {
          if (v > a + 0.1 && v < b - 0.1 && ![...dr, ...wn].some((g) => v > g.a && v < g.b)) cut.push(v);
        });
        cut.sort((x, y) => x - y);
        for (let k = 0; k < cut.length - 1; k++) {
          const u = cut[k],
            v = cut[k + 1];
          if (v - u < 0.02) continue;
          const m = (u + v) / 2,
            door = dr.some((g) => m > g.a && m < g.b),
            w = wn.find((g) => m > g.a && m < g.b);
          if (inside && door) continue;
          const q1 = o === 'h' ? hit(m, f - 1) : hit(f - 1, m),
            q2 = o === 'h' ? hit(m, f + 1) : hit(f + 1, m);
          if (!inside && q1 && q2) continue;
          const parts =
            !inside && !door && !w
              ? Math.max(1, Math.round((v - u) / 4))
              : Math.max(1, Math.round((v - u) / 4));
          for (let j = 0; j < (door || w ? 1 : parts); j++) {
            const g = door || w ? 1 : parts,
              u1 = u + ((v - u) * j) / g - (j === 0 && Math.abs(u - a) < 0.01 ? j0 : 0),
              v1 = u + ((v - u) * (j + 1)) / g + (j === g - 1 && Math.abs(v - b) < 0.01 ? j1 : 0),
              ov = door ? { z: [0, 7], c: '#7a3b22' } : w ? { z: w.z, c: '#4f86a6', fr: 1 } : null;
            E.push(
              o === 'h'
                ? PR(
                    u1,
                    f - th / 2,
                    v1 - u1,
                    th,
                    z,
                    inside ? 4 : H,
                    inside ? (th < 0.5 ? '#d98a2b' : '#b4553d') : WALL,
                    i * 3 + 1,
                    { ov, o, out: q1 ? 1 : -1 },
                  )
                : PR(
                    f - th / 2,
                    u1,
                    th,
                    v1 - u1,
                    z,
                    inside ? 4 : H,
                    inside ? (th < 0.5 ? '#d98a2b' : '#b4553d') : WALL,
                    i * 3 + 1,
                    { ov, o, out: q1 ? 1 : -1 },
                  ),
            );
          }
        }
      });
    return wall;
  };
  const wall = WF(p),
    wallUp = p.lay && n > 1 ? WF(PLAN(1)) : wall;
  const xe = p.vx + p.vw,
    area = p.lay
      ? BLOCKS(p.R.filter((q) => q.k !== 'porch'))
      : [
          [0, 0, p.W, p.y3],
          ...(p.b3 ? [[0, p.y3, p.vx, p.Dp - p.y3]] : []),
          ...(p.hv ? [[p.vx, p.y3, p.vw, p.vd]] : []),
          ...(D.dr ? [[xe, p.y3, p.W - xe, p.Dp - p.y3]] : []),
        ];
  area.forEach(([x, y, w, d]) =>
    E.push(PR(x - t, y - (y ? 0 : t), w + 2 * t, d + t + (y ? 0 : t) - (y ? 0 : t), 0, B0, '#a5553f', 0)),
  );
  if (p.lay)
    p.R.filter((q) => q.k === 'porch').forEach((q) => {
      E.push(PR(q.x, q.y + t, q.w, q.d, 0, 0.5, '#b9bfc1', 0));
      if (inside && q.d > 13)
        E.push(
          PR(q.x + q.w / 2 - 2.8, q.y + q.d / 2 - 6, 5.6, 12.5, 1.1, 1.7, '#a8321c', 1),
          PR(q.x + q.w / 2 - 2.4, q.y + q.d / 2 - 3.5, 4.8, 6.5, 2.8, 1.5, '#cfe3ea', 1.2),
        );
    });
  if (p.pw && !p.lay) {
    const px = p.vx,
      py = p.py,
      z = B0 + H - 1.2;
    E.push(PR(px, py + t, p.pw, p.pl, 0, 0.5, '#b9bfc1', 0));
    p.pcs.forEach(([x, y]) =>
      E.push(PR(x - 0.5, y - 0.5, 1, 1, 0.5, inside ? 5 : B0 + H - 1.7, inside ? '#37474f' : WHITE, 1)),
    );
    if (inside) {
      E.push(
        PR(px + p.pw / 2 - 2.8, py + p.pl / 2 - 6, 5.6, 12.5, 1.1, 1.7, '#a8321c', 1),
        PR(px + p.pw / 2 - 2.4, py + p.pl / 2 - 3.5, 4.8, 6.5, 2.8, 1.5, '#cfe3ea', 1.2),
      );
    } else {
      [
        [px, py + p.pl - 0.4, p.pw, 0.8],
        [px - 0.4, py + t, 0.8, p.pl - t],
        [px + p.pw - 0.4, py + t, 0.8, p.pl - t],
      ].forEach(([x, y, w, d]) => E.push(PR(x, y, w, d, z, 1.2, WHITE, 1, { top: 1 })));
      E.push(PR(px - 0.7, py + 0.7, p.pw + 1.4, p.pl, B0 + H, 0.5, WHITE, 2));
    }
  }
  for (let i = 0; i < n; i++) {
    (i ? wallUp : wall)(i);
    if (p.lay) {
      const q = inside ? p : PLAN(i),
        z0 = i ? B0 + i * FH : q.pa ? 0.5 : B0;
      q.pcs.forEach(([x, y]) =>
        E.push(
          PR(
            x - 0.5,
            y - 0.5,
            1,
            1,
            z0,
            inside ? 5 : B0 + i * FH + H - 1.2 - z0,
            inside ? '#37474f' : WHITE,
            i * 3 + 1,
          ),
        ),
      );
      if (!inside) {
        q.oe.forEach((e) =>
          E.push(
            e.o === 'h'
              ? PR(e.a, e.f - 0.4, e.b - e.a, 0.8, B0 + i * FH + H - 1.2, 1.2, WHITE, i * 3 + 1, { top: 1 })
              : PR(e.f - 0.4, e.a, 0.8, e.b - e.a, B0 + i * FH + H - 1.2, 1.2, WHITE, i * 3 + 1, { top: 1 }),
          ),
        );
        BLOCKS([...q.R, ...(i + 1 < n ? PLAN(i + 1).R : [])]).forEach(([x, y, w, d]) =>
          E.push(PR(x - 0.7, y - 0.7, w + 1.4, d + 1.4, B0 + i * FH + H, 0.5, WHITE, i * 3 + 2)),
        );
      }
    }
    const vr = i < p.nv;
    if (vr || inside)
      p.cols.forEach(([x, y]) =>
        E.push(
          PR(
            x - 0.5,
            y - 0.5,
            1,
            1,
            B0 + i * FH,
            inside ? 4 : H - 1.2,
            inside ? '#37474f' : WHITE,
            i * 3 + 1,
          ),
        ),
      );
    if (inside) break;
    if (p.beam && vr) {
      const z = B0 + i * FH + H - 1.2;
      E.push(PR(p.vx, ye - 0.4, p.vw, 0.8, z, 1.2, WHITE, i * 3 + 1, { top: 1 }));
      if (p.open) E.push(PR(p.vx - 0.4, p.y3 + t, 0.8, p.vd - t, z, 1.2, WHITE, i * 3 + 1, { top: 1 }));
      if (!D.dr) E.push(PR(xe - 0.4, p.y3 + t, 0.8, p.vd - t, z, 1.2, WHITE, i * 3 + 1, { top: 1 }));
    }
    if (!p.lay)
      area
        .filter((a) => vr || !p.hv || a[2] !== p.vw || a[0] !== p.vx || a[1] !== p.y3)
        .forEach(([x, y, w, d]) =>
          E.push(
            PR(
              x - 0.7,
              y - (y ? 0 : 0.7),
              w + 1.4,
              d + 0.7 * (y ? 1 : 1.0),
              B0 + i * FH + H,
              0.5,
              WHITE,
              i * 3 + 2,
            ),
          ),
        );
    if (p.uv && !i) {
      const z = B0 + H + 0.5;
      E.push(PR(p.vx, ye - 0.4, p.vw, 0.5, z, 3, WHITE, 4));
      if (p.open) E.push(PR(p.vx - 0.2, p.y3 + t, 0.5, p.vd - t, z, 3, WHITE, 4));
      if (!D.dr) E.push(PR(xe - 0.3, p.y3 + t, 0.5, p.vd - t, z, 3, WHITE, 4));
    }
  }
  if (inside) {
    const T = B0;
    p.R.filter((q) => q.k !== 'porch').forEach((q) => {
      const c =
        {
          bed: '#f8e3a6',
          bath: '#b9d8e5',
          kitchen: '#c9e2cb',
          lounge: '#f4cfc1',
          drawing: '#f8e3a6',
          verandah: '#cfd6d9',
        }[q.k] || '#e2e8ea';
      E.push(PR(q.x, q.y, q.w, q.d, T, 0.06, c, 0.5));
      const b = (x, y, w, d, h, c, z = 0) => E.push(PR(q.x + x, q.y + y, w, d, T + z, h, c, 1 + z / 10));
      if (q.k === 'bed') {
        b(q.w / 2 - 2.7, 0.7, 5.4, 6.6, 1.7, '#ffffff');
        b(q.w / 2 - 2.7, 2.8, 5.4, 4.5, 0.25, '#2f6d94', 1.7);
      }
      if (q.k === 'lounge') {
        b(q.w - 4 - q.w / 2, 1, 8, 2.8, 1.5, '#1f7355');
        b(q.w / 2 - 1.8, 5.2, 3.6, 2, 1.2, '#8a5a3b');
      }
      if (q.k === 'drawing') {
        b(q.w - 3.4, 2, 2.8, Math.min(8, q.d - 4), 1.5, '#a8321c');
      }
      if (q.k === 'kitchen') b(q.w - 2.6, 0.5, 2.2, q.d - 1, 2.8, '#5b6e77');
      if (q.k === 'bath') b(q.w / 2 - 0.8, q.d - 2.8, 1.5, 2, 1.4, '#ffffff');
      if (q.k === 'stair') for (let i = 0; i < 9; i++) b(0.5, 1 + i, 3.6, 1, 3.9 - i * 0.42, '#8a9ba2');
    });
    return { p, E, HT: 6 };
  }
  const Z = B0 + (n - 1) * FH + H + 0.5,
    lv = n * 3,
    par = (o, f, a, b) => {
      if (b - a < 0.1) return;
      const k = Math.max(1, Math.round((b - a) / 5));
      for (let j = 0; j < k; j++) {
        const u = a + ((b - a) * j) / k,
          l = (b - a) / k;
        E.push(o === 'h' ? PR(u, f - t, l, T9, Z, 2.5, WHITE, lv) : PR(f - t, u, T9, l, Z, 2.5, WHITE, lv));
      }
    };
  if (p.lay)
    RUNS(PLAN(n - 1).R, (a, b) => (!a !== !b ? 'e' : null)).forEach((e) =>
      e.o === 'h' ? par('h', e.f, e.a - t, e.b + t) : par('v', e.f, e.a + t, e.b - t),
    );
  else {
    const yt = p.uv ? p.y3 : ye;
    const fr = D.dr ? p.Dp : yt;
    par('h', 0, -t, p.W + t);
    par('v', 0, t, p.r1 - t);
    par('v', 0, p.y3 + t, (p.b3 ? p.Dp : yt) - t);
    par('v', p.W, t, fr - t);
    if (p.b3) {
      par('h', p.Dp, -t, p.vx + t);
      par('v', p.vx, yt, p.Dp - t);
    }
    par('h', yt, Math.max(p.b3 ? p.vx + t : -t, p.hv && !p.uv ? -t : p.sx + t), D.dr ? xe - t : p.W + t);
    if (D.dr) {
      par('v', xe, yt, p.Dp - t);
      par('h', p.Dp, xe - t, p.W + t);
    }
  }
  const mw = (o, f, a, b, ov) => {
      const k = ov ? 1 : Math.max(1, Math.round((b - a) / 5));
      for (let j = 0; j < k; j++) {
        const u = a + ((b - a) * j) / k,
          l = (b - a) / k;
        E.push(
          o === 'h'
            ? PR(u, f - t, l, T9, Z, 8, WALL, lv, { ov, o, out: 1 })
            : PR(f - t, u, T9, l, Z, 8, WALL, lv, { ov, o, out: 1 }),
        );
      }
    },
    y1 = p.r1,
    y2 = p.r1 + p.r2,
    m0 = p.mx,
    m1 = p.mx + p.sx;
  if (p.sx) {
    mw('h', y1, m0 - t, m1 + t);
    mw('h', y2, m0 - t, m1 + t);
    mw('v', m0, y1 + t, y2 - t);
    mw('v', m1, y1 + t, y2 - 4);
    mw('v', m1, y2 - 4, y2 - 1, { z: [0, 7], c: '#7a3b22' });
    mw('v', m1, y2 - 1, y2 - t);
  }
  if (D.bdy) {
    const s = SITE(),
      X0 = -t - s.s1,
      X1 = X0 + s.pw,
      Y0 = -t - s.r,
      Y1 = Y0 + s.pl,
      gx = X0 + Math.max(1, Math.min(s.pw - 13, p.pw ? s.s1 + t + p.vx + p.pw / 2 - 6 : s.s1 + t + p.vx + 1)),
      hl = p.b3 ? p.Dp : p.y3,
      hr = D.dr ? p.Dp : p.y3,
      bw = (o, f, a, b, bn, c = '#d9cfb8', h = 7) => {
        const k = Math.max(1, Math.round((b - a) / 6));
        for (let j = 0; j < k; j++) {
          const u = a + ((b - a) * j) / k,
            l = (b - a) / k;
          if (l > 0.1)
            E.push(
              o === 'h' ? PR(u, f - t, l, T9, 0, h, c, 0, { bn }) : PR(f - t, u, T9, l, 0, h, c, 0, { bn }),
            );
        }
      };
    bw('h', Y0 + t, X0, X1, [0, -1]);
    bw('v', X0 + t, Y0 + T9, s.s1 ? Y1 - T9 : -t, [-1, 0]);
    if (!s.s1) bw('v', X0 + t, hl + t, Y1 - T9, [-1, 0]);
    bw('v', X1 - t, Y0 + T9, s.s2 ? Y1 - T9 : -t, [1, 0]);
    if (!s.s2) bw('v', X1 - t, hr + t, Y1 - T9, [1, 0]);
    bw('h', Y1 - t, X0, gx, [0, 1]);
    bw('h', Y1 - t, gx + 12, X1, [0, 1]);
    E.push(PR(gx, Y1 - T9, 12, 0.4, 0, 6.5, '#7a3b22', 0, { bn: [0, 1] }));
  }
  if (p.sx) E.push(PR(m0 - 0.7, y1 - 0.7, p.sx + 1.4, p.r2 + 1.4, Z + 8, 0.5, WHITE, lv + 1));
  const tz = p.sx ? Z + 8.5 : Z,
    [ts, tl] = RDIM();
  if (D.rt) E.push(PR(p.sx / 2 - ts / 2 - 0.5, y2 - tl - 2, ts + 1, tl + 1, tz, 6, '#97a3a7', lv + 2));
  else
    TPOS().forEach(([x, d]) =>
      E.push({
        p: Array.from({ length: 14 }, (_, i) => [
          m0 + x + 1.95 * Math.cos((i * Math.PI) / 7),
          y2 - d + 1.95 * Math.sin((i * Math.PI) / 7),
        ]),
        z: tz,
        h: 5.4,
        c: '#2f6d94',
        lv: lv + 2,
      }),
    );
  return { p, E, HT: tz + 6 };
};
const SHADE = (c, f) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * f)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
// Draws the model as flat faces, far to near. Returns polygons that fit in w x h.
const DRAW = (inside, deg, w, h) => {
  const { p, E, HT } = HOUSE(inside),
    a = (deg * Math.PI) / 180,
    el = ((inside ? 56 : 27) * Math.PI) / 180,
    ca = Math.cos(a),
    sa = Math.sin(a),
    se = Math.sin(el),
    ce = Math.cos(el),
    S = inside ? null : SITE(),
    sX = S ? -T9 / 2 - S.s1 : 0,
    sY = S ? -T9 / 2 - S.r : 0,
    road = 12,
    cx = S ? sX + S.pw / 2 : p.W / 2,
    cy = S ? sY + (S.pl + road) / 2 : p.FD / 2,
    R = (S ? Math.hypot(S.pw + 6, S.pl + road + 2) : Math.hypot(p.W, p.FD)) / 2 + 0.5,
    k = Math.min(w / (2 * R), h / (2 * R * se + HT * ce)),
    oy = h - R * se * k;
  const rx = (x, y) => (x - cx) * ca - (y - cy) * sa,
    ry = (x, y) => (x - cx) * sa + (y - cy) * ca,
    P = (x, y, z) => (w / 2 + rx(x, y) * k).toFixed(1) + ',' + (oy + (ry(x, y) * se - z * ce) * k).toFixed(1),
    out = [],
    add = (pts, c) => out.push({ d: pts.join(' '), c });
  const floor = (x, y, w, d, c) =>
    add(
      [
        [x, y],
        [x + w, y],
        [x + w, y + d],
        [x, y + d],
      ].map(([u, v]) => P(u, v, 0)),
      c,
    );
  if (S) {
    floor(sX - 3, sY, S.pw + 6, S.pl, '#a9c79a');
    floor(sX - 3, sY + S.pl, S.pw + 6, road, '#87949a');
    floor(sX, sY, S.pw, S.pl, '#cdd3cb');
  }
  E.map((e) => {
    const x = e.p.reduce((s, q) => s + q[0], 0) / e.p.length,
      y = e.p.reduce((s, q) => s + q[1], 0) / e.p.length;
    return { ...e, lv: e.bn ? (e.bn[0] * sa + e.bn[1] * ca > 0 ? 99 : -1) : e.lv, x, y, dp: ry(x, y) };
  })
    .sort((m, n) => m.lv - n.lv || m.dp - n.dp)
    .forEach((e) => {
      e.p.forEach((q, i) => {
        const s = e.p[(i + 1) % e.p.length];
        let nx = s[1] - q[1],
          ny = q[0] - s[0];
        if (nx * ((q[0] + s[0]) / 2 - e.x) + ny * ((q[1] + s[1]) / 2 - e.y) < 0) {
          nx = -nx;
          ny = -ny;
        }
        const l = Math.hypot(nx, ny) || 1,
          dn = (nx * sa + ny * ca) / l;
        if (dn < 0.01) return;
        const f = 0.79 + 0.18 * Math.max(0, (ny * 0.8 + nx * 0.6) / l);
        add(
          [P(q[0], q[1], e.z), P(s[0], s[1], e.z), P(s[0], s[1], e.z + e.h), P(q[0], q[1], e.z + e.h)],
          SHADE(e.c, f),
        );
        if (
          e.ov &&
          (e.o === 'h'
            ? Math.abs(ny) > Math.abs(nx) && Math.sign(ny) === e.out
            : Math.abs(nx) > Math.abs(ny) && Math.sign(nx) === e.out)
        ) {
          const m = (g, z0, z1) => {
            const A = [q[0] + (s[0] - q[0]) * g, q[1] + (s[1] - q[1]) * g],
              C = [s[0] + (q[0] - s[0]) * g, s[1] + (q[1] - s[1]) * g];
            return [P(...A, e.z + z0), P(...C, e.z + z0), P(...C, e.z + z1), P(...A, e.z + z1)];
          };
          const [z0, z1] = e.ov.z;
          if (e.ov.fr) add(m(0, z0 - 0.3, z1 + 0.3), '#ffffff');
          add(m(e.ov.fr ? 0.09 : 0, z0, z1), SHADE(e.ov.c, 0.8 + f * 0.2));
        }
      });
      add(
        e.p.map(([x, y]) => P(x, y, e.z + e.h)),
        SHADE(e.c, inside && e.lv === 0.5 ? 1 : 1.02),
      );
    });
  const lb = inside
    ? p.R.filter(
        (q) =>
          ['bed', 'lounge', 'drawing', 'kitchen', 'stair', 'verandah', 'bath', 'porch', 'spare'].includes(
            q.k,
          ) &&
          (p.lay || q.k !== 'spare'),
      ).map((q) => {
        const [x, y] = P(
          q.x + q.w / 2,
          q.y + q.d * (q.k === 'bed' || q.k === 'lounge' ? 0.76 : 0.5),
          1.6,
        ).split(',');
        return { x, y, k: q.k, n: q.n };
      })
    : [];
  return { f: out, lb };
};
// 3D file in metres (STL), opens in SketchUp and Blender.
const STL = () => {
  const { E } = HOUSE(false),
    T = [],
    m = 0.3048,
    v = (x, y, z) => (x * m).toFixed(4) + ' ' + (-y * m).toFixed(4) + ' ' + (z * m).toFixed(4),
    tri = (a, b, c) =>
      T.push(
        'facet normal 0 0 0\nouter loop\nvertex ' +
          a +
          '\nvertex ' +
          b +
          '\nvertex ' +
          c +
          '\nendloop\nendfacet',
      );
  E.forEach((e) => {
    const q = e.p,
      n = q.length,
      lo = q.map(([x, y]) => v(x, y, e.z)),
      hi = q.map(([x, y]) => v(x, y, e.z + e.h));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      tri(lo[j], lo[i], hi[i]);
      tri(lo[j], hi[i], hi[j]);
      if (i > 1) {
        tri(lo[0], lo[i - 1], lo[i]);
        tri(hi[0], hi[i], hi[i - 1]);
      }
    }
  });
  return 'solid house\n' + T.join('\n') + '\nendsolid house\n';
};
const SAVEF = (name, data, type) => {
  try {
    const b = new Uint8Array(data.length);
    for (let i = 0; i < data.length; i++) b[i] = data.charCodeAt(i) & 255;
    const u = URL.createObjectURL(new Blob([b], { type })),
      a = document.createElement('a');
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 9000);
    return true;
  } catch (e) {
    return false;
  }
};
// Text widths for Helvetica, so numbers line up on the right.
const HW = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556,
  556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278,
  500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469,
  556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500,
  278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const TW = (s, z, b) =>
  ([...s].reduce((a, c) => a + (HW[c.charCodeAt(0) - 32] || 556) * (b && /[a-zA-Z]/.test(c) ? 1.06 : 1), 0) *
    z) /
  1000;
// The paper: three A4 pages as simple shapes. The same shapes make the preview and the PDF.
const PAPER = (pg) => {
  const O = [],
    INK = '#1b2a33',
    RED = '#a8321c',
    SO = '#50626b',
    tx = (x, y, s, z = 10, b = 0, c = INK, al = 0) =>
      O.push({ t: 't', x: +(al ? x - TW(s, z, b) / (al === 2 ? 2 : 1) : x).toFixed(1), y, s, z, b, c }),
    ln = (x1, y1, x2, y2, w = 0.6, c = '#b3c1c6', da = 0) => O.push({ t: 'l', x1, y1, x2, y2, w, c, da }),
    pl = (d, c) => O.push({ t: 'p', d, c }),
    rc = (x, y, w, h, c) =>
      pl(
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ]
          .map((q) => q.map((v) => v.toFixed(1)).join(','))
          .join(' '),
        c,
      );
  const p = PLAN(),
    q = TAKE(),
    g = GREY(),
    f = FINISH(),
    fin = ['Economy', 'Standard', 'Premium', 'Own-rate'][D.fin],
    cy = ['Peshawar', 'Lahore', 'Islamabad'][D.city],
    fl = D.st > 1 ? 'Ground + first floor' : 'Ground floor';
  rc(40, 36, 515, 3, RED);
  tx(
    40,
    64,
    [
      'House cost estimate',
      'Bill of quantities: house',
      'Bill of quantities: tank, boundary and total',
      'Materials by work',
      'Steel and mixes',
      'Site plan and finishing labour',
      '3D views',
    ][pg - 1],
    20,
    1,
  );
  tx(555, 64, 'Ghar Kharcha', 11, 1, RED, 1);
  tx(
    40,
    82,
    F(AREA()) +
      ' sq ft + ' +
      F(MUM()) +
      ' sq ft mumty' +
      (PORCH() ? ' + ' + F(PORCH()) + ' sq ft porch' : '') +
      ', ' +
      fl.toLowerCase() +
      ', ' +
      fin.toLowerCase() +
      ' finish, ' +
      cy,
    10,
    0,
    SO,
  );
  tx(555, 82, 'Page ' + pg + ' of 7', 10, 0, SO, 1);
  ln(40, 806, 555, 806);
  tx(
    40,
    830,
    'Prices updated ' +
      DAY(PRICES.updated) +
      '. Report made on ' +
      DAY(TODAY()) +
      '. For a later date, get a new estimate.',
    9,
    1,
  );
  tx(
    40,
    818,
    'Budget estimate, not a structural design. A qualified engineer must check the drawings, quantities and rates.',
    8.5,
    0,
    SO,
  );
  if (pg === 1) {
    rc(40, 98, 515, 62, '#f1f5f6');
    tx(54, 114, 'Total', 10, 0, SO);
    tx(54, 138, 'PKR ' + N(TOTAL()), 22, 1);
    tx(54, 155, 'Prices of ' + DAY(PRICES.updated), 9, 1);
    [
      ['Grey structure', g],
      ['Finishing', f],
      ['Sewer, water, gas joining', CONN()],
      ['Safety money, 10%', KEEP()],
    ].forEach(([n, v], i) => {
      const x = 300 + (i % 2) * 132,
        y = 117 + (i > 1 ? 26 : 0);
      tx(x, y, n, 9, 0, SO);
      tx(x, y + 12, N(v), 11, 1);
    });
    tx(40, 186, 'Plan', 13, 1);
    tx(
      76,
      186,
      p.lay
        ? '(copied from ' + (D.pf || 'the uploaded plan').slice(0, 44) + ', sizes in feet)'
        : D.st > 1
          ? p.uv
            ? '(sizes in feet; first floor has an open terrace over the verandah)'
            : '(same on both floors, sizes in feet)'
          : '(sizes in feet)',
      10,
      0,
      SO,
    );
    const fs = p.lay ? FLOORS() : [p];
    fs.forEach((p, fi) => {
      const two = fs.length > 1,
        k = Math.min((two ? 164 : 330) / p.W, (two ? 420 : 430) / p.FD),
        ox = two ? 44 + fi * 176 + (164 - p.W * k) / 2 : 40 + (345 - p.W * k) / 2,
        oy = two ? 218 : 202,
        X = (v) => ox + v * k,
        Y = (v) => oy + v * k,
        C = {
          bed: '#fdf0c9',
          bath: '#cfe3ea',
          kitchen: '#dcebdd',
          lounge: '#fbe3da',
          drawing: '#fdf0c9',
          verandah: '#e4e9eb',
          porch: '#d3dade',
        },
        NM = {
          bed: 'Bedroom',
          bath: 'Bath',
          kitchen: 'Kitchen',
          lounge: 'TV lounge',
          drawing: 'Drawing',
          stair: 'Stairs',
          store: 'Store',
          spare: 'Spare',
          verandah: 'Verandah',
          porch: 'Car porch',
          passage: 'Passage',
        };
      if (two) tx(44 + fi * 176, 206, fi ? 'First floor' : 'Ground floor', 10, 1);
      p.R.forEach((r) => rc(X(r.x), Y(r.y), r.w * k, r.d * k, C[r.k] || '#eef3f4'));
      const L2 = (a, b, c, d, wd, co, da) =>
          ln(+X(a).toFixed(1), +Y(b).toFixed(1), +X(c).toFixed(1), +Y(d).toFixed(1), wd, co, da),
        s9 = T9 * k,
        st = p.R.find((r) => r.k === 'stair'),
        v = p.R.find((r) => r.k === 'verandah');
      for (let i = 0; i < 7 && st; i++)
        L2(st.x, st.y + 1.5 + i * 0.85, st.x + st.w, st.y + 1.5 + i * 0.85, 0.6, '#8a9ba2');
      p.P.forEach((a) => L2(...a, s9 / 2, '#d98a2b'));
      p.V.forEach(([x, y, d]) => L2(x, y - T9 / 2, x, y + d + T9 / 2, s9, RED));
      p.HZ.forEach(([a, y, b]) => L2(a - T9 / 2, y, b + T9 / 2, y, s9, RED));
      p.G.forEach(([t, x, y]) =>
        t === 'h' ? L2(x, y, x + 2.8, y, s9 + 0.8, '#ffffff') : L2(x, y, x, y + 2.6, s9 + 0.8, '#ffffff'),
      );
      if (v) L2(v.x, v.y + v.d, v.x + v.w, v.y + v.d, 1.6, INK, 1);
      if (v && p.open) L2(v.x, v.y, v.x, v.y + v.d, 1.6, INK, 1);
      if (v && !D.dr) L2(v.x + v.w, v.y, v.x + v.w, v.y + v.d, 1.6, INK, 1);
      if (p.lay)
        p.oe.forEach((e) =>
          e.o === 'h' ? L2(e.a, e.f, e.b, e.f, 1.6, INK, 1) : L2(e.f, e.a, e.f, e.b, 1.6, INK, 1),
        );
      if (p.pw && !p.lay)
        [
          [p.vx, p.py, p.vx, p.py + p.pl],
          [p.vx + p.pw, p.py, p.vx + p.pw, p.py + p.pl],
          [p.vx, p.py + p.pl, p.vx + p.pw, p.py + p.pl],
        ].forEach((a) => L2(...a, 1.6, INK, 1));
      [...p.cols, ...p.pcs].forEach(([x, y]) => rc(X(x) - 4, Y(y) - 4, 8, 8, INK));
      p.R.forEach((r) => {
        const e = s9 / 2,
          sp = r.k === 'stair' ? 7.2 * k : 0,
          cb = r.k === 'verandah' ? 5 : 0,
          sz = r.k === 'porch' ? 0 : T9;
        FIT(
          r.n || NM[r.k],
          r.s ? r.s[0] + ' x ' + r.s[1] : Math.round(r.w - sz) + ' x ' + Math.round(r.d - sz),
          X(r.x) + e,
          Y(r.y) + e + sp,
          r.w * k - 2 * e,
          r.d * k - 2 * e - sp - cb,
          10,
        ).forEach((l) => tx(l.x, l.y, l.t, l.fs, l.b > 600 ? 1 : 0, INK, 2));
      });
    });
    tx(410, 186, 'How it is built', 13, 1);
    let y = 208;
    [
      [
        'Ground floor size',
        F(FOOT()) + ' sq ft with porch, ' + MARLA(FOOT()).toFixed(1) + ' marla',
        '1 marla = ' + MSIZE() + ' sq ft',
      ],
      ['Structure', 'Load-bearing brick walls,', 'no RCC frame'],
      ['Main walls', '9 inch brick'],
      ['Bath walls', '4.5 inch brick'],
      [
        'RCC strip footing',
        RCT() + ' inch thick, 3 ft or 2 ft wide',
        '#4 main at 6 inch (partitions 9),',
        '#4 distribution at 9 inch',
      ],
      ...(p.cols.length + p.pcs.length
        ? [['Column footings', '3 x 3 ft, 9 inch thick', '#4 at 6 inch both ways']]
        : []),
      ['Brick steps under 9 inch walls', '13.5, 18, 22.5 and 27 inch wide'],
      ['Brick steps under partitions', '9, 13.5 and 18 inch wide'],
      ['PCC under footing', PCCT + ' inch, 1:4:8'],
      ['Foundation depth', '3 ft below ground'],
      ...(p.cols.length + p.pcs.length
        ? [['Columns', '12 x 12 inch, 8 #4 bars', '#3 ties at 4.5 inch']]
        : []),
      ...(p.beam + p.pb ? [['Beams', '9 x 15 inch, 8 #4 bars', '#3 rings at 6 inch']] : []),
      ['Roof slab', '6 inch, #4 at 9 inch both ways'],
      ['Wall height', '11 ft a floor'],
      ['DPC, full wall width', '1 inch PCC 1:2:4 at plinth,', 'bitumen coat, plastic sheet'],
      ...(D.band ? [['Lintel band', 'RCC, 9 x 6 inch, over doors']] : []),
      ['Mumty', '9 inch walls, 8 ft high'],
      [
        'Underground tank, ' + F(D.tg) + ' ' + GN() + ' gal',
        'Inside ' + TSIZE().l + ' x ' + TSIZE().w + ' x ' + TSIZE().h + ' ft, 6 inch RCC',
      ],
      [
        'Roof tank',
        D.rt
          ? F(D.tr) + ' gallons, 6 inch RCC'
          : NPL() + ' plastic tank' + (NPL() > 1 ? 's' : '') + ' of 500 gallons',
      ],
    ].forEach(([a, ...b]) => {
      tx(410, y, a, 9, 1);
      b.forEach((s, i) => tx(410, y + 12 + i * 11, s, 9, 0, SO));
      y += 27 + (b.length - 1) * 11;
    });
    y = 668;
    tx(40, y, 'Key', 11, 1);
    ln(40, y + 16, 64, y + 16, 6, RED);
    tx(72, y + 19, '9 inch wall, carries the roof', 9);
    ln(40, y + 33, 64, y + 33, 3, '#d98a2b');
    tx(72, y + 36, '4.5 inch wall, only divides', 9);
    const WH = p.pw && p.hv ? 'verandah and porch' : p.pw ? 'porch only' : 'verandah only';
    if (p.cols.length + p.pcs.length) {
      rc(225, y + 12, 8, 8, INK);
      tx(255, y + 19, 'Column, ' + WH, 9);
    }
    if (p.beam + p.pb) {
      ln(221, y + 33, 245, y + 33, 1.6, INK, 1);
      tx(255, y + 36, 'Beam, ' + WH, 9);
    }
    tx(40, 732, 'Not included', 11, 1);
    tx(
      40,
      747,
      'Plot, map approval, septic tank, shuttering hire and furniture. The plot plan is on page 6.',
      9,
      0,
      SO,
    );
    tx(40, 768, 'Expect up to 15% more or less until final drawings are ready.', 9, 0, SO);
  }
  let y = 112;
  const col = [62, 292, 352, 362, 455, 551];
  const head = () => {
      rc(40, y - 13, 515, 19, INK);
      tx(46, y, 'No', 9, 1, '#ffffff');
      tx(70, y, 'Item', 9, 1, '#ffffff');
      tx(268, y, 'Mix', 9, 1, '#ffffff', 2);
      tx(352, y, 'Quantity', 9, 1, '#ffffff', 1);
      tx(362, y, 'Unit', 9, 1, '#ffffff');
      tx(455, y, 'Rate per unit', 9, 1, '#ffffff', 1);
      tx(551, y, 'Amount, PKR', 9, 1, '#ffffff', 1);
      y += 21;
    },
    sec = (a, n, v) => {
      rc(40, y - 13, 515, 19, '#e6ecee');
      tx(46, y, a, 10, 1);
      tx(70, y, n, 10, 1);
      tx(551, y, N(v), 10, 1, INK, 1);
      y += 20;
    },
    row = (a, n, qt, u, rt, v, mx = '') => {
      tx(46, y, a, 9.5, 0, SO);
      tx(70, y, n, 9.5);
      tx(268, y, mx, 9.5, 0, INK, 2);
      tx(352, y, qt, 9.5, 0, INK, 1);
      tx(362, y, u, 9.5, 0, SO);
      tx(455, y, rt, 9.5, 0, INK, 1);
      tx(551, y, N(v), 9.5, 0, INK, 1);
      ln(40, y + 6, 555, y + 6, 0.4, '#d5dee1');
      y += 17.9;
    };
  const IT = (k) => ITEMS.find((i) => i[0] === k),
    rt = (k) => RATE(IT(k)),
    LONG = {
      pf: 'PCC under wall foundations, 4 inch',
      pl: 'PCC under floors, 4 inch',
      bf: 'Brickwork, foundation and plinth',
      sf: 'RCC strip footing, ' + RCT() + ' inch, 3 x ' + F(p.L9) + ' ft',
      s2: 'RCC strip footing, ' + RCT() + ' inch, 2 x ' + F(p.L4) + ' ft',
      dp: 'DPC, 1 inch PCC, full wall width',
      b9: 'Brick walls, 9 inch',
      b4: 'Brick walls, 4.5 inch',
      bp: 'Parapet and mumty walls, 9 inch',
      bd: D.band ? 'RCC lintel band, 9 x 6 inch' : 'RCC lintels',
      ft: 'RCC column footings, 3 x 3 ft, 9 inch',
      cl: 'RCC columns, 12 x 12 inch',
      bm: 'RCC beams, 9 x 15 inch',
      sl: 'RCC roof and mumty slabs, 6 inch',
      sr: 'RCC stairs',
      ps: 'Plaster, walls and ceilings',
      tb: 'Mortar bed for floor tiles, half inch',
    };
  if (pg === 2) {
    head();
    sec('A', 'Grey structure, with underground water tank' + (D.bdy ? ' and boundary wall' : ''), g);
    const W = WORKS().filter((x) => x.q > 0.01),
      un = W.map(
        (x) => (x.c * rt('cement') + x.s * rt('sand') + x.b * rt('bajri') + x.k * rt('bricks')) / 1e6,
      ),
      am = un.map(KR),
      goal = ['cement', 'sand', 'bajri', 'bricks'].reduce((a, k) => a + COST(IT(k)), 0),
      big = am.indexOf(Math.max(...am));
    am[big] = KR(am[big] + goal - am.reduce((a, v) => a + v, 0));
    let no = 1;
    row('A' + no++, 'Excavation for foundations', F(QTY(IT('dig'))), 'cu ft', F(rt('dig')), COST(IT('dig')));
    W.forEach((x, i) => row('A' + no++, LONG[x.id], F(x.q), x.un, F((un[i] * 1e6) / x.q), am[i], x.mix));
    row(
      'A' + no++,
      'Steel reinforcement, grade 60',
      FQ(QTY(IT('steel')), 'tons'),
      'tons',
      F(rt('steel')),
      COST(IT('steel')),
    );
    row(
      'A' + no++,
      'Roof waterproofing and heat protection',
      F(QTY(IT('roof'))),
      'sq ft',
      F(rt('roof')),
      KR((QTY(IT('roof')) * rt('roof')) / 1e6),
    );
    row(
      'A' + no++,
      'DPC: bitumen coat and plastic sheet',
      F(DPA()),
      'sq ft',
      F(DPR),
      COST(IT('roof')) - KR((QTY(IT('roof')) * rt('roof')) / 1e6),
    );
    const la = no;
    TRADES()
      .filter((t) => t.g === 'grey')
      .forEach((t) =>
        row(
          'A' + no++,
          {
            mcon: 'Labour: concrete, PCC and RCC',
            mshu: 'Labour: shuttering carpenter',
            mste: 'Labour: steel fixer',
            mbri: 'Labour: brick mason',
            mpla: 'Labour: plaster mason',
          }[t.k],
          FQ(t.q, t.un),
          t.un,
          F(TRATE(t)),
          TCOST(t),
        ),
      );
    y += 5;
    sec(
      'B',
      'Finishing, ' +
        fin.toLowerCase() +
        ', PKR ' +
        F(LV()) +
        ' per sq ft, with overhead ' +
        (D.rt ? 'RCC' : 'plastic') +
        ' tanks' +
        (D.bdy ? ' and gate' : ''),
      f,
    );
    FIN.forEach((x, n) => row('B' + (n + 1), x[2], PCT(x) + '%', 'share', '-', FITEM(x)));
    y += 5;
    [
      'Concrete, brickwork, plaster and tile bed rates are for materials only. Labour rates include helpers. Shuttering hire is not included.',
      'Finishing includes material and labour, by usual share. A and B continue on page 3. Finishing labour is on page 6.',
      'Labour A' +
        la +
        ' to A' +
        (no - 1) +
        ' is PKR ' +
        F(LSFT(true)) +
        ' per sq ft of covered area, ' +
        F(TAKE().labour) +
        ' sq ft with mumty' +
        (D.cp ? ' and porch' : '') +
        '.',
    ].forEach((t) => {
      tx(40, y, t, 9, 0, SO);
      y += 13;
    });
  }
  if (pg === 3) {
    head();
    let no = WORKS().filter((x) => x.q > 0.01).length + 5 + TRADES().filter((t) => t.g === 'grey').length;
    sec(
      'A',
      'Grey structure, continued: ' +
        F(D.tg) +
        ' ' +
        GN() +
        ' gallon tank, ' +
        TSIZE().l +
        ' x ' +
        TSIZE().w +
        ' x ' +
        TSIZE().h +
        ' ft inside',
      UTANK(),
    );
    TANK().forEach((t, n) =>
      row(
        'A' + no++,
        [
          'Tank: excavation and backfill',
          'Tank: PCC under the base, 4 inch',
          'Tank: RCC base slab, 6 inch',
          'Tank: RCC walls, 6 inch',
          'Tank: RCC top slab, 6 inch',
          'Tank: steel reinforcement',
          'Tank: shuttering',
          'Tank: water stopper, 9 inch PVC',
          'Tank: waterproofing inside',
          'Tank: manhole cover, ladder, pipes',
        ][n],
        FQ(t.q, t.e),
        t.e,
        F(t.p),
        t.v,
        n === 1 ? '1:4:8' : n > 1 && n < 5 ? '1:2:4' : '',
      ),
    );
    y += 5;
    sec(
      'A',
      D.bdy
        ? 'Grey structure, continued: boundary wall, ' + F(SITE().wall) + ' ft long and 7 ft high'
        : 'Grey structure, continued: open floor',
      BWC(),
    );
    BWALL().forEach((t, n) => {
      if (t.q > 0.01)
        row(
          'A' + no++,
          [
            'Boundary: excavation, 2.5 ft deep',
            'Boundary: PCC bed, 6 inch',
            'Boundary: brick steps, wall, pillars',
            'Boundary: DPC, 1 inch, bitumen, sheet',
            'Boundary: plaster, both sides',
            'Open space floor, PCC 4 inch',
          ][n],
          F(t.q),
          t.e,
          F(t.p),
          t.v,
          ['', '1:4:8', '1:4', '1:2:4', '1:4', '1:4:8'][n],
        );
    });
    y += 5;
    sec('B', 'Finishing, continued', FEXT());
    let nb = 8;
    RTANK().forEach((t, n) =>
      row(
        'B' + nb++,
        D.rt
          ? [
              'Roof tank: RCC base slab, 6 inch',
              'Roof tank: RCC walls, 6 inch',
              'Roof tank: RCC top slab, 6 inch',
              'Roof tank: steel reinforcement',
              'Roof tank: shuttering',
              'Roof tank: water stopper, 9 inch PVC',
              'Roof tank: waterproofing inside',
              'Roof tank: manhole cover, ladder, pipes',
            ][n]
          : 'Overhead plastic tank' + (NPL() > 1 ? 's' : '') + ', 500 gallons each',
        FQ(t.q, t.e),
        t.e,
        F(t.p),
        t.v,
      ),
    );
    row('B' + nb++, 'Water motor and connecting pipe', '1', 'job', '40,000', WTR()[2]);
    if (D.bdy) row('B' + nb++, 'Main gate, 12 ft wide, steel', '1', 'job', '140,000', GATE());
    y += 10;
    [
      ['A', 'Grey structure, with underground tank' + (D.bdy ? ' and boundary wall' : ''), g],
      ['B', 'Finishing, with overhead tanks' + (D.bdy ? ' and gate' : ''), f],
      ['C', 'Joining the house to street sewer, water and gas pipes, ' + num(D.cn) + '% of A and B', CONN()],
      ['D', 'Safety money, 10% of A, B and C', KEEP()],
    ].forEach(([a, n, v]) => sec(a, n, v));
    y += 4;
    rc(40, y - 15, 515, 27, RED);
    tx(46, y + 3, 'Total', 13, 1, '#ffffff');
    tx(551, y + 3, 'PKR ' + N(TOTAL()), 13, 1, '#ffffff', 1);
    y += 40;
    tx(40, y, 'Notes', 11, 1);
    [
      'Amounts are rounded to PKR 1,000. Bricks include 5% waste, steel 8%. Tank and boundary rates include labour.',
      (Object.keys(D.rate).length ? 'Some prices were typed by the user. Others are' : 'Prices are') +
        ' for ' +
        cy +
        ', updated ' +
        DAY(PRICES.updated) +
        '.',
      'Finishing covers the rooms and half the mumty and porch area. The ' +
        num(D.cn) +
        '% for street pipes is a planning figure; get the real charges.',
    ].forEach((t, i) => tx(40, y + 14 + i * 12, t, 9, 0, SO));
    y += 62;
    tx(40, y, 'Prices used, and their dates', 11, 1);
    const U = { cement: ' a bag', bricks: ' each', steel: ' a ton', roof: ' a sq ft', labour: '' },
      pn = (k) => {
        const v = rt(k);
        return v % 1 ? v.toFixed(2) : F(v);
      };
    ITEMS.forEach((i, n) => {
      const k = i[0],
        own = D.rate[k] != null,
        d = PRICES.dates[k];
      tx(
        n % 2 ? 300 : 40,
        y + 15 + (n >> 1) * 13,
        i[3] +
          (k === 'labour'
            ? ': Punjab schedule, July to December 2026'
            : ' ' +
              pn(k) +
              (U[k] == null ? ' a cu ft' : U[k]) +
              ': ' +
              (own
                ? 'typed by the user'
                : d
                  ? (k === 'steel' ? 'dealers, ' : 'Bureau of Statistics, ') + DAY(d, 0, 1)
                  : 'our estimate')),
        9,
        0,
        SO,
      );
    });
  }
  if (pg === 4) {
    const X = [230, 300, 365, 430, 492, 551],
      K = ['c', 's', 'b', 'k', 't'],
      W = WORKS().filter((x) => x.q > 0.01);
    tx(40, y, 'How much of each material goes into each work.', 10, 0, SO);
    y += 26;
    rc(40, y - 13, 515, 31, INK);
    [
      ['Work', '', 46, 0],
      ['Mix', '', X[0], 2],
      ['Cement', 'bags', X[1], 1],
      ['Sand', 'cu ft', X[2], 1],
      ['Bajri', 'cu ft', X[3], 1],
      ['Bricks', 'number', X[4], 1],
      ['Steel', 'tons', X[5], 1],
    ].forEach(([a, b, x, al]) => {
      tx(x, y, a, 9, 1, '#ffffff', al);
      if (b) tx(x, y + 11, b, 8.5, 0, '#ffffff', al);
    });
    y += 35;
    const line = (n, mx, v, b) => {
      if (b) rc(40, y - 14, 515, 21, b === 2 ? RED : '#e6ecee');
      const c = b === 2 ? '#ffffff' : INK;
      tx(46, y, n, 10, b ? 1 : 0, c);
      tx(X[0], y, mx, 10, 0, c, 2);
      v.forEach((q, i) =>
        tx(
          X[i + 1],
          y,
          i === 4
            ? q > 0.0005
              ? q.toFixed(2)
              : '-'
            : q > 0.05
              ? i === 0 && q < 10
                ? q.toFixed(1)
                : F(q)
              : '-',
          10,
          b ? 1 : 0,
          c,
          1,
        ),
      );
      if (!b) ln(40, y + 7, 555, y + 7, 0.4, '#d5dee1');
      y += b ? 24 : 21;
    };
    W.forEach((x) =>
      line(
        LONG[x.id].replace(/, (4|6|1|1.5|12 x 12|9 x 15|9 x 6) inch$/, ''),
        x.mix,
        K.map((k) => x[k]),
      ),
    );
    y += 3;
    const T1 = K.map((k) => W.reduce((a, x) => a + x[k], 0));
    line('House', '', T1, 1);
    const t = TANK(),
      rt = D.rt ? RTANK() : null,
      cc = t[2].q + t[3].q + t[4].q + (rt ? rt[0].q + rt[1].q + rt[2].q : 0),
      T2 = [
        cc * RC2.c + t[1].q * PC.c,
        cc * RC2.s + t[1].q * PC.s,
        cc * RC2.b + t[1].q * PC.b,
        0,
        t[5].q + (rt ? rt[3].q : 0),
      ];
    line(D.rt ? 'Both RCC tanks' : 'Underground tank', '', T2, 1);
    const bq = BWALL().map((x) => x.q),
      T3 = ['c', 's', 'b', 'k']
        .map(
          (k) =>
            (bq[1] + bq[5]) * (PC[k] || 0) +
            bq[2] * (BW[k] || 0) +
            (bq[3] / 12) * (RC2[k] || 0) +
            bq[4] * (PLS[k] || 0),
        )
        .concat(0);
    line(D.bdy ? 'Boundary wall, open floor' : 'Open floor', '', T3, 1);
    line(
      'Total to buy',
      '',
      T1.map((v, i) => v + T2[i] + T3[i]),
      2,
    );
    y += 14;
    tx(40, y, 'Where the cement goes', 13, 1);
    y += 20;
    const gp = [
        ['Brickwork', ['bf', 'b9', 'b4', 'bp'], '#b4472e'],
        ['RCC', ['sf', 's2', 'bd', 'ft', 'cl', 'bm', 'sl', 'sr'], '#2f6d94'],
        ['PCC', ['pf', 'pl', 'dp'], '#8b989d'],
        ['Plaster', ['ps'], '#d9a520'],
        ['Tile bed', ['tb'], '#1f7355'],
      ],
      mx = Math.max(...gp.map(([, ids]) => W.filter((x) => ids.includes(x.id)).reduce((a, x) => a + x.c, 0)));
    gp.forEach(([n, ids, c]) => {
      const v = W.filter((x) => ids.includes(x.id)).reduce((a, x) => a + x.c, 0);
      tx(46, y + 3, n, 10, 1);
      rc(110, y - 7, (300 * v) / mx, 13, c);
      tx(118 + (300 * v) / mx, y + 3, F(v) + ' bags, ' + Math.round((v / T1[0]) * 100) + '%', 10);
      y += 20;
    });
  }
  if (pg === 5) {
    const W = WORKS().filter((x) => x.t > 0),
      DT = {
        sf: [F(p.L9) + ' ft x 3 ft x ' + RCT() + ' inch', '#4 at 6 inch', '#4 at 9 inch'],
        s2: [F(p.L4) + ' ft x 2 ft x ' + RCT() + ' inch', '#4 at 9 inch', '#4 at 9 inch'],
        ft: [p.cols.length + p.pcs.length + ' no, 3 x 3 ft x 9 inch', '#4 at 6 inch, both ways', '-'],
        bd: ['9 x 6 inch *', '4 #4', '#3 at 9 inch'],
        cl: ['12 x 12 inch', '8 #4', '#3 at 4.5 inch'],
        bm: ['9 x 15 inch', '8 #4', '#3 at 6 inch'],
        sl: ['6 inch thick', '#4 at 9 inch, both ways', '-'],
        sr: ['6 inch waist *', '#4 at 6 inch and 9 inch', '-'],
      };
    tx(
      40,
      y,
      'Counted bar by bar, grade 60. The strip footing runs under every wall, so its length is the wall length.',
      10,
      0,
      SO,
    );
    y += 26;
    rc(40, y - 13, 515, 31, INK);
    [
      ['Member', '', 46, 0],
      ['Size', '', 150, 0],
      ['Main bars', '', 268, 0],
      ['Rings, dist.', '', 374, 0],
      ['#4 bars', 'ft', 466, 1],
      ['#3 bars', 'ft', 508, 1],
      ['Weight', 'tons', 551, 1],
    ].forEach(([a, b, x, al]) => {
      tx(x, y, a, 9, 1, '#ffffff', al);
      if (b) tx(x, y + 11, b, 8.5, 0, '#ffffff', al);
    });
    y += 36;
    const NM = {
      sf: 'Strip, 9 inch walls',
      s2: 'Strip, partitions',
      ft: 'Column footings',
      bd: D.band ? 'Lintel band' : 'Lintels',
      cl: 'Columns',
      bm: 'Beams',
      sl: 'Slabs',
      sr: 'Stairs',
    };
    W.forEach((x) => {
      tx(46, y, NM[x.id], 9.5, 1);
      DT[x.id].forEach((t, i) => tx([150, 268, 374][i], y, t, 9.5));
      tx(468, y, x.l4 ? F(x.l4) : '-', 9.5, 0, INK, 1);
      tx(508, y, x.l3 ? F(x.l3) : '-', 9.5, 0, INK, 1);
      tx(551, y, x.t.toFixed(3), 9.5, 0, INK, 1);
      ln(40, y + 8, 555, y + 8, 0.4, '#d5dee1');
      y += 23;
    });
    const s4 = W.reduce((a, x) => a + x.l4, 0),
      s3 = W.reduce((a, x) => a + x.l3, 0),
      sw = W.reduce((a, x) => a + x.t, 0);
    rc(40, y - 14, 515, 22, RED);
    tx(46, y + 1, 'House', 10, 1, '#ffffff');
    tx(468, y + 1, F(s4), 10, 1, '#ffffff', 1);
    tx(508, y + 1, F(s3), 10, 1, '#ffffff', 1);
    tx(551, y + 1, sw.toFixed(3), 10, 1, '#ffffff', 1);
    y += 34;
    tx(40, y, 'To order', 13, 1);
    y += 20;
    [
      ['#4 bars', s4 * B4 * LAP, (s4 * LAP) / 40],
      ['#3 bars', s3 * B3 * LAP, (s3 * LAP) / 40],
    ].forEach(([n, k, b]) => {
      tx(46, y, n, 10, 1);
      tx(110, y, (k / 1000).toFixed(2) + ' tons, about ' + F(Math.ceil(b)) + ' bars of 40 ft', 10);
      y += 16;
    });
    y += 14;
    tx(40, y, 'How it is counted', 13, 1);
    [
      '1 ton is 1,000 kg. #4 weighs 0.303 kg a foot and #3 weighs 0.171 kg a foot.',
      'Weights include 8% for laps and waste. The #4 and #3 columns are total bar lengths, without it.',
      'Footing bars have 3 inch cover. Along the wall, a 3 ft strip has 5 bars and a 2 ft strip has 3.',
      'The slab has one layer both ways. Extra top bars over the walls are not included.',
      'Beam depth of 15 inch includes the slab. Each column has one square tie at each level.',
      '* Lintel and stair bars are assumed. Tank: one mesh, #4 main and distribution at 6 inch, ' +
        F(TSTEEL().ft) +
        ' ft x 0.303 kg + 8% = ' +
        F(TSTEEL().kg) +
        ' kg.',
      (() => {
        const q = STAIR();
        return (
          'Stairs, one floor: 2 flights ' +
          q.w +
          ' ft wide, ' +
          q.n +
          ' risers of ' +
          q.r.toFixed(1) +
          ' inch, 10 inch treads. Slab ' +
          F(q.waist) +
          ' + landing ' +
          F(q.land) +
          ' + steps ' +
          F(q.steps) +
          ' = ' +
          F(q.q) +
          ' cu ft.'
        );
      })(),
    ].forEach((t, i) => tx(40, y + 18 + i * 14, t, 9.5, 0, SO));
    y += 18 + 7 * 14 + 18;
    tx(40, y, 'Mixes used', 13, 1);
    y += 20;
    rc(40, y - 13, 515, 19, INK);
    [
      ['Mix', 46, 0],
      ['Used in', 110, 0],
      ['Cement, bags', 400, 1],
      ['Sand, cu ft', 475, 1],
      ['Bajri, cu ft', 551, 1],
    ].forEach(([t, x, al]) => tx(x, y, t, 9, 1, '#ffffff', al));
    y += 20;
    [
      [RC15, 'RCC columns, for 100 cu ft'],
      [RC2, 'RCC slabs, beams, stairs, DPC, tank, for 100 cu ft'],
      [PC, 'PCC, for 100 cu ft'],
      [BW, 'Brickwork, for 100 cu ft'],
      [PLS, 'Plaster, half inch, for 100 sq ft'],
      [TB, 'Tile bed, half inch, for 100 sq ft'],
    ].forEach(([x, n]) => {
      tx(46, y, x.mix, 9.5, 1);
      tx(110, y, n, 9.5);
      tx(400, y, (x.c * 100).toFixed(1), 9.5, 0, INK, 1);
      tx(475, y, (x.s * 100).toFixed(1), 9.5, 0, INK, 1);
      tx(551, y, x.b ? (x.b * 100).toFixed(1) : '-', 9.5, 0, INK, 1);
      ln(40, y + 6, 555, y + 6, 0.4, '#d5dee1');
      y += 18.5;
    });
    y += 12;
  }
  if (pg === 6) {
    const s = SITE(),
      A = AUT(),
      d = SITEDRAW(515, 395, (e) => e);
    d.sh.forEach((q) => {
      if (q.f !== 'none') {
        const m = q.d.match(/-?[\d.]+/g).map(Number),
          [x0, y0, x1, y1] = m;
        pl(
          [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
          ]
            .map(([a, b]) => (a + 40).toFixed(1) + ',' + (b + 98).toFixed(1))
            .join(' '),
          q.f,
        );
      } else {
        let x = 0,
          y = 0,
          sx = 0,
          sy = 0;
        q.d.replace(/([MHVLz])\s*(-?[\d.]+)?\s*(-?[\d.]+)?/g, (z, c, a, b) => {
          const px = x,
            py = y;
          if (c === 'M') {
            x = sx = +a;
            y = sy = +b;
            return z;
          }
          if (c === 'H') x = +a;
          else if (c === 'V') y = +a;
          else if (c === 'z') {
            x = sx;
            y = sy;
          }
          ln(
            +(px + 40).toFixed(1),
            +(py + 98).toFixed(1),
            +(x + 40).toFixed(1),
            +(y + 98).toFixed(1),
            q.w,
            q.s,
            q.da !== 'none',
          );
          return z;
        });
      }
    });
    d.tx.forEach((q) =>
      tx(
        q.x + 40,
        +(q.y + 98).toFixed(1),
        q.t,
        q.z * 0.78,
        1,
        q.c,
        q.a === 'end' ? 1 : q.a === 'middle' ? 2 : 0,
      ),
    );
    y = 516;
    [
      [
        A.n + ' ' + cy + ' open spaces',
        s.f +
          ' ft front, ' +
          +s.need.toFixed(1) +
          ' ft rear, ' +
          (s.s1 ? s.s1 + ' ft ' + (s.s2 ? 'both sides' : 'one side') : 'no side space') +
          '. Courtyard shown: ' +
          Math.round(s.r) +
          ' ft',
      ],
      [
        'Smallest plot',
        Math.ceil(s.pw) +
          ' x ' +
          Math.ceil(s.pl) +
          ' ft, ' +
          F(s.area) +
          ' sq ft, ' +
          MARLA(s.area).toFixed(1) +
          ' marla of ' +
          MSIZE() +
          ' sq ft',
      ],
      ['Street', STREET() + ' ft wide. Least width used for new schemes: ' + A.st + ' ft'],
      [
        'Boundary',
        D.bdy ? F(s.wall) + ' ft of 9 inch brick wall, 7 ft high, with a 12 ft gate' : 'Not included',
      ],
    ].forEach(([a, b]) => {
      tx(40, y, a, 9.5, 1);
      tx(190, y, b, 9.5, 0, SO);
      y += 15;
    });
    tx(
      40,
      y,
      'Bylaws change by scheme and plot. Confirm them with the authority before drawing the map.',
      9,
      0,
      SO,
    );
    y += 26;
    tx(40, y, 'Labour inside the finishing amounts', 12, 1);
    y += 20;
    rc(40, y - 13, 515, 19, INK);
    tx(46, y, 'Trade', 9, 1, '#ffffff');
    tx(352, y, 'Quantity', 9, 1, '#ffffff', 1);
    tx(362, y, 'Unit', 9, 1, '#ffffff');
    tx(455, y, 'Rate per unit', 9, 1, '#ffffff', 1);
    tx(551, y, 'Amount, PKR', 9, 1, '#ffffff', 1);
    y += 19;
    const TF = TRADES().filter((t) => t.g !== 'grey');
    TF.forEach((t) => {
      tx(
        46,
        y,
        {
          mtil: 'Tile mistri, floors and bath walls',
          mdoo: 'Carpenter, making and fixing doors',
          mcup: 'Carpenter, cupboards',
          mplu: 'Plumber, water supply and sanitary',
          mele: 'Electrician',
          mwal: 'Painter, wall paint or distemper',
          mpol: 'Painter, door polish',
          mwel: 'Welder, grills and railing',
        }[t.k],
        9.5,
      );
      tx(352, y, F(t.q), 9.5, 0, INK, 1);
      tx(362, y, t.un, 9.5, 0, SO);
      tx(455, y, F(TRATE(t)), 9.5, 0, INK, 1);
      tx(551, y, N(TCOST(t)), 9.5, 0, INK, 1);
      ln(40, y + 5, 555, y + 5, 0.4, '#d5dee1');
      y += 16;
    });
    tx(46, y + 1, 'Already counted in B, not added again. PKR ' + F(LSFT(false)) + ' per sq ft', 9.5, 1);
    tx(551, y + 1, N(TF.reduce((a, t) => a + TCOST(t), 0)), 9.5, 1, INK, 1);
  }
  if (pg === 7) {
    const put = (ins, deg, x, y, w, h) => {
      const d = DRAW(ins, deg, w, h);
      d.f.forEach((o) =>
        pl(
          o.d
            .split(' ')
            .map((s) => {
              const [a, b] = s.split(',');
              return (+a + x).toFixed(1) + ',' + (+b + y).toFixed(1);
            })
            .join(' '),
          o.c,
        ),
      );
      d.lb.forEach((l) => {
        if (l.k !== 'bath')
          tx(
            +l.x + x,
            +(+l.y + y).toFixed(1),
            {
              bed: 'Bedroom',
              lounge: 'TV lounge',
              drawing: 'Drawing',
              kitchen: 'Kitchen',
              stair: 'Stairs',
              verandah: 'Verandah',
              porch: 'Car porch',
              spare: 'Room',
            }[l.k],
            9,
            1,
            INK,
            2,
          );
      });
    };
    tx(40, 110, 'Outside', 13, 1);
    put(false, 32, 60, 116, 475, 320);
    tx(40, 460, 'Inside, ground floor', 13, 1);
    put(true, 24, 80, 466, 435, 330);
  }
  return O;
};
const HX = (c) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
const PDF = () => {
  const ob = [],
    pages = [1, 2, 3, 4, 5, 6, 7].map((n) =>
      PAPER(n)
        .map((o) =>
          o.t === 't'
            ? 'BT /F' +
              (o.b ? 2 : 1) +
              ' ' +
              o.z +
              ' Tf ' +
              HX(o.c) +
              ' rg ' +
              o.x +
              ' ' +
              (842 - o.y).toFixed(1) +
              ' Td (' +
              o.s.replace(/[\\()]/g, '\\$&') +
              ') Tj ET'
            : o.t === 'l'
              ? HX(o.c) +
                ' RG ' +
                (+o.w).toFixed(2) +
                ' w ' +
                (o.da ? '[5 3] 0 d ' : '[] 0 d ') +
                o.x1 +
                ' ' +
                (842 - o.y1).toFixed(1) +
                ' m ' +
                o.x2 +
                ' ' +
                (842 - o.y2).toFixed(1) +
                ' l S'
              : HX(o.c) +
                ' rg ' +
                HX(o.c) +
                ' RG 0.25 w [] 0 d ' +
                o.d
                  .split(' ')
                  .map((s, i) => {
                    const [a, b] = s.split(',');
                    return a + ' ' + (842 - b).toFixed(1) + (i ? ' l' : ' m');
                  })
                  .join(' ') +
                ' h B',
        )
        .join('\n'),
    );
  ob.push(
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [5 0 R 7 0 R 9 0 R 11 0 R 13 0 R 15 0 R 17 0 R] /Count 7 >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  );
  pages.forEach((s, i) =>
    ob.push(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' +
        (6 + i * 2) +
        ' 0 R >>',
      '<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream',
    ),
  );
  let o = '%PDF-1.4\n';
  const at = [];
  ob.forEach((s, i) => {
    at.push(o.length);
    o += i + 1 + ' 0 obj\n' + s + '\nendobj\n';
  });
  const x = o.length;
  return (
    o +
    'xref\n0 ' +
    (ob.length + 1) +
    '\n0000000000 65535 f \n' +
    at.map((v) => String(v).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' +
    (ob.length + 1) +
    ' /Root 1 0 R >>\nstartxref\n' +
    x +
    '\n%%EOF'
  );
};

export { SITEDRAW, PR, HOUSE, SHADE, DRAW, STL, SAVEF, HW, TW, PAPER, HX, PDF };
