/**
 * The live set of brand kits.
 *
 * Several screens need the same answer to "which kit is active" — the brand
 * panel that edits it, the template panel that applies it on insert, the top
 * bar that shows it — so it is one subscribable store rather than state lifted
 * into whichever component happens to contain them all. Writes go straight
 * through to the repository, because a kit the person edited and then lost on
 * reload would be worse than one that costs a localStorage write per keystroke.
 */

import { createId } from '../domain/ids.js';
import type { BrandKit } from '../domain/brandKit.js';
import {
  loadActiveKitId,
  loadAutoApply,
  loadKits,
  saveActiveKitId,
  saveAutoApply,
  saveKits,
  starterKit,
} from './brandKitRepository.js';

export interface BrandKitState {
  readonly kits: readonly BrandKit[];
  readonly activeId: string | null;
  /** Put a freshly inserted template into the active kit straight away. */
  readonly autoApply: boolean;
}

export class BrandKitBook {
  #state: BrandKitState;
  readonly #listeners = new Set<() => void>();

  constructor() {
    const kits = loadKits();
    const stored = loadActiveKitId();
    this.#state = {
      kits,
      activeId: kits.some((kit) => kit.id === stored) ? stored : (kits[0]?.id ?? null),
      autoApply: loadAutoApply(),
    };
  }

  getState = (): BrandKitState => this.#state;

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };

  #set = (patch: Partial<BrandKitState>): void => {
    this.#state = { ...this.#state, ...patch };
    for (const listener of this.#listeners) listener();
  };

  active = (): BrandKit | null =>
    this.#state.kits.find((kit) => kit.id === this.#state.activeId) ?? null;

  add = (): BrandKit => {
    const kit = starterKit();
    const kits = [...this.#state.kits, kit];
    saveKits(kits);
    saveActiveKitId(kit.id);
    this.#set({ kits, activeId: kit.id });
    return kit;
  };

  /** Adds the starter kit the first time the panel is opened with none. */
  ensureOne = (): void => {
    if (this.#state.kits.length === 0) this.add();
  };

  update = (id: string, patch: Partial<Omit<BrandKit, 'id'>>): void => {
    const kits = this.#state.kits.map((kit) => (kit.id === id ? { ...kit, ...patch } : kit));
    saveKits(kits);
    this.#set({ kits });
  };

  remove = (id: string): void => {
    const kits = this.#state.kits.filter((kit) => kit.id !== id);
    const activeId = this.#state.activeId === id ? (kits[0]?.id ?? null) : this.#state.activeId;
    saveKits(kits);
    saveActiveKitId(activeId);
    this.#set({ kits, activeId });
  };

  /** A copy under a new identity, for trying a variant without losing the first. */
  duplicate = (id: string): void => {
    const source = this.#state.kits.find((kit) => kit.id === id);
    if (!source) return;
    const copy: BrandKit = { ...source, id: createId('kit'), name: `${source.name} 사본` };
    const kits = [...this.#state.kits, copy];
    saveKits(kits);
    saveActiveKitId(copy.id);
    this.#set({ kits, activeId: copy.id });
  };

  setActive = (id: string | null): void => {
    saveActiveKitId(id);
    this.#set({ activeId: id });
  };

  setAutoApply = (autoApply: boolean): void => {
    saveAutoApply(autoApply);
    this.#set({ autoApply });
  };
}

/** One book per browser tab; the editor has no reason to hold two. */
export const brandKits = new BrandKitBook();
