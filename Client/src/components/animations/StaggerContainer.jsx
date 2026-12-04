import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  SCROLL_DELAY_CHILDREN,
  SCROLL_DURATION,
  SCROLL_EASE,
  SCROLL_STAGGER,
  SCROLL_VIEWPORT,
  SCROLL_Y_OFFSET,
} from './motionConfig';

/**
 * StaggerContainer & StaggerItem — Uniform staggered reveals for grids and lists on scroll.
 */
export const StaggerContainer = ({
  children,
  className = '',
  staggerDelay = SCROLL_STAGGER,
  delayChildren = SCROLL_DELAY_CHILDREN,
  trigger,
  viewportThreshold = SCROLL_VIEWPORT.amount,
  once = SCROLL_VIEWPORT.once,
  margin = SCROLL_VIEWPORT.margin,
  as: Tag = 'div',
  ...props
}) => {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const inView = useInView(containerRef, {
    once,
    amount: viewportThreshold,
    margin,
  });

  const isVisible = trigger !== undefined ? Boolean(trigger) : inView;
  const Component = motion[Tag] || motion.div;

  if (prefersReducedMotion) {
    const StaticTag = Tag;
    return (
      <StaticTag ref={containerRef} className={className} {...props}>
        {children}
      </StaticTag>
    );
  }

  return (
    <Component
      ref={containerRef}
      className={className}
      initial="hidden"
      animate={isVisible ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      {...props}
    >
      {children}
    </Component>
  );
};

export const StaggerItem = ({
  children,
  className = '',
  yOffset = SCROLL_Y_OFFSET,
  duration = SCROLL_DURATION,
  ease = SCROLL_EASE,
  as: Tag = 'div',
  ...props
}) => {
  const prefersReducedMotion = useReducedMotion();
  const Component = motion[Tag] || motion.div;

  if (prefersReducedMotion) {
    const StaticTag = Tag;
    return (
      <StaticTag className={className} {...props}>
        {children}
      </StaticTag>
    );
  }

  return (
    <Component
      className={className}
      variants={{
        hidden: { opacity: 0, y: yOffset },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration,
            ease,
          },
        },
      }}
      {...props}
    >
      {children}
    </Component>
  );
};

export default StaggerContainer;
