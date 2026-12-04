import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  SCROLL_DURATION,
  SCROLL_EASE,
  SCROLL_VIEWPORT,
  SCROLL_Y_OFFSET,
} from './motionConfig';

/**
 * ButtonReveal — Uniform CTA button entrance on scroll.
 */
export const ButtonReveal = ({
  children,
  className = '',
  delay = 0.12,
  duration = SCROLL_DURATION,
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

  if (prefersReducedMotion) {
    return (
      <div ref={containerRef} className={`inline-block ${className}`} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={containerRef}
      className={`inline-block ${className}`}
      initial={{ opacity: 0, y: SCROLL_Y_OFFSET }}
      animate={
        isVisible
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: SCROLL_Y_OFFSET }
      }
      transition={{
        duration,
        delay: isVisible ? delay : 0,
        ease: SCROLL_EASE,
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default ButtonReveal;
