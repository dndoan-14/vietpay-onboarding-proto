import { useState } from 'react';
import { copy } from '../copy';
import { rememberDismiss } from '../lib/install';
import { Button } from './ui';
import { Close, PlusSquare, Share } from './Icons';
import { Sheet } from './Sheet';
import s from './InstallBanner.module.css';

const c = copy.install;

/** iOS Safari only: nudges toward Add to Home Screen. The parent decides whether to show it. */
export function InstallBanner({ onDismiss }: { onDismiss: () => void }) {
  const [open, setOpen] = useState(false);

  const dismiss = () => {
    rememberDismiss();
    onDismiss();
  };

  return (
    <>
      <div className={s.banner}>
        <button className={s.open} onClick={() => setOpen(true)} aria-haspopup="dialog">
          <PlusSquare size={18} />
          <span>{c.banner}</span>
        </button>
        <button className={s.close} onClick={dismiss} aria-label={c.dismiss}>
          <Close size={18} />
        </button>
      </div>

      <Sheet open={open} onClose={() => setOpen(false)} title={c.title}>
        <p className={s.intro}>{c.intro}</p>
        <ol className={s.steps}>
          <li>
            <span className={s.num}>1</span>
            <span className={s.icon} aria-hidden="true">
              <Share size={20} />
            </span>
            {c.step1}
          </li>
          <li>
            <span className={s.num}>2</span>
            <span className={s.icon} aria-hidden="true">
              <PlusSquare size={20} />
            </span>
            {c.step2}
          </li>
        </ol>
        <Button onClick={() => setOpen(false)}>{c.done}</Button>
      </Sheet>
    </>
  );
}
