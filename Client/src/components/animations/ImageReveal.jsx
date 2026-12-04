import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  SCROLL_DURATION,
  SCROLL_EASE,
  SCROLL_VIEWPORT,
  SCROLL_Y_OFFSET,
} from './motionConfig';

/**
 * ImageReveal — Uniform masked image entrance with subtle upward fade.
 */
export const ImageReveal = ({
  children,
  className = '',
  imageClassName = '',
  delay = 0,
  duration = SCROLL_DURATION,
  trigger,
  viewportThreshold = SCROLL_VIEWPORT.amount,
  once = SCROLL_VIEWPORT.once,
  margin = SCROLL_VIEWPORT.margin,
  ...props
}) => {
  const containerRef = useRef(null);
  const inView = useInView(containerRef, {
    once,
    amount: viewportThreshold,
    margin,
  });
  const prefersReducedMotion = useReducedMotion();

  const isVisible = trigger !== undefined ? Boolean(trigger) : inView;

  if (prefersReducedMotion) {
    return (
      <div ref={containerRef} className={`overflow-hidden ${className}`} {...props}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden relative ${className}`}
      {...props}
    >
      <motion.div
        className={`w-full h-full ${imageClassName}`}
        initial={{ opacity: 0, scale: 1.03, y: SCROLL_Y_OFFSET }}
        animate={
          isVisible
            ? { opacity: 1, scale: 1, y: 0 }
            : { opacity: 0, scale: 1.03, y: SCROLL_Y_OFFSET }
        }
        transition={{
          duration,
          delay: isVisible ? delay : 0,
          ease: SCROLL_EASE,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export default ImageReveal;
