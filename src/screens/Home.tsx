import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { copy } from '../copy';
import { useToast } from '../components/Layout';
import { RewardFly } from '../components/RewardFly';
import { Sheet } from '../components/Sheet';
import { Button, Header, PointsChip, RewardPill, Screen } from '../components/ui';
import { Bank, Bell, Check, Grid, Home as HomeIcon, Pos, Speaker } from '../components/Icons';
import { seed } from '../lib/seed';
import { useRewardMoment } from '../lib/useRewardMoment';
import { useStore, type TaskId } from '../store';
import s from './Home.module.css';

const c = copy.home;
const r = c.roadmap;
type StepState = 'done' | 'now' | 'todo' | 'locked';

export function Home() {
  const { state } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const sheetOpen = !!(location.state as { sheet?: boolean } | null)?.sheet;
  const chipRef = useRef<HTMLSpanElement>(null);
  const stepRefs = useRef<Partial<Record<TaskId, HTMLElement | null>>>({});
  // The submit reward plays once the 9a sheet is out of the way.
  const { display, fly, chip } = useRewardMoment(chipRef, stepRefs, !sheetOpen);

  const closeSheet = () => navigate('/home', { replace: true, state: null });
  const enableNotifications = () => {
    try {
      if ('Notification' in window) void Notification.requestPermission().catch(() => {});
    } catch {
      /* ignore the result either way */
    }
    closeSheet();
  };
  const soon = () => toast({ label: copy.app.comingSoon });

  const steps: { key: keyof typeof r.steps; state: StepState; sub: string }[] = [
    { key: 'submitted', state: 'done', sub: r.steps.submitted.sub },
    { key: 'reviewing', state: 'now', sub: r.steps.reviewing.sub(seed.expectedResultDate) },
    { key: 'qr', state: 'todo', sub: r.steps.qr.sub },
    { key: 'firstPay', state: 'locked', sub: r.steps.firstPay.sub },
  ];
  const doneSteps = steps.filter((st) => st.state === 'done').length;

  return (
    <>
      <Screen grey label={c.greeting(seed.merchant.shortName)}>
        <Header
          avatar={false}
          chip={
            <motion.span animate={chip} style={{ display: 'inline-flex' }}>
              <PointsChip ref={chipRef} value={display} total={state.points} />
            </motion.span>
          }
        />
        <h1 className={s.greeting}>{c.greeting(seed.merchant.shortName)}</h1>

        <section className={s.card} aria-labelledby="roadmap-title">
          <div className={s.cardHead}>
            <h2 id="roadmap-title" className={s.cardTitle}>
              {r.title}
            </h2>
            <span className={s.count}>{r.progress(doneSteps)}</span>
          </div>
          <div
            className={s.bar}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={doneSteps}
            aria-label={`${r.title} ${r.progress(doneSteps)}`}
          >
            {steps.map((st, i) => (
              <span key={st.key} className={`${s.seg} ${i < doneSteps ? s.segOn : ''}`} />
            ))}
          </div>

          <ol className={s.steps}>
            {steps.map((st, i) => (
              <li
                key={st.key}
                className={`${s.step} ${s[st.state]}`}
                ref={
                  st.key === 'submitted'
                    ? (el) => {
                        stepRefs.current.submit = el;
                      }
                    : undefined
                }
              >
                <span className={s.rail} aria-hidden="true">
                  <span className={s.circle}>
                    {st.state === 'done' && <Check size={14} strokeWidth={3} />}
                    {st.state === 'now' && <span className={s.dot} />}
                  </span>
                  {i < steps.length - 1 && <span className={s.connector} />}
                </span>
                <div className={s.stepBody}>
                  <span className={s.stepTitle}>
                    {r.steps[st.key].title}
                    <span className="sr-only"> · {r.stateLabels[st.state]}</span>
                  </span>
                  <span className={s.stepSub}>{st.sub}</span>
                  {st.key === 'qr' && (
                    <button className={s.smallBtn} onClick={soon}>
                      {r.steps.qr.action}
                    </button>
                  )}
                </div>
                {st.key === 'qr' && (
                  <div className={s.stepAside}>
                    <RewardPill amount={50} earned={false} />
                  </div>
                )}
                {st.key === 'firstPay' && (
                  <div className={s.stepAside}>
                    <RewardPill amount={200} earned={false} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>

        <div className={s.pos}>
          <span className={s.posIcon} aria-hidden="true">
            <Pos size={20} />
          </span>
          <span className={s.posText}>
            <span className={s.posTitle}>{c.pos.title}</span>
            <span className={s.posSub}>{c.pos.sub}</span>
          </span>
          <button className={s.posBtn} onClick={soon}>
            {c.pos.action}
          </button>
        </div>
        <div className={s.tabSpacer} />
      </Screen>

      <nav className={s.tabs} aria-label={c.tabs.home}>
        <button className={`${s.tab} ${s.tabOn}`} aria-current="page">
          <HomeIcon size={22} />
          {c.tabs.home}
        </button>
        <button className={s.tab} onClick={soon}>
          <Bank size={22} />
          {c.tabs.bank}
        </button>
        <button className={`${s.tab} ${s.tabLocked}`} disabled>
          <Pos size={22} />
          {c.tabs.epos}
        </button>
        <button className={s.tab} onClick={soon}>
          <Grid size={22} />
          {c.tabs.more}
        </button>
      </nav>

      <Sheet open={sheetOpen} onClose={closeSheet} ariaLabel={c.sheet.title}>
        <span className={s.bigCheck} aria-hidden="true">
          <Check size={30} strokeWidth={3} />
        </span>
        <h2 className={s.sheetTitle}>{c.sheet.title}</h2>
        <p className={s.expected}>
          {c.sheet.expectedLead}
          <strong>{seed.expectedResultDate}</strong>
          {c.sheet.expectedEnd}
        </p>
        <ul className={s.sheetRows}>
          <li>
            <span className={s.rowIcon} aria-hidden="true">
              <Bell size={20} />
            </span>
            {c.sheet.notifyRow}
          </li>
          <li>
            <span className={s.rowIcon} aria-hidden="true">
              <Speaker size={20} />
            </span>
            {c.sheet.speakRow}
          </li>
        </ul>
        <div className={s.sheetBtns}>
          <Button onClick={enableNotifications}>{c.sheet.enable}</Button>
          <button className={s.later} onClick={closeSheet}>
            {c.sheet.later}
          </button>
        </div>
      </Sheet>

      <RewardFly fly={fly} />
    </>
  );
}
