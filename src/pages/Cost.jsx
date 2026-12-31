import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import {
  D,
  L,
  AREA,
  PRICES,
  DAY,
  GREY,
  FINISH,
  NPL,
  CONN,
  KEEP,
  TOTAL,
  PKR,
  RS,
  F,
  Shared,
} from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const g = GREY(),
      f = FINISH(),
      t = g + f || 1,
      u = D.lang === 'ur';
    return {
      ...this.base(),
      ...this.house('b'),
      cf: u ? '17px' : '19px',
      big: u ? '32px' : '40px',
      dpt: '6px',
      dal: u && D.st > 1 ? 'end' : 'start',
      dated: L(
        (D.st > 1 ? 'Prices: ' : 'Prices updated ') + DAY(PRICES.updated, 0, D.st > 1),
        D.st > 1 ? 'ریٹ: ' + DAY(PRICES.updated, 1) : DAY(PRICES.updated, 1) + ' کے تازہ ریٹ',
      ),
      blh: u ? 1.7 : 1.1,
      slh: u ? 1.8 : 1.35,
      forL:
        F(AREA()) +
        ' ' +
        L('sq ft', 'مربع فٹ') +
        L(', ', '، ') +
        [
          L('economy finish', 'سادہ فنشنگ'),
          L('standard finish', 'درمیانی فنشنگ'),
          L('premium finish', 'اعلیٰ فنشنگ'),
          L('my own rate', 'اپنا ریٹ'),
        ][D.fin],
      total: PKR(TOTAL()),
      parts: [
        {
          h: '#/Grey',
          n: L('Grey structure', 'گرے سٹرکچر'),
          v: RS(g),
          w: L(
            'With underground tank' + (D.bdy ? ' and boundary wall' : ''),
            'زیرِ زمین ٹینک' + (D.bdy ? '، چار دیواری' : '') + ' سمیت',
          ),
          s: L('See items', 'تفصیل'),
          bg: '#a8321c',
          fg: '#ffffff',
        },
        {
          h: '#/Finish',
          n: L('Finishing', 'فنشنگ'),
          v: RS(f),
          w: L(
            'With overhead plastic tank' + (NPL() > 1 ? 's' : '') + (D.bdy ? ' and gate' : ''),
            'چھت کے ٹینک' + (D.bdy ? '، گیٹ' : '') + ' سمیت',
          ),
          s: L('See items', 'تفصیل'),
          bg: '#f7c948',
          fg: '#1b2a33',
        },
      ],
      rows: [
        { n: L('Sewer, water, gas joining', 'سیوریج، پانی، گیس کنکشن'), v: RS(CONN()) },
        { n: L('Safety money, 10%', 'ہنگامی رقم، 10%'), v: RS(KEEP()) },
        { n: L('Full total', 'کل رقم'), v: RS(TOTAL()) },
        {
          n: L('Cost of each sq ft', 'فی مربع فٹ خرچہ'),
          v: L('PKR ', '') + F((TOTAL() * 1e6) / (AREA() || 1)) + L('', ' روپے'),
        },
      ],
      note: L(
        'One million is 10 lakh. Expect up to 15% more or less until you have drawings. The plot and map approval aren’t included.',
        'پلاٹ، نقشہ فیس شامل نہیں۔ 15% فرق ممکن ہے۔',
      ),
    };
  }
}

