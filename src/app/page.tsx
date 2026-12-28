import { AboutSection, PhoneEducation } from '@/features/about';
import { ContactBar } from '@/features/contact';
import { JourneySection } from '@/features/journey';
import { ProjectsSection } from '@/features/projects';
import { VideosSection } from '@/features/videos';
import { getVideos } from '@/lib/youtube';

/** The whole site is this one page. The order matches data/sections.ts. */
export default async function Page() {
  const videos = await getVideos();

  return (
    <>
      <main>
        <AboutSection />
        <JourneySection />
        <ProjectsSection />
        <VideosSection videos={videos} />
        <PhoneEducation />
      </main>
      <ContactBar renderedYear={new Date().getFullYear()} />
    </>
  );
}
