/** Forty print arrangements: A4 sheets, posters, cards and tickets. */

import { createShape } from '../../elements.js';
import { page } from '../../templateBuilders.js';
import type { DesignElement } from '../../document.js';
import type { Layout } from '../compose.js';
import { bar, blob, body, button, display, eyebrow, label, panel, rule, type Theme } from '../theme.js';

const A4 = { width: 2480, height: 3508 };
const POSTER = { width: 1587, height: 2245 };
const CARD = { width: 1050, height: 600 };
const BOOKMARK = { width: 600, height: 1800 };
const POSTCARD = { width: 1748, height: 1240 };
const NAMETAG = { width: 1050, height: 750 };
const VOUCHER = { width: 1800, height: 750 };
const A4_LANDSCAPE = { width: 3508, height: 2480 };
const RECEIPT = { width: 600, height: 1400 };
const HANGER = { width: 1000, height: 2400 };

/** A named item with its price, the unit a tariff sheet repeats. */
const priced = (t: Theme, y: number, name: string, note: string, price: string): readonly DesignElement[] => [
  label(t, name, { x: t.u(12), y, width: t.u(55), height: t.u(5) }, t.u(3.6)),
  body(t, note, { x: t.u(12), y: y + t.u(5), width: t.u(55), height: t.u(4) }, t.u(2.2)),
  label(t, price, { x: t.u(70), y, width: t.u(18), height: t.u(5) }, t.u(3.4), { align: 'right' }),
];

