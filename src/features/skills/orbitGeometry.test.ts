import { expect, test } from 'vitest';
import { flattenSkills, skillCategories } from '@/data/skills';
import { FIGURE_BODY, categoryLines, layOutRing, type Point } from './orbitGeometry';

const ROTATIONS = Array.from({ length: 360 }, (_, i) => i);
const ring = layOutRing(
  skillCategories.map(({ name, skills }) => ({
    name,
    skillCount: flattenSkills(skills).filter(({ isGroup }) => !isGroup).length,
  })),
);
const linesAt = (rotation: number) =>
  ring.flatMap((category) =>
    categoryLines(category, rotation).map(({ points }) => ({ name: category.name, points })),
  );

/** Positive when a, b, c turn clockwise on screen, negative when counterclockwise. */
const turn = (a: Point, b: Point, c: Point) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

const segmentsCross = (a: Point, b: Point, c: Point, d: Point) =>
  turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;

const linesCross = (first: Point[], second: Point[]) =>
  first.some(
    (point, i) =>
      i > 0 &&
      second.some((other, j) => j > 0 && segmentsCross(first[i - 1], point, second[j - 1], other)),
  );

test('lines that cross are detected', () => {
  expect(linesCross([[0, 0], [10, 10]], [[0, 10], [10, 0]])).toBe(true);
  expect(linesCross([[0, 0], [10, 0]], [[0, 5], [10, 5]])).toBe(false);
});

test('category lines never cross each other', () => {
  const crossings = ROTATIONS.flatMap((rotation) => {
    const lines = linesAt(rotation);
    return lines.flatMap((line, i) =>
      lines
        .slice(i + 1)
        .filter((other) => linesCross(line.points, other.points))
        .map((other) => `${line.name} and ${other.name} at ${rotation} degrees`),
    );
  });

  expect(crossings).toEqual([]);
}, 20_000); // It compares every pair at every rotation, which takes over 4 seconds on GitHub.

test('category lines never enter the figure', () => {
  const { left, right, top, bottom } = FIGURE_BODY;
  const entering = ROTATIONS.flatMap((rotation) =>
    linesAt(rotation)
      .filter(({ points }) =>
        points.some(([x, y]) => x > left && x < right && y > top && y < bottom),
      )
      .map(({ name }) => `${name} at ${rotation} degrees`),
  );

  expect(entering).toEqual([]);
});

test('every category keeps a visible line at every angle', () => {
  ROTATIONS.forEach((rotation) => {
    ring.forEach((category) => {
      const total = categoryLines(category, rotation).reduce((sum, { strength }) => sum + strength, 0);
      expect(total).toBeGreaterThan(0.95);
    });
  });
});
