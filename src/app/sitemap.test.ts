import { expect, test } from 'vitest';
import sitemap from './sitemap';

test('the sitemap lists only the root', () => {
  expect(sitemap().map(({ url }) => new URL(url).pathname)).toEqual(['/']);
});
