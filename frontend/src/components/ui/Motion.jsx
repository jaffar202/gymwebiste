import React from 'react';
import { motion } from 'framer-motion';

const CLEAN_EASE = [0.22, 1, 0.36, 1];

/**
 * Scroll-triggered section reveal
 */
export function RevealSection({ children, delay = 0, y = 16, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: CLEAN_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered grid container & item for cards
 */
export function StaggerGrid({ children, className = '', stagger = 0.04 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.4, ease: CLEAN_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Clean surface card wrapper (no 3D tilt or glowing cursor spotlight)
 */
export function TiltCard3D({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}
