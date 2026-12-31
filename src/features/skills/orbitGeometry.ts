// Positions for SkillsOrbit, and the lines the web wheel shares with it, in SVG units with the ring's center at 0,0.
// Pure functions only, so the no-crossing rules can be tested without a browser.

export type Point = [x: number, y: number];

/** Which way round the figure a line goes: 1 is right, -1 is left. */
export type Side = 1 | -1;
export const SIDES: Side[] = [1, -1];

export interface OrbitCategory {
  name: string;
  /** Angle of each skill on the ring, in radians, before any rotation. */
  skillAngles: number[];
  middleAngle: number;
  labelWidth: number;
}

export interface CategoryLine {
  side: Side;
  /** 0 to 1. Fades one side out and the other in as a name passes under the figure. */
  strength: number;
  points: Point[];
}

export const RING_RADIUS = 300;

/** The figure below the head, where the category lines start. No line may enter it. */
export const FIGURE_BODY = { left: -115, right: 115, top: -60, bottom: 129 };

const FIGURE_CENTER: Point = [0, 10];
const RADIANS = Math.PI / 180;
const LABEL_LETTER_WIDTH = 9.9;
// Wider than 10 degrees, and lines to neighbouring names cross at the bottom.
const FADE_DEGREES = 8;

export const toRadians = (degrees: number) => degrees * RADIANS;
export const toDegrees = (radians: number) => radians / RADIANS;

export function pointOnCircle(radius: number, angle: number): Point {
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}

/** Spreads the skills evenly round the ring, with a gap between categories. */
export function layOutRing(categories: { name: string; skillCount: number }[]): OrbitCategory[] {
  const gap = 1.5;
  const slots = categories.reduce((total, { skillCount }) => total + skillCount + gap, 0);
  const step = (2 * Math.PI) / slots;
  let slot = 0;

  return categories.map(({ name, skillCount }) => {
    const first = -Math.PI / 2 + step * (slot + gap / 2);
    slot += skillCount + gap;
    return {
      name,
      skillAngles: Array.from({ length: skillCount }, (_, i) => first + step * i),
      middleAngle: first + (step * (skillCount - 1)) / 2,
      labelWidth: name.length * LABEL_LETTER_WIDTH,
    };
  });
}

export function ringArcPath({ skillAngles }: OrbitCategory): string {
  const first = skillAngles[0];
  const last = skillAngles[skillAngles.length - 1];
  const largeArc = last - first > Math.PI ? 1 : 0;
  return `M${formatPoint(pointOnCircle(RING_RADIUS, first))}A${RING_RADIUS} ${RING_RADIUS} 0 ${largeArc} 1 ${formatPoint(pointOnCircle(RING_RADIUS, last))}`;
}

/** The center of a category's name, just inside the ring. */
export function labelCenter({ middleAngle, labelWidth }: OrbitCategory, rotation: number): Point {
  const angle = middleAngle + toRadians(rotation);
  const inset =
    15 + (Math.abs(Math.cos(angle)) * labelWidth) / 2 + Math.abs(Math.sin(angle)) * 10;
  return pointOnCircle(RING_RADIUS - inset, angle);
}

/** The lines from the head to a category's name: one, or two while it fades between sides. */
export function categoryLines(category: OrbitCategory, rotation: number): CategoryLine[] {
  const [x, y] = labelCenter(category, rotation);
  const dx = x - FIGURE_CENTER[0];
  const dy = y - FIGURE_CENTER[1];
  const distance = Math.hypot(dx, dy);

  // Stop short of the name.
  const gap = Math.min(category.labelWidth / 2 + 6, 14 / Math.max(0.05, Math.abs(dy / distance)));
  const end: Point = [x - (dx / distance) * gap, y - (dy / distance) * gap];

  const degreesFromTop = toDegrees(Math.atan2(dx, -dy));
  const nearSide: Side = degreesFromTop >= 0 ? 1 : -1;
  const lean = Math.min(1, (180 - Math.abs(degreesFromTop)) / FADE_DEGREES);

  return SIDES.map((side) => ({
    side,
    strength: side === nearSide ? 0.5 + lean / 2 : 0.5 - lean / 2,
  }))
    .filter(({ strength }) => strength >= 0.02)
    .map(({ side, strength }) => ({
      side,
      strength,
      points: curledLine(end, side),
    }));
}

/** A curled line from the head to `end`, passing the figure on one side. */
export function curledLine(end: Point, side: Side): Point[] {
  return addCurl(smooth(routeAroundFigure(end, side)), side);
}

export function linePath(points: Point[]): string {
  return points.map((point, i) => (i ? 'L' : 'M') + formatPoint(point)).join('');
}

