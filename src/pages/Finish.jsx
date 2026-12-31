import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import {
  FIN,
  LEVEL,
  D,
  L,
  NC,
  PCT,
  FITEM,
  FINISH,
  NPL,
  WTR,
  GATE,
  PKR,
  N,
  RS,
  F,
  ON,
  Shared,
  REBAL,
} from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur';
    return {
      ...this.base(),
      goL: () => this.put({ lab: 1 }),
      labS: L('See the labour inside', 'اس میں مزدوری دیکھیں'),
      ext: [
        [
          D.rt
            ? L('Overhead RCC tank', 'چھت کا RCC ٹینک')
            : L(
                'Overhead plastic tank' + (NPL() > 1 ? 's, ' : ', ') + NPL() + ' × 500 gal',
                'چھت کے پلاسٹک ٹینک، ' + NPL() + ' × 500 گیلن',
              ),
          WTR()[1],
        ],
        [L('Water motor and pipe', 'پانی کی موٹر اور پائپ'), WTR()[2]],
        ...(D.bdy ? [[L('Main gate', 'مین گیٹ'), GATE()]] : []),
      ].map(([n, c]) => ({ n, c: N(c) })),
      rlh: u ? 1.7 : 1.2,
      slh: u ? 1.5 : 1.3,
      title: L('Finishing', 'فنشنگ'),
      tot: RS(FINISH()),
      itL: L('Item', 'کام'),
      shL: L('Share', 'حصہ'),
      coL: L('Cost, PKR', 'خرچہ، روپے'),
      my: ON(D.fin === 3),
      myL: L('My rate', 'اپنا ریٹ'),
      myV: D.myfin,
      myP: L('Type', '0'),
      myA: L('My finishing rate in PKR per sq ft', 'اپنا فنشنگ ریٹ، روپے فی مربع فٹ'),
      setMy: (e) => this.put({ myfin: e.target.value, fin: NC(e.target.value) > 0 ? 3 : 1 }),
      sub: L(
        ['Peshawar', 'Lahore', 'Islamabad'][D.city] + ', PKR per sq ft. Or type yours.',
        ['پشاور', 'لاہور', 'اسلام آباد'][D.city] + '، ریٹ فی مربع فٹ، یا اپنا لکھیں۔',
      ),
      lv: [L('Economy', 'سادہ'), L('Standard', 'درمیانی'), L('Premium', 'اعلیٰ')].map((n, i) => ({
        n,
        r: F(LEVEL()[i]),
        ...ON(D.fin === i),
        pick: () => this.put({ fin: i }),
      })),
      rows: FIN.map((f) => {
        const p = PCT(f),
          n = L(f[2], f[3]);
        return {
          n,
          p,
          w: Math.min(100, p * 3.2) + '%',
          c: N(FITEM(f)),
          ll: L('Less for ', 'کم: ') + n,
          ml: L('More for ', 'زیادہ: ') + n,
          less: () => this.put({ pct: REBAL(f[0], p - 1) }),
          more: () => this.put({ pct: REBAL(f[0], p + 1) }),
        };
      }),
      note: L('If you raise one share, the others go down.', 'ایک حصہ بڑھے تو باقی کم ہوں گے۔'),
    };
  }
}

