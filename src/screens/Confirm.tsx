import { useRef, useState, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { categoryLabel, categoryValues, copy } from '../copy';
import { Sheet } from '../components/Sheet';
import { Button, Nav, Screen, Title } from '../components/ui';
import { Check, ChevronRight, Pen } from '../components/Icons';
import { useBackTo } from '../lib/nav';
import { seed } from '../lib/seed';
import { useShake } from '../lib/useShake';
import { useStore, type Fields } from '../store';
import s from './Confirm.module.css';

const c = copy.confirm;
type Field = keyof Fields;
type Errors = Partial<Record<Field, string>>;
type TextField = Exclude<Field, 'category'>;

const REG_RE = /^\d{2}[A-Z]\d\s?\d{6}$/i;

function check(field: Field, v: string): string | undefined {
  const val = v.trim();
  switch (field) {
    case 'businessName':
      return val.length < 2 || val.length > 100 ? c.errors.businessName : undefined;
    case 'regNumber':
      return REG_RE.test(val) ? undefined : c.errors.regNumber;
    case 'address':
      return val.length < 10 ? c.errors.address : undefined;
    case 'category':
      return val ? undefined : c.errors.category;
  }
}

const FIELDS: Field[] = ['businessName', 'regNumber', 'address', 'category'];

export function Confirm({ manual = false }: { manual?: boolean }) {
  const { state, dispatch } = useStore();
  const backTo = useBackTo();
  const { fields, addressReviewed, source } = state.license;
  const fromPaper = !manual && source === 'photo';
  const flagged = fromPaper && seed.ocrResult.address.confidence === 'low' && !addressReviewed;

  const [editing, setEditing] = useState<TextField | null>(null);
  const [draft, setDraft] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [catOpen, setCatOpen] = useState(false);
  const [addrShake, shakeAddr] = useShake();
  const rowRefs = useRef<Partial<Record<Field, HTMLDivElement | null>>>({});

  const setError = (field: Field, msg: string | undefined) => setErrors((e) => ({ ...e, [field]: msg }));

  const startEdit = (field: TextField) => {
    setEditing(field);
    setDraft(fields[field]);
  };

  const commit = (field: TextField, value: string) => {
    const v = value.trim();
    if (v !== fields[field]) {
      dispatch({ type: 'SET_FIELD', field, value: v });
      if (field === 'address') dispatch({ type: 'REVIEW_ADDRESS' });
    }
    setEditing(null);
    setError(field, check(field, v));
  };

  const keepAddress = () => {
    dispatch({ type: 'REVIEW_ADDRESS' });
    if (editing === 'address') commit('address', draft);
    else setError('address', check('address', fields.address));
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>, field: TextField) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit(field, draft);
    } else if (e.key === 'Escape') {
      setEditing(null);
    }
  };

  const submit = () => {
    const current: Fields = editing ? { ...fields, [editing]: draft.trim() } : fields;
    if (editing) commit(editing, draft);
    const errs: Errors = {};
    for (const f of FIELDS) errs[f] = check(f, current[f]);
    const addressEdited = editing === 'address' && draft.trim() !== fields.address;
    if (!errs.address && flagged && !addressEdited) errs.address = c.errors.addressFlag;
    setErrors(errs);

    const first = FIELDS.find((f) => errs[f]);
    if (first) {
      rowRefs.current[first]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (errs.address === c.errors.addressFlag) shakeAddr();
      return;
    }

    const wasDone = state.tasks.license === 'done';
    dispatch({ type: 'CONFIRM_LICENSE' });
    backTo(wasDone ? '/review' : '/');
  };

  const tag = (field: Field) => {
    if (!fromPaper || field === 'category') return null;
    if (field === 'address') {
      if (flagged) return null;
      return (
        <span className={s.tagOk}>
          <Check size={12} strokeWidth={3} />
          {c.reviewed}
        </span>
      );
    }
    return (
      <span className={s.tagOk}>
        <Check size={12} strokeWidth={3} />
        {c.fromPaper}
      </span>
    );
  };

  const renderTextRow = (field: TextField) => {
    const isFlag = field === 'address' && flagged;
    const err = errors[field];
    const errId = `err-${field}`;
    const label = c.labels[field];
    const cls = [s.row, isFlag && s.flag, err && s.invalid].filter(Boolean).join(' ');

    const labelRow = (
      <span className={s.labelRow}>
        <span className={s.label}>{label}</span>
        {isFlag ? <span className={s.flagText}>{c.flagReason}</span> : tag(field)}
      </span>
    );

    return (
      <motion.div
        key={field}
        ref={(el: HTMLDivElement | null) => {
          rowRefs.current[field] = el;
        }}
        className={cls}
        animate={field === 'address' ? addrShake : undefined}
      >
        {editing === field ? (
          <div className={s.rowInner}>
            {isFlag ? labelRow : <span className={s.labelRow}><label className={s.label} htmlFor={`in-${field}`}>{label}</label>{tag(field)}</span>}
            {field === 'address' ? (
              <textarea
              id={`in-${field}`}
                className={s.input}
                value={draft}
                autoFocus
                aria-label={label}
                aria-invalid={!!err}
                aria-describedby={err ? errId : undefined}
                placeholder={c.placeholders[field]}
                autoCapitalize="sentences"
                autoComplete="off"
                enterKeyHint="done"
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => commit(field, draft)}
                onKeyDown={(e) => onKey(e, field)}
              rows={2}
              />
            ) : (
              <input
              id={`in-${field}`}
                className={s.input}
                value={draft}
                autoFocus
                aria-label={label}
                aria-invalid={!!err}
                aria-describedby={err ? errId : undefined}
                placeholder={c.placeholders[field]}
                autoCapitalize={field === 'regNumber' ? 'characters' : 'sentences'}
                autoComplete="off"
                enterKeyHint="done"
                onChange={(e) => setDraft(field === 'regNumber' ? e.target.value.toUpperCase() : e.target.value)}
                onBlur={() => commit(field, draft)}
                onKeyDown={(e) => onKey(e, field)}
            />
            )}
            {isFlag && (
              <button className={s.keep} onMouseDown={(e) => e.preventDefault()} onClick={keepAddress}>
                <Check size={14} strokeWidth={3} />
                {c.keep}
              </button>
            )}
          </div>
        ) : (
          <button
            className={s.rowBtn}
            onClick={() => startEdit(field)}
            aria-describedby={err ? errId : undefined}
            aria-label={isFlag ? `${label}: ${fields[field]}. ${c.flagReason}` : undefined}
          >
            {labelRow}
            <span className={s.valueRow}>
              <span className={fields[field] ? s.value : s.placeholder}>{fields[field] || c.empty}</span>
              {isFlag && <Pen size={18} className={s.pen} />}
            </span>
          </button>
        )}
        {err && (
          <p id={errId} className={s.error}>
            {err}
          </p>
        )}
      </motion.div>
    );
  };

  const catErr = errors.category;

  return (
    <Screen grey label={manual ? c.manualTitle : c.title}>
      <Nav step={1} />
      <Title sub={manual ? c.manualSubtitle : c.subtitle}>{manual ? c.manualTitle : c.title}</Title>

      <div className={s.group}>
        {renderTextRow('businessName')}
        {renderTextRow('regNumber')}
        {renderTextRow('address')}
        <div
          className={`${s.row} ${catErr ? s.invalid : ''}`}
          ref={(el) => {
            rowRefs.current.category = el;
          }}
        >
          <button
            className={`${s.rowBtn} ${s.pickRow}`}
            onClick={() => setCatOpen(true)}
            aria-haspopup="dialog"
            aria-describedby={catErr ? 'err-category' : undefined}
          >
            <span className={s.pickText}>
              <span className={s.labelRow}>
                <span className={s.label}>{c.labels.category}</span>
              </span>
              <span className={fields.category ? s.value : s.placeholder}>{fields.category ? categoryLabel(fields.category) : c.emptyPick}</span>
            </span>
            <ChevronRight size={20} className={s.chev} />
          </button>
          {catErr && (
            <p id="err-category" className={s.error}>
              {catErr}
            </p>
          )}
        </div>
      </div>

      <div className={s.footer}>
        <Button onClick={submit}>{c.submit}</Button>
      </div>

      <Sheet open={catOpen} onClose={() => setCatOpen(false)} title={c.categorySheetTitle}>
        <ul className={s.options} role="listbox" aria-label={c.categorySheetTitle}>
          {c.categories.map((opt, i) => {
            const selected = fields.category === categoryValues[i];
            return (
              <li key={opt}>
                <button
                  className={s.option}
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    dispatch({ type: 'SET_FIELD', field: 'category', value: categoryValues[i] });
                    setError('category', undefined);
                    setCatOpen(false);
                  }}
                >
                  {opt}
                  {selected && <Check size={20} strokeWidth={2.5} />}
                </button>
              </li>
            );
          })}
        </ul>
      </Sheet>
    </Screen>
  );
}
