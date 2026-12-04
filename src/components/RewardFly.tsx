import { motion } from 'framer-motion';
import { copy } from '../copy';
import type { Fly } from '../lib/useRewardMoment';
import { FramePortal } from './Layout';
import s from './RewardFly.module.css';

/** The "+100" chip that arcs from the completed item into the points chip. */
export function RewardFly({ fly }: { fly: Fly | null }) {
  if (!fly) return null;
  return (
    <FramePortal>
      <motion.span
        className={s.fly}
        aria-hidden="true"
        initial={{ x: fly.from.x, y: fly.from.y, scale: 1, opacity: 1 }}
        animate={{
          x: [fly.from.x, fly.from.x + (fly.to.x - fly.from.x) * 0.25, fly.to.x],
          y: [fly.from.y, fly.from.y - (fly.from.y - fly.to.y) * 0.8, fly.to.y],
          scale: [1, 1.15, 0.7],
          opacity: [1, 1, 0.4],
        }}
        transition={{ duration: 0.6, ease: 'easeInOut', times: [0, 0.55, 1] }}
      >
        {copy.reward.fly(fly.amount)}
      </motion.span>
    </FramePortal>
  );
}
