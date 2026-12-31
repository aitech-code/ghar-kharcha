// Reads room names and sizes from the text of a PDF plan, in the browser. Scans and photos have no text, so the finished app needs an AI reader for them.
const PDFTEXT = async (file) => {
  const lib = await import('pdfjs-dist');
  globalThis.pdfjsWorker = await import('pdfjs-dist/build/pdf.worker.mjs');
  const O = lib.OPS;
  const doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise,
    out = [];
  for (let i = 1; i <= Math.min(4, doc.numPages); i++) {
    const g = SQUARES(await (await doc.getPage(i)).getOperatorList(), O);
    out.sq = (out.sq || 0) + g.n;
    out.box = (out.box || []).concat(g.box.map((b) => [i, ...b]));
    out.seg = (out.seg || []).concat(g.seg.map((b) => [i, ...b]));
    const t = await (await doc.getPage(i)).getTextContent();
    t.items.forEach((q) => {
      if (q.str && q.str.trim())
        out.push({
          s: q.str,
          x: q.transform[4],
          y: q.transform[5],
          w: q.width || 0,
          h: Math.hypot(q.transform[2], q.transform[3]) || 8,
          p: i,
          up: Math.abs(q.transform[1]) > Math.abs(q.transform[0]) ? Math.sign(q.transform[1]) : 0,
        });
    });
  }
  return out;
};
// Columns are usually drawn as small filled squares with no label. Counts filled squares of one size, 2 to 40 of them on a page.
// Also returns every painted box and every straight line on the page, which LAYOUT uses to copy the plan.
const SQUARES = (list, O) => {
  let m = [1, 0, 0, 1, 0, 0],
    box = [],
    ln = [];
  const BX = [],
    SG = [],
    paint = () => {
      const T = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
      box.forEach(([x0, y0, x1, y1]) => {
        const a = T(x0, y0),
          b = T(x1, y1),
          q = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
        if (q[2] - q[0] > 6 && q[3] - q[1] > 6 && BX.length < 4000) BX.push(q);
      });
      ln.forEach(([x0, y0, x1, y1]) => {
        const a = T(x0, y0),
          b = T(x1, y1),
          dx = Math.abs(a[0] - b[0]),
          dy = Math.abs(a[1] - b[1]);
        if (Math.max(dx, dy) > 6 && Math.min(dx, dy) < 0.6 && SG.length < 20000)
          SG.push([Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]);
      });
    };
  const stack = [],
    sizes = {},
    FILL = [O.fill, O.eoFill, O.fillStroke, O.eoFillStroke, O.closeFillStroke, O.closeEOFillStroke],
    END = [O.stroke, O.closeStroke, O.endPath];
  list.fnArray.forEach((fn, i) => {
    const a = list.argsArray[i];
    if (fn === O.save) stack.push(m);
    else if (fn === O.restore) m = stack.pop() || m;
    else if (fn === O.transform)
      m = [
        m[0] * a[0] + m[2] * a[1],
        m[1] * a[0] + m[3] * a[1],
        m[0] * a[2] + m[2] * a[3],
        m[1] * a[2] + m[3] * a[3],
        m[0] * a[4] + m[2] * a[5] + m[4],
        m[1] * a[4] + m[3] * a[5] + m[5],
      ];
    else if (fn === O.constructPath) {
      box.push(...SHAPES(a, O));
      ln.push(...LINES(a, O));
    } else if (FILL.includes(fn)) {
      paint();
      box.forEach(([x0, y0, x1, y1]) => {
        const w = Math.hypot(m[0], m[1]) * (x1 - x0),
          h = Math.hypot(m[2], m[3]) * (y1 - y0);
        if (w > 2 && w < 40 && h / w > 0.85 && h / w < 1.18) {
          const k = Math.round(w * 2) / 2,
            x = Math.round(m[0] * x0 + m[2] * y0 + m[4]),
            y = Math.round(m[1] * x0 + m[3] * y0 + m[5]);
          (sizes[k] = sizes[k] || new Set()).add(x + ',' + y);
        }
      });
      box = [];
      ln = [];
    } else if (END.includes(fn)) {
      if (fn !== O.endPath) paint();
      box = [];
      ln = [];
    }
  });
  return {
    n: Math.max(
      0,
      ...Object.values(sizes)
        .map((s) => s.size)
        .filter((n) => n > 1 && n < 41),
    ),
    box: BX,
    seg: SG,
  };
};
const LINES = ([ops, xy], O) => {
  const out = [];
  let p = 0,
    c = null,
    s0 = null;
  ops.forEach((o) => {
    if (o === O.rectangle) {
      const [x, y, w, h] = [xy[p], xy[p + 1], xy[p + 2], xy[p + 3]];
      p += 4;
      out.push([x, y, x + w, y], [x, y + h, x + w, y + h], [x, y, x, y + h], [x + w, y, x + w, y + h]);
    } else if (o === O.moveTo) {
      c = s0 = [xy[p], xy[p + 1]];
      p += 2;
    } else if (o === O.lineTo) {
      const q = [xy[p], xy[p + 1]];
      p += 2;
      if (c) out.push([...c, ...q]);
      c = q;
    } else if (o === O.curveTo) {
      p += 6;
      c = [xy[p - 2], xy[p - 1]];
    } else if (o === O.curveTo2 || o === O.curveTo3) {
      p += 4;
      c = [xy[p - 2], xy[p - 1]];
    } else if (o === O.closePath && c && s0) out.push([...c, ...s0]);
  });
  return out;
};
// The straight-sided shapes in one path, as boxes. A shape needs four corners that all sit on its box.
const SHAPES = ([ops, xy], O) => {
  const out = [];
  let p = 0,
    pts = [];
  const end = () => {
    const q = pts.filter((c, i) => !i || Math.hypot(c[0] - pts[i - 1][0], c[1] - pts[i - 1][1]) > 0.01),
      X = q.map((c) => c[0]),
      Y = q.map((c) => c[1]);
    if (q.length > 3 && q.length < 6) {
      const b = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)],
        e = (b[2] - b[0]) * 0.02;
      if (
        q.every(
          ([x, y]) =>
            Math.min(Math.abs(x - b[0]), Math.abs(x - b[2])) <= e &&
            Math.min(Math.abs(y - b[1]), Math.abs(y - b[3])) <= e,
        )
      )
        out.push(b);
    }
    pts = [];
  };
  ops.forEach((o) => {
    if (o === O.rectangle) {
      const [x, y, w, h] = [xy[p], xy[p + 1], xy[p + 2], xy[p + 3]];
      p += 4;
      out.push([Math.min(x, x + w), Math.min(y, y + h), Math.max(x, x + w), Math.max(y, y + h)]);
    } else if (o === O.moveTo) {
      end();
      pts = [[xy[p], xy[p + 1]]];
      p += 2;
    } else if (o === O.lineTo) {
      pts.push([xy[p], xy[p + 1]]);
      p += 2;
    } else if (o === O.curveTo) {
      p += 6;
      pts = Array(9)
        .fill([0, 0])
        .map((c, i) => [i, i]);
    } else if (o === O.curveTo2 || o === O.curveTo3) {
      p += 4;
      pts = Array(9)
        .fill([0, 0])
        .map((c, i) => [i, i]);
    }
  });
  end();
  return out;
};
const KIND = [
  ['bath', /\bBATH|TOILET|\bW\.?\s?C\b|WASH\s*ROOM|POWDER/],
  ['bed', /\bM?\.?\s?BED|MASTER/],
  ['kitchen', /KITCHEN|KITCH/],
  ['lounge', /LOUNGE|LIVING|FAMILY|\bT\.?\s?V\b/],
  ['drawing', /DRAWING|GUEST|BAITHAK/],
  ['porch', /PORCH|GARAGE|CAR\s?PARK/],
  ['ver', /VERANDAH?|VARANDAH?/],
];
const FT = `(\\d{1,2}(?:\\.\\d+)?)\\s*(?:'|’|′|FT\\.?|FEET)?\\s*-?\\s*(?:(\\d{1,2})(?:\\s*[\\d/½¼¾]*)\\s*(?:"|”|″|''|IN\\b))?`,
  SIZE = new RegExp('(?:^|[^\\d.])' + FT + '\\s*[X×*]\\s*' + FT, 'i');
