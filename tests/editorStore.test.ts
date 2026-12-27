import { describe, expect, it } from 'vitest';

import { EditorStore } from '../src/application/editorStore.js';
import type { Design, Page } from '../src/domain/document.js';
import { SCHEMA_VERSION } from '../src/domain/document.js';

const blank = (): Design => {
  const page: Page = {
    id: 'pg1',
    name: '페이지 1',
    background: { kind: 'solid', color: '#ffffff' },
    transition: 'fade',
    elements: [],
  };
  return {
    id: 'dsn1',
    schemaVersion: SCHEMA_VERSION,
    name: '제목 없는 디자인',
    width: 100,
    height: 100,
    pages: [page],
    palette: [],
    createdAt: 0,
    updatedAt: 0,
  };
};

describe('where the work stands', () => {
  it('starts owing nothing and having failed at nothing', () => {
    const state = new EditorStore(blank()).getState();
    expect(state.dirty).toBe(false);
    expect(state.saveFailed).toBe(false);
  });

  it('owes a write after an edit', () => {
    const store = new EditorStore(blank());
    store.rename('새 이름');
    expect(store.getState().dirty).toBe(true);
    expect(store.getState().saveFailed).toBe(false);
  });

  it('keeps the failure until a write actually succeeds', () => {
    // Editing again does not make the work any more saved than it was, so the
    // status must not quietly go back to "saving".
    const store = new EditorStore(blank());
    store.rename('하나');
    store.markSaveFailed();
    expect(store.getState().saveFailed).toBe(true);

    store.rename('둘');
    expect(store.getState().saveFailed).toBe(true);

    store.markSaved();
    expect(store.getState().saveFailed).toBe(false);
    expect(store.getState().dirty).toBe(false);
    expect(store.getState().savedAt).not.toBeNull();
  });

  it('can fail again after a success', () => {
    const store = new EditorStore(blank());
    store.markSaved();
    store.rename('셋');
    store.markSaveFailed();
    expect(store.getState().saveFailed).toBe(true);
    // The earlier success is still a fact: something is on disk, just not this.
    expect(store.getState().savedAt).not.toBeNull();
  });
});
