import { Fragment } from 'react';
import { usePage } from '../usePage';
import TopBar from '../components/TopBar';
import {
  ITEMS,
  D,
  L,
  STAIR,
  PCCT,
  RCT,
  DPA,
  DPR,
  WORKS,
  RATE,
  FQ,
  QTY,
  KR,
  GN,
  GU,
  TSIZE,
  TSTEEL,
  TANK,
  NPL,
  RTANK,
  N,
  RS,
  F,
  ON,
  Shared,
} from '../engine/calculator.js';

class PageLogic extends Shared {
  state = {};
  renderVals() {
    const u = D.lang === 'ur',
      k = Math.min(9, D.item || 0),
      sh = [],
      tx = [],
      A = '#1b2a33',
      CO = '#5d6c73',
      LC = '#97a3a7',
      PCCc = '#c3cbce',
      BR = 'url(#brkItem)',
      Y = '#f7c948',
      SKY = '#cfe3ea',
      SOIL = '#d9c3a5',
      pth = (d, f, s, w) => sh.push({ d, f: f || 'none', s: s || 'none', w: w || 0 }),
      rc = (x, y, w, h, f) => pth('M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z', f),
      dot = (x, y, r = 5) =>
        pth(
          'M' +
            (x - r) +
            ' ' +
            y +
            'a' +
            r +
            ' ' +
            r +
            ' 0 1 0 ' +
            2 * r +
            ' 0a' +
            r +
            ' ' +
            r +
            ' 0 1 0 -' +
            2 * r +
            ' 0',
          Y,
        ),
      ld = (x1, y1, x2, y2) => pth('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, 'none', A, 1.5),
      t = (x, y, s, a = 'start', f = A) => tx.push({ x, y, t: s, a, f }),
      dimH = (x1, x2, y, s) => {
        pth(
          'M' + x1 + ' ' + (y - 4) + 'v8M' + x1 + ' ' + y + 'H' + x2 + 'M' + x2 + ' ' + (y - 4) + 'v8',
          'none',
          A,
          1.5,
        );
        t((x1 + x2) / 2, y + 15, s, 'middle');
      },
      bars = (x, y, w, h, nx, ny) => {
        pth('M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z', 'none', Y, 3);
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < ny; j++)
            if (i === 0 || j === 0 || i === nx - 1 || j === ny - 1)
              dot(x + 5 + ((w - 10) * i) / (nx - 1), y + 5 + ((h - 10) * j) / (ny - 1));
      },
      q6 = (s) => s;
    const box = (x, y, w, h, top) => {
      rc(x, y, w, h, CO);
      rc(x + 16, y + 16, w - 32, h - 32, '#eef3f4');
      rc(x + 16, y + 28, w - 32, h - 44, '#2f6d94');
      rc(x + w - 64, y - 1, 32, 18, '#eef3f4');
      rc(x + w - 68, y - 8, 40, 8, A);
      pth(
        'M' + (x + 8) + ' ' + (y + h - 28) + 'v24M' + (x + w - 8) + ' ' + (y + h - 28) + 'v24',
        'none',
        Y,
        5,
      );
      ld(x - 14, y + 8, x + 6, y + 8);
      t(x - 18, y + 13, L('Top slab', 'اوپر سلیب'), 'end');
      ld(x - 14, y + h / 2, x + 6, y + h / 2);
      t(x - 18, y + h / 2 + 5, L('RCC wall', 'دیوار'), 'end');
      ld(x - 14, y + h - 8, x + 24, y + h - 8);
      t(x - 18, y + h - 3, L('Base slab', 'نچلی سلیب'), 'end');
      ld(x + w - 28, y - 4, x + w + 12, y + 2);
      t(x + w + 16, y + 9, L('Manhole', 'ڈھکن'));
      ld(x + w - 6, y + h - 18, x + w + 12, y + h - 22);
      t(x + w + 16, y + h - 18, L('Water stopper', 'واٹر سٹاپر'));
    };
    if (k === 0) {
      const pc = PCCT * 3,
        rh = RCT() * 3,
        b = 178,
        r = b - pc - rh,
        s = r - 54;
      rc(0, 0, 390, 72, SKY);
      rc(0, 72, 390, 134, SOIL);
      rc(116, b - pc, 108, pc, PCCc);
      rc(116, r, 108, rh, CO);
      [81, 67.5, 54].forEach((w, i) => {
        rc(170 - w / 2, r - 18 * (i + 1), w, 18.5, BR);
        t(170 - w / 2 - 5, r - 18 * i - 4, w / 3 + '"', 'end');
      });
      t(145, s - 14, '13.5"', 'end');
      t(151, 32, '9"', 'end');
      rc(150, 40, 40, s - 40, BR);
      rc(156, 4, 28, 37, BR);
      pth('M122 ' + (r + rh - 6) + 'h96', 'none', Y, 2.5);
      for (let i = 0; i < 5; i++) dot(126 + i * 22, r + rh - 10, 2.6);
      ld(184, 26, 240, 26);
      t(245, 31, L('Brickwork, 1:4', 'چنائی، 1:4'));
      ld(224, r + 6, 240, r + 2);
      t(245, r + 7, 'RCC ' + RCT() + '", 1:2:4');
      ld(224, b - pc / 2, 240, b - pc / 2 + 4);
      t(245, b - pc / 2 + 9, 'PCC 4", 1:4:8');
      ld(100, r + rh - 10, 122, r + rh - 9);
      t(96, r + rh - 12, L('Main 6"', 'مین 6"'), 'end');
      t(96, r + rh + 5, L('Dist. 9"', 'ڈسٹ۔ 9"'), 'end');
      dimH(116, 224, 186, '3 ft');
    }
    if (k === 1) {
      rc(0, 0, 390, 30, SKY);
      rc(0, 30, 390, 26, '#d9886f');
      for (let i = 1; i < 8; i++) pth('M' + i * 50 + ' 30v26', 'none', '#ffffff', 2);
      rc(0, 56, 390, 28, '#e6dcb4');
      rc(0, 84, 390, 62, PCCc);
      rc(0, 146, 390, 60, SOIL);
      t(195, 48, L('Tiles', 'ٹائل'), 'middle');
      t(195, 75, L('Mortar 1/2", 1:6', 'مصالحہ 1/2"، 1:6'), 'middle');
      t(195, 120, 'PCC 4", 1:4:8', 'middle');
      t(195, 181, L('Rammed earth', 'کوٹی ہوئی مٹی'), 'middle');
    }
    if (k === 2) {
      rc(0, 0, 390, 206, SKY);
      rc(150, 12, 90, 166, BR);
      rc(142, 12, 8, 166, '#ffffff');
      rc(240, 12, 8, 166, '#ffffff');
      ld(122, 60, 146, 60);
      t(118, 65, L('Plaster 1/2"', 'پلستر'), 'end');
      t(118, 84, '1:4', 'end');
      ld(230, 100, 266, 100);
      t(271, 105, L('Bricks, 1:4', 'اینٹیں، 1:4'));
      dimH(150, 240, 186, '9"');
    }
    if (k === 3) {
      rc(0, 0, 390, 206, SKY);
      t(20, 32, L('DPC at plinth', 'پلنتھ پر ڈی پی سی'));
      rc(20, 48, 74, 8, '#2f6d94');
      rc(20, 56, 74, 14, '#1b2a33');
      rc(20, 70, 74, 40, '#aeb8bc');
      rc(20, 110, 74, 40, BR);
      t(102, 57, L('Plastic sheet', 'پلاسٹک شیٹ'));
      t(102, 78, L('Bitumen', 'بٹومن'));
      t(102, 99, 'PCC 1"');
      t(102, 135, L('Full width', 'پوری چوڑائی'));
      dimH(20, 94, 164, '13.5"');
      rc(246, 62, 108, 74, CO);
      bars(258, 74, 84, 50, 2, 2);
      t(300, 104, '4 #4', 'middle', '#ffffff');
      dimH(246, 354, 164, '9" × 6"');
      t(300, 44, D.band ? L('Lintel band', 'لنٹل پٹی') : L('Lintel', 'لنٹل'), 'middle');
    }
    if (k === 4) {
      rc(0, 0, 390, 206, SKY);
      rc(110, 14, 160, 160, CO);
      bars(124, 28, 132, 132, 3, 3);
      ld(252, 34, 284, 40);
      t(288, 45, '8 #4');
      ld(256, 110, 284, 116);
      t(288, 121, '#3 @ 4.5"');
      t(190, 99, 'RCC 1:1.5:3', 'middle', '#ffffff');
      dimH(110, 270, 184, '12"');
      t(98, 99, '12"', 'end');
    }
    if (k === 5) {
      rc(0, 0, 390, 206, SKY);
      rc(40, 16, 240, 62, LC);
      rc(112, 16, 96, 158, CO);
      bars(122, 26, 76, 138, 3, 3);
      t(76, 52, L('Slab', 'سلیب'), 'middle');
      ld(192, 34, 296, 92);
      t(300, 98, '8 #4');
      ld(198, 130, 296, 130);
      t(300, 135, '#3 @ 6"');
      dimH(112, 208, 184, '9"');
      t(100, 136, '15"', 'end');
      t(300, 50, '1:2:4');
    }
    if (k === 6) {
      rc(0, 0, 390, 206, SKY);
      rc(16, 22, 190, 18, '#c4694d');
      for (let i = 1; i < 6; i++) pth('M' + (16 + i * 32) + ' 22v18', 'none', '#ffffff', 2);
      rc(16, 40, 190, 26, '#b99b74');
      rc(16, 66, 190, 5, '#2f6d94');
      rc(16, 71, 190, 7, A);
      rc(16, 78, 190, 76, CO);
      pth('M22 140h178', 'none', Y, 3);
      for (let i = 0; i < 6; i++) dot(32 + i * 32, 132, 4.5);
      rc(16, 154, 190, 9, '#ffffff');
      [
        [31, 26, L('Brick tiles', 'ٹائل')],
        [54, 48, L('Earth layer', 'مٹی')],
        [68, 70, L('Plastic sheet', 'پلاسٹک شیٹ')],
        [75, 92, L('Bitumen', 'تارکول')],
        [100, 114, 'RCC 6", 1:2:4'],
        [136, 138, L('Main, dist. #4 @ 9"', 'مین، ڈسٹ۔ #4 @ 9"')],
        [158, 164, L('Plaster, 1:4', 'پلستر، 1:4')],
      ].forEach(([y, y2, s]) => {
        ld(202, y, 226, y2);
        t(231, y2 + 5, s);
      });
    }
    if (k === 7) {
      rc(0, 0, 390, 206, SKY);
      let d = 'M40 186';
      for (let i = 0; i < 6; i++) d += 'v-24h36';
      pth(d + 'v46L104 186z', CO);
      pth('M250 82L98 183', 'none', Y, 3);
      for (let i = 0; i < 8; i++) dot(246 - i * 20, 78 + i * 13.3, 3.6);
      ld(248, 86, 282, 92);
      t(287, 97, L('Main #4 @ 6"', 'مین #4 @ 6"'));
      ld(206, 104, 282, 113);
      t(287, 118, L('Dist. #4 @ 9"', 'ڈسٹ۔ #4 @ 9"'));
      ld(236, 60, 282, 58);
      t(287, 63, 'RCC 1:2:4');
      ld(190, 128, 282, 134);
      t(287, 139, L('6" thick', '6" موٹائی'));
    }
    if (k === 8) {
      const z = TSIZE(),
        ft = (v) => v + L(' ft', ' فٹ'),
        X = 80,
        W2 = 116;
      rc(0, 0, 390, 34, SKY);
      rc(0, 34, 390, 172, SOIL);
      rc(X - 8, 184, W2 + 16, 12, PCCc);
      rc(X, 34, W2, 150, CO);
      rc(X + 14, 48, W2 - 28, 122, '#eef3f4');
      rc(X + 14, 62, W2 - 28, 108, '#2f6d94');
      rc(X + 64, 33, 28, 16, '#eef3f4');
      rc(X + 60, 26, 36, 8, A);
      pth(
        'M' +
          (X + 9.5) +
          ' 38V180M' +
          (X + W2 - 9.5) +
          ' 38V180M' +
          (X + 4) +
          ' 180H' +
          (X + W2 - 4) +
          'M' +
          (X + 4) +
          ' 38H' +
          (X + 62) +
          'M' +
          (X + 94) +
          ' 38H' +
          (X + W2 - 4),
        'none',
        Y,
        2,
      );
      for (let i = 0; i < 8; i++) {
        dot(X + 5, 56 + i * 15, 2);
        dot(X + W2 - 5, 56 + i * 15, 2);
      }
      for (let i = 0; i < 7; i++) {
        dot(X + 20 + i * 12.7, 175.5, 2);
        if (i < 4) dot(X + 20 + i * 12.7, 43, 2);
      }
      pth('M' + (X + 13) + ' 160v18M' + (X + W2 - 13) + ' 160v18', 'none', '#e8763a', 3);
      [
        [40, 47, L('Top slab', 'اوپر سلیب'), 2],
        [82, 82, L('Main 6"', 'مین 6"'), 9],
        [116, 116, L('Dist. 6"', 'ڈسٹ۔ 6"'), 5],
        [148, 148, L('RCC 6"', 'دیوار 6"'), 2],
        [178, 183, L('Base slab', 'نچلی سلیب'), 2],
      ].forEach(([y1, y2, n, q]) => {
        ld(X - 8, y1, X + q, y1);
        t(X - 11, y2 === y1 ? y2 + 5 : y2, n, 'end');
      });
      t(6, u ? 22 : 16, L('Ground level', 'زمین کی سطح'));
      ld(X + 94, 28, 206, 20);
      t(210, 24, L('Manhole', 'ڈھکن'));
      ld(X + W2 - 12, 168, 206, 176);
      t(210, 181, L('Water stopper', 'واٹر سٹاپر'));
      ld(X + W2 + 5, 191, 206, 195);
      t(210, 201, 'PCC 4"');
      t(X + W2 / 2, u ? 98 : 106, F(D.tg), 'middle', '#ffffff');
      t(X + W2 / 2, u ? 130 : 126, L(GN() + ' gallons', GU() + ' گیلن'), 'middle', '#ffffff');
      const m = Math.max(z.l, z.w),
        fw = (78 * z.l) / m,
        dx = (32 * z.w) / m,
        dy = (24 * z.w) / m,
        x0 = 236,
        y0 = 140,
        h2 = 58;
      pth('M' + x0 + ' ' + y0 + 'v-' + h2 + 'h' + fw + 'v' + h2 + 'z', '#2f6d94', A, 2);
      pth(
        'M' + (x0 + fw) + ' ' + y0 + 'l' + dx + ' -' + dy + 'v-' + h2 + 'l-' + dx + ' ' + dy + 'z',
        '#255a7b',
        A,
        2,
      );
      pth(
        'M' + x0 + ' ' + (y0 - h2) + 'l' + dx + ' -' + dy + 'h' + fw + 'l-' + dx + ' ' + dy + 'z',
        '#8fbcd3',
        A,
        2,
      );
      t(x0 + fw / 2, y0 + 17, ft(z.l), 'middle');
      t(x0 + fw + dx / 2 + 5, y0 + 4, ft(z.w));
      t(x0 - 5, y0 - h2 / 2 + 5, ft(z.h), 'end');
      t(x0 + (fw + dx) / 2, y0 - h2 - dy - 8, L('Inside size', 'اندر کا سائز'), 'middle');
    }
    if (k === 9) {
      rc(0, 0, 390, 206, SKY);
      rc(80, 168, 220, 38, '#fdf0c9');
      rc(66, 156, 248, 13, '#ffffff');
      if (D.rt) {
        box(112, 34, 150, 122);
        t(187, 104, F(D.tr) + L(' gallons', ' گیلن'), 'middle', '#ffffff');
      } else {
        const n = NPL(),
          x0 = 190 - (n * 56 - 8) / 2;
        for (let i = 0; i < n; i++) {
          const x = x0 + i * 56;
          rc(x, 66, 48, 90, '#2f6d94');
          rc(x + 14, 58, 20, 9, '#1f4f6e');
          pth('M' + x + ' 88h48M' + x + ' 110h48M' + x + ' 132h48', 'none', '#1f4f6e', 2);
        }
        t(190, 40, L(n + (n > 1 ? ' tanks' : ' tank') + ' of 500 gallons', '500 × ' + n), 'middle');
      }
      t(190, 192, L('Mumty roof', 'ممٹی کی چھت'), 'middle');
    }
    const NM = [
        L('Footing', 'بنیاد'),
        L('Floor', 'فرش'),
        L('Wall', 'دیوار'),
        L('DPC', 'ڈی پی سی'),
        L('Column', 'کالم'),
        L('Beam', 'بیم'),
        L('Roof', 'چھت'),
        L('Stairs', 'سیڑھی'),
        L('Low tank', 'نیچے ٹینک'),
        L('Roof tank', 'اوپر ٹینک'),
      ],
      TT = [
        L('Wall footing', 'دیوار کی بنیاد'),
        L('Floor', 'فرش'),
        L('Brick walls', 'اینٹ کی دیواریں'),
        D.band
          ? L('DPC and lintel band', 'ڈی پی سی اور لنٹل پٹی')
          : L('DPC and lintels', 'ڈی پی سی اور لنٹل'),
        L('Columns and footings', 'کالم اور بنیاد'),
        L('Verandah beams', 'برآمدے کی بیم'),
        L('Roof slab', 'چھت کی سلیب'),
        L('Stairs', 'سیڑھی'),
        L('Underground tank', 'زیرِ زمین ٹینک'),
        L('Roof tank', 'چھت کا ٹینک'),
      ];
    const W = WORKS(),
      it = (id) => ITEMS.find((x) => x[0] === id),
      mat = (ids, ex) => {
        const g = W.filter((w) => ids.includes(w.id)),
          R = [];
        if (ex) R.push([it(ex), QTY(it(ex))]);
        [
          ['cement', 'c'],
          ['sand', 's'],
          ['bajri', 'b'],
          ['bricks', 'k'],
          ['steel', 't'],
        ].forEach(([id, key]) => {
          const q = g.reduce((a, w) => a + w[key], 0);
          if (q > 0.0005) R.push([it(id), q]);
        });
        return R.map(([i, q]) => ({
          n: L(i[3], i[4]),
          q:
            (i[0] === 'cement' && q < 10 ? q.toFixed(1) : FQ(q, i[5])) +
            (i[0] === 'bricks' ? '' : ' ' + L(i[5], i[6])),
          v: KR((q * RATE(i)) / 1e6),
        }));
      };
    const IDS = [
        ['sf', 's2', 'pf', 'bf'],
        ['pl', 'tb'],
        ['b9', 'b4', 'bp', 'ps'],
        ['dp', 'bd'],
        ['cl', 'ft'],
        ['bm'],
        ['sl'],
        ['sr'],
      ],
      TK = (a) =>
        a.map((x) => ({
          n: L(x.n, x.u),
          q: x.e === 'job' ? L('1 set', '1 سیٹ') : FQ(x.q, x.e) + ' ' + L(x.e, x.w),
          v: x.v,
        })),
      rows =
        k > 7
          ? TK(k === 8 ? TANK() : RTANK())
          : mat(IDS[k], ['dig', 0, 0, 0, 0, 0, 'roof', 0][k]).concat(
              k === 3
                ? [
                    {
                      n: L('Bitumen, plastic sheet', 'بٹومن، پلاسٹک شیٹ'),
                      q: F(DPA()) + ' ' + L('sq ft', 'مربع فٹ'),
                      v: KR((DPA() * DPR) / 1e6),
                    },
                  ]
                : [],
            );
    return {
      ...this.base(),
      back: D.from === 'Uses' ? 'Uses' : 'Water',
      rlh: u ? 1.4 : 1.2,
      rh: rows.length > 8 ? '27px' : '35px',
      title: TT[k],
      alt: TT[k],
      tot: RS(rows.reduce((a, r) => a + r.v, 0)),
      tabs: [
        [0, 1, 2, 3, 4],
        [5, 6, 7, 8, 9],
      ].map((g) => ({ o: g.map((i) => ({ n: NM[i], ...ON(k === i), pick: () => this.put({ item: i }) })) })),
      sh,
      tx,
      rows: rows.map((r) => ({ ...r, v: N(r.v) })),
      note:
        k === 9 && !D.rt
          ? L('One plastic tank holds up to 500 gallons.', 'ایک پلاسٹک ٹینک 500 گیلن تک کا ہوتا ہے۔')
          : k === 7
            ? (() => {
                const q = STAIR();
                return L(
                  'One floor: sloping slab ' +
                    F(q.waist) +
                    ', landing ' +
                    F(q.land) +
                    ' and ' +
                    q.n +
                    ' steps ' +
                    F(q.steps) +
                    ', total ' +
                    F(q.q) +
                    ' cu ft. Materials only.',
                  'ایک منزل: ترچھی سلیب ' +
                    F(q.waist) +
                    '، لینڈنگ ' +
                    F(q.land) +
                    '، سیڑھیاں ' +
                    F(q.steps) +
                    '، کل ' +
                    F(q.q) +
                    ' مکعب فٹ۔ صرف سامان۔',
                );
              })()
            : k === 8
              ? (() => {
                  const q = TSTEEL();
                  return L(
                    'One mesh of #4: main at 6", distribution at 6" tied to it. ' +
                      F(q.ft) +
                      ' ft × 0.303 kg + 8% = ' +
                      F(q.kg) +
                      ' kg.',
                    '#4 کی ایک جالی: مین 6 انچ، ڈسٹری بیوشن 6 انچ۔ ' +
                      F(q.ft) +
                      ' فٹ × 0.303 + 8% = ' +
                      F(q.kg) +
                      ' کلو۔',
                  );
                })()
              : k > 7
                ? L('PKR. Labour is included.', 'روپے میں، مزدوری شامل ہے۔')
                : L('PKR, materials only. Labour is a separate line.', 'روپے میں، صرف سامان۔ مزدوری الگ ہے۔'),
      next: L('Show the full cost', 'پورا خرچہ دیکھیں'),
    };
  }
}

