import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { copy } from '../copy';
import { Sheet } from '../components/Sheet';
import { Button, Nav, Screen, Title } from '../components/ui';
import { Alert, Camera, Check, Doc } from '../components/Icons';
import { useStore } from '../store';
import s from './Capture.module.css';

const c = copy.capture;
const AUTO_MS = 1500;
const TICK_MS = 400;
const CHECK_MS = TICK_MS * 4 + 100;
const PDF_MS = 1200;

export function Capture() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { capture, attempts } = state.license;
  const [ticks, setTicks] = useState(0);
  const [picker, setPicker] = useState(false);
  const [readingPdf, setReadingPdf] = useState(false);

  const startCheck = () => dispatch({ type: 'CAPTURE_SET', capture: 'checking' });

  // Auto-capture: once the (fake) frame is steady.
  useEffect(() => {
    if (capture !== 'empty' || picker || readingPdf) return;
    const id = window.setTimeout(startCheck, AUTO_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capture, picker, readingPdf]);

  // Checking: tick criteria one by one, then decide.
  useEffect(() => {
    if (capture !== 'checking') return;
    setTicks(0);
    const tick = window.setInterval(() => setTicks((n) => Math.min(n + 1, c.criteria.length)), TICK_MS);
    const done = window.setTimeout(() => {
      const mode = state.demo.capture;
      const ok = mode === 'success' || (mode === 'auto' && attempts > 0);
      dispatch({ type: 'CAPTURE_RESULT', ok });
    }, CHECK_MS);
    return () => {
      clearInterval(tick);
      clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capture]);

  // Fake PDF read always succeeds.
  useEffect(() => {
    if (!readingPdf) return;
    const id = window.setTimeout(() => {
      dispatch({ type: 'CAPTURE_RESULT', ok: true });
      setReadingPdf(false);
    }, PDF_MS);
    return () => clearTimeout(id);
  }, [readingPdf, dispatch]);

  const pickFile = () => {
    setPicker(false);
    setReadingPdf(true);
  };

  const typeIn = () => {
    dispatch({ type: 'START_MANUAL' });
    navigate('/license/manual');
  };

  const view = readingPdf ? 'pdf' : capture;

  return (
    <Screen label={c.title}>
      <Nav step={1} />
      <Title>{c.title}</Title>

      <div className={`${s.viewer} ${s[view] ?? ''}`} role="img" aria-label={c.viewerLabel}>
        {view === 'empty' && (
          <>
            <span className={s.hint}>{c.hint}</span>
            <span className={s.place}>
              <Doc size={24} />
              {c.placeHint}
            </span>
          </>
        )}
        <span className={`${s.corner} ${s.tl}`} />
        <span className={`${s.corner} ${s.tr}`} />
        <span className={`${s.corner} ${s.bl}`} />
        <span className={`${s.corner} ${s.br}`} />

        {view !== 'empty' && (
          <div className={s.paper}>
            <span className={s.paperTitle}>{c.paperTitle}</span>
            {[88, 72, 80, 64, 84, 58, 76].map((w, i) => (
              <span key={i} className={s.line} style={{ width: `${w}%` }} />
            ))}
            {view === 'error' && <span className={s.glare} aria-label={c.glareLabel} role="img" />}
            {view === 'success' && (
              <span className={s.badge} role="img" aria-label={c.successBadge}>
                <Check size={18} strokeWidth={3} />
              </span>
            )}
          </div>
        )}

        {view === 'checking' && <span className={s.scan} />}

        {view === 'pdf' && (
          <div className={s.reading}>
            <Doc size={18} />
            <span>{c.readingFile}</span>
          </div>
        )}
      </div>

      <div className={s.body} aria-live="polite">
        {view === 'empty' && (
          <ul className={s.list}>
            {c.checklist.map((item) => (
              <li key={item}>
                <Check size={18} strokeWidth={2.5} className={s.tick} />
                {item}
              </li>
            ))}
          </ul>
        )}

        {view === 'checking' && (
          <>
            <p className="sr-only">{c.checking}</p>
            <ul className={s.list}>
              {c.criteria.map((item, i) => (
                <li key={item} className={i > ticks ? s.pending : ''}>
                  {i < ticks ? (
                    <Check size={18} strokeWidth={2.5} className={s.tick} />
                  ) : i === ticks ? (
                    <span className={s.spin} />
                  ) : (
                    <span className={s.todoDot} />
                  )}
                  {item}
                </li>
              ))}
            </ul>
          </>
        )}

        {view === 'error' && (
          <>
            <h2 className={s.resultTitle}>
              <Alert size={22} className={s.alert} label={c.errorIcon} />
              {c.errorTitle}
            </h2>
            <p className={s.resultText}>{c.errorBody}</p>
          </>
        )}

        {view === 'success' && (
          <>
            <h2 className={s.resultTitle}>{c.successTitle}</h2>
            <p className={s.resultText}>{c.successBody}</p>
          </>
        )}
      </div>

      <div className={s.footer}>
        {view === 'empty' && (
          <>
            <Button variant="secondary" onClick={startCheck}>
              <Camera size={20} />
              {c.manualShot}
            </Button>
            <p className={s.alt}>
              {c.noPaper}{' '}
              <button className={s.link} onClick={() => setPicker(true)}>
                {c.uploadPdf}
              </button>
              {' · '}
              <button className={s.link} onClick={typeIn}>
                {c.typeIn}
              </button>
            </p>
          </>
        )}
        {(view === 'checking' || view === 'pdf') && <Button disabled>{c.continue}</Button>}
        {view === 'error' && (
          <>
            <Button onClick={startCheck}>{c.retake}</Button>
            <Button variant="secondary" onClick={typeIn}>
              {c.typeInstead}
            </Button>
          </>
        )}
        {view === 'success' && (
          <>
            <Button onClick={() => navigate('/license/confirm')}>{c.continue}</Button>
            <Button variant="secondary" onClick={startCheck}>
              {c.retake}
            </Button>
          </>
        )}
      </div>

      <Sheet open={picker} onClose={() => setPicker(false)} title={c.picker.title}>
        <p className={s.pickerCaption}>{c.picker.recent}</p>
        <ul className={s.files}>
          {c.picker.files.map((f) => (
            <li key={f.name}>
              <button className={s.file} onClick={pickFile}>
                <span className={s.fileIcon} aria-hidden="true">
                  PDF
                </span>
                <span className={s.fileText}>
                  <span className={s.fileName}>{f.name}</span>
                  <span className={s.fileMeta}>{f.meta}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Button variant="secondary" onClick={() => setPicker(false)}>
          {c.picker.cancel}
        </Button>
      </Sheet>
    </Screen>
  );
}
