import { en } from './en';
import { vi, type Copy } from './vi';

export type Lang = 'vi' | 'en';
export const LANG_KEY = 'vp-lang';

function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'vi' ? 'vi' : 'en';
  } catch {
    return 'en';
  }
}

// Chosen once at load; switching languages saves the choice and reloads
// (progress survives because the store is persisted too).
export const lang: Lang = readLang();
export const copy: Copy = lang === 'vi' ? vi : en;

export function setLang(next: Lang) {
  if (next === lang) return;
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    return; // storage unavailable: a reload could not keep the choice
  }
  window.location.reload();
}

/** Stored category values (Vietnamese, as read from the certificate). */
export const categoryValues = vi.confirm.categories;

/** Categories are stored as their Vietnamese value; show them in the current language. */
export function categoryLabel(value: string) {
  const i = vi.confirm.categories.indexOf(value);
  return i >= 0 ? copy.confirm.categories[i] : value;
}
