/**
 * Playing the current page back.
 *
 * The preview draws through `preparePage`, the same painter the GIF and the
 * PNG go through, so what plays here is what exports. It deliberately does not
 * animate the editor's own DOM elements: a second renderer for motion would be
 * a second thing to keep in step, and the first time they disagreed the person
 * would trust the one that was wrong.
 *
 * It is opened from the inspector but mounted on `document.body`. The panels
 * animate in with a transform, and a transformed ancestor becomes the
 * containing block for `position: fixed` — so a sheet rendered in place would
 * be trapped inside the column it was opened from rather than covering the
 * window.
 */

import { useEffect, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';

import { preparePage, type PagePainter } from '../../application/export/rasterRenderer.js';
import { useEditorState, useMeasure } from '../storeContext.js';

/** Enough to read the motion without asking the browser for a 4K surface. */
const MAX_SIDE = 720;

export const MotionPreview = ({ onClose }: { readonly onClose: () => void }): ReactElement => {
  const measure = useMeasure();
  const { design, activePageId } = useEditorState();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [looping, setLooping] = useState(true);
  const [ready, setReady] = useState(false);

  const page = design.pages.find((candidate) => candidate.id === activePageId) ?? design.pages[0];
  const scale = Math.min(1, MAX_SIDE / Math.max(design.width, design.height));
  const width = Math.max(1, Math.round(design.width * scale));
  const height = Math.max(1, Math.round(design.height * scale));

  useEffect(() => {
    if (!page) return undefined;
    let frame = 0;
    let painter: PagePainter | null = null;
    let cancelled = false;
    let startedAt = 0;

    const tick = (now: number): void => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d') ?? null;
      if (!painter || !context) return;
      if (startedAt === 0) startedAt = now;

      const elapsed = now - startedAt;
      const at = looping ? elapsed % painter.durationMs : Math.min(elapsed, painter.durationMs);

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, width, height);
      context.scale(scale, scale);
      painter.paint(context, at);
      context.setTransform(1, 0, 0, 1, 0, 0);

      if (looping || elapsed < painter.durationMs) frame = requestAnimationFrame(tick);
    };

    void preparePage(design, page, measure, { paintBackground: true }).then((prepared) => {
      if (cancelled) return;
      painter = prepared;
      setReady(true);
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
    // `looping` restarts the run from the top, which is what the button means.
  }, [design, page, measure, scale, width, height, looping]);

  const animated = (page?.elements ?? []).filter((element) => element.animation !== null).length;

  return createPortal(
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="움직임 미리보기">
      <div className="sheet sheet--preview">
        <header className="sheet__head">
          <h2>움직임 미리보기</h2>
          <button type="button" className="button button--quiet" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </header>

        <div className="preview-stage">
          <canvas ref={canvasRef} width={width} height={height} />
          {!ready && <p className="sheet__hint">준비 중…</p>}
        </div>

        <p className="sheet__note">
          {animated === 0
            ? '이 페이지에는 아직 움직임이 없습니다. 요소를 고르고 오른쪽 "움직임"에서 지정하세요.'
            : `움직이는 요소 ${String(animated)}개. 내보내기에서 GIF나 영상으로 저장하면 이대로 재생됩니다.`}
        </p>

        <div className="sheet__actions">
          <button
            type="button"
            className={`button button--toggle${looping ? ' is-active' : ''}`}
            onClick={() => setLooping((value) => !value)}
          >
            {looping ? '반복 켜짐' : '한 번만'}
          </button>
          <button type="button" className="button button--primary" onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
