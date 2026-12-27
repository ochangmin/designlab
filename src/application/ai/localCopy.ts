/**
 * The writer that needs nothing behind it.
 *
 * Copy is composed from frames rather than generated: the subject is dropped
 * into a slot, the tone chooses the frames and the purpose chooses the
 * supporting line. It is a writing aid, not a model, and the screen says so.
 *
 * Every frame puts the subject on a line of its own or at a phrase boundary.
 * That is not a style choice — Korean particles agree with the final consonant
 * of the word before them, and a frame that attached one would produce "봄 신
 *메뉴을" for half of all subjects. Keeping the subject unattached makes the
 * composer correct for any noun phrase without inflecting anything.
 */

import type { TemplateCategory } from '../../domain/templateBuilders.js';
import type { CopyBrief, CopySuggestion, CopyTone } from './copyWriter.js';

interface Frame {
  /** `{s}` is replaced by the subject. */
  readonly headline: string;
  readonly eyebrow: string;
}

const FRAMES: Readonly<Record<CopyTone, readonly Frame[]>> = {
  plain: [
    { headline: '{s}', eyebrow: '안내' },
    { headline: '{s}\n안내드립니다', eyebrow: '공지' },
    { headline: '{s}\n오늘부터', eyebrow: '시작' },
    { headline: '새로 나온\n{s}', eyebrow: '신규' },
    { headline: '{s}\n한눈에 보기', eyebrow: '정리' },
    { headline: '{s},\n이렇게 달라집니다', eyebrow: '변경' },
    { headline: '{s}\n자세히 보기', eyebrow: '소개' },
  ],
  warm: [
    { headline: '{s},\n함께해요', eyebrow: '초대' },
    { headline: '{s}\n준비했어요', eyebrow: '소식' },
    { headline: '오래 기다리신\n{s}', eyebrow: '드디어' },
    { headline: '{s},\n편하게 둘러보세요', eyebrow: '어서 오세요' },
    { headline: '{s}\n어떠세요?', eyebrow: '제안' },
    { headline: '{s},\n오늘 하루만', eyebrow: '하루' },
    { headline: '{s}\n같이 보실래요?', eyebrow: '권유' },
  ],
  bold: [
    { headline: '{s}\n지금 시작', eyebrow: 'now' },
    { headline: '{s},\n딱 한 번', eyebrow: 'only' },
    { headline: '{s}\n놓치면 끝', eyebrow: 'last call' },
    { headline: '결국\n{s}', eyebrow: 'finally' },
    { headline: '{s}\n이번이 마지막', eyebrow: 'final' },
    { headline: '{s},\n더 볼 것도 없이', eyebrow: 'no.1' },
    { headline: '{s}\n바로 확인', eyebrow: 'check' },
  ],
  premium: [
    { headline: '{s},\n기준이 됩니다', eyebrow: 'standard' },
    { headline: '{s}\n그 이상', eyebrow: 'beyond' },
    { headline: '오직\n{s}', eyebrow: 'only' },
    { headline: '{s},\n다르게 완성하다', eyebrow: 'craft' },
    { headline: '{s}\n하나로 충분합니다', eyebrow: 'essential' },
    { headline: '{s},\n오래 남는 선택', eyebrow: 'lasting' },
    { headline: '{s}\n정제된 하루', eyebrow: 'refined' },
  ],
};

const SUPPORT: Readonly<Record<TemplateCategory, readonly string[]>> = {
  소셜: [
    '자세한 내용은 프로필 링크에서 확인하세요.',
    '댓글로 궁금한 점을 남겨 주세요.',
    '저장해 두고 천천히 보셔도 좋습니다.',
    '오늘 올린 소식이니 놓치지 마세요.',
  ],
  마케팅: [
    '지금 신청하면 첫 달 무료로 써 보실 수 있습니다.',
    '아래 버튼을 눌러 바로 시작하세요.',
    '이번 주까지만 드리는 조건입니다.',
    '무료로 먼저 확인하고 결정하세요.',
  ],
  프레젠테이션: [
    '다음 장에서 숫자로 이어집니다.',
    '핵심만 간추려 세 가지로 정리했습니다.',
    '배경부터 결론까지 차례대로 살펴봅니다.',
    '자세한 근거는 부록에 담았습니다.',
  ],
  인쇄: [
    '자세한 문의는 아래 연락처로 부탁드립니다.',
    '오시는 길은 뒷면을 참고해 주세요.',
    '현장에서 이 종이를 보여 주시면 됩니다.',
    '선착순으로 마감될 수 있습니다.',
  ],
};

/** A small, stable number from the text, so the same brief gives the same set. */
const hashOf = (text: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
};

const SUGGESTION_COUNT = 6;

export const composeCopy = (brief: CopyBrief): readonly CopySuggestion[] => {
  const subject = brief.subject.trim() === '' ? '제목을 적어 주세요' : brief.subject.trim();
  const frames = FRAMES[brief.tone];
  const support = SUPPORT[brief.purpose];
  const offset = hashOf(subject) + brief.seed;

  return Array.from({ length: SUGGESTION_COUNT }, (_, index) => {
    const frame = frames[(offset + index) % frames.length] as Frame;
    const sub = support[(offset + index) % support.length] as string;
    return {
      eyebrow: frame.eyebrow,
      headline: frame.headline.replace('{s}', subject),
      sub,
    };
  });
};
