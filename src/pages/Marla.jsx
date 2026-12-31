import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import { D, SAVE, L, MSIZE, MARLA, FOOT, NC, SITE, F, Shared } from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      num1 = (v) => String(Math.round(v * 100) / 100),
      size = (o) => {
        SAVE(o);
        this.put({ plotSf: NC(D.plot) > 0 ? num1(NC(D.plot) * MSIZE()) : D.plotSf });
      },
      p = NC(D.plotSf),
      S = SITE(),
      own = D.ml === 1,
      over = p > 0 && p < S.area * 0.995;
    return {
      ...this.base(),
      rlh: u ? 1.6 : 1.25,
      slh: u ? 1.7 : 1.35,
      title: L('Marla and sq ft', 'مرلہ اور مربع فٹ'),
      sub: L('How big is one marla in your area?', 'آپ کے علاقے میں ایک مرلہ کتنا ہے؟'),
      rows: [
        [272, L('Older areas and land records', 'پرانے علاقے اور پٹوار ریکارڈ')],
        [250, L('Some housing schemes', 'کچھ ہاؤسنگ سکیمیں')],
        [225, L('DHA (also Peshawar), Bahria Town', 'ڈی ایچ اے پشاور سمیت، اور بحریہ ٹاؤن')],
      ].map(([k, w]) => ({
        n: L((k === 272 ? '272.25' : k) + ' sq ft', (k === 272 ? '272.25' : k) + ' مربع فٹ'),
        w,
        on: D.ml === k,
        bw: D.ml === k ? '8px' : '2.5px',
        bc: D.ml === k ? '#a8321c' : '#6d7f87',
        pick: () => size({ ml: k }),
      })),
      obw: own ? '8px' : '2.5px',
      obc: own ? '#a8321c' : '#6d7f87',
      ownL: L('My own size', 'اپنا سائز'),
      ownS: L('As on your plot papers', 'جو پلاٹ کے کاغذ پر ہو'),
      ownA: L('Square feet in one marla', 'ایک مرلے میں مربع فٹ'),
      own: D.myml,
      setOwn: (e) => size({ myml: e.target.value, ml: NC(e.target.value) > 0 ? 1 : 272 }),
      plL: L('Convert my plot', 'میرا پلاٹ تبدیل کریں'),
      maL: L('Marla', 'مرلہ'),
      sfL: L('Sq ft', 'مربع فٹ'),
      plot: D.plot,
      plotSf: D.plotSf,
      setP: (e) => {
        const v = e.target.value;
        this.put({ plot: v, plotSf: NC(v) > 0 ? num1(NC(v) * MSIZE()) : '' });
      },
      setS: (e) => {
        const v = e.target.value;
        this.put({ plotSf: v, plot: NC(v) > 0 ? num1(NC(v) / MSIZE()) : '' });
      },
      gf: L(
        'Ground floor: ' + F(FOOT()) + ' sq ft = ' + MARLA(FOOT()).toFixed(1) + ' marla',
        'گراؤنڈ فلور: ' + F(FOOT()) + ' مربع فٹ = ' + MARLA(FOOT()).toFixed(1) + ' مرلہ',
      ),
      fb: over ? '#ffd9cf' : '#e6ecee',
      fit: !p
        ? L('Type your plot size to see if the house fits.', 'پلاٹ کا سائز لکھیں، دیکھیں گھر آتا ہے یا نہیں۔')
        : L(
            (over ? 'Your plot is too small. ' : 'It fits. ') +
              'With open spaces this house needs ' +
              F(S.area) +
              ' sq ft, ' +
              MARLA(S.area).toFixed(1) +
              ' marla.',
            (over ? 'پلاٹ چھوٹا ہے۔ ' : 'گھر آ جائے گا۔ ') +
              'کھلی جگہ سمیت ' +
              F(S.area) +
              ' مربع فٹ، ' +
              MARLA(S.area).toFixed(1) +
              ' مرلہ چاہیے۔',
          ),
      next: L('Back to the plan', 'نقشے پر واپس'),
    };
  }
}

