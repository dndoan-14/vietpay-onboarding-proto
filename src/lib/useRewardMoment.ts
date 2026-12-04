import { useEffect, useRef, useState, type RefObject } from 'react';
import { animate, useAnimationControls, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useFrame, useToast } from '../components/Layout';
import { useStore, type TaskId } from '../store';

type Point = { x: number; y: number };
export type Fly = { from: Point; to: Point; amount: number };

const PUSH_MS = 280; // let the pop transition settle first
const FLY_MS = 600;

/**
 * Hub reward moment: toast → "+100" flies from the card into the chip →
 * chip pops and counts up → confetti. Reduced motion: toast + instant count.
 */
export function useRewardMoment(
  chipRef: RefObject<HTMLElement>,
  cardRefs: RefObject<Partial<Record<TaskId, HTMLElement | null>>>,
  enabled = true,
) {
  const { state, dispatch } = useStore();
  const { frame } = useFrame();
  const toast = useToast();
  const reduce = useReducedMotion();
  const chip = useAnimationControls();
  const reward = state.lastReward;

  const [display, setDisplay] = useState(reward ? state.points - reward.amount : state.points);
  const [fly, setFly] = useState<Fly | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (!busy.current && !reward) setDisplay(state.points);
  }, [state.points, reward]);

  useEffect(() => {
    if (!reward || !enabled) return;
    busy.current = true;
    const from = state.points - reward.amount;
    const to = state.points;
    setDisplay(from);
    toast({ amount: reward.amount, label: reward.label });

    const timers: number[] = [];
    let stopCount: (() => void) | undefined;

    const land = () => {
      setFly(null);
      void chip.start({ scale: [1, 1.15, 1], transition: { duration: 0.35 } });
      stopCount = animate(from, to, {
        duration: 0.5,
        onUpdate: (v) => setDisplay(Math.round(v)),
        onComplete: () => {
          busy.current = false;
          dispatch({ type: 'CLEAR_REWARD' });
        },
      }).stop;
      const el = chipRef.current;
      if (el && !reduce) {
        const r = el.getBoundingClientRect();
        void confetti({
          origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
          particleCount: 36,
          spread: 70,
          startVelocity: 18,
          gravity: 0.9,
          scalar: 0.7,
          ticks: 90,
          zIndex: 100,
          colors: ['#D71920', '#FFC24A', '#1E7F4A', '#111214'],
          disableForReducedMotion: true,
        });
      }
    };

    timers.push(
      window.setTimeout(() => {
        const f = frame.current?.getBoundingClientRect();
        const card = cardRefs.current?.[reward.task]?.getBoundingClientRect();
        const c = chipRef.current?.getBoundingClientRect();
        if (reduce || !f || !card || !c) {
          land();
          return;
        }
        setFly({
          amount: reward.amount,
          from: { x: card.right - 56 - f.left, y: card.top + card.height / 2 - 12 - f.top },
          to: { x: c.left + c.width / 2 - 22 - f.left, y: c.top + c.height / 2 - 12 - f.top },
        });
        timers.push(window.setTimeout(land, FLY_MS));
      }, PUSH_MS),
    );

    return () => {
      timers.forEach(clearTimeout);
      stopCount?.();
      setFly(null);
      busy.current = false;
    };
    // Run once per reward.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reward?.at, enabled]);

  return { display, fly, chip };
}