export const PRINT_LAYOUTS: readonly Layout[] = [
  {
    id: 'print-flyer',
    label: 'A4 전단지',
    category: '인쇄',
    ...A4,
    build: (t) => [
      page('전단지', t.palette.bg, [
        panel(t, { x: 0, y: 0, width: t.u(100), height: t.u(48) }, 0, t.palette.accent),
        eyebrow(t, '안내', { x: t.u(8), y: t.u(12), width: t.u(70), height: t.u(4) }, t.u(2.4), { color: t.palette.onAccent }),
        display(t, '제목을\n두 줄로', { x: t.u(8), y: t.u(18), width: t.u(84), height: t.u(22) }, t.u(9), { color: t.palette.onAccent }),
        body(t, '설명을 적으세요. 전단지는 멀리서 제목만 읽히면 성공입니다.', { x: t.u(8), y: t.u(56), width: t.u(80), height: t.u(12) }, t.u(3),),
        rule(t, { x: t.u(8), y: t.u(72), width: t.u(84), height: t.u(0.2) }),
        body(t, '일시   3월 23일 토요일 오후 2시\n장소   성수 디자인 스테이션\n정원   16명 (선착순)', { x: t.u(8), y: t.u(76), width: t.u(84), height: t.u(22) }, t.u(3)),
        ...button(t, '신청하기', { x: t.u(8), y: t.u(106), width: t.u(34), height: t.u(8) }, t.u(3)),
        body(t, 'example.kr   ·   02-1234-5678', { x: t.u(8), y: t.u(126), width: t.u(84), height: t.u(6) }, t.u(2.4)),
      ]),
    ],
  },
  {
    id: 'print-poster-type',
    label: '타이포 포스터',
    category: '인쇄',
    ...POSTER,
    build: (t) => [
      page('포스터', t.palette.bg, [
        eyebrow(t, '2026 . 03 . 14', { x: t.u(9), y: t.u(12), width: t.u(70), height: t.u(5) }, t.u(3)),
        display(t, '디자인\n컨퍼런스', { x: t.u(9), y: t.u(22), width: t.u(84), height: t.u(50) }, t.u(18)),
        body(t, '성수 디자인 스테이션 · 오후 1시 — 7시', { x: t.u(9), y: t.u(78), width: t.u(80), height: t.u(8) }, t.u(3.2)),
        rule(t, { x: t.u(9), y: t.u(90), width: t.u(82), height: t.u(0.3) }),
        body(t, '초청 연사\n김하늘 — 브랜드 디렉터\n이도윤 — 프로덕트 디자이너\n박서진 — 모션 디자이너', { x: t.u(9), y: t.u(96), width: t.u(80), height: t.u(26) }, t.u(3)),
        ...button(t, '참가 신청', { x: t.u(9), y: t.u(128), width: t.u(34), height: t.u(8) }, t.u(3)),
      ]),
    ],
  },
  {
    id: 'print-poster-centred',
    label: '가운데 포스터',
    category: '인쇄',
    ...POSTER,
    build: (t) => [
      page('포스터', t.palette.bg, [
        rule(t, { x: t.u(9), y: t.u(16), width: t.u(82), height: t.u(0.3) }),
        eyebrow(t, 'presents', { x: t.u(9), y: t.u(22), width: t.u(82), height: t.u(5) }, t.u(2.6), { align: 'center' }),
        display(t, '봄밤\n음악회', { x: t.u(9), y: t.u(38), width: t.u(82), height: t.u(44) }, t.u(16), { align: 'center' }),
        body(t, '3월 29일 금요일 오후 7시 30분\n성수 아트홀', { x: t.u(9), y: t.u(92), width: t.u(82), height: t.u(16) }, t.u(3.2), { align: 'center' }),
        rule(t, { x: t.u(9), y: t.u(126), width: t.u(82), height: t.u(0.3) }),
      ]),
    ],
  },
  {
    id: 'print-price-list',
    label: '가격표',
    category: '인쇄',
    ...A4,
    build: (t) => [
      page('가격표', t.palette.bg, [
        eyebrow(t, 'price', { x: t.u(12), y: t.u(12), width: t.u(60), height: t.u(5) }, t.u(2.8)),
        display(t, '서비스 안내', { x: t.u(12), y: t.u(19), width: t.u(80), height: t.u(14) }, t.u(9)),
        rule(t, { x: t.u(12), y: t.u(38), width: t.u(76), height: t.u(0.25) }),
        ...priced(t, t.u(46), '로고 디자인', '시안 3안 · 수정 2회', '800,000'),
        ...priced(t, t.u(60), '명함 디자인', '앞뒤 양면 · 인쇄 파일 포함', '250,000'),
        ...priced(t, t.u(74), '포스터 한 장', 'A4 또는 A3 · 인쇄 파일 포함', '320,000'),
        ...priced(t, t.u(88), '브랜드 가이드', '색상 · 서체 · 사용 규칙', '1,400,000'),
        ...priced(t, t.u(102), 'SNS 템플릿', '5종 세트 · 편집 가능', '480,000'),
        rule(t, { x: t.u(12), y: t.u(118), width: t.u(76), height: t.u(0.25) }),
        body(t, '· 표시 가격은 부가세 별도입니다.\n· 문의  hello@example.kr', { x: t.u(12), y: t.u(124), width: t.u(76), height: t.u(12) }, t.u(2.2)),
      ]),
    ],
  },
  {
    id: 'print-menu',
    label: '메뉴판',
    category: '인쇄',
    ...A4,
    build: (t) => [
      page('메뉴', t.palette.bg, [
        display(t, 'MORNING\nCAFE', { x: t.u(12), y: t.u(10), width: t.u(76), height: t.u(22) }, t.u(11)),
        rule(t, { x: t.u(12), y: t.u(36), width: t.u(76), height: t.u(0.3) }),
        eyebrow(t, 'coffee', { x: t.u(12), y: t.u(42), width: t.u(60), height: t.u(5) }, t.u(2.8)),
        body(t, '에스프레소\n아메리카노\n플랫 화이트\n카페 라떼\n콜드브루', { x: t.u(12), y: t.u(50), width: t.u(55), height: t.u(28) }, t.u(3.2)),
        body(t, '4,000\n4,500\n5,200\n5,000\n5,800', { x: t.u(70), y: t.u(50), width: t.u(18), height: t.u(28) }, t.u(3.2), { align: 'right' }),
        eyebrow(t, 'dessert', { x: t.u(12), y: t.u(86), width: t.u(60), height: t.u(5) }, t.u(2.8)),
        body(t, '버터 크루아상\n바스크 치즈케이크\n레몬 파운드', { x: t.u(12), y: t.u(94), width: t.u(55), height: t.u(18) }, t.u(3.2)),
        body(t, '4,800\n6,500\n5,200', { x: t.u(70), y: t.u(94), width: t.u(18), height: t.u(18) }, t.u(3.2), { align: 'right' }),
      ]),
    ],
  },
  {
    id: 'print-invitation',
    label: '초대장',
    category: '인쇄',
    ...POSTER,
    build: (t) => [
      page('초대장', t.palette.bg, [
        createShape('rectangle', { x: t.u(6), y: t.u(6), width: t.u(88), height: t.u(129) }, {
          fill: { kind: 'none' },
          stroke: { color: t.palette.accent, width: Math.max(2, t.u(0.3)), dash: 0 },
          name: '테두리',
        }),
        eyebrow(t, '초대합니다', { x: t.u(14), y: t.u(24), width: t.u(72), height: t.u(6) }, t.u(2.8), { align: 'center' }),
        display(t, '오픈\n하우스', { x: t.u(12), y: t.u(38), width: t.u(76), height: t.u(34) }, t.u(14), { align: 'center' }),
        rule(t, { x: t.u(40), y: t.u(78), width: t.u(20), height: t.u(0.3) }),
        body(t, '4월 12일 토요일 오후 5시\n서울 성동구 연무장길 45', { x: t.u(14), y: t.u(86), width: t.u(72), height: t.u(16) }, t.u(3.2), { align: 'center' }),
        body(t, '참석 여부를 4월 5일까지 알려주세요', { x: t.u(14), y: t.u(118), width: t.u(72), height: t.u(6) }, t.u(2.4), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'print-business-card',
    label: '명함',
    category: '인쇄',
    ...CARD,
    build: (t) => [
      page('앞면', t.palette.bg, [
        bar(t, { x: 0, y: 0, width: t.u(3), height: t.u(100) }),
        display(t, '이름', { x: t.u(14), y: t.u(30), width: t.u(80), height: t.u(14) }, t.u(9)),
        body(t, '직함 · 회사', { x: t.u(14), y: t.u(48), width: t.u(80), height: t.u(8) }, t.u(3.6)),
        body(t, 'name@example.kr   ·   010-1234-5678', { x: t.u(14), y: t.u(70), width: t.u(120), height: t.u(8) }, t.u(3.2)),
      ]),
      page('뒷면', { kind: 'solid', color: t.palette.accent }, [
        display(t, 'STUDIO', { x: t.u(14), y: t.u(40), width: t.u(100), height: t.u(14) }, t.u(9), { color: t.palette.onAccent }),
      ]),
    ],
  },
  {
    id: 'print-ticket',
    label: '티켓',
    category: '인쇄',
    ...CARD,
    build: (t) => [
      page('앞면', t.palette.bg, [
        eyebrow(t, 'admit one', { x: t.u(8), y: t.u(14), width: t.u(80), height: t.u(6) }, t.u(2.8)),
        display(t, '봄밤 음악회', { x: t.u(8), y: t.u(26), width: t.u(110), height: t.u(16) }, t.u(9)),
        body(t, '3월 29일 금요일 오후 7시 30분', { x: t.u(8), y: t.u(50), width: t.u(110), height: t.u(8) }, t.u(3.2)),
        createShape('line', { x: t.u(8), y: t.u(72), width: t.u(90), height: t.u(0.4) }, {
          stroke: { color: t.palette.accentSoft, width: Math.max(2, t.u(0.4)), dash: t.u(2) },
          name: '절취선',
        }),
        label(t, 'NO. 0142', { x: t.u(8), y: t.u(78), width: t.u(70), height: t.u(8) }, t.u(3.4), { color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'print-certificate',
    label: '상장',
    category: '인쇄',
    ...A4,
    build: (t) => [
      page('상장', t.palette.bg, [
        createShape('rectangle', { x: t.u(8), y: t.u(8), width: t.u(84), height: t.u(125) }, {
          fill: { kind: 'none' },
          stroke: { color: t.palette.accent, width: Math.max(2, t.u(0.4)), dash: 0 },
          name: '테두리',
        }),
        eyebrow(t, 'certificate', { x: t.u(14), y: t.u(26), width: t.u(72), height: t.u(6) }, t.u(2.8), { align: 'center' }),
        display(t, '수료증', { x: t.u(14), y: t.u(36), width: t.u(72), height: t.u(16) }, t.u(12), { align: 'center' }),
        rule(t, { x: t.u(40), y: t.u(58), width: t.u(20), height: t.u(0.3) }),
        body(t, '위 사람은 2026년 봄 디자인 과정을\n성실히 이수하였기에 이 증서를 드립니다.', { x: t.u(16), y: t.u(70), width: t.u(68), height: t.u(16) }, t.u(3), { align: 'center' }),
        label(t, '홍길동', { x: t.u(16), y: t.u(94), width: t.u(68), height: t.u(10) }, t.u(5), { align: 'center' }),
        body(t, '2026년 3월 23일 · 스튜디오랩', { x: t.u(16), y: t.u(116), width: t.u(68), height: t.u(8) }, t.u(2.6), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'print-notice',
    label: '공지문',
    category: '인쇄',
    ...A4,
    build: (t) => [
      page('공지', t.palette.bg, [
        panel(t, { x: t.u(8), y: t.u(10), width: t.u(84), height: t.u(16) }, t.u(1.5), t.palette.accent),
        display(t, '공지', { x: t.u(8), y: t.u(14), width: t.u(84), height: t.u(10) }, t.u(6), { align: 'center', color: t.palette.onAccent }),
        display(t, '운영 시간이\n바뀝니다', { x: t.u(12), y: t.u(34), width: t.u(76), height: t.u(20) }, t.u(8)),
        body(t, '3월 1일부터 평일 운영 시간이 오전 10시 — 오후 7시로 바뀝니다. 주말은 기존과 같습니다.', { x: t.u(12), y: t.u(60), width: t.u(76), height: t.u(16) }, t.u(3)),
        rule(t, { x: t.u(12), y: t.u(82), width: t.u(76), height: t.u(0.25) }),
        body(t, '문의  02-1234-5678', { x: t.u(12), y: t.u(88), width: t.u(76), height: t.u(8) }, t.u(2.6)),
      ]),
    ],
  },
  {
    id: 'print-stamp-card',
    label: '적립 카드',
    category: '인쇄',
    ...CARD,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('적립', t.palette.bg, [
        display(t, '도장 10개면 한 잔', { x: t.u(8), y: t.u(12), width: t.u(120), height: t.u(14) }, t.u(7)),
        ...[0, 1, 2, 3, 4].flatMap((column) =>
          [0, 1].map((row) =>
            createShape('ellipse', { x: t.u(10 + column * 22), y: t.u(38 + row * 26), width: t.u(16), height: t.u(16) }, {
              fill: { kind: 'none' },
              stroke: { color: t.palette.accent, width: Math.max(2, t.u(0.6)), dash: 0 },
              name: '도장 자리',
            }),
          ),
        ),
        body(t, '유효기간 6개월', { x: t.u(8), y: t.u(92), width: t.u(120), height: t.u(8) }, t.u(2.6)),
      ]),
    ],
  },
  {
    id: 'print-resume',
    label: '이력서',
    category: '인쇄',
    ...A4,
    themes: [['mono', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('이력서', t.palette.bg, [
        display(t, '홍길동', { x: t.u(12), y: t.u(12), width: t.u(70), height: t.u(12) }, t.u(8)),
        body(t, '프로덕트 디자이너 · hong@example.kr · 010-1234-5678', { x: t.u(12), y: t.u(26), width: t.u(76), height: t.u(8) }, t.u(2.4)),
        rule(t, { x: t.u(12), y: t.u(36), width: t.u(76), height: t.u(0.25) }),
        eyebrow(t, '경력', { x: t.u(12), y: t.u(42), width: t.u(60), height: t.u(5) }, t.u(2.6)),
        ...[
          { role: '스튜디오랩 · 프로덕트 디자이너', years: '2023 — 현재' },
          { role: '디자인하우스 · 그래픽 디자이너', years: '2020 — 2023' },
        ].flatMap((item, index) => {
          const y = t.u(50 + index * 16);
          return [
            label(t, item.role, { x: t.u(12), y, width: t.u(56), height: t.u(6) }, t.u(3.2)),
            body(t, item.years, { x: t.u(68), y, width: t.u(20), height: t.u(6) }, t.u(2.4), { align: 'right' }),
            body(t, '맡은 일과 결과를 한두 줄로 적습니다.', { x: t.u(12), y: y + t.u(6), width: t.u(70), height: t.u(6) }, t.u(2.4)),
          ];
        }),
        eyebrow(t, '학력', { x: t.u(12), y: t.u(88), width: t.u(60), height: t.u(5) }, t.u(2.6)),
        body(t, '○○대학교 시각디자인과 졸업 · 2020', { x: t.u(12), y: t.u(96), width: t.u(76), height: t.u(6) }, t.u(2.6)),
        eyebrow(t, '기술', { x: t.u(12), y: t.u(108), width: t.u(60), height: t.u(5) }, t.u(2.6)),
        body(t, '브랜드 아이덴티티 · 편집 디자인 · 프로토타이핑', { x: t.u(12), y: t.u(116), width: t.u(76), height: t.u(6) }, t.u(2.6)),
      ]),
    ],
  },
  {
    id: 'print-programme',
    label: '순서지',
    category: '인쇄',
    ...POSTER,
    themes: [['mint', 'serif'], ['midnight', 'sans']],
    build: (t) => [
      page('순서', t.palette.bg, [
        eyebrow(t, 'programme', { x: t.u(9), y: t.u(14), width: t.u(82), height: t.u(5) }, t.u(2.6), { align: 'center' }),
        display(t, '오늘의 순서', { x: t.u(9), y: t.u(22), width: t.u(82), height: t.u(16) }, t.u(10), { align: 'center' }),
        rule(t, { x: t.u(38), y: t.u(44), width: t.u(24), height: t.u(0.3) }),
        ...[
          { time: '14:00', item: '여는 말' },
          { time: '14:20', item: '첫 번째 발표' },
          { time: '15:10', item: '쉬는 시간' },
          { time: '15:30', item: '두 번째 발표' },
          { time: '16:20', item: '질문과 답' },
          { time: '17:00', item: '마무리' },
        ].flatMap((row, index) => {
          const y = t.u(54 + index * 12);
          return [
            body(t, row.time, { x: t.u(14), y, width: t.u(20), height: t.u(7) }, t.u(3)),
            label(t, row.item, { x: t.u(38), y, width: t.u(48), height: t.u(7) }, t.u(3.2)),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'print-tag',
    label: '상품 태그',
    category: '인쇄',
    ...CARD,
    themes: [['sunset', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('태그', t.palette.bg, [
        createShape('ellipse', { x: t.u(80), y: t.u(10), width: t.u(10), height: t.u(10) }, {
          fill: { kind: 'none' },
          stroke: { color: t.palette.accent, width: Math.max(2, t.u(0.6)), dash: 0 },
          name: '구멍',
        }),
        display(t, '핸드메이드', { x: t.u(10), y: t.u(28), width: t.u(110), height: t.u(16) }, t.u(9)),
        rule(t, { x: t.u(10), y: t.u(50), width: t.u(60), height: t.u(0.4) }),
        body(t, '면 100% · 찬물 손세탁\nMADE IN KOREA', { x: t.u(10), y: t.u(58), width: t.u(110), height: t.u(16) }, t.u(3)),
        label(t, '₩38,000', { x: t.u(10), y: t.u(80), width: t.u(80), height: t.u(10) }, t.u(5), { color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'print-photo-poster',
    label: '사진 포스터',
    category: '인쇄',
    ...POSTER,
    themes: [['paper', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('포스터', t.palette.bg, [
        panel(t, { x: t.u(9), y: t.u(9), width: t.u(82), height: t.u(82) }, t.u(1), t.palette.accentSoft),
        body(t, '사진을 여기에', { x: t.u(9), y: t.u(48), width: t.u(82), height: t.u(8) }, t.u(3), { align: 'center' }),
        display(t, '여름의 기록', { x: t.u(9), y: t.u(98), width: t.u(82), height: t.u(16) }, t.u(11)),
        body(t, '2026년 7월 · 제주', { x: t.u(9), y: t.u(118), width: t.u(82), height: t.u(8) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'print-newsletter',
    label: '소식지',
    category: '인쇄',
    ...A4,
    themes: [['paper', 'serif'], ['mono', 'sans']],
    build: (t) => [
      page('소식지', t.palette.bg, [
        eyebrow(t, 'vol. 12', { x: t.u(10), y: t.u(12), width: t.u(40), height: t.u(4) }, t.u(2)),
        display(t, '이번 달 소식', { x: t.u(10), y: t.u(17), width: t.u(80), height: t.u(14) }, t.u(8)),
        rule(t, { x: t.u(10), y: t.u(38), width: t.u(80), height: t.u(0.2) }),
        body(t, '템플릿이 491종으로 늘었습니다. 분류를 고르면 그 분류만, 스물넷씩 나누어 보여 줍니다. 한 장씩 그려 두는 방식으로는 백 번째가 열 번째의 지친 변형이 되기 쉬우니, 배치와 테마를 따로 두고 조합해 만들었습니다.\n\n새 배치는 스무 가지입니다. 사진 네 칸, 요금제 세 가지, 분기 계획, 라벨 모음처럼 쓰임이 분명한 것부터 넣었습니다.', { x: t.u(10), y: t.u(44), width: t.u(38), height: t.u(72) }, t.u(2.4)),
        body(t, '내보내기는 PNG과 SVG에 더해 pptx와 PDF를 직접 씁니다. 인쇄창을 거치지 않으니 페이지 크기가 그대로 남고, 같은 파일을 다시 가져오면 쪽마다 한 장으로 돌아옵니다.\n\n다음 달에는 계정과 저장을 붙입니다. 그때까지는 브라우저에만 남으니, 중요한 작업은 파일로 내려 두세요.', { x: t.u(52), y: t.u(44), width: t.u(38), height: t.u(72) }, t.u(2.4)),
        panel(t, { x: t.u(10), y: t.u(122), width: t.u(80), height: t.u(12) }, t.u(1), t.palette.accentSoft),
        body(t, '받는 사람을 늘리려면 프로필의 링크를 알려 주세요.', { x: t.u(14), y: t.u(126), width: t.u(72), height: t.u(6) }, t.u(2.4), { color: t.palette.ink }),
      ]),
    ],
  },
  {
    id: 'print-coupon-sheet',
    label: '쿠폰 모음',
    category: '인쇄',
    ...A4,
    themes: [['mint', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('쿠폰', t.palette.bg, [
        display(t, '쿠폰 세 장', { x: t.u(10), y: t.u(10), width: t.u(80), height: t.u(12) }, t.u(7)),
        ...[
          { amount: '3,000원', note: '첫 주문에 한 번', code: 'FIRST3' },
          { amount: '한 잔 무료', note: '열 번째 방문에', code: 'TENTH' },
          { amount: '15%', note: '평일 오후 2시 전', code: 'NOON15' },
        ].flatMap((coupon, index) => {
          const y = t.u(28 + index * 36);
          const elements: DesignElement[] = [
            panel(t, { x: t.u(10), y, width: t.u(80), height: t.u(30) }, t.u(2), t.palette.accentSoft),
            display(t, coupon.amount, { x: t.u(16), y: y + t.u(8), width: t.u(44), height: t.u(12) }, t.u(6.4)),
            body(t, coupon.note, { x: t.u(16), y: y + t.u(20), width: t.u(44), height: t.u(6) }, t.u(2.3), { color: t.palette.ink }),
            label(t, coupon.code, { x: t.u(62), y: y + t.u(13), width: t.u(24), height: t.u(6) }, t.u(3), { align: 'right' }),
          ];
          if (index < 2) {
            elements.push(
              createShape('line', { x: t.u(10), y: y + t.u(33), width: t.u(80), height: t.u(0.2) }, {
                stroke: { color: t.palette.inkSoft, width: Math.max(2, t.u(0.2)), dash: t.u(1.2) },
                name: '절취선',
              }),
            );
          }
          return elements;
        }),
      ]),
    ],
  },
  {
    id: 'print-bookmark',
    label: '책갈피',
    category: '인쇄',
    ...BOOKMARK,
    themes: [['midnight', 'serif'], ['paper', 'sans']],
    build: (t) => [
      page('책갈피', t.palette.bg, [
        bar(t, { x: t.u(25), y: t.u(20), width: t.u(50), height: t.u(1.6) }),
        display(t, '읽다가\n멈춘 곳', { x: t.u(12), y: t.u(36), width: t.u(76), height: t.u(40) }, t.u(13), { align: 'center' }),
        blob(t, { x: t.u(20), y: t.u(110), width: t.u(60), height: t.u(60) }, 0.45),
        body(t, '한 번에 다 읽지 않아도\n됩니다. 여기서부터\n다시 시작하세요.', { x: t.u(12), y: t.u(196), width: t.u(76), height: t.u(34) }, t.u(4.4), { align: 'center' }),
        rule(t, { x: t.u(25), y: t.u(266), width: t.u(50), height: t.u(0.4) }),
        label(t, '2026', { x: t.u(12), y: t.u(276), width: t.u(76), height: t.u(10) }, t.u(5), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'print-label-sheet',
    label: '라벨 모음',
    category: '인쇄',
    ...A4,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('라벨', t.palette.bg, [
        eyebrow(t, 'labels', { x: t.u(8), y: t.u(7), width: t.u(40), height: t.u(4) }, t.u(2)),
        ...['설탕', '소금', '밀가루', '커피', '차', '향신료', '건과일', '곡물'].flatMap((name, index) => {
          const x = t.u(8 + (index % 2) * 44);
          const y = t.u(16 + Math.floor(index / 2) * 31);
          return [
            panel(t, { x, y, width: t.u(40), height: t.u(27) }, t.u(2)),
            bar(t, { x: x + t.u(5), y: y + t.u(6), width: t.u(8), height: t.u(0.8) }),
            display(t, name, { x: x + t.u(5), y: y + t.u(11), width: t.u(30), height: t.u(9) }, t.u(5.2)),
            body(t, '담은 날        .     .', { x: x + t.u(5), y: y + t.u(20), width: t.u(30), height: t.u(5) }, t.u(2) ),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'print-postcard',
    label: '엽서',
    category: '인쇄',
    ...POSTCARD,
    themes: [['sunset', 'serif'], ['paper', 'sans']],
    build: (t) => [
      page('엽서', t.palette.bg, [
        blob(t, { x: t.u(104), y: t.u(52), width: t.u(50), height: t.u(50) }, 0.35),
        panel(t, { x: t.u(112), y: t.u(12), width: t.u(20), height: t.u(24) }, t.u(1), t.palette.accentSoft),
        body(t, '우표', { x: t.u(112), y: t.u(21), width: t.u(20), height: t.u(6) }, t.u(2.4), { align: 'center', color: t.palette.ink }),
        display(t, '안녕하세요', { x: t.u(12), y: t.u(22), width: t.u(80), height: t.u(16) }, t.u(11)),
        rule(t, { x: t.u(12), y: t.u(46), width: t.u(60), height: t.u(0.3) }),
        body(t, '별일 없이 지냅니다. 여기는 아침이 먼저 와서,\n편지를 쓰기에 좋은 시간이 하루에 한 번은 있습니다.\n\n돌아가면 그때 못 한 이야기를 하겠습니다.', { x: t.u(12), y: t.u(54), width: t.u(76), height: t.u(34) }, t.u(3.2)),
        label(t, '— 성수동에서', { x: t.u(12), y: t.u(96), width: t.u(76), height: t.u(8) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'print-calendar-month',
    label: '달력',
    category: '인쇄',
    ...A4,
    themes: [['paper', 'serif'], ['mono', 'sans']],
    build: (t) => [
      page('달력', t.palette.bg, [
        display(t, '12월', { x: t.u(10), y: t.u(10), width: t.u(50), height: t.u(16) }, t.u(11)),
        body(t, '2026', { x: t.u(60), y: t.u(18), width: t.u(30), height: t.u(8) }, t.u(3.4), { align: 'right' }),
        rule(t, { x: t.u(10), y: t.u(32), width: t.u(80), height: t.u(0.3) }),
        ...['월', '화', '수', '목', '금', '토', '일'].map((name, index) =>
          eyebrow(t, name, { x: t.u(10 + index * 11.4), y: t.u(38), width: t.u(10), height: t.u(5) }, t.u(2.2), {
            ...(index > 4 ? { color: t.palette.inkSoft } : {}),
          }),
        ),
        ...Array.from({ length: 35 }, (_, cell) => cell).flatMap((cell) => {
          const dayNumber = cell - 1;
          if (dayNumber < 1 || dayNumber > 31) {
            return [];
          }
          const x = t.u(10 + (cell % 7) * 11.4);
          const y = t.u(48 + Math.floor(cell / 7) * 17);
          const weekend = cell % 7 > 4;
          const marked = dayNumber === 14;
          const number = label(t, String(dayNumber), { x, y: y + t.u(1.5), width: t.u(10), height: t.u(6) }, t.u(3), {
            color: marked ? t.palette.onAccent : weekend ? t.palette.inkSoft : t.palette.ink,
          });
          return marked
            ? [
                createShape('ellipse', { x: x - t.u(1), y, width: t.u(9), height: t.u(9) }, {
                  fill: { kind: 'solid', color: t.palette.accent },
                  name: '표시한 날',
                }),
                number,
              ]
            : [number];
        }),
        body(t, '14일  전시 여는 날', { x: t.u(10), y: t.u(128), width: t.u(80), height: t.u(7) }, t.u(2.6)),
      ]),
    ],
  },
  {
    id: 'print-name-tag',
    label: '이름표',
    category: '인쇄',
    ...NAMETAG,
    themes: [['midnight', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('이름표', t.palette.bg, [
        createShape('rectangle', { x: 0, y: 0, width: t.u(140), height: t.u(16) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '머리띠',
        }),
        eyebrow(t, 'design week 2026', { x: t.u(10), y: t.u(5), width: t.u(120), height: t.u(7) }, t.u(3.2), { align: 'center', color: t.palette.onAccent }),
        display(t, '김 민 정', { x: t.u(10), y: t.u(36), width: t.u(120), height: t.u(20) }, t.u(13), { align: 'center' }),
        body(t, '브랜드 디자이너 · 스튜디오 비프코', { x: t.u(10), y: t.u(62), width: t.u(120), height: t.u(8) }, t.u(3.4), { align: 'center' }),
        rule(t, { x: t.u(50), y: t.u(80), width: t.u(40), height: t.u(0.4) }),
      ]),
    ],
  },
  {
    id: 'print-door-sign',
    label: '문 안내',
    category: '인쇄',
    ...A4,
    themes: [['sunset', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('안내문', t.palette.bg, [
        eyebrow(t, 'do not disturb', { x: t.u(10), y: t.u(24), width: t.u(80), height: t.u(6) }, t.u(3), { align: 'center' }),
        display(t, '회의 중', { x: t.u(10), y: t.u(44), width: t.u(80), height: t.u(28) }, t.u(20), { align: 'center' }),
        bar(t, { x: t.u(35), y: t.u(84), width: t.u(30), height: t.u(1.2) }),
        body(t, '잠시 후에 다시 와 주세요.', { x: t.u(10), y: t.u(94), width: t.u(80), height: t.u(8) }, t.u(3.6), { align: 'center' }),
        label(t, '14:00 까지', { x: t.u(10), y: t.u(108), width: t.u(80), height: t.u(8) }, t.u(4), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'print-shipping-insert',
    label: '동봉 카드',
    category: '인쇄',
    ...CARD,
    themes: [['paper', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('카드', t.palette.bg, [
        blob(t, { x: t.u(136), y: t.u(56), width: t.u(46), height: t.u(46) }, 0.3),
        display(t, '잘 받으셨나요?', { x: t.u(14), y: t.u(20), width: t.u(110), height: t.u(14) }, t.u(8)),
        body(t, '포장이 가벼운 것은 보낼 때 덜 버리기 위해서입니다.\n안에 든 것은 하나씩 손으로 확인했습니다.', { x: t.u(14), y: t.u(40), width: t.u(110), height: t.u(18) }, t.u(3.2)),
        rule(t, { x: t.u(14), y: t.u(66), width: t.u(30), height: t.u(0.3) }),
        label(t, '@bipko.studio', { x: t.u(14), y: t.u(72), width: t.u(80), height: t.u(8) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'print-gift-voucher',
    label: '상품권',
    category: '인쇄',
    ...VOUCHER,
    themes: [['mint', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('상품권', t.palette.bg, [
        panel(t, { x: t.u(6), y: t.u(10), width: t.u(228), height: t.u(80) }, t.u(3), t.palette.accentSoft),
        eyebrow(t, 'gift voucher', { x: t.u(16), y: t.u(22), width: t.u(80), height: t.u(6) }, t.u(3)),
        display(t, '50,000', { x: t.u(16), y: t.u(36), width: t.u(90), height: t.u(22) }, t.u(16)),
        label(t, '원', { x: t.u(78), y: t.u(44), width: t.u(20), height: t.u(14) }, t.u(7)),
        body(t, '한 번에 모두 쓰지 않아도 됩니다.', { x: t.u(16), y: t.u(66), width: t.u(110), height: t.u(8) }, t.u(3) ),
        createShape('rectangle', { x: t.u(150), y: t.u(22), width: t.u(0.6), height: t.u(56) }, {
          fill: { kind: 'solid', color: t.palette.surface },
          name: '구분선',
        }),
        label(t, 'NO. 0001', { x: t.u(164), y: t.u(36), width: t.u(60), height: t.u(8) }, t.u(4)),
        body(t, '유효기간  2027. 12. 31\n성수동 작은 마당', { x: t.u(164), y: t.u(50), width: t.u(60), height: t.u(14) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'print-wifi-card',
    label: '와이파이 안내',
    category: '인쇄',
    ...CARD,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('카드', t.palette.bg, [
        display(t, 'Wi-Fi', { x: t.u(14), y: t.u(16), width: t.u(60), height: t.u(14) }, t.u(8)),
        rule(t, { x: t.u(14), y: t.u(36), width: t.u(90), height: t.u(0.3) }),
        eyebrow(t, '네트워크', { x: t.u(14), y: t.u(44), width: t.u(50), height: t.u(5) }, t.u(2.4)),
        label(t, 'bipko-guest', { x: t.u(14), y: t.u(51), width: t.u(90), height: t.u(8) }, t.u(5)),
        eyebrow(t, '비밀번호', { x: t.u(14), y: t.u(66), width: t.u(50), height: t.u(5) }, t.u(2.4)),
        label(t, 'hello2026', { x: t.u(14), y: t.u(73), width: t.u(90), height: t.u(8) }, t.u(5)),
        panel(t, { x: t.u(120), y: t.u(26), width: t.u(44), height: t.u(44) }, t.u(2), t.palette.accentSoft),
        body(t, 'QR 코드', { x: t.u(120), y: t.u(44), width: t.u(44), height: t.u(7) }, t.u(2.6), { align: 'center', color: t.palette.ink }),
      ]),
    ],
  },
  {
    id: 'print-weekly-planner',
    label: '주간 계획표',
    category: '인쇄',
    ...A4,
    themes: [['paper', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('계획표', t.palette.bg, [
        display(t, '한 주 계획', { x: t.u(10), y: t.u(10), width: t.u(60), height: t.u(14) }, t.u(8)),
        body(t, '주차       .     .     —     .     .', { x: t.u(58), y: t.u(18), width: t.u(32), height: t.u(7) }, t.u(2.4), { align: 'right' }),
        ...['월', '화', '수', '목', '금', '토 · 일'].flatMap((day, index) => {
          const y = t.u(32 + index * 17);
          return [
            label(t, day, { x: t.u(10), y, width: t.u(16), height: t.u(7) }, t.u(3.6), { color: index > 4 ? t.palette.inkSoft : t.palette.ink }),
            rule(t, { x: t.u(10), y: y + t.u(12), width: t.u(80), height: t.u(0.2) }),
            rule(t, { x: t.u(28), y: y + t.u(6), width: t.u(62), height: t.u(0.15) }),
          ];
        }),
        body(t, '빈 줄은 비워 두어도 됩니다.', { x: t.u(10), y: t.u(131), width: t.u(80), height: t.u(6) }, t.u(2.2)),
      ]),
    ],
  },
  {
    id: 'print-folded-leaflet',
    label: '3단 리플릿',
    category: '인쇄',
    ...A4_LANDSCAPE,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('리플릿', t.palette.bg, [
        ...[47, 94].map((x, index) =>
          createShape('rectangle', { x: t.u(x), y: 0, width: t.u(0.3), height: t.u(100) }, {
            fill: { kind: 'solid', color: t.palette.accentSoft },
            name: `접는 선 ${String(index + 1)}`,
          }),
        ),
        eyebrow(t, 'bipko studio', { x: t.u(6), y: t.u(16), width: t.u(35), height: t.u(5) }, t.u(2.4)),
        display(t, '접어서\n나눠 주는\n안내지', { x: t.u(6), y: t.u(26), width: t.u(35), height: t.u(34) }, t.u(7)),
        bar(t, { x: t.u(6), y: t.u(68), width: t.u(12), height: t.u(0.8) }),
        label(t, '무엇을', { x: t.u(53), y: t.u(18), width: t.u(35), height: t.u(7) }, t.u(4)),
        body(t, '한 장에 한 가지만 담는 도구입니다. 591가지 배치 가운데 하나를 골라 글자만 바꾸면 끝납니다.', { x: t.u(53), y: t.u(28), width: t.u(35), height: t.u(40) }, t.u(2.6)),
        label(t, '어떻게', { x: t.u(100), y: t.u(18), width: t.u(35), height: t.u(7) }, t.u(4)),
        body(t, '분류를 고르고, 마음에 드는 것을 열고, 원하는 형식으로 내보냅니다. 가운데 선을 따라 접으면 세 쪽이 됩니다.', { x: t.u(100), y: t.u(28), width: t.u(35), height: t.u(40) }, t.u(2.6)),
      ]),
    ],
  },
  {
    id: 'print-receipt',
    label: '영수증',
    category: '인쇄',
    ...RECEIPT,
    themes: [['mono', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('영수증', t.palette.bg, [
        display(t, '성수동 작은 마당', { x: t.u(8), y: t.u(14), width: t.u(84), height: t.u(10) }, t.u(5.5), { align: 'center' }),
        body(t, '2026. 12. 07.  18:24', { x: t.u(8), y: t.u(28), width: t.u(84), height: t.u(6) }, t.u(2.6), { align: 'center' }),
        rule(t, { x: t.u(8), y: t.u(38), width: t.u(84), height: t.u(0.3) }),
        ...[
          { name: '머그 흑백', price: '24,000' },
          { name: '엽서 묶음', price: '9,000' },
          { name: '포스터 A2', price: '12,000' },
          { name: '포장', price: '3,000' },
        ].flatMap((line, index) => {
          const y = t.u(46 + index * 14);
          return [
            body(t, line.name, { x: t.u(8), y, width: t.u(52), height: t.u(7) }, t.u(3), { color: t.palette.ink }),
            body(t, line.price, { x: t.u(62), y, width: t.u(30), height: t.u(7) }, t.u(3), { align: 'right', color: t.palette.ink }),
          ];
        }),
        rule(t, { x: t.u(8), y: t.u(108), width: t.u(84), height: t.u(0.3) }),
        label(t, '합계', { x: t.u(8), y: t.u(116), width: t.u(40), height: t.u(8) }, t.u(4)),
        label(t, '48,000', { x: t.u(52), y: t.u(116), width: t.u(40), height: t.u(8) }, t.u(4), { align: 'right' }),
        body(t, '교환은 7일 안에,\n영수증과 함께 와 주세요.', { x: t.u(8), y: t.u(140), width: t.u(84), height: t.u(16) }, t.u(2.6), { align: 'center' }),
        label(t, '고맙습니다', { x: t.u(8), y: t.u(180), width: t.u(84), height: t.u(8) }, t.u(3.4), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'print-poster-grid',
    label: '사진 격자 포스터',
    category: '인쇄',
    ...POSTER,
    themes: [['midnight', 'serif'], ['mint', 'sans']],
    build: (t) => [
      page('포스터', t.palette.bg, [
        display(t, '사진전', { x: t.u(8), y: t.u(10), width: t.u(84), height: t.u(14) }, t.u(9)),
        ...Array.from({ length: 6 }, (_, index) => index).map((index) =>
          panel(t, {
            x: t.u(8 + (index % 2) * 44),
            y: t.u(32 + Math.floor(index / 2) * 34),
            width: t.u(40),
            height: t.u(30),
          }, t.u(1.5), index === 3 ? t.palette.accent : t.palette.accentSoft),
        ),
        rule(t, { x: t.u(8), y: t.u(126), width: t.u(84), height: t.u(0.3) }),
        body(t, '12월 12일 — 28일 · 성수동 작은 마당', { x: t.u(8), y: t.u(132), width: t.u(84), height: t.u(7) }, t.u(3)),
      ]),
    ],
  },
  {
    id: 'print-door-hanger',
    label: '문고리 걸이',
    category: '인쇄',
    ...HANGER,
    themes: [['midnight', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('걸이', t.palette.bg, [
        createShape('ellipse', { x: t.u(36), y: t.u(12), width: t.u(28), height: t.u(28) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '구멍 자리',
        }),
        createShape('ellipse', { x: t.u(41), y: t.u(17), width: t.u(18), height: t.u(18) }, {
          fill: { kind: 'solid', color: t.palette.surface },
          name: '구멍',
        }),
        display(t, '방해하지\n마세요', { x: t.u(8), y: t.u(70), width: t.u(84), height: t.u(44) }, t.u(14), { align: 'center' }),
        bar(t, { x: t.u(30), y: t.u(128), width: t.u(40), height: t.u(1) }),
        body(t, '작업 중입니다.\n17시 이후에 다시 와 주세요.', { x: t.u(8), y: t.u(146), width: t.u(84), height: t.u(20) }, t.u(4) , { align: 'center' }),
        label(t, '뒷면 · 들어오세요', { x: t.u(8), y: t.u(212), width: t.u(84), height: t.u(10) }, t.u(3.6), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'print-folder-cover',
    label: '서류 표지',
    category: '인쇄',
    ...A4,
    themes: [['mono', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('표지', t.palette.bg, [
        createShape('rectangle', { x: 0, y: 0, width: t.u(100), height: t.u(30) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '머리띠',
        }),
        eyebrow(t, 'report', { x: t.u(10), y: t.u(13), width: t.u(60), height: t.u(5) }, t.u(2.6), { color: t.palette.onAccent }),
        display(t, '2026년 12월\n운영 보고', { x: t.u(10), y: t.u(48), width: t.u(80), height: t.u(30) }, t.u(9)),
        rule(t, { x: t.u(10), y: t.u(86), width: t.u(80), height: t.u(0.3) }),
        label(t, '작성 · 김민정', { x: t.u(10), y: t.u(94), width: t.u(80), height: t.u(8) }, t.u(3.4)),
        body(t, '성수동 작은 마당 · 2026. 12. 26.', { x: t.u(10), y: t.u(104), width: t.u(80), height: t.u(7) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'print-survey-form',
    label: '설문지',
    category: '인쇄',
    ...A4,
    themes: [['paper', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('설문지', t.palette.bg, [
        display(t, '짧은 설문', { x: t.u(10), y: t.u(10), width: t.u(70), height: t.u(14) }, t.u(8)),
        body(t, '1분이면 됩니다. 떠오르는 대로 적어 주세요.', { x: t.u(10), y: t.u(26), width: t.u(80), height: t.u(7) }, t.u(2.6)),
        ...[
          '처음 열었을 때 무엇을 먼저 찾으셨나요?',
          '고르는 데 걸린 시간은 어땠나요?',
          '내보낸 파일은 쓸 만했나요?',
          '다시 쓰실 것 같나요?',
        ].flatMap((question, index) => {
          const y = t.u(42 + index * 23);
          return [
            label(t, `${String(index + 1)}.  ${question}`, { x: t.u(10), y, width: t.u(80), height: t.u(7) }, t.u(3.2)),
            ...[0, 1, 2, 3, 4].map((score) =>
              createShape('ellipse', { x: t.u(12 + score * 9), y: y + t.u(9), width: t.u(6), height: t.u(6) }, {
                fill: { kind: 'solid', color: t.palette.accentSoft },
                name: '보기',
              }),
            ),
            body(t, '전혀                                  매우', { x: t.u(12), y: y + t.u(16), width: t.u(50), height: t.u(5) }, t.u(2) ),
          ];
        }),
        body(t, '고맙습니다. 적어 주신 것은 다음 버전에 반영합니다.', { x: t.u(10), y: t.u(131), width: t.u(80), height: t.u(6) }, t.u(2.4)),
      ]),
    ],
  },
  {
    id: 'print-seating-chart',
    label: '자리 배치',
    category: '인쇄',
    ...A4_LANDSCAPE,
    themes: [['mint', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('배치도', t.palette.bg, [
        display(t, '자리 배치', { x: t.u(6), y: t.u(8), width: t.u(70), height: t.u(12) }, t.u(7)),
        ...Array.from({ length: 6 }, (_, index) => index).flatMap((index) => {
          const x = t.u(14 + (index % 3) * 42);
          const y = t.u(32 + Math.floor(index / 3) * 34);
          return [
            createShape('ellipse', { x, y, width: t.u(26), height: t.u(26) }, {
              fill: { kind: 'solid', color: index === 0 ? t.palette.accent : t.palette.accentSoft },
              name: '테이블',
            }),
            label(t, `T${String(index + 1)}`, { x, y: y + t.u(9), width: t.u(26), height: t.u(8) }, t.u(4), {
              align: 'center',
              color: index === 0 ? t.palette.onAccent : t.palette.ink,
            }),
          ];
        }),
        rule(t, { x: t.u(6), y: t.u(92), width: t.u(129), height: t.u(0.3) }),
        body(t, '입구는 아래쪽 · T1이 주빈석', { x: t.u(6), y: t.u(94), width: t.u(129), height: t.u(6) }, t.u(2.6), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'print-sticker-round',
    label: '원형 스티커',
    category: '인쇄',
    ...A4,
    themes: [['sunset', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('스티커', t.palette.bg, [
        eyebrow(t, 'stickers', { x: t.u(10), y: t.u(8), width: t.u(60), height: t.u(5) }, t.u(2.2)),
        ...['고맙습니다', '잘 다녀오세요', '조심히', '새로 나온 것', '하나 더', '또 만나요'].flatMap((text, index) => {
          const x = t.u(10 + (index % 2) * 42);
          const y = t.u(16 + Math.floor(index / 2) * 38);
          const filled = index % 3 === 0;
          return [
            createShape('ellipse', { x, y, width: t.u(36), height: t.u(36) }, {
              fill: { kind: 'solid', color: filled ? t.palette.accent : t.palette.accentSoft },
              name: '스티커',
            }),
            label(t, text, { x, y: y + t.u(14), width: t.u(36), height: t.u(8) }, t.u(3.4), {
              align: 'center',
              color: filled ? t.palette.onAccent : t.palette.ink,
            }),
          ];
        }),
        body(t, '지름 95mm · 가위로 잘라 쓰세요', { x: t.u(10), y: t.u(131), width: t.u(80), height: t.u(6) }, t.u(2.4)),
      ]),
    ],
  },
  {
    id: 'print-recipe-sheet',
    label: '조리법 한 장',
    category: '인쇄',
    ...A4,
    themes: [['paper', 'serif'], ['mono', 'sans']],
    build: (t) => [
      page('A4', t.palette.bg, [
        eyebrow(t, 'recipe', { x: t.u(10), y: t.u(16), width: t.u(80), height: t.u(5) }, t.u(2.6)),
        display(t, '토마토 파스타', { x: t.u(10), y: t.u(23), width: t.u(80), height: t.u(14) }, t.u(9)),
        body(t, '2인분 · 25분 · 팬 하나', { x: t.u(10), y: t.u(41), width: t.u(80), height: t.u(6) }, t.u(3)),
        rule(t, { x: t.u(10), y: t.u(52), width: t.u(80), height: t.u(0.3) }),
        label(t, '재료', { x: t.u(10), y: t.u(58), width: t.u(38), height: t.u(6) }, t.u(3.6)),
        body(t, '스파게티 180g\n잘 익은 토마토 4개\n마늘 3쪽\n올리브유 3큰술\n소금 조금\n바질 한 줌', { x: t.u(10), y: t.u(67), width: t.u(36), height: t.u(40) }, t.u(3.2)),
        label(t, '만드는 법', { x: t.u(54), y: t.u(58), width: t.u(36), height: t.u(6) }, t.u(3.6)),
        body(t, '1  토마토를 끓는 물에 20초 담갔다 껍질을 벗깁니다.\n\n2  마늘을 저며 올리브유에 약한 불로 2분 볶습니다.\n\n3  토마토를 손으로 으깨 넣고 10분 끓입니다.\n\n4  면을 1분 덜 삶아 소스에 옮기고, 면수를 두 국자 넣어 1분 더 익힙니다.\n\n5  불을 끄고 바질을 넣어 섞습니다.', { x: t.u(54), y: t.u(67), width: t.u(36), height: t.u(60) }, t.u(3.2)),
        rule(t, { x: t.u(10), y: t.u(130), width: t.u(80), height: t.u(0.3) }),
        body(t, '면수는 버리지 마세요. 소스가 묽을 때 한 국자면 됩니다.', { x: t.u(10), y: t.u(134), width: t.u(80), height: t.u(6) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'print-table-number',
    label: '테이블 번호',
    category: '인쇄',
    ...NAMETAG,
    themes: [['midnight', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('테이블 카드', t.palette.bg, [
        eyebrow(t, 'table', { x: t.u(10), y: t.u(18), width: t.u(120), height: t.u(7) }, t.u(3.4), { align: 'center' }),
        display(t, '12', { x: t.u(10), y: t.u(30), width: t.u(120), height: t.u(40) }, t.u(28), { align: 'center' }),
        bar(t, { x: t.u(58), y: t.u(74), width: t.u(24), height: t.u(1) }),
        body(t, '예약석 · 19:00 · 김현수 님 네 분', { x: t.u(10), y: t.u(82), width: t.u(120), height: t.u(8) }, t.u(3.4), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'print-tear-off',
    label: '떼어 가는 쪽지',
    category: '인쇄',
    ...POSTER,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('포스터', t.palette.bg, [
        eyebrow(t, 'lessons', { x: t.u(9), y: t.u(16), width: t.u(82), height: t.u(6) }, t.u(3)),
        display(t, '피아노\n가르칩니다', { x: t.u(9), y: t.u(24), width: t.u(82), height: t.u(30) }, t.u(12)),
        body(t, '20년 친 사람이 처음 치는 사람에게. 한 번에 50분, 일주일에 한 번부터.', { x: t.u(9), y: t.u(60), width: t.u(78), height: t.u(16) }, t.u(3.6)),
        rule(t, { x: t.u(9), y: t.u(82), width: t.u(82), height: t.u(0.3) }),
        body(t, '회당 40,000원 · 첫 시간은 받지 않습니다\n성수동 작업실 또는 댁으로 찾아갑니다', { x: t.u(9), y: t.u(87), width: t.u(82), height: t.u(14) }, t.u(3.2)),
        body(t, '아래를 떼어 가세요', { x: t.u(9), y: t.u(106), width: t.u(82), height: t.u(6) }, t.u(2.6)),
        panel(t, { x: t.u(5), y: t.u(114), width: t.u(13), height: t.u(24) }, t.u(1), t.palette.accentSoft),
        body(t, '010-2345-6789', { x: t.u(5), y: t.u(124), width: t.u(13), height: t.u(5) }, t.u(1.8), { align: 'center', color: t.palette.ink }),
        panel(t, { x: t.u(20), y: t.u(114), width: t.u(13), height: t.u(24) }, t.u(1), t.palette.accentSoft),
        body(t, '010-2345-6789', { x: t.u(20), y: t.u(124), width: t.u(13), height: t.u(5) }, t.u(1.8), { align: 'center', color: t.palette.ink }),
        panel(t, { x: t.u(35), y: t.u(114), width: t.u(13), height: t.u(24) }, t.u(1), t.palette.accentSoft),
        body(t, '010-2345-6789', { x: t.u(35), y: t.u(124), width: t.u(13), height: t.u(5) }, t.u(1.8), { align: 'center', color: t.palette.ink }),
        panel(t, { x: t.u(50), y: t.u(114), width: t.u(13), height: t.u(24) }, t.u(1), t.palette.accentSoft),
        body(t, '010-2345-6789', { x: t.u(50), y: t.u(124), width: t.u(13), height: t.u(5) }, t.u(1.8), { align: 'center', color: t.palette.ink }),
        panel(t, { x: t.u(65), y: t.u(114), width: t.u(13), height: t.u(24) }, t.u(1), t.palette.accentSoft),
        body(t, '010-2345-6789', { x: t.u(65), y: t.u(124), width: t.u(13), height: t.u(5) }, t.u(1.8), { align: 'center', color: t.palette.ink }),
        panel(t, { x: t.u(80), y: t.u(114), width: t.u(13), height: t.u(24) }, t.u(1), t.palette.accentSoft),
        body(t, '010-2345-6789', { x: t.u(80), y: t.u(124), width: t.u(13), height: t.u(5) }, t.u(1.8), { align: 'center', color: t.palette.ink }),
      ]),
    ],
  },
  {
    id: 'print-invoice',
    label: '청구서',
    category: '인쇄',
    ...A4,
    themes: [['paper', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('A4', t.palette.bg, [
        display(t, '청구서', { x: t.u(10), y: t.u(14), width: t.u(50), height: t.u(10) }, t.u(7)),
        body(t, 'No. 2026-1227\n발행일 2026년 12월 27일', { x: t.u(62), y: t.u(15), width: t.u(28), height: t.u(10) }, t.u(2.6), { align: 'right' }),
        label(t, '보내는 곳', { x: t.u(10), y: t.u(32), width: t.u(38), height: t.u(5) }, t.u(2.8)),
        body(t, '빕코 스튜디오\n서울 성동구 성수동 12길 4\n02-1234-5678', { x: t.u(10), y: t.u(38), width: t.u(38), height: t.u(14) }, t.u(2.8)),
        label(t, '받는 곳', { x: t.u(54), y: t.u(32), width: t.u(36), height: t.u(5) }, t.u(2.8)),
        body(t, '주식회사 보기좋게\n김현수 팀장님\n경기 성남시 분당구', { x: t.u(54), y: t.u(38), width: t.u(36), height: t.u(14) }, t.u(2.8)),
        rule(t, { x: t.u(10), y: t.u(60), width: t.u(80), height: t.u(0.3) }),
        label(t, '항목', { x: t.u(10), y: t.u(64), width: t.u(44), height: t.u(5) }, t.u(2.8)),
        label(t, '수량', { x: t.u(56), y: t.u(64), width: t.u(12), height: t.u(5) }, t.u(2.8), { align: 'right' }),
        label(t, '금액', { x: t.u(72), y: t.u(64), width: t.u(18), height: t.u(5) }, t.u(2.8), { align: 'right' }),
        rule(t, { x: t.u(10), y: t.u(71), width: t.u(80), height: t.u(0.3) }),
        body(t, '템플릿 디자인', { x: t.u(10), y: t.u(75), width: t.u(44), height: t.u(5) }, t.u(3)),
        body(t, '40', { x: t.u(56), y: t.u(75), width: t.u(12), height: t.u(5) }, t.u(3), { align: 'right' }),
        body(t, '2,000,000', { x: t.u(72), y: t.u(75), width: t.u(18), height: t.u(5) }, t.u(3), { align: 'right' }),
        body(t, '브랜드 키트 구성', { x: t.u(10), y: t.u(83), width: t.u(44), height: t.u(5) }, t.u(3)),
        body(t, '1', { x: t.u(56), y: t.u(83), width: t.u(12), height: t.u(5) }, t.u(3), { align: 'right' }),
        body(t, '600,000', { x: t.u(72), y: t.u(83), width: t.u(18), height: t.u(5) }, t.u(3), { align: 'right' }),
        body(t, '영상 내보내기 설정', { x: t.u(10), y: t.u(91), width: t.u(44), height: t.u(5) }, t.u(3)),
        body(t, '1', { x: t.u(56), y: t.u(91), width: t.u(12), height: t.u(5) }, t.u(3), { align: 'right' }),
        body(t, '400,000', { x: t.u(72), y: t.u(91), width: t.u(18), height: t.u(5) }, t.u(3), { align: 'right' }),
        rule(t, { x: t.u(10), y: t.u(100), width: t.u(80), height: t.u(0.3) }),
        label(t, '합계', { x: t.u(10), y: t.u(105), width: t.u(40), height: t.u(8) }, t.u(4)),
        display(t, '3,000,000원', { x: t.u(50), y: t.u(104), width: t.u(40), height: t.u(10) }, t.u(6), { align: 'right', color: t.palette.accent }),
        rule(t, { x: t.u(10), y: t.u(120), width: t.u(80), height: t.u(0.3) }),
        body(t, '입금 계좌: 국민 123456-01-789012 (예금주 빕코 스튜디오)\n받으신 날로부터 30일 안에 넣어 주시면 됩니다. 세금계산서는 입금 확인 뒤 보내 드립니다.', { x: t.u(10), y: t.u(125), width: t.u(80), height: t.u(12) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'print-shelf-talker',
    label: '매대 띠지',
    category: '인쇄',
    ...VOUCHER,
    themes: [['sunset', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('띠지', t.palette.bg, [
        createShape('rectangle', { x: 0, y: 0, width: t.u(76), height: t.u(100) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '가격 바탕',
        }),
        label(t, '오늘만', { x: 0, y: t.u(22), width: t.u(76), height: t.u(8) }, t.u(4), { align: 'center', color: t.palette.onAccent }),
        display(t, '4,500원', { x: 0, y: t.u(38), width: t.u(76), height: t.u(22) }, t.u(13), { align: 'center', color: t.palette.onAccent }),
        body(t, '정가 6,000원', { x: 0, y: t.u(66), width: t.u(76), height: t.u(8) }, t.u(3.2), { align: 'center', color: t.palette.onAccent }),
        eyebrow(t, "baker's pick", { x: t.u(88), y: t.u(20), width: t.u(140), height: t.u(7) }, t.u(3.2)),
        display(t, '통밀 깜빠뉴', { x: t.u(88), y: t.u(30), width: t.u(140), height: t.u(18) }, t.u(11)),
        body(t, '밀가루와 물과 소금만 넣고 18시간 두었다 구웠습니다. 겉은 바삭하고 속은 촉촉합니다.', { x: t.u(88), y: t.u(56), width: t.u(136), height: t.u(16) }, t.u(3.6)),
        label(t, '오후 3시 이후 남은 것에 한합니다', { x: t.u(88), y: t.u(78), width: t.u(136), height: t.u(7) }, t.u(3), { color: t.palette.accent }),
      ]),
    ],
  },
];
