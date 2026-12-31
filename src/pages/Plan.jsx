import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import {
  D,
  L,
  T9,
  OPENK,
  PLAN,
  FIT,
  MARLA,
  FOOT,
  NPL,
  RDIM,
  TPOS,
  F,
  ON,
  Shared,
} from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      fv = Math.min(this.state.v ?? 0, D.st),
      rf = fv === D.st,
      p = PLAN(rf ? D.st - 1 : fv),
      lay = !!p.lay,
      k = Math.min(334 / p.W, 322 / p.FD),
      ox = (342 - p.W * k) / 2,
      oy = 6,
      X = (v) => +(ox + v * k).toFixed(1),
      Y = (v) => +(oy + v * k).toFixed(1),
      NM = {
        bed: L('Bedroom', 'سونے کا کمرہ'),
        bath: L('Bath', 'باتھ'),
        kitchen: L('Kitchen', 'کچن'),
        lounge: L('TV lounge', 'لاؤنج'),
        drawing: L('Drawing', 'بیٹھک'),
        stair: L('Stairs', 'سیڑھی'),
        store: L('Store', 'سٹور'),
        spare: L('Spare room', 'اضافی کمرہ'),
        verandah: L('Verandah', 'برآمدہ'),
        porch: L('Porch', 'پورچ'),
        passage: L('Passage', 'راستہ'),
      },
      nmOf = (q) => (lay && !u && q.n ? q.n : NM[q.k]),
      C = {
        passage: '#eef3f4',
        porch: '#d3dade',
        bed: '#fdf0c9',
        bath: '#cfe3ea',
        kitchen: '#dcebdd',
        lounge: '#fbe3da',
        drawing: '#fdf0c9',
        stair: '#eef3f4',
        store: '#eef3f4',
        spare: '#eef3f4',
        verandah: '#e4e9eb',
      },
      ln = (a, b, c, d) => 'M' + X(a) + ' ' + Y(b) + 'L' + X(c) + ' ' + Y(d),
      v = p.R.find((q) => q.k === 'verandah'),
      st = p.R.find((q) => q.k === 'stair'),
      f1 = (n) => +(n - T9).toFixed(n % 1 ? 0 : 0);
    const mm =
        'M' +
        X(p.mx) +
        ' ' +
        Y(p.r1) +
        'h' +
        (p.sx * k).toFixed(1) +
        'v' +
        (p.r2 * k).toFixed(1) +
        'h-' +
        (p.sx * k).toFixed(1) +
        'z',
      xe = p.vx + p.vw,
      vy = p.y3 + p.vd,
      edge = lay
        ? p.roofE.map((e) => (e.o === 'h' ? ln(e.a, e.f, e.b, e.f) : ln(e.f, e.a, e.f, e.b))).join('')
        : 'M' +
          [
            [0, 0],
            [p.W, 0],
            [p.W, D.dr ? p.Dp : vy],
            [xe, D.dr ? p.Dp : vy],
            [xe, vy],
            [p.vx, vy],
            [p.vx, p.b3 ? p.Dp : vy],
            [0, p.b3 ? p.Dp : vy],
          ]
            .map(([a, b]) => X(a) + ' ' + Y(b))
            .join('L') +
          'z',
      tr = 1.95 * k,
      rd = RDIM();
    return {
      ...this.base(),
      vuD: p.hv && fv && !rf ? 'grid' : 'none',
      vuL: L('Verandah upstairs', 'اوپر برآمدہ'),
      vu: [L('With columns', 'کالم کے ساتھ'), L('Open terrace', 'کھلا ٹیرس')].map((n, i) => ({
        n,
        ...ON((D.vu ? 0 : 1) === i),
        pick: () => this.put({ vu: i ? 0 : 1 }),
      })),
      marla: L(
        F(FOOT()) + ' sq ft = ' + MARLA(FOOT()).toFixed(1) + ' marla',
        F(FOOT()) + ' مربع فٹ = ' + MARLA(FOOT()).toFixed(1) + ' مرلہ',
      ),
      mlL: L('Marla size', 'مرلہ سائز'),
      v3: L('In 3D', '3D'),
      fl: [L('Ground', 'گراؤنڈ'), L('First', 'فرسٹ'), L('Roof', 'چھت')]
        .filter((n, i) => D.st > 1 || i !== 1)
        .map((n, i) => ({ n, ...ON(fv === i), pick: () => this.setState({ v: i }) })),
      tb:
        rf && D.rt
          ? 'M' +
            X(p.sx / 2 - rd[0] / 2 - 0.5) +
            ' ' +
            Y(p.r1 + p.r2 - rd[1] - 2) +
            'h' +
            ((rd[0] + 1) * k).toFixed(1) +
            'v' +
            ((rd[1] + 1) * k).toFixed(1) +
            'h-' +
            ((rd[0] + 1) * k).toFixed(1) +
            'z'
          : 'M0 0',
      tk: !rf
        ? []
        : D.rt
          ? [
              {
                x: X(p.sx / 2),
                y: Y(p.r1 + p.r2 - rd[1] / 2 - 1.5),
                r: 0.1,
                t: Y(p.r1 + p.r2 - rd[1] / 2 - 1.5) + 5,
                n: 'RCC',
              },
            ]
          : TPOS().map(([x, d], i) => ({
              x: X(p.mx + x),
              y: Y(p.r1 + p.r2 - d),
              r: tr.toFixed(1),
              t: Y(p.r1 + p.r2 - d) + Math.min(13, tr) * 0.36,
              n: '500',
            })),
      tf: Math.min(13, tr).toFixed(1),
      rlh: u ? 1.55 : 1.3,
      slh: u ? 1.65 : 1.3,
      title: L('This is what we’re pricing', 'ہم اس گھر کا حساب لگا رہے ہیں'),
      sub:
        lay && !rf
          ? L('Copied from your PDF. Sizes in feet.', 'آپ کی PDF سے نقل، سائز فٹ میں')
          : rf
            ? L('The stairs open into the mumty. Sizes in feet.', 'سیڑھی ممٹی میں کھلتی ہے، سائز فٹ میں')
            : fv
              ? L('Same as the ground floor. Sizes in feet.', 'گراؤنڈ فلور جیسے کمرے، سائز فٹ میں')
              : L('A typical plan from your rooms. Sizes in feet.', 'آپ کے کمروں سے بنا نقشہ، سائز فٹ میں'),
      alt: L('Floor plan with room names and sizes', 'گھر کا نقشہ'),
      vb: '0 0 342 ' + Math.round(p.FD * k + 14),
      vh: Math.round(p.FD * k + 14),
      rm: (lay && rf
        ? [
            ...p.top.map(([x, y, w, d]) => ({ x, y, w, d, k: '' })),
            ...(p.sx ? [{ x: p.mx, y: p.r1, w: p.sx, d: p.r2, k: 'stair' }] : []),
          ]
        : p.R
      ).map((q) => ({
        x: X(q.x),
        y: Y(q.y),
        w: +(q.w * k).toFixed(1),
        d: +(q.d * k).toFixed(1),
        f: rf ? (q.k === 'stair' ? '#fdf0c9' : '#e4e9eb') : C[q.k],
      })),
      lb: (lay && rf
        ? [
            ...(p.sx ? [{ x: p.mx, y: p.r1, w: p.sx, d: p.r2, k: 'stair' }] : []),
            ...p.R.filter((q) => q.k === 'lounge').slice(0, 1),
          ]
        : p.R
      ).flatMap((q) => {
        const roof = q.k === 'porch' && fv > 0,
          tk = rf && q.k === 'stair',
          nm = roof
            ? L('Porch roof', 'پورچ کی چھت')
            : fv && !rf && p.uv && q.k === 'verandah'
              ? L('Open terrace', 'کھلا ٹیرس')
              : !rf
                ? nmOf(q)
                : tk
                  ? L('Mumty', 'ممٹی')
                  : q.k === 'lounge'
                    ? L('Open roof', 'کھلی چھت')
                    : '';
        if (!nm) return [];
        const e = (0.75 * k) / 2,
          dm =
            roof || rf
              ? ''
              : q.s
                ? q.s[0] + ' × ' + q.s[1]
                : lay || q.k === 'porch'
                  ? Math.round(q.w) + ' × ' + Math.round(q.d)
                  : f1(q.w) + ' × ' + f1(q.d),
          st = q.k === 'stair' && !rf ? Math.min(q.d * 0.5, 7.2) * k : 0,
          cb = q.k === 'verandah' && !roof ? 5 : 0;
        return FIT(
          nm,
          dm,
          X(q.x) + e,
          Y(q.y) + e + st,
          q.w * k - 2 * e,
          tk ? Math.max(14, (q.d - (NPL() > 1 ? 9 : 6.8)) * k) : q.d * k - 2 * e - st - cb,
        );
      }),
      steps:
        rf || !st
          ? 'M0 0'
          : Array.from({ length: 7 }, (_, i) =>
              ln(st.x, st.y + 1.5 + i * 0.85, st.x + st.w, st.y + 1.5 + i * 0.85),
            ).join(''),
      thin: (!rf && p.P.map((a) => ln(...a)).join('')) || 'M0 0',
      thick: rf
        ? edge + mm
        : p.V.map(([x, y, d]) => ln(x, y, x, y + d)).join('') +
          p.HZ.map(([a, y, b]) => ln(a, y, b, y)).join(''),
      gaps: rf
        ? p.sx
          ? ln(p.mx + p.sx, p.r1 + p.r2 - 4, p.mx + p.sx, p.r1 + p.r2 - 1)
          : 'M0 0'
        : p.G.map(([t, x, y]) => (t === 'h' ? ln(x, y, x + 2.8, y) : ln(x, y, x, y + 2.6))).join(''),
      beam: rf
        ? 'M0 0'
        : lay
          ? p.oe.map((e) => (e.o === 'h' ? ln(e.a, e.f, e.b, e.f) : ln(e.f, e.a, e.f, e.b))).join('') ||
            'M0 0'
          : (!v || (fv && p.uv)
              ? 'M0 0'
              : (p.open ? ln(v.x, v.y, v.x, v.y + v.d) : '') +
                (D.dr ? '' : ln(v.x + v.w, v.y, v.x + v.w, v.y + v.d)) +
                ln(v.x, v.y + v.d, v.x + v.w, v.y + v.d)) +
            (p.pw && !fv
              ? ln(p.vx, p.py, p.vx, p.py + p.pl) +
                ln(p.vx + p.pw, p.py, p.vx + p.pw, p.py + p.pl) +
                ln(p.vx, p.py + p.pl, p.vx + p.pw, p.py + p.pl)
              : ''),
      s9: (0.75 * k).toFixed(1),
      s4: (0.375 * k).toFixed(1),
      sg: (0.75 * k + 1).toFixed(1),
      cl: (rf || (fv && p.uv) ? [] : lay ? p.pcs : fv ? p.cols : [...p.cols, ...p.pcs]).map(([x, y]) => ({
        x: X(x) - 6,
        y: Y(y) - 6,
      })),
      key: (rf
        ? [
            ['10px', '#a8321c', L('9" parapet, mumty', '9" پردہ، ممٹی')],
            ['12px', '#2f6d94', L('Water tank', 'پانی کا ٹینک')],
          ]
        : [
            ['10px', '#a8321c', L('9" wall, holds roof', '9" دیوار، بوجھ والی')],
            ['5px', '#d98a2b', L('4.5" partition', '4.5" پردہ دیوار')],
            ...((lay ? p.pcs.length : fv ? p.nv > 1 : p.pw || p.hv)
              ? [
                  ['12px', '#1b2a33', L('Column', 'کالم'), '12px', '14px'],
                  [
                    '3px',
                    'repeating-linear-gradient(90deg, #1b2a33 0 7px, transparent 7px 11px)',
                    L('Beam', 'بیم'),
                  ],
                ]
              : []),
          ]
      ).map(([h, c, n, w = '26px', m = '0px']) => ({ h, c, n, w, m })),
      warn: rf
        ? L('An engineer must check the slab under the tank.', 'ٹینک کے نیچے کی چھت انجینئر سے چیک کروائیں۔')
        : p.span > 16.05
          ? L(
              'A room is wider than 16 ft. Ask an engineer about a beam.',
              'ایک کمرہ 16 فٹ سے چوڑا ہے، بیم کے لیے انجینئر سے پوچھیں۔',
            )
          : lay &&
              fv &&
              PLAN(0).R.some(
                (q) =>
                  OPENK.includes(q.k) &&
                  p.R.some(
                    (z) =>
                      !OPENK.includes(z.k) &&
                      Math.min(z.x + z.w, q.x + q.w) - Math.max(z.x, q.x) > 1 &&
                      Math.min(z.y + z.d, q.y + q.d) - Math.max(z.y, q.y) > 1,
                  ),
              )
            ? L(
                'Walls here stand on the porch beams. An engineer must design those beams and columns.',
                'یہ دیواریں پورچ کی بیم پر ہیں۔ بیم اور کالم انجینئر سے ڈیزائن کروائیں۔',
              )
            : lay
              ? L(
                  'Check it against your plan. Doors are placed by the app.',
                  'اپنے نقشے سے ملائیں۔ دروازے ایپ نے رکھے ہیں۔',
                )
              : L('Rooms may stretch so the walls line up.', 'کمرے کچھ بڑے ہو سکتے ہیں۔'),
      wc: p.span > 16.05 ? '#a8321c' : '#50626b',
      next: L('See the foundation', 'بنیاد دیکھیں'),
    };
  }
}

