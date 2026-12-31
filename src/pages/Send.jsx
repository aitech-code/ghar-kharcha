import { Fragment } from 'react';
import { usePage } from '../usePage';
import BottomNav from '../components/BottomNav';
import TopBar from '../components/TopBar';
import {
  ITEMS,
  FIN,
  D,
  L,
  AREA,
  PRICES,
  DAY,
  COST,
  GREY,
  FITEM,
  FINISH,
  NPL,
  WTR,
  GATE,
  UTANK,
  BWC,
  CONN,
  KEEP,
  TOTAL,
  PKR,
  N,
  RS,
  F,
  Shared,
} from '../engine/calculator.js';
import { SAVEF, PDF } from '../engine/report.js';

class PageLogic extends Shared {
  state = { c: 0, p: 0 };
  renderVals() {
    const u = D.lang === 'ur',
      g = GREY(),
      f = FINISH(),
      top = '2px solid #1b2a33',
      li = (n, v) => ({ n, v: N(v), b: 400, t: '0', lh: u ? 1.13 : 1.2 });
    const rows = [
      { n: L('Grey structure', 'گرے سٹرکچر'), v: N(g), b: 800, t: top, lh: u ? 1.4 : 1.3 },
      ...ITEMS.map((i) => li(L(i[3], i[4]), COST(i))),
      li(L('Underground water tank', 'زیرِ زمین پانی کا ٹینک'), UTANK()),
      li(D.bdy ? L('Boundary wall, open floor', 'چار دیواری، کھلا فرش') : L('Open floor', 'کھلا فرش'), BWC()),
      { n: L('Finishing', 'فنشنگ'), v: N(f), b: 800, t: top, lh: u ? 1.4 : 1.3 },
      ...FIN.map((x) => li(L(x[2], x[3]), FITEM(x))),
      li(
        D.rt
          ? L('Overhead RCC tank', 'چھت کا RCC ٹینک')
          : L(NPL() > 1 ? 'Overhead plastic tanks' : 'Overhead plastic tank', 'چھت کے پلاسٹک ٹینک'),
        WTR()[1],
      ),
      li(L('Water motor and pipe', 'پانی کی موٹر اور پائپ'), WTR()[2]),
      ...(D.bdy ? [li(L('Main gate', 'مین گیٹ'), GATE())] : []),
      {
        n: L('Sewer, water, gas joining', 'سیوریج، پانی، گیس کنکشن'),
        v: N(CONN()),
        b: 800,
        t: top,
        lh: u ? 1.4 : 1.3,
      },
      { n: L('Safety money, 10%', 'ہنگامی رقم، 10%'), v: N(KEEP()), b: 800, t: top, lh: u ? 1.4 : 1.3 },
      { n: L('Total', 'کل'), v: RS(TOTAL()), b: 800, t: top, lh: u ? 1.4 : 1.3 },
    ];
    const line =
        F(AREA()) +
        L(' sq ft, ', ' مربع فٹ، ') +
        (D.st > 1 ? L('ground + first floor, ', 'گراؤنڈ + فرسٹ، ') : L('ground floor, ', 'گراؤنڈ فلور، ')) +
        [L('economy', 'سادہ'), L('standard', 'درمیانی'), L('premium', 'اعلیٰ'), L('my rate', 'اپنا ریٹ')][
          D.fin
        ],
      head = L('House cost estimate', 'گھر کی لاگت کا تخمینہ'),
      note = L(
        'Prices of ' + DAY(PRICES.updated) + '. Brick load-bearing walls. An engineer must confirm it.',
        DAY(PRICES.updated, 1) + ' کے ریٹ۔ انجینئر سے پوچھیں۔',
      );
    return {
      ...this.base(),
      coL: L('PKR', 'روپے'),
      rlh: u ? 1.72 : 1.38,
      slh: u ? 1.7 : 1.3,
      title: L('Send it to the family', 'گھر والوں کو بھیجیں'),
      head,
      line,
      rows,
      note,
      pdfL:
        this.state.p === 1
          ? L('PDF ready', 'PDF تیار ہے')
          : this.state.p === 2
            ? L('Couldn’t save', 'محفوظ نہیں ہوا')
            : L('Save BOQ as PDF', 'PDF محفوظ کریں'),
      pdf: () => this.setState({ p: SAVEF('House cost estimate.pdf', PDF(), 'application/pdf') ? 1 : 2 }),
      copyL:
        this.state.c === 1
          ? L('Copied, now paste', 'کاپی ہو گیا')
          : this.state.c === 2
            ? L('Couldn’t copy', 'کاپی نہیں ہوا')
            : L('Copy text', 'لکھائی کاپی کریں'),
      copy: () => {
        try {
          navigator.clipboard
            .writeText(
              [
                head,
                line,
                L('All amounts in PKR', 'تمام رقم روپے میں'),
                ...rows.map((r) => r.n + ': ' + r.v),
                note,
              ].join('\n'),
            )
            .then(
              () => this.setState({ c: 1 }),
              () => this.setState({ c: 2 }),
            );
        } catch (e) {
          this.setState({ c: 2 });
        }
      },
    };
  }
}

export default function Send() {
  const v = usePage(PageLogic);
  return (
    <div
      dir={v.dir}
      lang={v.lang}
      className="screen"
      style={{
        boxSizing: 'border-box',
        background: '#eef3f4',
        color: '#1b2a33',
        lineHeight: v.lh,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <TopBar v={v} back="Pay" />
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
          margin: '4px 24px 0',
          background: '#ffffff',
          border: '2px solid #1b2a33',
          borderRadius: '6px',
          padding: '9px 18px 8px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <strong style={{ fontSize: '20px', fontWeight: '800' }}>{v.head}</strong>
        <span
          style={{
            fontSize: '15.5px',
            color: '#50626b',
            display: 'flex',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <span>{v.line}</span>
          <strong style={{ fontWeight: '700' }}>{v.coL}</strong>
        </span>
        <div style={{ paddingTop: '6px' }}>
          {v.rows.map((r, i0) => (
            <Fragment key={i0}>
              <span
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '12px',
                  fontSize: '15px',
                  lineHeight: r.lh,
                  fontWeight: r.b,
                  borderTop: r.t,
                  padding: '0.5px 0',
                }}
              >
                <span>{r.n}</span>
                <span style={{ whiteSpace: 'nowrap' }}>{r.v}</span>
              </span>
            </Fragment>
          ))}
        </div>
        <span style={{ fontSize: '15px', lineHeight: v.slh, color: '#50626b', paddingTop: '6px' }}>
          {v.note}
        </span>
      </div>
      <div
        style={{
          marginTop: 'auto',
          padding: '6px 24px 8px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
        }}
      >
        <button
          type={'button'}
          onClick={v.pdf}
          style={{
            minHeight: '56px',
            border: '0',
            borderRadius: '12px',
            background: '#a8321c',
            color: '#ffffff',
            fontSize: '18px',
            fontWeight: '700',
            lineHeight: v.nlh,
          }}
        >
          {v.pdfL}
        </button>
        <button
          type={'button'}
          onClick={v.copy}
          style={{
            minHeight: '56px',
            border: '0',
            borderRadius: '12px',
            background: '#1f7355',
            color: '#ffffff',
            lineHeight: v.nlh,
            fontSize: '18px',
            fontWeight: '700',
          }}
        >
          {v.copyL}
        </button>
      </div>
      <BottomNav v={v} current="Send" />
    </div>
  );
}
