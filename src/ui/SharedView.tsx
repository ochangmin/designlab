/**
 * A design somebody published, opened by a visitor.
 *
 * Read only in the plainest sense: there is no store, no autosave and no
 * editing surface at all, so there is no path by which a visitor's browser
 * could write to somebody else's design. The pages are the real document
 * scaled down, the same way a thumbnail is.
 *
 * A link that does not open is not told apart from one that was withdrawn.
 * The server answers both the same way on purpose, so the screen says what is
 * actually known rather than guessing which of the two happened.
 */

import { useEffect, useState, type ReactElement } from 'react';

import { openSharedDesign } from '../application/shareLinks.js';
import type { Design, DesignId } from '../domain/document.js';
import { describeError, type StudioError } from '../domain/errors.js';
import type { MeasureText } from '../domain/textLayout.js';
import { PagePreview } from './PagePreview.js';
import { Wordmark } from './Wordmark.js';

export interface SharedViewProps {
  readonly designId: DesignId;
  readonly measure: MeasureText;
  /** Leaves the shared design and opens the app itself. */
  readonly onLeave: () => void;
}

type State =
  | { readonly kind: 'loading' }
  | { readonly kind: 'open'; readonly design: Design }
  | { readonly kind: 'unavailable' }
  | { readonly kind: 'failed'; readonly error: StudioError };

/** Wide enough to read on a laptop, not so wide that a page needs scrolling. */
const PAGE_WIDTH = 760;

export const SharedView = ({ designId, measure, onLeave }: SharedViewProps): ReactElement => {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let live = true;
    void openSharedDesign(designId).then((result) => {
      if (!live) return;
      if (result.ok) {
        setState({ kind: 'open', design: result.value });
        return;
      }
      setState(
        result.error.kind === 'document-not-found'
          ? { kind: 'unavailable' }
          : { kind: 'failed', error: result.error },
      );
    });
    return () => {
      live = false;
    };
  }, [designId]);

  return (
    <div className="shared">
      <header className="shared__bar">
        <Wordmark size={22} withName />
        <div className="shared__bar-right">
          <span className="shared__badge">보기 전용</span>
          <button type="button" className="button" onClick={onLeave}>
            내 디자인 만들기
          </button>
        </div>
      </header>

      <main className="shared__body">
        {state.kind === 'loading' && <p className="shared__message">불러오는 중…</p>}

        {state.kind === 'unavailable' && (
          <div className="shared__message">
            <h1>이 링크로 열 수 있는 디자인이 없습니다</h1>
            <p>공유가 중단되었거나, 주소가 잘못되었을 수 있습니다. 링크를 준 사람에게 확인해 보세요.</p>
          </div>
        )}

        {state.kind === 'failed' && (
          <div className="shared__message">
            <h1>지금은 열 수 없습니다</h1>
            <p>{describeError(state.error)}</p>
          </div>
        )}

        {state.kind === 'open' && (
          <>
            <h1 className="shared__title">{state.design.name}</h1>
            <p className="shared__meta">
              {state.design.width} × {state.design.height}
              {state.design.pages.length > 1 ? ` · ${state.design.pages.length}페이지` : ''}
            </p>
            <div className="shared__pages">
              {state.design.pages.map((page) => (
                <PagePreview
                  key={page.id}
                  design={state.design}
                  page={page}
                  measure={measure}
                  width={Math.min(PAGE_WIDTH, state.design.width)}
                />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
