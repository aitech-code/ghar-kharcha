import { Fragment } from 'react';
import { usePage } from '../usePage';
import { D, L, Shared } from '../engine/calculator.js';

class PageLogic extends Shared {
  renderVals() {
    const u = D.lang === 'ur',
      x = (a) => a.map((t) => ({ t }));
    return {
      ...this.base(),
      ...this.house('a'),
      roofY: '0px',
      floors: [{ y: '0px', d: '#a8321c' }],
      split: 171,
      scale: 0.86,
      slh: u ? 1.7 : 1.3,
      title: L('Know the cost before you build', 'گھر بنانے سے پہلے خرچہ جانیں'),
      canL: L('This app is for', 'یہ ایپ ان کے لیے ہے'),
      cantL: L('It can’t estimate', 'یہ ایپ ان کا حساب نہیں کرتی'),
      can: x([
        L('A ground floor, or ground and first floor', 'گراؤنڈ فلور، یا گراؤنڈ اور فرسٹ فلور'),
        L(
          'Brick walls that carry the load, with an RCC roof',
          'اینٹوں کی بوجھ اٹھانے والی دیواریں، لینٹر کی چھت',
        ),
        L('Up to 3 bedrooms on each floor', 'ہر منزل پر 3 تک سونے کے کمرے'),
        L('Normal soil in Peshawar, Lahore or Islamabad', 'پشاور، لاہور، اسلام آباد کی عام زمین'),
        L('Car porch, mumty and water tanks', 'کار پورچ، ممٹی اور پانی کے ٹینک'),
      ]),
      cant: x([
        L('A second floor or higher, or a basement', 'سیکنڈ فلور یا اوپر، یا تہہ خانہ'),
        L('RCC frame houses with columns and beams', 'کالم اور بیم والے فریم گھر'),
        L('Soft, filled or sloping ground', 'نرم، بھرائی والی یا ڈھلوانی زمین'),
        L('High earthquake areas, such as Quetta', 'زیادہ زلزلے والے علاقے، جیسے کوئٹہ'),
      ]),
      acc: L(
        'Use it to plan your money. It isn’t a structural design, so an engineer must check the house.',
        'یہ صرف خرچے کا اندازہ ہے، ڈیزائن نہیں۔ گھر انجینئر سے چیک کروائیں۔',
      ),
      next: L('Start with my rooms', 'کمروں سے شروع کریں'),
    };
  }
}

export default function Start() {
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
        <div
          style={{
            padding: '8px 24px 0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: '48px',
          }}
        >
          <strong style={{ fontSize: '18px', fontWeight: '700' }}>{v.brand}</strong>
          <button
            type={'button'}
            onClick={v.flip}
            style={{
              minHeight: '44px',
              minWidth: '60px',
              border: '0',
              background: 'transparent',
              fontSize: '17px',
              fontWeight: '600',
              textDecoration: 'underline',
              textUnderlineOffset: '6px',
            }}
          >
            {v.other}
          </button>
        </div>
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
        <svg
          direction={'ltr'}
          viewBox={'0 88 342 144'}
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
      <div style={{ padding: '14px 24px 0', display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <strong style={{ fontSize: '19px', fontWeight: '800' }}>{v.canL}</strong>
        {v.can.map((x, i0) => (
          <Fragment key={i0}>
            <span
              style={{
                display: 'grid',
                gridTemplateColumns: '26px 1fr',
                gap: '10px',
                fontSize: '16.5px',
                lineHeight: v.slh,
              }}
            >
              <svg
                viewBox={'0 0 24 24'}
                width={'24'}
                height={'24'}
                aria-hidden={'true'}
                fill={'none'}
                stroke={'#1f7355'}
                strokeWidth={'3'}
                strokeLinecap={'round'}
                strokeLinejoin={'round'}
              >
                <path d={'M5 13l5 5 9-11'} />
              </svg>
              <span>{x.t}</span>
            </span>
          </Fragment>
        ))}
      </div>
      <div style={{ padding: '12px 24px 0', display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <strong style={{ fontSize: '19px', fontWeight: '800' }}>{v.cantL}</strong>
        {v.cant.map((x, i0) => (
          <Fragment key={i0}>
            <span
              style={{
                display: 'grid',
                gridTemplateColumns: '26px 1fr',
                gap: '10px',
                fontSize: '16.5px',
                lineHeight: v.slh,
              }}
            >
              <svg
                viewBox={'0 0 24 24'}
                width={'24'}
                height={'24'}
                aria-hidden={'true'}
                fill={'none'}
                stroke={'#a8321c'}
                strokeWidth={'3'}
                strokeLinecap={'round'}
                strokeLinejoin={'round'}
              >
                <path d={'M6 6l12 12M18 6L6 18'} />
              </svg>
              <span>{x.t}</span>
            </span>
          </Fragment>
        ))}
      </div>
      <div
        style={{
          marginTop: 'auto',
          padding: '8px 24px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <span style={{ fontSize: '15.5px', lineHeight: v.slh, color: '#50626b' }}>{v.acc}</span>
        <a
          href={'#/Rooms'}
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
