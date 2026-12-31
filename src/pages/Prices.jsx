import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import { ITEMS, TOCITY, D, L, PRICES, DAY, WEB, RATE, F, ON, Shared } from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      dt = (k) => DAY(PRICES.dates[k], u, 1),
      PB = (k) => L('PBS, ', 'PBS، ') + dt(k),
      S = {
        cement: PB('cement'),
        sand: PB('sand'),
        bajri: PB('bajri'),
        bricks: PB('bricks'),
        steel: L('dealers, ', 'ڈیلر، ') + dt('steel'),
        labour: L('sum of all trades', 'تمام کاریگر'),
        dig: L('our estimate', 'ہمارا اندازہ'),
        roof: L('our estimate', 'ہمارا اندازہ'),
      },
      U = {
        cement: L('Per bag', 'فی بوری'),
        steel: L('Per ton', 'فی ٹن'),
        bricks: L('Per brick', 'فی اینٹ'),
        labour: L('Per sq ft', 'فی مربع فٹ'),
        roof: L('Per sq ft', 'فی مربع فٹ'),
      },
      fm = (v) => (v % 1 ? v.toFixed(2) : F(v));
    return {
      ...this.base(),
      rlh: u ? 1.6 : 1.25,
      title: L('Price sources', 'ریٹ کہاں سے آئے'),
      sub: L('PKR, updated ' + DAY(PRICES.updated) + '.', 'روپے میں، ' + DAY(PRICES.updated, 1) + ' کے ریٹ۔'),
      city: [L('Peshawar', 'پشاور'), L('Lahore', 'لاہور'), L('Islamabad', 'اسلام آباد')].map((n, i) => ({
        n,
        ...ON(D.city === i),
        pick: () => this.put(TOCITY(i)),
      })),
      aL: L('Item', 'چیز'),
      wL: L('Web', 'ویب'),
      mL: L('Mine', 'اپنا'),
      rows: ITEMS.map((i) => ({
        n: L(i[3], i[4]),
        s: (U[i[0]] || L('Per cu ft', 'فی مکعب فٹ')) + L(', ', '، ') + S[i[0]],
        w: fm(i[0] === 'labour' ? Math.round(RATE(i)) : WEB(i)),
        m: i[0] === 'labour' ? '–' : D.rate[i[0]] == null ? '–' : fm(RATE(i)),
      })),
      note: L(
        'PBS is the Pakistan Bureau of Statistics. City prices collected by ConstructionCostPK.',
        'PBS یعنی پاکستان ادارہ شماریات۔ ریٹ ConstructionCostPK سے لیے گئے۔',
      ),
      resetL: Object.keys(D.rate).length
        ? L('Undo my prices, use web prices', 'اپنے ریٹ ہٹائیں، ویب ریٹ لگائیں')
        : L('✓ Web prices are in use', '✓ ویب ریٹ لگے ہوئے ہیں'),
      reset: () => this.put({ rate: {} }),
    };
  }
}

export default function Prices() {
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
      <TopBar v={v} back="Grey" />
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
      <div style={{ padding: '10px 24px 0' }}>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.city.map((o, i0) => (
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
          padding: '10px 24px 0',
          display: 'grid',
          gridTemplateColumns: '1fr 66px 48px',
          gap: '6px',
          fontSize: '15px',
          fontWeight: '600',
          lineHeight: v.rlh,
          color: '#50626b',
        }}
      >
        <span>{v.aL}</span>
        <span style={{ textAlign: 'end' }}>{v.wL}</span>
        <span style={{ textAlign: 'end' }}>{v.mL}</span>
      </div>
      <div style={{ padding: '0 24px' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 66px 48px',
                gap: '6px',
                alignItems: 'center',
                minHeight: '51px',
                borderBottom: '1.5px solid #d5dee1',
                lineHeight: v.rlh,
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column' }}>
                <strong style={{ fontSize: '17px', fontWeight: '700' }}>{r.n}</strong>
                <span style={{ fontSize: '14.5px', color: '#50626b' }}>{r.s}</span>
              </span>
              <strong style={{ fontSize: '17px', fontWeight: '700', textAlign: 'end' }}>{r.w}</strong>
              <strong style={{ fontSize: '17px', fontWeight: '800', textAlign: 'end', color: '#2f6d94' }}>
                {r.m}
              </strong>
            </div>
          </Fragment>
        ))}
      </div>
      <span style={{ padding: '8px 24px 0', fontSize: '14.5px', lineHeight: v.rlh, color: '#50626b' }}>
        {v.note}
      </span>
      <div style={{ padding: '10px 24px 0', display: 'grid' }}>
        <button
          type={'button'}
          onClick={v.reset}
          style={{
            minHeight: '48px',
            border: '2px solid #1b2a33',
            borderRadius: '12px',
            background: '#ffffff',
            fontSize: '17px',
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
