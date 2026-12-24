import { expect, test } from 'vitest';
import { skillsData } from '@/lib/data';
import { icons } from './DynamicIcon';

type Node = { icon?: string; children?: Node[] };

// react-icons has no icon under these names, so they show the home icon.
const NAMES_WITHOUT_AN_ICON = [
  'SiCsharp',
  'SiMicrosoftazure',
  'SiMicrosoftsqlserver',
  'SiOracle',
  'SiVisualstudio',
  'SiVisualstudiocode',
  'SiXamarin',
];

const iconNames = (node: Node): string[] => [
  ...(node.icon ? [node.icon] : []),
  ...(node.children ?? []).flatMap(iconNames),
];

test('every icon named in the skills data is in the icon map', () => {
  const missing = iconNames(skillsData).filter((name) => !icons[name]);

  expect(missing.sort()).toEqual(NAMES_WITHOUT_AN_ICON);
});
