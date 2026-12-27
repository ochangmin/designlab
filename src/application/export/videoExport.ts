/**
 * Playing a design out as frames, and writing those frames as a GIF or a video.
 *
 * Frames come from `preparePage`, the same painter the PNG exporter uses, so
 * motion export cannot drift from what the editor shows. Page transitions are
 * composited here — the only place that ever needs two pages on screen at once
 * — by holding the outgoing page's last frame and drawing the incoming page
 * over it.
 *
 * A GIF is built in memory, so its size is capped deliberately: frames are
 * dropped to a ceiling and the stage is scaled down rather than letting a
 * 1080p ten-page deck try to hold nine hundred uncompressed frames.
 */

import type { Design, Page } from '../../domain/document.js';
import type { MeasureText } from '../../domain/textLayout.js';
import { err, ok, type Result } from '../../domain/result.js';
import type { StudioError } from '../../domain/errors.js';
import { preparePage } from './rasterRenderer.js';
import { writeGif, type GifFrame } from './gifWriter.js';

export type MotionFormat = 'gif' | 'video';

export interface MotionOptions {
  readonly format: MotionFormat;
  readonly fps: number;
  /** The longest side of the output, in pixels. */
  readonly maxSide: number;
  /** Milliseconds a transition between two pages runs. */
  readonly transitionMs?: number;
  readonly loops?: number;
}

export interface MotionProgress {
  readonly done: number;
  readonly total: number;
}

/** Above this a GIF stops being something anyone would post. */
const GIF_FRAME_CAP = 180;
const DEFAULT_TRANSITION_MS = 420;

export const videoMimeType = (): string | null => {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates = [
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
};

/** The extension the browser's own encoder actually produced. */
export const extensionForMime = (mime: string): string => (mime.startsWith('video/mp4') ? 'mp4' : 'webm');

const context2d = (canvas: HTMLCanvasElement): CanvasRenderingContext2D | null =>
  canvas.getContext('2d', { willReadFrequently: true });

const sized = (width: number, height: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

interface Plan {
  readonly scale: number;
  readonly width: number;
  readonly height: number;
  readonly frameMs: number;
  /** One entry per output frame: which page, and where on its timeline. */
  readonly steps: readonly Step[];
}

type Step =
  | { readonly kind: 'page'; readonly index: number; readonly at: number }
  | { readonly kind: 'transition'; readonly from: number; readonly to: number; readonly t: number };

const planFrames = (
  design: Design,
  durations: readonly number[],
  options: MotionOptions,
  cap: number,
): Plan => {
  const longest = Math.max(design.width, design.height);
  const scale = Math.min(1, options.maxSide / longest);
  const frameMs = 1000 / options.fps;
  const transitionMs = options.transitionMs ?? DEFAULT_TRANSITION_MS;

  const steps: Step[] = [];
  durations.forEach((duration, index) => {
    for (let at = 0; at < duration; at += frameMs) {
      steps.push({ kind: 'page', index, at });
    }
    const next = index + 1;
    const page = design.pages[index];
    if (next < durations.length && page !== undefined && page.transition !== 'none') {
      for (let at = 0; at < transitionMs; at += frameMs) {
        steps.push({ kind: 'transition', from: index, to: next, t: at / transitionMs });
      }
    }
  });

  // Thinning keeps the whole animation and loses only smoothness, which is far
  // better than a GIF that stops halfway through the last page.
  const stride = Math.max(1, Math.ceil(steps.length / cap));
  const kept = stride === 1 ? steps : steps.filter((_, index) => index % stride === 0);

  return {
    scale,
    width: Math.max(1, Math.round(design.width * scale)),
    height: Math.max(1, Math.round(design.height * scale)),
    frameMs: frameMs * stride,
    steps: kept,
  };
};

const drawTransition = (
  out: CanvasRenderingContext2D,
  from: HTMLCanvasElement,
  to: HTMLCanvasElement,
  kind: Page['transition'],
  t: number,
  width: number,
  height: number,
): void => {
  out.clearRect(0, 0, width, height);
  if (kind === 'slide') {
    out.drawImage(from, -width * t, 0);
    out.drawImage(to, width * (1 - t), 0);
    return;
  }
  out.drawImage(from, 0, 0);
  out.save();
  out.globalAlpha = t;
  out.drawImage(to, 0, 0);
  out.restore();
};

/**
 * Renders every frame, handing each one to `onFrame` as it is drawn.
 *
 * The frames are not collected here: a GIF wants them all in memory while a
 * recorder wants them one at a time, in real time, and neither should pay for
 * the other's appetite.
 */
const walkFrames = async (
  design: Design,
  pages: readonly Page[],
  measure: MeasureText,
  options: MotionOptions,
  cap: number,
  onFrame: (canvas: HTMLCanvasElement, plan: Plan, index: number) => Promise<void> | void,
): Promise<Result<Plan, StudioError>> => {
  const painters = await Promise.all(
    pages.map((page) => preparePage(design, page, measure, { paintBackground: true })),
  );
  const plan = planFrames(design, painters.map((painter) => painter.durationMs), options, cap);

  const out = sized(plan.width, plan.height);
  const outContext = context2d(out);
  const stageA = sized(plan.width, plan.height);
  const stageB = sized(plan.width, plan.height);
  const contextA = context2d(stageA);
  const contextB = context2d(stageB);
  if (!outContext || !contextA || !contextB) {
    return err({ kind: 'export-failed', format: 'raster', detail: '2D 컨텍스트를 만들 수 없습니다.' });
  }

  const paintInto = (context: CanvasRenderingContext2D, pageIndex: number, at: number): void => {
    const painter = painters[pageIndex];
    if (!painter) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, plan.width, plan.height);
    context.scale(plan.scale, plan.scale);
    painter.paint(context, at);
    context.setTransform(1, 0, 0, 1, 0, 0);
  };

  for (const [index, step] of plan.steps.entries()) {
    if (step.kind === 'page') {
      paintInto(outContext, step.index, step.at);
    } else {
      const outgoing = painters[step.from];
      paintInto(contextA, step.from, outgoing?.durationMs ?? 0);
      paintInto(contextB, step.to, 0);
      const page = design.pages[step.from];
      drawTransition(
        outContext,
        stageA,
        stageB,
        page?.transition ?? 'fade',
        step.t,
        plan.width,
        plan.height,
      );
    }
    await onFrame(out, plan, index);
  }

  return ok(plan);
};

const recordVideo = async (
  design: Design,
  pages: readonly Page[],
  measure: MeasureText,
  options: MotionOptions,
  onProgress?: (progress: MotionProgress) => void,
): Promise<Result<{ readonly blob: Blob; readonly mime: string }, StudioError>> => {
  const mime = videoMimeType();
  if (mime === null) {
    return err({
      kind: 'export-failed',
      format: '영상',
      detail: '이 브라우저는 영상 녹화를 지원하지 않습니다. GIF로 내보내 주세요.',
    });
  }

  let recorder: MediaRecorder | null = null;
  let track: CanvasCaptureMediaStreamTrack | null = null;
  const chunks: Blob[] = [];

  const outcome = await walkFrames(
    design,
    pages,
    measure,
    options,
    Number.POSITIVE_INFINITY,
    async (canvas, plan, index) => {
      if (recorder === null) {
        const stream = canvas.captureStream(0);
        track = stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack;
        recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunks.push(event.data);
        };
        recorder.start();
      }
      track?.requestFrame();
      onProgress?.({ done: index + 1, total: plan.steps.length });
      // The recorder stamps each frame when it is requested, so the walk has
      // to run at the speed the video plays back at.
      await wait(plan.frameMs);
    },
  );

  if (!outcome.ok) return outcome;

  const live = recorder as MediaRecorder | null;
  if (live === null) {
    return err({ kind: 'export-failed', format: '영상', detail: '녹화할 프레임이 없습니다.' });
  }

  const blob = await new Promise<Blob>((resolve) => {
    live.onstop = () => resolve(new Blob(chunks, { type: mime }));
    live.stop();
  });

  return ok({ blob, mime });
};

