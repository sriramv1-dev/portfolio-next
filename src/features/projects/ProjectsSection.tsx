import Section from '@/components/Section';
import { projectsData } from '@/data/projects';
import EngineeringProjectCard from './EngineeringProjectCard';
import styles from './projectsSection.module.css';

export default function ProjectsSection() {
  return (
    <Section id="projects">
      <div className={styles.projects}>
        {projectsData.engineering.map((project) => (
          <EngineeringProjectCard key={project.repoUrl} {...project} />
        ))}
      </div>
    </Section>
  );
}
