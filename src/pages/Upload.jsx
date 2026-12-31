import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import { FIRST, D, L, PICKR, ROOM0, CHANGED, Shared } from '../engine/calculator.js';
import { PDFTEXT, READ, SAMPLE } from '../engine/planReader.js';

class PageLogic extends Shared {
  state = { s: 0 };
  renderVals() {
    const u = D.lang === 'ur',
      st = this.state.s,
      f = this.state.f,
      ok = st === 2,
      X = (a) => a[0] + ' × ' + a[1],
      COL = (n) => {
        const g = f && f.col;
        const need = f && (f.ver || f.porch);
        return {
          n,
          q: g || (need ? '+' : 0),
          s: '',
          t: g
            ? L('Read from the plan', 'نقشے سے پڑھا')
            : need
              ? L('Added to hold the slab', 'چھت کے سہارے کے لیے شامل')
              : L('Not on the plan', 'نقشے میں نہیں'),
          c: g ? '#1f7355' : need ? '#a8321c' : '#50626b',
        };
      },
      row = (n, k, cn, sz) => {
        const g = f && f[k];
        return {
          n,
          q: k === 'st' ? (f ? f.st : 1) : g ? g.n : cn ? 0 : '–',
          s:
            k === 'st'
              ? ''
              : k === 'ver'
                ? g
                  ? (g.s ? g.s[0] : 6) + ' ft'
                  : ''
                : g
                  ? X(g.s || sz)
                  : cn
                    ? ''
                    : X(sz),
          t:
            g && k !== 'st' && !g.s
              ? L('No size on it, using ours', 'سائز نہیں، ہمارا لیا')
              : (k === 'st' ? f && f.stf : g)
                ? L('Read from the plan', 'نقشے سے پڑھا')
                : cn
                  ? L('Not on the plan', 'نقشے میں نہیں')
                  : L('Not found, using our size', 'نہیں ملا، ہمارا سائز'),
          c: (k === 'st' ? f && f.stf : g) ? '#1f7355' : cn ? '#50626b' : '#a8321c',
        };
      };
    const done = (T) => {
      const r = READ(T);
      this.setState(r.hits ? { s: 2, f: r, sm: 0 } : { s: 3 });
    };
    return {
      ...this.base(),
      rlh: u ? 1.6 : 1.25,
      slh: u ? 1.7 : 1.35,
      title: ok
        ? L('Check what we read', 'پڑھا ہوا چیک کریں')
        : L('Upload your plan', 'اپنا نقشہ اپ لوڈ کریں'),
      sub: ok
        ? this.state.sm
          ? L('This is a sample plan. Sizes in feet.', 'یہ نمونے کا نقشہ ہے، سائز فٹ میں')
          : L('From your PDF. Sizes in feet.', 'آپ کی PDF سے، سائز فٹ میں')
        : L('We’ll fill in the rooms and sizes for you.', 'کمرے اور سائز خود بھر جائیں گے۔'),
      d0: ok ? 'none' : 'flex',
      d1: ok ? 'flex' : 'none',
      d1g: ok ? 'grid' : 'none',
      pickL: st === 1 ? L('Reading the plan…', 'نقشہ پڑھا جا رہا ہے…') : L('Choose the PDF', 'PDF چنیں'),
      pickS: L('Room names and sizes must be written on it.', 'نقشے پر کمروں کے نام اور سائز لکھے ہوں۔'),
      mc: st > 2 ? '#a8321c' : '#50626b',
      msg:
        st === 3
          ? L(
              'We couldn’t find room names and sizes. If it’s a scan or photo, type the rooms yourself for now.',
              'کمروں کے نام اور سائز نہیں ملے۔ اگر یہ تصویر یا سکین ہے تو ابھی خود لکھیں۔',
            )
          : st === 4
            ? L(
                'The PDF didn’t open. Check your internet and try again.',
                'PDF نہیں کھلی۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔',
              )
            : L('The file stays on your phone.', 'فائل آپ کے فون میں ہی رہتی ہے۔'),
      choose: (e) => {
        const q = e.target.files && e.target.files[0];
        if (!q) return;
        this.setState({ s: 1, nm: q.name, old: null });
        PDFTEXT(q).then(done, () => this.setState({ s: 4 }));
        e.target.value = '';
      },
      oldD: this.state.old || CHANGED() ? 'flex' : 'none',
      oldL: this.state.old
        ? L('Old plan cleared. Choose the new PDF.', 'پرانا نقشہ صاف ہو گیا۔ نئی PDF چنیں۔')
        : D.pf
          ? L('Plan in use: ', 'موجودہ نقشہ: ') + '⁨' + D.pf + '⁩'
          : L('Your earlier rooms are still in use.', 'آپ کے پہلے والے کمرے ابھی لگے ہیں۔'),
      clrL: this.state.old
        ? L('Undo, bring it back', 'واپس لائیں')
        : L('Clear the old plan', 'پرانا نقشہ صاف کریں'),
      clr: () => {
        const o = this.state.old;
        if (o) {
          this.setState({ old: null });
          this.put(o);
        } else {
          this.setState({ old: PICKR(D) });
          this.put(ROOM0());
        }
      },
      samL: L('Try it with a sample plan', 'نمونے کے نقشے سے دیکھیں'),
      sample: () => {
        this.setState({ s: 2, f: READ(SAMPLE), sm: 1, nm: L('sample plan', 'نمونے کا نقشہ') });
      },
      again: () => this.setState({ s: 0 }),
      againL: L('Another file', 'دوسری فائل'),
      useL: L('Use these rooms', 'یہی کمرے لیں'),
      use: () => {
        if (f) this.put({ ...ROOM0(), ...f.put, pf: this.state.nm || '' });
      },
      rmL: L('Room', 'کمرہ'),
      cnL: L('Count', 'تعداد'),
      szL: L('Size', 'سائز'),
      rows: [
        row(L('Floors', 'منزلیں'), 'st'),
        row(L('Bedrooms', 'سونے کے کمرے'), 'bed', 0, [FIRST.bw, FIRST.bd]),
        row(L('Baths', 'باتھ'), 'bath', 1, [FIRST.tw, FIRST.td]),
        row(L('Kitchen', 'کچن'), 'kitchen', 0, [FIRST.kw, FIRST.kd]),
        row(L('TV lounge', 'ٹی وی لاؤنج'), 'lounge', 0, [FIRST.lw, FIRST.ld]),
        row(L('Drawing room', 'بیٹھک'), 'drawing', 1, [FIRST.dw, FIRST.dd]),
        row(L('Car porch', 'کار پورچ'), 'porch', 1, [FIRST.pw, FIRST.pd]),
        row(L('Verandah', 'برآمدہ'), 'ver', 1),
        ...(f && f.lay && f.more
          ? [
              {
                n: L('Stores, passages, other', 'سٹور، راستے، دیگر'),
                q: f.more,
                s: '',
                t: L('Read from the plan', 'نقشے سے پڑھا'),
                c: '#1f7355',
              },
            ]
          : []),
        COL(L('Columns', 'کالم')),
      ].filter((r) => !(f && f.lay) || r.q),
      note:
        ok && f.lay
          ? L(
              'We copied the walls and rooms of ' +
                (f.st > 1 ? 'both floors' : 'the floor') +
                ' from your plan. See it on the next pages.',
              'ہم نے ' + (f.st > 1 ? 'دونوں منزلوں' : 'نقشے') + ' کی دیواریں اور کمرے ویسے ہی لے لیے۔',
            )
          : ok
            ? L('We couldn’t copy the layout, only the sizes. ', 'نقشے کی ترتیب نہیں ملی، صرف سائز ملے۔ ') +
              L(
                'Verandah and porch are added only if your plan shows them, always with columns. The app uses its own typical plan, so wall lengths can differ.',
                'برآمدہ اور پورچ صرف نقشے میں ہوں تو شامل ہوں گے، کالم کے ساتھ۔ ایپ یہ کمرے اپنے عام نقشے میں رکھتی ہے، اس لیے دیواریں کچھ مختلف ہو سکتی ہیں۔',
              )
            : L(
                'It works with a PDF saved from AutoCAD or similar software.',
                'AutoCAD یا ایسے سافٹ ویئر سے بنی PDF ٹھیک رہے گی۔',
              ),
    };
  }
}

