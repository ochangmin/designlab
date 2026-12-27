/**
 * A brand kit, and what it means to put a design in it.
 *
 * The kit is a few colours and two typefaces. Applying it is a pure rewrite of
 * a whole `Design`: every colour in the document is replaced by a kit colour,
 * and every typeface by one of the kit's two.
 *
 * The colour mapping is by **luminance rank**, not by name or position. The
 * design's own colours are sorted dark to light, the kit's are sorted the same
 * way, and rank is carried across. That is what keeps a re-themed design
 * legible: the darkest thing stays the darkest thing, so ink that was readable
 * on its ground is readable on the new ground. A mapping by index would put
 * white text on white the first time a kit listed its colours in another
 * order.
 *
 * Note what this is not: it is not the product's own identity, which lives in
 * `brand.ts` and dresses the application's chrome. This one belongs to the
 * person using the product and only ever touches their artwork.
 */

import { luminance, parseColor, toHex } from './color.js';
import type { Design, DesignElement, Page, Paint } from './document.js';

export interface BrandKit {
  readonly id: string;
  readonly name: string;
  /** Two or more. Order is the person's; the mapping sorts its own copy. */
  readonly colors: readonly string[];
  readonly displayFont: string;
  readonly bodyFont: string;
}

/** Enough of a kit to re-theme with: fewer than two colours has no range. */
export const isUsableKit = (kit: BrandKit): boolean => kit.colors.length >= 2;

const lumOf = (color: string): number => {
  const parsed = parseColor(color);
  return parsed === null ? 0 : luminance(parsed);
};

/** A canonical spelling, so `#FFF` and `#ffffff` are one colour. */
const canonical = (color: string): string => {
  const parsed = parseColor(color);
  return parsed === null ? color : toHex(parsed);
};

const paintColors = (paint: Paint): readonly string[] => {
  switch (paint.kind) {
    case 'none':
      return [];
    case 'solid':
      return [paint.color];
    case 'gradient':
      return [paint.from, paint.to];
  }
};

const elementColors = (element: DesignElement): readonly string[] => {
  const stroke = element.type === 'shape' && element.stroke.width > 0 ? [element.stroke.color] : [];
  switch (element.type) {
    case 'shape':
      return [...paintColors(element.fill), ...stroke];
    case 'text':
      return [element.color];
    case 'icon':
      return [element.color];
    case 'image':
      return [];
  }
};

/** Every colour the document actually paints with, canonical and unique. */
export const designColors = (design: Design): readonly string[] => {
  const seen = new Set<string>();
  for (const page of design.pages) {
    for (const color of paintColors(page.background)) seen.add(canonical(color));
    for (const element of page.elements) {
      for (const color of elementColors(element)) seen.add(canonical(color));
    }
  }
  return [...seen];
};

/**
 * Source colour → kit colour, by rank.
 *
 * With one source colour there is no range to preserve, so it takes the kit's
 * most prominent colour — the first one the person listed — rather than an
 * arbitrary end of the ramp.
 */
export const colorMapping = (
  sources: readonly string[],
  kit: BrandKit,
): ReadonlyMap<string, string> => {
  const mapping = new Map<string, string>();
  const first = kit.colors[0];
  if (first === undefined) return mapping;

  const ranked = [...sources].sort((a, b) => lumOf(a) - lumOf(b));
  const ramp = [...kit.colors].sort((a, b) => lumOf(a) - lumOf(b));
  const last = ramp.length - 1;

  if (ranked.length === 1) {
    const only = ranked[0];
    if (only !== undefined) mapping.set(only, first);
    return mapping;
  }

  ranked.forEach((source, index) => {
    const position = Math.round((index / (ranked.length - 1)) * last);
    const target = ramp[position];
    if (target !== undefined) mapping.set(source, target);
  });
  return mapping;
};

/**
 * The family used by the largest piece of type, which is the design's display
 * face whatever it happens to be called. Everything else is body.
 */
