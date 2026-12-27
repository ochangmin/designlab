import { describe, expect, it } from 'vitest';

import {
  applyBrandKit,
  colorMapping,
  designColors,
  isUsableKit,
  type BrandKit,
} from '../src/domain/brandKit.js';
import { SCHEMA_VERSION, type Design, type Page } from '../src/domain/document.js';
import { createImage, createShape, createText } from '../src/domain/elements.js';
import { luminance, parseColor } from '../src/domain/color.js';

const KIT: BrandKit = {
  id: 'kit1',
  name: '테스트 브랜드',
  colors: ['#101828', '#475467', '#fa168b', '#ffd6e7', '#ffffff'],
  displayFont: 'Playfair Display',
  bodyFont: 'Gowun Batang',
};

const lum = (color: string): number => {
  const parsed = parseColor(color);
  return parsed === null ? 0 : luminance(parsed);
};

const designWith = (page: Page): Design => ({
  id: 'dsn1',
  schemaVersion: SCHEMA_VERSION,
  name: 'test',
  width: 1000,
  height: 1000,
  pages: [page],
  palette: ['#123456'],
  createdAt: 1,
  updatedAt: 1,
});

const sample = (): Design =>
  designWith({
    id: 'pg1',
    name: 'p',
    background: { kind: 'solid', color: '#ffffff' },
    transition: 'fade',
    elements: [
      createShape('rectangle', { x: 0, y: 0, width: 100, height: 100 }, {
        fill: { kind: 'solid', color: '#2563eb' },
      }),
      createText('제목', { x: 0, y: 0, width: 400, height: 80 }, {
        fontFamily: 'Montserrat',
        fontSize: 72,
        color: '#111111',
      }),
      createText('본문', { x: 0, y: 100, width: 400, height: 40 }, {
        fontFamily: 'Noto Sans KR',
        fontSize: 18,
        color: '#666666',
      }),
      createImage('data:image/png;base64,AA', { x: 0, y: 0, width: 10, height: 10 }),
    ],
  });

describe('designColors', () => {
  it('collects what the document paints with, once each', () => {
    const colors = designColors(sample());
    expect(colors).toContain('#ffffff');
    expect(colors).toContain('#2563eb');
    expect(colors).toContain('#111111');
    expect(new Set(colors).size).toBe(colors.length);
  });

  it('spells a colour one way, so #FFF and #ffffff are not two colours', () => {
    const design = designWith({
      id: 'pg1',
      name: 'p',
      background: { kind: 'solid', color: '#FFF' },
      transition: 'fade',
      elements: [
        createShape('rectangle', { x: 0, y: 0, width: 10, height: 10 }, {
          fill: { kind: 'solid', color: '#ffffff' },
        }),
      ],
    });
    expect(designColors(design)).toEqual(['#ffffff']);
  });

  it('ignores an image, which has no colour to remap', () => {
    const colors = designColors(sample());
    expect(colors.some((color) => color.startsWith('data:'))).toBe(false);
  });
});

describe('colorMapping', () => {
  it('carries rank across: the darkest stays darkest, the lightest lightest', () => {
    const sources = ['#ffffff', '#000000', '#808080'];
    const mapping = colorMapping(sources, KIT);
    expect(lum(mapping.get('#000000') ?? '')).toBeLessThan(lum(mapping.get('#808080') ?? ''));
    expect(lum(mapping.get('#808080') ?? '')).toBeLessThan(lum(mapping.get('#ffffff') ?? ''));
  });

  it('never maps to a colour the kit does not hold', () => {
    const mapping = colorMapping(['#ffffff', '#000000', '#2563eb', '#f59e0b'], KIT);
    for (const target of mapping.values()) expect(KIT.colors).toContain(target);
  });

  it('gives a single colour the kit\u2019s first entry, having no range to keep', () => {
    expect(colorMapping(['#2563eb'], KIT).get('#2563eb')).toBe(KIT.colors[0]);
  });

  it('maps nothing when the kit is empty', () => {
    expect(colorMapping(['#000000'], { ...KIT, colors: [] }).size).toBe(0);
  });
});

describe('applyBrandKit', () => {
  it('repaints every colour with one of the kit\u2019s', () => {
    const next = applyBrandKit(sample(), KIT);
    for (const color of designColors(next)) expect(KIT.colors).toContain(color);
  });

  it('puts the largest type in the display face and the rest in the body face', () => {
    const next = applyBrandKit(sample(), KIT);
    const texts = (next.pages[0]?.elements ?? []).filter((element) => element.type === 'text');
    const title = texts.find((element) => element.type === 'text' && element.fontSize === 72);
    const body = texts.find((element) => element.type === 'text' && element.fontSize === 18);
    expect(title?.type === 'text' ? title.fontFamily : '').toBe(KIT.displayFont);
    expect(body?.type === 'text' ? body.fontFamily : '').toBe(KIT.bodyFont);
  });

  it('never leaves text in the same colour as the page it sits on', () => {
    // Two near-identical greys can rank onto one kit colour; on a page whose
    // ground takes that same colour the text would vanish.
    const design = designWith({
      id: 'pg1',
      name: 'p',
      background: { kind: 'solid', color: '#fefefe' },
      transition: 'fade',
      elements: [
        createText('거의 같은 밝기', { x: 0, y: 0, width: 400, height: 40 }, { color: '#fdfdfd' }),
      ],
    });
    const next = applyBrandKit(design, KIT);
    const page = next.pages[0];
    const text = page?.elements[0];
    const ground = page?.background;
    expect(text?.type === 'text' ? text.color : '').not.toBe(
      ground?.kind === 'solid' ? ground.color : '',
    );
  });

  it('adopts the kit as the document palette', () => {
    expect(applyBrandKit(sample(), KIT).palette).toEqual(KIT.colors);
  });

  it('maps both ends of a gradient', () => {
    const design = designWith({
      id: 'pg1',
      name: 'p',
      background: { kind: 'gradient', from: '#000000', to: '#ffffff', angle: 90 },
      transition: 'fade',
      elements: [],
    });
    const background = applyBrandKit(design, KIT).pages[0]?.background;
    expect(background?.kind).toBe('gradient');
    if (background?.kind === 'gradient') {
      expect(KIT.colors).toContain(background.from);
      expect(KIT.colors).toContain(background.to);
      expect(background.angle).toBe(90);
    }
  });

  it('leaves the document untouched when the kit has no range', () => {
    const design = sample();
    const thin: BrandKit = { ...KIT, colors: ['#ff0000'] };
    expect(isUsableKit(thin)).toBe(false);
    expect(applyBrandKit(design, thin)).toBe(design);
  });

  it('keeps structure: the same pages, the same elements, in the same order', () => {
    const design = sample();
    const next = applyBrandKit(design, KIT);
    expect(next.pages).toHaveLength(design.pages.length);
    expect(next.pages[0]?.elements.map((element) => element.id)).toEqual(
      design.pages[0]?.elements.map((element) => element.id),
    );
  });
});
