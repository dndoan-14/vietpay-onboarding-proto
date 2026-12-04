# Vietpay merchant onboarding · setup hub prototype

A mobile web prototype of one part of the redesigned Vietpay merchant onboarding: the **setup hub loop**. From the hub, the merchant:

1. Captures the business registration certificate. The first attempt always fails with glare.
2. Confirms the fields read from the photo, with validation and a flagged address.
3. Opens the payout account through a simulated PVcomBank eKYC, which stops at step 2 the first time.
4. Reviews and submits, then lands on the home screen with the "path to first payment" roadmap.

Each completed task updates the game-like layer: the points chip (0 → 100 → 200 → 300), the `+100` toast and fly-in, the task pills, the hub progress and the time-left label.

> **All data is fake.** There is no backend, camera, OCR or bank SDK. Delays are simulated with `setTimeout`.

- **Live:** https://vietpay-onboarding-proto.vercel.app
- **Repo:** https://github.com/dndoan-14/vietpay-onboarding-proto

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Above 500px wide, the app renders in a 390×844 phone frame with a **Demo controls** panel beside it. At 500px or less it goes full screen; long-press the `vietpay.` wordmark to open the panel. From the panel you can:

- Reset the demo.
- Force the capture result.
- Force the eKYC result.
- Jump to any screen.

Progress is saved in `localStorage` (`vp-proto-v1`), so a refresh keeps it.

## Stack

Vite, React 18, TypeScript, CSS modules, Framer Motion, canvas-confetti and React Router. State lives in a single `useReducer` store (`src/store.tsx`). All UI strings are in `src/copy/vi.ts`.

| Route | Screen |
|---|---|
| `/` | 3 · Setup hub (7b = hub with reward toast) |
| `/license/capture` | 5 · Capture certificate |
| `/license/confirm`, `/license/manual` | 6 · Confirm details / manual entry |
| `/account` | 7 · Open payout account (7c when stopped at step 2) |
| `/account/bank` | Simulated PVcomBank SDK |
| `/review` | 8 · Review and submit |
| `/home` | 9a submitted sheet · 9b home while waiting |

## Designed in Figma/Claude Design, not built

- Real camera, OCR and the PVcomBank SDK.
- Phone number and OTP (screens 1–2b), the approval wait, screen 11, and the 1.000đ test (10a–10d).
- The points page and redemption.
- Smart POS ordering. "Chuẩn bị", "Xem" and the other tabs show "Sẽ có trong bản tiếp theo".

## AI usage

Built with Claude Code from a written spec (`prototype-spec.md`), covering the design tokens, screens, state model and acceptance checklist. Claude Code scaffolded the project, wrote the screens and checked each flow in headless Chrome. The design decisions and the spec are the author's.

Prototype · dữ liệu giả · Daniel Doan
