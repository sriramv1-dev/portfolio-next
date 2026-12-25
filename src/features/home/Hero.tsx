'use client';

import { motion, Variants } from 'framer-motion';
import { HEADLINE } from '@/data/profile';
import { sectionHref } from '@/data/sections';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export default function Hero() {
  return (
    <motion.div
      className="box1"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h3 variants={itemVariants}>Hi.. I am</motion.h3>
      <motion.h1 variants={itemVariants}>Sriram Voonna</motion.h1>
      <motion.h2 variants={itemVariants}>{HEADLINE}</motion.h2>
      <motion.div variants={itemVariants}>
        <a href={sectionHref('contact')} className="flat-button">Contact Me</a>
      </motion.div>
    </motion.div>
  );
}
