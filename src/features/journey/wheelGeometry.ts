// Positions for the web wheel, in SVG units with its center at 0,0. No DOM access.
import { skillCategories } from '@/data/skills';
import {
  curledLine,
  formatPoint,
  layOutRing,
  pointOnCircle,
  skillNames,
  toRadians,
  type OrbitCategory,
  type Point,
} from '@/features/skills';
import { jobs } from './journey';

/** The wheel fills a square with this distance from its center to each side. */
export const WHEEL_RADIUS = 462;

/**
 * Where names would be under 11px, everything inside the names shrinks to make room for larger ones.
 * wheel.module.css has the same query, and --inner, which is `inner` here. Change them together.
 */
export const COMPACT = '(max-height: 834px), (max-width: 1299px)';

export interface WheelSize {
  /** Size of the companies and the character, compared with the full wheel. */
  inner: number;
  fontSize: number;
  /** Diameter of the round chip each skill logo sits in, and the size of the logo. */
  chipSize: number;
  iconSize: number;
  /** Radius of the chips, of the start of the names and of the inside of the bands. */
  chips: number;
  names: number;
  bandInside: number;
}

/** The chips are 16px, and the logos 10px, at 1440x900. */
export const FULL_SIZE: WheelSize = {
  inner: 1,
  fontSize: 14,
  chipSize: 18.6,
  iconSize: 11.6,
  chips: 267.5,
  names: 278,
  bandInside: 246,
};
/** Smaller chips, because the larger names push them onto a smaller circle. */
export const COMPACT_SIZE: WheelSize = {
  inner: 0.9,
  fontSize: 17,
  chipSize: 16.5,
  iconSize: 10.3,
  chips: 237.5,
  names: 247,
  bandInside: 221,
};

export const BAND_OUTSIDE = 426;
const BRACKET_RADIUS = 430;
// The category names share one radius. Their baseline is further out where they are turned round.
const LABEL_BASELINE = 443;
const TURNED_LABEL_BASELINE = 457;

/** Far enough in that the skill logos turning past never touch a company logo. */
export const COMPANY_RADIUS = 176;
export const COMPANY_SIZE = 92;
/** The drawing, compared with its size in SkillsOrbit, whose lines are used for the wires. */
export const FIGURE_SCALE = 0.79;

export const wheelRing = layOutRing(
  skillCategories.map(({ name }, i) => ({ name, skillCount: skillNames[i].length })),
);
const [firstAngle, secondAngle] = wheelRing[0].skillAngles;
// A band reaches past its first and last skill, and leaves a gap before the next one.
const BAND_MARGIN = (secondAngle - firstAngle) * 0.7;

function bandAngles({ skillAngles }: OrbitCategory) {
  const from = skillAngles[0] - BAND_MARGIN;
  const to = skillAngles[skillAngles.length - 1] + BAND_MARGIN;
  return { from, to, largeArc: to - from > Math.PI ? 1 : 0 };
}

const at = (radius: number, angle: number) => formatPoint(pointOnCircle(radius, angle));
const arcTo = (radius: number, largeArc: number, sweep: number, angle: number) =>
  `A${radius} ${radius} 0 ${largeArc} ${sweep} ${at(radius, angle)}`;

export function bandPath(category: OrbitCategory, inside: number): string {
  const { from, to, largeArc } = bandAngles(category);
  return `M${at(inside, from)}L${at(BAND_OUTSIDE, from)}${arcTo(BAND_OUTSIDE, largeArc, 1, to)}L${at(inside, to)}${arcTo(inside, largeArc, 0, from)}Z`;
}

/** Where the pointer finds a skill. It reaches the ones beside it, so moving between them never lands on nothing. */
export function skillArea({ chips, chipSize }: WheelSize): string {
  const inside = chips - chipSize / 2;
  const slope = Math.tan((secondAngle - firstAngle) / 2);
  const [near, far] = [inside * slope, BAND_OUTSIDE * slope].map((half) => half.toFixed(2));
  return `M${inside} -${near}L${BAND_OUTSIDE} -${far}V${far}L${inside} ${near}Z`;
}

export function bracketPath(category: OrbitCategory): string {
  const { from, to, largeArc } = bandAngles(category);
  return `M${at(BRACKET_RADIUS, from)}${arcTo(BRACKET_RADIUS, largeArc, 1, to)}`;
}

/** Skill names on the left half are turned round, so they never read upside down. */
export function isNameTurned(angle: number, rotation: number): boolean {
  return Math.cos(angle + toRadians(rotation)) < 0;
}

/** Category names in the lower part are turned round. */
export function isLabelTurned({ middleAngle }: OrbitCategory, rotation: number): boolean {
  return Math.sin(middleAngle + toRadians(rotation)) > 0.2;
}

/** The curve a category's name is written along. */
export function labelPath({ middleAngle }: OrbitCategory, isTurned: boolean): string {
  const reach = isTurned ? -toRadians(25) : toRadians(25);
  const radius = isTurned ? TURNED_LABEL_BASELINE : LABEL_BASELINE;
  return `M${at(radius, middleAngle - reach)}${arcTo(radius, 0, isTurned ? 0 : 1, middleAngle + reach)}`;
}

export interface WheelCompany {
  id: number;
  /** Direction from the center. */
  direction: Point;
  /** The wire from the head, in SkillsOrbit's units. Draw it at FIGURE_SCALE. */
  wire: Point[];
}

/** The newest job at the top, then the others from the oldest, clockwise. */
export const wheelCompanies: WheelCompany[] = [jobs[jobs.length - 1], ...jobs.slice(0, -1)].map(({ id }, i) => {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / jobs.length;
  const end = pointOnCircle((COMPANY_RADIUS - COMPANY_SIZE / 2) / FIGURE_SCALE, angle);
  return { id, direction: pointOnCircle(1, angle), wire: curledLine(end, end[0] < -1 ? -1 : 1) };
});
