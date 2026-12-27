import { describe, expect, it } from 'vitest';

import { applyStyle, captureStyle, stylePaintsFully, styleLabel } from '../src/domain/styleTransfer.js';
import { createIcon, createImage, createShape, createText } from '../src/domain/elements.js';

const source = createText('제목', { x: 0, y: 0, width: 200, height: 60 }, {
  fontFamily: 'Playfair Display',
  fontSize: 72,
  fontWeight: 700,
  color: '#fa168b',
  align: 'center',
  letterSpacing: 4,
  uppercase: true,
  opacity: 0.6,
});

const target = createText('본문', { x: 50, y: 300, width: 400, height: 40 }, {
  fontFamily: 'Noto Sans KR',
  fontSize: 18,
  color: '#111111',
});

describe('captureStyle', () => {
  it('names what it picked up', () => {
    expect(styleLabel(captureStyle(source))).toBe('텍스트 서식');
    expect(styleLabel(captureStyle(createShape('rectangle', { x: 0, y: 0, width: 1, height: 1 })))).toBe(
      '도형 서식',
    );
  });
});

describe('applyStyle', () => {
  it('carries typography but never the size, so the layout holds', () => {
    const painted = applyStyle(target, captureStyle(source));
    expect(painted.type).toBe('text');
    if (painted.type !== 'text') return;
    expect(painted.fontFamily).toBe('Playfair Display');
    expect(painted.color).toBe('#fa168b');
    expect(painted.align).toBe('center');
    expect(painted.uppercase).toBe(true);
    expect(painted.fontSize).toBe(18);
  });

  it('never moves or resizes the element it is painted onto', () => {
    const painted = applyStyle(target, captureStyle(source));
    expect({ x: painted.x, y: painted.y, width: painted.width, height: painted.height }).toEqual({
      x: target.x,
      y: target.y,
      width: target.width,
      height: target.height,
    });
  });

  it('keeps the element\u2019s own identity and words', () => {
    const painted = applyStyle(target, captureStyle(source));
    expect(painted.id).toBe(target.id);
    expect(painted.type === 'text' ? painted.text : '').toBe('본문');
  });

  it('carries opacity and shadow between elements of different types', () => {
    const shape = createShape('ellipse', { x: 0, y: 0, width: 10, height: 10 });
    const painted = applyStyle(shape, captureStyle(source));
    expect(painted.opacity).toBeCloseTo(0.6);
    expect(painted.type).toBe('shape');
  });

  it('does not invent a cross-type guess', () => {
    const shape = createShape('rectangle', { x: 0, y: 0, width: 10, height: 10 }, {
      fill: { kind: 'solid', color: '#00ff00' },
    });
    const painted = applyStyle(shape, captureStyle(source));
    expect(painted.type === 'shape' ? painted.fill : null).toEqual({ kind: 'solid', color: '#00ff00' });
  });

  it('paints a shape onto a shape in full', () => {
    const from = createShape('rectangle', { x: 0, y: 0, width: 10, height: 10 }, {
      fill: { kind: 'solid', color: '#123456' },
      radius: 12,
    });
    const onto = createShape('ellipse', { x: 0, y: 0, width: 10, height: 10 });
    const painted = applyStyle(onto, captureStyle(from));
    if (painted.type !== 'shape') throw new Error('shape expected');
    expect(painted.fill).toEqual({ kind: 'solid', color: '#123456' });
    expect(painted.radius).toBe(12);
    // The kind of shape is the element's own, not the style's.
    expect(painted.shape).toBe('ellipse');
  });

  it('carries image corrections between images', () => {
    const from = createImage('a', { x: 0, y: 0, width: 10, height: 10 }, {
      filters: { brightness: 120, contrast: 90, saturate: 80, blur: 2, grayscale: 10 },
      radius: 8,
    });
    const onto = createImage('b', { x: 0, y: 0, width: 10, height: 10 });
    const painted = applyStyle(onto, captureStyle(from));
    if (painted.type !== 'image') throw new Error('image expected');
    expect(painted.filters.brightness).toBe(120);
    expect(painted.radius).toBe(8);
    expect(painted.src).toBe('b');
  });

  it('carries an icon colour between icons', () => {
    const from = createIcon('별', 'M0 0h10v10z', { x: 0, y: 0, width: 10, height: 10 }, { color: '#abcdef' });
    const onto = createIcon('하트', 'M0 0h2v2z', { x: 0, y: 0, width: 10, height: 10 });
    const painted = applyStyle(onto, captureStyle(from));
    expect(painted.type === 'icon' ? painted.color : '').toBe('#abcdef');
    expect(painted.type === 'icon' ? painted.pathData : '').toBe('M0 0h2v2z');
  });
});

describe('stylePaintsFully', () => {
  it('tells a full paint from one that only carries the shared look', () => {
    const style = captureStyle(source);
    expect(stylePaintsFully(style, target)).toBe(true);
    expect(stylePaintsFully(style, createShape('rectangle', { x: 0, y: 0, width: 1, height: 1 }))).toBe(
      false,
    );
  });
});