export default function Tank() {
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
      <TopBar v={v} back={v.back} />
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
      <div style={{ padding: '6px 24px 0', display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {v.tabs.map((g, i0) => (
          <Fragment key={i0}>
            <div style={{ display: 'flex', gap: '5px' }}>
              {g.o.map((o, i1) => (
                <Fragment key={i1}>
                  <button
                    type={'button'}
                    onClick={o.pick}
                    aria-pressed={o.on}
                    style={{
                      flex: '1 1 auto',
                      minHeight: '40px',
                      borderRadius: '9px',
                      border: `2px solid ${o.bd}`,
                      background: o.bg,
                      color: o.fg,
                      fontSize: '14px',
                      fontWeight: '700',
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
          </Fragment>
        ))}
      </div>
      <svg
        direction={'ltr'}
        viewBox={'0 0 390 206'}
        width={'100%'}
        role={'img'}
        aria-label={v.alt}
        style={{ display: 'block', marginTop: '8px', flexShrink: '0' }}
      >
        <defs>
          <pattern id={'brkItem'} width={'18'} height={'12'} patternUnits={'userSpaceOnUse'}>
            <path d={'M0 0h18v12H0z'} fill={'#b4472e'} />
            <path d={'M0 0h18M0 6h18M5 0v6M14 6v6'} stroke={'#dba392'} strokeWidth={'1'} fill={'none'} />
          </pattern>
        </defs>
        {v.sh.map((q, i0) => (
          <Fragment key={i0}>
            <path d={q.d} fill={q.f} stroke={q.s} strokeWidth={q.w} strokeLinejoin={'round'} />
          </Fragment>
        ))}
        {v.tx.map((q, i0) => (
          <Fragment key={i0}>
            <text x={q.x} y={q.y} fontSize={'14.5'} fontWeight={'700'} textAnchor={q.a} fill={q.f}>
              {q.t}
            </text>
          </Fragment>
        ))}
      </svg>
      <div style={{ padding: '4px 24px 0' }}>
        {v.rows.map((r, i0) => (
          <Fragment key={i0}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 88px 72px',
                gap: '6px',
                alignItems: 'center',
                height: v.rh,
                borderBottom: '1.5px solid #d5dee1',
                lineHeight: v.rlh,
              }}
            >
              <strong style={{ fontSize: '15.5px', fontWeight: '700', whiteSpace: 'nowrap' }}>{r.n}</strong>
              <span style={{ fontSize: '15px', color: '#50626b', textAlign: 'end', whiteSpace: 'nowrap' }}>
                {r.q}
              </span>
              <strong style={{ fontSize: '16px', fontWeight: '800', textAlign: 'end' }}>{r.v}</strong>
            </div>
          </Fragment>
        ))}
      </div>
      <span style={{ padding: '5px 24px 0', fontSize: '14.5px', lineHeight: v.rlh, color: '#50626b' }}>
        {v.note}
      </span>
      <div style={{ marginTop: 'auto', padding: '6px 24px 12px', display: 'grid' }}>
        <a
          href={'#/Cost'}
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
