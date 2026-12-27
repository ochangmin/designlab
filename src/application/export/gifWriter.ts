/**
 * A GIF89a writer: palette, LZW and all.
 *
 * Written here rather than taken from a package because the project keeps its
 * runtime dependencies to React alone, and because a GIF of a design should be
 * the design — the frames come straight from the same canvas path the PNG
 * exporter uses, with no second rasteriser in between.
 *
 * One palette is built for the whole animation rather than one per frame. A
 * global table keeps the file small and, more importantly, stops a colour from
 * shifting between frames as each frame's own quantiser makes a different
 * choice about the same brand pink.
 */

interface Box {
  /** Indices into the sample array, which this box owns. */
  readonly items: Int32Array;
  readonly from: number;
  readonly to: number;
}

const CHANNELS = 3;

const rangeOf = (
  samples: Uint8Array,
  box: Box,
  channel: number,
): { readonly min: number; readonly max: number } => {
  let min = 255;
  let max = 0;
  for (let i = box.from; i < box.to; i += 1) {
    const value = samples[(box.items[i] as number) * CHANNELS + channel] as number;
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return { min, max };
};

const averageOf = (samples: Uint8Array, box: Box): readonly [number, number, number] => {
  let r = 0;
  let g = 0;
  let b = 0;
  const count = Math.max(1, box.to - box.from);
  for (let i = box.from; i < box.to; i += 1) {
    const at = (box.items[i] as number) * CHANNELS;
    r += samples[at] as number;
    g += samples[at + 1] as number;
    b += samples[at + 2] as number;
  }
  return [Math.round(r / count), Math.round(g / count), Math.round(b / count)];
};

/**
 * Median cut: split the box with the widest spread, along the channel it
 * spreads in, until there are `want` boxes. Each box's average becomes a
 * palette entry, so a design's few flat colours survive exactly while a
 * photograph gets its range spent where the pixels actually are.
 */
const quantize = (samples: Uint8Array, want: number): readonly (readonly [number, number, number])[] => {
  const count = samples.length / CHANNELS;
  if (count === 0) return [[0, 0, 0]];

  const items = new Int32Array(count);
  for (let i = 0; i < count; i += 1) items[i] = i;

  let boxes: Box[] = [{ items, from: 0, to: count }];

  while (boxes.length < want) {
    let widest = -1;
    let target = -1;
    let channel = 0;
    boxes.forEach((box, index) => {
      if (box.to - box.from < 2) return;
      for (let c = 0; c < CHANNELS; c += 1) {
        const { min, max } = rangeOf(samples, box, c);
        if (max - min > widest) {
          widest = max - min;
          target = index;
          channel = c;
        }
      }
    });
    if (target < 0 || widest <= 0) break;

    const box = boxes[target] as Box;
    const slice = Array.from(box.items.subarray(box.from, box.to));
    slice.sort(
      (a, b) =>
        (samples[a * CHANNELS + channel] as number) - (samples[b * CHANNELS + channel] as number),
    );
    box.items.set(slice, box.from);
    const middle = box.from + Math.floor((box.to - box.from) / 2);
    boxes = [
      ...boxes.slice(0, target),
      { items: box.items, from: box.from, to: middle },
      { items: box.items, from: middle, to: box.to },
      ...boxes.slice(target + 1),
    ];
  }

  return boxes.map((box) => averageOf(samples, box));
};

/** Nearest palette entry, with a cache keyed on the colour's top 6 bits. */
const nearestIndexer = (
  palette: readonly (readonly [number, number, number])[],
): ((r: number, g: number, b: number) => number) => {
  const cache = new Map<number, number>();
  return (r, g, b) => {
    const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    let best = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < palette.length; i += 1) {
      const entry = palette[i] as readonly [number, number, number];
      const dr = entry[0] - r;
      const dg = entry[1] - g;
      const db = entry[2] - b;
      // Weighted to the eye's own sensitivity, so greens are not traded away
      // for blues the viewer will not notice.
      const distance = dr * dr * 2 + dg * dg * 4 + db * db;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    cache.set(key, best);
    return best;
  };
};

class ByteSink {
  #bytes: number[] = [];

  byte = (value: number): void => {
    this.#bytes.push(value & 0xff);
  };

  bytes = (values: readonly number[]): void => {
    for (const value of values) this.byte(value);
  };

  short = (value: number): void => {
    this.byte(value);
    this.byte(value >> 8);
  };

  ascii = (text: string): void => {
    for (let i = 0; i < text.length; i += 1) this.byte(text.charCodeAt(i));
  };

  toBlob = (): Blob => new Blob([new Uint8Array(this.#bytes)], { type: 'image/gif' });
}

/**
 * LZW as GIF spells it, following the reference encoder's growth rule: the
 * code size rises as the code about to be *added* stops fitting, which is the
 * same moment a decoder's table grows.
 */
const lzwEncode = (indices: Uint8Array, minCodeSize: number, sink: ByteSink): void => {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  const mask = clearCode - 1;

  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let table = new Map<number, number>();

  let accumulator = 0;
  let bitsHeld = 0;
  let block: number[] = [];

  const flushBlock = (): void => {
    if (block.length === 0) return;
    sink.byte(block.length);
    sink.bytes(block);
    block = [];
  };

  const emit = (code: number): void => {
    accumulator |= code << bitsHeld;
    bitsHeld += codeSize;
    while (bitsHeld >= 8) {
      block.push(accumulator & 0xff);
      accumulator >>= 8;
      bitsHeld -= 8;
      if (block.length === 255) flushBlock();
    }
  };

  emit(clearCode);

  let prefix = (indices[0] as number) & mask;
  for (let i = 1; i < indices.length; i += 1) {
    const next = (indices[i] as number) & mask;
    const key = (prefix << 8) | next;
    const known = table.get(key);
    if (known !== undefined) {
      prefix = known;
      continue;
    }
    emit(prefix);
    if (nextCode === 4096) {
      emit(clearCode);
      table = new Map<number, number>();
      nextCode = endCode + 1;
      codeSize = minCodeSize + 1;
    } else {
      if (nextCode >= 1 << codeSize) codeSize += 1;
      table.set(key, nextCode);
      nextCode += 1;
    }
    prefix = next;
  }

  emit(prefix);
  emit(endCode);

  if (bitsHeld > 0) {
    block.push(accumulator & 0xff);
    if (block.length === 255) flushBlock();
  }
  flushBlock();
  sink.byte(0);
};

export interface GifFrame {
  /** RGBA, width × height × 4, as `getImageData` hands it over. */
  readonly rgba: Uint8ClampedArray;
  /** Hundredths of a second this frame is shown. */
  readonly delayCentis: number;
}

export interface GifOptions {
  readonly width: number;
  readonly height: number;
  /** 0 loops forever, which is what a social post wants. */
  readonly loops?: number;
  /** Palette size, 2–256. */
  readonly colors?: number;
}

const SAMPLE_CAP = 24_000;

/** Every frame sampled evenly, so late frames shape the palette too. */
const sampleFrames = (frames: readonly GifFrame[]): Uint8Array => {
  const pixelsPerFrame = frames[0] === undefined ? 0 : frames[0].rgba.length / 4;
  if (pixelsPerFrame === 0) return new Uint8Array(0);
  const perFrame = Math.max(1, Math.floor(SAMPLE_CAP / frames.length));
  const step = Math.max(1, Math.floor(pixelsPerFrame / perFrame));
  const taken: number[] = [];
  for (const frame of frames) {
    for (let pixel = 0; pixel < pixelsPerFrame; pixel += step) {
      const at = pixel * 4;
      taken.push(frame.rgba[at] as number, frame.rgba[at + 1] as number, frame.rgba[at + 2] as number);
    }
  }
  return new Uint8Array(taken);
};

export const writeGif = (frames: readonly GifFrame[], options: GifOptions): Blob => {
  const sink = new ByteSink();
  const wanted = Math.max(2, Math.min(256, options.colors ?? 256));
  const palette = quantize(sampleFrames(frames), wanted);

  // The table's length must be a power of two; the spare entries are black and
  // never referenced.
  let bits = 1;
  while (1 << bits < palette.length) bits += 1;
  const tableSize = 1 << bits;

  sink.ascii('GIF89a');
  sink.short(options.width);
  sink.short(options.height);
  sink.byte(0x80 | ((bits - 1) & 0x07));
  sink.byte(0);
  sink.byte(0);

  for (let i = 0; i < tableSize; i += 1) {
    const entry = palette[i] ?? ([0, 0, 0] as const);
    sink.bytes([entry[0], entry[1], entry[2]]);
  }

  // Netscape's looping extension, the only way a GIF says "again".
  sink.bytes([0x21, 0xff, 0x0b]);
  sink.ascii('NETSCAPE2.0');
  sink.bytes([0x03, 0x01]);
  sink.short(options.loops ?? 0);
  sink.byte(0);

  const nearest = nearestIndexer(palette);
  const minCodeSize = Math.max(2, bits);

  for (const frame of frames) {
    sink.bytes([0x21, 0xf9, 0x04, 0x04]);
    sink.short(Math.max(2, Math.round(frame.delayCentis)));
    sink.byte(0);
    sink.byte(0);

    sink.byte(0x2c);
    sink.short(0);
    sink.short(0);
    sink.short(options.width);
    sink.short(options.height);
    sink.byte(0);

    const pixels = options.width * options.height;
    const indices = new Uint8Array(pixels);
    for (let pixel = 0; pixel < pixels; pixel += 1) {
      const at = pixel * 4;
      indices[pixel] = nearest(
        frame.rgba[at] as number,
        frame.rgba[at + 1] as number,
        frame.rgba[at + 2] as number,
      );
    }

    sink.byte(minCodeSize);
    lzwEncode(indices, minCodeSize, sink);
  }

  sink.byte(0x3b);
  return sink.toBlob();
};