const displayFamilyOf = (design: Design): string | null => {
  let largest: { readonly family: string; readonly size: number } | null = null;
  for (const page of design.pages) {
    for (const element of page.elements) {
      if (element.type !== 'text') continue;
      if (largest === null || element.fontSize > largest.size) {
        largest = { family: element.fontFamily, size: element.fontSize };
      }
    }
  }
  return largest?.family ?? null;
};

const mapPaint = (paint: Paint, mapping: ReadonlyMap<string, string>): Paint => {
  switch (paint.kind) {
    case 'none':
      return paint;
    case 'solid':
      return { kind: 'solid', color: mapping.get(canonical(paint.color)) ?? paint.color };
    case 'gradient':
      return {
        kind: 'gradient',
        from: mapping.get(canonical(paint.from)) ?? paint.from,
        to: mapping.get(canonical(paint.to)) ?? paint.to,
        angle: paint.angle,
      };
  }
};

/** The kit colour furthest in luminance from `against`, for a repaired text. */
const contrastingTo = (against: string, kit: BrandKit): string => {
  const target = lumOf(against);
  let best = kit.colors[0] ?? against;
  let bestDistance = -1;
  for (const candidate of kit.colors) {
    const distance = Math.abs(lumOf(candidate) - target);
    if (distance > bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }
  return best;
};

const mapElement = (
  element: DesignElement,
  mapping: ReadonlyMap<string, string>,
  kit: BrandKit,
  pageGround: string | null,
): DesignElement => {
  switch (element.type) {
    case 'shape':
      return {
        ...element,
        fill: mapPaint(element.fill, mapping),
        stroke: {
          ...element.stroke,
          color: mapping.get(canonical(element.stroke.color)) ?? element.stroke.color,
        },
      };
    case 'text': {
      const mapped = mapping.get(canonical(element.color)) ?? element.color;
      // Rank mapping preserves order but not distinctness: two colours that
      // were merely similar can land on one. Where that would print text in
      // the page's own ground colour it is unreadable, so the one case that
      // actually breaks a design is repaired here.
      const color =
        pageGround !== null && canonical(mapped) === canonical(pageGround)
          ? contrastingTo(pageGround, kit)
          : mapped;
      return { ...element, color };
    }
    case 'icon':
      return { ...element, color: mapping.get(canonical(element.color)) ?? element.color };
    case 'image':
      return element;
  }
};

const mapFonts = (
  element: DesignElement,
  displayFamily: string | null,
  kit: BrandKit,
): DesignElement => {
  if (element.type !== 'text') return element;
  const isDisplay = displayFamily !== null && element.fontFamily === displayFamily;
  return { ...element, fontFamily: isDisplay ? kit.displayFont : kit.bodyFont };
};

/** The one solid colour a page sits on, or `null` for a gradient or nothing. */
const groundOf = (page: Page, mapping: ReadonlyMap<string, string>): string | null => {
  if (page.background.kind !== 'solid') return null;
  return mapping.get(canonical(page.background.color)) ?? page.background.color;
};

/**
 * `design`, in `kit`.
 *
 * Returns the design untouched when the kit has no range to map onto, so a
 * half-filled kit cannot flatten a document to one colour.
 */
export const applyBrandKit = (design: Design, kit: BrandKit): Design => {
  if (!isUsableKit(kit)) return design;

  const mapping = colorMapping(designColors(design), kit);
  const displayFamily = displayFamilyOf(design);

  return {
    ...design,
    pages: design.pages.map((page) => {
      const ground = groundOf(page, mapping);
      return {
        ...page,
        background: mapPaint(page.background, mapping),
        elements: page.elements.map((element) =>
          mapFonts(mapElement(element, mapping, kit, ground), displayFamily, kit),
        ),
      };
    }),
    palette: kit.colors,
    updatedAt: Date.now(),
  };
};
