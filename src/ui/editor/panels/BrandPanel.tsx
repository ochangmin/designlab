/** The brand panel: a person's own colours and type, and putting a design in them. */

import { useEffect, type ReactElement } from 'react';

import { designColors, isUsableKit, type BrandKit } from '../../../domain/brandKit.js';
import { FONTS } from '../../../domain/presets.js';
import { ColorField, Field, PanelSection } from '../../controls.js';
import { useEditorState, useStore } from '../../storeContext.js';
import { brandKits, useBrandKits } from '../../useBrandKits.js';

/** Five is enough for a ground, an ink, a mark and two in between. */
const SLOTS = 5;

const KitSwatches = ({ kit }: { kit: BrandKit }): ReactElement => (
  <span className="kit-swatches" aria-hidden="true">
    {kit.colors.map((color, index) => (
      <span key={`${color}-${String(index)}`} style={{ background: color }} />
    ))}
  </span>
);

export const BrandPanel = (): ReactElement => {
  const store = useStore();
  const { design } = useEditorState();
  const { kits, activeId, autoApply } = useBrandKits();

  // A panel that opens on an empty box with a plus in it teaches nothing; the
  // starter kit is something to edit rather than something to invent.
  useEffect(() => {
    brandKits.ensureOne();
  }, []);

  const active = kits.find((kit) => kit.id === activeId) ?? null;
  const inDesign = designColors(design);

  const setColor = (index: number, color: string): void => {
    if (!active) return;
    const colors = Array.from({ length: SLOTS }, (_, slot) =>
      slot === index ? color : (active.colors[slot] ?? '#ffffff'),
    );
    brandKits.update(active.id, { colors });
  };

  return (
    <div className="panel">
      <PanelSection title="내 브랜드">
        <div className="kit-list">
          {kits.map((kit) => (
            <button
              key={kit.id}
              type="button"
              className={`kit-row${kit.id === activeId ? ' is-active' : ''}`}
              onClick={() => brandKits.setActive(kit.id)}
            >
              <KitSwatches kit={kit} />
              <span className="kit-row__name">{kit.name}</span>
            </button>
          ))}
        </div>
        <div className="row">
          <button type="button" className="button" onClick={() => brandKits.add()}>
            새 브랜드
          </button>
          {active && (
            <button type="button" className="button" onClick={() => brandKits.duplicate(active.id)}>
              복제
            </button>
          )}
        </div>
      </PanelSection>

      {active && (
        <>
          <PanelSection title="이름">
            <input
              className="input"
              value={active.name}
              aria-label="브랜드 이름"
              onChange={(event) => brandKits.update(active.id, { name: event.target.value })}
            />
          </PanelSection>

          <PanelSection title="브랜드 색상">
            {Array.from({ length: SLOTS }, (_, index) => (
              <ColorField
                key={index}
                label={index === 0 ? '가장 진한 색' : index === SLOTS - 1 ? '가장 밝은 색' : `색 ${String(index + 1)}`}
                value={active.colors[index] ?? '#ffffff'}
                palette={design.palette}
                onChange={(color) => setColor(index, color)}
              />
            ))}
            <p className="panel-note">
              색은 밝기 순서로 짝지어집니다. 가장 어두운 색은 디자인에서 가장 어두웠던 자리에 들어가므로,
              글자가 바탕에 묻히지 않습니다.
            </p>
          </PanelSection>

          <PanelSection title="브랜드 글꼴">
            <Field label="제목">
              <select
                className="select"
                value={active.displayFont}
                onChange={(event) => brandKits.update(active.id, { displayFont: event.target.value })}
              >
                {FONTS.map((font) => (
                  <option key={font.family} value={font.family}>
                    {font.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="본문">
              <select
                className="select"
                value={active.bodyFont}
                onChange={(event) => brandKits.update(active.id, { bodyFont: event.target.value })}
              >
                {FONTS.map((font) => (
                  <option key={font.family} value={font.family}>
                    {font.label}
                  </option>
                ))}
              </select>
            </Field>
          </PanelSection>

          <PanelSection title="적용">
            <button
              type="button"
              className="button button--primary"
              disabled={!isUsableKit(active)}
              onClick={() => store.applyKit(active)}
            >
              이 디자인에 적용
            </button>
            <p className="panel-note">
              지금 이 디자인이 쓰는 색 {inDesign.length}개가 브랜드 색으로 바뀌고, 글꼴 두 가지로 정리됩니다.
              한 번의 되돌리기로 전부 취소됩니다.
            </p>
            <label className="toggle">
              <input
                type="checkbox"
                checked={autoApply}
                onChange={(event) => brandKits.setAutoApply(event.target.checked)}
              />
              <span>템플릿을 넣을 때 자동으로 적용</span>
            </label>
            <button
              type="button"
              className="button button--quiet"
              onClick={() => brandKits.remove(active.id)}
            >
              이 브랜드 삭제
            </button>
          </PanelSection>
        </>
      )}
    </div>
  );
};
