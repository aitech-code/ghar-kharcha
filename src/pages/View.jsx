import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import { D, L, ON, Shared } from '../engine/calculator.js';
import { DRAW, STL, SAVEF } from '../engine/report.js';

class PageLogic extends Shared {
  state = { in: 0, a: 32, s: 0 };
  renderVals() {
    const u = D.lang === 'ur',
      i = this.state.in,
      d = DRAW(i, this.state.a, 374, 374),
      NM = {
        bed: L('Bedroom', 'سونے کا کمرہ'),
        lounge: L('TV lounge', 'لاؤنج'),
        drawing: L('Drawing', 'بیٹھک'),
        kitchen: L('Kitchen', 'کچن'),
        stair: L('Stairs', 'سیڑھی'),
        verandah: L('Verandah', 'برآمدہ'),
        porch: L('Car porch', 'کار پورچ'),
        spare: L('Room', 'کمرہ'),
        bath: '',
      },
      sh = (t) =>
        t
          .split(' ')
          .map((q) =>
            q
              .split(',')
              .map((v) => (+v + 8).toFixed(1))
              .join(','),
          )
          .join(' ');
    return {
      ...this.base(),
      slh: u ? 1.7 : 1.3,
      title: L('See it in 3D', '3D میں دیکھیں'),
      sub: L('Drag the house to rotate it.', 'گھر کو گھمانے کے لیے انگلی چلائیں۔'),
      alt: L('3D view of the house made from your rooms', 'آپ کے کمروں سے بنا 3D گھر'),
      md: (D.lay && D.st > 1
        ? [L('Outside', 'باہر'), L('Ground', 'گراؤنڈ'), L('First', 'فرسٹ')]
        : [L('Outside', 'باہر'), L('Inside', 'اندر')]
      ).map((n, k) => ({ n, ...ON(i === k), pick: () => this.setState({ in: k }) })),
      sky: i ? '#eef3f4' : '#cfe3ea',
      fc: d.f.map((q) => ({ d: sh(q.d), c: q.c })),
      lb: d.lb.map((q) => ({
        x: +q.x + 8,
        y: +q.y + 8,
        n:
          D.lay && !u && q.n && q.k !== 'bath' && q.n.split('/')[0].trim().length < 15
            ? q.n.split('/')[0].trim()
            : NM[q.k],
      })),
      down: (e) => {
        this.px = e.clientX;
      },
      move: (e) => {
        if (this.px == null) return;
        const m = e.clientX - this.px;
        if (Math.abs(m) < 3) return;
        this.px = e.clientX;
        this.setState({ a: Math.round((this.state.a - m * 0.6 + 720) % 360) });
      },
      up: () => {
        this.px = null;
      },
      turnL: L('Rotate', 'گھمائیں'),
      ang: this.state.a,
      turn: (e) => this.setState({ a: +e.target.value }),
      note: L(
        'The 3D file opens in SketchUp or Blender. Furniture isn’t in the cost.',
        '3D فائل SketchUp یا Blender میں کھلتی ہے۔ فرنیچر خرچے میں شامل نہیں۔',
      ),
      saveL:
        this.state.s === 1
          ? L('File ready', 'فائل تیار ہے')
          : this.state.s === 2
            ? L('Couldn’t save', 'محفوظ نہیں ہوا')
            : L('Save 3D file', '3D فائل'),
      save: () => this.setState({ s: SAVEF('House model.stl', STL(), 'model/stl') ? 1 : 2 }),
      next: L('Foundation', 'بنیاد'),
    };
  }
}

export default function View() {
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
      <div style={{ padding: '8px 24px 0' }}>
        <div style={{ display: 'flex', gap: '7px' }}>
          {v.md.map((o, i0) => (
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
      <svg
        direction={'ltr'}
        viewBox={'0 0 390 390'}
        width={'100%'}
        role={'img'}
        aria-label={v.alt}
        onPointerDown={v.down}
        onPointerMove={v.move}
        onPointerUp={v.up}
        onPointerLeave={v.up}
        style={{
          display: 'block',
          marginTop: '8px',
          background: v.sky,
          flexShrink: '0',
          touchAction: 'pan-y',
          cursor: 'grab',
        }}
      >
        {v.fc.map((q, i0) => (
          <Fragment key={i0}>
            <polygon points={q.d} fill={q.c} stroke={q.c} strokeWidth={'0.5'} strokeLinejoin={'round'} />
          </Fragment>
        ))}
        {v.lb.map((q, i0) => (
          <Fragment key={i0}>
            <text x={q.x} y={q.y} fontSize={'13'} fontWeight={'700'} textAnchor={'middle'} fill={'#1b2a33'}>
              {q.n}
            </text>
          </Fragment>
        ))}
      </svg>
      <label
        style={{
          padding: '12px 24px 0',
          display: 'grid',
          gridTemplateColumns: 'auto 1fr',
          gap: '14px',
          alignItems: 'center',
          fontSize: '17px',
          fontWeight: '600',
        }}
      >
        <span>{v.turnL}</span>
        <input
          type={'range'}
          min={'0'}
          max={'359'}
          step={'1'}
          value={v.ang}
          onChange={v.turn}
          style={{ width: '100%', height: '40px', margin: '0' }}
        />
      </label>
      <span style={{ padding: '2px 24px 0', fontSize: '15.5px', lineHeight: v.slh, color: '#50626b' }}>
        {v.note}
      </span>
      <div
        style={{
          marginTop: 'auto',
          padding: '8px 24px 18px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
        }}
      >
        <button
          type={'button'}
          onClick={v.save}
          style={{
            minHeight: '56px',
            border: '2px solid #1b2a33',
            borderRadius: '12px',
            background: '#ffffff',
            fontSize: '18px',
            fontWeight: '700',
            lineHeight: v.nlh,
          }}
        >
          {v.saveL}
        </button>
        <a
          href={'#/Base'}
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
