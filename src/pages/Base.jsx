import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import { TOCITY, D, L, PL, DEEP, PLAN, PCCT, RCT, F, ON, Shared } from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      S = 38,
      pc = (PCCT / 12) * S,
      rh = (RCT() / 12) * S,
      bot = 132 + DEEP * S,
      box = [],
      wd = [],
      mark = (cx, w, y) =>
        wd.push(
          cx < 200
            ? { x: +(cx - (w * S) / 2 - 5).toFixed(1), y: +y.toFixed(1), a: 'end', t: w * 12 + '"' }
            : { x: +(cx + (w * S) / 2 + 5).toFixed(1), y: +y.toFixed(1), a: 'start', t: w * 12 + '"' },
        ),
      put = (cx, w, y, h, f) =>
        box.push({
          x: +(cx - (w * S) / 2).toFixed(1),
          y: +y.toFixed(1),
          w: +(w * S).toFixed(1),
          h: +h.toFixed(1),
          f,
        }),
      B = 'url(#brkBase)',
      pl = 132 - PL * S;
    [
      [118, 3, [2.25, 1.875, 1.5], 1.125, 0.75],
      [290, 2, [1.5, 1.125], 0.75, 0.375],
    ].forEach(([cx, fw, st, lo, up]) => {
      put(cx, fw, bot - pc, pc, '#aeb8bc');
      put(cx, fw, bot - pc - rh, rh, '#4f5d64');
      put(cx, fw - 0.4, bot - pc - 6, 2.5, '#f7c948');
      for (let k = 0, nb = fw > 2 ? 5 : 3; k < nb; k++)
        box.push({
          x: +(cx + (-(fw - 0.5) / 2 + (k * (fw - 0.5)) / (nb - 1)) * S - 2).toFixed(1),
          y: +(bot - pc - 10.5).toFixed(1),
          w: 4,
          h: 4,
          f: '#f7c948',
        });
      let y = bot - pc - rh;
      st.forEach((w) => {
        y -= S / 2;
        put(cx, w, y, S / 2 + 0.5, B);
        mark(cx, w, y + 14);
      });
      put(cx, lo, pl, y - pl + 0.5, B);
      mark(cx, lo, 107);
      put(cx, up, 34, pl - 34, B);
      put(cx, lo, pl - 4, 4, '#1b2a33');
      put(cx, lo, pl - 5.5, 1.5, '#2f6d94');
    });
    const e = bot + 12,
      dim = (cx, w) =>
        'M' +
        (cx - (w * S) / 2) +
        ' ' +
        (e - 6) +
        'v12M' +
        (cx - (w * S) / 2) +
        ' ' +
        e +
        'h' +
        w * S +
        'M' +
        (cx + (w * S) / 2) +
        ' ' +
        (e - 6) +
        'v12';
    return {
      ...this.base(),
      rlh: u ? 1.7 : 1.2,
      slh: u ? 1.75 : 1.3,
      title: L('How it stands', 'گھر کس پر کھڑا ہے'),
      sub: L(
        'Each brick step is 4.5 inches wider than the one above it.',
        'ہر نچلا ردّا اوپر والے سے 4.5 انچ چوڑا ہے۔',
      ),
      alt: L(
        'Cut through two strip footings: 3 ft wide under a 9 inch wall and 2 ft wide under a 4.5 inch wall',
        'دو بنیادوں کا کٹا ہوا نقشہ',
      ),
      box,
      dims: dim(118, 3) + dim(290, 2),
      d3: '3 ft',
      d2: '2 ft',
      w9: '9" ' + L('wall', 'دیوار'),
      w4: '4.5" ' + L('bath wall', 'باتھ دیوار'),
      gl: L('Ground', 'زمین'),
      py: bot - pc - rh / 2 + 4,
      py2: bot - pc / 2 + 6,
      rt: 'RCC ' + RCT() + '"',
      pt: 'PCC 4"',
      stL: L(
        'The RCC strip runs under every wall: ' +
          F(PLAN().L9) +
          ' ft long at 3 ft wide, and ' +
          F(PLAN().L4) +
          ' ft at 2 ft wide. #4 bars: main at 6 inches (9 for thin walls), distribution at 9.',
        'RCC پٹی ہر دیوار کے نیچے ہے: 3 فٹ چوڑی ' +
          F(PLAN().L9) +
          ' فٹ، 2 فٹ چوڑی ' +
          F(PLAN().L4) +
          ' فٹ لمبی۔ سریا #4: مین 6 انچ (پتلی دیوار 9)، ڈسٹری بیوشن 9 انچ۔',
      ),
      pccL: L('RCC thickness', 'RCC موٹائی'),
      pcc: [6, 9, 12].map((n) => ({
        n: '‎' + n + '"‎',
        ...ON(RCT() === n),
        pick: () => this.put({ rc: n }),
      })),
      band: !!D.band,
      bandL: L('RCC lintel band, 6 inch', 'RCC لنٹل پٹی، 6 انچ'),
      wd,
      dpc: 'DPC 2.54 cm',
      dp1: L('Plastic sheet', 'پلاسٹک شیٹ'),
      dp2: L('Bitumen', 'بٹومن'),
      dp3: 'PCC 1:2:4',
      dp4: L('Full width', 'پوری چوڑائی'),
      bandS: L('Over doors and windows', 'دروازوں اور کھڑکیوں کے اوپر'),
      setBand: () => this.put({ band: D.band ? 0 : 1 }),
      bsw: D.band ? '#1f7355' : '#6d7f87',
      bx: D.band ? '26px' : '4px',
      city: [L('Peshawar', 'پشاور'), L('Lahore', 'لاہور'), L('Islamabad', 'اسلام آباد')].map((n, i) => ({
        n,
        ...ON(D.city === i),
        pick: () => this.put(TOCITY(i)),
      })),
      zone:
        D.city === 1
          ? L(
              'Lahore is in seismic zone 2A. The lintel band still helps.',
              'لاہور زلزلہ زون 2A میں ہے۔ لنٹل پٹی پھر بھی بہتر ہے۔',
            )
          : L(
              (D.city ? 'Islamabad' : 'Peshawar') + ' is in seismic zone 2B. Keep this on.',
              (D.city ? 'اسلام آباد' : 'پشاور') + ' زلزلہ زون 2B میں ہے۔ اسے ضرور رکھیں۔',
            ),
      next: L('See the water tanks', 'پانی کے ٹینک دیکھیں'),
    };
  }
}

