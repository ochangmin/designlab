import { describe, expect, it } from 'vitest';

import { writeGif, type GifFrame } from '../src/application/export/gifWriter.js';

/**
 * A GIF that is subtly wrong still opens — it just shows the wrong thing — so
 * the only test worth having reads the file back. The decoder below is written
 * from the GIF89a specification rather than from the encoder, so the two agree
 * only if the encoder is right.
 */

interface Decoded {
  readonly width: number;
  readonly height: number;
  readonly palette: readonly (readonly [number, number, number])[];
  readonly loops: number | null;
  readonly frames: readonly { readonly delay: number; readonly indices: readonly number[] }[];
}

const decodeGif = (bytes: Uint8Array): Decoded => {
  let at = 0;
  const byte = (): number => bytes[at++] as number;
  const short = (): number => {
    const value = (bytes[at] as number) | ((bytes[at + 1] as number) << 8);
    at += 2;
    return value;
  };

  const signature = String.fromCharCode(...bytes.subarray(0, 6));
  expect(signature).toBe('GIF89a');
  at = 6;

  const width = short();
  const height = short();
  const packed = byte();
  byte(); // background colour index
  byte(); // pixel aspect ratio

  const tableSize = 1 << ((packed & 0x07) + 1);
  const palette: [number, number, number][] = [];
  for (let i = 0; i < tableSize; i += 1) palette.push([byte(), byte(), byte()]);

  const subBlocks = (): number[] => {
    const data: number[] = [];
    for (;;) {
      const size = byte();
      if (size === 0) return data;
      for (let i = 0; i < size; i += 1) data.push(byte());
    }
  };

  const frames: { delay: number; indices: number[] }[] = [];
  let loops: number | null = null;
  let pendingDelay = 0;

  for (;;) {
    const marker = byte();
    if (marker === 0x3b) break;

    if (marker === 0x21) {
      const label = byte();
      if (label === 0xf9) {
        const size = byte();
        expect(size).toBe(4);
        byte(); // flags
        pendingDelay = short();
        byte(); // transparent index
        expect(byte()).toBe(0);
        continue;
      }
      if (label === 0xff) {
        const size = byte();
        const name = String.fromCharCode(...bytes.subarray(at, at + size));
        at += size;
        const data = subBlocks();
        if (name === 'NETSCAPE2.0') loops = (data[1] as number) | ((data[2] as number) << 8);
        continue;
      }
      subBlocks();
      continue;
    }

    if (marker !== 0x2c) throw new Error(`알 수 없는 블록: ${String(marker)}`);

    short(); // left
    short(); // top
    const frameWidth = short();
    const frameHeight = short();
    const frameFlags = byte();
    expect(frameFlags & 0x80).toBe(0); // no local colour table
    expect(frameWidth).toBe(width);
    expect(frameHeight).toBe(height);

    const minCodeSize = byte();
    const data = subBlocks();

    // --- LZW, as the specification describes the decoder side.
    const clearCode = 1 << minCodeSize;
    const endCode = clearCode + 1;
    let codeSize = minCodeSize + 1;
    let dictionary: number[][] = [];
    const reset = (): void => {
      dictionary = Array.from({ length: clearCode + 2 }, (_, index) => [index]);
      codeSize = minCodeSize + 1;
    };
    reset();

    let bitBuffer = 0;
    let bitsHeld = 0;
    let cursor = 0;
    const readCode = (): number | null => {
      while (bitsHeld < codeSize) {
        if (cursor >= data.length) return null;
        bitBuffer |= (data[cursor++] as number) << bitsHeld;
        bitsHeld += 8;
      }
      const code = bitBuffer & ((1 << codeSize) - 1);
      bitBuffer >>= codeSize;
      bitsHeld -= codeSize;
      return code;
    };

    const indices: number[] = [];
    let previous: number[] | null = null;
    for (;;) {
      const code = readCode();
      if (code === null || code === endCode) break;
      if (code === clearCode) {
        reset();
        previous = null;
        continue;
      }
      const entry: number[] =
        code < dictionary.length
          ? (dictionary[code] as number[])
          : [...(previous ?? []), (previous ?? [0])[0] as number];
      indices.push(...entry);
      if (previous !== null) {
        // The decoder's table is always one entry behind the encoder's, so the
        // code size grows *after* the entry lands — the rule every GIF reader
        // follows, which is the point of decoding with it here.
        dictionary.push([...previous, entry[0] as number]);
        if (dictionary.length === 1 << codeSize && codeSize < 12) codeSize += 1;
      }
      previous = entry;
    }

    frames.push({ delay: pendingDelay, indices });
  }

  return { width, height, palette, loops, frames };
};

