import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import { D, L, AREA, TOTAL, PKR, N, RS, F, Shared, CUTS, NOW } from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const b = +D.budget,
      n = NOW(D.cut),
      gap = n - b,
      u = D.lang === 'ur',
      mx = Math.max(b, n, 1),
      per = TOTAL() / (AREA() || 1);
    return {
      ...this.base(),
      rlh: u ? 1.75 : 1.25,
      slh: u ? 1.8 : 1.35,
      bg: gap > 0.005 ? '#ffd9cf' : '#cdeadd',
      title:
        gap > 0.005
          ? L('You’re short by ' + RS(gap), '⁧' + RS(gap) + '⁩ کم پڑ رہے ہیں')
          : L('It fits your budget', 'یہ آپ کے بجٹ میں ہے'),
      haveL: L('Money I have', 'میرے پاس رقم'),
      have: RS(b),
      budget: b,
      set: (e) => this.put({ budget: +e.target.value }),
      wb: ((b / mx) * 100).toFixed(1) + '%',
      wn: ((n / mx) * 100).toFixed(1) + '%',
      coL: L('Saves, PKR', 'بچت، روپے'),
      needL: L('Needed now', 'ابھی درکار رقم'),
      need: RS(n),
      waysL: L('Ways to spend less now', 'ابھی خرچہ کم کرنے کے طریقے'),
      cuts: CUTS().map(([k, nm, how]) => {
        const on = !!D.cut[k],
          s = Math.abs(n - NOW({ ...D.cut, [k]: on ? 0 : 1 }));
        return {
          n: nm,
          how,
          on,
          s: '−' + N(s),
          bd: on ? '#1f7355' : '#6d7f87',
          bx: on ? '#1f7355' : '#ffffff',
          tap: () => this.put({ cut: { ...D.cut, [k]: on ? 0 : 1 } }),
        };
      }),
      size: L(
        'This fully builds about ' + F(b / (per || 1)) + ' sq ft.',
        'اس رقم میں تقریباً ' + F(b / (per || 1)) + ' مربع فٹ بنے گا۔',
      ),
    };
  }
}

export default function Fit() {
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
      <div style={{ background: v.bg, transition: 'background .4s', paddingBottom: '16px' }}>
        <TopBar v={v} back="Cost" />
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
        <label style={{ display: 'flex', flexDirection: 'column', padding: '8px 24px 0' }}>
          <span
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              fontSize: '17px',
            }}
          >
            <span>{v.haveL}</span>
            <strong style={{ fontSize: '24px', fontWeight: '800', lineHeight: '1.4' }}>{v.have}</strong>
          </span>
          <input
            type={'range'}
            min={'2'}
            max={'40'}
            step={'0.5'}
            value={v.budget}
            onChange={v.set}
            style={{ width: '100%', height: '40px', margin: '0' }}
          />
        </label>
        <div
          aria-hidden={'true'}
          style={{ margin: '4px 24px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}
        >
          <span
            style={{
              height: '30px',
              width: v.wb,
              background: '#1b2a33',
              borderRadius: '4px',
              transition: 'width .4s',
            }}
          ></span>
          <span
            style={{
              height: '30px',
              width: v.wn,
              background:
                'repeating-linear-gradient(0deg, #e2b3a4 0 1.5px, transparent 1.5px 10px), repeating-linear-gradient(90deg, #e2b3a4 0 1.5px, #b4472e 1.5px 20px)',
              borderRadius: '4px',
              transition: 'width .4s',
            }}
          ></span>
        </div>
        <div
          style={{
            padding: '6px 24px 0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            fontSize: '17px',
          }}
        >
          <span>{v.needL}</span>
          <strong style={{ fontSize: '24px', fontWeight: '800', lineHeight: '1.4', whiteSpace: 'nowrap' }}>
            {v.need}
          </strong>
        </div>
      </div>
      <div
        style={{
          padding: '14px 24px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <strong style={{ fontSize: '20px', fontWeight: '700' }}>{v.waysL}</strong>
        <span style={{ fontSize: '15px', fontWeight: '600', color: '#50626b' }}>{v.coL}</span>
      </div>
      <div style={{ padding: '2px 24px 0' }}>
        {v.cuts.map((c, i0) => (
          <Fragment key={i0}>
            <button
              type={'button'}
              role={'checkbox'}
              aria-checked={c.on}
              onClick={c.tap}
              style={{
                width: '100%',
                border: '0',
                borderBottom: '1.5px solid #d5dee1',
                background: 'transparent',
                padding: '8px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                textAlign: 'start',
              }}
            >
              <span
                style={{
                  width: '30px',
                  height: '30px',
                  boxSizing: 'border-box',
                  borderRadius: '8px',
                  border: `2.5px solid ${c.bd}`,
                  background: c.bx,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: '0',
                }}
              >
                <svg
                  viewBox={'0 0 24 24'}
                  width={'20'}
                  height={'20'}
                  aria-hidden={'true'}
                  fill={'none'}
                  stroke={'#ffffff'}
                  strokeWidth={'3.6'}
                  strokeLinecap={'round'}
                  strokeLinejoin={'round'}
                >
                  <path d={'M5 13l5 5 9-11'} />
                </svg>
              </span>
              <span style={{ flex: '1', display: 'flex', flexDirection: 'column', lineHeight: v.rlh }}>
                <strong style={{ fontSize: '18px', fontWeight: '700' }}>{c.n}</strong>
                <span style={{ fontSize: '15px', color: '#50626b' }}>{c.how}</span>
              </span>
              <strong dir={'ltr'} style={{ fontSize: '17px', fontWeight: '800', color: '#1f7355' }}>
                {c.s}
              </strong>
            </button>
          </Fragment>
        ))}
      </div>
      <div
        style={{
          margin: '12px 24px 10px',
          background: '#e6ecee',
          borderRadius: '12px',
          padding: '10px 16px',
          fontSize: '17px',
          lineHeight: v.slh,
        }}
      >
        {v.size}
      </div>
      <BottomNav v={v} current="Fit" />
    </div>
  );
}
