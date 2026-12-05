import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { copy } from '../copy';
import { RewardFly } from '../components/RewardFly';
import { Button, Header, PointsChip, RewardPill, Screen, Title } from '../components/ui';
import { Check, Lock } from '../components/Icons';
import { useRewardMoment } from '../lib/useRewardMoment';
import { REWARD, doneCount, submitUnlocked, timeLeft, useStore, type TaskId } from '../store';
import s from './Hub.module.css';

const c = copy.hub;
const ORDER: TaskId[] = ['license', 'account', 'submit'];
const ROUTES: Record<TaskId, string> = { license: '/license/capture', account: '/account', submit: '/review' };

export function Hub() {
  const { state, dispatch } = useStore();
  // Pulse the Next card once on the first hub visit. Reset clears the flag,
  // which replays it (even if the hub is already on screen).
  const [pulseRun, setPulseRun] = useState(0);
  useEffect(() => {
    if (state.hubIntroSeen) return;
    setPulseRun((n) => n + 1);
    dispatch({ type: 'HUB_INTRO_SEEN' });
  }, [state.hubIntroSeen, dispatch]);
  const introPulse = pulseRun > 0;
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
          const cls = [s.card, isDone && s.cardDone, locked && s.cardLocked, id === next && s.cardNext, id === next && introPulse && s.pulse]
            .filter(Boolean)
            .join(' ');
          return (
            <li key={id === next && introPulse ? `${id}-${pulseRun}` : id}>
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

      <RewardFly fly={fly} />
    </Screen>
  );
}
