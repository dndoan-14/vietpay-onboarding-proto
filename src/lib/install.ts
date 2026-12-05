const DISMISS_KEY = 'vp-a2hs-dismissed';

/** Safari on iPhone/iPad (iPadOS reports as a touch Mac). In-app browsers can't add to Home Screen. */
export function isIOSSafari() {
  const ua = navigator.userAgent;
  const iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|GSA|FBAN|FBAV|Instagram|Line\//.test(ua);
  return iOS && !otherBrowser && /Safari/.test(ua);
}

export function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function wasDismissed() {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export function rememberDismiss() {
  try {
    localStorage.setItem(DISMISS_KEY, '1');
  } catch {
    /* storage unavailable: hides for this visit only */
  }
}

export const shouldOfferInstall = () => isIOSSafari() && !isStandalone() && !wasDismissed();
