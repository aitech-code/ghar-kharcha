import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import { D, L, GN, GU, TSIZE, NPL, RWT, WTR, RS, F, ON, Shared } from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      n = D.st,
      fh = n > 1 ? 46 : 62,
      box = [],
      tx = [],
      put = (x, y, w, h, f) => box.push({ x, y, w, h, f }),
      say = (x, y, t, a, f) => tx.push({ x, y, t, a: a || 'middle', f: f || '#1b2a33' }),
      gal = (g) => F(g) + L(' gal', ' گیلن');
    let y = 256;
    for (let i = 0; i < n; i++) {
      y -= fh;
      put(28, y, 232, fh, '#f7c948');
      put(22, y - 6, 244, 8, '#ffffff');
      say(116, y + fh / 2 + 6, i ? L('First floor', 'فرسٹ فلور') : L('Ground floor', 'گراؤنڈ فلور'));
    }
    put(28, y - 18, 154, 14, '#ffffff');
    put(180, y - 50, 80, 46, '#fdf0c9');
    put(174, y - 56, 92, 8, '#ffffff');
    say(220, y - 20, L('Mumty', 'ممٹی'));
    const np = NPL(),
      w = D.rt ? 40 + D.tr / 50 : np * 23 - 3,
      h = 30;
    if (D.rt) {
      put(220 - w / 2, y - 56 - h, w, h, '#6d7a80');
      put(226 - w / 2, y - 50 - h, w - 12, h - 12, '#2f6d94');
    } else
      for (let k = 0; k < np; k++) {
        put(220 - w / 2 + k * 23, y - 56 - h, 20, h, '#2f6d94');
        put(226 - w / 2 + k * 23, y - 60 - h, 8, 5, '#2f6d94');
      }
    say(
      210 - w / 2,
      y - 66,
      L(np + (np > 1 ? ' tanks' : ' tank') + ' of 500 gallons', np + ' × 500 گیلن'),
      'end',
    );
    const g = 44 + D.tg / 50;
    put(366 - g, 256, g, 62, '#6d7a80');
    put(373 - g, 264, g - 14, 46, '#eef3f4');
    put(373 - g, 274, g - 14, 36, '#2f6d94');
    put(376 - g, 251, 20, 5, '#1b2a33');
    say(356 - g, 284, L('Underground tank', 'زیرِ زمین ٹینک'), 'end');
    const ts = TSIZE();
    say(
      356 - g,
      310,
      L(
        'Inside ' + ts.l + ' × ' + ts.w + ' ft, ' + ts.h + ' ft deep',
        'اندر ' + ts.l + ' × ' + ts.w + ' فٹ، گہرائی ' + ts.h + ' فٹ',
      ),
      'end',
    );
    const [a, b, c] = WTR();
    return {
      ...this.base(),
      rlh: u ? 1.6 : 1.3,
      slh: u ? 1.7 : 1.3,
      title: L('Water tanks', 'پانی کے ٹینک'),
      sub: L(
        F(D.tg) + ' ' + GN() + ' gallons is ' + F(TSIZE().litres) + ' litres.',
        F(D.tg) + ' ' + GU() + ' گیلن یعنی ' + F(TSIZE().litres) + ' لیٹر۔',
      ),
      alt: L(
        'Side view of the house: floors, mumty, a tank on the mumty roof and a tank below ground',
        'گھر کا سائیڈ منظر، ممٹی اور دو ٹینک',
      ),
      box,
      tx,
      pipe: 'M' + (366 - g / 4) + ' 300V' + (y - 71) + 'H' + (220 + w / 2),
      guL: L('Gallon', 'گیلن'),
      gu: [L('UK, 4.55 litres', 'برطانوی، 4.55 لیٹر'), L('US, 3.79 litres', 'امریکی، 3.79 لیٹر')].map(
        (n, i) => ({ n, ...ON((D.gu ? 1 : 0) === i), pick: () => this.put({ gu: i }) }),
      ),
      tgL: L('Underground', 'زیرِ زمین'),
      trL: L('On the roof', 'چھت پر'),
      tg: [1000, 1500, 2000].map((v) => ({ n: F(v), ...ON(D.tg === v), pick: () => this.put({ tg: v }) })),
      tr: [500, 1000, 1500, 2000].map((v) => ({
        n: F(v),
        ...ON(D.tr === v),
        pick: () => this.put({ tr: v }),
      })),
      rows: [
        [L('Underground, in grey', 'زیرِ زمین، گرے سٹرکچر میں'), a],
        [
          D.rt
            ? L('Roof tank, RCC', 'چھت کا ٹینک، RCC')
            : L(np > 1 ? 'Roof tanks, in finishing' : 'Roof tank, in finishing', 'چھت کا ٹینک، فنشنگ میں'),
          b,
        ],
        [L('Motor and pipe, in finishing', 'موٹر، پائپ، فنشنگ میں'), c],
      ].map(([n, v], i) => ({
        n,
        v: RS(v),
        h: i > 1 ? undefined : '#/Tank',
        d: i > 1 ? 'none' : 'underline',
        go: () => {
          if (i < 2) this.put({ item: 8 + i, from: 'Water' });
        },
      })),
      rtL: L('Roof type', 'چھت کی قسم'),
      rt: [L('Plastic', 'پلاسٹک'), 'RCC'].map((n, i) => ({
        n,
        ...ON(D.rt === i),
        pick: () => this.put({ rt: i }),
      })),
      note:
        (D.rt
          ? ''
          : L('One plastic tank holds up to 500 gallons. ', 'ایک پلاسٹک ٹینک 500 گیلن تک کا ہوتا ہے۔ ')) +
        L(
          'Full, ' +
            (np > 1 ? 'the ' + np + ' tanks add' : 'it adds') +
            ' about ' +
            RWT().toFixed(1) +
            ' tons to the roof. Ask an engineer.',
          'بھر کر وزن تقریباً ' + RWT().toFixed(1) + ' ٹن، انجینئر سے چیک کروائیں۔',
        ),
      next: L('See the plot', 'پلاٹ دیکھیں'),
    };
  }
}

