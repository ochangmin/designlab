/** Forty social arrangements: square posts, stories and portrait feeds. */

import { createShape } from '../../elements.js';
import { page } from '../../templateBuilders.js';
import type { Layout } from '../compose.js';
import { bar, blob, body, button, display, eyebrow, label, panel, rule } from '../theme.js';

const SQUARE = { width: 1080, height: 1080 };
const STORY = { width: 1080, height: 1920 };
const PORTRAIT = { width: 1080, height: 1350 };

export const SOCIAL_LAYOUTS: readonly Layout[] = [
  {
    id: 'social-hero-left',
    label: '왼쪽 히어로',
    category: '소셜',
    ...SQUARE,
    build: (t) => [
      page('포스트', t.palette.bg, [
        blob(t, { x: t.u(58), y: t.u(-14), width: t.u(62), height: t.u(62) }, 0.7),
        eyebrow(t, '새로운 소식', { x: t.u(9), y: t.u(14), width: t.u(60), height: t.u(5) }, t.u(2.4)),
        display(t, '지금\n시작하세요', { x: t.u(9), y: t.u(22), width: t.u(70), height: t.u(34) }, t.u(13)),
        body(t, '설명을 한두 문장으로 적으면 충분합니다. 짧을수록 끝까지 읽힙니다.', { x: t.u(9), y: t.u(60), width: t.u(62), height: t.u(16) }, t.u(3.2)),
        ...button(t, '자세히 보기', { x: t.u(9), y: t.u(80), width: t.u(34), height: t.u(9) }, t.u(3)),
      ]),
    ],
  },
  {
    id: 'social-centred',
    label: '가운데 정렬',
    category: '소셜',
    ...SQUARE,
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'announcement', { x: t.u(10), y: t.u(22), width: t.u(80), height: t.u(5) }, t.u(2.4), { align: 'center' }),
        display(t, '한 줄로\n전하는 말', { x: t.u(8), y: t.u(32), width: t.u(84), height: t.u(30) }, t.u(12), { align: 'center' }),
        bar(t, { x: t.u(44), y: t.u(66), width: t.u(12), height: t.u(1.2) }),
        body(t, '가운데 정렬은 짧은 문장일 때만 읽기 편합니다.', { x: t.u(14), y: t.u(72), width: t.u(72), height: t.u(12) }, t.u(3), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-number',
    label: '큰 숫자',
    category: '소셜',
    ...SQUARE,
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '05', { x: t.u(9), y: t.u(10), width: t.u(30), height: t.u(22) }, t.u(19), { color: t.palette.accentSoft }),
        display(t, '알아두면\n좋은 다섯 가지', { x: t.u(9), y: t.u(32), width: t.u(78), height: t.u(38) }, t.u(9.5)),
        bar(t, { x: t.u(9), y: t.u(76), width: t.u(17), height: t.u(0.9) }),
        body(t, '넘겨서 보기 →', { x: t.u(9), y: t.u(82), width: t.u(50), height: t.u(6) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'social-step-card',
    label: '단계 카드',
    category: '소셜',
    ...SQUARE,
    build: (t) => [
      page('포스트', t.palette.bg, [
        createShape('ellipse', { x: t.u(9), y: t.u(10), width: t.u(9), height: t.u(9) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '단계 번호판',
        }),
        label(t, '1', { x: t.u(9), y: t.u(12.2), width: t.u(9), height: t.u(5) }, t.u(4.4), { align: 'center', color: t.palette.onAccent }),
        display(t, '여백을 먼저 정한다', { x: t.u(9), y: t.u(25), width: t.u(80), height: t.u(16) }, t.u(7)),
        body(t, '요소를 채우기 전에 가장자리와 요소 사이의 간격을 먼저 정하세요. 간격이 일정하면 그 안에서 무엇을 넣어도 정돈돼 보입니다.', { x: t.u(9), y: t.u(44), width: t.u(80), height: t.u(28) }, t.u(3.4)),
        rule(t, { x: t.u(9), y: t.u(86), width: t.u(80), height: t.u(0.3) }),
        body(t, '1 / 5', { x: t.u(9), y: t.u(89), width: t.u(80), height: t.u(5) }, t.u(2.4), { align: 'right' }),
      ]),
    ],
  },
  {
    id: 'social-quote',
    label: '인용',
    category: '소셜',
    ...SQUARE,
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '“', { x: t.u(9), y: t.u(8), width: t.u(20), height: t.u(22) }, t.u(22), { color: t.palette.accentSoft }),
        display(t, '좋은 디자인은\n설명이 필요 없다', { x: t.u(9), y: t.u(30), width: t.u(80), height: t.u(34) }, t.u(8.5)),
        bar(t, { x: t.u(9), y: t.u(70), width: t.u(14), height: t.u(0.8) }),
        body(t, '디터 람스', { x: t.u(9), y: t.u(75), width: t.u(60), height: t.u(6) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'social-split',
    label: '좌우 분할',
    category: '소셜',
    ...SQUARE,
    build: (t) => [
      page('포스트', t.palette.bg, [
        panel(t, { x: 0, y: 0, width: t.u(50), height: t.u(100) }, 0, t.palette.accent),
        display(t, 'BEFORE', { x: t.u(6), y: t.u(44), width: t.u(38), height: t.u(12) }, t.u(6), { align: 'center', color: t.palette.onAccent }),
        display(t, 'AFTER', { x: t.u(56), y: t.u(44), width: t.u(38), height: t.u(12) }, t.u(6), { align: 'center' }),
        body(t, '같은 재료, 다른 정리', { x: t.u(10), y: t.u(86), width: t.u(80), height: t.u(8) }, t.u(3.2), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-profile',
    label: '프로필',
    category: '소셜',
    ...SQUARE,
    build: (t) => [
      page('포스트', t.palette.bg, [
        createShape('ellipse', { x: t.u(36), y: t.u(11), width: t.u(28), height: t.u(28) }, {
          fill: { kind: 'gradient', from: t.palette.accent, to: t.palette.accentSoft, angle: 140 },
          name: '사진 자리',
        }),
        display(t, '이름을 적으세요', { x: t.u(8), y: t.u(45), width: t.u(84), height: t.u(12) }, t.u(7.5), { align: 'center' }),
        body(t, '직함 · 소속', { x: t.u(8), y: t.u(59), width: t.u(84), height: t.u(6) }, t.u(3.1), { align: 'center' }),
        rule(t, { x: t.u(36), y: t.u(70), width: t.u(28), height: t.u(0.3) }),
        body(t, '“한 문장으로 자신을 소개하면 기억에 남습니다.”', { x: t.u(13), y: t.u(75), width: t.u(74), height: t.u(14) }, t.u(3.3), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-story-bold',
    label: '스토리 대형 문구',
    category: '소셜',
    ...STORY,
    build: (t) => [
      page('스토리', t.palette.bg, [
        blob(t, { x: t.u(55), y: t.u(128), width: t.u(60), height: t.u(60) }, 0.65),
        eyebrow(t, 'new drop', { x: t.u(10), y: t.u(32), width: t.u(70), height: t.u(5) }, t.u(2.6)),
        display(t, '가을\n신상', { x: t.u(10), y: t.u(42), width: t.u(80), height: t.u(50) }, t.u(18)),
        body(t, '오늘 오후 8시 공개', { x: t.u(10), y: t.u(96), width: t.u(70), height: t.u(8) }, t.u(3.4)),
        ...button(t, '둘러보기', { x: t.u(10), y: t.u(112), width: t.u(38), height: t.u(9) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'social-story-card',
    label: '스토리 카드',
    category: '소셜',
    ...STORY,
    build: (t) => [
      page('스토리', t.palette.bg, [
        panel(t, { x: t.u(8), y: t.u(38), width: t.u(84), height: t.u(100) }, t.u(5)),
        eyebrow(t, '공지', { x: t.u(14), y: t.u(48), width: t.u(60), height: t.u(5) }, t.u(2.6)),
        display(t, '알려드립니다', { x: t.u(14), y: t.u(57), width: t.u(72), height: t.u(16) }, t.u(8), { color: t.palette.dark ? t.palette.ink : t.palette.ink }),
        body(t, '내용을 적으세요. 카드 안에 넣으면 배경이 복잡해도 글이 읽힙니다.', { x: t.u(14), y: t.u(78), width: t.u(72), height: t.u(24) }, t.u(3.3)),
        rule(t, { x: t.u(14), y: t.u(112), width: t.u(72), height: t.u(0.3) }),
        body(t, '@계정이름', { x: t.u(14), y: t.u(118), width: t.u(72), height: t.u(6) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'social-portrait-list',
    label: '세로 목록',
    category: '소셜',
    ...PORTRAIT,
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'checklist', { x: t.u(9), y: t.u(12), width: t.u(70), height: t.u(5) }, t.u(2.5)),
        display(t, '시작 전에\n확인할 것', { x: t.u(9), y: t.u(20), width: t.u(80), height: t.u(28) }, t.u(9)),
        bar(t, { x: t.u(9), y: t.u(52), width: t.u(14), height: t.u(0.9) }),
        body(t, '01   목적을 한 문장으로 적는다\n02   보는 사람을 정한다\n03   가장 중요한 것 하나만 남긴다\n04   나머지를 덜어낸다', { x: t.u(9), y: t.u(60), width: t.u(80), height: t.u(50) }, t.u(3.6)),
        body(t, '자세한 내용은 프로필 링크에서', { x: t.u(9), y: t.u(116), width: t.u(80), height: t.u(6) }, t.u(2.7)),
      ]),
    ],
  },
  {
    id: 'social-grid-four',
    label: '사진 네 칸',
    category: '소셜',
    ...SQUARE,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        panel(t, { x: t.u(8), y: t.u(8), width: t.u(40), height: t.u(34) }, t.u(2), t.palette.accent),
        panel(t, { x: t.u(52), y: t.u(8), width: t.u(40), height: t.u(34) }, t.u(2), t.palette.accentSoft),
        panel(t, { x: t.u(8), y: t.u(46), width: t.u(40), height: t.u(34) }, t.u(2), t.palette.accentSoft),
        panel(t, { x: t.u(52), y: t.u(46), width: t.u(40), height: t.u(34) }, t.u(2), t.palette.accent),
        body(t, '사진을 여기로 끌어다 놓으세요', { x: t.u(8), y: t.u(84), width: t.u(84), height: t.u(8) }, t.u(3), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-timeline',
    label: '세로 흐름',
    category: '소셜',
    ...PORTRAIT,
    themes: [['sunset', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '하루의 흐름', { x: t.u(9), y: t.u(12), width: t.u(80), height: t.u(14) }, t.u(8)),
        createShape('line', { x: t.u(12), y: t.u(36), width: t.u(0.6), height: t.u(72) }, {
          stroke: { color: t.palette.accentSoft, width: Math.max(2, t.u(0.6)), dash: 0 },
          rotation: 90,
          name: '흐름선',
        }),
        ...[0, 1, 2, 3].flatMap((index) => {
          const y = t.u(38 + index * 22);
          return [
            createShape('ellipse', { x: t.u(9), y, width: t.u(6), height: t.u(6) }, {
              fill: { kind: 'solid', color: t.palette.accent },
              name: '시점',
            }),
            label(t, ['준비', '시작', '점검', '마무리'][index] ?? '', { x: t.u(20), y, width: t.u(66), height: t.u(7) }, t.u(4)),
            body(t, '한 줄 설명을 적으세요.', { x: t.u(20), y: y + t.u(8), width: t.u(66), height: t.u(8) }, t.u(2.9)),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'social-qa',
    label: '질문과 답',
    category: '소셜',
    ...SQUARE,
    themes: [['mint', 'serif'], ['midnight', 'sans']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'q', { x: t.u(9), y: t.u(14), width: t.u(20), height: t.u(6) }, t.u(3.4)),
        display(t, '템플릿은 꼭 써야 하나요?', { x: t.u(9), y: t.u(22), width: t.u(80), height: t.u(20) }, t.u(7)),
        rule(t, { x: t.u(9), y: t.u(50), width: t.u(80), height: t.u(0.3) }),
        eyebrow(t, 'a', { x: t.u(9), y: t.u(56), width: t.u(20), height: t.u(6) }, t.u(3.4), { color: t.palette.inkSoft }),
        body(t, '아니요. 다만 처음 열었을 때 빈 화면보다 고칠 것이 있는 쪽이 훨씬 빨리 끝납니다.', { x: t.u(9), y: t.u(64), width: t.u(80), height: t.u(22) }, t.u(3.4)),
      ]),
    ],
  },
  {
    id: 'social-stat-row',
    label: '숫자 세 개',
    category: '소셜',
    ...SQUARE,
    themes: [['paper', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '한 해를 숫자로', { x: t.u(9), y: t.u(14), width: t.u(80), height: t.u(14) }, t.u(7.6)),
        rule(t, { x: t.u(9), y: t.u(36), width: t.u(80), height: t.u(0.3) }),
        ...[
          { value: '12,400', caption: '함께한 사람', color: t.palette.accent },
          { value: '38%', caption: '다시 찾은 비율', color: t.palette.ink },
          { value: '4.6', caption: '평균 만족도', color: t.palette.inkSoft },
        ].flatMap((item, index) => {
          const y = t.u(44 + index * 17);
          return [
            display(t, item.value, { x: t.u(9), y, width: t.u(46), height: t.u(12) }, t.u(8.5), { color: item.color }),
            body(t, item.caption, { x: t.u(58), y: y + t.u(3), width: t.u(32), height: t.u(8) }, t.u(3), { align: 'right' }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'social-checklist',
    label: '체크리스트',
    category: '소셜',
    ...PORTRAIT,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'checklist', { x: t.u(9), y: t.u(12), width: t.u(70), height: t.u(5) }, t.u(2.5)),
        display(t, '보내기 전에\n확인할 것', { x: t.u(9), y: t.u(20), width: t.u(80), height: t.u(26) }, t.u(8.5)),
        bar(t, { x: t.u(9), y: t.u(50), width: t.u(14), height: t.u(0.9) }),
        ...['맞춤법을 한 번 더', '링크가 열리는지', '이미지가 깨지지 않는지', '보내는 사람 이름'].flatMap((text, index) => {
          const y = t.u(60 + index * 14);
          return [
            createShape('rectangle', { x: t.u(9), y, width: t.u(6), height: t.u(6) }, {
              fill: { kind: 'solid', color: t.palette.accent },
              radius: t.u(1.5),
              name: '체크',
            }),
            body(t, text, { x: t.u(19), y: y + t.u(0.5), width: t.u(70), height: t.u(8) }, t.u(3.4), { color: t.palette.ink }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'social-poll',
    label: '투표',
    category: '소셜',
    ...SQUARE,
    themes: [['mint', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'poll', { x: t.u(9), y: t.u(12), width: t.u(40), height: t.u(5) }, t.u(2.6)),
        display(t, '어느 쪽이\n더 좋나요?', { x: t.u(9), y: t.u(19), width: t.u(80), height: t.u(22) }, t.u(8)),
        ...[
          { key: 'A', text: '왼쪽 정렬', share: 62, y: t.u(50) },
          { key: 'B', text: '가운데 정렬', share: 38, y: t.u(72) },
        ].flatMap((option) => [
          panel(t, { x: t.u(8), y: option.y, width: t.u(84), height: t.u(16) }, t.u(2), t.palette.accentSoft),
          panel(t, { x: t.u(8), y: option.y, width: t.u(84 * (option.share / 100)), height: t.u(16) }, t.u(2), t.palette.accent),
          label(t, `${option.key}   ${option.text}`, { x: t.u(14), y: option.y + t.u(4.5), width: t.u(50), height: t.u(7) }, t.u(4), { color: t.palette.onAccent }),
          label(t, `${String(option.share)}%`, { x: t.u(72), y: option.y + t.u(4.5), width: t.u(14), height: t.u(7) }, t.u(4), { align: 'right', color: t.palette.ink }),
        ]),
      ]),
    ],
  },
  {
    id: 'social-carousel-cover',
    label: '캐러셀 표지',
    category: '소셜',
    ...PORTRAIT,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('표지', t.palette.bg, [
        eyebrow(t, '1 / 5', { x: t.u(9), y: t.u(13), width: t.u(30), height: t.u(5) }, t.u(2.6)),
        display(t, '다섯 장으로\n정리한 레이아웃', { x: t.u(9), y: t.u(22), width: t.u(82), height: t.u(30) }, t.u(9)),
        bar(t, { x: t.u(9), y: t.u(58), width: t.u(16), height: t.u(0.9) }),
        body(t, '한 장에 한 가지만 담으면 끝까지 넘겨 보게 됩니다. 나머지는 다음 장으로 미루세요.', { x: t.u(9), y: t.u(66), width: t.u(74), height: t.u(24) }, t.u(3.3)),
        label(t, '넘겨서 보기  →', { x: t.u(9), y: t.u(110), width: t.u(82), height: t.u(7) }, t.u(3.2), { align: 'right', color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'social-event-date',
    label: '행사 날짜',
    category: '소셜',
    ...STORY,
    themes: [['sunset', 'serif'], ['mono', 'sans']],
    build: (t) => [
      page('스토리', t.palette.bg, [
        panel(t, { x: t.u(14), y: t.u(26), width: t.u(72), height: t.u(50) }, t.u(3), t.palette.accentSoft),
        display(t, '12', { x: t.u(14), y: t.u(34), width: t.u(72), height: t.u(30) }, t.u(26), { align: 'center' }),
        label(t, '토요일 · 오후 7시', { x: t.u(14), y: t.u(64), width: t.u(72), height: t.u(8) }, t.u(3.6), { align: 'center' }),
        display(t, '봄밤의 작은 공연', { x: t.u(8), y: t.u(86), width: t.u(84), height: t.u(16) }, t.u(9), { align: 'center' }),
        body(t, '성수동 작은 마당 · 입장 무료', { x: t.u(8), y: t.u(108), width: t.u(84), height: t.u(8) }, t.u(3.2), { align: 'center' }),
        ...button(t, '참가 신청', { x: t.u(26), y: t.u(130), width: t.u(48), height: t.u(12) }, t.u(3.6)),
      ]),
    ],
  },
  {
    id: 'social-recipe',
    label: '레시피',
    category: '소셜',
    ...PORTRAIT,
    themes: [['paper', 'serif'], ['mint', 'sans']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'recipe', { x: t.u(9), y: t.u(11), width: t.u(40), height: t.u(5) }, t.u(2.6)),
        display(t, '한 그릇 파스타', { x: t.u(9), y: t.u(17), width: t.u(82), height: t.u(14) }, t.u(8.4)),
        rule(t, { x: t.u(9), y: t.u(37), width: t.u(82), height: t.u(0.3) }),
        label(t, '재료', { x: t.u(9), y: t.u(43), width: t.u(36), height: t.u(6) }, t.u(3.4)),
        body(t, '스파게티 100g\n올리브유 2큰술\n마늘 세 쪽\n방울토마토 열 알\n소금 조금', { x: t.u(9), y: t.u(52), width: t.u(36), height: t.u(40) }, t.u(2.9)),
        label(t, '순서', { x: t.u(54), y: t.u(43), width: t.u(37), height: t.u(6) }, t.u(3.4)),
        body(t, '1  면을 8분 삶는다\n2  마늘을 약불에 볶는다\n3  토마토를 넣고 으깬다\n4  면과 면수를 넣는다\n5  불을 끄고 섞는다', { x: t.u(54), y: t.u(52), width: t.u(37), height: t.u(40) }, t.u(2.9)),
        body(t, '둘이 먹기 좋은 분량 · 20분', { x: t.u(9), y: t.u(110), width: t.u(82), height: t.u(7) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'social-badge',
    label: '새소식 배지',
    category: '소셜',
    ...SQUARE,
    themes: [['midnight', 'sans'], ['mono', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        createShape('ellipse', { x: t.u(31), y: t.u(10), width: t.u(38), height: t.u(38) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '배지',
        }),
        display(t, 'NEW', { x: t.u(31), y: t.u(24), width: t.u(38), height: t.u(12) }, t.u(8), { align: 'center', color: t.palette.onAccent }),
        display(t, '새로운 기능이\n도착했습니다', { x: t.u(8), y: t.u(57), width: t.u(84), height: t.u(22) }, t.u(7.6), { align: 'center' }),
        body(t, '앱을 열면 바로 쓸 수 있어요.', { x: t.u(8), y: t.u(84), width: t.u(84), height: t.u(8) }, t.u(3.2), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-countdown',
    label: 'D-데이',
    category: '소셜',
    ...STORY,
    themes: [['midnight', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('스토리', t.palette.bg, [
        eyebrow(t, 'countdown', { x: t.u(8), y: t.u(16), width: t.u(84), height: t.u(6) }, t.u(3), { align: 'center' }),
        display(t, 'D-7', { x: t.u(8), y: t.u(30), width: t.u(84), height: t.u(38) }, t.u(30), { align: 'center' }),
        rule(t, { x: t.u(30), y: t.u(80), width: t.u(40), height: t.u(0.4) }),
        display(t, '사전 신청 마감', { x: t.u(8), y: t.u(92), width: t.u(84), height: t.u(14) }, t.u(8), { align: 'center' }),
        body(t, '12월 14일 밤 11시 59분까지', { x: t.u(8), y: t.u(112), width: t.u(84), height: t.u(8) }, t.u(3.2), { align: 'center' }),
        ...button(t, '신청하기', { x: t.u(26), y: t.u(134), width: t.u(48), height: t.u(12) }, t.u(3.6)),
      ]),
    ],
  },
  {
    id: 'social-playlist',
    label: '플레이리스트',
    category: '소셜',
    ...PORTRAIT,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'playlist', { x: t.u(9), y: t.u(10), width: t.u(40), height: t.u(5) }, t.u(2.6)),
        display(t, '밤에 듣는\n다섯 곡', { x: t.u(9), y: t.u(16), width: t.u(80), height: t.u(22) }, t.u(8.4)),
        rule(t, { x: t.u(9), y: t.u(42), width: t.u(82), height: t.u(0.3) }),
        ...[
          { title: '먼 길', artist: '해변의 오후', time: '4:12' },
          { title: '창가에서', artist: '소리숲', time: '3:48' },
          { title: '천천히 걷기', artist: '이현', time: '5:02' },
          { title: '한밤의 버스', artist: '파랑새', time: '3:21' },
          { title: '다시 처음', artist: '노을상점', time: '4:40' },
        ].flatMap((track, index) => {
          const y = t.u(48 + index * 13);
          return [
            body(t, String(index + 1).padStart(2, '0'), { x: t.u(9), y: y + t.u(1), width: t.u(8), height: t.u(6) }, t.u(2.8)),
            label(t, track.title, { x: t.u(19), y, width: t.u(44), height: t.u(6) }, t.u(3.4)),
            body(t, track.artist, { x: t.u(19), y: y + t.u(6), width: t.u(44), height: t.u(5) }, t.u(2.4)),
            body(t, track.time, { x: t.u(70), y: y + t.u(1), width: t.u(21), height: t.u(6) }, t.u(2.8), { align: 'right' }),
          ];
        }),
        body(t, '전체 듣기 → 프로필 링크', { x: t.u(9), y: t.u(116), width: t.u(82), height: t.u(7) }, t.u(2.8)),
      ]),
    ],
  },
  {
    id: 'social-location',
    label: '장소 안내',
    category: '소셜',
    ...SQUARE,
    themes: [['mint', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        panel(t, { x: t.u(8), y: t.u(8), width: t.u(84), height: t.u(46) }, t.u(3), t.palette.accentSoft),
        createShape('ellipse', { x: t.u(44), y: t.u(24), width: t.u(12), height: t.u(12) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '위치 표시',
        }),
        body(t, '지도 이미지를 올려 주세요', { x: t.u(8), y: t.u(42), width: t.u(84), height: t.u(7) }, t.u(2.6), { align: 'center', color: t.palette.ink }),
        display(t, '성수동 작은 마당', { x: t.u(9), y: t.u(62), width: t.u(82), height: t.u(12) }, t.u(7)),
        body(t, '서울 성동구 연무장길 00  2층\n매일 11시 — 20시 · 화요일 휴무', { x: t.u(9), y: t.u(78), width: t.u(82), height: t.u(14) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'social-thanks',
    label: '감사 인사',
    category: '소셜',
    ...SQUARE,
    themes: [['sunset', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '10,000', { x: t.u(8), y: t.u(18), width: t.u(84), height: t.u(24) }, t.u(18), { align: 'center', color: t.palette.accent }),
        body(t, '함께해 주신 분들', { x: t.u(8), y: t.u(46), width: t.u(84), height: t.u(8) }, t.u(3.2), { align: 'center' }),
        rule(t, { x: t.u(25), y: t.u(58), width: t.u(50), height: t.u(0.3) }),
        display(t, '고맙습니다', { x: t.u(8), y: t.u(66), width: t.u(84), height: t.u(14) }, t.u(10), { align: 'center' }),
        body(t, '다음 주에 작은 선물을 준비했어요.', { x: t.u(8), y: t.u(86), width: t.u(84), height: t.u(8) }, t.u(3), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-tip-stack',
    label: '겹친 카드',
    category: '소셜',
    ...PORTRAIT,
    themes: [['midnight', 'serif'], ['mono', 'sans']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '오늘의 세 가지', { x: t.u(9), y: t.u(12), width: t.u(80), height: t.u(14) }, t.u(8)),
        ...[
          { title: '한 장에 하나만', note: '두 가지를 담으면 둘 다 흐려집니다.' },
          { title: '여백을 먼저', note: '채우기 전에 비울 곳을 정하세요.' },
          { title: '끝에서 줄이기', note: '다 만든 뒤 가장 약한 것을 뺍니다.' },
        ].flatMap((tip, index) => {
          const y = t.u(36 + index * 27);
          const x = t.u(8 + index * 4);
          return [
            panel(t, { x, y, width: t.u(76), height: t.u(23) }, t.u(2)),
            display(t, String(index + 1), { x: x + t.u(5), y: y + t.u(5), width: t.u(8), height: t.u(10) }, t.u(6), { color: t.palette.accent }),
            label(t, tip.title, { x: x + t.u(16), y: y + t.u(5), width: t.u(55), height: t.u(6) }, t.u(3.6)),
            body(t, tip.note, { x: x + t.u(16), y: y + t.u(12), width: t.u(55), height: t.u(8) }, t.u(2.5)),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'social-versus',
    label: '둘 중 하나',
    category: '소셜',
    ...SQUARE,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        createShape('rectangle', { x: 0, y: 0, width: t.u(50), height: t.u(100) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '왼쪽 면',
        }),
        createShape('rectangle', { x: t.u(50), y: 0, width: t.u(50), height: t.u(100) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '오른쪽 면',
        }),
        display(t, '직접\n그리기', { x: t.u(6), y: t.u(28), width: t.u(38), height: t.u(22) }, t.u(7), { align: 'center', color: t.palette.ink }),
        display(t, '골라서\n고치기', { x: t.u(56), y: t.u(28), width: t.u(38), height: t.u(22) }, t.u(7), { align: 'center', color: t.palette.onAccent }),
        body(t, '42분', { x: t.u(6), y: t.u(62), width: t.u(38), height: t.u(8) }, t.u(3.4), { align: 'center', color: t.palette.ink }),
        body(t, '11분', { x: t.u(56), y: t.u(62), width: t.u(38), height: t.u(8) }, t.u(3.4), { align: 'center', color: t.palette.onAccent }),
        createShape('ellipse', { x: t.u(42), y: t.u(42), width: t.u(16), height: t.u(16) }, {
          fill: { kind: 'solid', color: t.palette.surface },
          name: '가운데',
        }),
        label(t, 'VS', { x: t.u(42), y: t.u(47), width: t.u(16), height: t.u(7) }, t.u(4), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-pinned-note',
    label: '메모지',
    category: '소셜',
    ...SQUARE,
    themes: [['mint', 'serif'], ['mono', 'sans']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        createShape('rectangle', { x: t.u(14), y: t.u(18), width: t.u(72), height: t.u(64) }, {
          fill: { kind: 'solid', color: t.palette.surface },
          radius: t.u(1),
          rotation: -3,
          name: '메모지',
        }),
        createShape('rectangle', { x: t.u(42), y: t.u(13), width: t.u(16), height: t.u(6) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          rotation: 8,
          opacity: 0.9,
          name: '테이프',
        }),
        display(t, '잊지 말 것', { x: t.u(22), y: t.u(30), width: t.u(56), height: t.u(12) }, t.u(7), { rotation: -3 }),
        body(t, '보내기 전에 소리 내어 한 번 읽기.\n읽다가 숨이 차면 문장이 긴 것.', { x: t.u(22), y: t.u(46), width: t.u(56), height: t.u(18) }, t.u(3), { rotation: -3 }),
        label(t, '— 월요일', { x: t.u(22), y: t.u(68), width: t.u(56), height: t.u(7) }, t.u(3), { rotation: -3 }),
      ]),
    ],
  },
  {
    id: 'social-book-quote',
    label: '책 한 줄',
    category: '소셜',
    ...PORTRAIT,
    themes: [['paper', 'serif'], ['midnight', 'sans']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, '12월의 책', { x: t.u(9), y: t.u(12), width: t.u(50), height: t.u(5) }, t.u(2.6)),
        createShape('rectangle', { x: t.u(9), y: t.u(24), width: t.u(2), height: t.u(58) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          radius: t.u(1),
          name: '책등',
        }),
        display(t, '“읽는 사람을\n먼저 정하면\n문장이 짧아진다.”', { x: t.u(18), y: t.u(24), width: t.u(72), height: t.u(42) }, t.u(7)),
        rule(t, { x: t.u(18), y: t.u(90), width: t.u(40), height: t.u(0.3) }),
        label(t, '『쓰는 일』 · 이현', { x: t.u(18), y: t.u(96), width: t.u(72), height: t.u(8) }, t.u(3.2)),
      ]),
    ],
  },
  {
    id: 'social-week-plan',
    label: '이번 주',
    category: '소셜',
    ...PORTRAIT,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '이번 주', { x: t.u(9), y: t.u(12), width: t.u(80), height: t.u(14) }, t.u(8)),
        ...['월', '화', '수', '목', '금', '토', '일'].flatMap((day, index) => {
          const y = t.u(34 + index * 12);
          const today = index === 2;
          return [
            panel(t, { x: t.u(8), y, width: t.u(84), height: t.u(10) }, t.u(1.5), today ? t.palette.accent : t.palette.surface),
            label(t, day, { x: t.u(14), y: y + t.u(2), width: t.u(10), height: t.u(6) }, t.u(3.4), { color: today ? t.palette.onAccent : t.palette.ink }),
            body(t, ['정리', '초안', '함께 보기', '고치기', '내보내기', '쉼', '쉼'][index] ?? '', { x: t.u(28), y: y + t.u(2), width: t.u(58), height: t.u(6) }, t.u(2.9), { color: today ? t.palette.onAccent : t.palette.inkSoft }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'social-link-hub',
    label: '링크 모음',
    category: '소셜',
    ...STORY,
    themes: [['sunset', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('스토리', t.palette.bg, [
        createShape('ellipse', { x: t.u(38), y: t.u(14), width: t.u(24), height: t.u(24) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '프로필 사진',
        }),
        label(t, '@bipko.studio', { x: t.u(8), y: t.u(44), width: t.u(84), height: t.u(8) }, t.u(4), { align: 'center' }),
        body(t, '디자인 도구를 만듭니다', { x: t.u(8), y: t.u(54), width: t.u(84), height: t.u(8) }, t.u(3), { align: 'center' }),
        ...['템플릿 둘러보기', '이번 달 소식', '문의하기', '만든 사람'].flatMap((text, index) => {
          const y = t.u(72 + index * 18);
          return [
            panel(t, { x: t.u(16), y, width: t.u(68), height: t.u(13) }, t.u(6.5), index === 0 ? t.palette.accent : t.palette.surface),
            label(t, text, { x: t.u(16), y: y + t.u(3.5), width: t.u(68), height: t.u(7) }, t.u(3.4), { align: 'center', color: index === 0 ? t.palette.onAccent : t.palette.ink }),
          ];
        }),
      ]),
    ],
  },
  {
    id: 'social-giveaway',
    label: '이벤트 응모',
    category: '소셜',
    ...SQUARE,
    themes: [['sunset', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        panel(t, { x: t.u(8), y: t.u(8), width: t.u(84), height: t.u(84) }, t.u(3), t.palette.surface),
        eyebrow(t, 'giveaway', { x: t.u(12), y: t.u(16), width: t.u(76), height: t.u(6) }, t.u(2.8), { align: 'center' }),
        display(t, '머그 다섯 분께', { x: t.u(12), y: t.u(24), width: t.u(76), height: t.u(14) }, t.u(8), { align: 'center' }),
        rule(t, { x: t.u(30), y: t.u(46), width: t.u(40), height: t.u(0.3) }),
        body(t, '1   이 글에 좋아요\n2   친구 한 명 태그\n3   프로필 팔로우', { x: t.u(12), y: t.u(54), width: t.u(76), height: t.u(24) }, t.u(3.4), { align: 'center', color: t.palette.ink }),
        label(t, '12월 31일 발표', { x: t.u(12), y: t.u(82), width: t.u(76), height: t.u(7) }, t.u(3), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-now-open',
    label: '오픈 안내',
    category: '소셜',
    ...STORY,
    themes: [['midnight', 'sans'], ['paper', 'serif']],
    build: (t) => [
      page('스토리', t.palette.bg, [
        eyebrow(t, 'grand', { x: t.u(8), y: t.u(24), width: t.u(84), height: t.u(6) }, t.u(3), { align: 'center' }),
        display(t, 'OPEN', { x: t.u(8), y: t.u(38), width: t.u(84), height: t.u(30) }, t.u(24), { align: 'center' }),
        bar(t, { x: t.u(30), y: t.u(80), width: t.u(40), height: t.u(1) }),
        display(t, '오늘부터\n문을 엽니다', { x: t.u(8), y: t.u(92), width: t.u(84), height: t.u(26) }, t.u(9), { align: 'center' }),
        body(t, '매일 11시 — 20시\n성수동 작은 마당', { x: t.u(8), y: t.u(126), width: t.u(84), height: t.u(16) }, t.u(3.4), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-progress',
    label: '진행 상황',
    category: '소셜',
    ...PORTRAIT,
    themes: [['mint', 'sans'], ['sunset', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '목표까지', { x: t.u(9), y: t.u(12), width: t.u(80), height: t.u(14) }, t.u(7.5)),
        display(t, '72%', { x: t.u(9), y: t.u(30), width: t.u(80), height: t.u(22) }, t.u(16), { color: t.palette.accent }),
        panel(t, { x: t.u(8), y: t.u(58), width: t.u(84), height: t.u(6) }, t.u(3), t.palette.accentSoft),
        panel(t, { x: t.u(8), y: t.u(58), width: t.u(60), height: t.u(6) }, t.u(3), t.palette.accent),
        label(t, '1,440만원 / 2,000만원', { x: t.u(9), y: t.u(70), width: t.u(82), height: t.u(8) }, t.u(3.6)),
        body(t, '남은 기간 12일', { x: t.u(9), y: t.u(80), width: t.u(82), height: t.u(7) }, t.u(3)),
        label(t, '후원하기 → 프로필 링크', { x: t.u(9), y: t.u(110), width: t.u(82), height: t.u(8) }, t.u(3.2), { color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'social-new-member',
    label: '새 식구',
    category: '소셜',
    ...SQUARE,
    themes: [['paper', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        createShape('ellipse', { x: t.u(34), y: t.u(12), width: t.u(32), height: t.u(32) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          name: '사진',
        }),
        eyebrow(t, 'new', { x: t.u(8), y: t.u(50), width: t.u(84), height: t.u(5) }, t.u(2.6), { align: 'center' }),
        display(t, '김민정', { x: t.u(8), y: t.u(58), width: t.u(84), height: t.u(14) }, t.u(9), { align: 'center' }),
        body(t, '브랜드 디자인 · 2026년 12월 합류', { x: t.u(8), y: t.u(76), width: t.u(84), height: t.u(8) }, t.u(3.2), { align: 'center' }),
        body(t, '“첫 주부터 템플릿을 세 배로 늘렸습니다.”', { x: t.u(8), y: t.u(86), width: t.u(84), height: t.u(8) }, t.u(2.8), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-notice-strip',
    label: '공지 띠',
    category: '소셜',
    ...PORTRAIT,
    themes: [['mono', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        createShape('rectangle', { x: 0, y: 0, width: t.u(100), height: t.u(14) }, {
          fill: { kind: 'solid', color: t.palette.accent },
          name: '공지 띠',
        }),
        label(t, '안내', { x: 0, y: t.u(4), width: t.u(100), height: t.u(7) }, t.u(3.6), { align: 'center', color: t.palette.onAccent }),
        display(t, '연말 배송 마감', { x: t.u(9), y: t.u(26), width: t.u(80), height: t.u(14) }, t.u(8)),
        rule(t, { x: t.u(9), y: t.u(48), width: t.u(82), height: t.u(0.3) }),
        body(t, '12월 28일 오후 3시까지 주문하신 것까지 올해 안에 보내 드립니다. 그 뒤 주문은 1월 2일부터 차례대로 나갑니다.', { x: t.u(9), y: t.u(56), width: t.u(80), height: t.u(30) }, t.u(3.2)),
        label(t, '12월 28일 오후 3시', { x: t.u(9), y: t.u(100), width: t.u(80), height: t.u(8) }, t.u(4), { color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'social-price-drop',
    label: '가격 인하',
    category: '소셜',
    ...SQUARE,
    themes: [['sunset', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'price down', { x: t.u(9), y: t.u(15), width: t.u(82), height: t.u(5) }, t.u(2.6)),
        display(t, '원두 1kg', { x: t.u(9), y: t.u(23), width: t.u(82), height: t.u(13) }, t.u(7.5)),
        label(t, '38,000원', { x: t.u(9), y: t.u(41), width: t.u(34), height: t.u(8) }, t.u(4.6), { color: t.palette.inkSoft }),
        bar(t, { x: t.u(9), y: t.u(44.2), width: t.u(24), height: t.u(0.7) }, t.palette.inkSoft),
        display(t, '26,600원', { x: t.u(9), y: t.u(53), width: t.u(82), height: t.u(19) }, t.u(13), { color: t.palette.accent }),
        panel(t, { x: t.u(9), y: t.u(77), width: t.u(30), height: t.u(10) }, t.u(5), t.palette.accent),
        label(t, '30% 내림', { x: t.u(9), y: t.u(80), width: t.u(30), height: t.u(6) }, t.u(3.4), { align: 'center', color: t.palette.onAccent }),
        body(t, '12월 31일까지, 남아 있는 동안만.', { x: t.u(43), y: t.u(79), width: t.u(48), height: t.u(8) }, t.u(3)),
      ]),
    ],
  },
  {
    id: 'social-hours',
    label: '영업 시간',
    category: '소셜',
    ...PORTRAIT,
    themes: [['paper', 'serif'], ['mono', 'sans']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        eyebrow(t, 'hours', { x: t.u(9), y: t.u(13), width: t.u(82), height: t.u(5) }, t.u(2.6)),
        display(t, '여는 시간', { x: t.u(9), y: t.u(20), width: t.u(82), height: t.u(14) }, t.u(9)),
        rule(t, { x: t.u(9), y: t.u(40), width: t.u(82), height: t.u(0.3) }),
        label(t, '월 — 금', { x: t.u(9), y: t.u(45), width: t.u(38), height: t.u(7) }, t.u(3.8)),
        body(t, '08:00 — 20:00', { x: t.u(53), y: t.u(45), width: t.u(38), height: t.u(7) }, t.u(3.8), { align: 'right' }),
        rule(t, { x: t.u(9), y: t.u(56), width: t.u(82), height: t.u(0.3) }),
        label(t, '토요일', { x: t.u(9), y: t.u(61), width: t.u(38), height: t.u(7) }, t.u(3.8)),
        body(t, '10:00 — 18:00', { x: t.u(53), y: t.u(61), width: t.u(38), height: t.u(7) }, t.u(3.8), { align: 'right' }),
        rule(t, { x: t.u(9), y: t.u(72), width: t.u(82), height: t.u(0.3) }),
        label(t, '일요일', { x: t.u(9), y: t.u(77), width: t.u(38), height: t.u(7) }, t.u(3.8)),
        body(t, '쉽니다', { x: t.u(53), y: t.u(77), width: t.u(38), height: t.u(7) }, t.u(3.8), { align: 'right', color: t.palette.accent }),
        rule(t, { x: t.u(9), y: t.u(88), width: t.u(82), height: t.u(0.3) }),
        body(t, '마지막 주문은 닫기 30분 전까지 받습니다.', { x: t.u(9), y: t.u(95), width: t.u(82), height: t.u(8) }, t.u(3)),
        label(t, '성수동 12길 4', { x: t.u(9), y: t.u(107), width: t.u(82), height: t.u(8) }, t.u(3.4), { color: t.palette.accent }),
      ]),
    ],
  },
  {
    id: 'social-bubble-reply',
    label: '답장 말풍선',
    category: '소셜',
    ...STORY,
    themes: [['mint', 'sans'], ['midnight', 'serif']],
    build: (t) => [
      page('스토리', t.palette.bg, [
        eyebrow(t, 'q & a', { x: t.u(8), y: t.u(26), width: t.u(84), height: t.u(6) }, t.u(3), { align: 'center' }),
        display(t, '자주 묻는 것', { x: t.u(8), y: t.u(34), width: t.u(84), height: t.u(16) }, t.u(9), { align: 'center' }),
        panel(t, { x: t.u(8), y: t.u(62), width: t.u(72), height: t.u(26) }, t.u(6), t.palette.accentSoft),
        body(t, '배송은 얼마나 걸리나요?', { x: t.u(14), y: t.u(71), width: t.u(60), height: t.u(9) }, t.u(4), { color: t.palette.ink }),
        panel(t, { x: t.u(20), y: t.u(94), width: t.u(72), height: t.u(42) }, t.u(6), t.palette.accent),
        body(t, '주문하신 다음 날 보내 드리고, 보통 이틀 안에 받으십니다. 제주와 도서 지역은 하루가 더 걸립니다.', { x: t.u(26), y: t.u(102), width: t.u(60), height: t.u(28) }, t.u(3.6), { color: t.palette.onAccent }),
        body(t, '더 궁금한 건 메시지로 보내 주세요', { x: t.u(8), y: t.u(146), width: t.u(84), height: t.u(8) }, t.u(3.2), { align: 'center' }),
      ]),
    ],
  },
  {
    id: 'social-collage-three',
    label: '사진 세 장',
    category: '소셜',
    ...SQUARE,
    themes: [['mono', 'serif'], ['paper', 'sans']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        createShape('rectangle', { x: t.u(8), y: t.u(10), width: t.u(44), height: t.u(60) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          radius: t.u(2),
          name: '사진 1',
        }),
        createShape('rectangle', { x: t.u(55), y: t.u(10), width: t.u(37), height: t.u(28.5) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          radius: t.u(2),
          name: '사진 2',
        }),
        createShape('rectangle', { x: t.u(55), y: t.u(41.5), width: t.u(37), height: t.u(28.5) }, {
          fill: { kind: 'solid', color: t.palette.accentSoft },
          radius: t.u(2),
          name: '사진 3',
        }),
        display(t, '이번 주 기록', { x: t.u(8), y: t.u(76), width: t.u(84), height: t.u(12) }, t.u(7)),
        body(t, '사진 자리를 눌러 이미지를 올리면 모서리에 맞춰 들어갑니다.', { x: t.u(8), y: t.u(89), width: t.u(70), height: t.u(8) }, t.u(2.9)),
      ]),
    ],
  },
  {
    id: 'social-bar-compare',
    label: '막대 비교',
    category: '소셜',
    ...PORTRAIT,
    themes: [['midnight', 'sans'], ['mint', 'serif']],
    build: (t) => [
      page('포스트', t.palette.bg, [
        display(t, '무엇을 가장\n많이 골랐나', { x: t.u(9), y: t.u(13), width: t.u(80), height: t.u(24) }, t.u(8)),
        label(t, '아메리카노', { x: t.u(9), y: t.u(45), width: t.u(50), height: t.u(6) }, t.u(3.2)),
        label(t, '46%', { x: t.u(61), y: t.u(45), width: t.u(30), height: t.u(6) }, t.u(3.2), { align: 'right', color: t.palette.accent }),
        panel(t, { x: t.u(9), y: t.u(53), width: t.u(82), height: t.u(4) }, t.u(2), t.palette.accentSoft),
        panel(t, { x: t.u(9), y: t.u(53), width: t.u(38), height: t.u(4) }, t.u(2), t.palette.accent),
        label(t, '카페 라떼', { x: t.u(9), y: t.u(64), width: t.u(50), height: t.u(6) }, t.u(3.2)),
        label(t, '31%', { x: t.u(61), y: t.u(64), width: t.u(30), height: t.u(6) }, t.u(3.2), { align: 'right', color: t.palette.accent }),
        panel(t, { x: t.u(9), y: t.u(72), width: t.u(82), height: t.u(4) }, t.u(2), t.palette.accentSoft),
        panel(t, { x: t.u(9), y: t.u(72), width: t.u(25), height: t.u(4) }, t.u(2), t.palette.accent),
        label(t, '콜드브루', { x: t.u(9), y: t.u(83), width: t.u(50), height: t.u(6) }, t.u(3.2)),
        label(t, '23%', { x: t.u(61), y: t.u(83), width: t.u(30), height: t.u(6) }, t.u(3.2), { align: 'right', color: t.palette.accent }),
        panel(t, { x: t.u(9), y: t.u(91), width: t.u(82), height: t.u(4) }, t.u(2), t.palette.accentSoft),
        panel(t, { x: t.u(9), y: t.u(91), width: t.u(19), height: t.u(4) }, t.u(2), t.palette.accent),
        body(t, '12월 한 달 동안 받은 주문 2,418건을 센 결과입니다.', { x: t.u(9), y: t.u(102), width: t.u(82), height: t.u(10) }, t.u(3)),
      ]),
    ],
  },
];
