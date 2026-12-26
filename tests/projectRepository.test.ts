import { beforeEach, describe, expect, it } from 'vitest';

import { saveProject, storedDesigns } from '../src/application/projectRepository.js';
import type { Design } from '../src/domain/document.js';
import { SCHEMA_VERSION } from '../src/domain/document.js';
import { createPage } from '../src/domain/mutations.js';

/** Enough of the Storage interface for the repository, including `key(n)`. */
class MemoryStorage implements Storage {
  #entries = new Map<string, string>();

  get length(): number {
    return this.#entries.size;
  }
  key(index: number): string | null {
    return [...this.#entries.keys()][index] ?? null;
  }
  getItem(key: string): string | null {
    return this.#entries.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.#entries.set(key, value);
  }
  removeItem(key: string): void {
    this.#entries.delete(key);
  }
  clear(): void {
    this.#entries.clear();
  }
}

const designNamed = (id: string, name: string): Design => ({
  id,
  schemaVersion: SCHEMA_VERSION,
  name,
  width: 100,
  height: 100,
  pages: [createPage('1', { kind: 'solid', color: '#fff' })],
  palette: [],
  createdAt: 0,
  updatedAt: 0,
});

describe('reading what the browser actually holds', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
    });
  });

  it('finds the designs', () => {
    saveProject(designNamed('dsn_a', '하나'));
    saveProject(designNamed('dsn_b', '둘'));

    const found = storedDesigns();
    expect(found.ok).toBe(true);
    if (!found.ok) return;
    expect(found.value.map((design) => design.id).sort()).toEqual(['dsn_a', 'dsn_b']);
  });

  it('finds them even when the index has lost them', () => {
    // `readIndex` treats a corrupt index as an empty list on purpose, so the
    // list a screen shows can be empty while the documents are all still
    // there. Anything deciding what to delete has to read the documents.
    saveProject(designNamed('dsn_a', '하나'));
    saveProject(designNamed('dsn_b', '둘'));
    globalThis.localStorage.setItem('designlab:index:v1', 'not json at all');

    const found = storedDesigns();
    expect(found.ok && found.value.length).toBe(2);
  });

  it('refuses to answer when one document will not parse', () => {
    // Skipping it would hide the images it refers to, which is the same as
    // declaring them unused.
    saveProject(designNamed('dsn_a', '하나'));
    globalThis.localStorage.setItem('designlab:design:v1:dsn_broken', '{ "pages": "not an array" }');

    const found = storedDesigns();
    expect(found.ok).toBe(false);
  });

  it('ignores keys that are not designs', () => {
    saveProject(designNamed('dsn_a', '하나'));
    globalThis.localStorage.setItem('designlab:lastOpened:v1', 'dsn_a');
    globalThis.localStorage.setItem('unrelated', 'x');

    const found = storedDesigns();
    expect(found.ok && found.value.length).toBe(1);
  });

  it('has nothing to report in an empty browser', () => {
    const found = storedDesigns();
    expect(found.ok && found.value).toEqual([]);
  });
});
