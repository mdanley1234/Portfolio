'use client';

import { useEffect, useId, useState, useSyncExternalStore, type RefObject } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

const isDocumentVisible = () => document.visibilityState === 'visible';
const serverVisibility = () => false;
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
const prefersReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;
const serverReducedMotion = () => true;

const CURTAINS = [
  'M 112 -120 C 360 60 58 180 216 356 S 58 626 208 802 S 286 1040 132 1140 L -180 1140 L -180 -120 Z',
  'M 188 -120 C 34 88 340 234 152 432 S 342 684 160 870 S 82 1070 224 1140 L -180 1140 L -180 -120 Z',
  'M 62 -120 C 270 120 84 290 270 474 S 80 736 244 924 S 198 1080 108 1140 L -180 1140 L -180 -120 Z',
];

/** Viewport-sized light curtains, confined to the experience section's margins. */
export default function ExperienceAurora({
  sectionRef,
}: {
  sectionRef: RefObject<HTMLElement | null>;
}) {
  const id = useId().replace(/:/g, '');
  const inView = useInView(sectionRef);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, serverReducedMotion);
  const visible = useSyncExternalStore(subscribeVisibility, isDocumentVisible, serverVisibility);
  const [size, setSize] = useState({ section: 0, viewport: 0 });
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const measure = () => setSize({ section: section.offsetHeight, viewport: window.innerHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    window.addEventListener('resize', measure);
    measure();
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, [sectionRef]);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: entranceProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start start'],
  });
  const { scrollYProgress: exitProgress } = useScroll({
    target: sectionRef,
    offset: ['end 180%', 'end end'],
  });
  // A viewport-length entrance avoids tying the reveal to the long role list.
  // Damping also softens trackpad/wheel steps without delaying the actual page.
  const entrance = useSpring(entranceProgress, { stiffness: 90, damping: 26, mass: 0.5 });
  const travel = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.5 });
  const departure = useSpring(exitProgress, { stiffness: 90, damping: 26, mass: 0.5 });
  const reveal = useTransform(entrance, [0, 0.12, 0.4, 0.65], [0, 0.35, 0.9, 1]);
  const opacity = reveal;
  const x = useTransform(() => -100 * (1 - entrance.get()));
  // Progress spans section height + viewport height: convert it back to pixels
  // so every 200px of page scrolling moves the light 100px, at any screen size.
  const y = useTransform(() => (size.viewport - travel.get() * (size.section + size.viewport)) * 0.5);
  const rotate = useTransform(() => -16 * (1 - entrance.get()) + 16 * departure.get());

  return (
    <motion.div
      aria-hidden="true"
      className="experience-aurora"
      data-running={inView && visible ? 'true' : 'false'}
      style={{ opacity }}
    >
      <div className="experience-aurora-viewport">
        {['left', 'right'].map((side) => {
          const gradient = `${id}-${side}-light`;
          const blur = `${id}-${side}-blur`;
          return (
            <div key={side} className={`experience-aurora-side experience-aurora-side--${side}`}>
              <motion.div className="experience-aurora-field" style={{
                height: !reducedMotion && size.viewport ? size.section * 0.5 + size.viewport * 1.6 : '140%',
                ...(reducedMotion ? { x: 0, y: 0, rotate: 0 } : { x, y, rotate }),
              }}>
              <svg viewBox="0 0 480 1000" preserveAspectRatio="none" focusable="false">
                <defs>
                  <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6111dd" stopOpacity="0" />
                    <stop offset="26%" stopColor="#6111dd" stopOpacity="0.18" />
                    <stop offset="57%" stopColor="#6111dd" stopOpacity="0.78" />
                    <stop offset="76%" stopColor="#7c3df0" stopOpacity="0.95" />
                    <stop offset="91%" stopColor="#a982f7" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#6111dd" stopOpacity="0" />
                  </linearGradient>
                  <filter id={blur} x="-50%" y="-30%" width="200%" height="160%" colorInterpolationFilters="sRGB">
                    <feGaussianBlur stdDeviation="16" />
                  </filter>
                </defs>
                <g filter={`url(#${blur})`}>
                  {CURTAINS.map((path, index) => (
                    <path
                      key={path}
                      d={path}
                      fill={`url(#${gradient})`}
                      className={`experience-aurora-curtain experience-aurora-curtain--${index + 1}`}
                    />
                  ))}
                </g>
              </svg>
              </motion.div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
