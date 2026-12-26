import { AboutSection } from '@/features/about';
import { JourneyProvider, JourneySection } from '@/features/journey';
import { ProjectsSection } from '@/features/projects';
import { getVideos } from '@/lib/youtube';

/** The whole site is this one page. The order matches data/sections.ts. */
export default async function Page() {
  const videos = await getVideos();

  return (
    <main>
      <JourneyProvider>
        <AboutSection />
        <JourneySection />
      </JourneyProvider>
      <ProjectsSection videos={videos} renderedYear={new Date().getFullYear()} />
    </main>
  );
}