export default function Water() {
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
      <TopBar v={v} back="Base" />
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
        viewBox={'0 62 390 268'}
        width={'100%'}
        role={'img'}
        aria-label={v.alt}
        style={{ display: 'block', marginTop: '8px', flexShrink: '0' }}
      >
        <path d={'M0 0h390v256H0z'} fill={'#cfe3ea'} />
        <path d={'M0 256h390v80H0z'} fill={'#d9c3a5'} />
        {v.box.map((b, i0) => (
          <Fragment key={i0}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={b.f} />
          </Fragment>
        ))}
        <path d={v.pipe} stroke={'#2f6d94'} strokeWidth={'4'} strokeLinejoin={'round'} fill={'none'} />
        {v.tx.map((b, i0) => (
          <Fragment key={i0}>
            <text x={b.x} y={b.y} fontSize={'16'} fontWeight={'700'} textAnchor={b.a} fill={b.f}>
              {b.t}
            </text>
          </Fragment>
        ))}
      </svg>
      <div
        style={{
          padding: '12px 24px 0',
          display: 'grid',
          gridTemplateColumns: '98px minmax(0, 1fr)',
          alignItems: 'center',
          gap: '9px 6px',
        }}
      >
        <strong style={{ fontSize: '14.5px', fontWeight: '700' }}>{v.guL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.gu.map((o, i0) => (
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
                  fontSize: '15.5px',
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
        <strong style={{ fontSize: '14.5px', fontWeight: '700' }}>{v.tgL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.tg.map((o, i0) => (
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
        <strong style={{ fontSize: '14.5px', fontWeight: '700' }}>{v.trL}</strong>
        <div style={{ display: 'flex', gap: '5px' }}>
          {v.tr.map((o, i0) => (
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
                  fontSize: '15.5px',
                  fontWeight: '600',
                  padding: '0',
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
      <div style={{ padding: '8px 24px 0' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <span
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: '12px',
                padding: '5px 0',
                borderBottom: '1.5px solid #d5dee1',
                fontSize: '17px',
                lineHeight: v.rlh,
              }}
            >
              <a
                href={r.h}
                onClick={r.go}
                style={{ color: '#1b2a33', textDecoration: r.d, textUnderlineOffset: '5px' }}
              >
                {r.n}
              </a>
              <strong style={{ fontWeight: '700', whiteSpace: 'nowrap' }}>{r.v}</strong>
            </span>
          </Fragment>
        ))}
      </div>
      <span style={{ padding: '7px 24px 0', fontSize: '15.5px', lineHeight: v.slh, color: '#50626b' }}>
        {v.note}
      </span>
      <div style={{ marginTop: 'auto', padding: '8px 24px 18px', display: 'grid' }}>
        <a
          href={'#/Site'}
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