const buildGif = async (
  design: Design,
  pages: readonly Page[],
  measure: MeasureText,
  options: MotionOptions,
  onProgress?: (progress: MotionProgress) => void,
): Promise<Result<Blob, StudioError>> => {
  const frames: GifFrame[] = [];
  let delayCentis = 10;

  const outcome = await walkFrames(
    design,
    pages,
    measure,
    options,
    GIF_FRAME_CAP,
    (canvas, plan, index) => {
      const context = context2d(canvas);
      if (!context) return;
      delayCentis = Math.max(2, Math.round(plan.frameMs / 10));
      frames.push({ rgba: context.getImageData(0, 0, plan.width, plan.height).data, delayCentis });
      onProgress?.({ done: index + 1, total: plan.steps.length });
    },
  );

  if (!outcome.ok) return outcome;
  if (frames.length === 0) {
    return err({ kind: 'export-failed', format: 'GIF', detail: '내보낼 프레임이 없습니다.' });
  }

  return ok(
    writeGif(frames, {
      width: outcome.value.width,
      height: outcome.value.height,
      ...(options.loops === undefined ? {} : { loops: options.loops }),
    }),
  );
};

export interface MotionResult {
  readonly blob: Blob;
  readonly extension: string;
}

export const exportMotion = async (
  design: Design,
  pages: readonly Page[],
  measure: MeasureText,
  options: MotionOptions,
  onProgress?: (progress: MotionProgress) => void,
): Promise<Result<MotionResult, StudioError>> => {
  if (pages.length === 0) {
    return err({ kind: 'export-failed', format: '움직임', detail: '내보낼 페이지가 없습니다.' });
  }

  if (options.format === 'gif') {
    const outcome = await buildGif(design, pages, measure, options, onProgress);
    return outcome.ok ? ok({ blob: outcome.value, extension: 'gif' }) : outcome;
  }

  const outcome = await recordVideo(design, pages, measure, options, onProgress);
  return outcome.ok
    ? ok({ blob: outcome.value.blob, extension: extensionForMime(outcome.value.mime) })
    : outcome;
};
