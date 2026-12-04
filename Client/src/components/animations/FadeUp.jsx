import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  SCROLL_DURATION,
  SCROLL_EASE,
  SCROLL_VIEWPORT,
  SCROLL_Y_OFFSET,
} from './motionConfig';

/**
 * FadeUp — Uniform upward translation + opacity fade on scroll.
 */
export const FadeUp = ({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  duration = SCROLL_DURATION,
  yOffset = SCROLL_Y_OFFSET,
  ease = SCROLL_EASE,
  trigger,
  viewportThreshold = SCROLL_VIEWPORT.amount,
  once = SCROLL_VIEWPORT.once,
  margin = SCROLL_VIEWPORT.margin,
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
      initial={{ opacity: 0, y: yOffset }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      transition={{
        duration,
        delay: isVisible ? delay : 0,
        ease,
      }}
      {...props}
    >
      {children}
    </Component>
  );
};

export default FadeUp;
