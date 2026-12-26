/**
 * Publishing a design, and opening one that somebody published.
 *
 * Two operations that look alike and are not: the owner's side runs with a
 * session and is governed by `designs_owner_all`, while the visitor's side may
 * have no session at all and is governed by `designs_select_shared`. Both
 * policies are in `supabase/migrations/0003_share_links.sql`.
 */

import { parseDesign } from '../../domain/parse.js';
import { err, ok, type Result } from '../../domain/result.js';
import type { DesignId } from '../../domain/document.js';
import type { StudioError } from '../../domain/errors.js';
import type { SharePorts, SharedDesign, Visibility } from '../shareLinks.js';
import { supabase } from './client.js';

const unavailable = (detail: string): StudioError => ({ kind: 'remote-unavailable', detail });

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const supabaseShares: SharePorts = {
  visibilityOf: async (id: DesignId): Promise<Result<Visibility, StudioError>> => {
    const client = supabase();
    if (!client) return err({ kind: 'auth-not-configured' });
    const { data, error } = await client.from('designs').select('visibility').eq('id', id).maybeSingle();
    if (error) return err(unavailable(error.message));
    if (data === null) return err({ kind: 'document-not-found', designId: id });
    const value = isRecord(data) ? data['visibility'] : null;
    // An older row from before migration 0003 reads as private, which is what
    // the column's default says it is.
    return ok(value === 'link' ? 'link' : 'private');
  },

  setVisibility: async (id: DesignId, visibility: Visibility): Promise<Result<void, StudioError>> => {
    const client = supabase();
    if (!client) return err({ kind: 'auth-not-configured' });
    const { error } = await client.from('designs').update({ visibility }).eq('id', id);
    if (error) {
      return err(
        error.code === '42501'
          ? { kind: 'permission-denied', action: '이 디자인 공유 설정' }
          : unavailable(error.message),
      );
    }
    return ok(undefined);
  },

  loadShared: async (id: DesignId): Promise<Result<SharedDesign, StudioError>> => {
    const client = supabase();
    if (!client) return err({ kind: 'auth-not-configured' });

    // No `visibility` filter here: the policy is the filter. A row this
    // caller may not read comes back as nothing, which is the same answer as
    // an id that never existed — deliberately, so a link that was withdrawn
    // does not confirm that it once worked.
    const { data, error } = await client.from('designs').select('document, owner').eq('id', id).maybeSingle();
    if (error) return err(unavailable(error.message));
    if (data === null || !isRecord(data)) return err({ kind: 'document-not-found', designId: id });

    const owner = data['owner'];
    if (typeof owner !== 'string' || owner === '') return err(unavailable('공유된 디자인에 소유자가 없습니다.'));

    const design = parseDesign(data['document']);
    if (!design.ok) return design;
    return ok({ design: design.value, owner });
  },
};
