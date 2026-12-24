import type { IconType } from 'react-icons';
import {
  AiFillApi,
  AiFillDatabase,
  AiFillGithub,
  AiOutlineConsoleSql,
  AiOutlineDesktop,
} from 'react-icons/ai';
import {
  BsFileEarmarkCode,
  BsFillCloudCheckFill,
  BsPlugin,
  BsRobot,
  BsTools,
} from 'react-icons/bs';
import { CgWebsite } from 'react-icons/cg';
import {
  FaAws,
  FaDocker,
  FaJava,
  FaNodeJs,
  FaReact,
  FaSourcetree,
  FaWpforms,
} from 'react-icons/fa';
import { GiSkills } from 'react-icons/gi';
import { IoExtensionPuzzleOutline, IoHomeOutline, IoLogoJavascript } from 'react-icons/io5';
import { MdLanguage, MdMobileFriendly } from 'react-icons/md';
import {
  SiAngular,
  SiAnthropic,
  SiDart,
  SiDotnet,
  SiFlutter,
  SiFormstack,
  SiGooglegemini,
  SiJenkins,
  SiJirasoftware,
  SiMongodb,
  SiOpenai,
  SiSpringboot,
  SiTypescript,
} from 'react-icons/si';
import { TbBrandAngular } from 'react-icons/tb';

// Add an icon here when data refers to it by name. Unknown names show the home icon.
export const icons: Partial<Record<string, IconType>> = {
  AiFillApi,
  AiFillDatabase,
  AiFillGithub,
  AiOutlineConsoleSql,
  AiOutlineDesktop,
  BsFileEarmarkCode,
  BsFillCloudCheckFill,
  BsPlugin,
  BsRobot,
  BsTools,
  CgWebsite,
  FaAws,
  FaDocker,
  FaJava,
  FaNodeJs,
  FaReact,
  FaSourcetree,
  FaWpforms,
  GiSkills,
  IoExtensionPuzzleOutline,
  IoLogoJavascript,
  MdLanguage,
  MdMobileFriendly,
  SiAngular,
  SiAnthropic,
  SiDart,
  SiDotnet,
  SiFlutter,
  SiFormstack,
  SiGooglegemini,
  SiJenkins,
  SiJirasoftware,
  SiMongodb,
  SiOpenai,
  SiSpringboot,
  SiTypescript,
  TbBrandAngular,
};

const DynamicIcon = ({ name }: { name: string }) => {
  const IconComponent = icons[name] ?? IoHomeOutline;

  return <IconComponent />;
};

export default DynamicIcon;
