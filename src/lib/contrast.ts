const BLACK = '#000000';
const WHITE = '#ffffff';

// Background luminance at which black and white text contrast equally (WCAG 2).
const EQUAL_CONTRAST_LUMINANCE = 0.179;

export function relativeLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white, whichever is easier to read on a `#rrggbb` background. */
export function readableTextColor(backgroundHex: string): string {
  return relativeLuminance(backgroundHex) > EQUAL_CONTRAST_LUMINANCE ? BLACK : WHITE;
}
