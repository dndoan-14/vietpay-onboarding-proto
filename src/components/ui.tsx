import { forwardRef, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { copy } from '../copy';
import { seed } from '../lib/seed';
import { useGoBack } from '../lib/nav';
import { useDemoPanel } from './Layout';
import { Check, ChevronLeft } from './Icons';
import s from './ui.module.css';

export const ui = s;

export function Screen({ grey, children, label }: { grey?: boolean; children: ReactNode; label: string }) {
  return (
    <main className={`${s.screen} ${grey ? s.screenGrey : ''}`} aria-label={label}>
      <div className={s.inner}>{children}</div>
    </main>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' };

export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { variant = 'primary', className = '', type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={`${s.btn} ${s[variant]} ${className}`} {...rest} />;
});

export function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <>
      <h1 className={s.title}>{children}</h1>
      {sub && <p className={s.subtitle}>{sub}</p>}
    </>
  );
}

export function Wordmark() {
  const { open } = useDemoPanel();
  const timer = useRef<number | undefined>(undefined);
  const start = () => {
    timer.current = window.setTimeout(open, 600);
  };
  const cancel = () => window.clearTimeout(timer.current);
  return (
    <div
      className={s.wordmark}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      {copy.app.wordmark}
      <span>.</span>
    </div>
  );
}

export const PointsChip = forwardRef<HTMLSpanElement, { value: number; total: number }>(function PointsChip(
  { value, total },
  ref,
) {
  return (
    <span ref={ref} className={s.chip}>
      <span className="sr-only">{copy.app.pointsLabel(total)}</span>
      <span aria-hidden="true">{copy.app.points(value)}</span>
    </span>
  );
});

export function Avatar() {
  return (
    <span className={s.avatar} role="img" aria-label={copy.app.avatarLabel(seed.merchant.owner)}>
      <span aria-hidden="true">{seed.merchant.initials}</span>
    </span>
  );
}

export function Header({ chip, avatar = true }: { chip: ReactNode; avatar?: boolean }) {
  return (
    <header className={s.header}>
      <Wordmark />
      <div className={s.headerRight}>
        {chip}
        {avatar && <Avatar />}
      </div>
    </header>
  );
}

export function Nav({ step, onBack }: { step?: number; onBack?: () => void }) {
  const goBack = useGoBack();
  return (
    <nav className={s.nav}>
      <button className={s.navBack} onClick={onBack ?? (() => goBack('/'))} aria-label={copy.app.back}>
        <ChevronLeft size={26} />
      </button>
      {step && (
        <span className={s.navStep}>
          <span className="sr-only">{copy.app.stepOfLabel(step)}</span>
          <span aria-hidden="true">{copy.app.stepOf(step)}</span>
        </span>
      )}
    </nav>
  );
}

export function RewardPill({ amount, earned }: { amount: number; earned: boolean }) {
  return earned ? (
    <span className={`${s.pill} ${s.pillEarned}`}>
      <span className="sr-only">{copy.reward.earnedLabel(amount)}</span>
      <Check size={12} strokeWidth={3} />
      <span aria-hidden="true">{amount}</span>
    </span>
  ) : (
    <span className={`${s.pill} ${s.pillEarn}`}>
      <span className="sr-only">{copy.reward.toEarnLabel(amount)}</span>
      <span aria-hidden="true">+{amount}</span>
    </span>
  );
}
