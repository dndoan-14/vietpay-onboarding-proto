import { useNavigate } from 'react-router-dom';
import { copy, lang, setLang, type Lang } from '../copy';
import { STORAGE_KEY, useStore, type State } from '../store';
import s from './DemoPanel.module.css';

const c = copy.demo;

export function DemoPanel({ onClose }: { onClose?: () => void }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();

  const go = (path: string) => {
    navigate(path);
    onClose?.();
  };

  const jumpConfirm = () => {
    const hasFields = state.license.fields.businessName !== '' || state.license.source === 'manual';
    if (!hasFields) dispatch({ type: 'CAPTURE_RESULT', ok: true });
    go(state.license.source === 'manual' ? '/license/manual' : '/license/confirm');
  };

  const reset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    dispatch({ type: 'RESET' });
    navigate('/', { replace: true, state: { dir: 'pop' } });
    onClose?.();
  };

  return (
    <div className={s.panel}>
      <div className={s.head}>
        <h2 className={s.title}>{c.title}</h2>
        {onClose && (
          <button className={s.close} onClick={onClose}>
            {copy.app.close}
          </button>
        )}
      </div>

      <button className={s.reset} onClick={reset}>
        {c.reset}
      </button>

      <fieldset className={s.group}>
        <legend>{c.language}</legend>
        <div className={s.langs}>
          {(Object.keys(c.langs) as Lang[]).map((l) => (
            <button key={l} className={l === lang ? s.langOn : ''} aria-pressed={l === lang} onClick={() => setLang(l)}>
              {c.langs[l]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={s.group}>
        <legend>{c.capture}</legend>
        {(Object.keys(c.captureModes) as State['demo']['capture'][]).map((m) => (
          <label key={m} className={s.radio}>
            <input
              type="radio"
              name="capture"
              checked={state.demo.capture === m}
              onChange={() => dispatch({ type: 'SET_DEMO', demo: { capture: m } })}
            />
            {c.captureModes[m]}
          </label>
        ))}
      </fieldset>

      <fieldset className={s.group}>
        <legend>{c.ekyc}</legend>
        {(Object.keys(c.ekycModes) as State['demo']['ekyc'][]).map((m) => (
          <label key={m} className={s.radio}>
            <input
              type="radio"
              name="ekyc"
              checked={state.demo.ekyc === m}
              onChange={() => dispatch({ type: 'SET_DEMO', demo: { ekyc: m } })}
            />
            {c.ekycModes[m]}
          </label>
        ))}
      </fieldset>

      <fieldset className={s.group}>
        <legend>{c.jump}</legend>
        <div className={s.jumps}>
          <button onClick={() => go('/')}>{c.jumps.hub}</button>
          <button onClick={() => go('/license/capture')}>{c.jumps.capture}</button>
          <button onClick={jumpConfirm}>{c.jumps.confirm}</button>
          <button onClick={() => go('/account')}>{c.jumps.account}</button>
          <button onClick={() => go('/review')}>{c.jumps.review}</button>
          <button onClick={() => go('/home')}>{c.jumps.home}</button>
        </div>
      </fieldset>

      <p className={s.legend}>{c.legend}</p>
      {!onClose && <p className={s.hint}>{c.mobileHint}</p>}
    </div>
  );
}
