import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import {
  ITEMS,
  TOCITY,
  D,
  L,
  DPA,
  PRICES,
  DAY,
  WEB,
  FQ,
  QTY,
  COST,
  LABG,
  GREY,
  GN,
  GU,
  UTANK,
  BWC,
  PKR,
  N,
  RS,
  F,
  ON,
  Shared,
  TEX,
} from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const g = GREY() || 1,
      u = D.lang === 'ur';
    return {
      ...this.base(),
      more: [
        [
          '#/Labour',
          { lab: 0 },
          '#1f7355',
          L('Labour', 'مزدوری'),
          L('See each trade', 'ہر کاریگر کا خرچہ'),
          LABG(),
        ],
        [
          '#/Tank',
          { item: 8, from: 'Grey' },
          '#2f6d94',
          L('Underground water tank', 'زیرِ زمین پانی کا ٹینک'),
          L(F(D.tg) + ' ' + GN() + ' gallons, RCC', F(D.tg) + ' ' + GU() + ' گیلن، RCC'),
          UTANK(),
        ],
        [
          '#/Site',
          {},
          '#a8321c',
          D.bdy ? L('Boundary wall, open floor', 'چار دیواری، کھلا فرش') : L('Open floor', 'کھلا فرش'),
          L('See the plot', 'پلاٹ دیکھیں'),
          BWC(),
        ],
      ].map(([h, o, tex, n, st, c]) => ({ h, tex, n, s: st, c: N(c), go: () => this.put(o) })),
      rlh: u ? 1.45 : 1.25,
      slh: u ? 1.6 : 1.3,
      city: [L('Peshawar', 'پشاور'), L('Lahore', 'لاہور'), L('Islamabad', 'اسلام آباد')].map((n, i) => ({
        n,
        ...ON(D.city === i),
        pick: () => this.put(TOCITY(i)),
      })),
      title: L('Grey structure', 'گرے سٹرکچر'),
      tot: RS(GREY()),
      prL: L('Price', 'ریٹ'),
      itL: L('Item', 'چیز'),
      coL: L('Cost, PKR', 'خرچہ، روپے'),
      sub: L(
        ['Peshawar', 'Lahore', 'Islamabad'][D.city] + ' prices, ' + DAY(PRICES.updated),
        ['پشاور', 'لاہور', 'اسلام آباد'][D.city] + ' کے ریٹ، ' + DAY(PRICES.updated, 1),
      ),
      rows: ITEMS.filter((i) => i[0] !== 'labour').map((i) => ({
        n: L(i[3], i[4]),
        q:
          i[0] === 'roof'
            ? L(
                'Roof ' + F(QTY(i)) + ', DPC ' + F(DPA()) + ' ft²',
                'چھت ' + F(QTY(i)) + '، ڈی پی سی ' + F(DPA()),
              )
            : FQ(QTY(i), i[5]) + ' ' + L(i[5], i[6]),
        rate: D.rate[i[0]] ?? WEB(i),
        bd: D.rate[i[0]] == null ? '#8a9ba2' : '#2f6d94',
        bg: D.rate[i[0]] == null ? '#ffffff' : '#dcebf4',
        rl: L('Price in rupees for ' + i[3], i[4] + ' کا ریٹ'),
        c: N(COST(i)),
        w: ((COST(i) / g) * 100).toFixed(1) + '%',
        tex: TEX[i[0]],
        set: (e) => this.put({ rate: { ...D.rate, [i[0]]: e.target.value } }),
      })),
      note: L('Where is it used?', 'یہ کہاں لگتا ہے؟'),
      resetL: Object.keys(D.rate).length
        ? L('Undo my prices', 'اپنے ریٹ ہٹائیں')
        : L('✓ Web prices', '✓ ویب ریٹ'),
      reset: () => this.put({ rate: {} }),
    };
  }
}

