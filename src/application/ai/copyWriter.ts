/**
 * Writing copy: the port, and which writer answers it.
 *
 * Two writers implement it. One runs in the browser with no service behind it
 * and composes from frames; the other posts the brief to an endpoint the build
 * was given. The editor asks the port and never learns which answered, so a
 * build with no endpoint is a working feature rather than a disabled button.
 *
 * The interface is deliberately honest about this: `writerKind` tells the
 * screen which one it has, so it can say so rather than letting a composed
 * suggestion pass as something a model wrote.
 */

import { err, ok, type Result } from '../../domain/result.js';
import type { StudioError } from '../../domain/errors.js';
import type { TemplateCategory } from '../../domain/templateBuilders.js';
import { composeCopy } from './localCopy.js';

export type CopyTone = 'plain' | 'warm' | 'bold' | 'premium';

/** Short enough to sit in a segmented control without wrapping. */
export const TONE_LABELS: Readonly<Record<CopyTone, string>> = {
  plain: '단정',
  warm: '친근',
  bold: '강렬',
  premium: '고급',
};

export interface CopyBrief {
  /** What the design is about, in the person's own words. */
  readonly subject: string;
  readonly tone: CopyTone;
  readonly purpose: TemplateCategory;
  /** Changes which frames are drawn, so "다시" gives a different set. */
  readonly seed: number;
}

export interface CopySuggestion {
  readonly eyebrow: string;
  readonly headline: string;
  readonly sub: string;
}

export type WriterKind = 'local' | 'remote';

export interface CopyWriter {
  readonly kind: WriterKind;
  readonly suggest: (brief: CopyBrief) => Promise<Result<readonly CopySuggestion[], StudioError>>;
}

const endpoint = import.meta.env.VITE_AI_COPY_ENDPOINT?.trim() ?? '';

/** Whether this build can reach a model, as opposed to composing locally. */
export const isRemoteCopyConfigured = endpoint !== '';

const asSuggestions = (value: unknown): readonly CopySuggestion[] | null => {
  if (typeof value !== 'object' || value === null) return null;
  const raw = (value as { readonly suggestions?: unknown }).suggestions;
  if (!Array.isArray(raw)) return null;
  const parsed = raw.flatMap((entry): readonly CopySuggestion[] => {
    if (typeof entry !== 'object' || entry === null) return [];
    const record = entry as Record<string, unknown>;
    const headline = typeof record['headline'] === 'string' ? record['headline'] : '';
    if (headline === '') return [];
    return [
      {
        eyebrow: typeof record['eyebrow'] === 'string' ? record['eyebrow'] : '',
        headline,
        sub: typeof record['sub'] === 'string' ? record['sub'] : '',
      },
    ];
  });
  return parsed.length === 0 ? null : parsed;
};

const remoteWriter: CopyWriter = {
  kind: 'remote',
  suggest: async (brief) => {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(brief),
      });
      if (!response.ok) {
        return err({
          kind: 'export-failed',
          format: '문구',
          detail: `생성 서버가 ${String(response.status)}로 답했습니다.`,
        });
      }
      const parsed = asSuggestions(await response.json());
      if (parsed === null) {
        return err({ kind: 'export-failed', format: '문구', detail: '생성 서버의 응답을 읽지 못했습니다.' });
      }
      return ok(parsed);
    } catch (cause) {
      return err({
        kind: 'export-failed',
        format: '문구',
        detail: cause instanceof Error ? cause.message : '생성 서버에 닿지 못했습니다.',
      });
    }
  },
};

const localWriter: CopyWriter = {
  kind: 'local',
  suggest: (brief) => Promise.resolve(ok(composeCopy(brief))),
};

export const copyWriter = (): CopyWriter => (isRemoteCopyConfigured ? remoteWriter : localWriter);
