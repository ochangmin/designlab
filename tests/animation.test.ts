import { describe, expect, it } from 'vitest';

import {
  animationEndsAt,
  animationStateAt,
  stagger,
  timelineLength,
  type ElementAnimation,
} from '../src/domain/animation.js';

const STAGE = { width: 1000, height: 500 };

describe('animationStateAt', () => {
  it('leaves an element without an animation alone', () => {
    expect(animationStateAt(null, 400, STAGE)).toEqual({ opacity: 1, dx: 0, dy: 0, scale: 1 });
  });

  it('arrives at the element\u2019s own place by the end of its duration', () => {
    const animation: ElementAnimation = { kind: 'rise', delay: 100, duration: 400 };
    const settled = animationStateAt(animation, 500, STAGE);
    expect(settled).toEqual({ opacity: 1, dx: 0, dy: 0, scale: 1 });
  });

  it('stays settled after the end rather than restarting', () => {
    const animation: ElementAnimation = { kind: 'zoom', delay: 0, duration: 300 };
    expect(animationStateAt(animation, 10_000, STAGE)).toEqual(animationStateAt(animation, 300, STAGE));
  });

  it('holds an element at the start of its motion while it waits for its delay', () => {
    const animation: ElementAnimation = { kind: 'slide-left', delay: 600, duration: 400 };
    const waiting = animationStateAt(animation, 0, STAGE);
    expect(waiting.opacity).toBe(0);
    // Off to the left by a share of the stage, not of the element.
    expect(waiting.dx).toBeCloseTo(-STAGE.width * 0.22);
  });

  it('travels along the axis its kind names, and only that one', () => {
    const at = (kind: ElementAnimation['kind']) =>
      animationStateAt({ kind, delay: 0, duration: 400 }, 0, STAGE);
    expect(at('rise').dy).toBeGreaterThan(0);
    expect(at('rise').dx).toBe(0);
    expect(at('drop').dy).toBeLessThan(0);
    expect(at('slide-right').dx).toBeGreaterThan(0);
    expect(at('slide-left').dx).toBeLessThan(0);
    expect(at('fade').dx).toBe(0);
    expect(at('fade').dy).toBe(0);
  });

  it('overshoots for a pop and for nothing else', () => {
    const popping = animationStateAt({ kind: 'pop', delay: 0, duration: 400 }, 320, STAGE);
    const zooming = animationStateAt({ kind: 'zoom', delay: 0, duration: 400 }, 320, STAGE);
    expect(popping.scale).toBeGreaterThan(1);
    expect(zooming.scale).toBeLessThanOrEqual(1);
  });

  it('never reports an opacity outside 0 to 1', () => {
    const animation: ElementAnimation = { kind: 'fade', delay: 200, duration: 300 };
    for (const at of [-500, 0, 150, 200, 350, 500, 5000]) {
      const state = animationStateAt(animation, at, STAGE);
      expect(state.opacity).toBeGreaterThanOrEqual(0);
      expect(state.opacity).toBeLessThanOrEqual(1);
    }
  });

  it('survives a zero duration without dividing by it', () => {
    const state = animationStateAt({ kind: 'rise', delay: 0, duration: 0 }, 0, STAGE);
    expect(Number.isFinite(state.dy)).toBe(true);
    expect(Number.isFinite(state.opacity)).toBe(true);
  });
});

describe('timelineLength', () => {
  it('runs until the last element has settled, plus the hold', () => {
    const animations: readonly (ElementAnimation | null)[] = [
      { kind: 'fade', delay: 0, duration: 400 },
      { kind: 'rise', delay: 900, duration: 600 },
      null,
    ];
    expect(timelineLength(animations, 1000)).toBe(2500);
  });

  it('still holds for a page where nothing moves, so a video has a frame', () => {
    expect(timelineLength([null, null], 800)).toBe(800);
  });

  it('holds for an empty page too', () => {
    expect(timelineLength([], 800)).toBe(800);
  });
});

describe('animationEndsAt', () => {
  it('counts a still element as over before it began', () => {
    expect(animationEndsAt(null)).toBe(0);
  });
});

describe('stagger', () => {
  it('spaces the delays evenly and leaves the duration alone', () => {
    const steps = stagger(3, 150, 'rise', 500);
    expect(steps.map((step) => step.delay)).toEqual([0, 150, 300]);
    expect(steps.every((step) => step.duration === 500)).toBe(true);
  });
});
