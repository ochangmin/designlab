/**
 * Making a picture from a description.
 *
 * Unlike copy, there is no honest way to do this in the browser with nothing
 * behind it, so this port has one implementation and reports plainly when the
 * build carries no endpoint. The editor asks `isImageMakerConfigured` first
 * and offers the feature accordingly, rather than presenting a button that
 * always fails.
 *
 * The endpoint is expected to answer `{ "image": "<data: or https: URL>" }`.
 * Keeping the contract that narrow means any service can sit behind it — a
 * Supabase edge function holding the key, a studio's own proxy — without this
 * module learning whose model it is.
 */

import { err, ok, type Result } from '../../domain/result.js';
import type { StudioError } from '../../domain/errors.js';

export type ImageShape = 'square' | 'landscape' | 'portrait';

export const SHAPE_LABELS: Readonly<Record<ImageShape, string>> = {
  square: '정사각형',
  landscape: '가로',
  portrait: '세로',
};

export interface ImageBrief {
  readonly prompt: string;
  readonly shape: ImageShape;
}

const endpoint = import.meta.env.VITE_AI_IMAGE_ENDPOINT?.trim() ?? '';

export const isImageMakerConfigured = endpoint !== '';

const fail = (detail: string): Result<never, StudioError> =>
  err({ kind: 'export-failed', format: '이미지 생성', detail });

/** The generated picture's URL, ready to hand to the asset store. */
export const makeImage = async (brief: ImageBrief): Promise<Result<string, StudioError>> => {
  if (!isImageMakerConfigured) {
    return fail('이 빌드에는 이미지 생성 서버가 연결되어 있지 않습니다.');
  }
  if (brief.prompt.trim() === '') {
    return fail('무엇을 그릴지 한 줄 적어 주세요.');
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: brief.prompt.trim(), shape: brief.shape }),
    });
    if (!response.ok) return fail(`생성 서버가 ${String(response.status)}로 답했습니다.`);

    const payload: unknown = await response.json();
    const image =
      typeof payload === 'object' && payload !== null
        ? (payload as { readonly image?: unknown }).image
        : null;
    if (typeof image !== 'string' || image === '') {
      return fail('생성 서버의 응답에 이미지가 없습니다.');
    }
    return ok(image);
  } catch (cause) {
    return fail(cause instanceof Error ? cause.message : '생성 서버에 닿지 못했습니다.');
  }
};
