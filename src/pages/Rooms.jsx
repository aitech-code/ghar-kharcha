import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import {
  TOCITY,
  D,
  L,
  PICKR,
  ROOM0,
  CHANGED,
  PORCH,
  AREA,
  MUM,
  TOTAL,
  PKR,
  F,
  ON,
  Shared,
} from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      lim = (k, v, a, b) => this.put({ [k]: Math.max(a, Math.min(b, v)) });
    const Z = (n, w, d, k, a, b) => ({
      n,
      w: D[w],
      d: D[d],
      zv: 'visible',
      setW: (e) => this.put({ [w]: e.target.value }),
      setD: (e) => this.put({ [d]: e.target.value }),
      wl: n + ' ' + L('width in feet', 'چوڑائی'),
      dl: n + ' ' + L('length in feet', 'لمبائی'),
      sv: k ? 'visible' : 'hidden',
      c: k ? D[k] : 1,
      ll: L('Fewer: ', 'کم: ') + n,
      ml: L('More: ', 'زیادہ: ') + n,
      less: () => k && lim(k, D[k] - 1, a, b),
      more: () => k && lim(k, D[k] + 1, a, b),
    });
    const ver = {
      ...Z(L('Verandah width, ft', 'برآمدہ، چوڑائی فٹ'), 'vd', 'vd'),
      zv: 'hidden',
      sv: 'visible',
      c: D.vd,
      less: () => this.put({ vd: +D.vd > 4 ? +D.vd - 1 : 0 }),
      more: () => this.put({ vd: +D.vd < 4 ? 4 : Math.min(12, +D.vd + 1) }),
    };
    return {
      ...this.base(),
      upL: L('Upload a PDF plan', 'PDF نقشہ اپ لوڈ'),
      rstL: this.state.old ? L('Undo', 'واپس') : L('Reset', 'صاف کریں'),
      rstA: this.state.old
        ? L('Bring my rooms back', 'پرانے کمرے واپس لائیں')
        : L('Clear the old plan and start again', 'پرانا نقشہ صاف کریں'),
      rstOff: !this.state.old && !CHANGED(),
      rstO: this.state.old || CHANGED() ? 1 : 0.45,
      rst: () => {
        const o = this.state.old;
        if (o) {
          this.setState({ old: null });
          this.put(o);
        } else if (CHANGED()) {
          this.setState({ old: PICKR(D) });
          this.put(ROOM0());
        }
      },
      rlh: u ? 1.5 : 1.1,
      slh: u ? 1.6 : 1.3,
      city: [L('Peshawar', 'پشاور'), L('Lahore', 'لاہور'), L('Islamabad', 'اسلام آباد')].map((n, i) => ({
        n,
        ...ON(D.city === i),
        pick: () => this.put(TOCITY(i)),
      })),
      ctL: L('City', 'شہر'),
      title: L('Your house', 'آپ کا گھر'),
      stL: L('Floors', 'منزلیں'),
      typG: D.lay ? 'none' : 'grid',
      typD: D.lay ? 'none' : 'block',
      layG: D.lay ? 'grid' : 'none',
      layC: D.lay && D.lay.f.length > 1 ? 'minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
      fls: !D.lay
        ? []
        : D.lay.f.map((a, i) => ({
            n: i ? L('First floor', 'فرسٹ فلور') : L('Ground floor', 'گراؤنڈ فلور'),
            r: a
              .filter((q) => q.n || q.s)
              .sort((x, y) => {
                const o = [
                  'bed',
                  'bath',
                  'kitchen',
                  'lounge',
                  'drawing',
                  'spare',
                  'store',
                  'passage',
                  'stair',
                  'verandah',
                  'porch',
                ];
                return o.indexOf(x.k) - o.indexOf(y.k) || (x.n < y.n ? -1 : 1);
              })
              .map((q) => ({
                n: u
                  ? {
                      bed: 'سونے کا کمرہ',
                      bath: 'باتھ',
                      kitchen: 'کچن',
                      lounge: 'لاؤنج',
                      drawing: 'بیٹھک',
                      stair: 'سیڑھی',
                      store: 'سٹور',
                      spare: 'اضافی کمرہ',
                      verandah: 'برآمدہ',
                      porch: 'پورچ',
                      passage: 'راستہ',
                    }[q.k]
                  : q.n,
                s: q.s ? q.s[0] + ' × ' + q.s[1] : Math.round(q.w) + ' × ' + Math.round(q.d),
              })),
          })),
      st: D.lay
        ? [
            {
              n:
                D.st > 1
                  ? L('Both floors, from your plan', 'دونوں، آپ کے نقشے سے')
                  : L('Ground, from your plan', 'گراؤنڈ، آپ کے نقشے سے'),
              ...ON(true),
              pick: () => {},
            },
          ]
        : [1, 2].map((n) => ({
            n: n > 1 ? L('Ground + first', 'گراؤنڈ + فرسٹ') : L('Ground only', 'صرف گراؤنڈ'),
            ...ON(D.st === n),
            pick: () => this.put({ st: n }),
          })),
      finL: L('Finish', 'فنشنگ'),
      fin: [L('Economy', 'سادہ'), L('Standard', 'درمیانی'), L('Premium', 'اعلیٰ')].map((n, i) => ({
        n,
        ...ON(D.fin === i),
        pick: () => this.put({ fin: i }),
      })),
      cntL: L('How many', 'تعداد'),
      sizeL: L('Size in feet', 'سائز، فٹ'),
      rows: [
        Z(L('Bedrooms', 'سونے کے کمرے'), 'bw', 'bd', 'bn', 1, 3),
        Z(L('Attached baths', 'اٹیچ باتھ'), 'tw', 'td', 'tn', 0, 3),
        Z(L('Kitchen', 'کچن'), 'kw', 'kd'),
        Z(L('TV lounge', 'ٹی وی لاؤنج'), 'lw', 'ld'),
        Z(L('Drawing room', 'بیٹھک'), 'dw', 'dd', 'dr', 0, 1),
        Z(L('Car porch', 'کار پورچ'), 'pw', 'pd', 'cp', 0, 1),
        ver,
      ],
      note: D.lay
        ? L(
            'Copied from your PDF. Press Reset to type rooms yourself. A ' +
              F(MUM()) +
              ' sq ft mumty is added.',
            'آپ کی PDF سے نقل۔ خود لکھنے کے لیے صاف کریں۔ ' + F(MUM()) + ' مربع فٹ ممٹی شامل ہے۔',
          )
        : D.st > 1
          ? L(
              'Same rooms upstairs, and a ' + F(MUM()) + ' sq ft mumty.',
              'اوپر بھی یہی کمرے، ساتھ ' + F(MUM()) + ' مربع فٹ ممٹی۔',
            )
          : L(
              'Stairs and a ' + F(MUM()) + ' sq ft mumty are added.',
              'سیڑھی اور ' + F(MUM()) + ' مربع فٹ ممٹی شامل ہے۔',
            ),
      area: F(AREA()) + ' ' + L('sq ft', 'مربع فٹ') + (PORCH() ? L(' + porch', ' + پورچ') : ''),
      total: PKR(TOTAL()),
      next: L('See the plan', 'نقشہ دیکھیں'),
    };
  }
}

