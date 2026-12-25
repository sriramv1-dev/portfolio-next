import { ContactSection } from '@/features/contact';
import { ExperienceSection } from '@/features/experience';
import HomeSection from '@/features/home/HomeSection';
import { ProjectsSection } from '@/features/projects';
import { SkillsView } from '@/features/skills';
import { getVideos } from '@/lib/youtube';

/** The whole site is this one page. The order matches data/sections.ts. */
export default async function Page() {
  const videos = await getVideos();

  return (
    <main>
      <HomeSection />
      <ExperienceSection />
      <SkillsView />
      <ProjectsSection videos={videos} />
      <ContactSection />
    </main>
  );
}
