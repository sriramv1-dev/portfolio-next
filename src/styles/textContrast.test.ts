import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hsl } from 'd3';
import { expect, test } from 'vitest';
import { skillCategories } from '@/data/skills';
import { relativeLuminance } from '@/lib/contrast';

const AA_TEXT = 4.5;
const HUES = Array.from({ length: 361 }, (_, hue) => hue);
const css = readFileSync(join(process.cwd(), 'src/styles/globals.css'), 'utf8');

type Rgb = [number, number, number];

function token(name: string, theme: string, hue: number): Rgb {
  const value = css.match(new RegExp(`--${name}--${theme}: (\\S+) (\\d+)% (\\d+)%;`));
  if (!value) {
    throw new Error(`No --${name}--${theme} color in globals.css`);
  }
  const tokenHue = value[1] === 'var(--_hue)' ? hue : Number(value[1]);
  const { r, g, b } = hsl(tokenHue, Number(value[2]) / 100, Number(value[3]) / 100).rgb();
  return [r, g, b];
}

function blend(top: Rgb, bottom: Rgb, opacity: number): Rgb {
  return top.map((channel, i) => channel * opacity + bottom[i] * (1 - opacity)) as Rgb;
}

function contrast(a: Rgb, b: Rgb): number {
  const [dark, light] = [a, b]
    .map((color) => relativeLuminance(`#${color.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`))
    .sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

test.each(['light', 'dark'])('%s theme text passes AA at every hue', (theme) => {
  for (const hue of HUES) {
    const color = (name: string) => token(name, theme, hue);
    const [page, panel, text, accent, accentText] = ['bg', 'bg2', 'txt', 'accent', 'accent-text'].map(color);
    const card = blend(text, page, 0.04);

    const pairs: Record<string, [Rgb, Rgb]> = {
      'accent text on page': [accentText, page],
      'accent text on panel': [accentText, panel],
      'highlighted skill': [text, blend(accent, page, 0.22)],
      'active menu link, hovered': [accentText, blend(accent, panel, 0.12)],
      'primary button': [page, accentText],
      'primary button, hovered': [blend(page, panel, 0.85), blend(accentText, panel, 0.85)],
      'muted text on page': [blend(text, page, 0.65), page],
      'muted text on panel': [blend(text, panel, 0.65), panel],
      'muted text on card': [blend(text, card, 0.65), card],
      ...Object.fromEntries(
        skillCategories.flatMap(({ id }) =>
          // The band as it is, and brightened.
          [[0.13, 0.65], [0.28, 0.69]].map(([opacity, strength]) => {
            const band = blend(color(`cat-${id}`), page, opacity);
            return [`dimmed skill on ${id} band at ${opacity}`, [blend(text, band, strength), band]];
          }),
        ),
      ),
      ...Object.fromEntries(
        skillCategories.map(({ id }) => [`${id} category on page`, [color(`cat-${id}`), page]]),
      ),
    };

    for (const [name, [front, back]] of Object.entries(pairs)) {
      expect(contrast(front, back), `${name} at hue ${hue}`).toBeGreaterThanOrEqual(AA_TEXT);
    }
  }
});
