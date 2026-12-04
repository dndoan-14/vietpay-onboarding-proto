import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { copy } from '../copy';
import { Sheet } from '../components/Sheet';
import { Button, Nav, Screen, Title } from '../components/ui';
import { Check, Copy, Message, Send } from '../components/Icons';
import { useBackTo } from '../lib/nav';
import { useStore } from '../store';
import s from './Account.module.css';

const c = copy.account;
type StepStatus = 'done' | 'failed' | 'next' | 'todo';

export function Account() {
  const { state } = useStore();
  const navigate = useNavigate();
  const backTo = useBackTo();
  const [share, setShare] = useState(false);
  const { step, stoppedAt } = state.account;
  const stopped = stoppedAt === 2 && step < 3;
  const allDone = step === 3;

  const statusOf = (i: number): StepStatus => {
    if (i < step) return 'done';
    if (stopped && i === 1) return 'failed';
    if (i === step) return 'next';
    return 'todo';
  };

  const openShare = () => {
    try {
      navigator.clipboard?.writeText(`https://${c.share.url}`).catch(() => {});
    } catch {
      /* clipboard unavailable: the mock still says copied */
    }
    setShare(true);
  };

  return (
    <Screen label={c.title}>
      <Nav step={2} />
      <Title sub={stopped ? c.stoppedSubtitle : c.subtitle}>{c.title}</Title>

      <ol className={s.stepper} aria-label={c.stepsLabel}>
        {c.steps.map((st, i) => {
          const status = statusOf(i);
          return (
            <li key={st.title} className={`${s.step} ${s[status]} ${stopped && status === 'todo' ? s.muted : ''}`}>
              <span className={s.rail} aria-hidden="true">
                <span className={s.circle}>
                  {status === 'done' ? <Check size={14} strokeWidth={3} /> : status === 'failed' ? '!' : i + 1}
                </span>
                {i < c.steps.length - 1 && <span className={s.connector} />}
              </span>
              <div className={s.stepBody}>
                <span className={s.stepTitle}>{st.title}</span>
                <span className={s.stepSub}>
                  {status === 'done' ? c.stepDone : status === 'failed' ? c.stepFailed : st.sub}
                </span>
                {status === 'failed' && <p className={s.hint}>{c.failHint}</p>}
                {st.chip && status !== 'done' && status !== 'failed' && <span className={s.chip}>{st.chip}</span>}
              </div>
            </li>
          );
        })}
      </ol>

      <p className={s.note}>{c.note}</p>

      <div className={s.footer}>
        {allDone ? (
          <Button onClick={() => backTo('/')}>{c.backToHub}</Button>
        ) : (
          <Button onClick={() => navigate('/account/bank')}>{stopped ? c.retryFace : c.start}</Button>
        )}
        {!allDone && (
          <button className={s.link} onClick={openShare}>
            <Send size={16} />
            {c.shareLink}
          </button>
        )}
      </div>

      <Sheet open={share} onClose={() => setShare(false)} title={c.share.title}>
        <div className={s.urlBox}>
          <span className={s.url}>{c.share.url}</span>
          <span className={s.copied} role="status">
            <Check size={14} strokeWidth={3} />
            {c.share.copied}
          </span>
        </div>
        <ul className={s.apps}>
          {c.share.apps.map((app, i) => (
            <li key={app}>
              <button className={s.app} onClick={() => setShare(false)}>
                <span className={s.appIcon} aria-hidden="true">
                  {i === c.share.apps.length - 1 ? <Copy size={20} /> : <Message size={20} />}
                </span>
                {app}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </Screen>
  );
}
