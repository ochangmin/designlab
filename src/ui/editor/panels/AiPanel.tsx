/** The writing and picture panel: a brief in, copy or an image out. */

import { useState, type ReactElement } from 'react';

import {
  copyWriter,
  isRemoteCopyConfigured,
  TONE_LABELS,
  type CopySuggestion,
  type CopyTone,
} from '../../../application/ai/copyWriter.js';
import {
  isImageMakerConfigured,
  makeImage,
  SHAPE_LABELS,
  type ImageShape,
} from '../../../application/ai/imageMaker.js';
import { createImage, createText } from '../../../domain/elements.js';
import type { TemplateCategory } from '../../../domain/templateBuilders.js';
import { PanelSection, Segmented } from '../../controls.js';
import { useEditorState, useStore } from '../../storeContext.js';

const TONES: readonly { readonly value: CopyTone; readonly label: string }[] = (
  ['plain', 'warm', 'bold', 'premium'] as const
).map((value) => ({ value, label: TONE_LABELS[value] }));

const PURPOSES: readonly TemplateCategory[] = ['소셜', '마케팅', '프레젠테이션', '인쇄'];

const SHAPES: readonly { readonly value: ImageShape; readonly label: string }[] = (
  ['square', 'landscape', 'portrait'] as const
).map((value) => ({ value, label: SHAPE_LABELS[value] }));

/** The natural size of a picture at a URL, so it can be placed unsquashed. */
const measureImage = (src: string): Promise<{ readonly width: number; readonly height: number } | null> =>
  new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => resolve(null);
    image.src = src;
  });

