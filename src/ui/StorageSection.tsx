/**
 * Reclaiming space taken by images no design uses any more.
 *
 * Nothing is counted until it is asked for, and nothing is deleted until the
 * number has been seen: the count is a step of its own, with the total in
 * front of the person, because this is the one action here that destroys
 * something. The sweep's own rule — an uncertain answer deletes nothing — is
 * in `application/assetSweep.ts`; this screen only has to not get in its way.
 */

import { useState, type ReactElement } from 'react';

import {
  chooseSweepPorts,
  describeSweep,
  findOrphans,
  removeOrphans,
  type SweepReport,
} from '../application/assetSweep.js';
import { describeError } from '../domain/errors.js';
import { useRemoteStorage } from './authContext.js';

type State =
  | { readonly kind: 'idle' }
  | { readonly kind: 'counting' }
  | { readonly kind: 'counted'; readonly report: SweepReport }
  | { readonly kind: 'removing' }
  | { readonly kind: 'done'; readonly message: string }
  | { readonly kind: 'failed'; readonly message: string };

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const StorageSection = (): ReactElement => {
  const onServer = useRemoteStorage();
  const [state, setState] = useState<State>({ kind: 'idle' });

  const count = async (): Promise<void> => {
    setState({ kind: 'counting' });
    const report = await findOrphans(chooseSweepPorts(onServer));
    setState(report.ok ? { kind: 'counted', report: report.value } : { kind: 'failed', message: describeError(report.error) });
  };

  const take = async (report: SweepReport): Promise<void> => {
    setState({ kind: 'removing' });
    const taken = await removeOrphans(report, chooseSweepPorts(onServer));
    setState(
      taken.ok
        ? { kind: 'done', message: `이미지 ${taken.value}개를 지워 ${formatBytes(report.bytes)}를 비웠습니다.` }
        : { kind: 'failed', message: describeError(taken.error) },
    );
  };

  return (
    <section className="dashboard__section">
      <div className="dashboard__head">
        <h2>저장 공간</h2>
        <span className="dashboard__count">{onServer ? '계정' : '이 브라우저'}</span>
      </div>

      <div className="storage">
        {state.kind === 'idle' && (
          <>
            <p className="storage__line">
              업로드한 이미지는 디자인 밖에 따로 저장됩니다. 디자인을 지워도 그 이미지는 남으므로 — 같은 사진을 다른
              디자인이 쓰고 있을 수 있기 때문입니다 — 어느 디자인도 쓰지 않게 된 것만 따로 정리할 수 있습니다.
            </p>
            <button type="button" className="button" onClick={() => void count()}>
              확인하기
            </button>
          </>
        )}

        {(state.kind === 'counting' || state.kind === 'removing') && (
          <p className="storage__line">{state.kind === 'counting' ? '확인하는 중…' : '지우는 중…'}</p>
        )}

        {state.kind === 'counted' && (
          <>
            <p className="storage__line">
              이미지 {state.report.kept + state.report.orphans.length + state.report.tooRecent}개,{' '}
              {formatBytes(state.report.totalBytes)}를 쓰고 있습니다. {describeSweep(state.report)}
            </p>
            {state.report.orphans.length > 0 ? (
              <>
                <p className="storage__line storage__line--warn">
                  이미지 {state.report.orphans.length}개를 지우면 {formatBytes(state.report.bytes)}가 비워집니다.
                  <strong> 되돌릴 수 없습니다.</strong>
                  {state.report.tooRecent > 0
                    ? ` 최근 하루 안에 올린 ${state.report.tooRecent}개는 아직 저장되지 않은 작업일 수 있어 그대로 둡니다.`
                    : ''}
                </p>
                <div className="storage__actions">
                  <button type="button" className="button button--danger" onClick={() => void take(state.report)}>
                    {state.report.orphans.length}개 지우기
                  </button>
                  <button type="button" className="button" onClick={() => setState({ kind: 'idle' })}>
                    그만두기
                  </button>
                </div>
              </>
            ) : (
              <button type="button" className="button" onClick={() => setState({ kind: 'idle' })}>
                닫기
              </button>
            )}
          </>
        )}

        {state.kind === 'done' && (
          <>
            <p className="storage__line">{state.message}</p>
            <button type="button" className="button" onClick={() => setState({ kind: 'idle' })}>
              닫기
            </button>
          </>
        )}

        {state.kind === 'failed' && (
          <>
            <p className="banner banner--error">{state.message}</p>
            <button type="button" className="button" onClick={() => setState({ kind: 'idle' })}>
              닫기
            </button>
          </>
        )}
      </div>
    </section>
  );
};