export default function Upload() {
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
      <TopBar v={v} back="Rooms" />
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
      <div style={{ padding: '14px 24px 0', display: v.d0, flexDirection: 'column', gap: '12px' }}>
        <label
          style={{
            position: 'relative',
            height: '236px',
            border: '3px dashed #8a9ba2',
            borderRadius: '18px',
            background: '#eef3f4',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            textAlign: 'center',
            cursor: 'pointer',
          }}
        >
          <svg
            viewBox={'0 0 64 64'}
            width={'84'}
            height={'84'}
            aria-hidden={'true'}
            fill={'none'}
            stroke={'#a8321c'}
            strokeWidth={'3'}
            strokeLinejoin={'round'}
          >
            <path d={'M12 6h28l12 12v40H12z'} fill={'#ffffff'} />
            <path d={'M40 6v12h12M20 28h24v22H20zM32 28v10h12M20 40h7'} />
          </svg>
          <strong style={{ fontSize: '20px', fontWeight: '800', lineHeight: v.rlh }}>{v.pickL}</strong>
          <span style={{ fontSize: '15.5px', color: '#50626b', lineHeight: v.rlh }}>{v.pickS}</span>
          <input
            type={'file'}
            accept={'application/pdf,.pdf'}
            onChange={v.choose}
            aria-label={v.pickL}
            style={{
              position: 'absolute',
              inset: '0',
              width: '100%',
              height: '100%',
              opacity: '0',
              cursor: 'pointer',
            }}
          />
        </label>
        <span
          aria-live={'polite'}
          style={{ fontSize: '16.5px', lineHeight: v.slh, fontWeight: '600', color: v.mc }}
        >
          {v.msg}
        </span>
        <button
          type={'button'}
          onClick={v.sample}
          style={{
            minHeight: '52px',
            border: '2px solid #1b2a33',
            borderRadius: '12px',
            background: '#ffffff',
            fontSize: '17px',
            fontWeight: '700',
            lineHeight: v.nlh,
          }}
        >
          {v.samL}
        </button>
        <div
          style={{
            display: v.oldD,
            borderRadius: '12px',
            background: '#ffd9d0',
            padding: '12px 16px',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <strong
            aria-live={'polite'}
            style={{ fontSize: '16.5px', fontWeight: '700', lineHeight: v.slh, overflowWrap: 'anywhere' }}
          >
            {v.oldL}
          </strong>
          <button
            type={'button'}
            onClick={v.clr}
            style={{
              minHeight: '48px',
              border: '2px solid #1b2a33',
              borderRadius: '12px',
              background: '#ffffff',
              color: '#1b2a33',
              fontSize: '17px',
              fontWeight: '700',
              lineHeight: v.nlh,
            }}
          >
            {v.clrL}
          </button>
        </div>
      </div>
      <div style={{ padding: '10px 24px 0', display: v.d1, flexDirection: 'column' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 50px 92px',
            gap: '8px',
            fontSize: '15px',
            fontWeight: '600',
            color: '#50626b',
            lineHeight: v.rlh,
          }}
        >
          <span>{v.rmL}</span>
          <span style={{ textAlign: 'center' }}>{v.cnL}</span>
          <span style={{ textAlign: 'end' }}>{v.szL}</span>
        </div>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) 50px 92px',
                gap: '8px',
                alignItems: 'center',
                minHeight: '52px',
                borderBottom: '1.5px solid #d5dee1',
                lineHeight: v.rlh,
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column' }}>
                <strong style={{ fontSize: '17px', fontWeight: '700' }}>{r.n}</strong>
                <span style={{ fontSize: '14.5px', fontWeight: '600', color: r.c }}>{r.t}</span>
              </span>
              <strong style={{ fontSize: '19px', fontWeight: '800', textAlign: 'center' }}>{r.q}</strong>
              <strong dir={'ltr'} style={{ fontSize: '18px', fontWeight: '700', textAlign: 'end' }}>
                {r.s}
              </strong>
            </div>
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
        <span style={{ fontSize: '15.5px', lineHeight: v.slh, color: '#50626b' }}>{v.note}</span>
        <div style={{ display: v.d1g, gridTemplateColumns: '1fr 1.5fr', gap: '10px' }}>
          <button
            type={'button'}
            onClick={v.again}
            style={{
              minHeight: '56px',
              border: '2px solid #1b2a33',
              borderRadius: '12px',
              background: '#ffffff',
              fontSize: '17px',
              fontWeight: '700',
              lineHeight: v.nlh,
            }}
          >
            {v.againL}
          </button>
          <a
            href={'#/Rooms'}
            onClick={v.use}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '56px',
              borderRadius: '12px',
              background: '#a8321c',
              color: '#ffffff',
              fontSize: '18px',
              fontWeight: '700',
              textDecoration: 'none',
              lineHeight: v.nlh,
            }}
          >
            {v.useL}
          </a>
        </div>
      </div>
    </div>
  );
}
