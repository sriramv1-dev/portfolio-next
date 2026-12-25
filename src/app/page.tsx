import { AboutSection } from '@/features/about';
import { ExperienceSection } from '@/features/experience';
import { ProjectsSection } from '@/features/projects';
import { SkillSearchProvider, SkillsView } from '@/features/skills';
import { getVideos } from '@/lib/youtube';

/** The whole site is this one page. The order matches data/sections.ts. */
export default async function Page() {
  const videos = await getVideos();

  return (
    <main>
      <SkillSearchProvider>
        <AboutSection />
        <ExperienceSection />
        <SkillsView />
      </SkillSearchProvider>
      <ProjectsSection videos={videos} renderedYear={new Date().getFullYear()} />
    </main>
  );
}
