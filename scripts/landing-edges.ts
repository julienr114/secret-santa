// The colour of the top or of the bottom of a picture, read in the picture
// itself (tickets 190 and 196): the median of pixels along its first or
// last rows, so that a title or an icon does not move it. The status bar
// of a phone takes the first, the zone of its home line the second.
import type { Page } from '@playwright/test';
import { medianColor, toHex, type Rgb } from '../shared/utils/statusBar.ts';

/**
 * The colour of an edge of a picture.
 * @param page - Any page: it only decodes the picture.
 * @param picture - The JPEG.
 * @param edge - `top` or `bottom`.
 * @returns The colour, `#rrggbb`.
 */
export const edgeColor = async (
  page: Page,
  picture: Buffer,
  edge: 'top' | 'bottom',
): Promise<string> => {
  const samples = await page.evaluate(
    async ([base64, side]) => {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes]));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d');
      if (!context) return [];
      context.drawImage(bitmap, 0, 0);
      const columns = Array.from(
        { length: Math.floor(bitmap.width / 24) },
        (_, index) => 2 + index * 24,
      );
      const rows =
        side === 'top'
          ? [0, 2, 4]
          : [bitmap.height - 1, bitmap.height - 3, bitmap.height - 5];
      return columns.flatMap((x) =>
        rows.map((y) => {
          const [r = 0, g = 0, b = 0] = context.getImageData(x, y, 1, 1).data;
          return { r, g, b };
        }),
      );
    },
    [picture.toString('base64'), edge] as const,
  );
  return toHex(medianColor(samples as Rgb[]));
};