const solid = (
  width: number,
  height: number,
  paint: (x: number, y: number) => readonly [number, number, number],
): Uint8ClampedArray => {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x, y);
      const at = (y * width + x) * 4;
      rgba[at] = r;
      rgba[at + 1] = g;
      rgba[at + 2] = b;
      rgba[at + 3] = 255;
    }
  }
  return rgba;
};

const read = async (blob: Blob): Promise<Uint8Array> => new Uint8Array(await blob.arrayBuffer());

const BLACK = [0, 0, 0] as const;
const WHITE = [255, 255, 255] as const;

describe('writeGif', () => {
  it('writes a file that reads back as the pixels it was given', async () => {
    const width = 8;
    const height = 4;
    const frames: readonly GifFrame[] = [
      { rgba: solid(width, height, (x) => (x < 4 ? BLACK : WHITE)), delayCentis: 8 },
      { rgba: solid(width, height, (x) => (x < 4 ? WHITE : BLACK)), delayCentis: 8 },
    ];

    const decoded = decodeGif(await read(writeGif(frames, { width, height })));

    expect(decoded.width).toBe(width);
    expect(decoded.height).toBe(height);
    expect(decoded.frames).toHaveLength(2);
    expect(decoded.loops).toBe(0);

    const colourAt = (frame: number, pixel: number): readonly number[] => {
      const index = decoded.frames[frame]?.indices[pixel] ?? -1;
      return decoded.palette[index] ?? [];
    };

    for (const frame of decoded.frames) expect(frame.indices).toHaveLength(width * height);
    // Left half black then white, and the other way round in the second frame.
    expect(colourAt(0, 0)).toEqual([0, 0, 0]);
    expect(colourAt(0, 7)).toEqual([255, 255, 255]);
    expect(colourAt(1, 0)).toEqual([255, 255, 255]);
    expect(colourAt(1, 7)).toEqual([0, 0, 0]);
  });

  it('keeps every pixel through a frame big enough to grow the code size', async () => {
    // 64 × 64 of banded colour runs past 512 dictionary entries, which is where
    // an encoder with the growth rule one step out starts producing noise.
    const width = 64;
    const height = 64;
    const band = (x: number, y: number): readonly [number, number, number] => {
      const step = ((x + y) >> 3) % 4;
      return step === 0 ? [12, 18, 40] : step === 1 ? [250, 22, 139] : step === 2 ? [255, 214, 231] : [255, 255, 255];
    };
    const frames: readonly GifFrame[] = [{ rgba: solid(width, height, band), delayCentis: 10 }];

    const decoded = decodeGif(await read(writeGif(frames, { width, height })));
    const indices = decoded.frames[0]?.indices ?? [];
    expect(indices).toHaveLength(width * height);

    for (let pixel = 0; pixel < indices.length; pixel += 7) {
      const expected = band(pixel % width, Math.floor(pixel / width));
      const actual = decoded.palette[indices[pixel] as number] ?? [0, 0, 0];
      // Quantisation is allowed to shift a channel, but not to pick a
      // different band's colour.
      const distance = Math.max(
        Math.abs((actual[0] as number) - expected[0]),
        Math.abs((actual[1] as number) - expected[1]),
        Math.abs((actual[2] as number) - expected[2]),
      );
      expect(distance).toBeLessThan(24);
    }
  });

  it('honours a loop count and a delay', async () => {
    const frames: readonly GifFrame[] = [
      { rgba: solid(4, 4, () => BLACK), delayCentis: 25 },
      { rgba: solid(4, 4, () => WHITE), delayCentis: 25 },
    ];
    const decoded = decodeGif(await read(writeGif(frames, { width: 4, height: 4, loops: 3 })));
    expect(decoded.loops).toBe(3);
    expect(decoded.frames.map((frame) => frame.delay)).toEqual([25, 25]);
  });

  it('spends its palette where the pixels are', async () => {
    const rgba = solid(16, 16, (x) => [x * 16, 40, 200] as const);
    const decoded = decodeGif(await read(writeGif([{ rgba, delayCentis: 10 }], { width: 16, height: 16 })));
    const used = new Set(decoded.frames[0]?.indices ?? []);
    // Sixteen distinct columns must not collapse to one entry.
    expect(used.size).toBeGreaterThan(8);
  });
});
