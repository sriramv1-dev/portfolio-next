import { ContactSection } from '@/features/contact';
import { ExperienceSection } from '@/features/experience';
import HomeSection from '@/features/home/HomeSection';
import { ProjectsSection } from '@/features/projects';
import { SkillsView } from '@/features/skills';

/** The whole site is this one page. The order matches data/sections.ts. */
export default function Page() {
  return (
    <main>
      <HomeSection />
      <ExperienceSection />
      <SkillsView />
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}
