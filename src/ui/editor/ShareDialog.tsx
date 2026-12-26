/**
 * The share sheet.
 *
 * Publishing is a decision with a consequence outside the app, so the sheet
 * states what becomes true before the button is pressed and what is still
 * true after: the link is live, it needs no account to open, and withdrawing
 * it takes effect immediately.
 */

import { useEffect, useState, type ReactElement } from 'react';

import { shareUrl, shares, type Visibility } from '../../application/shareLinks.js';
import { describeError } from '../../domain/errors.js';
import { useAccountState, useRemoteStorage } from '../authContext.js';
import { useEditorState } from '../storeContext.js';

export interface ShareDialogProps {
  readonly onClose: () => void;
}

type State =
  | { readonly kind: 'reading' }
  | { readonly kind: 'ready'; readonly visibility: Visibility }
  | { readonly kind: 'working' }
  | { readonly kind: 'failed'; readonly message: string };

export const ShareDialog = ({ onClose }: ShareDialogProps): ReactElement => {
  const { design } = useEditorState();
  const account = useAccountState();
  const onServer = useRemoteStorage();
  const [state, setState] = useState<State>({ kind: 'reading' });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!onServer) return;
    let live = true;
    void shares.visibilityOf(design.id).then((result) => {
      if (!live) return;
      // A design that has not reached the server yet is simply not shared;
      // that is a state, not a failure to report.
      setState(
        result.ok
          ? { kind: 'ready', visibility: result.value }
          : result.error.kind === 'document-not-found'
            ? { kind: 'ready', visibility: 'private' }
            : { kind: 'failed', message: describeError(result.error) },
      );
    });
    return () => {
      live = false;
    };
  }, [design.id, onServer]);

  const change = async (visibility: Visibility): Promise<void> => {
    setState({ kind: 'working' });
    const result = await shares.setVisibility(design.id, visibility);
    setState(
      result.ok
        ? { kind: 'ready', visibility }
        : { kind: 'failed', message: describeError(result.error) },
    );
  };

  const copy = async (): Promise<void> => {
    try {
      await globalThis.navigator.clipboard.writeText(shareUrl(design.id));
      setCopied(true);
    } catch {
      // Clipboard access can be refused; the address is on screen to select.
      setCopied(false);
    }
  };

  const body = (): ReactElement => {
    if (!onServer) {
      return (
        <p className="sheet__note">
          {account.profile === null
            ? '공유 링크는 계정에 저장된 디자인에만 만들 수 있습니다. 로그인하면 이 디자인이 계정으로 올라가고, 그때부터 링크를 만들 수 있습니다.'
            : '이 빌드에는 계정 서버가 연결되어 있지 않아 공유 링크를 만들 수 없습니다.'}
        </p>
      );
    }

    if (state.kind === 'reading' || state.kind === 'working') {
      return <p className="sheet__note">{state.kind === 'reading' ? '공유 상태를 읽는 중…' : '적용하는 중…'}</p>;
    }

    if (state.kind === 'failed') {
      return (
        <>
          <p className="banner banner--error">{state.message}</p>
          <button type="button" className="button" onClick={() => setState({ kind: 'reading' })}>
            다시 시도
          </button>
        </>
      );
    }

    if (state.visibility === 'private') {
      return (
        <>
          <p className="sheet__note">
            링크를 만들면 주소를 가진 사람은 누구나 로그인 없이 이 디자인을 볼 수 있습니다. 보기 전용이라 수정하거나
            내보낼 수는 없습니다. 링크는 지금 모습이 아니라 <strong>현재 상태</strong>를 보여주므로, 이후 수정한 내용도
            그대로 보입니다.
          </p>
          <button type="button" className="button button--primary" onClick={() => void change('link')}>
            공유 링크 만들기
          </button>
        </>
      );
    }

    return (
      <>
        <label className="field">
          <span className="field__label">공유 주소</span>
          <input className="input" readOnly value={shareUrl(design.id)} onFocus={(e) => e.target.select()} />
        </label>
        <div className="sheet__row">
          <button type="button" className="button button--primary" onClick={() => void copy()}>
            {copied ? '복사했습니다' : '주소 복사'}
          </button>
          <button type="button" className="button" onClick={() => void change('private')}>
            공유 중단
          </button>
        </div>
        <p className="sheet__note">
          공유를 중단하면 이 주소는 즉시 열리지 않습니다. 이미 받은 사람에게도 마찬가지입니다. 디자인 안의 이미지도
          함께 닫힙니다.
        </p>
      </>
    );
  };

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="공유">
      <div className="sheet">
        <header className="sheet__head">
          <h2>공유</h2>
          <button type="button" className="button button--quiet" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </header>
        {body()}
      </div>
    </div>
  );
};
