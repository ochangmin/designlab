/** Forty marketing arrangements: banners, link previews and thumbnails. */

import { createShape } from '../../elements.js';
import { page } from '../../templateBuilders.js';
import type { Layout } from '../compose.js';
import { bar, blob, body, button, display, eyebrow, label, panel, rule } from '../theme.js';

const BANNER = { width: 1600, height: 500 };
const OG_CARD = { width: 1200, height: 630 };
const THUMB = { width: 1280, height: 720 };
const CARD = { width: 1050, height: 600 };
const PORTRAIT = { width: 1080, height: 1350 };

export const MARKETING_LAYOUTS: readonly Layout[] = [
  {
    id: 'mkt-banner-left',
    label: '배너 왼쪽 정렬',
    category: '마케팅',
    ...BANNER,
    build: (t) => [
      page('배너', t.palette.bg, [
        blob(t, { x: t.u(248), y: t.u(-24), width: t.u(92), height: t.u(92) }, 0.75),
        eyebrow(t, '무료 웨비나', { x: t.u(16), y: t.u(22), width: t.u(120), height: t.u(10) }, t.u(5)),
        display(t, '제목을 한 줄로 적으세요', { x: t.u(16), y: t.u(36), width: t.u(200), height: t.u(26) }, t.u(11)),
        body(t, '3월 21일 목요일 저녁 8시 · 온라인', { x: t.u(16), y: t.u(70), width: t.u(180), height: t.u(12) }, t.u(5.5)),
      ]),
    ],
  },
  {
    id: 'mkt-banner-split',
    label: '배너 분할',
    category: '마케팅',
    ...BANNER,
    build: (t) => [
      page('배너', t.palette.bg, [
        panel(t, { x: t.u(200), y: 0, width: t.u(120), height: t.u(100) }, 0, t.palette.accent),
        display(t, '한정 특가', { x: t.u(16), y: t.u(34), width: t.u(170), height: t.u(24) }, t.u(13)),
        body(t, '3월 31일까지', { x: t.u(16), y: t.u(64), width: t.u(150), height: t.u(12) }, t.u(5.2)),
        display(t, '30%', { x: t.u(210), y: t.u(30), width: t.u(100), height: t.u(30) }, t.u(18), { align: 'center', color: t.palette.onAccent }),
        body(t, 'OFF', { x: t.u(210), y: t.u(66), width: t.u(100), height: t.u(12) }, t.u(5), { align: 'center', color: t.palette.onAccent }),
      ]),
    ],
  },
  {
    id: 'mkt-og-card',
    label: '링크 미리보기',
    category: '마케팅',
    ...OG_CARD,
    build: (t) => [
      page('카드', t.palette.bg, [
        blob(t, { x: t.u(132), y: t.u(-20), width: t.u(74), height: t.u(74) }, 0.8),
        eyebrow(t, 'new', { x: t.u(12), y: t.u(16), width: t.u(60), height: t.u(9) }, t.u(4.4)),
        display(t, '이제 브라우저에서\n바로 시작하세요', { x: t.u(12), y: t.u(30), width: t.u(120), height: t.u(42) }, t.u(11)),
        body(t, 'designlab.app', { x: t.u(12), y: t.u(80), width: t.u(90), height: t.u(10) }, t.u(5)),
      ]),
    ],
  },
  {
    id: 'mkt-thumbnail',
    label: '영상 썸네일',
    category: '마케팅',
    ...THUMB,
    build: (t) => [
      page('썸네일', t.palette.bg, [
        createShape('ellipse', { x: t.u(132), y: t.u(28), width: t.u(44), height: t.u(44) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '재생 배경',
        }),
        createShape('triangle', { x: t.u(148), y: t.u(42), width: t.u(16), height: t.u(16) }, {
          fill: { kind: 'solid', color: t.palette.onAccent },
          rotation: 90,
          name: '재생 표시',
        }),
        ...button(t, '무료 공개', { x: t.u(8), y: t.u(12), width: t.u(38), height: t.u(11) }, t.u(4.2)),
        display(t, '이 기능 하나로\n작업 시간 절반', { x: t.u(8), y: t.u(30), width: t.u(120), height: t.u(40) }, t.u(12)),
        body(t, '3분 요약 영상', { x: t.u(8), y: t.u(76), width: t.u(100), height: t.u(10) }, t.u(5)),
      ]),
    ],
  },
  {
    id: 'mkt-coupon',
    label: '쿠폰',
    category: '마케팅',
    ...CARD,
    build: (t) => [
      page('쿠폰', t.palette.bg, [
        panel(t, { x: t.u(6), y: t.u(10), width: t.u(163), height: t.u(80) }, t.u(4)),
        createShape('line', { x: t.u(120), y: t.u(14), width: t.u(1), height: t.u(72) }, {
          stroke: { color: t.palette.accentSoft, width: Math.max(2, t.u(0.6)), dash: t.u(2) },
          rotation: 90,
          name: '절취선',
        }),
        display(t, '첫 주문 20%', { x: t.u(14), y: t.u(26), width: t.u(100), height: t.u(20) }, t.u(10)),
        body(t, '3월 31일까지 · 1인 1회', { x: t.u(14), y: t.u(52), width: t.u(100), height: t.u(12) }, t.u(4.6)),
        eyebrow(t, 'code', { x: t.u(124), y: t.u(32), width: t.u(42), height: t.u(8) }, t.u(3.6), { align: 'center' }),
        label(t, 'SPRING20', { x: t.u(124), y: t.u(42), width: t.u(42), height: t.u(14) }, t.u(6.4), { align: 'center', color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'mkt-feature-list',
    label: '기능 세 가지',
    category: '마케팅',
    ...OG_CARD,
    build: (t) => [
      page('카드', t.palette.bg, [
        display(t, '세 가지만 기억하세요', { x: t.u(10), y: t.u(14), width: t.u(150), height: t.u(18) }, t.u(9)),
        bar(t, { x: t.u(10), y: t.u(38), width: t.u(16), height: t.u(1.4) }),
        panel(t, { x: t.u(10), y: t.u(48), width: t.u(55), height: t.u(42) }, t.u(3)),
        label(t, '빠르게', { x: t.u(16), y: t.u(55), width: t.u(44), height: t.u(10) }, t.u(5.4)),
        body(t, '30분이면 한 장', { x: t.u(16), y: t.u(68), width: t.u(44), height: t.u(14) }, t.u(3.8)),
        panel(t, { x: t.u(72), y: t.u(48), width: t.u(55), height: t.u(42) }, t.u(3)),
        label(t, '정확하게', { x: t.u(78), y: t.u(55), width: t.u(44), height: t.u(10) }, t.u(5.4)),
        body(t, '화면 그대로 인쇄', { x: t.u(78), y: t.u(68), width: t.u(44), height: t.u(14) }, t.u(3.8)),
        panel(t, { x: t.u(134), y: t.u(48), width: t.u(55), height: t.u(42) }, t.u(3), t.palette.accent),
        label(t, '어디서나', { x: t.u(140), y: t.u(55), width: t.u(44), height: t.u(10) }, t.u(5.4), { color: t.palette.onAccent }),
        body(t, '설치 없이 브라우저', { x: t.u(140), y: t.u(68), width: t.u(44), height: t.u(14) }, t.u(3.8), { color: t.palette.onAccent }),
      ]),
    ],
  },
  {
    id: 'mkt-testimonial',
    label: '고객 후기',
    category: '마케팅',
    ...OG_CARD,
    build: (t) => [
      page('카드', t.palette.bg, [
        display(t, '“', { x: t.u(10), y: t.u(8), width: t.u(30), height: t.u(28) }, t.u(24), { color: t.palette.accentSoft }),
        display(t, '처음 써보는데도\n30분 만에 끝났어요', { x: t.u(10), y: t.u(32), width: t.u(150), height: t.u(34) }, t.u(8.5)),
        rule(t, { x: t.u(10), y: t.u(74), width: t.u(24), height: t.u(0.5) }),
        body(t, '박서진 · 카페 운영', { x: t.u(10), y: t.u(80), width: t.u(100), height: t.u(10) }, t.u(4.2)),
      ]),
    ],
  },
  {
    id: 'mkt-newsletter',
    label: '뉴스레터 머리글',
    category: '마케팅',
    ...BANNER,
    build: (t) => [
      page('헤더', t.palette.bg, [
        eyebrow(t, 'the weekly', { x: t.u(16), y: t.u(24), width: t.u(140), height: t.u(10) }, t.u(5)),
        display(t, '이번 주의 디자인', { x: t.u(16), y: t.u(38), width: t.u(220), height: t.u(26) }, t.u(13)),
        rule(t, { x: t.u(16), y: t.u(74), width: t.u(288), height: t.u(0.6) }),
        body(t, '3월 둘째 주 · 12호', { x: t.u(16), y: t.u(80), width: t.u(288), height: t.u(10) }, t.u(4.6), { align: 'right' }),
      ]),
    ],
  },
  {
    id: 'mkt-hiring',
    label: '채용 공고',
    category: '마케팅',
    ...PORTRAIT,
    build: (t) => [
      page('공고', t.palette.bg, [
        panel(t, { x: 0, y: 0, width: t.u(100), height: t.u(40) }, 0, t.palette.accent),
        eyebrow(t, "we're hiring", { x: t.u(8), y: t.u(12), width: t.u(70), height: t.u(6) }, t.u(2.8), { color: t.palette.onAccent }),
        display(t, '프로덕트 디자이너', { x: t.u(8), y: t.u(20), width: t.u(84), height: t.u(14) }, t.u(7.4), { color: t.palette.onAccent }),
        label(t, '하는 일', { x: t.u(8), y: t.u(48), width: t.u(84), height: t.u(7) }, t.u(3.8)),
        body(t, '제품의 화면과 흐름을 설계하고, 만들어진 결과를 직접 확인합니다.', { x: t.u(8), y: t.u(56), width: t.u(84), height: t.u(16) }, t.u(3.4)),
        label(t, '찾는 분', { x: t.u(8), y: t.u(76), width: t.u(84), height: t.u(7) }, t.u(3.8)),
        body(t, '· 완성까지 책임지는 분\n· 근거로 설명할 수 있는 분\n· 작은 디테일을 끝까지 보는 분', { x: t.u(8), y: t.u(84), width: t.u(84), height: t.u(24) }, t.u(3.4)),
        ...button(t, '지원하기', { x: t.u(8), y: t.u(114), width: t.u(44), height: t.u(10) }, t.u(3.6)),
      ]),
    ],
  },
  {
    id: 'mkt-countdown',
    label: '날짜 강조',
    category: '마케팅',
    ...CARD,
    build: (t) => [
      page('카드', t.palette.bg, [
        panel(t, { x: t.u(10), y: t.u(18), width: t.u(46), height: t.u(64) }, t.u(4), t.palette.accent),
        display(t, '03', { x: t.u(10), y: t.u(28), width: t.u(46), height: t.u(22) }, t.u(16), { align: 'center', color: t.palette.onAccent }),
        body(t, 'MARCH', { x: t.u(10), y: t.u(56), width: t.u(46), height: t.u(10) }, t.u(4.4), { align: 'center', color: t.palette.onAccent }),
        display(t, '봄맞이\n워크숍', { x: t.u(64), y: t.u(22), width: t.u(100), height: t.u(30) }, t.u(11)),
        body(t, '오후 2시 — 5시 · 성수', { x: t.u(64), y: t.u(60), width: t.u(100), height: t.u(12) }, t.u(4.4)),
      ]),
    ],
  },
  {
    id: 'mkt-pricing',
    label: '요금제 세 가지',
    category: '마케팅',
    ...OG_CARD,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('카드', t.palette.bg, [
        display(t, '요금 안내', { x: t.u(10), y: t.u(10), width: t.u(120), height: t.u(14) }, t.u(8)),
        ...[
          { name: '무료', price: '0', note: '개인 사용' },
          { name: '프로', price: '9,900', note: '팀 3명까지' },
          { name: '비즈니스', price: '29,000', note: '무제한' },
        ].flatMap((tier, index) => {
          const x = t.u(10 + index * 60);
          const highlight = index === 1;
          return [
            panel(t, { x, y: t.u(32), width: t.u(54), height: t.u(56) }, t.u(3), highlight ? t.palette.accent : t.palette.surface),
            label(t, tier.name, { x: x + t.u(6), y: t.u(39), width: t.u(42), height: t.u(8) }, t.u(4.4), {
              ...(highlight ? { color: t.palette.onAccent } : {}),
            }),
            display(t, tier.price, { x: x + t.u(6), y: t.u(50), width: t.u(42), height: t.u(14) }, t.u(8), {
              ...(highlight ? { color: t.palette.onAccent } : {}),
            }),
            body(t, tier.note, { x: x + t.u(6), y: t.u(68), width: t.u(42), height: t.u(8) }, t.u(3.2), {
              ...(highlight ? { color: t.palette.onAccent } : {}),
            }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'mkt-logos',
    label: '고객사',
    category: '마케팅',
    ...BANNER,
    themes: [['sunset', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('배너', t.palette.bg, [
        eyebrow(t, '함께하는 곳', { x: t.u(16), y: t.u(20), width: t.u(120), height: t.u(10) }, t.u(4.6), { align: 'center' }),
        display(t, '이미 쓰고 있습니다', { x: t.u(16), y: t.u(32), width: t.u(288), height: t.u(18) }, t.u(9), { align: 'center' }),
        ...[0, 1, 2, 3, 4].map((index) =>
          panel(t, { x: t.u(32 + index * 52), y: t.u(62), width: t.u(40), height: t.u(20) }, t.u(2), t.palette.accentSoft),
        ),
      ]),
    ],
  },
  {
    id: 'mkt-faq',
    label: '자주 묻는 질문',
    category: '마케팅',
    ...OG_CARD,
    themes: [['mint', 'serif'], ['midnight', 'sans']],
    build: (t) => [
      page('카드', t.palette.bg, [
        display(t, '자주 묻는 질문', { x: t.u(10), y: t.u(12), width: t.u(140), height: t.u(14) }, t.u(8)),
        bar(t, { x: t.u(10), y: t.u(32), width: t.u(14), height: t.u(1.2) }),
        ...['설치가 필요한가요?', '팀으로 쓸 수 있나요?', '인쇄 파일도 나오나요?'].flatMap((question, index) => {
          const y = t.u(42 + index * 16);
          return [
            label(t, `Q. ${question}`, { x: t.u(10), y, width: t.u(170), height: t.u(8) }, t.u(4.2)),
            body(t, '짧은 답을 한 줄로 적으세요.', { x: t.u(10), y: y + t.u(8), width: t.u(170), height: t.u(7) }, t.u(3.2)),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'mkt-app-card',
    label: '앱 소개',
    category: '마케팅',
    ...OG_CARD,
    themes: [['paper', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('카드', t.palette.bg, [
        panel(t, { x: t.u(128), y: t.u(12), width: t.u(52), height: t.u(80) }, t.u(6), t.palette.accentSoft),
        panel(t, { x: t.u(134), y: t.u(20), width: t.u(40), height: t.u(64) }, t.u(3), t.palette.surface),
        display(t, '손안에서\n바로 만들기', { x: t.u(12), y: t.u(26), width: t.u(104), height: t.u(34) }, t.u(10)),
        body(t, '모바일에서도 같은 문서를 이어서 편집합니다.', { x: t.u(12), y: t.u(64), width: t.u(100), height: t.u(14) }, t.u(4)),
      ]),
    ],
  },
  {
    id: 'mkt-flash-sale',
    label: '타임 세일',
    category: '마케팅',
    ...BANNER,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('배너', t.palette.bg, [
        eyebrow(t, '오늘만', { x: t.u(16), y: t.u(20), width: t.u(80), height: t.u(10) }, t.u(4.6)),
        display(t, '50%', { x: t.u(16), y: t.u(32), width: t.u(90), height: t.u(40) }, t.u(26)),
        display(t, '전 품목 반값', { x: t.u(116), y: t.u(36), width: t.u(120), height: t.u(16) }, t.u(9)),
        body(t, '자정까지 · 중복 할인 불가', { x: t.u(116), y: t.u(58), width: t.u(120), height: t.u(12) }, t.u(4.4)),
        ...button(t, '지금 담기', { x: t.u(246), y: t.u(38), width: t.u(58), height: t.u(16) }, t.u(5)),
      ]),
    ],
  },
  {
    id: 'mkt-webinar',
    label: '웨비나 안내',
    category: '마케팅',
    ...OG_CARD,
    themes: [['midnight', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('링크 카드', t.palette.bg, [
        eyebrow(t, 'live webinar', { x: t.u(10), y: t.u(16), width: t.u(60), height: t.u(5) }, t.u(2.6)),
        display(t, '좋은 레이아웃의 조건', { x: t.u(10), y: t.u(25), width: t.u(105), height: t.u(28) }, t.u(9)),
        body(t, '여백과 정렬만으로 달라지는 것들을 실제 파일을 열어 함께 고쳐 봅니다.', { x: t.u(10), y: t.u(56), width: t.u(100), height: t.u(14) }, t.u(3.2)),
        ...button(t, '사전 등록', { x: t.u(10), y: t.u(74), width: t.u(40), height: t.u(12) }, t.u(3.4)),
        panel(t, { x: t.u(128), y: t.u(16), width: t.u(52), height: t.u(70) }, t.u(3), t.palette.accentSoft),
        display(t, '11/30', { x: t.u(130), y: t.u(34), width: t.u(48), height: t.u(16) }, t.u(10), { align: 'center' }),
        body(t, '목요일 오후 8시', { x: t.u(130), y: t.u(56), width: t.u(48), height: t.u(8) }, t.u(2.8), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'mkt-review-stars',
    label: '별점 후기',
    category: '마케팅',
    ...CARD,
    themes: [['paper', 'serif'], ['sunset', 'sans']],
    build: (t) => [
      page('카드', t.palette.bg, [
        blob(t, { x: t.u(140), y: t.u(-16), width: t.u(52), height: t.u(52) }, 0.28),
        label(t, '★ ★ ★ ★ ★', { x: t.u(14), y: t.u(18), width: t.u(80), height: t.u(8) }, t.u(5), { color: t.palette.accent }),
        display(t, '“빈 화면을 보는 시간이\n사라졌어요.”', { x: t.u(14), y: t.u(32), width: t.u(130), height: t.u(28) }, t.u(8)),
        rule(t, { x: t.u(14), y: t.u(68), width: t.u(30), height: t.u(0.3) }),
        body(t, '김민정 · 브랜드 디자이너', { x: t.u(14), y: t.u(74), width: t.u(90), height: t.u(8) }, t.u(3) ),
      ]),
    ],
  },
  {
    id: 'mkt-banner-stripe',
    label: '띠 배너',
    category: '마케팅',
    ...BANNER,
    themes: [['sunset', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('배너', t.palette.bg, [
        ...[0, 1, 2].map((index) =>
          createShape('rectangle', { x: t.u(272 + index * 15), y: t.u(-20), width: t.u(5), height: t.u(140) }, {
            fill: { kind: 'solid', color: index === 1 ? t.palette.accent : t.palette.accentSoft },
            rotation: 20,
            name: '사선 띠',
          }),
        ),
        display(t, '지금 시작하면 첫 달 무료', { x: t.u(14), y: t.u(30), width: t.u(170), height: t.u(22) }, t.u(12)),
        body(t, '카드 등록 없이, 언제든 그만두기', { x: t.u(14), y: t.u(60), width: t.u(140), height: t.u(10) }, t.u(3.6)),
        ...button(t, '무료로 시작', { x: t.u(196), y: t.u(41), width: t.u(62), height: t.u(18) }, t.u(4.2)),
      ]),
    ],
  },
  {
    id: 'mkt-bundle',
    label: '묶음 상품',
    category: '마케팅',
    ...PORTRAIT,
    themes: [['mint', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'bundle', { x: t.u(9), y: t.u(11), width: t.u(40), height: t.u(5) }, t.u(2.6)),
        display(t, '세 가지를\n한 번에', { x: t.u(9), y: t.u(18), width: t.u(80), height: t.u(22) }, t.u(8.4)),
        ...[
          { name: '템플릿 모음', note: '471종, 분류별로', price: '19,000' },
          { name: '아이콘 세트', note: '선과 면, 두 가지', price: '12,000' },
          { name: '서체 가이드', note: '쓰면서 익히는 10장', price: '14,000' },
        ].flatMap((item, index) => {
          const y = t.u(46 + index * 23);
          return [
            panel(t, { x: t.u(8), y, width: t.u(84), height: t.u(19) }, t.u(2)),
            label(t, item.name, { x: t.u(14), y: y + t.u(4), width: t.u(44), height: t.u(6) }, t.u(3.6)),
            body(t, item.note, { x: t.u(14), y: y + t.u(10), width: t.u(44), height: t.u(6) }, t.u(2.5)),
            label(t, item.price, { x: t.u(62), y: y + t.u(6.5), width: t.u(24), height: t.u(7) }, t.u(3.6), { align: 'right', color: t.palette.accent }),
          ];
        }),
        display(t, '묶음 39,000원', { x: t.u(9), y: t.u(116), width: t.u(82), height: t.u(10) }, t.u(5.4), { align: 'right' }),
      ]),
    ],
  },
  {
    id: 'mkt-referral',
    label: '친구 초대',
    category: '마케팅',
    ...THUMB,
    themes: [['paper', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('썸네일', t.palette.bg, [
        createShape('ellipse', { x: t.u(12), y: t.u(26), width: t.u(34), height: t.u(34) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '사람',
        }),
        createShape('ellipse', { x: t.u(34), y: t.u(38), width: t.u(34), height: t.u(34) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '친구',
        }),
        display(t, '친구를 초대하면\n둘 다 받아요', { x: t.u(80), y: t.u(24), width: t.u(90), height: t.u(28) }, t.u(9)),
        body(t, '초대 링크로 가입하면 서로에게 한 달이 쌓입니다.', { x: t.u(80), y: t.u(56), width: t.u(84), height: t.u(12) }, t.u(3.2)),
        ...button(t, '초대 링크 받기', { x: t.u(80), y: t.u(74), width: t.u(50), height: t.u(13) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'mkt-case-study',
    label: '사례',
    category: '마케팅',
    ...OG_CARD,
    themes: [['paper', 'serif'], ['midnight', 'sans']],
    build: (t) => [
      page('링크 카드', t.palette.bg, [
        eyebrow(t, 'case study', { x: t.u(10), y: t.u(14), width: t.u(60), height: t.u(5) }, t.u(2.4)),
        display(t, '42분에서\n11분으로', { x: t.u(10), y: t.u(23), width: t.u(110), height: t.u(30) }, t.u(10)),
        body(t, '한 장을 만들 때마다 처음부터 그리던 팀이, 분류를 고르고 고치는 쪽으로 옮겨 간 뒤의 기록입니다.', { x: t.u(10), y: t.u(58), width: t.u(104), height: t.u(16) }, t.u(3.2)),
        label(t, '소규모 브랜드 스튜디오', { x: t.u(10), y: t.u(78), width: t.u(104), height: t.u(7) }, t.u(3)),
        panel(t, { x: t.u(130), y: t.u(14), width: t.u(50), height: t.u(72) }, t.u(3)),
        eyebrow(t, 'result', { x: t.u(136), y: t.u(22), width: t.u(38), height: t.u(5) }, t.u(2.2)),
        display(t, '−73%', { x: t.u(136), y: t.u(34), width: t.u(38), height: t.u(14) }, t.u(9), { color: t.palette.accent }),
        body(t, '제작 시간', { x: t.u(136), y: t.u(54), width: t.u(38), height: t.u(8) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'mkt-podcast',
    label: '팟캐스트',
    category: '마케팅',
    ...THUMB,
    themes: [['midnight', 'serif'], ['sunset', 'sans']],
    build: (t) => [
      page('썸네일', t.palette.bg, [
        createShape('ellipse', { x: t.u(14), y: t.u(26), width: t.u(46), height: t.u(46) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '회차',
        }),
        display(t, '24', { x: t.u(14), y: t.u(40), width: t.u(46), height: t.u(18) }, t.u(12), { align: 'center', color: t.palette.onAccent }),
        eyebrow(t, 'podcast · ep', { x: t.u(72), y: t.u(22), width: t.u(90), height: t.u(5) }, t.u(2.4)),
        display(t, '좋은 질문을\n던지는 법', { x: t.u(72), y: t.u(30), width: t.u(92), height: t.u(28) }, t.u(9)),
        body(t, '게스트 · 김민정  |  48분', { x: t.u(72), y: t.u(64), width: t.u(90), height: t.u(8) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'mkt-survey',
    label: '설문 요청',
    category: '마케팅',
    ...CARD,
    themes: [['mint', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('카드', t.palette.bg, [
        display(t, '3분이면 됩니다', { x: t.u(14), y: t.u(20), width: t.u(120), height: t.u(16) }, t.u(9)),
        body(t, '쓰면서 불편했던 곳을 알려 주세요. 다음 버전에 그대로 반영합니다.', { x: t.u(14), y: t.u(42), width: t.u(104), height: t.u(14) }, t.u(3.2)),
        ...[0, 1, 2, 3, 4].map((index) =>
          createShape('ellipse', { x: t.u(118 + index * 11), y: t.u(42), width: t.u(8), height: t.u(8) }, {
            fill: { kind: 'solid', color: index < 4 ? t.palette.accent : t.palette.accentSoft },
            name: '점수',
          }),
        ),
        ...button(t, '설문 열기', { x: t.u(14), y: t.u(66), width: t.u(44), height: t.u(14) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'mkt-launch-badge',
    label: '출시 알림',
    category: '마케팅',
    ...BANNER,
    themes: [['mint', 'serif'], ['midnight', 'sans']],
    build: (t) => [
      page('배너', t.palette.bg, [
        createShape('ellipse', { x: t.u(14), y: t.u(26), width: t.u(48), height: t.u(48) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '버전',
        }),
        display(t, 'v2', { x: t.u(14), y: t.u(38), width: t.u(48), height: t.u(22) }, t.u(14), { align: 'center', color: t.palette.onAccent }),
        display(t, '새 버전이 나왔습니다', { x: t.u(74), y: t.u(28), width: t.u(150), height: t.u(20) }, t.u(11)),
        body(t, '템플릿 551종 · PDF 내보내기 · pptx 가져오기', { x: t.u(74), y: t.u(56), width: t.u(150), height: t.u(10) }, t.u(3.6)),
        ...button(t, '바뀐 점 보기', { x: t.u(238), y: t.u(42), width: t.u(68), height: t.u(18) }, t.u(4)),
      ]),
    ],
  },
  {
    id: 'mkt-product-shot',
    label: '제품 소개',
    category: '마케팅',
    ...PORTRAIT,
    themes: [['paper', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        panel(t, { x: t.u(8), y: t.u(8), width: t.u(84), height: t.u(66) }, t.u(3), t.palette.accentSoft),
        createShape('ellipse', { x: t.u(32), y: t.u(26), width: t.u(36), height: t.u(36) }, {
          fill: { kind: 'gradient', from: t.palette.surface, to: t.palette.accent, angle: 135 },
          opacity: 0.9,
          name: '제품 자리',
        }),
        body(t, '제품 사진을 여기로', { x: t.u(8), y: t.u(64), width: t.u(84), height: t.u(7) }, t.u(2.6), { align: 'center', color: t.palette.ink }),
        display(t, '흑백 머그', { x: t.u(9), y: t.u(82), width: t.u(56), height: t.u(12) }, t.u(7)),
        body(t, '도자기 · 320ml', { x: t.u(9), y: t.u(96), width: t.u(56), height: t.u(7) }, t.u(2.8)),
        label(t, '24,000원', { x: t.u(62), y: t.u(84), width: t.u(29), height: t.u(8) }, t.u(4.4), { align: 'right', color: t.palette.accent }),
        ...button(t, '사러 가기', { x: t.u(9), y: t.u(108), width: t.u(82), height: t.u(12) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'mkt-waitlist',
    label: '대기 명단',
    category: '마케팅',
    ...OG_CARD,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('링크 카드', t.palette.bg, [
        eyebrow(t, 'waitlist', { x: t.u(10), y: t.u(16), width: t.u(60), height: t.u(5) }, t.u(2.4)),
        display(t, '먼저 써 보실래요?', { x: t.u(10), y: t.u(24), width: t.u(130), height: t.u(16) }, t.u(9.5)),
        body(t, '준비되는 대로 순서대로 열어 드립니다.', { x: t.u(10), y: t.u(44), width: t.u(120), height: t.u(8) }, t.u(3.2)),
        panel(t, { x: t.u(10), y: t.u(58), width: t.u(106), height: t.u(14) }, t.u(2)),
        body(t, 'you@example.com', { x: t.u(16), y: t.u(62), width: t.u(90), height: t.u(7) }, t.u(3.2)),
        ...button(t, '등록', { x: t.u(122), y: t.u(58), width: t.u(38), height: t.u(14) }, t.u(3.4)),
        body(t, '지금까지 1,284명', { x: t.u(10), y: t.u(78), width: t.u(100), height: t.u(7) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'mkt-feature-trio',
    label: '기능 셋',
    category: '마케팅',
    ...BANNER,
    themes: [['mint', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('배너', t.palette.bg, [
        ...[
          { title: '고르고 시작', note: '빈 화면 대신 591가지' },
          { title: '그대로 내보내기', note: 'PNG · SVG · pptx · PDF' },
          { title: '다시 가져오기', note: '쪽마다 한 장으로' },
        ].flatMap((feature, index) => {
          const x = t.u(16 + index * 100);
          return [
            createShape('ellipse', { x, y: t.u(24), width: t.u(14), height: t.u(14) }, {
              fill: { kind: 'solid', color: index === 0 ? t.palette.accent : t.palette.accentSoft },
              name: '표시',
            }),
            label(t, feature.title, { x, y: t.u(45), width: t.u(84), height: t.u(10) }, t.u(6.5)),
            body(t, feature.note, { x, y: t.u(60), width: t.u(84), height: t.u(8) }, t.u(3.2)),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'mkt-sale-grid',
    label: '품목별 할인',
    category: '마케팅',
    ...PORTRAIT,
    themes: [['sunset', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '품목별 할인', { x: t.u(9), y: t.u(10), width: t.u(80), height: t.u(14) }, t.u(7.5)),
        ...[
          { name: '머그', off: '30%' },
          { name: '포스터', off: '25%' },
          { name: '노트', off: '40%' },
          { name: '엽서', off: '20%' },
        ].flatMap((item, index) => {
          const x = t.u(8 + (index % 2) * 44);
          const y = t.u(32 + Math.floor(index / 2) * 40);
          const strong = index === 2;
          return [
            panel(t, { x, y, width: t.u(40), height: t.u(34) }, t.u(2), strong ? t.palette.accent : t.palette.surface),
            display(t, item.off, { x: x + t.u(5), y: y + t.u(8), width: t.u(30), height: t.u(12) }, t.u(7.5), { color: strong ? t.palette.onAccent : t.palette.ink }),
            body(t, item.name, { x: x + t.u(5), y: y + t.u(22), width: t.u(30), height: t.u(7) }, t.u(3), { color: strong ? t.palette.onAccent : t.palette.inkSoft }),
          ];
        }),
        body(t, '12월 31일까지 · 일부 품목 제외', { x: t.u(9), y: t.u(116), width: t.u(82), height: t.u(7) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'mkt-how-it-works',
    label: '쓰는 순서',
    category: '마케팅',
    ...THUMB,
    themes: [['paper', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('썸네일', t.palette.bg, [
        display(t, '이렇게 씁니다', { x: t.u(14), y: t.u(14), width: t.u(100), height: t.u(12) }, t.u(6.5)),
        ...[
          { title: '고르기', note: '분류에서 하나' },
          { title: '고치기', note: '글자와 색만' },
          { title: '내보내기', note: '원하는 형식으로' },
        ].flatMap((step, index) => {
          const x = t.u(14 + index * 52);
          return [
            createShape('ellipse', { x, y: t.u(40), width: t.u(13), height: t.u(13) }, {
              fill: { kind: 'solid', color: t.palette.accent },
              name: '순서',
            }),
            label(t, String(index + 1), { x, y: t.u(43), width: t.u(13), height: t.u(7) }, t.u(4), { align: 'center', color: t.palette.onAccent }),
            label(t, step.title, { x, y: t.u(58), width: t.u(42), height: t.u(7) }, t.u(3.8)),
            body(t, step.note, { x, y: t.u(67), width: t.u(42), height: t.u(7) }, t.u(2.8)),
          ];
        }),
        ...[0, 1].map((index) =>
          body(t, '→', { x: t.u(44 + index * 52), y: t.u(42), width: t.u(10), height: t.u(8) }, t.u(4), { align: 'center' }),
        ),
      ]),
    ],
  },
  {
    id: 'mkt-guarantee',
    label: '환불 보장',
    category: '마케팅',
    ...CARD,
    themes: [['mono', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('카드', t.palette.bg, [
        createShape('ellipse', { x: t.u(14), y: t.u(26), width: t.u(46), height: t.u(46) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '보장',
        }),
        display(t, '30', { x: t.u(14), y: t.u(38), width: t.u(46), height: t.u(16) }, t.u(11), { align: 'center' }),
        body(t, '일', { x: t.u(14), y: t.u(56), width: t.u(46), height: t.u(7) }, t.u(2.8), { align: 'center', color: t.palette.ink }),
        display(t, '마음에 들지 않으면\n돌려드립니다', { x: t.u(72), y: t.u(28), width: t.u(90), height: t.u(24) }, t.u(7)),
        body(t, '이유는 묻지 않습니다. 버튼 한 번이면 됩니다.', { x: t.u(72), y: t.u(58), width: t.u(90), height: t.u(14) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'mkt-download-app',
    label: '앱 내려받기',
    category: '마케팅',
    ...BANNER,
    themes: [['midnight', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('배너', t.palette.bg, [
        display(t, '손안에서도 그대로', { x: t.u(14), y: t.u(26), width: t.u(160), height: t.u(22) }, t.u(11)),
        body(t, '만들던 디자인이 기기 사이에서 이어집니다.', { x: t.u(14), y: t.u(58), width: t.u(160), height: t.u(10) }, t.u(3.6)),
        ...button(t, 'App Store', { x: t.u(190), y: t.u(41), width: t.u(56), height: t.u(18) }, t.u(3.6)),
        panel(t, { x: t.u(252), y: t.u(41), width: t.u(56), height: t.u(18) }, t.u(9), t.palette.surface),
        label(t, 'Google Play', { x: t.u(252), y: t.u(46), width: t.u(56), height: t.u(8) }, t.u(3.6), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'mkt-seasonal',
    label: '시즌 인사',
    category: '마케팅',
    ...CARD,
    themes: [['sunset', 'serif'], ['paper', 'sans']],
    build: (t) => [
      page('카드', t.palette.bg, [
        blob(t, { x: t.u(132), y: t.u(-14), width: t.u(54), height: t.u(54) }, 0.3),
        display(t, '올해도\n고마웠습니다', { x: t.u(14), y: t.u(20), width: t.u(110), height: t.u(28) }, t.u(9)),
        rule(t, { x: t.u(14), y: t.u(56), width: t.u(30), height: t.u(0.3) }),
        body(t, '12월 24일부터 29일까지 쉽니다. 주문은 받아 두었다가 30일부터 차례로 보내 드립니다.', { x: t.u(14), y: t.u(62), width: t.u(104), height: t.u(16) }, t.u(3) ),
        label(t, '2027년에 뵙겠습니다', { x: t.u(14), y: t.u(82), width: t.u(104), height: t.u(8) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'mkt-limited-stock',
    label: '남은 수량',
    category: '마케팅',
    ...PORTRAIT,
    themes: [['mono', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '남은 수량', { x: t.u(9), y: t.u(12), width: t.u(80), height: t.u(14) }, t.u(7.5)),
        ...[
          { name: '머그 흑백', left: 12, total: 50 },
          { name: '포스터 A2', left: 3, total: 40 },
          { name: '노트 두 권', left: 28, total: 60 },
        ].flatMap((item, index) => {
          const y = t.u(38 + index * 24);
          const low = item.left <= 5;
          return [
            label(t, item.name, { x: t.u(9), y, width: t.u(50), height: t.u(7) }, t.u(3.6)),
            label(t, `${String(item.left)} / ${String(item.total)}`, { x: t.u(61), y, width: t.u(30), height: t.u(7) }, t.u(3.4), { align: 'right', color: low ? t.palette.accent : t.palette.inkSoft }),
            panel(t, { x: t.u(9), y: y + t.u(10), width: t.u(82), height: t.u(4) }, t.u(2), t.palette.accentSoft),
            panel(t, { x: t.u(9), y: y + t.u(10), width: t.u(82 * (item.left / item.total)), height: t.u(4) }, t.u(2), t.palette.accent),
          ];
        }),
        body(t, '재입고는 1월 중순입니다.', { x: t.u(9), y: t.u(114), width: t.u(82), height: t.u(7) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'mkt-partner-offer',
    label: '제휴 혜택',
    category: '마케팅',
    ...OG_CARD,
    themes: [['mint', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('링크 카드', t.palette.bg, [
        createShape('ellipse', { x: t.u(12), y: t.u(28), width: t.u(36), height: t.u(36) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '로고 자리',
        }),
        createShape('ellipse', { x: t.u(44), y: t.u(28), width: t.u(36), height: t.u(36) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          opacity: 0.9,
          name: '로고 자리',
        }),
        display(t, '함께 쓰면\n두 달 무료', { x: t.u(94), y: t.u(24), width: t.u(88), height: t.u(28) }, t.u(9)),
        body(t, '두 서비스를 모두 쓰시는 분께 드립니다. 어느 쪽에서 가입하셔도 됩니다.', { x: t.u(94), y: t.u(58), width: t.u(84), height: t.u(14) }, t.u(3.2)),
        label(t, '12월 한정', { x: t.u(94), y: t.u(76), width: t.u(84), height: t.u(8) }, t.u(3.4), { color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'mkt-tutorial-thumb',
    label: '강의 썸네일',
    category: '마케팅',
    ...THUMB,
    themes: [['paper', 'serif'], ['mono', 'sans']],
    build: (t) => [
      page('썸네일', t.palette.bg, [
        panel(t, { x: t.u(8), y: t.u(8), width: t.u(161), height: t.u(58) }, t.u(2), t.palette.accentSoft),
        createShape('ellipse', { x: t.u(78), y: t.u(26), width: t.u(22), height: t.u(22) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '재생',
        }),
        label(t, '▶', { x: t.u(78), y: t.u(32), width: t.u(22), height: t.u(10) }, t.u(6), { align: 'center', color: t.palette.onAccent }),
        display(t, '처음 열었을 때', { x: t.u(8), y: t.u(72), width: t.u(110), height: t.u(12) }, t.u(6.5)),
        body(t, '1장 · 6분', { x: t.u(8), y: t.u(86), width: t.u(60), height: t.u(7) }, t.u(3)),
      ]),
    ],
  },
  {
    id: 'mkt-free-shipping',
    label: '무료 배송',
    category: '마케팅',
    ...BANNER,
    themes: [['mint', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('배너', t.palette.bg, [
        blob(t, { x: t.u(264), y: t.u(-30), width: t.u(100), height: t.u(100) }, 0.45),
        eyebrow(t, 'free shipping', { x: t.u(8), y: t.u(20), width: t.u(120), height: t.u(8) }, t.u(3.4)),
        display(t, '배송비 0원', { x: t.u(8), y: t.u(28), width: t.u(160), height: t.u(32) }, t.u(21)),
        body(t, '3만원 이상 주문하시면 전국 어디나 무료로 보내 드립니다.', { x: t.u(8), y: t.u(68), width: t.u(150), height: t.u(14) }, t.u(4.4)),
        ...button(t, '지금 담기', { x: t.u(196), y: t.u(32), width: t.u(62), height: t.u(18) }, t.u(5.4)),
        label(t, '12월 31일까지', { x: t.u(196), y: t.u(57), width: t.u(62), height: t.u(9) }, t.u(3.6), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'mkt-split-before-after',
    label: '전후 비교',
    category: '마케팅',
    ...OG_CARD,
    themes: [['mono', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('링크 카드', t.palette.bg, [
        display(t, '바꾸기 전과 바꾼 뒤', { x: t.u(10), y: t.u(6), width: t.u(170), height: t.u(12) }, t.u(7)),
        panel(t, { x: t.u(10), y: t.u(24), width: t.u(80), height: t.u(60) }, t.u(3), t.palette.accentSoft),
        label(t, '전', { x: t.u(18), y: t.u(31), width: t.u(64), height: t.u(8) }, t.u(4.4)),
        body(t, '템플릿을 하나씩 손으로 고쳤습니다. 한 장에 20분, 열 장이면 하루가 갔습니다.', { x: t.u(18), y: t.u(44), width: t.u(64), height: t.u(32) }, t.u(3.6), { color: t.palette.ink }),
        panel(t, { x: t.u(100), y: t.u(24), width: t.u(80), height: t.u(60) }, t.u(3), t.palette.accent),
        label(t, '후', { x: t.u(108), y: t.u(31), width: t.u(64), height: t.u(8) }, t.u(4.4), { color: t.palette.onAccent }),
        body(t, '브랜드 키트를 한 번 적용하면 열 장이 같은 색으로 맞춰집니다. 20분이면 끝납니다.', { x: t.u(108), y: t.u(44), width: t.u(64), height: t.u(32) }, t.u(3.6), { color: t.palette.onAccent }),
        body(t, '같은 디자인, 같은 사람. 달라진 것은 순서뿐입니다.', { x: t.u(10), y: t.u(88), width: t.u(170), height: t.u(8) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'mkt-event-recap',
    label: '행사 결산',
    category: '마케팅',
    ...THUMB,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('섬네일', t.palette.bg, [
        eyebrow(t, 'recap', { x: t.u(12), y: t.u(13), width: t.u(80), height: t.u(7) }, t.u(3.2)),
        display(t, '지난 행사,\n숫자로 봅니다', { x: t.u(12), y: t.u(23), width: t.u(120), height: t.u(26) }, t.u(10)),
        rule(t, { x: t.u(12), y: t.u(55), width: t.u(154), height: t.u(0.3) }),
        display(t, '1,280', { x: t.u(12), y: t.u(62), width: t.u(48), height: t.u(14) }, t.u(10), { color: t.palette.accent }),
        body(t, '찾아온 사람', { x: t.u(12), y: t.u(79), width: t.u(48), height: t.u(7) }, t.u(3.2)),
        display(t, '36', { x: t.u(66), y: t.u(62), width: t.u(48), height: t.u(14) }, t.u(10), { color: t.palette.accent }),
        body(t, '참여한 팀', { x: t.u(66), y: t.u(79), width: t.u(48), height: t.u(7) }, t.u(3.2)),
        display(t, '9시간', { x: t.u(120), y: t.u(62), width: t.u(46), height: t.u(14) }, t.u(10), { color: t.palette.accent }),
        body(t, '이어진 발표', { x: t.u(120), y: t.u(79), width: t.u(46), height: t.u(7) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'mkt-trial-card',
    label: '무료 체험',
    category: '마케팅',
    ...CARD,
    themes: [['paper', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('카드', t.palette.bg, [
        blob(t, { x: t.u(138), y: t.u(56), width: t.u(62), height: t.u(62) }, 0.4),
        eyebrow(t, 'free trial', { x: t.u(10), y: t.u(14), width: t.u(90), height: t.u(7) }, t.u(3.2)),
        display(t, '14일 무료', { x: t.u(10), y: t.u(24), width: t.u(120), height: t.u(22) }, t.u(13)),
        body(t, '카드를 등록하지 않아도 시작할 수 있습니다. 마음에 들지 않으면 아무것도 하지 않으셔도 그대로 끝납니다.', { x: t.u(10), y: t.u(52), width: t.u(104), height: t.u(22) }, t.u(3.8)),
        ...button(t, '체험 시작하기', { x: t.u(10), y: t.u(80), width: t.u(54), height: t.u(13) }, t.u(4.2)),
        label(t, '설치 없이 바로', { x: t.u(70), y: t.u(83), width: t.u(50), height: t.u(8) }, t.u(3.4), { color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'mkt-vertical-offer',
    label: '세로 광고',
    category: '마케팅',
    ...PORTRAIT,
    themes: [['sunset', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('세로 광고', t.palette.bg, [
        createShape('rectangle', { x: t.u(8), y: t.u(9), width: t.u(84), height: t.u(48) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          radius: t.u(3),
          name: '제품 사진',
        }),
        eyebrow(t, 'new', { x: t.u(9), y: t.u(63), width: t.u(82), height: t.u(6) }, t.u(2.8)),
        display(t, '한 손에 담기는\n에스프레소', { x: t.u(9), y: t.u(71), width: t.u(82), height: t.u(22) }, t.u(7.5)),
        label(t, '49,000원', { x: t.u(9), y: t.u(96), width: t.u(44), height: t.u(8) }, t.u(5), { color: t.palette.accent }),
        body(t, '무료 배송', { x: t.u(55), y: t.u(98), width: t.u(36), height: t.u(7) }, t.u(3.2), { align: 'right' }),
        ...button(t, '사러 가기', { x: t.u(9), y: t.u(108), width: t.u(82), height: t.u(11) }, t.u(4)),
      ]),
    ],
  },
];
