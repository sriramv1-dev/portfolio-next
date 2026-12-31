import { expect, test } from 'vitest';
import { FIGURE_BODY, allNames, toDegrees, toRadians, type Point } from '@/features/skills';
import { jobs } from './journey';
import {
  BAND_OUTSIDE,
  COMPACT_SIZE,
  COMPANY_RADIUS,
  COMPANY_SIZE,
  FULL_SIZE,
  WHEEL_RADIUS,
  isLabelTurned,
  isNameTurned,
  wheelCompanies,
  wheelRing,
} from './wheelGeometry';

const turn = (a: Point, b: Point, c: Point) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const segmentsCross = (a: Point, b: Point, c: Point, d: Point) =>
  turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;
const linesCross = (first: Point[], second: Point[]) =>
  first.some((p, i) => i > 0 && second.some((q, j) => j > 0 && segmentsCross(first[i - 1], p, second[j - 1], q)));
const nameOf = (id: number) => jobs.find((job) => job.id === id)!.shortName;

test('the newest company is at the top and the others run clockwise from the oldest', () => {
  expect(wheelCompanies.map(({ id }) => nameOf(id))).toEqual([
    'Humana', 'TCS', 'Tampa1', 'ManTech', 'DATIS', 'Teladoc', 'Goldman Sachs',
  ]);
  expect(wheelCompanies[0].direction[1]).toBeCloseTo(-1);
  expect(wheelCompanies[1].direction[0]).toBeGreaterThan(0);
});

test('the wires never cross each other or the figure', () => {
  const { left, right, top, bottom } = FIGURE_BODY;
  wheelCompanies.forEach(({ id, wire }, i) => {
    for (const other of wheelCompanies.slice(i + 1)) {
      expect(linesCross(wire, other.wire), `${nameOf(id)} and ${nameOf(other.id)}`).toBe(false);
    }
    // Below the arms there is only the seat, which reaches 77 to each side.
    const inside = wire.filter(([x, y]) => (y > 60 ? Math.abs(x) < 85 : x > left && x < right) && y > top && y < bottom);
    expect(inside, nameOf(id)).toEqual([]);
  });
});

test('every skill has a place', () => {
  expect(wheelRing.flatMap(({ skillAngles }) => skillAngles)).toHaveLength(allNames.length);
});

test('no name reads upside down at any rotation', () => {
  for (let rotation = 0; rotation < 360; rotation++) {
    for (const category of wheelRing) {
      for (const angle of category.skillAngles) {
        const reading = toDegrees(angle) + rotation + (isNameTurned(angle, rotation) ? 180 : 0);
        expect(Math.cos(toRadians(reading))).toBeGreaterThanOrEqual(-1e-9);
      }
      const middle = toDegrees(category.middleAngle) + rotation + (isLabelTurned(category, rotation) ? -90 : 90);
      // Up to 12 degrees past vertical, so a name at the side doesn't turn round at once.
      expect(Math.cos(toRadians(middle))).toBeGreaterThan(-0.21);
    }
  }
});

test.each([
  // The smallest wheel each size is used for, in pixels. The compact one is a window 720px high.
  ['full', FULL_SIZE, 730],
  ['compact', COMPACT_SIZE, 616],
])('names in the %s wheel are 11px or larger, and the companies fit inside the bands', (_, size, smallest) => {
  expect((size.fontSize * smallest) / (2 * WHEEL_RADIUS)).toBeGreaterThanOrEqual(11);
  // Up to 14% larger when selected.
  expect(size.inner * (COMPANY_RADIUS + (COMPANY_SIZE * 1.14) / 2)).toBeLessThan(size.bandInside);
  // Measured in the browser: the widest name in bold is 10.39 times its font size.
  expect(size.names + size.fontSize * 10.39).toBeLessThan(BAND_OUTSIDE);
});

test.each([['full', FULL_SIZE], ['compact', COMPACT_SIZE]])('chips in the %s wheel touch nothing beside them', (_, size) => {
  const { chips, chipSize, iconSize, names, bandInside, inner } = size;
  const angles = wheelRing.flatMap(({ skillAngles }) => skillAngles);
  const step = Math.min(...angles.slice(1).map((angle, i) => angle - angles[i]));

  expect(2 * chips * Math.sin(step / 2)).toBeGreaterThan(chipSize + 0.5);
  expect(chips + chipSize / 2).toBeLessThan(names);
  expect(chips - chipSize / 2).toBeGreaterThan(bandInside);
  // Measured in the browser: the widest company logo, when selected, reaches 51 past the company circle.
  expect(inner * (COMPANY_RADIUS + 51)).toBeLessThan(chips - chipSize / 2);
  // Even a square logo's corners stay inside the chip.
  expect(iconSize * Math.SQRT2).toBeLessThan(chipSize);
});

test('chips are 16px and their logos 10px at 1440x900', () => {
  const pixels = 795.6 / (2 * WHEEL_RADIUS); // The wheel's width, measured in the browser.
  expect(FULL_SIZE.chipSize * pixels).toBeCloseTo(16, 1);
  expect(FULL_SIZE.iconSize * pixels).toBeCloseTo(10, 1);
});
