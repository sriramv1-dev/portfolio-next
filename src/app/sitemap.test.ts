import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import sitemap from './sitemap';

const paths = sitemap().map(({ url }) => new URL(url).pathname);

test.each(paths)('sitemap path %s has a page', (path) => {
  expect(existsSync(join(process.cwd(), 'src/app', path, 'page.tsx'))).toBe(true);
});
