import { useCallback } from 'react';
import { useAnimationControls, useReducedMotion } from 'framer-motion';

/** ±6px, 3 cycles, 300ms. No-op under reduced motion. */
export function useShake() {
  const controls = useAnimationControls();
  const reduce = useReducedMotion();
  const shake = useCallback(() => {
    if (reduce) return;
    void controls.start({ x: [0, -6, 6, -6, 6, -6, 6, 0], transition: { duration: 0.3, ease: 'linear' } });
  }, [controls, reduce]);
  return [controls, shake] as const;
}
