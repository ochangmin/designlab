/**
 * Copying the look of one element onto another.
 *
 * A style is captured as data rather than applied element-to-element, so the
 * editor can hold one in a clipboard, show what was picked up, and paint it
 * onto a whole selection without re-reading the source.
 *
 * Transfer is deliberately strict about type: a text style carries typography
 * only onto text. What every element shares — its opacity and its shadow —
 * always carries, because those read as "the look" whatever the element is.
 * Nothing here invents a cross-type guess such as a fill becoming a text
 * colour; a surprising paste is worse than one that does less.
 */

import type {
  DesignElement,
  ImageFilters,
  Paint,
  Shadow,
  Stroke,
  TextAlign,
} from './document.js';

/** Held by every element, so it transfers between any two. */
export interface SharedStyle {
  readonly opacity: number;
  readonly shadow: Shadow;
}

export interface TextStyle {
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly fontWeight: number;
  readonly italic: boolean;
  readonly underline: boolean;
  readonly color: string;
  readonly align: TextAlign;
  readonly lineHeight: number;
  readonly letterSpacing: number;
  readonly uppercase: boolean;
}

export interface ShapeStyle {
  readonly fill: Paint;
  readonly stroke: Stroke;
  readonly radius: number;
}

export interface ImageStyle {
  readonly radius: number;
  readonly filters: ImageFilters;
}

export interface IconStyle {
  readonly color: string;
}

export type ElementStyle =
  | { readonly kind: 'text'; readonly shared: SharedStyle; readonly text: TextStyle }
  | { readonly kind: 'shape'; readonly shared: SharedStyle; readonly shape: ShapeStyle }
  | { readonly kind: 'image'; readonly shared: SharedStyle; readonly image: ImageStyle }
  | { readonly kind: 'icon'; readonly shared: SharedStyle; readonly icon: IconStyle };

const STYLE_LABELS: Readonly<Record<ElementStyle['kind'], string>> = {
  text: '텍스트 서식',
  shape: '도형 서식',
  image: '이미지 보정',
  icon: '아이콘 색',
};

/** What to call the held style in the interface. */
export const styleLabel = (style: ElementStyle): string => STYLE_LABELS[style.kind];

export const captureStyle = (element: DesignElement): ElementStyle => {
  const shared: SharedStyle = { opacity: element.opacity, shadow: element.shadow };
  switch (element.type) {
    case 'text':
      return {
        kind: 'text',
        shared,
        text: {
          fontFamily: element.fontFamily,
          fontSize: element.fontSize,
          fontWeight: element.fontWeight,
          italic: element.italic,
          underline: element.underline,
          color: element.color,
          align: element.align,
          lineHeight: element.lineHeight,
          letterSpacing: element.letterSpacing,
          uppercase: element.uppercase,
        },
      };
    case 'shape':
      return {
        kind: 'shape',
        shared,
        shape: { fill: element.fill, stroke: element.stroke, radius: element.radius },
      };
    case 'image':
      return { kind: 'image', shared, image: { radius: element.radius, filters: element.filters } };
    case 'icon':
      return { kind: 'icon', shared, icon: { color: element.color } };
  }
};

/**
 * `element` wearing `style`.
 *
 * The font *size* is left alone on purpose: a caption that took on a
 * headline's size would leave the layout, and the usual reason to copy a text
 * style is to match family, weight and colour across boxes that are already
 * the sizes the design wants.
 */
export const applyStyle = (element: DesignElement, style: ElementStyle): DesignElement => {
  const withShared = { ...element, opacity: style.shared.opacity, shadow: style.shared.shadow };

  if (style.kind === 'text' && withShared.type === 'text') {
    const { fontSize: _ignored, ...typography } = style.text;
    return { ...withShared, ...typography };
  }
  if (style.kind === 'shape' && withShared.type === 'shape') {
    return { ...withShared, ...style.shape };
  }
  if (style.kind === 'image' && withShared.type === 'image') {
    return { ...withShared, ...style.image };
  }
  if (style.kind === 'icon' && withShared.type === 'icon') {
    return { ...withShared, color: style.icon.color };
  }
  return withShared;
};

/** True when a paste would do more than carry opacity and shadow across. */
export const stylePaintsFully = (style: ElementStyle, element: DesignElement): boolean =>
  style.kind === element.type;
