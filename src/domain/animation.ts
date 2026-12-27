/**
 * Motion, as data.
 *
 * One owner for what an animation *means*: given an element's animation and a
 * moment on the page's timeline, this returns the opacity, offset and scale to
 * draw with. The editor's preview and the video exporter both read it, so a
 * GIF is the motion rather than a second interpretation of it — the same rule
 * `textLayout` follows for line breaking.
 *
 * Offsets are returned in page units and are derived from the stage, not from
 * the element, so a small caption and a full-bleed panel travel together
 * instead of the caption barely moving.
 */

export type AnimationKind =
  | 'fade'
  | 'rise'
  | 'drop'
  | 'slide-left'
  | 'slide-right'
  | 'zoom'
  | 'pop';

export interface ElementAnimation {
  readonly kind: AnimationKind;
  /** Milliseconds after the page starts. */
  readonly delay: number;
  readonly duration: number;
}

/** How a page gives way to the next one in a multi-page render. */
export type PageTransition = 'none' | 'fade' | 'slide';

export interface AnimationState {
  /** Multiplied into the element's own opacity, never replacing it. */
  readonly opacity: number;
  readonly dx: number;
  readonly dy: number;
  /** About the element's own centre. */
  readonly scale: number;
}

export const STILL: AnimationState = { opacity: 1, dx: 0, dy: 0, scale: 1 };

export const ANIMATION_LABELS: Readonly<Record<AnimationKind, string>> = {
  fade: '서서히',
  rise: '아래에서 올라오기',
  drop: '위에서 내려오기',
  'slide-left': '왼쪽에서',
  'slide-right': '오른쪽에서',
  zoom: '커지며',
  pop: '톡 튀어나오기',
};

export const TRANSITION_LABELS: Readonly<Record<PageTransition, string>> = {
  none: '없음',
  fade: '겹쳐 넘기기',
  slide: '밀어 넘기기',
};

export const DEFAULT_ANIMATION: ElementAnimation = { kind: 'rise', delay: 0, duration: 600 };

/** Milliseconds a page holds after its last element has arrived. */
export const PAGE_HOLD_MS = 900;

export interface Stage {
  readonly width: number;
  readonly height: number;
}

const easeOut = (t: number): number => 1 - (1 - t) ** 3;

/** Overshoots once and settles, which is what reads as "pop". */
const easeBack = (t: number): number => {
  const c = 1.70158;
  const p = t - 1;
  return 1 + (c + 1) * p ** 3 + c * p ** 2;
};

const clamp01 = (value: number): number => (value < 0 ? 0 : value > 1 ? 1 : value);

/**
 * The state to draw with at `at` milliseconds.
 *
 * Before its delay an element is held at the start of its own motion rather
 * than hidden, so that `at: 0` is a legible first frame instead of an empty
 * page — a still export of an animated design still shows the design.
 */
export const animationStateAt = (
  animation: ElementAnimation | null,
  at: number,
  stage: Stage,
): AnimationState => {
  if (animation === null) return STILL;
  const duration = Math.max(1, animation.duration);
  const raw = clamp01((at - animation.delay) / duration);
  const t = animation.kind === 'pop' ? easeBack(raw) : easeOut(raw);
  const fade = clamp01(raw * 1.4);
  const travelX = stage.width * 0.22;
  const travelY = stage.height * 0.12;

  switch (animation.kind) {
    case 'fade':
      return { ...STILL, opacity: fade };
    case 'rise':
      return { opacity: fade, dx: 0, dy: travelY * (1 - t), scale: 1 };
    case 'drop':
      return { opacity: fade, dx: 0, dy: -travelY * (1 - t), scale: 1 };
    case 'slide-left':
      return { opacity: fade, dx: -travelX * (1 - t), dy: 0, scale: 1 };
    case 'slide-right':
      return { opacity: fade, dx: travelX * (1 - t), dy: 0, scale: 1 };
    case 'zoom':
      return { opacity: fade, dx: 0, dy: 0, scale: 0.82 + 0.18 * t };
    case 'pop':
      return { opacity: fade, dx: 0, dy: 0, scale: 0.6 + 0.4 * t };
  }
};

/** True once nothing on the page is still moving. */
export const animationEndsAt = (animation: ElementAnimation | null): number =>
  animation === null ? 0 : animation.delay + Math.max(1, animation.duration);

/**
 * How long a page runs: until its last element has settled, plus a hold so the
 * finished design is on screen long enough to read. A page with no animation
 * at all still holds, so it contributes a frame to a video.
 */
export const timelineLength = (
  animations: readonly (ElementAnimation | null)[],
  hold = PAGE_HOLD_MS,
): number => Math.max(...animations.map(animationEndsAt), 0) + hold;

/** Every element's animation staggered by `step`, in the order given. */
export const stagger = (
  count: number,
  step: number,
  kind: AnimationKind,
  duration: number,
): readonly ElementAnimation[] =>
  Array.from({ length: count }, (_, index) => ({ kind, delay: index * step, duration }));
