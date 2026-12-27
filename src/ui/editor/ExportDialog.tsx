/**
 * The export sheet.
 *
 * It states exactly what will be produced — format, scale and pixel size —
 * before anything is written, and reports the outcome of every attempt.
 */

import { useState, type ReactElement } from 'react';

import { inlineDesignAssets } from '../../application/designAssets.js';
import {
  exportJson,
  exportMotionFile,
  exportPdf,
  exportPptx,
  exportRaster,
  exportSvg,
  openPrintView,
} from '../../application/export/exportDesign.js';
import { videoMimeType } from '../../application/export/videoExport.js';
import { useAssetStore } from '../authContext.js';
import { Segmented } from '../controls.js';
import { useEditorState, useMeasure, useStore } from '../storeContext.js';

type Format = 'png' | 'jpeg' | 'gif' | 'video' | 'svg' | 'pptx' | 'pdf' | 'json';

const FORMAT_OPTIONS = [
  { value: 'png' as Format, label: 'PNG' },
  { value: 'jpeg' as Format, label: 'JPG' },
  { value: 'gif' as Format, label: 'GIF' },
  { value: 'video' as Format, label: '영상' },
  { value: 'svg' as Format, label: 'SVG' },
  { value: 'pptx' as Format, label: 'PPTX' },
  { value: 'pdf' as Format, label: 'PDF' },
  { value: 'json' as Format, label: '파일' },
];

/** Formats written from the whole document rather than a page at a time. */
const WHOLE_DOCUMENT: readonly Format[] = ['pptx', 'pdf', 'json'];

/** Formats that play the design rather than freeze it. */
const MOTION: readonly Format[] = ['gif', 'video'];

const MOTION_SIDES = [
  { value: '480', label: '480px' },
  { value: '720', label: '720px' },
  { value: '1080', label: '1080px' },
];

export interface ExportDialogProps {
  readonly onClose: () => void;
}

