import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLocation, type Location } from 'react-router-dom';
import { copy } from '../copy';
import { historyIdx, recordEntry, type NavState } from '../lib/nav';
import { DemoPanel } from './DemoPanel';
import { LiveQr } from './LiveQr';
import { InstallBanner } from './InstallBanner';
import { shouldOfferInstall } from '../lib/install';
import s from './Layout.module.css';

/* ---------- contexts ---------- */

type ToastMsg = { id: number; label: string; amount?: number };
const ToastCtx = createContext<(msg: Omit<ToastMsg, 'id'>) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

const FrameCtx = createContext<{ frame: RefObject<HTMLDivElement>; overlay: HTMLDivElement | null }>({
  frame: { current: null },
  overlay: null,
});
export const useFrame = () => useContext(FrameCtx);

const DemoCtx = createContext<{ open: () => void }>({ open: () => {} });
export const useDemoPanel = () => useContext(DemoCtx);

/** Render sheets/overlays above the screen stack, clipped to the phone frame. */
export function FramePortal({ children }: { children: ReactNode }) {
  const { overlay } = useFrame();
  return overlay ? createPortal(children, overlay) : null;
}

function useWide() {
  const q = '(min-width: 501px)';
  const [wide, setWide] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

/* ---------- push / pop direction ---------- */

type Dir = 'push' | 'pop';

function useDirection(location: Location): Dir {
  const prevIdx = useRef(historyIdx());
  const lastKey = useRef(location.key);
  const dir = useRef<Dir>('push');
  if (lastKey.current !== location.key) {
    const idx = historyIdx();
    const forcedPop = (location.state as NavState)?.dir === 'pop';
    dir.current = forcedPop || idx < prevIdx.current ? 'pop' : 'push';
    prevIdx.current = idx;
    lastKey.current = location.key;
  }
  useEffect(() => recordEntry(location.pathname), [location]);
  return dir.current;
}

const ease = [0.22, 1, 0.36, 1] as const;

const paneVariants = {
  enter: (d: Dir) => ({ x: d === 'push' ? '100%' : '-30%', zIndex: d === 'push' ? 2 : 1 }),
  center: { x: 0, transition: { duration: 0.25, ease } },
  exit: (d: Dir) => ({ x: d === 'push' ? '-30%' : '100%', zIndex: d === 'push' ? 1 : 2, transition: { duration: 0.25, ease } }),
};
const fadeVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

/* ---------- layout ---------- */

export function Layout({ renderRoutes }: { renderRoutes: (location: Location) => ReactNode }) {
  const location = useLocation();
  const dir = useDirection(location);
  const reduce = useReducedMotion();
  const wide = useWide();
  const frame = useRef<HTMLDivElement>(null);
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [offerInstall, setOfferInstall] = useState(shouldOfferInstall);

  const [toast, setToast] = useState<ToastMsg | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = useCallback((msg: Omit<ToastMsg, 'id'>) => {
    window.clearTimeout(toastTimer.current);
    setToast({ ...msg, id: Date.now() });
    toastTimer.current = window.setTimeout(() => setToast(null), 2500);
  }, []);

  const frameCtx = useMemo(() => ({ frame, overlay }), [overlay]);
  const demoCtx = useMemo(() => ({ open: () => setPanelOpen(true) }), []);

  return (
    <DemoCtx.Provider value={demoCtx}>
      <ToastCtx.Provider value={showToast}>
        <FrameCtx.Provider value={frameCtx}>
          <div className={s.page}>
            <div className={`${s.frame} ${offerInstall ? s.withBanner : ''}`} ref={frame}>
              {offerInstall && <InstallBanner onDismiss={() => setOfferInstall(false)} />}
              <AnimatePresence initial={false} custom={dir}>
                <motion.div
                  key={location.pathname}
                  className={s.pane}
                  custom={dir}
                  variants={reduce ? fadeVariants : paneVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {renderRoutes(location)}
                </motion.div>
              </AnimatePresence>

              <div className={s.overlay} ref={setOverlay} />

              <div className={s.toastWrap} aria-live="polite" role="status">
                <AnimatePresence>
                  {toast && (
                    <motion.div
                      key={toast.id}
                      className={s.toast}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
                      transition={{ duration: 0.25 }}
                    >
                      {toast.amount !== undefined && (
                        <>
                          <span className={s.toastAmount}>{copy.reward.amount(toast.amount)}</span>
                          <span className={s.toastDot} aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{toast.label}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!wide && panelOpen && (
                <div className={s.panelSheet} role="dialog" aria-modal="true" aria-label={copy.demo.title}>
                  <DemoPanel onClose={() => setPanelOpen(false)} />
                </div>
              )}
            </div>

            {wide && (
              <aside className={s.side} aria-label={copy.demo.title}>
                <DemoPanel />
                <LiveQr />
              </aside>
            )}
          </div>
        </FrameCtx.Provider>
      </ToastCtx.Provider>
    </DemoCtx.Provider>
  );
}
