import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import { D, L, PKR, N, RS, Shared, STAGES } from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const S = STAGES(),
      t = S.reduce((a, s) => a + s[2], 0),
      p = S.reduce((a, s) => a + (D.paid[s[0]] ? s[2] : 0), 0),
      mx = Math.max(...S.map((s) => s[2]), 0.01),
      u = D.lang === 'ur';
    return {
      ...this.base(),
      rlh: u ? 1.6 : 1.2,
      rh: S.length > 9 ? '49px' : S.length > 8 ? '54px' : '60px',
      title: L('Pay when the work is done', 'کام مکمل ہو تو رقم دیں'),
      sub: L('Tick after you’ve checked.', 'کام دیکھ کر نشان لگائیں۔'),
      coL: L('Cost, PKR', 'خرچہ، روپے'),
      st: S.map(([k, n, v], i) => {
        const on = !!D.paid[k];
        return {
          n,
          v: N(v),
          on,
          w: Math.max(3, (v / mx) * 100).toFixed(0) + '%',
          c:
            k === 's5'
              ? '#a9b7bd'
              : k === 's6'
                ? '#2f6d94'
                : k === 's0' || k === 's1' || k[0] === 'f'
                  ? '#b4472e'
                  : '#f7c948',
          bd: on ? '#1f7355' : '#6d7f87',
          bg: on ? '#1f7355' : '#ffffff',
          fg: on ? '#50626b' : '#1b2a33',
          tap: () => this.put({ paid: { ...D.paid, [k]: on ? 0 : 1 } }),
        };
      }),
      paidL: L('Paid so far', 'اب تک دیے'),
      leftL: L('Still to pay', 'ابھی باقی'),
      paid: RS(p),
      left: RS(t - p),
    };
  }
}

export default function Pay() {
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
      <TopBar v={v} back="Fit" />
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
      <p
        style={{
          margin: '0',
          padding: '2px 24px 0',
          fontSize: '16px',
          color: '#50626b',
          display: 'flex',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <span>{v.sub}</span>
        <span style={{ fontSize: '15px', fontWeight: '600', whiteSpace: 'nowrap' }}>{v.coL}</span>
      </p>
      <div style={{ padding: '10px 24px 0' }}>
        {v.st.map((s, i0) => (
          <Fragment key={i0}>
            <button
              type={'button'}
              role={'checkbox'}
              aria-checked={s.on}
              onClick={s.tap}
              style={{
                width: '100%',
                border: '0',
                borderBottom: '1.5px solid #d5dee1',
                background: 'transparent',
                padding: '0',
                minHeight: v.rh,
                display: 'grid',
                gridTemplateColumns: '30px 1fr auto',
                gap: '14px',
                alignItems: 'center',
                textAlign: 'start',
              }}
            >
              <span
                style={{
                  width: '30px',
                  height: '30px',
                  boxSizing: 'border-box',
                  borderRadius: '50%',
                  border: `2.5px solid ${s.bd}`,
                  background: s.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  viewBox={'0 0 24 24'}
                  width={'18'}
                  height={'18'}
                  aria-hidden={'true'}
                  fill={'none'}
                  stroke={'#ffffff'}
                  strokeWidth={'3.8'}
                  strokeLinecap={'round'}
                  strokeLinejoin={'round'}
                >
                  <path d={'M5 13l5 5 9-11'} />
                </svg>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <span style={{ fontSize: '17.5px', fontWeight: '600', lineHeight: v.rlh, color: s.fg }}>
                  {s.n}
                </span>
                <span
                  aria-hidden={'true'}
                  style={{ height: '10px', width: s.w, background: s.c, borderRadius: '3px' }}
                ></span>
              </span>
              <strong style={{ fontSize: '17px', fontWeight: '800', color: s.fg }}>{s.v}</strong>
            </button>
          </Fragment>
        ))}
      </div>
      <div
        aria-live={'polite'}
        style={{
          margin: 'auto 24px 12px',
          background: '#1b2a33',
          color: '#ffffff',
          borderRadius: '14px',
          padding: '12px 18px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
        }}
      >
        <span style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '16px' }}>{v.paidL}</span>
          <strong style={{ whiteSpace: 'nowrap', fontSize: '19px', fontWeight: '800', lineHeight: '1.5' }}>
            {v.paid}
          </strong>
        </span>
        <span style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '16px' }}>{v.leftL}</span>
          <strong
            style={{
              whiteSpace: 'nowrap',
              fontSize: '19px',
              fontWeight: '800',
              lineHeight: '1.5',
              color: '#f7c948',
            }}
          >
            {v.left}
          </strong>
        </span>
      </div>
      <BottomNav v={v} current="Pay" />
    </div>
  );
}
