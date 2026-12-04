import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// React Router stores its history index in history.state.idx. We remember which
// path lives at each index so "done" flows can pop back to the hub instead of
// pushing a new entry (keeps the browser back button honest).
const entries: Record<number, string> = {};

export const historyIdx = (): number => (window.history.state?.idx as number | undefined) ?? 0;

export function recordEntry(path: string) {
  entries[historyIdx()] = path;
}

export type NavState = { dir?: 'pop' } | null;

/** Back chevron: one step back, or to `fallback` when there is no history. */
export function useGoBack() {
  const navigate = useNavigate();
  return useCallback(
    (fallback: string) => {
      if (historyIdx() > 0) navigate(-1);
      else navigate(fallback, { replace: true, state: { dir: 'pop' } });
    },
    [navigate],
  );
}

/** Pop back to the nearest earlier history entry at `path`, or replace with it. */
export function useBackTo() {
  const navigate = useNavigate();
  return useCallback(
    (path: string) => {
      const idx = historyIdx();
      for (let j = idx - 1; j >= 0; j--) {
        if (entries[j] === path) {
          navigate(j - idx);
          return;
        }
      }
      navigate(path, { replace: true, state: { dir: 'pop' } });
    },
    [navigate],
  );
}
