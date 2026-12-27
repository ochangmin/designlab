/**
 * Where a person's brand kits are kept between visits.
 *
 * Browser-local, like projects were before accounts arrived, and shaped the
 * same way: this module owns the storage key and the parse, and hands the
 * screens a list plus the one kit marked active. A browser with storage turned
 * off still works — the kits are simply not remembered between visits, which
 * is a smaller loss than refusing to open the editor.
 *
 * It also holds whether a kit is applied to templates as they are inserted.
 * That is a preference about the brand, not about the editor, so it belongs
 * next to the kits rather than in the editor's own state. `brandKits.ts` is
 * the live store screens subscribe to; this module only reads and writes.
 */

import { createId } from '../domain/ids.js';
import type { BrandKit } from '../domain/brandKit.js';

const KITS_KEY = 'designlab:brandkits:v1';
const ACTIVE_KEY = 'designlab:brandkit:active:v1';
const AUTO_KEY = 'designlab:brandkit:auto:v1';

/** A starting kit, so the panel is never an empty box with a plus in it. */
export const starterKit = (): BrandKit => ({
  id: createId('kit'),
  name: '내 브랜드',
  colors: ['#101828', '#475467', '#fa168b', '#ffd6e7', '#ffffff'],
  displayFont: 'Montserrat',
  bodyFont: 'Noto Sans KR',
});

const store = (): Storage | null => {
  try {
    const candidate = globalThis.localStorage;
    if (!candidate) return null;
    const probe = 'designlab:probe';
    candidate.setItem(probe, '1');
    candidate.removeItem(probe);
    return candidate;
  } catch {
    return null;
  }
};

const parseKit = (value: unknown): BrandKit | null => {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Record<string, unknown>;
  const id = typeof record['id'] === 'string' ? record['id'] : '';
  if (id === '') return null;
  const colors = Array.isArray(record['colors'])
    ? record['colors'].filter((entry): entry is string => typeof entry === 'string')
    : [];
  return {
    id,
    name: typeof record['name'] === 'string' ? record['name'] : '브랜드',
    colors,
    displayFont: typeof record['displayFont'] === 'string' ? record['displayFont'] : 'Montserrat',
    bodyFont: typeof record['bodyFont'] === 'string' ? record['bodyFont'] : 'Noto Sans KR',
  };
};

export const loadKits = (): readonly BrandKit[] => {
  const storage = store();
  if (!storage) return [];
  const raw = storage.getItem(KITS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry) => {
      const kit = parseKit(entry);
      return kit === null ? [] : [kit];
    });
  } catch {
    return [];
  }
};

export const saveKits = (kits: readonly BrandKit[]): void => {
  store()?.setItem(KITS_KEY, JSON.stringify(kits));
};

export const loadActiveKitId = (): string | null => store()?.getItem(ACTIVE_KEY) ?? null;

export const saveActiveKitId = (id: string | null): void => {
  const storage = store();
  if (!storage) return;
  if (id === null) storage.removeItem(ACTIVE_KEY);
  else storage.setItem(ACTIVE_KEY, id);
};

/** Whether a newly inserted template is put into the active kit at once. */
export const loadAutoApply = (): boolean => store()?.getItem(AUTO_KEY) === 'on';

export const saveAutoApply = (on: boolean): void => {
  store()?.setItem(AUTO_KEY, on ? 'on' : 'off');
};
