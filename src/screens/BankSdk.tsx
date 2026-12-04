import { useEffect, useState } from 'react';
import { copy } from '../copy';
import { Check } from '../components/Icons';
import { useBackTo } from '../lib/nav';
import { useStore } from '../store';
import s from './BankSdk.module.css';

const b = copy.account.bank;
const STEP_MS = 1000;
const RETURN_MS = 900;

/** Simulated PVcomBank eKYC SDK. Deliberately not Vietpay-styled. */
export function BankSdk() {
  const { state, dispatch } = useStore();
  const backTo = useBackTo();
  // Steps already done are kept; resume from the first unfinished one.
  const [cur, setCur] = useState(() => Math.min(state.account.step, 3));
  const [failed, setFailed] = useState(false);
  const finished = cur >= 3;

  useEffect(() => {
    if (failed || finished) return;
    const id = window.setTimeout(() => {
      const failFace = cur === 1 && state.demo.ekyc === 'stopFirst' && state.account.runs === 0;
      if (failFace) {
        setFailed(true);
        return;
      }
      if (cur < 2) dispatch({ type: 'ACCOUNT_STEP', step: (cur + 1) as 1 | 2 });
      setCur(cur + 1);
    }, STEP_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, failed]);

  useEffect(() => {
    if (!failed && !finished) return;
    const id = window.setTimeout(() => {
      if (failed) {
        dispatch({ type: 'ACCOUNT_STOPPED' });
        backTo('/account');
      } else {
        dispatch({ type: 'ACCOUNT_DONE' });
        backTo('/');
      }
    }, RETURN_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed, finished]);

  return (
    <main className={s.screen} aria-label={b.bar}>
      <div className={s.bar}>{b.bar}</div>
      <div className={s.body}>
        <div className={s.logo} aria-hidden="true">
          {b.logo}
        </div>
        <h1 className={s.heading}>{b.heading}</h1>
        <ul className={s.list} aria-live="polite">
          {b.steps.map((label, i) => {
            const isFailed = failed && i === cur;
            const done = i < cur;
            const running = i === cur && !failed;
            return (
              <li key={label} className={`${s.item} ${done ? s.done : ''} ${isFailed ? s.failed : ''} ${i > cur ? s.waiting : ''}`}>
                <span className={s.icon} aria-hidden="true">
                  {done ? <Check size={16} strokeWidth={3} /> : isFailed ? '×' : running ? <span className={s.spinner} /> : null}
                </span>
                {done ? b.doneSteps[i] : isFailed ? b.failed : label}
              </li>
            );
          })}
        </ul>
        {(failed || finished) && <p className={s.returning}>{b.returning}</p>}
      </div>
      <p className={s.footer}>{b.secure}</p>
    </main>
  );
}