export default function Plan() {
  const v = usePage(PageLogic);
  return (
    <div
      dir={v.dir}
      lang={v.lang}
      className="screen"
      style={{
        boxSizing: 'border-box',
        background: '#ffffff',
        color: '#1b2a33',
        lineHeight: v.lh,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <TopBar v={v} back="Rooms" />
      <h1
        style={{
          margin: '0',
          padding: '0 24px',
          fontSize: v.h1,
          fontWeight: '800',
          letterSpacing: '-0.02em',
          textWrap: 'balance',
        }}
      >
        {v.title}
      </h1>
      <p style={{ margin: '0', padding: '2px 24px 0', fontSize: '16px', color: '#50626b' }}>{v.sub}</p>
      <div style={{ padding: '8px 24px 0', display: 'grid', gridTemplateColumns: '1fr 104px', gap: '7px' }}>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.fl.map((o, i0) => (
            <Fragment key={i0}>
              <button
                type={'button'}
                onClick={o.pick}
                aria-pressed={o.on}
                style={{
                  flex: '1 1 0',
                  minHeight: '44px',
                  borderRadius: '10px',
                  border: `2px solid ${o.bd}`,
                  background: o.bg,
                  color: o.fg,
                  fontSize: '17px',
                  fontWeight: '600',
                  padding: '0 2px',
                  lineHeight: v.nlh,
                  whiteSpace: 'nowrap',
                }}
              >
                {o.n}
              </button>
            </Fragment>
          ))}
        </div>
        <a
          href={'#/View'}
          style={{
            minHeight: '44px',
            borderRadius: '10px',
            background: '#f7c948',
            color: '#1b2a33',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '17px',
            fontWeight: '700',
            textDecoration: 'none',
            lineHeight: v.nlh,
          }}
        >
          <svg
            viewBox={'0 0 24 24'}
            width={'22'}
            height={'22'}
            aria-hidden={'true'}
            fill={'none'}
            stroke={'currentColor'}
            strokeWidth={'2.2'}
            strokeLinejoin={'round'}
          >
            <path d={'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9'} />
          </svg>
          {v.v3}
        </a>
      </div>
      <div style={{ padding: '8px 24px 0' }}>
        <svg
          direction={'ltr'}
          viewBox={v.vb}
          width={'100%'}
          role={'img'}
          aria-label={v.alt}
          style={{ display: 'block' }}
        >
          {v.rm.map((q, i0) => (
            <Fragment key={i0}>
              <rect x={q.x} y={q.y} width={q.w} height={q.d} fill={q.f} />
            </Fragment>
          ))}
          <path d={v.steps} stroke={'#8a9ba2'} strokeWidth={'1.5'} fill={'none'} />
          <path d={v.thin} stroke={'#d98a2b'} strokeWidth={v.s4} fill={'none'} />
          <path d={v.thick} stroke={'#a8321c'} strokeWidth={v.s9} strokeLinecap={'square'} fill={'none'} />
          <path d={v.gaps} stroke={'#ffffff'} strokeWidth={v.sg} fill={'none'} />
          <path d={v.beam} stroke={'#1b2a33'} strokeWidth={'2.5'} strokeDasharray={'7 5'} fill={'none'} />
          {v.cl.map((q, i0) => (
            <Fragment key={i0}>
              <rect x={q.x} y={q.y} width={'12'} height={'12'} fill={'#1b2a33'} />
            </Fragment>
          ))}
          <g textAnchor={'middle'} fill={'#1b2a33'}>
            {v.lb.map((q, i0) => (
              <Fragment key={i0}>
                <text x={q.x} y={q.y} fontSize={q.fs} fontWeight={q.b}>
                  {q.t}
                </text>
              </Fragment>
            ))}
          </g>
          <path d={v.tb} fill={'#2f6d94'} stroke={'#6d7a80'} strokeWidth={'4'} />
          {v.tk.map((q, i0) => (
            <Fragment key={i0}>
              <g textAnchor={'middle'} fill={'#ffffff'}>
                <circle cx={q.x} cy={q.y} r={q.r} fill={'#2f6d94'} />
                <text x={q.x} y={q.t} fontSize={v.tf} fontWeight={'700'}>
                  {q.n}
                </text>
              </g>
            </Fragment>
          ))}
        </svg>
      </div>
      <div
        style={{
          padding: '8px 24px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '3px',
          fontSize: '15.5px',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: '3px 8px' }}>
          {v.key.map((k, i0) => (
            <Fragment key={i0}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  aria-hidden={'true'}
                  style={{ width: k.w, marginInlineEnd: k.m, height: k.h, background: k.c, flexShrink: '0' }}
                ></span>
                <span style={{ lineHeight: v.rlh }}>{k.n}</span>
              </span>
            </Fragment>
          ))}
        </div>
        <div
          style={{
            display: v.vuD,
            gridTemplateColumns: '104px minmax(0, 1fr)',
            alignItems: 'center',
            gap: '8px',
            paddingTop: '4px',
          }}
        >
          <strong style={{ fontSize: '16px', fontWeight: '700', lineHeight: v.rlh }}>{v.vuL}</strong>
          <div style={{ display: 'flex', gap: '7px' }}>
            {v.vu.map((o, i0) => (
              <Fragment key={i0}>
                <button
                  type={'button'}
                  onClick={o.pick}
                  aria-pressed={o.on}
                  style={{
                    flex: '1 1 0',
                    minHeight: '42px',
                    borderRadius: '10px',
                    border: `2px solid ${o.bd}`,
                    background: o.bg,
                    color: o.fg,
                    fontSize: '15px',
                    fontWeight: '600',
                    padding: '0 2px',
                    lineHeight: v.nlh,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {o.n}
                </button>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
      <a
        href={'#/Marla'}
        style={{
          margin: '8px 24px 0',
          minHeight: '50px',
          borderRadius: '12px',
          background: '#e6ecee',
          padding: '4px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          textDecoration: 'none',
          color: '#1b2a33',
        }}
      >
        <strong style={{ fontSize: '16.5px', fontWeight: '700', lineHeight: v.rlh }}>{v.marla}</strong>
        <span
          style={{
            fontSize: '15.5px',
            fontWeight: '700',
            color: '#a8321c',
            textDecoration: 'underline',
            textUnderlineOffset: '4px',
            whiteSpace: 'nowrap',
          }}
        >
          {v.mlL}
        </span>
      </a>
      <div
        style={{
          marginTop: 'auto',
          padding: '6px 24px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <span
          aria-live={'polite'}
          style={{ fontSize: '15px', lineHeight: v.slh, fontWeight: '600', color: v.wc }}
        >
          {v.warn}
        </span>
        <a
          href={'#/Base'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '56px',
            borderRadius: '12px',
            background: '#a8321c',
            color: '#ffffff',
            fontSize: '19px',
            fontWeight: '700',
            textDecoration: 'none',
          }}
        >
          {v.next}
        </a>
      </div>
    </div>
  );
}
