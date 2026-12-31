import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import {
  D,
  L,
  TAKE,
  FQ,
  TRADES,
  LSRC,
  LUNIT,
  TCOST,
  LSFT,
  N,
  RS,
  F,
  ON,
  Shared,
} from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      k = D.lab ? 1 : 0,
      T = TRADES().filter((t) => (t.g === 'grey') === !k),
      city = L(['Peshawar', 'Lahore', 'Islamabad'][D.city], ['پشاور', 'لاہور', 'اسلام آباد'][D.city]);
    return {
      ...this.base(),
      back: k ? 'Finish' : 'Grey',
      rlh: u ? 1.6 : 1.25,
      slh: u ? 1.6 : 1.3,
      title: L('Labour by trade', 'ہر کاریگر کی مزدوری'),
      ulh: u ? 1.35 : 1.25,
      tot: RS(T.reduce((a, t) => a + TCOST(t), 0)),
      sub: L(
        'PKR ' + F(LSFT(!k)) + ' per sq ft, at ' + city + ' rates',
        F(LSFT(!k)) + ' روپے فی مربع فٹ، ' + city + ' کے ریٹ',
      ),
      tabs: [L('Grey structure', 'گرے سٹرکچر'), L('Finishing', 'فنشنگ')].map((n, i) => ({
        n,
        ...ON(k === i),
        pick: () => this.put({ lab: i }),
      })),
      itL: L('Trade', 'کاریگر'),
      prL: L('Rate', 'ریٹ'),
      coL: L('Cost', 'خرچہ'),
      rows: T.map((t) => {
        const own = D.rate[t.k] != null;
        return {
          n: L(t.en, t.ur),
          un: LUNIT(t),
          a: Math.round((TCOST(t) * 1e6) / (TAKE().labour || 1)) + L(' a sq ft', ' فی مربع فٹ'),
          q: FQ(t.q, t.un) + ' ' + L(t.un, t.uu) + L(', ', '، ') + LSRC(t.k),
          rate: own ? D.rate[t.k] : F(t.web),
          bd: own ? '#2f6d94' : '#8a9ba2',
          bg: own ? '#dcebf4' : '#ffffff',
          rl: L('Rate in rupees for ' + t.en, t.ur + ' کا ریٹ'),
          c: N(TCOST(t)),
          set: (e) => this.put({ rate: { ...D.rate, [t.k]: e.target.value } }),
        };
      }),
      note: k
        ? L(
            'Already inside the finishing cost. “A sq ft” is each trade’s cost over ' +
              F(TAKE().labour) +
              ' sq ft covered.',
            'یہ رقم فنشنگ کے خرچے میں پہلے سے شامل ہے۔ دیواروں پر رنگ یا ڈسٹمپر، دروازوں پر پالش۔',
          )
        : L(
            'Quantity × rate = cost. “A sq ft” is that cost over ' +
              F(TAKE().labour) +
              ' sq ft covered, with mumty and porch. Rates include the helper. Excavation has its own line.',
            'ہر ریٹ میں مزدور ہیلپر شامل ہے۔ کھدائی کی مزدوری گرے سٹرکچر میں الگ لکھی ہے۔',
          ),
      resetL: TRADES().some((t) => D.rate[t.k] != null)
        ? L('Undo my rates, use web rates', 'اپنے ریٹ ہٹائیں، ویب ریٹ لگائیں')
        : L('✓ Web rates are in use', '✓ ویب ریٹ لگے ہوئے ہیں'),
      rsB: TRADES().some((t) => D.rate[t.k] != null) ? '#1b2a33' : '#b3c1c6',
      rsF: TRADES().some((t) => D.rate[t.k] != null) ? '#1b2a33' : '#1f7355',
      reset: () => {
        const r = { ...D.rate };
        TRADES().forEach((t) => {
          delete r[t.k];
        });
        this.put({ rate: r });
      },
    };
  }
}

export default function Labour() {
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
      <TopBar v={v} back={v.back} />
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
      <strong style={{ padding: '0 24px', fontSize: '24px', fontWeight: '800', lineHeight: '1.3' }}>
        {v.tot}
      </strong>
      <p style={{ margin: '0', padding: '2px 24px 0', fontSize: '16px', color: '#50626b' }}>{v.sub}</p>
      <div style={{ padding: '8px 24px 0' }}>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.tabs.map((o, i0) => (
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
      </div>
      <div
        style={{
          padding: '8px 24px 0',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 74px 72px',
          gap: '5px',
          fontSize: '15px',
          fontWeight: '600',
          lineHeight: v.slh,
          color: '#50626b',
        }}
      >
        <span>{v.itL}</span>
        <span style={{ textAlign: 'center' }}>{v.prL}</span>
        <span style={{ textAlign: 'end' }}>{v.coL}</span>
      </div>
      <div style={{ padding: '0 24px' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <label
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) 74px 72px',
                gap: '5px',
                alignItems: 'center',
                minHeight: '52px',
                borderBottom: '1.5px solid #d5dee1',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', lineHeight: v.rlh }}>
                <strong style={{ fontSize: '16.5px', fontWeight: '700', whiteSpace: 'nowrap' }}>{r.n}</strong>
                <span style={{ fontSize: '13.5px', color: '#50626b', whiteSpace: 'nowrap' }}>{r.q}</span>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <input
                  type={'text'}
                  inputMode={'decimal'}
                  value={r.rate}
                  onChange={r.set}
                  aria-label={r.rl}
                  style={{
                    width: '74px',
                    height: '34px',
                    boxSizing: 'border-box',
                    border: `2px solid ${r.bd}`,
                    borderRadius: '9px',
                    padding: '0',
                    fontSize: '16.5px',
                    fontWeight: '600',
                    textAlign: 'center',
                    background: r.bg,
                  }}
                />
                <span style={{ fontSize: '13px', lineHeight: v.ulh, color: '#50626b', whiteSpace: 'nowrap' }}>
                  {r.un}
                </span>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', textAlign: 'end' }}>
                <strong style={{ fontSize: '16.5px', fontWeight: '800', lineHeight: '34px' }}>{r.c}</strong>
                <span style={{ fontSize: '13px', lineHeight: v.ulh, color: '#50626b', whiteSpace: 'nowrap' }}>
                  {r.a}
                </span>
              </span>
            </label>
          </Fragment>
        ))}
      </div>
      <span style={{ padding: '8px 24px 0', fontSize: '15px', lineHeight: v.slh, color: '#50626b' }}>
        {v.note}
      </span>
      <div style={{ padding: '8px 24px 8px', display: 'grid' }}>
        <button
          type={'button'}
          onClick={v.reset}
          style={{
            minHeight: '44px',
            border: `2px solid ${v.rsB}`,
            color: v.rsF,
            borderRadius: '12px',
            background: '#ffffff',
            fontSize: '16px',
            fontWeight: '700',
            lineHeight: v.nlh,
          }}
        >
          {v.resetL}
        </button>
      </div>
      <BottomNav v={v} current="Cost" />
    </div>
  );
}