export const AiPanel = (): ReactElement => {
  const store = useStore();
  const { design, selection } = useEditorState();

  const [subject, setSubject] = useState('');
  const [tone, setTone] = useState<CopyTone>('plain');
  const [purpose, setPurpose] = useState<TemplateCategory>('소셜');
  const [seed, setSeed] = useState(0);
  const [suggestions, setSuggestions] = useState<readonly CopySuggestion[]>([]);
  const [thinking, setThinking] = useState(false);

  const [prompt, setPrompt] = useState('');
  const [shape, setShape] = useState<ImageShape>('square');
  const [drawing, setDrawing] = useState(false);

  const writer = copyWriter();

  const write = async (nextSeed: number): Promise<void> => {
    setThinking(true);
    setSeed(nextSeed);
    const outcome = await writer.suggest({ subject, tone, purpose, seed: nextSeed });
    setThinking(false);
    if (!outcome.ok) {
      store.reportError(outcome.error);
      return;
    }
    setSuggestions(outcome.value);
  };

  /**
   * Put a suggestion into the design. With one text box selected the headline
   * replaces its words and nothing moves, which is the usual case — the layout
   * is already right and only the wording was missing. Otherwise a small stack
   * is placed in the middle of the page.
   */
  const place = (suggestion: CopySuggestion): void => {
    const [selected] = store.selectedElements();
    if (selection.length === 1 && selected?.type === 'text') {
      store.updateElement(selected.id, () => ({ text: suggestion.headline }));
      return;
    }

    const margin = Math.round(design.width * 0.1);
    const width = design.width - margin * 2;
    const top = Math.round(design.height * 0.3);
    const unit = Math.max(12, Math.round(Math.min(design.width, design.height) / 100));
    const ink = design.palette[0] ?? '#111827';

    store.addElements([
      createText(suggestion.eyebrow, { x: margin, y: top, width, height: unit * 5 }, {
        fontSize: unit * 2.6,
        fontWeight: 700,
        letterSpacing: Math.round(unit * 0.8),
        color: ink,
        name: '작은 제목',
      }),
      createText(suggestion.headline, { x: margin, y: top + unit * 7, width, height: unit * 24 }, {
        fontFamily: 'Montserrat',
        fontSize: unit * 9,
        fontWeight: 800,
        lineHeight: 1.1,
        color: ink,
        name: '제목',
      }),
      createText(suggestion.sub, { x: margin, y: top + unit * 34, width, height: unit * 10 }, {
        fontFamily: 'Noto Sans KR',
        fontSize: unit * 3.2,
        fontWeight: 400,
        lineHeight: 1.7,
        color: ink,
        name: '설명',
      }),
    ]);
  };

  const draw = async (): Promise<void> => {
    setDrawing(true);
    const outcome = await makeImage({ prompt, shape });
    if (!outcome.ok) {
      setDrawing(false);
      store.reportError(outcome.error);
      return;
    }
    const natural = (await measureImage(outcome.value)) ?? { width: 1024, height: 1024 };
    setDrawing(false);

    const limit = { width: design.width * 0.7, height: design.height * 0.7 };
    const scale = Math.min(limit.width / natural.width, limit.height / natural.height, 1);
    const width = Math.round(natural.width * scale);
    const height = Math.round(natural.height * scale);

    store.addElements([
      createImage(
        outcome.value,
        {
          x: Math.round((design.width - width) / 2),
          y: Math.round((design.height - height) / 2),
          width,
          height,
        },
        { name: prompt.slice(0, 24) || '생성 이미지' },
      ),
    ]);
  };

  return (
    <div className="panel">
      <PanelSection title="문구 쓰기">
        <input
          className="input"
          placeholder="무엇에 대한 디자인인가요? 예: 봄 신메뉴 출시"
          value={subject}
          aria-label="주제"
          onChange={(event) => setSubject(event.target.value)}
        />
        <Segmented ariaLabel="말투" options={TONES} value={tone} onChange={setTone} />
        <div className="chips">
          {PURPOSES.map((name) => (
            <button
              key={name}
              type="button"
              className={`chip${purpose === name ? ' is-active' : ''}`}
              onClick={() => setPurpose(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="row">
          <button
            type="button"
            className="button button--primary"
            disabled={thinking}
            onClick={() => void write(seed)}
          >
            {thinking ? '쓰는 중…' : '문구 받기'}
          </button>
          {suggestions.length > 0 && (
            <button type="button" className="button" disabled={thinking} onClick={() => void write(seed + 1)}>
              다시
            </button>
          )}
        </div>

        {suggestions.length > 0 && (
          <div className="copy-list">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                type="button"
                className="copy-card"
                onClick={() => place(suggestion)}
                title="눌러서 디자인에 넣기"
              >
                <small>{suggestion.eyebrow}</small>
                <strong>{suggestion.headline}</strong>
                <span>{suggestion.sub}</span>
              </button>
            ))}
          </div>
        )}

        <p className="panel-note">
          {isRemoteCopyConfigured
            ? '생성 서버에 연결되어 있습니다.'
            : '지금은 이 브라우저 안에서 문구 틀을 조합합니다. 생성 서버를 연결하면 같은 자리에서 모델이 답합니다.'}
          {' '}
          텍스트 하나를 고른 채 누르면 그 글자만 바뀝니다.
        </p>
      </PanelSection>

      <PanelSection title="이미지 만들기">
        {isImageMakerConfigured ? (
          <>
            <input
              className="input"
              placeholder="무엇을 그릴까요? 예: 햇살 든 창가의 커피"
              value={prompt}
              aria-label="이미지 설명"
              onChange={(event) => setPrompt(event.target.value)}
            />
            <Segmented ariaLabel="비율" options={SHAPES} value={shape} onChange={setShape} />
            <button
              type="button"
              className="button button--primary"
              disabled={drawing}
              onClick={() => void draw()}
            >
              {drawing ? '그리는 중…' : '이미지 만들기'}
            </button>
          </>
        ) : (
          <p className="panel-note">
            이미지 생성은 서버가 있어야 합니다. 빌드에 <code>VITE_AI_IMAGE_ENDPOINT</code>를 넣으면
            이 자리에서 바로 만들 수 있습니다. 그동안은 업로드 탭에서 가지고 계신 이미지를 쓰실 수 있습니다.
          </p>
        )}
      </PanelSection>
    </div>
  );
};