export default function Grey() {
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
      <strong style={{ padding: '0 24px', fontSize: '24px', fontWeight: '800', lineHeight: '1.3' }}>
        {v.tot}
      </strong>
      <a
        href={'#/Prices'}
        style={{
          margin: '2px 24px 0',
          fontSize: '16px',
          color: '#a8321c',
          fontWeight: '600',
          textUnderlineOffset: '4px',
          lineHeight: v.slh,
        }}
      >
        {v.sub}
      </a>
      <div style={{ padding: '8px 24px 0' }}>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.city.map((o, i0) => (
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
          gridTemplateColumns: 'minmax(0, 1fr) 68px 78px',
          gap: '6px',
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
                gridTemplateColumns: '24px minmax(0, 1fr) 68px 78px',
                gap: '6px',
                alignItems: 'center',
                minHeight: '47px',
                borderBottom: '1.5px solid #d5dee1',
              }}
            >
              <span
                aria-hidden={'true'}
                style={{ width: '24px', height: '34px', borderRadius: '5px', background: r.tex }}
              ></span>
              <span style={{ display: 'flex', flexDirection: 'column', lineHeight: v.rlh }}>
                <strong style={{ fontSize: '16.5px', fontWeight: '700' }}>{r.n}</strong>
                <span style={{ fontSize: '14px', color: '#50626b' }}>{r.q}</span>
              </span>
              <input
                type={'text'}
                min={'0'}
                inputMode={'decimal'}
                value={r.rate}
                onChange={r.set}
                aria-label={r.rl}
                style={{
                  width: '68px',
                  height: '40px',
                  boxSizing: 'border-box',
                  border: `2px solid ${r.bd}`,
                  borderRadius: '10px',
                  padding: '0',
                  fontSize: '17px',
                  fontWeight: '600',
                  textAlign: 'center',
                  background: r.bg,
                }}
              />
              <strong style={{ fontSize: '17px', fontWeight: '800', textAlign: 'end' }}>{r.c}</strong>
            </label>
          </Fragment>
        ))}
        {v.more.map((r, i0) => (
          <Fragment key={i0}>
            <a
              href={r.h}
              onClick={r.go}
              style={{
                display: 'grid',
                gridTemplateColumns: '24px minmax(0, 1fr) 78px',
                gap: '6px',
                alignItems: 'center',
                minHeight: '46px',
                borderBottom: '1.5px solid #d5dee1',
                color: '#1b2a33',
                textDecoration: 'none',
              }}
            >
              <span
                aria-hidden={'true'}
                style={{ width: '24px', height: '34px', borderRadius: '5px', background: r.tex }}
              ></span>
              <span style={{ display: 'flex', flexDirection: 'column', lineHeight: v.rlh }}>
                <strong style={{ fontSize: '16.5px', fontWeight: '700' }}>{r.n}</strong>
                <span
                  style={{
                    fontSize: '14px',
                    color: '#a8321c',
                    fontWeight: '600',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                  }}
                >
                  {r.s}
                </span>
              </span>
              <strong style={{ fontSize: '17px', fontWeight: '800', textAlign: 'end' }}>{r.c}</strong>
            </a>
          </Fragment>
        ))}
      </div>
      <div
        style={{
          padding: '4px 24px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <a
          href={'#/Uses'}
          style={{
            minHeight: '40px',
            display: 'flex',
            alignItems: 'center',
            color: '#a8321c',
            fontSize: '17px',
            fontWeight: '700',
            textUnderlineOffset: '5px',
            lineHeight: v.slh,
          }}
        >
          {v.note}
        </a>
        <button
          type={'button'}
          onClick={v.reset}
          style={{
            minHeight: '44px',
            padding: '0 14px',
            border: '2px solid #1b2a33',
            borderRadius: '22px',
            background: '#ffffff',
            fontSize: '15px',
            fontWeight: '700',
            whiteSpace: 'nowrap',
            flexShrink: '0',
          }}
        >
          {v.resetL}
        </button>
      </div>
      <BottomNav v={v} current="Cost" />
    </div>
  );
}
