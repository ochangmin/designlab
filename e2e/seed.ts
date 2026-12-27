/**
 * Fixtures for the browser tests, built by the app's own code.
 *
 * Every helper here reaches into the page and calls the same factories, store
 * and repository the app itself uses, rather than writing a hand-shaped record
 * into IndexedDB or localStorage. That is deliberate. Hand-written fixtures go
 * stale the moment a field becomes required — this project has already had a
 * run of tests break that way — and a stale one is worse than a broken one,
 * because it can pass against a document the app would never have produced.
 *
 * The exception is `backdateImages`, which rewrites a single field on records
 * the app wrote: the app has no way to file an image with a date in the past,
 * and the sweep's grace period has to be reachable.
 */

import type { Page } from '@playwright/test';

const DB_NAME = 'bipko-studio-assets';
const STORE = 'assets';

/**
 * Opens the asset store the app keeps its images in, read-only or not.
 *
 * Written out in each helper rather than shared, because everything in this
 * file crosses into the page as source text and cannot close over anything
 * declared out here.
 */
const openStore = `(name) => new Promise((resolve, reject) => {
  const request = indexedDB.open(name);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(new Error('could not open the asset store'));
})`;

/**
 * Files an image of the given colour through the app's own store, and answers
 * the key it now lives under — a real content address, so two colours give two
 * keys and the same colour twice gives one.
 */
export const fileImage = (page: Page, colour: string): Promise<string> =>
  page.evaluate(async (fill: string): Promise<string> => {
    const { localAssets } = await import('/src/application/assetStore.ts' as string);
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('no 2d context');
    context.fillStyle = fill;
    context.fillRect(0, 0, 32, 32);
    const kept = await localAssets.keep(canvas.toDataURL('image/png'));
    if (!kept.ok) throw new Error(`could not file the image: ${JSON.stringify(kept.error)}`);
    return kept.value;
  }, colour);

/**
 * Saves a design that shows the given images, through the app's own builder
 * and repository, and answers its id. The document lands in localStorage
 * exactly as the editor's autosave would leave it.
 */
export const saveDesign = (page: Page, name: string, keys: readonly string[]): Promise<string> =>
  page.evaluate(
    async (fixture: { name: string; keys: string[] }): Promise<string> => {
      const { createBlankDesign } = await import('/src/domain/templates.ts' as string);
      const { createImage } = await import('/src/domain/elements.ts' as string);
      const { saveProject } = await import('/src/application/projectRepository.ts' as string);

      const blank = createBlankDesign(fixture.name, 1080, 1080);
      const elements = fixture.keys.map((key: string, index: number) =>
        createImage(`asset:${key}`, { x: 40, y: 40 + index * 220, width: 200, height: 200 }),
      );
      const design = {
        ...blank,
        pages: blank.pages.map((page: { elements: unknown }, index: number) =>
          index === 0 ? { ...page, elements } : page,
        ),
      };

      const saved = saveProject(design);
      if (!saved.ok) throw new Error(`could not save the design: ${JSON.stringify(saved.error)}`);
      return design.id;
    },
    { name, keys: [...keys] },
  );

/**
 * Moves every stored image's date back by the given days, so that the sweep's
 * grace period is behind them. Only `storedAt` is touched; the rest of each
 * record is the app's own.
 */
export const backdateImages = (page: Page, days: number): Promise<void> =>
  page.evaluate(
    async (request: { open: string; name: string; store: string; days: number }): Promise<void> => {
      const open = new Function(`return ${request.open}`)() as (name: string) => Promise<IDBDatabase>;
      const db = await open(request.name);
      const records = await new Promise<{ key: string }[]>((resolve) => {
        const all = db.transaction(request.store, 'readonly').objectStore(request.store).getAll();
        all.onsuccess = () => resolve(all.result);
      });
      await new Promise<void>((resolve) => {
        const transaction = db.transaction(request.store, 'readwrite');
        const objects = transaction.objectStore(request.store);
        const storedAt = Date.now() - request.days * 24 * 60 * 60 * 1000;
        for (const record of records) objects.put({ ...record, storedAt });
        transaction.oncomplete = () => resolve();
      });
      db.close();
    },
    { open: openStore, name: DB_NAME, store: STORE, days },
  );

/** The image keys the browser is holding right now, sorted. */
export const storedImageKeys = (page: Page): Promise<string[]> =>
  page.evaluate(
    async (request: { open: string; name: string; store: string }): Promise<string[]> => {
      const open = new Function(`return ${request.open}`)() as (name: string) => Promise<IDBDatabase>;
      const db = await open(request.name);
      const keys = await new Promise<IDBValidKey[]>((resolve) => {
        const all = db.transaction(request.store, 'readonly').objectStore(request.store).getAllKeys();
        all.onsuccess = () => resolve(all.result);
      });
      db.close();
      return keys.map(String).sort();
    },
    { open: openStore, name: DB_NAME, store: STORE },
  );

/**
 * Removes the index the dashboard lists designs from, leaving every document
 * in place.
 *
 * This is not a contrived state. `readIndex` answers an empty list when the
 * index will not parse, on purpose, so that a damaged index cannot stop the
 * app from opening — which means "no designs listed" and "no designs" look
 * identical from there. A sweep that trusted it would delete pictures that are
 * still on screen.
 */
export const forgetTheIndex = (page: Page): Promise<void> =>
  page.evaluate(() => {
    globalThis.localStorage.removeItem('designlab:index:v1');
  });

/** Removes one design document, as deleting it from the dashboard would. */
export const removeDesign = (page: Page, id: string): Promise<void> =>
  page.evaluate((designId: string) => {
    globalThis.localStorage.removeItem(`designlab:design:v1:${designId}`);
  }, id);

/** Leaves a document behind that will not parse. */
export const corruptDesign = (page: Page, id: string): Promise<void> =>
  page.evaluate((designId: string) => {
    globalThis.localStorage.setItem(`designlab:design:v1:${designId}`, '{"name": "half a doc"');
  }, id);
