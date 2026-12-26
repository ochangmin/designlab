/**
 * React bindings for the account store.
 *
 * The store is framework-free; this is the only adapter between it and React,
 * matching `storeContext.ts` for the editor. `useProjectStore` is here too
 * because where a design is saved follows from who is signed in, and that
 * answer should be derived in one place rather than at each call site.
 */

import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';

import { chooseAssetStore, type AssetStore } from '../application/assetStore.js';
import type { AccountState, AccountStore } from '../application/auth/accountStore.js';
import { chooseProjectStore, type ProjectStore } from '../application/projectStore.js';
import { canEditRemotely } from '../domain/account.js';

export const AccountContext = createContext<AccountStore | null>(null);

export const useAccount = (): AccountStore => {
  const store = useContext(AccountContext);
  if (!store) throw new Error('AccountContext 없이 사용되었습니다.');
  return store;
};

export const useAccountState = (): AccountState => {
  const store = useAccount();
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
};

/**
 * Whether this person's work goes to the server. Derived once: the documents
 * and the image bytes behind them must never end up in different places.
 */
export const useRemoteStorage = (): boolean => {
  const { status, profile } = useAccountState();
  return status === 'signed-in' && canEditRemotely(profile);
};

/** The store that should hold this person's designs right now. */
export const useProjectStore = (): ProjectStore => {
  const remote = useRemoteStorage();
  return useMemo(() => chooseProjectStore(remote), [remote]);
};

/**
 * The store holding the image bytes those designs refer to. Needed only where
 * a file has to leave the app carrying its own images.
 */
export const useAssetStore = (): AssetStore => {
  const remote = useRemoteStorage();
  return useMemo(() => chooseAssetStore(remote), [remote]);
};