// Every other kind of space. 'open' is outside the building and is left out.
const KIND2 = [
  ...KIND,
  ['stair', /STAIR/],
  [
    'open',
    /OPEN|LAWN|GARDEN|TERRACE|BALCON|SETBACK|STREET|ROAD|FRONT|REAR\b|O\.?T\.?S\b|COURT|PLOT|ABOVE|BELOW/,
  ],
  ['store', /STORE|UTILITY|SERVICE|LAUNDRY|PANTRY|DRESS|CLOSET|WARDROBE|SERVANT/],
  ['passage', /PASSAGE|CORRIDOR|LOBBY|HALL\b|FOYER|ENTRANCE|ENTRY/],
  ['spare', /STUDY|OFFICE|PRAYER|DINING|PLAY|GYM|SITTING|LIBRARY|ROOM/],
];
const TITLE = (s) =>
  s
    .toLowerCase()
    .replace(/(^|[\s/(-])([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\bT\.? ?V\b\.?/gi, 'TV')
    .replace(/\bBed Room\b/g, 'Bedroom');
// Copies the real layout: finds the drawn shape around each room name, works out the scale from the written sizes, and returns the rooms of each floor in feet. Returns null when the drawing can't be read this way.
const LAYOUT = (T, sz) => {
  const it = T.map((q) => ({
      s: q.s,
      p: q.p,
      h: q.h,
      cx: q.up ? q.x - q.up * q.h * 0.35 : q.x + q.w / 2,
      cy: q.up ? q.y + (q.up * q.w) / 2 : q.y + q.h * 0.35,
    })),
    kind = (s) => (KIND2.find(([, r]) => r.test(s.toUpperCase())) || [])[0],
    med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const scaleOf = (L) => {
    const c = [];
    L.forEach((r) => {
      if (!r.z) return;
      const w = r.b[2] - r.b[0],
        h = r.b[3] - r.b[1];
      [
        [w / r.z[0], h / r.z[1]],
        [w / r.z[1], h / r.z[0]],
      ].forEach(([a, b], i) => {
        if (Math.abs(a - b) / a < 0.12 && !(i && r.z[0] === r.z[1])) c.push([(a + b) / 2, r]);
      });
    });
    if (c.length < 3) return 0;
    let best = [0, 0];
    c.forEach(([v]) => {
      const near = c.filter(([q]) => Math.abs(q - v) / v < 0.06),
        n = new Set(near.map(([, r]) => r)).size;
      if (n > best[0]) best = [n, med(near.map(([q]) => q))];
    });
    const all = L.filter((r) => r.z).length;
    return best[0] >= 3 && best[0] >= all * 0.6 ? best[1] : 0;
  };
  const read = (list) =>
    list
      .map((r) => {
        const t = r.t.sort((a, b) => b.cy - a.cy || a.cx - b.cx),
          s = t.map((q) => q.s.trim()).join(' '),
          z = sz(s);
        let n = s
          .replace(SIZE, ' ')
          .replace(/\b(FT|FEET|UP|DN|DOWN)\b\.?/gi, ' ')
          .replace(/[^A-Za-z0-9 ./&-]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        return { ...r, z, n, k: kind(n) };
      })
      .filter((r) =>
        r.k
          ? r.k !== 'open' &&
            (r.z ||
              [
                'passage',
                'stair',
                'store',
                'bath',
                'bed',
                'kitchen',
                'lounge',
                'drawing',
                'porch',
                'ver',
                'spare',
              ].includes(r.k))
          : false,
      );
  const box = (T.box || []).filter((b) => b[3] - b[1] > 12 && b[4] - b[2] > 12),
    by = new Map();
  it.forEach((q) => {
    let g = null,
      ga = 1e9;
    box.forEach((b) => {
      if (b[0] !== q.p || q.cx < b[1] || q.cx > b[3] || q.cy < b[2] || q.cy > b[4]) return;
      const a = (b[3] - b[1]) * (b[4] - b[2]);
      if (a < ga - 0.5) {
        ga = a;
        g = b;
      }
    });
    if (!g) return;
    const k = g.map((v) => Math.round(v)).join();
    if (!by.has(k)) by.set(k, { p: q.p, b: g.slice(1), t: [] });
    by.get(k).t.push(q);
  });
  let L = read([...by.values()]),
    sc = scaleOf(L);
  if (!sc) {
    const seg = T.seg || [],
      V = seg.filter((s) => s[3] - s[1] < 0.7),
      Z = seg.filter((s) => s[4] - s[2] < 0.7),
      used = new Set(),
      C = [];
    it.forEach((q, i) => {
      const k = kind(q.s);
      if (!k || k === 'open' || q.s.length > 34) return;
      const t = [q];
      let z = sz(q.s);
      if (!z) {
        let d0 = 1e9,
          j0 = -1;
        it.forEach((o, j) => {
          if (o.p !== q.p || used.has(j) || !sz(o.s)) return;
          const d = Math.hypot((o.cx - q.cx) * 0.7, o.cy - q.cy) / q.h;
          if (d < 5 && d < d0) {
            d0 = d;
            j0 = j;
          }
        });
        if (j0 >= 0) {
          used.add(j0);
          t.push(it[j0]);
          z = sz(it[j0].s);
        }
      }
      const cx = q.cx,
        cy = t.reduce((a, o) => a + o.cy, 0) / t.length,
        G = 1.5,
        hit = (A, o, lo, hi, c) =>
          A.filter((s) => s[0] === q.p && s[lo] - G <= o && s[hi] + G >= o).map((s) => (s[c] + s[c + 2]) / 2),
        xs = hit(V, cy, 2, 4, 1),
        ys = hit(Z, cx, 1, 3, 2),
        near = (a, c, d) =>
          [...new Set(a.filter((v) => d * (v - c) > 3).map((v) => Math.round(v * 2) / 2))]
            .sort((m, n) => d * (m - n))
            .slice(0, 5);
      C.push({
        p: q.p,
        t,
        z,
        cx,
        cy,
        l: near(xs, cx, -1),
        r: near(xs, cx, 1),
        d: near(ys, cy, -1),
        u: near(ys, cy, 1),
      });
    });
    const cand = [];
    C.forEach((c, i) => {
      if (!c.z) return;
      [
        [0, 1],
        [1, 0],
      ].forEach(([a, b]) =>
        c.l.forEach((l) =>
          c.r.forEach((r) =>
            c.d.forEach((d) =>
              c.u.forEach((u) => {
                const s1 = (r - l) / c.z[a],
                  s2 = (u - d) / c.z[b];
                if (Math.abs(s1 - s2) / s1 < 0.07) cand.push([(s1 + s2) / 2, i]);
              }),
            ),
          ),
        ),
      );
    });
    let best = [0, 0];
    cand.forEach(([v]) => {
      const near = cand.filter(([q]) => Math.abs(q - v) / v < 0.05),
        n = new Set(near.map(([, i]) => i)).size;
      if (n > best[0]) best = [n, med(near.map(([q]) => q))];
    });
    const sized = C.filter((c) => c.z).length;
    if (best[0] < 3 || best[0] < sized * 0.6) return null;
    sc = best[1];
    L = read(
      C.map((c) => {
        let b = null,
          e0 = 1e9;
        c.l.forEach((l) =>
          c.r.forEach((r) =>
            c.d.forEach((d) =>
              c.u.forEach((u) => {
                const w = (r - l) / sc,
                  h = (u - d) / sc,
                  e = c.z
                    ? Math.min(
                        Math.abs(w - c.z[0]) + Math.abs(h - c.z[1]),
                        Math.abs(w - c.z[1]) + Math.abs(h - c.z[0]),
                      )
                    : w * h * 0.01;
                if (w > 2.4 && h > 2.4 && e < e0) {
                  e0 = e;
                  b = [l, d, r, u];
                }
              }),
            ),
          ),
        );
        if (c.z && e0 > 2.6)
          b = [
            c.cx - (c.z[0] * sc) / 2,
            c.cy - (c.z[1] * sc) / 2,
            c.cx + (c.z[0] * sc) / 2,
            c.cy + (c.z[1] * sc) / 2,
          ];
        return b && { p: c.p, b, t: c.t };
      }).filter(Boolean),
    );
  }
  // A label can sit on its own small background box. When the box doesn't match the written size, take the surrounding box that does.
  L.forEach((r) => {
    if (!r.z) return;
    const e = (b) => {
      const w = (b[2] - b[0]) / sc,
        h = (b[3] - b[1]) / sc;
      return Math.min(
        Math.abs(w - r.z[0]) + Math.abs(h - r.z[1]),
        Math.abs(w - r.z[1]) + Math.abs(h - r.z[0]),
      );
    };
    if (e(r.b) < 2) return;
    const x = (r.b[0] + r.b[2]) / 2,
      y = (r.b[1] + r.b[3]) / 2;
    let b0 = r.b;
    box.forEach((b) => {
      const q = b.slice(1);
      if (b[0] === r.p && x > q[0] && x < q[2] && y > q[1] && y < q[3] && e(q) < e(b0) - 0.1) b0 = q;
    });
    r.b = b0;
  });
  L = L.filter((r) => {
    const w = (r.b[2] - r.b[0]) / sc,
      h = (r.b[3] - r.b[1]) / sc;
    return (
      w > 2.4 &&
      h > 2.4 &&
      w < 60 &&
      h < 60 &&
      (!r.z || Math.abs(w * h - r.z[0] * r.z[1]) < r.z[0] * r.z[1] * 0.3)
    );
  });
  if (L.length < 4) return null;
  const G = [];
  L.forEach((r) => {
    const e = sc * 1.6,
      hit = G.filter((g) =>
        g.some(
          (q) =>
            q.p === r.p &&
            q.b[0] < r.b[2] + e &&
            q.b[2] > r.b[0] - e &&
            q.b[1] < r.b[3] + e &&
            q.b[3] > r.b[1] - e,
        ),
      ),
      m = [r, ...hit.flat()];
    hit.forEach((g) => G.splice(G.indexOf(g), 1));
    G.push(m);
  });
  const bb = (g) => [
      Math.min(...g.map((r) => r.b[0])),
      Math.min(...g.map((r) => r.b[1])),
      Math.max(...g.map((r) => r.b[2])),
      Math.max(...g.map((r) => r.b[3])),
    ],
    tt = it.filter(
      (q) =>
        /^\W*(GROUND|FIRST|1ST|SECOND|2ND|UPPER|LOWER)\W*FLOOR/i.test(q.s.trim()) && q.s.trim().length < 34,
    );
  let F = G.filter((g) => g.length > 3)
    .map((g) => {
      const b = bb(g);
      let n = null,
        d0 = 1e9;
      tt.forEach((q) => {
        if (q.p !== g[0].p) return;
        const d = Math.hypot(q.cx - (b[0] + b[2]) / 2, Math.max(0, q.cy - b[3], b[1] - q.cy));
        if (d < d0) {
          d0 = d;
          n = q.s.toUpperCase();
        }
      });
      return {
        g,
        b,
        o: n
          ? /GROUND|LOWER/.test(n)
            ? 0
            : /SECOND|2ND/.test(n)
              ? 2
              : 1
          : g[0].p * 0.1 + (g.some((r) => r.k === 'porch') ? 0 : 0.05),
      };
    })
    .sort((a, b) => a.o - b.o || a.b[0] - b.b[0]);
  if (!F.length) return null;
  F = F.filter((f, i) => !i || f.o !== F[i - 1].o).slice(0, 2);
  const st = it.find((q) => /STREET|ROAD\b/i.test(q.s) && q.p === F[0].g[0].p),
    flip = st && st.cy > F[0].b[3] ? -1 : 1;
  const fl = F.map((f) => {
    const a = f.g
      .map((r) => ({
        k: r.k === 'ver' ? 'verandah' : r.k,
        n: TITLE(r.n),
        s: r.z
          ? Math.abs((r.b[2] - r.b[0]) / sc - r.z[0]) <= Math.abs((r.b[2] - r.b[0]) / sc - r.z[1])
            ? r.z
            : [r.z[1], r.z[0]]
          : null,
        x: (flip * r.b[0]) / sc,
        x1: (flip * r.b[2]) / sc,
        y: (-flip * r.b[3]) / sc,
        y1: (-flip * r.b[1]) / sc,
      }))
      .map((r) => ({
        ...r,
        x: Math.min(r.x, r.x1),
        x1: Math.max(r.x, r.x1),
        y: Math.min(r.y, r.y1),
        y1: Math.max(r.y, r.y1),
      }));
    return a;
  });
  const at = (a) => {
    const q = a.find((r) => r.k === 'stair');
    return q
      ? [(q.x + q.x1) / 2, (q.y + q.y1) / 2]
      : [Math.min(...a.map((r) => r.x)), Math.min(...a.map((r) => r.y))];
  };
  const o0 = at(fl[0]);
  fl.slice(1).forEach((a) => {
    const o = fl[0].some((r) => r.k === 'stair') && a.some((r) => r.k === 'stair') ? at(a) : null,
      dx = o ? o0[0] - o[0] : Math.min(...fl[0].map((r) => r.x)) - Math.min(...a.map((r) => r.x)),
      dy = o ? o0[1] - o[1] : Math.min(...fl[0].map((r) => r.y)) - Math.min(...a.map((r) => r.y));
    a.forEach((r) => {
      r.x += dx;
      r.x1 += dx;
      r.y += dy;
      r.y1 += dy;
    });
  });
  const snap = (lo, hi) => {
    const v = fl
        .flat()
        .flatMap((r) => [r[lo], r[hi]])
        .sort((a, b) => a - b),
      c = [];
    v.forEach((x) => {
      const g = c[c.length - 1];
      if (g && x - g[g.length - 1] < 0.9 && x - g[0] < 1.3) g.push(x);
      else c.push([x]);
    });
    const m = c.map((g) => (g[0] + g[g.length - 1]) / 2),
      z = m[0],
      f = (x) => {
        let b = m[0];
        m.forEach((q) => {
          if (Math.abs(q - x) < Math.abs(b - x)) b = q;
        });
        return Math.round((b - z) * 100) / 100;
      };
    fl.flat().forEach((r) => {
      r[lo] = f(r[lo]);
      r[hi] = f(r[hi]);
    });
  };
  snap('x', 'x1');
  snap('y', 'y1');
  const out = fl.map((a) =>
    a
      .filter((r) => r.x1 - r.x > 2 && r.y1 - r.y > 2)
      .map((r) => ({
        k: r.k,
        n: r.n,
        ...(r.s ? { s: r.s } : {}),
        x: r.x,
        y: r.y,
        w: Math.round((r.x1 - r.x) * 100) / 100,
        d: Math.round((r.y1 - r.y) * 100) / 100,
      })),
  );
  for (const a of out)
    for (let i = 0; i < a.length; i++)
      for (let j = 0; j < i; j++) {
        const p = a[i],
          q = a[j],
          w = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x),
          d = Math.min(p.y + p.d, q.y + q.d) - Math.max(p.y, q.y);
        if (w > 1 && d > 1 && w * d > Math.min(p.w * p.d, q.w * q.d) * 0.12) return null;
      }
  // A closed gap that no label explains becomes a plain passage, so its floor and roof are counted.
  out.forEach((a) => {
    const u = (v) => [...new Set(v)].sort((p, q) => p - q),
      X = u(a.flatMap((r) => [r.x, r.x + r.w])),
      Y = u(a.flatMap((r) => [r.y, r.y + r.d])),
      n = X.length - 1,
      m = Y.length - 1,
      C = Array.from({ length: n }, (_, i) =>
        Array.from({ length: m }, (_, j) =>
          a.some(
            (r) =>
              (X[i] + X[i + 1]) / 2 > r.x &&
              (X[i] + X[i + 1]) / 2 < r.x + r.w &&
              (Y[j] + Y[j + 1]) / 2 > r.y &&
              (Y[j] + Y[j + 1]) / 2 < r.y + r.d,
          )
            ? 1
            : 0,
        ),
      ),
      Q = [];
    const go = (i, j) => {
      if (i >= 0 && j >= 0 && i < n && j < m && !C[i][j]) {
        C[i][j] = 2;
        Q.push([i, j]);
      }
    };
    for (let i = 0; i < n; i++) {
      go(i, 0);
      go(i, m - 1);
    }
    for (let j = 0; j < m; j++) {
      go(0, j);
      go(n - 1, j);
    }
    while (Q.length) {
      const [i, j] = Q.pop();
      go(i - 1, j);
      go(i + 1, j);
      go(i, j - 1);
      go(i, j + 1);
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++)
        if (!C[i][j])
          a.push({
            k: 'passage',
            n: '',
            x: X[i],
            y: Y[j],
            w: Math.round((X[i + 1] - X[i]) * 100) / 100,
            d: Math.round((Y[j + 1] - Y[j]) * 100) / 100,
          });
  });
  return { f: out };
};
// Lines of text, then the closest size to each room name. A size is used once.
const READ = (T) => {
  const L0 = [];
  T.slice()
    .sort((a, b) => a.p - b.p || b.y - a.y || a.x - b.x)
    .forEach((q) => {
      const l = L0.find(
        (o) =>
          o.p === q.p &&
          Math.abs(o.y - q.y) < q.h * 0.4 &&
          q.x >= o.x &&
          q.x - (o.x + o.w) < q.h * 1.2 &&
          q.x - (o.x + o.w) > -q.h,
      );
      if (l) {
        l.s += (q.x - l.x - l.w > q.h * 0.15 ? ' ' : '') + q.s;
        l.w = q.x + q.w - l.x;
      } else L0.push({ ...q });
    });
  const sz = (s) => {
      const m = s.toUpperCase().match(SIZE);
      if (!m) return null;
      const v = [+m[1] + (+m[2] || 0) / 12, +m[3] + (+m[4] || 0) / 12].map((x) => Math.round(x));
      return v.every((x) => x >= 3 && x <= 40) ? v : null;
    },
    all = L0.map((l) => ({
      ...l,
      cx: l.x + l.w / 2,
      z: sz(l.s),
      k: (KIND.find(([, r]) => r.test(l.s.toUpperCase())) || [])[0],
    })),
    out = {},
    pair = [];
  const add = (k, z) => (out[k] = out[k] || []).push(z);
  all.forEach((l) => {
    if (l.k && l.z) {
      add(l.k, l.z);
      l.u = l.v = 1;
    }
  });
  all.forEach((l, i) => {
    if (l.k && !l.u)
      all.forEach((o, j) => {
        if (o.z && !o.k && !o.v && o.p === l.p) {
          const d = Math.hypot((o.cx - l.cx) * 0.7, o.y - l.y) / l.h;
          if (d < 6) pair.push([d, i, j]);
        }
      });
  });
  pair
    .sort((a, b) => a[0] - b[0])
    .forEach(([, i, j]) => {
      if (all[i].u || all[j].v) return;
      all[i].u = all[j].v = 1;
      add(all[i].k, all[j].z);
    });
  const txt = all.map((l) => l.s.toUpperCase()).join(' '),
    two = /GROUND\s*FLOOR/.test(txt) && /(FIRST|1ST)\s*FLOOR/.test(txt),
    av = (a) =>
      [0, 1].map((i) =>
        Math.round(a.reduce((s, z) => s + [Math.min(...z), Math.max(...z)][i], 0) / a.length),
      ),
    r = { hits: 0, st: two ? 2 : 1, stf: two || /GROUND\s*FLOOR/.test(txt) };
  KIND.forEach(([k]) => {
    const n = all.filter((l) => l.k === k && !l.u && l.s.trim().length < 26).length;
    if (n && !out[k])
      r[k] = {
        n: k === 'bed' || k === 'bath' ? Math.max(1, Math.min(3, two ? Math.ceil(n / 2) : n)) : 1,
        all: n,
      };
  });
  const tag = all.filter(
    (l) =>
      l.s.trim().split(/\s+/).length < 5 && /\bCOLUMN|\bCOL\b|^\s*C\s?-?\d{1,2}\s*$/.test(l.s.toUpperCase()),
  ).length;
  r.col = Math.max(tag, T.sq || 0);
  Object.keys(out).forEach((k) => {
    const a = out[k];
    r.hits += a.length;
    r[k] = {
      n: k === 'bed' || k === 'bath' ? Math.max(1, Math.min(3, two ? Math.ceil(a.length / 2) : a.length)) : 1,
      s: av(a),
      all: a.length,
    };
  });
  if (r.bed && r.bath) r.bath.n = Math.min(r.bath.n, r.bed.n);
  const g = (k, w, d) => (r[k] && r[k].s ? { [w]: r[k].s[0], [d]: r[k].s[1] } : {});
  r.put = {
    st: r.st,
    tn: r.bath ? r.bath.n : 0,
    dr: r.drawing ? 1 : 0,
    cp: r.porch ? 1 : 0,
    ...(r.bed ? { bn: r.bed.n } : {}),
    ...g('bed', 'bw', 'bd'),
    ...g('bath', 'tw', 'td'),
    ...g('kitchen', 'kw', 'kd'),
    ...g('lounge', 'lw', 'ld'),
    ...g('drawing', 'dw', 'dd'),
    ...g('porch', 'pw', 'pd'),
    vd: r.ver ? (r.ver.s ? Math.max(4, Math.min(12, r.ver.s[0])) : 6) : 0,
    co: r.col ? 1 : 0,
  };
  r.lay = T.seg || T.box ? LAYOUT(T, sz) : null;
  if (r.lay) {
    const a = r.lay.f.flat(),
      N = (k) => a.filter((q) => q.k === k),
      size = (k) => {
        const q = N(k).filter((x) => x.s);
        return q.length ? { s: av(q.map((x) => x.s)) } : {};
      };
    r.st = r.lay.f.length;
    r.stf = true;
    ['bed', 'bath', 'kitchen', 'lounge', 'drawing', 'porch'].forEach((k) => {
      const n = N(k).length;
      if (n) r[k] = { n, all: n, ...size(k) };
      else delete r[k];
    });
    const v = N('verandah').length;
    if (v) r.ver = { n: v, all: v };
    else delete r.ver;
    r.more = N('store').length + N('passage').length + N('spare').length;
    r.put.st = r.st;
    r.put.dr = r.drawing ? 1 : 0;
    r.put.cp = r.porch ? 1 : 0;
    r.put.lay = r.lay;
  }
  return r;
};
const SAMPLE = [
  ['GROUND FLOOR PLAN', '', 200, 20],
  ['BED ROOM', `13'-0" X 14'-0"`, 60, 400],
  ['BED ROOM', `12'-0" X 14'-0"`, 260, 400],
  ['BATH', `6'-0" X 7'-0"`, 160, 420],
  ['BATH', `6'-0" X 8'-0"`, 160, 370],
  ['T.V LOUNGE', `15'-0" X 17'-0"`, 160, 270],
  ['KITCHEN', `9'-0" X 10'-0"`, 270, 270],
  ['DRAWING ROOM', `12'-0" X 15'-0"`, 270, 130],
  ['VERANDAH', `6'-0" WIDE`, 100, 190],
  ['CAR PORCH', `11'-0" X 17'-0"`, 80, 110],
  ['C1', '', 40, 160],
  ['C1', '', 120, 160],
  ['C1', '', 40, 60],
  ['C1', '', 120, 60],
].flatMap(([a, b, x, y]) => [
  { s: a, x, y, w: a.length * 5, h: 8, p: 1 },
  ...(b ? [{ s: b, x, y: y - 11, w: b.length * 4, h: 8, p: 1 }] : []),
]);

export { PDFTEXT, SQUARES, LINES, SHAPES, KIND, FT, SIZE, KIND2, TITLE, LAYOUT, READ, SAMPLE };