export default function Finish() {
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
      <p style={{ margin: '0', padding: '2px 24px 0', fontSize: '16px', color: '#50626b' }}>{v.sub}</p>
      <div style={{ padding: '12px 24px 0', display: 'flex', gap: '7px' }}>
        {v.lv.map((o, i0) => (
          <Fragment key={i0}>
            <button
              type={'button'}
              onClick={o.pick}
              aria-pressed={o.on}
              style={{
                flex: '1',
                minHeight: '58px',
                borderRadius: '10px',
                border: `2px solid ${o.bd}`,
                background: o.bg,
                color: o.fg,
                fontSize: '16px',
                fontWeight: '700',
                lineHeight: v.rlh,
                padding: '2px',
              }}
            >
              {o.n}
              <br />
              <span style={{ fontWeight: '500', fontSize: '15px' }}>{o.r}</span>
            </button>
          </Fragment>
        ))}
        <label
          style={{
            flex: '1',
            minWidth: '0',
            minHeight: '58px',
            boxSizing: 'border-box',
            borderRadius: '10px',
            border: `2px solid ${v.my.bd}`,
            background: v.my.bg,
            color: v.my.fg,
            fontSize: '16px',
            fontWeight: '700',
            lineHeight: v.rlh,
            padding: '5px 4px 4px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
          }}
        >
          <span style={{ whiteSpace: 'nowrap' }}>{v.myL}</span>
          <input
            type={'text'}
            inputMode={'numeric'}
            value={v.myV}
            placeholder={v.myP}
            onChange={v.setMy}
            aria-label={v.myA}
            style={{
              width: '100%',
              height: '25px',
              boxSizing: 'border-box',
              border: '0',
              borderBottom: '2px dashed #8a9ba2',
              background: 'transparent',
              color: 'inherit',
              fontSize: '16px',
              fontWeight: '600',
              textAlign: 'center',
              padding: '0',
            }}
          />
        </label>
      </div>
      <div
        style={{
          padding: '8px 24px 0',
          display: 'grid',
          gridTemplateColumns: '1fr 138px 82px',
          gap: '4px',
          fontSize: '15px',
          fontWeight: '600',
          lineHeight: v.slh,
          color: '#50626b',
        }}
      >
        <span style={{ textAlign: 'start' }}>{v.itL}</span>
        <span style={{ textAlign: 'center' }}>{v.shL}</span>
        <span style={{ textAlign: 'end' }}>{v.coL}</span>
      </div>
      <div style={{ padding: '0 24px' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <div
              style={{
                padding: '2px 0',
                borderBottom: '1.5px solid #d5dee1',
                display: 'grid',
                gridTemplateColumns: '1fr 44px 42px 44px 82px',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <strong style={{ fontSize: '16px', fontWeight: '600', lineHeight: v.rlh }}>{r.n}</strong>
                <span
                  aria-hidden={'true'}
                  style={{
                    height: '9px',
                    width: r.w,
                    background: '#f7c948',
                    borderRadius: '3px',
                    transition: 'width .3s',
                  }}
                ></span>
              </span>
              <button
                type={'button'}
                onClick={r.less}
                aria-label={r.ll}
                style={{
                  width: '44px',
                  height: '44px',
                  border: '0',
                  borderRadius: '50%',
                  background: '#e6ecee',
                  fontSize: '24px',
                  fontWeight: '600',
                  lineHeight: '1',
                }}
              >
                −
              </button>
              <strong style={{ fontSize: '18px', fontWeight: '700', textAlign: 'center' }}>{r.p}%</strong>
              <button
                type={'button'}
                onClick={r.more}
                aria-label={r.ml}
                style={{
                  width: '44px',
                  height: '44px',
                  border: '0',
                  borderRadius: '50%',
                  background: '#e6ecee',
                  fontSize: '24px',
                  fontWeight: '600',
                  lineHeight: '1',
                }}
              >
                +
              </button>
              <strong style={{ fontSize: '17px', fontWeight: '800', textAlign: 'end' }}>{r.c}</strong>
            </div>
          </Fragment>
        ))}
      </div>
      <div style={{ padding: '0 24px' }}>
        {v.ext.map((r, i0) => (
          <Fragment key={i0}>
            <div
              style={{
                minHeight: '33px',
                borderBottom: '1.5px solid #d5dee1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                lineHeight: v.rlh,
              }}
            >
              <strong style={{ fontSize: '16px', fontWeight: '600' }}>{r.n}</strong>
              <strong style={{ fontSize: '17px', fontWeight: '800' }}>{r.c}</strong>
            </div>
          </Fragment>
        ))}
      </div>
      <div style={{ padding: '7px 24px 0', fontSize: '15px', lineHeight: v.slh, color: '#50626b' }}>
        {v.note}{' '}
        <a
          href={'#/Labour'}
          onClick={v.goL}
          style={{ color: '#a8321c', fontWeight: '700', textUnderlineOffset: '4px', whiteSpace: 'nowrap' }}
        >
          {v.labS}
        </a>
      </div>
      <BottomNav v={v} current="Cost" />
    </div>
  );
}