export default function Base() {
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
      <svg
        direction={'ltr'}
        viewBox={'0 0 390 300'}
        width={'100%'}
        role={'img'}
        aria-label={v.alt}
        style={{ display: 'block', marginTop: '8px' }}
      >
        <defs>
          <pattern id={'brkBase'} width={'16'} height={'10'} patternUnits={'userSpaceOnUse'}>
            <path d={'M0 0h16v10H0z'} fill={'#b4472e'} />
            <path d={'M0 0h16M0 5h16M4 0v5M12 5v5'} stroke={'#dba392'} strokeWidth={'1'} fill={'none'} />
          </pattern>
        </defs>
        <path d={'M0 0h390v132H0z'} fill={'#cfe3ea'} />
        <path d={'M0 132h390v168H0z'} fill={'#d9c3a5'} />
        {v.box.map((b, i0) => (
          <Fragment key={i0}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={b.f} />
          </Fragment>
        ))}
        <path d={v.dims} stroke={'#1b2a33'} strokeWidth={'2'} fill={'none'} />
        <g fill={'#1b2a33'} fontSize={'16'} fontWeight={'700'} textAnchor={'middle'}>
          <text x={'118'} y={'288'}>
            {v.d3}
          </text>
          <text x={'290'} y={'288'}>
            {v.d2}
          </text>
          <text x={'104'} y={'22'}>
            {v.w9}
          </text>
          <text x={'300'} y={'22'}>
            {v.w4}
          </text>
        </g>
        <g fill={'#1b2a33'} fontSize={'15'} fontWeight={'600'}>
          <text x={'12'} y={'126'}>
            {v.gl}
          </text>
          <text x={'204'} y={v.py} textAnchor={'middle'}>
            {v.rt}
          </text>
          <text x={'204'} y={v.py2} textAnchor={'middle'}>
            {v.pt}
          </text>
        </g>
        <path d={'M140 73H147'} stroke={'#1b2a33'} strokeWidth={'1.5'} fill={'none'} />
        <path d={'M147 48h36v7h-36z'} fill={'#2f6d94'} />
        <path d={'M147 55h36v12h-36z'} fill={'#1b2a33'} />
        <path d={'M147 67h36v28h-36z'} fill={'#aeb8bc'} />
        <path d={'M147 95h36v24h-36z'} fill={'url(#brkBase)'} />
        <g fill={'#1b2a33'} fontSize={'12.5'} fontWeight={'700'}>
          <text x={'147'} y={'41'} fontSize={'13.5'}>
            {v.dpc}
          </text>
          <text x={'188'} y={'56'}>
            {v.dp1}
          </text>
          <text x={'188'} y={'73'}>
            {v.dp2}
          </text>
          <text x={'188'} y={'90'}>
            {v.dp3}
          </text>
          <text x={'188'} y={'112'}>
            {v.dp4}
          </text>
        </g>
        <g fill={'#1b2a33'} fontSize={'13'} fontWeight={'700'}>
          {v.wd.map((q, i0) => (
            <Fragment key={i0}>
              <text x={q.x} y={q.y} textAnchor={q.a}>
                {q.t}
              </text>
            </Fragment>
          ))}
        </g>
      </svg>
      <div style={{ padding: '8px 24px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <span style={{ fontSize: '15.5px', fontWeight: '600', lineHeight: v.slh }}>{v.stL}</span>
        <div style={{ display: 'grid', gridTemplateColumns: '116px 1fr', alignItems: 'center', gap: '8px' }}>
          <strong style={{ fontSize: '16.5px', fontWeight: '700', lineHeight: v.rlh }}>{v.pccL}</strong>
          <div style={{ display: 'flex', gap: '7px' }}>
            {v.pcc.map((o, i0) => (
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
        <button
          type={'button'}
          role={'switch'}
          aria-checked={v.band}
          onClick={v.setBand}
          style={{
            minHeight: '60px',
            border: '0',
            borderRadius: '12px',
            background: '#e6ecee',
            padding: '6px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            textAlign: 'start',
          }}
        >
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: v.rlh }}>
            <strong style={{ fontSize: '17px', fontWeight: '700' }}>{v.bandL}</strong>
            <span style={{ fontSize: '15px', color: '#50626b' }}>{v.bandS}</span>
          </span>
          <span
            style={{
              width: '52px',
              height: '30px',
              borderRadius: '15px',
              background: v.bsw,
              position: 'relative',
              flexShrink: '0',
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: '4px',
                left: v.bx,
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                background: '#ffffff',
              }}
            ></span>
          </span>
        </button>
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
        <span aria-live={'polite'} style={{ fontSize: '16px', lineHeight: v.slh }}>
          {v.zone}
        </span>
      </div>
      <div style={{ marginTop: 'auto', padding: '8px 24px 18px', display: 'grid' }}>
        <a
          href={'#/Water'}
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
