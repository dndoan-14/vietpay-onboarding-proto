import { useState } from 'react';
import { motion } from 'framer-motion';
import { Navigate, useNavigate } from 'react-router-dom';
import { categoryLabel, copy } from '../copy';
import { Button, Nav, Screen, Title } from '../components/ui';
import { Archive, Bank, Check, User } from '../components/Icons';
import { seed } from '../lib/seed';
import { useShake } from '../lib/useShake';
import { submitUnlocked, useStore } from '../store';
import s from './Review.module.css';

const c = copy.review;
const SUBMIT_MS = 1000;

export function Review() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { fields, source } = state.license;
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [boxControls, shakeBox] = useShake();

  const submit = () => {
    if (!agreed) {
      setError(true);
      shakeBox();
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      dispatch({ type: 'SUBMIT' });
      navigate('/home', { replace: true, state: { sheet: true } });
    }, SUBMIT_MS);
  };

  // Locked until tasks 1 and 2 are done (also reachable via the demo jump).
  if (!submitUnlocked(state) && !state.submitted) return <Navigate to="/" replace />;

  const storeSub = [fields.regNumber, fields.category && categoryLabel(fields.category)].filter(Boolean).join(' · ');

  return (
    <Screen grey label={c.title}>
      <Nav step={3} />
      <Title sub={c.subtitle}>{c.title}</Title>

      <ul className={s.group}>
        <li className={s.row}>
          <span className={s.tile} role="img" aria-label={c.storeIcon}>
            <Archive size={20} />
          </span>
          <span className={s.text}>
            <span className={s.title}>{fields.businessName}</span>
            <span className={s.sub}>{storeSub}</span>
          </span>
          <button
            className={s.edit}
            aria-label={c.editLabel}
            onClick={() => navigate(source === 'manual' ? '/license/manual' : '/license/confirm')}
          >
            {c.edit}
          </button>
        </li>
        <li className={s.row}>
          <span className={s.tile} role="img" aria-label={c.faceIcon}>
            <User size={20} />
          </span>
          <span className={s.text}>
            <span className={s.title}>{seed.merchant.owner}</span>
            <span className={s.sub}>{c.verified}</span>
          </span>
        </li>
        <li className={s.row}>
          <span className={`${s.tile} ${s.tileGreen}`} role="img" aria-label={c.bankIcon}>
            <Bank size={20} />
          </span>
          <span className={s.text}>
            <span className={s.title}>{c.bank}</span>
            <span className={s.sub}>{c.bankSub}</span>
          </span>
        </li>
      </ul>

      <div className={s.consent}>
        <button
          role="checkbox"
          aria-checked={agreed}
          aria-invalid={error && !agreed}
          aria-describedby={error && !agreed ? 'consent-err' : undefined}
          className={s.consentBtn}
          onClick={() => {
            setAgreed(!agreed);
            setError(false);
          }}
        >
          <motion.span
            animate={boxControls}
            className={`${s.box} ${agreed ? s.boxOn : ''} ${error && !agreed ? s.boxErr : ''}`}
            aria-hidden="true"
          >
            {agreed && <Check size={14} strokeWidth={3.5} />}
          </motion.span>
          <span className={s.consentText}>
            {c.consent}
            <span className={s.terms}>{c.consentTerms}</span>
          </span>
        </button>
        {error && !agreed && (
          <p id="consent-err" className={s.error} role="alert">
            {c.consentError}
          </p>
        )}
      </div>

      <div className={s.footer}>
        <Button onClick={submit} disabled={submitting} aria-busy={submitting} className={submitting ? s.busy : ''}>
          {submitting ? (
            <>
              <span className={s.spinner} aria-hidden="true" />
              {c.submitting}
            </>
          ) : (
            c.submit
          )}
        </Button>
      </div>
    </Screen>
  );
}