export const ExportDialog = ({ onClose }: ExportDialogProps): ReactElement => {
  const store = useStore();
  const measure = useMeasure();
  const assets = useAssetStore();
  const { design, activePageId } = useEditorState();
  const [format, setFormat] = useState<Format>('png');
  const [scale, setScale] = useState(2);
  const [allPages, setAllPages] = useState(design.pages.length > 1);
  const [busy, setBusy] = useState(false);
  const [fps, setFps] = useState(12);
  const [maxSide, setMaxSide] = useState(720);
  const [progress, setProgress] = useState<number | null>(null);

  const pages = allPages
    ? design.pages.map((page, index) => ({ page, index }))
    : design.pages
        .map((page, index) => ({ page, index }))
        .filter(({ page }) => page.id === activePageId);

  const run = async (): Promise<void> => {
    setBusy(true);
    try {
      // An SVG and a design file both have to be readable once they have left
      // the app, so the images they point at are put back inside them first.
      // Every other format rasterises, and a renderer loads an image by URL.
      let source = design;
      if (format === 'svg' || format === 'json') {
        const inlined = await inlineDesignAssets(design, assets);
        if (!inlined.ok) {
          store.reportError(inlined.error);
          return;
        }
        source = inlined.value;
      }

      if (format === 'gif' || format === 'video') {
        const result = await exportMotionFile(
          design,
          pages.map(({ page }) => page),
          measure,
          { format: format === 'gif' ? 'gif' : 'video', fps, maxSide },
          ({ done, total }) => setProgress(Math.round((done / total) * 100)),
        );
        setProgress(null);
        if (!result.ok) store.reportError(result.error);
        else store.notify('info', format === 'gif' ? 'GIF를 저장했습니다.' : '영상을 저장했습니다.');
        return;
      }

      if (format === 'json') {
        const result = exportJson(source);
        if (!result.ok) store.reportError(result.error);
        else store.notify('info', '디자인 파일을 저장했습니다.');
        return;
      }

      if (format === 'pptx') {
        const result = await exportPptx(design, measure, scale);
        if (!result.ok) store.reportError(result.error);
        else store.notify('info', `슬라이드 ${design.pages.length}장을 PPTX로 내보냈습니다.`);
        return;
      }

      if (format === 'pdf') {
        const result = await exportPdf(design, measure, scale);
        if (result.ok) {
          store.notify('info', `${design.pages.length}쪽 PDF를 저장했습니다.`);
          return;
        }
        // Only a missing engine falls back; a real failure is reported, not
        // papered over with a different route that may fail the same way.
        if (result.error.kind === 'engine-unavailable') {
          const printed = await openPrintView(design, measure);
          if (!printed.ok) store.reportError(printed.error);
          else store.notify('info', '인쇄 창에서 "PDF로 저장"을 선택하세요.');
          return;
        }
        store.reportError(result.error);
        return;
      }

      for (const { page, index } of pages) {
        if (format === 'svg') {
          const result = exportSvg(source, source.pages[index] ?? page, measure, index + 1);
          if (!result.ok) {
            store.reportError(result.error);
            return;
          }
          continue;
        }
        const result = await exportRaster({
          design,
          page,
          measure,
          format,
          scale,
          pageNumber: index + 1,
        });
        if (!result.ok) {
          store.reportError(result.error);
          return;
        }
      }
      store.notify('info', `${pages.length}개 파일을 내보냈습니다.`);
    } catch (cause) {
      store.reportError({
        kind: 'export-failed',
        format: format.toUpperCase(),
        detail: cause instanceof Error ? cause.message : '알 수 없는 오류',
      });
    } finally {
      setBusy(false);
      onClose();
    }
  };

  const motion = MOTION.includes(format);
  const animatedCount = pages.reduce(
    (total, { page }) => total + page.elements.filter((element) => element.animation !== null).length,
    0,
  );
  const videoSupported = videoMimeType() !== null;
  const raster = format === 'png' || format === 'jpeg';
  // PPTX and PDF both rasterise, so the same scale applies.
  const usesScale = raster || format === 'pptx' || format === 'pdf';

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="내보내기">
      <div className="sheet">
        <header className="sheet__head">
          <h2>내보내기</h2>
          <button type="button" className="button button--quiet" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </header>

        <Segmented ariaLabel="형식" value={format} options={FORMAT_OPTIONS} onChange={setFormat} />

        {motion && (
          <>
            <div className="sheet__row">
              <Segmented
                ariaLabel="크기"
                value={String(maxSide)}
                options={MOTION_SIDES}
                onChange={(value) => setMaxSide(Number(value))}
              />
              <Segmented
                ariaLabel="초당 프레임"
                value={String(fps)}
                options={[
                  { value: '8', label: '8fps' },
                  { value: '12', label: '12fps' },
                  { value: '24', label: '24fps' },
                ]}
                onChange={(value) => setFps(Number(value))}
              />
            </div>
            {progress !== null && <p className="sheet__hint">{progress}% 그리는 중…</p>}
          </>
        )}

        {usesScale && (
          <div className="sheet__row">
            <Segmented
              ariaLabel="배율"
              value={String(scale)}
              options={[
                { value: '1', label: '1×' },
                { value: '2', label: '2×' },
                { value: '3', label: '3×' },
              ]}
              onChange={(value) => setScale(Number(value))}
            />
            <p className="sheet__hint">
              {Math.round(design.width * scale)} × {Math.round(design.height * scale)} px
            </p>
          </div>
        )}

        {design.pages.length > 1 && !WHOLE_DOCUMENT.includes(format) && (
          <label className="checkbox">
            <input type="checkbox" checked={allPages} onChange={(event) => setAllPages(event.target.checked)} />
            모든 페이지 ({design.pages.length}개)
          </label>
        )}

        <p className="sheet__note">
          {format === 'gif'
            ? `요소에 지정한 움직임을 그대로 재생해 한 장의 GIF로 만듭니다. 지금 움직이는 요소는 ${String(animatedCount)}개입니다. 페이지가 여럿이면 페이지 전환까지 이어 붙입니다.`
            : format === 'video'
              ? videoSupported
                ? `브라우저가 직접 녹화하므로 영상 길이만큼 시간이 걸립니다. 움직이는 요소 ${String(animatedCount)}개. 확장자는 브라우저가 지원하는 형식(mp4 또는 webm)으로 정해집니다.`
                : '이 브라우저는 영상 녹화를 지원하지 않습니다. GIF를 사용해 주세요.'
              : format === 'json'
            ? '편집 가능한 디자인 파일로 저장합니다. 홈 화면에서 다시 열 수 있습니다.'
            : format === 'pptx'
              ? `페이지마다 슬라이드 한 장, 총 ${design.pages.length}장. 텍스트는 파워포인트에서 그대로 수정할 수 있고, 도형·이미지·그라디언트는 이미지 레이어로 들어갑니다. 글꼴이 설치되어 있지 않으면 대체 글꼴로 보일 수 있습니다.`
              : format === 'pdf'
                ? `${design.pages.length}쪽짜리 PDF 파일을 바로 내려받습니다. 페이지 크기는 문서 그대로입니다.`
                : format === 'svg'
                  ? '벡터로 내보냅니다. 업로드한 이미지는 파일 안에 포함됩니다.'
                  : 'JPG는 투명 배경을 흰색으로 채웁니다.'}
        </p>

        <div className="sheet__actions">
          <button type="button" className="button" onClick={onClose}>
            취소
          </button>
          <button
            type="button"
            className="button button--primary"
            disabled={busy || (format === 'video' && !videoSupported)}
            onClick={() => void run()}
          >
            {busy ? '내보내는 중…' : '내보내기'}
          </button>
        </div>
      </div>
    </div>
  );
};