export default function Rooms() {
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
      <TopBar v={v} back="" />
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
      <div
        style={{
          margin: '6px 24px 0',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 92px',
          gap: '8px',
        }}
      >
        <a
          href={'#/Upload'}
          style={{
            minHeight: '44px',
            borderRadius: '10px',
            background: '#f7c948',
            color: '#1b2a33',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '16.5px',
            fontWeight: '700',
            textDecoration: 'none',
            lineHeight: v.nlh,
          }}
        >
          <svg
            viewBox={'0 0 24 24'}
            width={'22'}
            height={'22'}
            aria-hidden={'true'}
            fill={'none'}
            stroke={'currentColor'}
            strokeWidth={'2.2'}
            strokeLinecap={'round'}
            strokeLinejoin={'round'}
          >
            <path d={'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4'} />
          </svg>
          {v.upL}
        </a>
        <button
          type={'button'}
          onClick={v.rst}
          disabled={v.rstOff}
          aria-label={v.rstA}
          style={{
            minHeight: '44px',
            border: '2px solid #1b2a33',
            borderRadius: '10px',
            background: '#ffffff',
            color: '#1b2a33',
            fontSize: '16.5px',
            fontWeight: '700',
            padding: '0',
            lineHeight: v.nlh,
            opacity: v.rstO,
          }}
        >
          {v.rstL}
        </button>
      </div>
      <div
        style={{
          padding: '7px 24px 0',
          display: 'grid',
          gridTemplateColumns: '64px 1fr',
          alignItems: 'center',
          gap: '6px 8px',
        }}
      >
        <strong style={{ fontSize: '17px', fontWeight: '700' }}>{v.ctL}</strong>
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
        <strong style={{ fontSize: '17px', fontWeight: '700' }}>{v.stL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.st.map((o, i0) => (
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
        <strong style={{ fontSize: '17px', fontWeight: '700' }}>{v.finL}</strong>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.fin.map((o, i0) => (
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
          marginTop: '6px',
          padding: '0 24px',
          display: v.typG,
          gridTemplateColumns: '1fr 118px 116px',
          gap: '8px',
          fontSize: '15px',
          color: '#50626b',
        }}
      >
        <span></span>
        <span style={{ textAlign: 'center' }}>{v.cntL}</span>
        <span style={{ textAlign: 'center' }}>{v.sizeL}</span>
      </div>
      <div style={{ display: v.layG, padding: '10px 24px 0', gridTemplateColumns: v.layC, gap: '0 18px' }}>
        {v.fls.map((f, i0) => (
          <Fragment key={i0}>
            <div>
              <strong style={{ fontSize: '16px', fontWeight: '800', lineHeight: v.slh }}>{f.n}</strong>
              {f.r.map((r, i1) => (
                <Fragment key={i1}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0, 1fr) auto',
                      gap: '6px',
                      alignItems: 'center',
                      minHeight: '31px',
                      borderBottom: '1.5px solid #d5dee1',
                      fontSize: '14px',
                      lineHeight: '1.15',
                    }}
                  >
                    <span style={{ fontWeight: '600' }}>{r.n}</span>
                    <span dir={'ltr'} style={{ whiteSpace: 'nowrap', color: '#50626b' }}>
                      {r.s}
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </Fragment>
        ))}
      </div>
      <div style={{ display: v.typD, padding: '0 24px' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 118px 116px',
                gap: '8px',
                alignItems: 'center',
                minHeight: '51px',
                borderBottom: '1.5px solid #d5dee1',
              }}
            >
              <strong style={{ fontSize: '17px', fontWeight: '700', lineHeight: v.rlh }}>{r.n}</strong>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  visibility: r.sv,
                }}
              >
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
                <strong style={{ fontSize: '21px', fontWeight: '800', lineHeight: '1' }}>{r.c}</strong>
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
              </span>
              <span
                dir={'ltr'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  visibility: r.zv,
                }}
              >
                <input
                  type={'number'}
                  min={'3'}
                  max={'40'}
                  inputMode={'numeric'}
                  value={r.w}
                  onChange={r.setW}
                  aria-label={r.wl}
                  style={{
                    width: '50px',
                    height: '46px',
                    boxSizing: 'border-box',
                    border: '2px solid #8a9ba2',
                    borderRadius: '9px',
                    fontSize: '18px',
                    fontWeight: '600',
                    textAlign: 'center',
                    padding: '0',
                    background: '#ffffff',
                  }}
                />
                <span aria-hidden={'true'} style={{ fontSize: '16px' }}>
                  ×
                </span>
                <input
                  type={'number'}
                  min={'3'}
                  max={'40'}
                  inputMode={'numeric'}
                  value={r.d}
                  onChange={r.setD}
                  aria-label={r.dl}
                  style={{
                    width: '50px',
                    height: '46px',
                    boxSizing: 'border-box',
                    border: '2px solid #8a9ba2',
                    borderRadius: '9px',
                    fontSize: '18px',
                    fontWeight: '600',
                    textAlign: 'center',
                    padding: '0',
                    background: '#ffffff',
                  }}
                />
              </span>
            </div>
          </Fragment>
        ))}
      </div>
      <div style={{ padding: '8px 24px 0', fontSize: '15.5px', lineHeight: v.slh, color: '#50626b' }}>
        {v.note}
      </div>
      <div
        style={{
          marginTop: 'auto',
          padding: '8px 24px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <div
          aria-live={'polite'}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}
        >
          <span style={{ fontSize: '15.5px', whiteSpace: 'nowrap' }}>{v.area}</span>
          <strong style={{ fontSize: '22.5px', fontWeight: '800', lineHeight: '1.4', whiteSpace: 'nowrap' }}>
            {v.total}
          </strong>
        </div>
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
