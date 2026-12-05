import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import QRCode from 'qrcode'

const LIVE_URL = process.env.VITE_LIVE_URL ?? 'https://vietpay-onboarding-proto.vercel.app'

/** Generates the "open on your phone" QR as inline SVG at build time (no external service). */
function liveQr(): Plugin {
  const id = 'virtual:live-qr'
  return {
    name: 'live-qr',
    resolveId: (source) => (source === id ? '\0' + id : null),
    async load(source) {
      if (source !== '\0' + id) return null
      const svg = await QRCode.toString(LIVE_URL, {
        type: 'svg',
        margin: 0,
        errorCorrectionLevel: 'M',
        color: { dark: '#111214', light: '#ffffff' },
      })
      return `export const url = ${JSON.stringify(LIVE_URL)};\nexport const svg = ${JSON.stringify(svg)};`
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), liveQr()],
})
