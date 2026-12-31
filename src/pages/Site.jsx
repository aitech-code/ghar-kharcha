import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import {
  D,
  L,
  num,
  MARLA,
  AUTH,
  STREET,
  SITE,
  BWALL,
  CONN,
  PKR,
  N,
  ON,
  Shared,
} from '../engine/calculator.js';
import { SITEDRAW } from '../engine/report.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      s = SITE(),
      d = SITEDRAW(390, 330, (e, r) => L(e, r)),
      A = AUTH[D.city] || AUTH[0],
      cur = A[D.au] ? D.au : 0,
      b = BWALL();
    return {
      ...this.base(),
      rlh: u ? 1.5 : 1.2,
      slh: u ? 1.6 : 1.3,
      title: L('Plot, street and boundary', 'پلاٹ، گلی اور چار دیواری'),
      sub: L(
        'Smallest plot: ' +
          Math.ceil(s.pw) +
          ' × ' +
          Math.ceil(s.pl) +
          ' ft, ' +
          MARLA(s.area).toFixed(1) +
          ' marla',
        'کم از کم پلاٹ: ' +
          Math.ceil(s.pw) +
          ' × ' +
          Math.ceil(s.pl) +
          ' فٹ، ' +
          MARLA(s.area).toFixed(1) +
          ' مرلہ',
      ),
      alt: L('Plot plan with the street, boundary wall, gate, house and rear courtyard', 'پلاٹ کا نقشہ'),
      sh: d.sh,
      tx: d.tx,
      auL: L('Bylaws', 'قانون'),
      au: A.map((a, i) => ({ n: a.n, ...ON(cur === i), pick: () => this.put({ au: i, ml: a.ml }) })),
      swL: L('Street, ft', 'گلی، فٹ'),
      sw: [20, 30, 40, 50].map((v) => ({
        n: String(v),
        ...ON(STREET() === v),
        pick: () => this.put({ sw: v }),
      })),
      cyL: L('Courtyard, ft', 'صحن، فٹ'),
      cy: [5, 10, 15].map((v) => ({ n: String(v), ...ON(+D.cy === v), pick: () => this.put({ cy: v }) })),
      bwL: L('Walls I build', 'میری دیواریں'),
      bw: [
        [1, 0, L('All', 'سب')],
        [1, 1, '3'],
        [1, 2, '2'],
        [0, 0, L('None', 'نہیں')],
      ].map(([w, k, n]) => ({
        n,
        ...ON(D.bdy === w && (!w || +D.nb === k)),
        pick: () => this.put({ bdy: w, nb: k }),
      })),
      cnL: L('Pipe joining', 'پائپ کنکشن'),
      cn: [1, 2, 3, 4].map((v) => ({ n: v + '%', ...ON(+D.cn === v), pick: () => this.put({ cn: v }) })),
      note: L(
        (STREET() < s.a.st ? 'New schemes need a ' + s.a.st + ' ft street. ' : '') +
          'Pipe joining: linking to the street sewer, water and gas pipes. ' +
          num(D.cn) +
          '% of the cost is PKR ' +
          N(CONN()) +
          '.',
        'گلی کے سیوریج، پانی اور گیس پائپ سے گھر جوڑنے کا خرچہ: گھر کے خرچے کا ' +
          num(D.cn) +
          '%، یعنی ' +
          N(CONN()) +
          ' روپے۔',
      ),
      next: L('Show the full cost', 'پورا خرچہ دیکھیں'),
    };
  }
}

export default function Site() {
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
      <TopBar v={v} back="Water" />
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
      <svg
        direction={'ltr'}
        viewBox={'0 -1 390 321'}
        width={'100%'}
        role={'img'}
        aria-label={v.alt}
        style={{ display: 'block', marginTop: '2px', flexShrink: '0' }}
      >
        {v.sh.map((q, i0) => (
          <Fragment key={i0}>
            <path d={q.d} fill={q.f} stroke={q.s} strokeWidth={q.w} strokeDasharray={q.da} />
          </Fragment>
        ))}
        {v.tx.map((q, i0) => (
          <Fragment key={i0}>
            <text x={q.x} y={q.y} fontSize={q.z} fontWeight={'700'} textAnchor={q.a} fill={q.c}>
              {q.t}
            </text>
          </Fragment>
        ))}
      </svg>
      <div
        style={{
          padding: '8px 24px 0',
          display: 'grid',
          gridTemplateColumns: '92px minmax(0, 1fr)',
          alignItems: 'center',
          gap: '6px 8px',
        }}
      >
        <strong style={{ fontSize: '16px', fontWeight: '700', lineHeight: v.rlh }}>{v.auL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.au.map((o, i0) => (
            <Fragment key={i0}>
              <button
                type={'button'}
                onClick={o.pick}
                aria-pressed={o.on}
                style={{
                  flex: '1 1 0',
                  minHeight: '40px',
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
        <strong style={{ fontSize: '16px', fontWeight: '700', lineHeight: v.rlh }}>{v.swL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.sw.map((o, i0) => (
            <Fragment key={i0}>
              <button
                type={'button'}
                onClick={o.pick}
                aria-pressed={o.on}
                style={{
                  flex: '1 1 0',
                  minHeight: '40px',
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
        <strong style={{ fontSize: '16px', fontWeight: '700', lineHeight: v.rlh }}>{v.cyL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.cy.map((o, i0) => (
            <Fragment key={i0}>
              <button
                type={'button'}
                onClick={o.pick}
                aria-pressed={o.on}
                style={{
                  flex: '1 1 0',
                  minHeight: '40px',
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
        <strong style={{ fontSize: '16px', fontWeight: '700', lineHeight: v.rlh }}>{v.bwL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.bw.map((o, i0) => (
            <Fragment key={i0}>
              <button
                type={'button'}
                onClick={o.pick}
                aria-pressed={o.on}
                style={{
                  flex: '1 1 0',
                  minHeight: '40px',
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
        <strong style={{ fontSize: '16px', fontWeight: '700', lineHeight: v.rlh }}>{v.cnL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.cn.map((o, i0) => (
            <Fragment key={i0}>
              <button
                type={'button'}
                onClick={o.pick}
                aria-pressed={o.on}
                style={{
                  flex: '1 1 0',
                  minHeight: '40px',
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
      </div>
      <div
        aria-live={'polite'}
        style={{ padding: '8px 24px 0', fontSize: '15px', lineHeight: v.slh, color: '#50626b' }}
      >
        {v.note}
      </div>
      <div style={{ marginTop: 'auto', padding: '6px 24px 14px', display: 'grid' }}>
        <a
          href={'#/Cost'}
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
