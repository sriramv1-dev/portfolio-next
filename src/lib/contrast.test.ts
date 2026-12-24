import { expect, test } from 'vitest';
import { readableTextColor } from './contrast';

test.each([
  ['#ffffff', '#000000'],
  ['#f8cc1b', '#000000'],
  ['#1982c4', '#000000'],
  ['#c20c51', '#ffffff'],
  ['#000000', '#ffffff'],
])('on %s, picks %s', (background, expected) => {
  expect(readableTextColor(background)).toBe(expected);
});
