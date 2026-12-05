import { svg, url } from 'virtual:live-qr';
import { copy } from '../copy';
import s from './LiveQr.module.css';

/** Desktop only: QR to the deployed prototype, generated at build time. */
export function LiveQr() {
  return (
    <figure className={s.card}>
      <div className={s.code} role="img" aria-label={copy.demo.qrLabel(url)} dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className={s.caption}>
        <strong>{copy.demo.qrTitle}</strong>
        <span className={s.url}>{url.replace(/^https?:\/\//, '')}</span>
      </figcaption>
    </figure>
  );
}
