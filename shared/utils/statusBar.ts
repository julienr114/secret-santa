// The status bar of a phone drawn around a capture (ticket 190): it takes
// the colour of the top of the capture, read in the picture, and its
// writing is white on a dark colour and dark on a light one. Pure.

/** A colour, each channel from 0 to 255. */
export type Rgb = { r: number; g: number; b: number };

/** The ink of the bar: `light` is white writing, for a dark bar. */
export type BarInk = 'light' | 'dark';

const channel = (values: readonly number[]): number => {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? (sorted[middle] ?? 0)
    : Math.round(((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2);
};

/**
 * The colour most of the samples share: the median of each channel, so
 * that a few pixels of a title or an icon do not move it.
 * @param samples - Pixels read along the top of a capture.
 * @returns The median colour, or white without a sample.
 */
export const medianColor = (samples: readonly Rgb[]): Rgb =>
  samples.length === 0
    ? { r: 255, g: 255, b: 255 }
    : {
        r: channel(samples.map((one) => one.r)),
        g: channel(samples.map((one) => one.g)),
        b: channel(samples.map((one) => one.b)),
      };

/**
 * A colour as `#rrggbb`.
 * @param color - The colour.
 * @returns Its hexadecimal text.
 */
export const toHex = (color: Rgb): string =>
  `#${[color.r, color.g, color.b]
    .map((value) =>
      Math.max(0, Math.min(255, Math.round(value)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/**
 * A colour from its `#rrggbb` text.
 * @param hex - The text.
 * @returns The colour, or null when the text is not a colour.
 */
export const fromHex = (hex: string): Rgb | null => {
  const found = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  return found
    ? {
        r: Number.parseInt(found[1] ?? '', 16),
        g: Number.parseInt(found[2] ?? '', 16),
        b: Number.parseInt(found[3] ?? '', 16),
      }
    : null;
};

/**
 * The relative luminance of a colour, from 0 (black) to 1 (white).
 * @param color - The colour.
 * @returns Its luminance (WCAG).
 */
export const luminance = (color: Rgb): number => {
  const linear = (value: number) => {
    const unit = value / 255;
    return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * linear(color.r) +
    0.7152 * linear(color.g) +
    0.0722 * linear(color.b)
  );
};

const contrast = (a: number, b: number): number =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/**
 * The ink that reads best on a bar: white writing when its contrast with
 * the colour is better than that of dark writing.
 * @param hex - The colour of the bar, `#rrggbb`.
 * @returns `light` for white writing, `dark` otherwise.
 */
export const barInk = (hex: string): BarInk => {
  const color = fromHex(hex);
  if (!color) return 'dark';
  const bar = luminance(color);
  // The dark ink of the app is the plum of its text (#2b1b3d).
  const dark = luminance({ r: 0x2b, g: 0x1b, b: 0x3d });
  return contrast(bar, 1) >= contrast(bar, dark) ? 'light' : 'dark';
};

/** The height of a capture shown at 390 px wide, in the app's own pixels. */
export const CAPTURE_HEIGHT = 716;
/** The width the captures are made for. */
export const CAPTURE_WIDTH = 390;

/**
 * The parts of a phone's screen drawn around a capture (ticket 196): the
 * status bar, the capture at its true proportions (it is not cut at the
 * bottom any more), and a small zone for the home line, of the colour of
 * the bottom of the capture, so that the line never sits on its tab bar.
 * @param width - The width of the screen, in pixels.
 * @param statusBar - The height of the status bar, in pixels.
 * @returns The height of the capture, of the zone of the home line, and
 *   of the whole screen.
 */
export const phoneScreen = (width: number, statusBar: number) => {
  const image = Math.round((CAPTURE_HEIGHT * width) / CAPTURE_WIDTH);
  const home = Math.round(width * 0.06);
  return { image, home, total: statusBar + image + home };
};
