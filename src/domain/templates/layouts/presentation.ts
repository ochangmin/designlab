/** Forty slide arrangements, all 1920 × 1080. */

import { createShape } from '../../elements.js';
import { page } from '../../templateBuilders.js';
import type { DesignElement } from '../../document.js';
import type { Layout } from '../compose.js';
import { bar, blob, body, display, eyebrow, label, panel, rule, type Theme } from '../theme.js';

const SLIDE = { width: 1920, height: 1080 };

/** A figure and its caption, the unit a metrics slide repeats. */
const stat = (t: Theme, x: number, value: string, caption: string, color?: string): readonly DesignElement[] => [
  display(t, value, { x, y: t.u(42), width: t.u(42), height: t.u(18) }, t.u(14), { ...(color === undefined ? {} : { color }) }),
  body(t, caption, { x, y: t.u(62), width: t.u(42), height: t.u(8) }, t.u(3.2)),
];

export const PRESENTATION_LAYOUTS: readonly Layout[] = [
  {
    id: 'deck-title',
    label: '표지',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('표지', t.palette.bg, [
        bar(t, { x: 0, y: 0, width: t.u(1.6), height: t.u(100) }),
        blob(t, { x: t.u(148), y: t.u(16), width: t.u(38), height: t.u(38) }, 0.7),
        display(t, '발표 제목을 적으세요', { x: t.u(16), y: t.u(36), width: t.u(120), height: t.u(18) }, t.u(11)),
        body(t, '부제목 한 줄', { x: t.u(16), y: t.u(56), width: t.u(110), height: t.u(10) }, t.u(4.4)),
        eyebrow(t, '2026년 3월 · 팀 이름', { x: t.u(16), y: t.u(82), width: t.u(90), height: t.u(7) }, t.u(2.6)),
      ]),
    ],
  },
  {
    id: 'deck-agenda',
    label: '목차',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('목차', t.palette.bg, [
        display(t, '오늘 다룰 내용', { x: t.u(16), y: t.u(14), width: t.u(100), height: t.u(12) }, t.u(7.6)),
        rule(t, { x: t.u(16), y: t.u(30), width: t.u(156), height: t.u(0.3) }),
        body(t, '01   배경과 문제\n02   지금까지의 결과\n03   올해의 선택\n04   실행 계획', { x: t.u(16), y: t.u(38), width: t.u(130), height: t.u(46) }, t.u(5)),
      ]),
    ],
  },
  {
    id: 'deck-section',
    label: '섹션 구분',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('섹션', t.palette.bg, [
        display(t, '01', { x: t.u(16), y: t.u(28), width: t.u(40), height: t.u(28) }, t.u(24), { color: t.palette.accentSoft }),
        display(t, '배경과 문제', { x: t.u(16), y: t.u(58), width: t.u(120), height: t.u(14) }, t.u(9)),
        bar(t, { x: t.u(16), y: t.u(76), width: t.u(20), height: t.u(1) }),
      ]),
    ],
  },
  {
    id: 'deck-two-column',
    label: '두 단 본문',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('본문', t.palette.bg, [
        display(t, '무엇이 달라졌나', { x: t.u(16), y: t.u(13), width: t.u(120), height: t.u(12) }, t.u(7.2)),
        bar(t, { x: t.u(16), y: t.u(30), width: t.u(6), height: t.u(0.8) }),
        label(t, '사용자', { x: t.u(16), y: t.u(36), width: t.u(70), height: t.u(8) }, t.u(4.4)),
        body(t, '모바일에서 먼저 열어보고, 결정은 데스크톱에서 합니다. 첫 화면에서 결과를 보여주지 못하면 다음 단계로 가지 않습니다.', { x: t.u(16), y: t.u(46), width: t.u(70), height: t.u(30) }, t.u(3.4)),
        bar(t, { x: t.u(100), y: t.u(30), width: t.u(6), height: t.u(0.8) }, t.palette.inkSoft),
        label(t, '시장', { x: t.u(100), y: t.u(36), width: t.u(70), height: t.u(8) }, t.u(4.4)),
        body(t, '경쟁 제품이 무료 구간을 넓히면서, 가격이 아니라 완성까지 걸리는 시간이 선택 기준이 되었습니다.', { x: t.u(100), y: t.u(46), width: t.u(70), height: t.u(30) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'deck-stats',
    label: '지표 세 개',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('지표', t.palette.bg, [
        display(t, '핵심 지표', { x: t.u(16), y: t.u(13), width: t.u(100), height: t.u(12) }, t.u(7.2)),
        rule(t, { x: t.u(16), y: t.u(34), width: t.u(156), height: t.u(0.3) }),
        ...stat(t, t.u(16), '+42%', '주간 활성 사용자', t.palette.accent),
        ...stat(t, t.u(72), '2.4배', '첫 완성률'),
        ...stat(t, t.u(128), '18일', '평균 재방문 주기', t.palette.inkSoft),
      ]),
    ],
  },
  {
    id: 'deck-quote',
    label: '인용 슬라이드',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('인용', t.palette.bg, [
        display(t, '“', { x: t.u(14), y: t.u(10), width: t.u(24), height: t.u(26) }, t.u(26), { color: t.palette.accentSoft }),
        display(t, '덜어낼 것이 없을 때\n비로소 완성된다', { x: t.u(16), y: t.u(34), width: t.u(150), height: t.u(30) }, t.u(9)),
        body(t, '생텍쥐페리', { x: t.u(16), y: t.u(72), width: t.u(80), height: t.u(8) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'deck-compare',
    label: '비교 표',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('비교', t.palette.bg, [
        display(t, '두 가지 선택', { x: t.u(16), y: t.u(12), width: t.u(100), height: t.u(12) }, t.u(7.2)),
        panel(t, { x: t.u(16), y: t.u(32), width: t.u(74), height: t.u(54) }, t.u(2)),
        label(t, '지금 방식', { x: t.u(23), y: t.u(39), width: t.u(60), height: t.u(8) }, t.u(4.4)),
        body(t, '· 매번 새로 만든다\n· 결과가 사람마다 다르다\n· 수정에 시간이 걸린다', { x: t.u(23), y: t.u(50), width: t.u(60), height: t.u(28) }, t.u(3.2)),
        panel(t, { x: t.u(98), y: t.u(32), width: t.u(74), height: t.u(54) }, t.u(2), t.palette.accent),
        label(t, '바꾼 뒤', { x: t.u(105), y: t.u(39), width: t.u(60), height: t.u(8) }, t.u(4.4), { color: t.palette.onAccent }),
        body(t, '· 템플릿에서 시작한다\n· 결과가 일정하다\n· 고치기만 하면 된다', { x: t.u(105), y: t.u(50), width: t.u(60), height: t.u(28) }, t.u(3.2), { color: t.palette.onAccent }),
      ]),
    ],
  },
  {
    id: 'deck-timeline',
    label: '일정',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('일정', t.palette.bg, [
        display(t, '진행 계획', { x: t.u(16), y: t.u(13), width: t.u(100), height: t.u(12) }, t.u(7.2)),
        createShape('line', { x: t.u(16), y: t.u(56), width: t.u(156), height: t.u(0.6) }, {
          stroke: { color: t.palette.accentSoft, width: Math.max(2, t.u(0.6)), dash: 0 },
          name: '일정선',
        }),
        ...[0, 1, 2, 3].flatMap((index) => {
          const x = t.u(16 + index * 40);
          return [
            createShape('ellipse', { x, y: t.u(52), width: t.u(5), height: t.u(5) }, {
              fill: { kind: 'solid', color: t.palette.accent },
              name: '시점',
            }),
            label(t, `${index + 1}분기`, { x, y: t.u(38), width: t.u(34), height: t.u(8) }, t.u(3.8)),
            body(t, ['준비', '시범 운영', '정식 공개', '확장'][index] ?? '', { x, y: t.u(62), width: t.u(34), height: t.u(10) }, t.u(3.2)),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-image-text',
    label: '그림과 글',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('본문', t.palette.bg, [
        panel(t, { x: t.u(96), y: t.u(12), width: t.u(76), height: t.u(76) }, t.u(2), t.palette.accentSoft),
        body(t, '이미지 자리', { x: t.u(96), y: t.u(48), width: t.u(76), height: t.u(8) }, t.u(3.4), { align: 'center' }),
        display(t, '보여주고\n설명한다', { x: t.u(16), y: t.u(24), width: t.u(70), height: t.u(28) }, t.u(8.4)),
        body(t, '왼쪽에서 설명하고 오른쪽에서 보여주면, 듣는 사람이 눈을 옮기지 않고 따라올 수 있습니다.', { x: t.u(16), y: t.u(58), width: t.u(68), height: t.u(26) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'deck-closing',
    label: '마무리',
    category: '프레젠테이션',
    ...SLIDE,
    build: (t) => [
      page('마무리', t.palette.bg, [
        display(t, '감사합니다', { x: t.u(16), y: t.u(38), width: t.u(120), height: t.u(18) }, t.u(12)),
        body(t, '질문은 언제든 — team@example.com', { x: t.u(16), y: t.u(60), width: t.u(120), height: t.u(10) }, t.u(4)),
        bar(t, { x: t.u(16), y: t.u(78), width: t.u(18), height: t.u(1) }),
      ]),
    ],
  },
  {
    id: 'deck-three-cards',
    label: '카드 세 장',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('본문', t.palette.bg, [
        display(t, '세 가지 축', { x: t.u(16), y: t.u(13), width: t.u(100), height: t.u(12) }, t.u(7.2)),
        ...[
          { title: '빠르게', note: '시작까지 걸리는 시간을 줄인다' },
          { title: '일정하게', note: '누가 만들어도 같은 수준이 나온다' },
          { title: '멀리', note: '한 번 만든 것을 계속 쓴다' },
        ].flatMap((card, index) => {
          const x = t.u(16 + index * 53);
          const highlight = index === 2;
          return [
            panel(t, { x, y: t.u(34), width: t.u(47), height: t.u(50) }, t.u(2), highlight ? t.palette.accent : t.palette.surface),
            label(t, card.title, { x: x + t.u(6), y: t.u(42), width: t.u(35), height: t.u(9) }, t.u(5), {
              ...(highlight ? { color: t.palette.onAccent } : {}),
            }),
            body(t, card.note, { x: x + t.u(6), y: t.u(54), width: t.u(35), height: t.u(22) }, t.u(3.2), {
              ...(highlight ? { color: t.palette.onAccent } : {}),
            }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-process',
    label: '진행 단계',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['sunset', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('과정', t.palette.bg, [
        display(t, '어떻게 진행하나', { x: t.u(16), y: t.u(13), width: t.u(110), height: t.u(12) }, t.u(7.2)),
        ...['듣기', '만들기', '보여주기', '고치기'].flatMap((step, index) => {
          const x = t.u(16 + index * 40);
          return [
            display(t, `0${index + 1}`, { x, y: t.u(36), width: t.u(34), height: t.u(14) }, t.u(10), { color: t.palette.accentSoft }),
            label(t, step, { x, y: t.u(52), width: t.u(34), height: t.u(9) }, t.u(4.6)),
            body(t, '한 줄 설명', { x, y: t.u(63), width: t.u(34), height: t.u(8) }, t.u(3)),
            ...(index < 3 ? [bar(t, { x: x + t.u(34), y: t.u(42), width: t.u(4), height: t.u(0.8) })] : []),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-team',
    label: '팀 소개',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mint', 'serif'], ['midnight', 'sans']],
    build: (t) => [
      page('팀', t.palette.bg, [
        display(t, '함께 만드는 사람들', { x: t.u(16), y: t.u(13), width: t.u(120), height: t.u(12) }, t.u(7.2)),
        ...[
          { name: '김하늘', role: '대표 · 디자인' },
          { name: '이도윤', role: '엔지니어링' },
          { name: '박서진', role: '그로스' },
          { name: '최은우', role: '운영' },
        ].flatMap((person, index) => {
          const x = t.u(16 + index * 40);
          return [
            createShape('ellipse', { x, y: t.u(36), width: t.u(24), height: t.u(24) }, {
              fill: { kind: 'solid', color: t.palette.accentSoft },
              name: '사진 자리',
            }),
            label(t, person.name, { x, y: t.u(64), width: t.u(24), height: t.u(8) }, t.u(4), { align: 'center' }),
            body(t, person.role, { x, y: t.u(73), width: t.u(24), height: t.u(7) }, t.u(2.8), { align: 'center' }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-before-after',
    label: '전과 후',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['paper', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('결과', t.palette.bg, [
        display(t, '무엇이 달라졌나', { x: t.u(16), y: t.u(13), width: t.u(110), height: t.u(12) }, t.u(7.2)),
        panel(t, { x: t.u(16), y: t.u(34), width: t.u(68), height: t.u(50) }, t.u(2)),
        eyebrow(t, 'before', { x: t.u(23), y: t.u(41), width: t.u(50), height: t.u(7) }, t.u(3), { color: t.palette.inkSoft }),
        display(t, '3시간', { x: t.u(23), y: t.u(52), width: t.u(54), height: t.u(14) }, t.u(10), { color: t.palette.inkSoft }),
        body(t, '포스터 한 장을 만드는 데', { x: t.u(23), y: t.u(70), width: t.u(54), height: t.u(8) }, t.u(3.2)),
        panel(t, { x: t.u(104), y: t.u(34), width: t.u(68), height: t.u(50) }, t.u(2), t.palette.accent),
        eyebrow(t, 'after', { x: t.u(111), y: t.u(41), width: t.u(50), height: t.u(7) }, t.u(3), { color: t.palette.onAccent }),
        display(t, '25분', { x: t.u(111), y: t.u(52), width: t.u(54), height: t.u(14) }, t.u(10), { color: t.palette.onAccent }),
        body(t, '템플릿에서 시작했을 때', { x: t.u(111), y: t.u(70), width: t.u(54), height: t.u(8) }, t.u(3.2), { color: t.palette.onAccent }),
      ]),
    ],
  },
  {
    id: 'deck-question',
    label: '질문 한 줄',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('질문', t.palette.bg, [
        eyebrow(t, '생각해 볼 것', { x: t.u(16), y: t.u(28), width: t.u(100), height: t.u(8) }, t.u(3)),
        display(t, '우리가 정말\n풀려는 문제는 무엇인가?', { x: t.u(16), y: t.u(40), width: t.u(150), height: t.u(34) }, t.u(10)),
        bar(t, { x: t.u(16), y: t.u(80), width: t.u(20), height: t.u(1) }),
      ]),
    ],
  },
  {
    id: 'deck-table',
    label: '표',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mono', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('비교표', t.palette.bg, [
        eyebrow(t, 'comparison', { x: t.u(11), y: t.u(12), width: t.u(60), height: t.u(5) }, t.u(2.2)),
        display(t, '항목별 비교', { x: t.u(11), y: t.u(18), width: t.u(100), height: t.u(12) }, t.u(7)),
        panel(t, { x: t.u(11), y: t.u(36), width: t.u(155), height: t.u(9) }, t.u(1), t.palette.accentSoft),
        label(t, '항목', { x: t.u(15), y: t.u(38.5), width: t.u(60), height: t.u(5) }, t.u(3)),
        label(t, '지난해', { x: t.u(100), y: t.u(38.5), width: t.u(28), height: t.u(5) }, t.u(3), { align: 'right' }),
        label(t, '올해', { x: t.u(134), y: t.u(38.5), width: t.u(28), height: t.u(5) }, t.u(3), { align: 'right' }),
        ...[
          { name: '템플릿 수', before: '31', after: '491' },
          { name: '분류', before: '2', after: '4' },
          { name: '내보내기 형식', before: '2', after: '5' },
          { name: '평균 작업 시간', before: '42분', after: '11분' },
        ].flatMap((row, index) => {
          const y = t.u(49 + index * 12);
          return [
            body(t, row.name, { x: t.u(15), y, width: t.u(60), height: t.u(6) }, t.u(3), { color: t.palette.ink }),
            body(t, row.before, { x: t.u(100), y, width: t.u(28), height: t.u(6) }, t.u(3), { align: 'right' }),
            label(t, row.after, { x: t.u(134), y, width: t.u(28), height: t.u(6) }, t.u(3.2), { align: 'right', color: t.palette.accent }),
            rule(t, { x: t.u(11), y: y + t.u(9), width: t.u(155), height: t.u(0.2) }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-roadmap',
    label: '분기 계획',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('계획', t.palette.bg, [
        display(t, '올해 분기 계획', { x: t.u(11), y: t.u(13), width: t.u(110), height: t.u(12) }, t.u(7)),
        ...[
          { quarter: 'Q1', items: '문서 모델\n편집기 기본' },
          { quarter: 'Q2', items: '템플릿 갤러리\n내보내기' },
          { quarter: 'Q3', items: 'pptx 주고받기\nPDF 엔진' },
          { quarter: 'Q4', items: '계정과 저장\n공유 링크' },
        ].flatMap((column, index) => {
          const x = t.u(11 + index * 39.5);
          const highlighted = index === 2;
          return [
            panel(t, { x, y: t.u(34), width: t.u(35), height: t.u(52) }, t.u(2), highlighted ? t.palette.accent : t.palette.surface),
            display(t, column.quarter, { x: x + t.u(4), y: t.u(40), width: t.u(27), height: t.u(10) }, t.u(6.5), { color: highlighted ? t.palette.onAccent : t.palette.ink }),
            body(t, column.items, { x: x + t.u(4), y: t.u(54), width: t.u(27), height: t.u(26) }, t.u(2.8), { color: highlighted ? t.palette.onAccent : t.palette.inkSoft }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-big-number',
    label: '한 숫자',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['sunset', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('성과', t.palette.bg, [
        bar(t, { x: t.u(152), y: t.u(20), width: t.u(14), height: t.u(60) }, t.palette.accent),
        eyebrow(t, 'result', { x: t.u(11), y: t.u(22), width: t.u(50), height: t.u(5) }, t.u(2.4)),
        display(t, '2.4배', { x: t.u(11), y: t.u(30), width: t.u(110), height: t.u(34) }, t.u(26)),
        rule(t, { x: t.u(11), y: t.u(70), width: t.u(60), height: t.u(0.3) }),
        body(t, '한 장을 만드는 데 걸리는 시간이 줄어든 만큼, 같은 시간에 만들 수 있는 양이 늘었습니다.', { x: t.u(11), y: t.u(76), width: t.u(90), height: t.u(14) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'deck-chart-bars',
    label: '막대 그래프',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mint', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('추이', t.palette.bg, [
        display(t, '월별 추이', { x: t.u(11), y: t.u(12), width: t.u(100), height: t.u(11) }, t.u(6.5)),
        body(t, '단위: 만들어진 디자인 수', { x: t.u(11), y: t.u(26), width: t.u(80), height: t.u(6) }, t.u(2.6)),
        ...[
          { month: '6월', height: 18 },
          { month: '7월', height: 26 },
          { month: '8월', height: 23 },
          { month: '9월', height: 34 },
          { month: '10월', height: 41 },
          { month: '11월', height: 48 },
        ].flatMap((column, index) => {
          const x = t.u(16 + index * 25);
          const last = index === 5;
          return [
            createShape('rectangle', { x, y: t.u(80 - column.height), width: t.u(15), height: t.u(column.height) }, {
              fill: { kind: 'solid', color: last ? t.palette.accent : t.palette.accentSoft },
              radius: t.u(0.8),
              name: '막대',
            }),
            body(t, column.month, { x, y: t.u(83), width: t.u(15), height: t.u(6) }, t.u(2.6), { align: 'center' }),
          ];
        }),
        rule(t, { x: t.u(11), y: t.u(80), width: t.u(155), height: t.u(0.2) }),
      ]),
    ],
  },
  {
    id: 'deck-contact',
    label: '연락처',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['paper', 'serif'], ['midnight', 'sans']],
    build: (t) => [
      page('연락처', t.palette.bg, [
        display(t, '함께 만들어요', { x: t.u(11), y: t.u(26), width: t.u(120), height: t.u(16) }, t.u(11)),
        rule(t, { x: t.u(11), y: t.u(52), width: t.u(155), height: t.u(0.3) }),
        ...[
          { kind: '이메일', value: 'hello@example.com' },
          { kind: '전화', value: '02 1234 5678' },
          { kind: '주소', value: '서울 성동구 성수동' },
        ].flatMap((item, index) => {
          const x = t.u(11 + index * 53);
          return [
            eyebrow(t, item.kind, { x, y: t.u(60), width: t.u(48), height: t.u(5) }, t.u(2.4)),
            label(t, item.value, { x, y: t.u(67), width: t.u(48), height: t.u(8) }, t.u(3.6)),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-share-bar',
    label: '점유 비율',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mint', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('비율', t.palette.bg, [
        display(t, '어디에 시간을 썼나', { x: t.u(11), y: t.u(14), width: t.u(120), height: t.u(12) }, t.u(6.5)),
        ...[
          { label: '만들기', share: 70, color: t.palette.accent },
          { label: '고치기', share: 50, color: t.palette.accentSoft },
          { label: '기다리기', share: 35, color: t.palette.inkSoft },
        ].flatMap((segment, index, all) => {
          const before = all.slice(0, index).reduce((sum, item) => sum + item.share, 0);
          return [
            createShape('rectangle', { x: t.u(11 + before), y: t.u(40), width: t.u(segment.share), height: t.u(14) }, {
              fill: { kind: 'solid', color: segment.color },
              name: '구간',
            }),
            createShape('ellipse', { x: t.u(11 + index * 52), y: t.u(66), width: t.u(5), height: t.u(5) }, {
              fill: { kind: 'solid', color: segment.color },
              name: '범례 점',
            }),
            label(t, `${segment.label}  ${String(Math.round((segment.share / 155) * 100))}%`, { x: t.u(19 + index * 52), y: t.u(65), width: t.u(44), height: t.u(7) }, t.u(3.4)),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-matrix',
    label: '네 분면',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mono', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('우선순위', t.palette.bg, [
        display(t, '무엇을 먼저 할까', { x: t.u(11), y: t.u(10), width: t.u(120), height: t.u(11) }, t.u(6.5)),
        ...[
          { title: '지금 한다', note: '중요하고 급한 것', fill: true },
          { title: '날짜를 잡는다', note: '중요하지만 급하지 않은 것', fill: false },
          { title: '넘긴다', note: '급하지만 덜 중요한 것', fill: false },
          { title: '하지 않는다', note: '둘 다 아닌 것', fill: false },
        ].flatMap((cell, index) => {
          const x = t.u(24 + (index % 2) * 71);
          const y = t.u(30 + Math.floor(index / 2) * 31);
          return [
            panel(t, { x, y, width: t.u(68), height: t.u(28) }, t.u(2), cell.fill ? t.palette.accent : t.palette.surface),
            label(t, cell.title, { x: x + t.u(5), y: y + t.u(6), width: t.u(58), height: t.u(7) }, t.u(4), { color: cell.fill ? t.palette.onAccent : t.palette.ink }),
            body(t, cell.note, { x: x + t.u(5), y: y + t.u(15), width: t.u(58), height: t.u(8) }, t.u(2.8), { color: cell.fill ? t.palette.onAccent : t.palette.inkSoft }),
          ];
        }),
        body(t, '중요도', { x: t.u(11), y: t.u(52), width: t.u(12), height: t.u(6) }, t.u(2.6)),
        body(t, '급한 정도  →', { x: t.u(24), y: t.u(92), width: t.u(60), height: t.u(6) }, t.u(2.6)),
      ]),
    ],
  },
  {
    id: 'deck-checklist',
    label: '점검표',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['midnight', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('점검', t.palette.bg, [
        display(t, '내보내기 전 점검', { x: t.u(11), y: t.u(14), width: t.u(120), height: t.u(12) }, t.u(6.5)),
        ...[
          '페이지 크기가 맞는가',
          '글꼴이 모두 들어갔는가',
          '이미지가 흐리지 않은가',
          '여백이 잘리지 않는가',
          '맞춤법을 한 번 더',
          '파일 이름에 날짜를',
          '보내는 사람 이름',
          '되돌릴 방법이 있는가',
        ].flatMap((item, index) => {
          const x = t.u(11 + (index % 2) * 80);
          const y = t.u(38 + Math.floor(index / 2) * 15);
          return [
            createShape('rectangle', { x, y, width: t.u(6), height: t.u(6) }, {
              fill: { kind: 'solid', color: index < 5 ? t.palette.accent : t.palette.accentSoft },
              radius: t.u(1.5),
              name: '체크',
            }),
            body(t, item, { x: x + t.u(10), y: y + t.u(0.5), width: t.u(64), height: t.u(7) }, t.u(3.2), { color: t.palette.ink }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-screenshot',
    label: '화면 소개',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['paper', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('화면', t.palette.bg, [
        panel(t, { x: t.u(62), y: t.u(16), width: t.u(104), height: t.u(68) }, t.u(2)),
        body(t, '화면 이미지를 여기로', { x: t.u(62), y: t.u(46), width: t.u(104), height: t.u(8) }, t.u(3), { align: 'center' }),
        eyebrow(t, 'what changed', { x: t.u(11), y: t.u(22), width: t.u(44), height: t.u(5) }, t.u(2.2)),
        display(t, '고를 것이\n먼저 보입니다', { x: t.u(11), y: t.u(30), width: t.u(44), height: t.u(24) }, t.u(6)),
        bar(t, { x: t.u(11), y: t.u(60), width: t.u(10), height: t.u(0.9) }),
        body(t, '빈 화면 대신 분류를 먼저 보여 주고, 고른 뒤에야 편집기를 엽니다.', { x: t.u(11), y: t.u(66), width: t.u(44), height: t.u(18) }, t.u(2.9)),
      ]),
    ],
  },
  {
    id: 'deck-schedule',
    label: '일정표',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['sunset', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('일정', t.palette.bg, [
        display(t, '하루 일정', { x: t.u(11), y: t.u(12), width: t.u(100), height: t.u(12) }, t.u(6.5)),
        ...[
          { time: '10:00', title: '여는 인사', note: '무엇을 만들고 왔는지' },
          { time: '10:30', title: '배치 읽기', note: '좋은 배치는 어디가 다른가' },
          { time: '12:00', title: '점심', note: '' },
          { time: '13:30', title: '직접 고치기', note: '가져온 파일을 함께' },
          { time: '16:00', title: '내보내기', note: 'pptx와 PDF로 한 번씩' },
        ].flatMap((row, index) => {
          const y = t.u(32 + index * 13);
          return [
            label(t, row.time, { x: t.u(11), y, width: t.u(22), height: t.u(7) }, t.u(3.6), { color: t.palette.accent }),
            label(t, row.title, { x: t.u(38), y, width: t.u(50), height: t.u(7) }, t.u(3.6)),
            ...(row.note === ''
              ? []
              : [body(t, row.note, { x: t.u(92), y: t.u(32.5 + index * 13), width: t.u(74), height: t.u(7) }, t.u(3))]),
            rule(t, { x: t.u(11), y: y + t.u(10), width: t.u(155), height: t.u(0.2) }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-funnel',
    label: '깔때기',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['midnight', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('단계', t.palette.bg, [
        display(t, '어디서 줄어드나', { x: t.u(11), y: t.u(12), width: t.u(120), height: t.u(12) }, t.u(6.5)),
        ...[
          { stage: '방문', value: '12,400', width: 140 },
          { stage: '가입', value: '3,900', width: 108 },
          { stage: '첫 디자인', value: '1,750', width: 76 },
          { stage: '다시 방문', value: '620', width: 44 },
        ].flatMap((step, index) => {
          const y = t.u(32 + index * 16);
          const x = t.u(11 + (155 - step.width) / 2);
          return [
            createShape('rectangle', { x, y, width: t.u(step.width), height: t.u(12) }, {
              fill: { kind: 'solid', color: index === 3 ? t.palette.accent : t.palette.accentSoft },
              radius: t.u(1),
              name: '단계',
            }),
            label(t, step.stage, { x: x + t.u(5), y: y + t.u(3), width: t.u(40), height: t.u(7) }, t.u(3.4), { color: index === 3 ? t.palette.onAccent : t.palette.ink }),
            label(t, step.value, { x: x + t.u(step.width - 45), y: y + t.u(3), width: t.u(40), height: t.u(7) }, t.u(3.4), { align: 'right', color: index === 3 ? t.palette.onAccent : t.palette.ink }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-logo-wall',
    label: '함께한 곳',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['paper', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('고객사', t.palette.bg, [
        display(t, '함께한 곳', { x: t.u(11), y: t.u(12), width: t.u(100), height: t.u(12) }, t.u(6.5)),
        ...Array.from({ length: 8 }, (_, index) => index).flatMap((index) => {
          const x = t.u(11 + (index % 4) * 39.5);
          const y = t.u(34 + Math.floor(index / 4) * 28);
          return [
            panel(t, { x, y, width: t.u(35), height: t.u(22) }, t.u(2)),
            body(t, '로고', { x, y: y + t.u(8), width: t.u(35), height: t.u(7) }, t.u(2.8), { align: 'center' }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-definition',
    label: '용어 정리',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mono', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('용어', t.palette.bg, [
        display(t, '먼저 맞출 말', { x: t.u(11), y: t.u(12), width: t.u(110), height: t.u(12) }, t.u(6.5)),
        ...[
          { term: '배치', note: '글과 그림이 어디에 놓이는지. 색과 서체는 여기에 들어가지 않는다.' },
          { term: '테마', note: '색과 서체. 배치 하나에 테마를 입혀 여러 장이 나온다.' },
          { term: '템플릿', note: '배치와 테마가 만나 실제로 열 수 있게 된 한 장.' },
        ].flatMap((row, index) => {
          const y = t.u(34 + index * 20);
          return [
            label(t, row.term, { x: t.u(11), y, width: t.u(40), height: t.u(8) }, t.u(4.4), { color: t.palette.accent }),
            body(t, row.note, { x: t.u(56), y, width: t.u(110), height: t.u(14) }, t.u(3.2)),
            rule(t, { x: t.u(11), y: y + t.u(15), width: t.u(155), height: t.u(0.2) }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-gantt',
    label: '일정 막대',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mint', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('일정', t.palette.bg, [
        display(t, '언제 무엇을', { x: t.u(11), y: t.u(10), width: t.u(110), height: t.u(11) }, t.u(6.5)),
        ...['1월', '2월', '3월', '4월'].map((month, index) =>
          eyebrow(t, month, { x: t.u(52 + index * 29), y: t.u(30), width: t.u(26), height: t.u(5) }, t.u(2.2)),
        ),
        ...[
          { name: '조사', start: 0, span: 1.2 },
          { name: '설계', start: 0.8, span: 1.4 },
          { name: '만들기', start: 1.6, span: 2 },
          { name: '다듬기', start: 3, span: 1 },
        ].flatMap((row, index) => {
          const y = t.u(40 + index * 14);
          return [
            label(t, row.name, { x: t.u(11), y: y + t.u(1), width: t.u(36), height: t.u(7) }, t.u(3.4)),
            createShape('rectangle', { x: t.u(52 + row.start * 29), y, width: t.u(row.span * 29 - 3), height: t.u(9) }, {
              fill: { kind: 'solid', color: index === 2 ? t.palette.accent : t.palette.accentSoft },
              radius: t.u(1),
              name: '기간',
            }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-image-full',
    label: '전면 사진',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['sunset', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('사진', t.palette.bg, [
        createShape('rectangle', { x: 0, y: 0, width: t.u(177.8), height: t.u(100) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '사진 자리',
        }),
        body(t, '사진을 여기로 끌어다 놓으세요', { x: t.u(40), y: t.u(22), width: t.u(98), height: t.u(8) }, t.u(3.2), { align: 'center', color: t.palette.ink }),
        panel(t, { x: t.u(11), y: t.u(58), width: t.u(72), height: t.u(30) }, t.u(2)),
        display(t, '여름의 기록', { x: t.u(17), y: t.u(64), width: t.u(60), height: t.u(10) }, t.u(6)),
        body(t, '2026년 7월, 성수동', { x: t.u(17), y: t.u(77), width: t.u(60), height: t.u(7) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'deck-org-chart',
    label: '조직도',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mono', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('조직', t.palette.bg, [
        display(t, '팀 구성', { x: t.u(11), y: t.u(12), width: t.u(100), height: t.u(12) }, t.u(6.5)),
        panel(t, { x: t.u(71), y: t.u(32), width: t.u(36), height: t.u(14) }, t.u(2), t.palette.accent),
        label(t, '대표', { x: t.u(71), y: t.u(36), width: t.u(36), height: t.u(7) }, t.u(3.6), { align: 'center', color: t.palette.onAccent }),
        createShape('rectangle', { x: t.u(88.5), y: t.u(46), width: t.u(0.6), height: t.u(8) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '연결선',
        }),
        createShape('rectangle', { x: t.u(29), y: t.u(54), width: t.u(119), height: t.u(0.6) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '가로선',
        }),
        ...[
          { x: 29, name: '디자인' },
          { x: 70.5, name: '개발' },
          { x: 112, name: '운영' },
        ].flatMap((branch) => [
          createShape('rectangle', { x: t.u(branch.x + 17.7), y: t.u(54), width: t.u(0.6), height: t.u(8) }, {
            fill: { kind: 'solid', color: t.palette.accentSoft },
            name: '연결선',
          }),
          panel(t, { x: t.u(branch.x), y: t.u(62), width: t.u(36), height: t.u(14) }, t.u(2)),
          label(t, branch.name, { x: t.u(branch.x), y: t.u(66), width: t.u(36), height: t.u(7) }, t.u(3.4), { align: 'center' }),
        ]),
      ]),
    ],
  },
  {
    id: 'deck-quote-portrait',
    label: '인물 인용',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['paper', 'serif'], ['sunset', 'sans']],
    build: (t) => [
      page('인용', t.palette.bg, [
        createShape('ellipse', { x: t.u(16), y: t.u(26), width: t.u(48), height: t.u(48) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '사진 자리',
        }),
        display(t, '“빈 화면을 보는\n시간이 사라졌어요.”', { x: t.u(76), y: t.u(24), width: t.u(92), height: t.u(32) }, t.u(7.5)),
        rule(t, { x: t.u(76), y: t.u(66), width: t.u(30), height: t.u(0.3) }),
        label(t, '김민정 · 브랜드 디자이너', { x: t.u(76), y: t.u(72), width: t.u(90), height: t.u(8) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'deck-pricing',
    label: '요금제 슬라이드',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mint', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('요금제', t.palette.bg, [
        display(t, '요금제', { x: t.u(11), y: t.u(10), width: t.u(100), height: t.u(11) }, t.u(6)),
        ...[
          { name: '혼자', price: '무료', note: '디자인 3개까지' },
          { name: '한 사람', price: '9,000원', note: '무제한 · 모든 형식' },
          { name: '팀', price: '29,000원', note: '함께 쓰기 · 브랜드 저장' },
        ].flatMap((plan, index) => {
          const x = t.u(11 + index * 53);
          const strong = index === 1;
          return [
            panel(t, { x, y: t.u(28), width: t.u(49), height: t.u(58) }, t.u(2), strong ? t.palette.accent : t.palette.surface),
            label(t, plan.name, { x: x + t.u(6), y: t.u(36), width: t.u(37), height: t.u(7) }, t.u(3.6), { color: strong ? t.palette.onAccent : t.palette.ink }),
            display(t, plan.price, { x: x + t.u(6), y: t.u(46), width: t.u(37), height: t.u(14) }, t.u(7), { color: strong ? t.palette.onAccent : t.palette.ink }),
            body(t, plan.note, { x: x + t.u(6), y: t.u(64), width: t.u(37), height: t.u(14) }, t.u(2.9), { color: strong ? t.palette.onAccent : t.palette.inkSoft }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'deck-code-sample',
    label: '코드',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['midnight', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('코드', t.palette.bg, [
        display(t, '이렇게 부릅니다', { x: t.u(11), y: t.u(12), width: t.u(110), height: t.u(12) }, t.u(6)),
        panel(t, { x: t.u(11), y: t.u(32), width: t.u(155), height: t.u(50) }, t.u(2)),
        body(t, 'const design = template.build();\nconst png = await exportRaster(design, {\n  scale: 2,\n});\nsave(png, design.title);', { x: t.u(18), y: t.u(38), width: t.u(141), height: t.u(40) }, t.u(3.2), { color: t.palette.ink }),
        body(t, '템플릿은 함수 하나입니다. 부를 때마다 새 문서가 나오므로, 열어 둔 디자인과 섞이지 않습니다.', { x: t.u(11), y: t.u(86), width: t.u(140), height: t.u(8) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'deck-agenda-progress',
    label: '진행 간지',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['sunset', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('간지', t.palette.bg, [
        eyebrow(t, 'agenda', { x: t.u(11), y: t.u(16), width: t.u(60), height: t.u(5) }, t.u(2.4)),
        ...[
          '무엇을 만들었나',
          '어디가 달라졌나',
          '숫자로 보면',
          '다음 분기',
          '질문',
        ].flatMap((item, index) => {
          const y = t.u(26 + index * 13);
          const current = index === 2;
          return [
            label(t, String(index + 1).padStart(2, '0'), { x: t.u(11), y, width: t.u(10), height: t.u(8) }, t.u(3.6), { color: current ? t.palette.accent : t.palette.inkSoft }),
            display(t, item, { x: t.u(26), y: y - t.u(1), width: t.u(120), height: t.u(11) }, current ? t.u(7) : t.u(5), {
              color: current ? t.palette.ink : t.palette.inkSoft,
              ...(current ? {} : { opacity: 0.6 }),
            }),
          ];
        }),
        panel(t, { x: t.u(11), y: t.u(94), width: t.u(155), height: t.u(0.8) }, t.u(0.4), t.palette.accentSoft),
        panel(t, { x: t.u(11), y: t.u(94), width: t.u(93), height: t.u(0.8) }, t.u(0.4), t.palette.accent),
      ]),
    ],
  },
  {
    id: 'deck-stacked-bar',
    label: '구성 비율',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['midnight', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('슬라이드', t.palette.bg, [
        eyebrow(t, 'revenue mix', { x: t.u(12), y: t.u(12), width: t.u(80), height: t.u(6) }, t.u(3)),
        display(t, '매출은 어디서 나왔나', { x: t.u(12), y: t.u(20), width: t.u(130), height: t.u(14) }, t.u(8)),
        panel(t, { x: t.u(12), y: t.u(44), width: t.u(68), height: t.u(10) }, t.u(2), t.palette.accent),
        panel(t, { x: t.u(80), y: t.u(44), width: t.u(48), height: t.u(10) }, t.u(2), t.palette.inkSoft),
        panel(t, { x: t.u(128), y: t.u(44), width: t.u(38), height: t.u(10) }, t.u(2), t.palette.accentSoft),
        label(t, '정기 구독', { x: t.u(12), y: t.u(60), width: t.u(60), height: t.u(7) }, t.u(3.6)),
        body(t, '44%', { x: t.u(12), y: t.u(69), width: t.u(60), height: t.u(7) }, t.u(3.2), { color: t.palette.accent }),
        label(t, '단건 결제', { x: t.u(80), y: t.u(60), width: t.u(44), height: t.u(7) }, t.u(3.6)),
        body(t, '31%', { x: t.u(80), y: t.u(69), width: t.u(44), height: t.u(7) }, t.u(3.2)),
        label(t, '기업 계약', { x: t.u(128), y: t.u(60), width: t.u(38), height: t.u(7) }, t.u(3.6)),
        body(t, '25%', { x: t.u(128), y: t.u(69), width: t.u(38), height: t.u(7) }, t.u(3.2)),
        rule(t, { x: t.u(12), y: t.u(82), width: t.u(154), height: t.u(0.3) }),
        body(t, '기업 계약은 건수로는 4%뿐이지만 매출의 4분의 1을 냅니다.', { x: t.u(12), y: t.u(87), width: t.u(154), height: t.u(8) }, t.u(3)),
      ]),
    ],
  },
  {
    id: 'deck-takeaways',
    label: '배운 것',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['paper', 'serif'], ['mint', 'sans']],
    build: (t) => [
      page('슬라이드', t.palette.bg, [
        display(t, '여기서 배운 세 가지', { x: t.u(12), y: t.u(12), width: t.u(140), height: t.u(14) }, t.u(8)),
        display(t, '1', { x: t.u(12), y: t.u(34), width: t.u(14), height: t.u(16) }, t.u(11), { color: t.palette.accent }),
        label(t, '빠른 것보다 되돌릴 수 있는 것', { x: t.u(30), y: t.u(35), width: t.u(136), height: t.u(8) }, t.u(4.4)),
        body(t, '되돌리기 한 번으로 지울 수 있으면 사람들은 과감하게 눌러 봅니다.', { x: t.u(30), y: t.u(45), width: t.u(136), height: t.u(8) }, t.u(3.2)),
        display(t, '2', { x: t.u(12), y: t.u(56), width: t.u(14), height: t.u(16) }, t.u(11), { color: t.palette.accent }),
        label(t, '기본값이 곧 설명서', { x: t.u(30), y: t.u(57), width: t.u(136), height: t.u(8) }, t.u(4.4)),
        body(t, '첫 화면에 놓인 것이 쓰는 법을 알려 줍니다. 안내문은 그다음입니다.', { x: t.u(30), y: t.u(67), width: t.u(136), height: t.u(8) }, t.u(3.2)),
        display(t, '3', { x: t.u(12), y: t.u(78), width: t.u(14), height: t.u(16) }, t.u(11), { color: t.palette.accent }),
        label(t, '한 가지를 제대로', { x: t.u(30), y: t.u(79), width: t.u(136), height: t.u(8) }, t.u(4.4)),
        body(t, '기능 열 개를 어설프게 두는 것보다 한 개가 분명한 편이 낫습니다.', { x: t.u(30), y: t.u(89), width: t.u(136), height: t.u(8) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'deck-objection',
    label: '걱정과 답',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['sunset', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('슬라이드', t.palette.bg, [
        eyebrow(t, 'what we hear', { x: t.u(12), y: t.u(12), width: t.u(80), height: t.u(6) }, t.u(3)),
        display(t, '이런 걱정을 하십니다', { x: t.u(12), y: t.u(20), width: t.u(130), height: t.u(14) }, t.u(8)),
        panel(t, { x: t.u(12), y: t.u(42), width: t.u(154), height: t.u(22) }, t.u(3), t.palette.accentSoft),
        label(t, '“쓰던 파일을 전부 다시 만들어야 하나요?”', { x: t.u(20), y: t.u(50), width: t.u(138), height: t.u(9) }, t.u(4.4)),
        panel(t, { x: t.u(12), y: t.u(70), width: t.u(154), height: t.u(22) }, t.u(3), t.palette.accent),
        body(t, '아니요. 쓰시던 pptx와 pdf를 그대로 가져오면 페이지와 글상자까지 살아서 들어옵니다. 다시 만들 것은 없습니다.', { x: t.u(20), y: t.u(76), width: t.u(138), height: t.u(14) }, t.u(3.8), { color: t.palette.onAccent }),
      ]),
    ],
  },
  {
    id: 'deck-sources',
    label: '출처',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mono', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('슬라이드', t.palette.bg, [
        display(t, '출처', { x: t.u(12), y: t.u(12), width: t.u(100), height: t.u(14) }, t.u(8)),
        rule(t, { x: t.u(12), y: t.u(32), width: t.u(154), height: t.u(0.3) }),
        label(t, '1', { x: t.u(12), y: t.u(39), width: t.u(6), height: t.u(7) }, t.u(3.4), { color: t.palette.accent }),
        body(t, '통계청, 「가계동향조사」, 2026년 3분기', { x: t.u(22), y: t.u(39), width: t.u(144), height: t.u(7) }, t.u(3.2)),
        label(t, '2', { x: t.u(12), y: t.u(51), width: t.u(6), height: t.u(7) }, t.u(3.4), { color: t.palette.accent }),
        body(t, '한국소비자원, 「온라인 구매 실태」, 2026년 8월', { x: t.u(22), y: t.u(51), width: t.u(144), height: t.u(7) }, t.u(3.2)),
        label(t, '3', { x: t.u(12), y: t.u(63), width: t.u(6), height: t.u(7) }, t.u(3.4), { color: t.palette.accent }),
        body(t, '사내 결제 로그, 2026년 1월 — 11월', { x: t.u(22), y: t.u(63), width: t.u(144), height: t.u(7) }, t.u(3.2)),
        label(t, '4', { x: t.u(12), y: t.u(75), width: t.u(6), height: t.u(7) }, t.u(3.4), { color: t.palette.accent }),
        body(t, '이용자 면담 24건, 2026년 10월', { x: t.u(22), y: t.u(75), width: t.u(144), height: t.u(7) }, t.u(3.2)),
        body(t, '숫자를 인용한 장에는 해당 번호를 작게 달아 두었습니다.', { x: t.u(12), y: t.u(88), width: t.u(154), height: t.u(7) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'deck-status-board',
    label: '진행 점검',
    category: '프레젠테이션',
    ...SLIDE,
    themes: [['mint', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('슬라이드', t.palette.bg, [
        display(t, '이번 주 진행', { x: t.u(12), y: t.u(12), width: t.u(120), height: t.u(14) }, t.u(8)),
        rule(t, { x: t.u(12), y: t.u(32), width: t.u(154), height: t.u(0.3) }),
        label(t, '브랜드 키트 일괄 적용', { x: t.u(12), y: t.u(39), width: t.u(104), height: t.u(8) }, t.u(3.8)),
        panel(t, { x: t.u(130), y: t.u(38), width: t.u(36), height: t.u(9) }, t.u(4.5), t.palette.accent),
        body(t, '끝남', { x: t.u(130), y: t.u(40.5), width: t.u(36), height: t.u(6) }, t.u(3), { align: 'center', color: t.palette.onAccent }),
        label(t, 'GIF·영상 내보내기', { x: t.u(12), y: t.u(53), width: t.u(104), height: t.u(8) }, t.u(3.8)),
        panel(t, { x: t.u(130), y: t.u(52), width: t.u(36), height: t.u(9) }, t.u(4.5), t.palette.accent),
        body(t, '끝남', { x: t.u(130), y: t.u(54.5), width: t.u(36), height: t.u(6) }, t.u(3), { align: 'center', color: t.palette.onAccent }),
        label(t, '문구 생성 다듬기', { x: t.u(12), y: t.u(67), width: t.u(104), height: t.u(8) }, t.u(3.8)),
        panel(t, { x: t.u(130), y: t.u(66), width: t.u(36), height: t.u(9) }, t.u(4.5), t.palette.accentSoft),
        body(t, '하는 중', { x: t.u(130), y: t.u(68.5), width: t.u(36), height: t.u(6) }, t.u(3), { align: 'center', color: t.palette.ink }),
        label(t, '결제 연동', { x: t.u(12), y: t.u(81), width: t.u(104), height: t.u(8) }, t.u(3.8)),
        panel(t, { x: t.u(130), y: t.u(80), width: t.u(36), height: t.u(9) }, t.u(4.5), t.palette.surface),
        body(t, '기다림', { x: t.u(130), y: t.u(82.5), width: t.u(36), height: t.u(6) }, t.u(3), { align: 'center', color: t.palette.ink }),
      ]),
    ],
  },
];
