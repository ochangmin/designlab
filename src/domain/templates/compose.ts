/**
 * Turning layouts into templates.
 *
 * A layout is drawn once for each theme it is composed in, so ten layouts
 * across the full grid of palettes and type scales become a hundred templates.
 * The product is deliberate: a catalogue this size cannot be hand-drawn
 * without the hundredth entry being a tired variation of the tenth, and
 * composing it keeps every entry as considered as the layout it came from.
 */

import type { Page } from '../document.js';
import { design, type TemplateCategory, type TemplateDefinition } from '../templateBuilders.js';
import { PALETTES, TYPE_SCALES, themeFor, type Palette, type Theme, type TypeScale } from './theme.js';

/** A palette id paired with a type scale id. */
export type ThemeChoice = readonly [palette: string, type: string];

export interface Layout {
  readonly id: string;
  readonly label: string;
  readonly category: TemplateCategory;
  readonly width: number;
  readonly height: number;
  readonly build: (theme: Theme) => readonly Page[];
  /**
   * The themes this layout is drawn in. Absent means every palette and every
   * type scale; naming a few suits an arrangement that reads well in only
   * some tones, and keeps the catalogue from growing by ten each time one
   * layout is added.
   */
  readonly themes?: readonly ThemeChoice[];
}

/** The swatches a composed design opens with: its own theme, ready to reuse. */
const swatchesOf = (theme: Theme): readonly string[] => [
  theme.palette.ink,
  theme.palette.accent,
  theme.palette.accentSoft,
  theme.palette.inkSoft,
  theme.palette.surface,
];

const pairingsFor = (layout: Layout): readonly { palette: Palette; type: TypeScale }[] => {
  if (layout.themes === undefined) {
    return PALETTES.flatMap((palette) => TYPE_SCALES.map((type) => ({ palette, type })));
  }
  return layout.themes.flatMap(([paletteId, typeId]) => {
    const palette = PALETTES.find((candidate) => candidate.id === paletteId);
    const type = TYPE_SCALES.find((candidate) => candidate.id === typeId);
    // A pairing naming something that no longer exists is dropped rather than
    // silently substituted, so a renamed palette surfaces as a missing
    // template instead of a design in the wrong colours.
    return palette !== undefined && type !== undefined ? [{ palette, type }] : [];
  });
};

export const composeTemplates = (layouts: readonly Layout[]): readonly TemplateDefinition[] =>
  layouts.flatMap((layout) =>
    pairingsFor(layout).map(({ palette, type }) => {
      const label = `${layout.label} · ${palette.label} ${type.label}`;
      return {
        id: `${layout.id}-${palette.id}-${type.id}`,
        label,
        category: layout.category,
        build: () => {
          const theme = themeFor(palette, type, layout.width, layout.height);
          return design(label, layout.width, layout.height, swatchesOf(theme), layout.build(theme));
        },
      };
    }),
  );
