import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import { seed } from './lib/seed';
import { copy } from './copy';

export type TaskId = 'license' | 'account' | 'submit';
export type CaptureState = 'empty' | 'checking' | 'error' | 'success';
export type Fields = { businessName: string; regNumber: string; address: string; category: string };

export type State = {
  points: number;
  tasks: Record<TaskId, 'todo' | 'done'>;
  license: {
    capture: CaptureState;
    attempts: number;
    fields: Fields;
    addressReviewed: boolean;
    source: 'photo' | 'manual';
  };
  account: { step: 0 | 1 | 2 | 3; stoppedAt?: 2; runs: number };
  submitted: boolean;
  /** First hub visit done (drives the one-time Next-card pulse). Reset clears it. */
  hubIntroSeen: boolean;
  lastReward?: { amount: number; label: string; at: number; task: TaskId };
  demo: { capture: 'auto' | 'success' | 'error'; ekyc: 'stopFirst' | 'success' };
};

export const STORAGE_KEY = 'vp-proto-v1';
export const REWARD = 100;

const emptyFields: Fields = { businessName: '', regNumber: '', address: '', category: '' };

export const ocrFields: Fields = {
  businessName: seed.ocrResult.businessName.value,
  regNumber: seed.ocrResult.regNumber.value,
  address: seed.ocrResult.address.value,
  category: seed.ocrResult.category.value,
};

export const initialState: State = {
  points: 0,
  tasks: { license: 'todo', account: 'todo', submit: 'todo' },
  license: { capture: 'empty', attempts: 0, fields: emptyFields, addressReviewed: false, source: 'photo' },
  account: { step: 0, runs: 0 },
  submitted: false,
  hubIntroSeen: false,
  demo: { capture: 'auto', ekyc: 'stopFirst' },
};

export type Action =
  | { type: 'CAPTURE_SET'; capture: CaptureState }
  | { type: 'CAPTURE_RESULT'; ok: boolean }
  | { type: 'START_MANUAL' }
  | { type: 'SET_FIELD'; field: keyof Fields; value: string }
  | { type: 'REVIEW_ADDRESS' }
  | { type: 'CONFIRM_LICENSE' }
  | { type: 'ACCOUNT_STEP'; step: 0 | 1 | 2 }
  | { type: 'ACCOUNT_STOPPED' }
  | { type: 'ACCOUNT_DONE' }
  | { type: 'SUBMIT' }
  | { type: 'CLEAR_REWARD' }
  | { type: 'HUB_INTRO_SEEN' }
  | { type: 'SET_DEMO'; demo: Partial<State['demo']> }
  | { type: 'RESET' };

function complete(s: State, task: TaskId, label?: string): State {
  if (s.tasks[task] === 'done') return s;
  return {
    ...s,
    points: s.points + REWARD,
    tasks: { ...s.tasks, [task]: 'done' },
    lastReward: label ? { amount: REWARD, label, at: Date.now(), task } : s.lastReward,
  };
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'CAPTURE_SET':
      return { ...s, license: { ...s.license, capture: a.capture } };
    case 'CAPTURE_RESULT':
      return {
        ...s,
        license: {
          ...s.license,
          capture: a.ok ? 'success' : 'error',
          attempts: s.license.attempts + 1,
          ...(a.ok ? { fields: ocrFields, addressReviewed: false, source: 'photo' as const } : {}),
        },
      };
    case 'START_MANUAL':
      if (s.license.source === 'manual') return s;
      return { ...s, license: { ...s.license, source: 'manual', fields: emptyFields, addressReviewed: true } };
    case 'SET_FIELD':
      return { ...s, license: { ...s.license, fields: { ...s.license.fields, [a.field]: a.value } } };
    case 'REVIEW_ADDRESS':
      return { ...s, license: { ...s.license, addressReviewed: true } };
    case 'CONFIRM_LICENSE':
      return complete(s, 'license', copy.reward.licenseDone);
    case 'ACCOUNT_STEP':
      return { ...s, account: { ...s.account, step: a.step } };
    case 'ACCOUNT_STOPPED':
      return { ...s, account: { step: 1, stoppedAt: 2, runs: s.account.runs + 1 } };
    case 'ACCOUNT_DONE':
      return complete({ ...s, account: { step: 3, runs: s.account.runs + 1 } }, 'account', copy.reward.accountDone);
    case 'SUBMIT':
      // Task 3 stays locked until tasks 1 and 2 are done.
      if (s.tasks.license !== 'done' || s.tasks.account !== 'done') return s;
      return { ...complete(s, 'submit', copy.reward.submitted), submitted: true };
    case 'CLEAR_REWARD':
      return { ...s, lastReward: undefined };
    case 'HUB_INTRO_SEEN':
      return s.hubIntroSeen ? s : { ...s, hubIntroSeen: true };
    case 'SET_DEMO':
      return { ...s, demo: { ...s.demo, ...a.demo } };
    case 'RESET':
      return initialState;
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as State;
    const state = { ...initialState, ...saved };
    // A refresh mid-scan should not leave the viewer stuck.
    if (state.license.capture === 'checking') state.license = { ...state.license, capture: 'empty' };
    return state;
  } catch {
    return initialState;
  }
}

const Ctx = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: progress just won't survive a refresh */
    }
  }, [state]);

  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore outside StoreProvider');
  return ctx;
}

// Derived values (spec §5)
export const doneCount = (s: State) => Object.values(s.tasks).filter((v) => v === 'done').length;

export function timeLeft(s: State) {
  const l = s.tasks.license === 'done';
  const a = s.tasks.account === 'done';
  const tl = copy.hub.timeLeft;
  if (l && a) return tl.both;
  if (l) return tl.license;
  if (a) return tl.account;
  return tl.none;
}

export const submitUnlocked = (s: State) => s.tasks.license === 'done' && s.tasks.account === 'done';
