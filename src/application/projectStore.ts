/**
 * Where a person's designs live.
 *
 * One asynchronous port with two implementations: the browser's own storage,
 * and the signed-in member's rows on the server. The three places that open,
 * save and delete designs talk only to this port, so adding the remote store
 * did not scatter a second code path through the UI.
 *
 * Image bytes are not part of the document any more; `withAssets` below is the
 * seam where they leave on the way to storage and come back on the way out.
 * That is why every screen still passes a whole `Design` and reads
 * `element.src`, unaware that a photograph is now an object in a bucket.
 *
 * `projectRepository.ts` still owns the local storage key format; this module
 * only adapts it to the port's shape.
 */

import type { Design, DesignId } from '../domain/document.js';
import type { StudioError } from '../domain/errors.js';
import type { Result } from '../domain/result.js';
import { localAssets, remoteAssets, type AssetStore } from './assetStore.js';
import { dehydrateDesign, hydrateDesign } from './designAssets.js';
import {
  deleteProject,
  listProjects,
  loadProject,
  saveProject,
  type ProjectSummary,
} from './projectRepository.js';
import { supabaseProjects } from './supabase/designAdapter.js';

export type { ProjectSummary };

export interface ProjectStore {
  /** Which store answered, so the UI can say where the work is kept. */
  readonly kind: 'local' | 'remote';
  list(): Promise<Result<readonly ProjectSummary[], StudioError>>;
  load(id: DesignId): Promise<Result<Design, StudioError>>;
  save(design: Design): Promise<Result<void, StudioError>>;
  remove(id: DesignId): Promise<Result<void, StudioError>>;
}

/** The browser's own storage, which needs no account and works offline. */
export const localProjects: ProjectStore = {
  kind: 'local',
  list: (): Promise<Result<readonly ProjectSummary[], StudioError>> => Promise.resolve(listProjects()),
  load: (id): Promise<Result<Design, StudioError>> => Promise.resolve(loadProject(id)),
  save: (design): Promise<Result<void, StudioError>> => Promise.resolve(saveProject(design)),
  remove: (id): Promise<Result<void, StudioError>> => Promise.resolve(deleteProject(id)),
};

/**
 * The same store, with image bytes kept beside the documents rather than
 * inside them. Both stores are wrapped, and each with the asset store that
 * matches it: a document saved to the server must refer to assets the server
 * holds, or opening it in another browser would find nothing.
 */
export const withAssets = (projects: ProjectStore, assets: AssetStore): ProjectStore => ({
  kind: projects.kind,

  list: (): Promise<Result<readonly ProjectSummary[], StudioError>> => projects.list(),

  load: async (id: DesignId): Promise<Result<Design, StudioError>> => {
    const loaded = await projects.load(id);
    return loaded.ok ? hydrateDesign(loaded.value, assets) : loaded;
  },

  save: async (design: Design): Promise<Result<void, StudioError>> => {
    const stored = await dehydrateDesign(design, assets);
    return stored.ok ? projects.save(stored.value) : stored;
  },

  remove: (id: DesignId): Promise<Result<void, StudioError>> => projects.remove(id),
});

/**
 * The two stores as the app actually uses them. Exported because moving work
 * from one to the other (`migrateProjects.ts`) is the one job that has to hold
 * both at once; everything else takes the one `chooseProjectStore` hands it.
 */
export const localStore = withAssets(localProjects, localAssets);
export const remoteStore = withAssets(supabaseProjects, remoteAssets);

/**
 * One owner of the choice. A signed-in member whose account is in good
 * standing works against the server; everybody else — signed out, suspended,
 * or running a build with no account server — works locally.
 */
export const chooseProjectStore = (usesRemoteStorage: boolean): ProjectStore =>
  usesRemoteStorage ? remoteStore : localStore;