export function formatPoint([x, y]: Point): string {
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}

/** Leaves the head, circles the figure at a safe distance, then spirals out to `end`. */
function routeAroundFigure(end: Point, side: Side): Point[] {
  const dx = end[0] - FIGURE_CENTER[0];
  const dy = end[1] - FIGURE_CENTER[1];
  const endRadius = Math.hypot(dx, dy);
  // Clockwise degrees from the top on the right, counterclockwise on the left.
  const endDegrees = (toDegrees(Math.atan2(dx, -dy)) * side + 360) % 360;
  const cappedDegrees = Math.min(endDegrees, 180);

  // Lines that travel further leave from lower on the head, which keeps them in order.
  const headAngle = toRadians(8 + (82 * cappedDegrees) / 180);
  const start: Point = [-8 + side * 31 * Math.sin(headAngle), -66 - 40 * Math.cos(headAngle)];

  const travel = Math.min(endDegrees, 360 - endDegrees) / 180;
  const startDegrees = Math.min(Math.min(1 + 17 * travel, endDegrees) + 12, endDegrees * 0.6);
  const innerRadius = 134 + 34 * (1 - cappedDegrees / 180);
  const count = Math.max(3, Math.ceil((endDegrees - startDegrees) / 14));

  const around = Array.from({ length: count }, (_, i): Point => {
    const progress = i / count;
    const angle = toRadians(startDegrees + (endDegrees - startDegrees) * progress) * side;
    const radius = innerRadius + (endRadius - innerRadius) * progress ** 3.2;
    return [
      FIGURE_CENTER[0] + radius * Math.sin(angle),
      FIGURE_CENTER[1] - radius * Math.cos(angle),
    ];
  });

  return [start, ...around, end];
}

/** A Catmull-Rom curve through `corners`, as points at most 2.5 units apart. */
function smooth(corners: Point[]): Point[] {
  const samplesPerCorner = 14;
  const curve: Point[] = [];

  for (let i = 0; i < corners.length - 1; i++) {
    const current = corners[i];
    const next = corners[i + 1];
    const before = corners[i - 1] ?? current;
    const after = corners[i + 2] ?? next;
    for (let sample = 0; sample < samplesPerCorner; sample++) {
      const t = sample / samplesPerCorner;
      const along = (axis: 0 | 1) => catmullRom(before[axis], current[axis], next[axis], after[axis], t);
      curve.push([along(0), along(1)]);
    }
  }
  curve.push(corners[corners.length - 1]);

  return curve.flatMap((point, i) => {
    if (i === 0) return [point];
    const [fromX, fromY] = curve[i - 1];
    const dx = point[0] - fromX;
    const dy = point[1] - fromY;
    const pieces = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2.5));
    return Array.from({ length: pieces }, (_, piece): Point => {
      const progress = (piece + 1) / pieces;
      return [fromX + dx * progress, fromY + dy * progress];
    });
  });
}

function catmullRom(before: number, from: number, to: number, after: number, t: number): number {
  return (
    0.5 *
    (2 * from +
      (to - before) * t +
      (2 * before - 5 * from + 4 * to - after) * t ** 2 +
      (3 * from - before - 3 * to + after) * t ** 3)
  );
}

/** Adds the small loops near the end of the line. */
function addCurl(points: Point[], side: Side): Point[] {
  const loopLength = 20;
  const loopSize = 5;

  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [fromX, fromY] = points[i - 1];
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - fromX, points[i][1] - fromY));
  }
  const total = lengths[lengths.length - 1];
  const curlLength = Math.min(loopLength * 2.2, total * 0.3);
  const curlStart = total - curlLength - 10;

  return points.map((point, i): Point => {
    const progress = (lengths[i] - curlStart) / curlLength;
    if (progress <= 0 || progress >= 1) return point;

    const ahead = points[Math.min(i + 2, points.length - 1)];
    const behind = points[Math.max(i - 2, 0)];
    const span = Math.hypot(ahead[0] - behind[0], ahead[1] - behind[1]) || 1;
    const tangentX = (ahead[0] - behind[0]) / span;
    const tangentY = (ahead[1] - behind[1]) / span;

    // Grows from nothing and shrinks back, so the curl joins the line smoothly.
    const size = loopSize * Math.min(1, Math.sin(Math.PI * progress) * 2.2);
    const turn = (2 * Math.PI * (lengths[i] - curlStart)) / loopLength;
    const along = -Math.sin(turn);
    const across = -side * (1 - Math.cos(turn)) * 0.8;

    return [
      point[0] + size * (along * tangentX - across * tangentY),
      point[1] + size * (along * tangentY + across * tangentX),
    ];
  });
}
