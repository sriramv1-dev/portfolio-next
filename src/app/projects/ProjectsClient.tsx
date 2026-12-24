'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoArrowBackOutline, IoChevronForwardOutline } from 'react-icons/io5';
import Image from 'next/image';
import { EngineeringProjectCard, ProjectCard } from '@/features/projects';
import { ProjectsData } from '@/data/projects';

interface ProjectsClientProps {
  projects: ProjectsData;
}

export default function ProjectsClient({ projects }: ProjectsClientProps) {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  // Focus returns to the stack when the visitor comes back from the gallery.
  const [hasOpenedGallery, setHasOpenedGallery] = useState(false);

  const openGallery = () => {
    setHasOpenedGallery(true);
    setIsGalleryOpen(true);
  };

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
      </div>

      <div className="projects-container">
        <section className="projects-section" aria-labelledby="engineering-heading">
          <h2 id="engineering-heading">Engineering</h2>
          <div className="engineering-grid">
            {projects.engineering.map((project) => (
              <EngineeringProjectCard key={project.repoUrl} {...project} />
            ))}
          </div>
        </section>

        <section className="projects-section" aria-labelledby="videos-heading">
          <h2 id="videos-heading">Videos</h2>
          {isGalleryOpen && (
            <motion.button
              type="button"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="back-button"
              autoFocus
              onClick={() => setIsGalleryOpen(false)}
            >
              <IoArrowBackOutline /> Back to Overview
            </motion.button>
          )}
          <AnimatePresence mode="wait">
            {!isGalleryOpen ? (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="category-stack-wrapper"
              >
                <div className="stack-container">
                  {projects.video.slice(0, 3).map((project) => (
                    <div key={project.url} className="stacked-card">
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        sizes="290px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                  <div className="stack-overlay">
                    <div className="overlay-content">
                      <h3>
                        <button
                          type="button"
                          className="stack-button"
                          onClick={openGallery}
                          autoFocus={hasOpenedGallery}
                        >
                          Video Content
                        </button>
                      </h3>
                      <div className="view-all-hint">
                        <span>View All ({projects.video.length})</span>
                        <IoChevronForwardOutline />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="gallery"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="projects-grid">
                  {projects.video.map((project) => (
                    <div key={project.url} className="project-card-wrapper">
                      <ProjectCard {...project} />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
