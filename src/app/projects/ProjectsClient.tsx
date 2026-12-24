'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoArrowBackOutline, IoChevronForwardOutline } from 'react-icons/io5';
import Image from 'next/image';
import { ProjectCard } from '@/features/projects';
import { Project, ProjectsData } from '@/data/projects';

type SectionId = 'web' | 'video';

interface ProjectsClientProps {
  projects: ProjectsData;
}

export default function ProjectsClient({ projects }: ProjectsClientProps) {
  const [expandedSection, setExpandedSection] = useState<SectionId | null>(null);
  // Focus returns to this stack when the visitor comes back to the overview.
  const [lastOpenedSection, setLastOpenedSection] = useState<SectionId | null>(null);

  const openSection = (id: SectionId) => {
    setLastOpenedSection(id);
    setExpandedSection(id);
  };

  const sections = useMemo<{ id: SectionId; title: string; projects: Project[]; isVideo: boolean }[]>(() => [
    { id: 'web', title: 'Web Applications', projects: projects.web, isVideo: false },
    { id: 'video', title: 'Video Content', projects: projects.video, isVideo: true },
  ], [projects]);

  return (
    <div className="container projects-page">
      <div className="text-zone">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Projects
        </motion.h1>
        {expandedSection && (
          <motion.button 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="back-button"
            autoFocus
            onClick={() => setExpandedSection(null)}
          >
            <IoArrowBackOutline /> Back to Overview
          </motion.button>
        )}
      </div>

      <div className="projects-container">
        <AnimatePresence mode="wait">
          {!expandedSection ? (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="overview-stacks"
              style={{ display: 'flex', gap: '40px', justifyContent: 'center', flexWrap: 'wrap'}}
            >
              {sections.map((section) => (
                <div key={section.id} className="category-stack-wrapper">
                  <div className="stack-container">
                    {section.projects.slice(0, 3).map((project, idx) => (
                      <div key={project.url + idx} className="stacked-card">
                        <Image 
                          src={project.image} 
                          alt={project.title} 
                          fill 
                          className="object-cover"
                        />
                      </div>
                    ))}
                    <div className="stack-overlay">
                      <div className="overlay-content">
                        <h2>
                          <button
                            type="button"
                            className="stack-button"
                            onClick={() => openSection(section.id)}
                            autoFocus={section.id === lastOpenedSection}
                          >
                            {section.title}
                          </button>
                        </h2>
                        <div className="view-all-hint">
                          <span>View All ({section.projects.length})</span>
                          <IoChevronForwardOutline />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="gallery"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="expanded-gallery"
            >
              <div className="projects-grid">
                {sections.find(s => s.id === expandedSection)?.projects.map((project) => (
                  <div key={project.url} className="project-card-wrapper">
                    <ProjectCard 
                      {...project} 
                      isVideo={expandedSection === 'video'} 
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
