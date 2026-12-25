'use client';

import { useState } from 'react';
import ConnectActions from '@/components/ConnectActions';
import Section from '@/components/Section';
import TabList, { panelProps } from '@/components/TabList';
import viewTabs from '@/components/viewTabs.module.css';
import { projectsData, type VideoProject } from '@/data/projects';
import { useCurrentYear } from '@/hooks/useCurrentYear';
import EngineeringProjectCard from './EngineeringProjectCard';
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

  return (
    <Section
      id="projects"
      controls={
        <TabList
          label="Project type"
          idPrefix="projects"
          className={viewTabs.tabs}
          tabs={TABS}
          selected={selected}
          onSelect={setSelected}
        />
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
        <div className={styles.videos}>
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
