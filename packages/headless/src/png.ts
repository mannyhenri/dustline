// Reads PNG files (8-bit RGB or RGBA, not interlaced) so drawings can be compared with the designs.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

export interface Pixels {
  width: number;
  height: number;
  /** Bytes per pixel: 3 or 4. */
  channels: number;
  data: Uint8Array;
}

export function readPng(file: string): Pixels {
  const buf = readFileSync(file);
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error(`${file} is not a PNG`);
  let pos = 8, width = 0, height = 0, channels = 0;
  const idat: Buffer[] = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('latin1', pos + 4, pos + 8), body = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      const depth = body[8], colour = body[9], interlace = body[12];
      if (depth !== 8 || (colour !== 2 && colour !== 6) || interlace !== 0) throw new Error(`${file}: only 8-bit RGB or RGBA without interlacing is read`);
      channels = colour === 2 ? 3 : 4;
    } else if (type === 'IDAT') idat.push(body);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const data = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]!, src = y * (stride + 1) + 1, dst = y * stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= channels ? data[dst + i - channels]! : 0;
      const b = y > 0 ? data[dst + i - stride]! : 0;
      const c = i >= channels && y > 0 ? data[dst + i - stride - channels]! : 0;
      let v = raw[src + i]!;
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      data[dst + i] = v & 255;
    }
  }
  return { width, height, channels, data };
}

/** Average colour of each cell of a cols x rows grid laid over the picture, as r,g,b triples. */
export function grid(p: Pixels, cols: number, rows: number): number[] {
  const out: number[] = [];
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const x0 = Math.floor((gx * p.width) / cols), x1 = Math.floor(((gx + 1) * p.width) / cols);
      const y0 = Math.floor((gy * p.height) / rows), y1 = Math.floor(((gy + 1) * p.height) / rows);
      let r = 0, g = 0, b = 0, count = 0;
      // every third pixel is plenty for an average
      for (let y = y0; y < y1; y += 3) {
        for (let x = x0; x < x1; x += 3) {
          const i = (y * p.width + x) * p.channels;
          r += p.data[i]!; g += p.data[i + 1]!; b += p.data[i + 2]!; count++;
        }
      }
      out.push(r / count, g / count, b / count);
    }
  }
  return out;
}

/** How alike two pictures are in broad layout and colour: 1 is identical, 0 is black against white. */
export function likeness(a: Pixels, b: Pixels, cols = 32, rows = 18): number {
  const ga = grid(a, cols, rows), gb = grid(b, cols, rows);
  let sum = 0;
  for (let i = 0; i < ga.length; i += 3) {
    sum += Math.hypot(ga[i]! - gb[i]!, ga[i + 1]! - gb[i + 1]!, ga[i + 2]! - gb[i + 2]!);
  }
  return 1 - sum / (ga.length / 3) / Math.hypot(255, 255, 255);
}
