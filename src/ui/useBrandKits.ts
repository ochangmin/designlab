/**
 * React binding for the brand kit book.
 *
 * The book is a module singleton rather than a context value: there is exactly
 * one set of kits per browser, it is not a property of any subtree, and making
 * it a context would mean every screen that reads a kit also has to be mounted
 * inside a provider that has nothing else to say.
 */

import { useSyncExternalStore } from 'react';

import { brandKits, type BrandKitState } from '../application/brandKits.js';

export const useBrandKits = (): BrandKitState =>
  useSyncExternalStore(brandKits.subscribe, brandKits.getState, brandKits.getState);

export { brandKits };