export default function Marla() {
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
      <TopBar v={v} back="Plan" />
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
      <div role={'radiogroup'} aria-label={v.title} style={{ padding: '8px 24px 0' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <button
              type={'button'}
              role={'radio'}
              aria-checked={r.on}
              onClick={r.pick}
              style={{
                width: '100%',
                minHeight: '62px',
                border: '0',
                borderBottom: '1.5px solid #d5dee1',
                background: 'transparent',
                padding: '0',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                textAlign: 'start',
              }}
            >
              <span
                aria-hidden={'true'}
                style={{
                  width: '26px',
                  height: '26px',
                  boxSizing: 'border-box',
                  borderRadius: '50%',
                  border: `${r.bw} solid ${r.bc}`,
                  background: '#ffffff',
                  flexShrink: '0',
                }}
              ></span>
              <span style={{ display: 'flex', flexDirection: 'column', lineHeight: v.rlh }}>
                <strong style={{ fontSize: '18px', fontWeight: '700' }}>{r.n}</strong>
                <span style={{ fontSize: '15px', color: '#50626b' }}>{r.w}</span>
              </span>
            </button>
          </Fragment>
        ))}
        <label
          style={{
            minHeight: '66px',
            borderBottom: '1.5px solid #d5dee1',
            display: 'grid',
            gridTemplateColumns: '26px minmax(0, 1fr) 96px',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          <span
            aria-hidden={'true'}
            style={{
              width: '26px',
              height: '26px',
              boxSizing: 'border-box',
              borderRadius: '50%',
              border: `${v.obw} solid ${v.obc}`,
              background: '#ffffff',
            }}
          ></span>
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: v.rlh }}>
            <strong style={{ fontSize: '18px', fontWeight: '700' }}>{v.ownL}</strong>
            <span style={{ fontSize: '15px', color: '#50626b' }}>{v.ownS}</span>
          </span>
          <input
            type={'text'}
            inputMode={'decimal'}
            value={v.own}
            placeholder={'216'}
            onChange={v.setOwn}
            aria-label={v.ownA}
            style={{
              height: '50px',
              minWidth: '0',
              boxSizing: 'border-box',
              border: '2px solid #8a9ba2',
              borderRadius: '10px',
              fontSize: '20px',
              fontWeight: '700',
              textAlign: 'center',
              padding: '0',
              background: '#ffffff',
              width: '100%',
            }}
          />
        </label>
      </div>
      <strong style={{ padding: '18px 24px 0', fontSize: '20px', fontWeight: '700', lineHeight: v.rlh }}>
        {v.plL}
      </strong>
      <div
        dir={'ltr'}
        style={{
          padding: '8px 24px 0',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 24px minmax(0, 1fr)',
          gap: '8px',
          alignItems: 'end',
        }}
      >
        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            fontSize: '16px',
            fontWeight: '600',
            textAlign: 'center',
            lineHeight: v.rlh,
          }}
        >
          {v.maL}
          <input
            type={'text'}
            inputMode={'decimal'}
            value={v.plot}
            onChange={v.setP}
            style={{
              height: '50px',
              minWidth: '0',
              boxSizing: 'border-box',
              border: '2px solid #8a9ba2',
              borderRadius: '10px',
              fontSize: '20px',
              fontWeight: '700',
              textAlign: 'center',
              padding: '0',
              background: '#ffffff',
              width: '100%',
            }}
          />
        </label>
        <span
          aria-hidden={'true'}
          style={{ fontSize: '24px', fontWeight: '700', textAlign: 'center', lineHeight: '50px' }}
        >
          =
        </span>
        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            fontSize: '16px',
            fontWeight: '600',
            textAlign: 'center',
            lineHeight: v.rlh,
          }}
        >
          {v.sfL}
          <input
            type={'text'}
            inputMode={'decimal'}
            value={v.plotSf}
            onChange={v.setS}
            style={{
              height: '50px',
              minWidth: '0',
              boxSizing: 'border-box',
              border: '2px solid #8a9ba2',
              borderRadius: '10px',
              fontSize: '20px',
              fontWeight: '700',
              textAlign: 'center',
              padding: '0',
              background: '#ffffff',
              width: '100%',
            }}
          />
        </label>
      </div>
      <div
        aria-live={'polite'}
        style={{
          margin: '16px 24px 0',
          background: v.fb,
          borderRadius: '12px',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          lineHeight: v.slh,
        }}
      >
        <strong style={{ fontSize: '17px', fontWeight: '700' }}>{v.gf}</strong>
        <span style={{ fontSize: '16px' }}>{v.fit}</span>
      </div>
      <div style={{ marginTop: 'auto', padding: '8px 24px 18px', display: 'grid' }}>
        <a
          href={'#/Plan'}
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
