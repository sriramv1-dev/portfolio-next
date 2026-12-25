'use client';

import { useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import ConnectActions from '@/components/ConnectActions';
import Section from '@/components/Section';
import TabList, { panelProps } from '@/components/TabList';
import viewTabs from '@/components/viewTabs.module.css';
import { projectsData, type VideoProject } from '@/data/projects';
import { useCurrentYear } from '@/hooks/useCurrentYear';
import EngineeringProjectCard from './EngineeringProjectCard';
import { useShelf } from './useShelf';
import VideoCard from './VideoCard';
import styles from './projectsSection.module.css';

const TABS = [
  { id: 'engineering', content: 'Engineering' },
  { id: 'videos', content: 'Videos' },
] as const;

interface ProjectsSectionProps {
  videos: VideoProject[];
  /** The year when the page was rendered. */
  renderedYear: number;
}

export default function ProjectsSection({ videos, renderedYear }: ProjectsSectionProps) {
  const year = useCurrentYear(renderedYear);
  const [selected, setSelected] = useState<(typeof TABS)[number]['id']>('engineering');
  const { rowRef, isAtStart, isAtEnd, move } = useShelf(selected === 'videos');

  return (
    <Section
      id="projects"
      controls={
        <>
          <TabList
            label="Project type"
            idPrefix="projects"
            className={viewTabs.tabs}
            tabs={TABS}
            selected={selected}
            onSelect={setSelected}
          />
          {selected === 'videos' && (
            // aria-disabled, not disabled, so a button keeps the focus when it reaches the end
            <div className={styles.arrows}>
              <button
                type="button"
                aria-label="Previous videos"
                aria-disabled={isAtStart}
                onClick={() => !isAtStart && move(-1)}
              >
                <FaChevronLeft aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next videos"
                aria-disabled={isAtEnd}
                onClick={() => !isAtEnd && move(1)}
              >
                <FaChevronRight aria-hidden />
              </button>
            </div>
          )}
        </>
      }
    >
      <div {...panelProps('projects', 'engineering', selected)}>
        <div className={styles.engineering}>
          {projectsData.engineering.map((project) => (
            <EngineeringProjectCard key={project.repoUrl} {...project} />
          ))}
        </div>
      </div>
      <div {...panelProps('projects', 'videos', selected)}>
        <div ref={rowRef} className={styles.videos}>
          {videos.map((video) => (
            <VideoCard key={video.url} {...video} />
          ))}
        </div>
      </div>
      <footer className={styles.closing}>
        <p>Open to new opportunities</p>
        <div className={styles.actions}>
          <ConnectActions />
        </div>
        <small>© {year} Sriram Voonna</small>
      </footer>
    </Section>
  );
}