export default function Cost() {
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
      <div style={{ background: '#cfe3ea' }}>
        <TopBar v={v} back="Water" />
        <div style={{ padding: '0 24px', position: 'relative', zIndex: '1' }}>
          <span style={{ fontSize: '17px' }}>{v.forL}</span>
          <h1
            style={{
              margin: '0',
              fontSize: v.big,
              lineHeight: v.blh,
              fontWeight: '800',
              letterSpacing: '-0.03em',
              whiteSpace: 'nowrap',
            }}
          >
            {v.total}
          </h1>
          <a
            href={'#/Prices'}
            style={{
              display: 'block',
              height: '0',
              paddingTop: v.dpt,
              marginBottom: `-${v.dpt}`,
              fontSize: '15.5px',
              fontWeight: '600',
              lineHeight: '1.4',
              color: '#1b2a33',
              textUnderlineOffset: '4px',
              textAlign: v.dal,
            }}
          >
            {v.dated}
          </a>
        </div>
        <svg
          direction={'ltr'}
          viewBox={'0 14 342 216'}
          width={'100%'}
          role={'img'}
          aria-label={v.houseL}
          style={{ display: 'block' }}
        >
          <defs>
            <pattern id={`brk${v.pid}`} width={'16'} height={'10'} patternUnits={'userSpaceOnUse'}>
              <path d={'M0 0h16v10H0z'} fill={'#b4472e'} />
              <path d={'M0 0h16M0 5h16M4 0v5M12 5v5'} stroke={'#dba392'} strokeWidth={'1'} fill={'none'} />
            </pattern>
            <clipPath id={`fin${v.pid}`}>
              <rect x={v.split} y={'-40'} width={'400'} height={'300'} />
            </clipPath>
          </defs>
          <path d={'M-80 226h520v20H-80z'} fill={'#7f8f94'} />
          <g
            style={{
              transform: `scale(${v.scale})`,
              transformOrigin: '171px 226px',
              transition: 'transform .4s',
            }}
          >
            <g>
              {v.floors.map((f, i0) => (
                <Fragment key={i0}>
                  <g style={{ transform: `translate(0px, ${f.y})` }}>
                    <path d={'M51 168h240v58H51z'} fill={`url(#brk${v.pid})`} />
                    <path d={'M45 161h252v8H45z'} fill={'#97a3a7'} />
                    <path d={'M71 182h44v26H71zM226 182h44v26h-44zM152 180h36v46h-36z'} fill={'#39454b'} />
                  </g>
                </Fragment>
              ))}
              <g style={{ transform: `translate(0px, ${v.roofY})` }}>
                <path d={'M212 121h70v40h-70z'} fill={`url(#brk${v.pid})`} />
                <path d={'M207 114h80v8h-80z'} fill={'#97a3a7'} />
              </g>
            </g>
            <g clipPath={`url(#fin${v.pid})`}>
              <path d={'M30 -20h300v246H30z'} fill={'#cfe3ea'} />
              {v.floors.map((f, i0) => (
                <Fragment key={i0}>
                  <g style={{ transform: `translate(0px, ${f.y})` }}>
                    <path d={'M51 168h240v58H51z'} fill={'#f7c948'} />
                    <path d={'M45 161h252v8H45z'} fill={'#ffffff'} />
                    <path d={'M68 179h50v32H68zM223 179h50v32h-50zM148 176h44v50h-44z'} fill={'#ffffff'} />
                    <path
                      d={'M72 183h20v24H72zM94 183h20v24H94zM227 183h20v24h-20zM249 183h20v24h-20z'}
                      fill={'#2f6d94'}
                    />
                    <path d={'M152 180h36v46h-36z'} fill={f.d} />
                    <path d={'M181 203h3v7h-3z'} fill={'#f7c948'} />
                  </g>
                </Fragment>
              ))}
              <g style={{ transform: `translate(0px, ${v.roofY})`, transition: 'transform .4s' }}>
                <path d={'M45 147h252v14H45z'} fill={'#ffffff'} />
                <path d={'M212 121h70v26h-70z'} fill={'#f7c948'} />
                <path d={'M207 114h80v8h-80z'} fill={'#ffffff'} />
                <path d={'M220 126h16v21h-16z'} fill={'#a8321c'} />
                <path d={'M227 89h40v25h-40zM239 84h16v5h-16z'} fill={'#2f6d94'} />
              </g>
            </g>
          </g>
        </svg>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          gap: '10px',
          padding: '14px 24px 0',
        }}
      >
        {v.parts.map((p, i0) => (
          <Fragment key={i0}>
            <a
              href={p.h}
              style={{
                borderRadius: '14px',
                background: p.bg,
                color: p.fg,
                padding: '10px 14px 12px',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <span style={{ fontSize: '17px', fontWeight: '600' }}>{p.n}</span>
              <strong
                style={{
                  fontSize: v.cf,
                  fontWeight: '800',
                  lineHeight: '1.6',
                  letterSpacing: '-0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                {p.v}
              </strong>
              <span style={{ fontSize: '14.5px', lineHeight: v.slh }}>{p.w}</span>
              <span
                style={{
                  fontSize: '16px',
                  paddingTop: '4px',
                  marginTop: 'auto',
                  textDecoration: 'underline',
                  textUnderlineOffset: '5px',
                }}
              >
                {p.s}
              </span>
            </a>
          </Fragment>
        ))}
      </div>
      <div style={{ padding: '10px 24px 0', display: 'flex', flexDirection: 'column' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <span
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: '12px',
                padding: '7px 0',
                borderBottom: '1.5px solid #d5dee1',
                fontSize: '17px',
              }}
            >
              <span>{r.n}</span>
              <strong style={{ fontWeight: '700', whiteSpace: 'nowrap' }}>{r.v}</strong>
            </span>
          </Fragment>
        ))}
        <span style={{ fontSize: '15.5px', lineHeight: v.slh, color: '#50626b', paddingTop: '8px' }}>
          {v.note}
        </span>
      </div>
      <BottomNav v={v} current="Cost" />
    </div>
  );
}
