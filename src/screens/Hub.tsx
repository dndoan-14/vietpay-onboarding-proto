import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { copy } from '../copy';
import { FramePortal } from '../components/Layout';
import { Button, Header, PointsChip, RewardPill, Screen, Title } from '../components/ui';
import { Check, Lock } from '../components/Icons';
import { useRewardMoment } from '../lib/useRewardMoment';
import { REWARD, doneCount, submitUnlocked, timeLeft, useStore, type TaskId } from '../store';
import s from './Hub.module.css';

const c = copy.hub;
const ORDER: TaskId[] = ['license', 'account', 'submit'];
const ROUTES: Record<TaskId, string> = { license: '/license/capture', account: '/account', submit: '/review' };

export function Hub() {
  const { state } = useStore();
  const navigate = useNavigate();
  const chipRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<Partial<Record<TaskId, HTMLElement | null>>>({});
  const { display, fly, chip } = useRewardMoment(chipRef, cardRefs);

  const done = doneCount(state);
  const unlocked = submitUnlocked(state);
  const isLocked = (id: TaskId) => id === 'submit' && !unlocked;
  const next = ORDER.find((id) => state.tasks[id] === 'todo' && !isLocked(id));

  const cta: TaskId = state.tasks.license !== 'done' ? 'license' : state.tasks.account !== 'done' ? 'account' : 'submit';

  return (
    <Screen grey label={c.title}>
      <Header
        chip={
          <motion.span animate={chip} style={{ display: 'inline-flex' }}>
            <PointsChip ref={chipRef} value={display} total={state.points} />
          </motion.span>
        }
      />

      <Title sub={c.subtitle}>{c.title}</Title>

      <div className={s.progress}>
        <div className={s.progressLabels}>
          <span className={s.progressCount}>{c.progress(done)}</span>
          <span className={s.progressTime}>{timeLeft(state)}</span>
        </div>
        <div
          className={s.bar}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={done}
          aria-label={c.progress(done)}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className={`${s.seg} ${i < done ? s.segOn : ''}`} />
          ))}
        </div>
      </div>

      <ul className={s.tasks}>
        {ORDER.map((id, i) => {
          const task = c.tasks[id];
          const isDone = state.tasks[id] === 'done';
          const locked = isLocked(id);
          const meta = id === 'submit' ? (locked ? c.tasks.submit.metaLocked : c.tasks.submit.meta) : task.meta;
          const cls = [s.card, isDone && s.cardDone, locked && s.cardLocked, id === next && s.cardNext]
            .filter(Boolean)
            .join(' ');
          return (
            <li key={id}>
              <button
                ref={(el) => {
                  cardRefs.current[id] = el;
                }}
                className={cls}
                disabled={isDone || locked}
                onClick={() => navigate(ROUTES[id])}
              >
                <span className={s.num} aria-hidden="true">
                  {isDone ? <Check size={16} strokeWidth={3} /> : locked ? <Lock size={14} /> : i + 1}
                </span>
                <span className={s.text}>
                  <span className={s.cardTitle}>{task.title}</span>
                  <span className={s.meta}>{meta}</span>
                </span>
                {isDone && <span className="sr-only">{c.doneLabel}</span>}
                {locked && <span className="sr-only">{c.lockedLabel}</span>}
                <RewardPill amount={REWARD} earned={isDone} />
              </button>
            </li>
          );
        })}
      </ul>

      <p className={s.note}>
        <strong>{c.prepareLead}</strong>
        {c.prepareBody}
      </p>

      <div className={s.footer}>
        <Button onClick={() => navigate(ROUTES[cta])}>{c.cta[cta]}</Button>
      </div>

      {fly && (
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
      )}
    </Screen>
  );
}
