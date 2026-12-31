import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import { ITEMS, D, L, WORKS, FQ, F, ON, Shared } from '../engine/calculator.js';

class PageLogic extends Shared {
  state = { k: 0 };
  renderVals() {
    const u = D.lang === 'ur',
      i = this.state.k,
      key = ['c', 's', 'b', 'k', 't'][i],
      it = ITEMS[[0, 1, 2, 4, 3][i]],
      W = WORKS().filter((w) => w[key] > (i === 4 ? 0.0005 : 0.5)),
      tt = W.reduce((a, w) => a + w[key], 0),
      mx = Math.max(...W.map((w) => w[key]), 0.001);
    return {
      ...this.base(),
      rlh: u ? 1.5 : 1.25,
      title: L('Where is it used?', 'یہ کہاں لگتا ہے؟'),
      tot:
        i === 3
          ? F(tt) + L(' bricks', ' اینٹیں')
          : FQ(tt, it[5]) + ' ' + L(it[5] + ' of ' + it[3].toLowerCase(), it[6] + ' ' + it[4]),
      tabs: [0, 1, 2, 4, 3].map((x, n) => ({
        n: L(ITEMS[x][3], ITEMS[x][4]),
        ...ON(n === i),
        pick: () => this.setState({ k: n }),
      })),
      gd: u ? 'to left' : 'to right',
      tint: ['#ced7da', '#f6dfa4', '#cbd4d8', '#efc2b5', '#bcd6e5'][i],
      h1L: L('Work', 'کام'),
      h2L: i === 4 ? L('Bars', 'سریا') : L('Mix', 'نسبت'),
      h3L: L(it[5][0].toUpperCase() + it[5].slice(1), it[6]),
      rows: W.map((w) => ({
        go: () =>
          this.put({
            from: 'Uses',
            item: {
              pf: 0,
              sf: 0,
              s2: 0,
              bf: 0,
              pl: 1,
              tb: 1,
              dp: 3,
              b9: 2,
              b4: 2,
              bp: 2,
              ps: 2,
              bd: 3,
              cl: 4,
              ft: 4,
              bm: 5,
              sl: 6,
              sr: 7,
            }[w.id],
          }),
        n: L(w.en, w.ur),
        m: i === 4 ? w.bar : w.mix,
        q: FQ(w[key], it[5]),
        w: ((w[key] / mx) * 100).toFixed(0) + '%',
      })),
    };
  }
}

export default function Uses() {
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
      <strong style={{ padding: '0 24px', fontSize: '22px', fontWeight: '800', lineHeight: '1.35' }}>
        {v.tot}
      </strong>
      <div style={{ padding: '8px 24px 0', display: 'flex', gap: '6px' }}>
        {v.tabs.map((o, i0) => (
          <Fragment key={i0}>
            <button
              type={'button'}
              onClick={o.pick}
              aria-pressed={o.on}
              style={{
                flex: '1 1 auto',
                minHeight: '44px',
                borderRadius: '10px',
                border: `2px solid ${o.bd}`,
                background: o.bg,
                color: o.fg,
                fontSize: '15px',
                fontWeight: '700',
                padding: '0 3px',
                lineHeight: v.nlh,
                whiteSpace: 'nowrap',
              }}
            >
              {o.n}
            </button>
          </Fragment>
        ))}
      </div>
      <div
        style={{
          padding: '8px 24px 2px',
          display: 'grid',
          gridTemplateColumns: '1fr 62px 80px',
          fontSize: '14.5px',
          fontWeight: '600',
          color: '#50626b',
          lineHeight: v.rlh,
        }}
      >
        <span>{v.h1L}</span>
        <span style={{ textAlign: 'center' }}>{v.h2L}</span>
        <span style={{ textAlign: 'end' }}>{v.h3L}</span>
      </div>
      <div style={{ padding: '0 24px' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <div
              style={{
                height: '31px',
                boxSizing: 'border-box',
                borderBottom: '1.5px solid #ffffff',
                background: `linear-gradient(${v.gd}, ${v.tint} ${r.w}, #f4f7f8 ${r.w})`,
                padding: '0 8px',
                display: 'grid',
                gridTemplateColumns: '1fr 58px 72px',
                alignItems: 'center',
                fontSize: '15.5px',
                lineHeight: v.rlh,
              }}
            >
              <a
                href={'#/Tank'}
                onClick={r.go}
                style={{
                  fontWeight: '700',
                  whiteSpace: 'nowrap',
                  color: '#1b2a33',
                  textUnderlineOffset: '3px',
                }}
              >
                {r.n}
              </a>
              <span dir={'ltr'} style={{ textAlign: 'center' }}>
                {r.m}
              </span>
              <strong style={{ fontWeight: '800', textAlign: 'end' }}>{r.q}</strong>
            </div>
          </Fragment>
        ))}
      </div>
      <BottomNav v={v} current="Cost" />
    </div>
  );
}
