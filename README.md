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

## How to try it

**On a desktop browser**

1. Open the live link. The app runs in a 390×844 phone frame, in English by default.
2. Use the **Demo controls** panel on the right to switch to Tiếng Việt, reset, force capture or eKYC results, or jump to any screen.
3. Scan the QR code under the panel to open the same prototype on your phone.

**On a phone**

1. Scan the QR from the desktop page, or open the live link directly. On a phone the app fills the screen, with no fake frame.
2. Long-press the `vietpay.` wordmark (about 1 second) to open Demo controls. **Reset demo** starts over.
3. A good run:
   - Scan the certificate; the first try fails with glare, retake.
   - Confirm the details; the flagged address must be checked.
   - Open the payout account; eKYC stops at step 2, retry.
   - Review and submit, then see points climb to 300 on Home.

**Full screen (installed)**

- **iPhone (Safari):** tap the black "Add to Home Screen for full screen" banner and follow the two steps: Share, then **Add to Home Screen**. Open Vietpay from the new Home Screen icon to run it without browser bars. The banner doesn't show inside the installed app, and × hides it for good.
- **Android (Chrome):** menu ⋮ → **Install app** (or **Add to Home screen**).

Progress and the language choice are kept on the device, including after a refresh or reopening the app.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Above 500px wide, the app renders in a 390×844 phone frame with a **Demo controls** panel beside it. At 500px or less it goes full screen; long-press the `vietpay.` wordmark to open the panel. From the panel you can:

- Reset the demo.
- Switch the language between English (default) and Tiếng Việt. The choice is saved in `localStorage` (`vp-lang`) and the page reloads with progress kept.
- Force the capture result.
- Force the eKYC result.
- Jump to any screen.

Progress is saved in `localStorage` (`vp-proto-v1`), so a refresh keeps it.

## Stack

Vite, React 18, TypeScript, CSS modules, Framer Motion, canvas-confetti and React Router. State lives in a single `useReducer` store (`src/store.tsx`). All UI strings are in `src/copy/vi.ts` and `src/copy/en.ts` (same shape, typed against `vi`). The UI defaults to English. Business data from the certificate (name, address, the document title on the fake paper) stays in Vietnamese, and categories are stored as their Vietnamese value and shown in the current language.

| Route | Screen |
|---|---|
| `/` | 3 · Setup hub (7b = hub with reward toast) |
| `/license/capture` | 5 · Capture certificate |
| `/license/confirm`, `/license/manual` | 6 · Confirm details / manual entry |
| `/account` | 7 · Open payout account (7c when stopped at step 2) |
| `/account/bank` | Simulated PVcomBank SDK |
| `/review` | 8 · Review and submit |
| `/home` | 9a submitted sheet · 9b home while waiting |

## Spec changes

The hi-fi design references (Claude Design canvas, hi-fi v2) win over `prototype-spec.md` wherever the two differ. Changes from the written spec:

- **Font stack:** `BlinkMacSystemFont` added after `-apple-system`, so Chrome and Edge on macOS render SF Pro like the refs. Other platforms still fall back to Be Vietnam Pro.
- **Hub (3):**
  - The avatar is a white circle with dark initials.
  - Cards are 12px apart, with 17px titles and 14px meta, both truncated with "…".
  - The locked task shows a grey filled circle.
  - The "Cần chuẩn bị" note is 14px.
- **Capture (5):**
  - Empty viewer shows "Đặt giấy vào khung" with a document icon.
  - Checking uses four criteria: Ảnh rõ nét · Đủ 4 góc · Kiểm tra độ lóa · Đọc số đăng ký và tên hộ. Pending items show an empty circle and the current one a spinner. A disabled "Tiếp tục" button is shown while checking.
  - Error copy is "⚠ Số đăng ký bị lóa" / "Tắt đèn trần hoặc nghiêng nhẹ tờ giấy, rồi chụp lại. Những gì bạn đã làm vẫn được giữ." A red box marks the registration-number area instead of a glare blob in the bottom corner. The secondary button reads "Nhập tay thay vì chụp".
  - The success badge sits on the paper's top-right corner.
  - "Tải PDF" and "Nhập tay" are bold, not underlined.
- **Confirm (6):**
  - Grey page with no border on the list.
  - The flagged address keeps its "Địa chỉ" label, shows "Ảnh hơi mờ, xem lại" on the right and puts the pen icon beside the value.
  - Labels are 14px, values 18px.
- **Account (7 / 7c):**
  - All step circles have a black outline.
  - The failed step is a solid amber circle with a white "!", and its subtitle is muted.
  - The step after a stop is greyed.
  - The note text is ink-coloured.
- **Review (8):**
  - Box icon for the store and a person icon for the owner.
  - "Sửa" is bold, not underlined.
  - In the consent line, only "điều khoản dành cho đối tác" is underlined.
- **Submitted / home (9a / 9b):**
  - 9a: "Để sau" is a plain text button and the sheet backdrop is darker.
  - 9b: no avatar in the header. The "now" step is an amber ring with a dot, its subtitle is muted, and the locked step is an empty dashed circle. "Chuẩn bị" sits under its subtitle. The ePOS tab uses a POS icon.
- **Submit reward:** submitting adds a `+100 điểm · Đã nộp hồ sơ` reward, so every task gets the same reward moment. Home plays it (toast, fly, 200 → 300 count-up, confetti) once the 9a sheet closes, so the chip isn't hidden behind the sheet.

## Quyết định ngoài spec

Where the spec and the refs are silent:

- **Done task cards on the hub can't be tapped.** Edits go through "Sửa" on the review screen. Confirming again from there returns to review and doesn't award points twice.
- **Manual entry (`/license/manual`) has its own subtitle**, because the photo version says the data was read from the paper.
- **The account screen after eKYC is done** shows all steps checked and a "Về trang thiết lập" button. It's only reachable from the demo panel.
- **"Ngân hàng" and "Thêm" tabs, "Xem" and "Chuẩn bị"** show the toast "Sẽ có trong bản tiếp theo".
- **The share sheet** copies the link to the clipboard and shows "Đã sao chép link", with mock Zalo / Messenger / SMS / Sao chép buttons.
- **Commit history:** the screens were built and checked in the §6 order, but git was set up after the first build. The early work is one commit; the design-ref pass is committed per screen.

## Designed in Figma/Claude Design, not built

- Real camera, OCR and the PVcomBank SDK.
- Phone number and OTP (screens 1–2b), the approval wait, screen 11, and the 1.000đ test (10a–10d).
- The points page and redemption.
- Smart POS ordering. "Chuẩn bị", "Xem" and the other tabs show "Sẽ có trong bản tiếp theo".

## AI usage

Built with Claude Code from a written spec (`prototype-spec.md`), covering the design tokens, screens, state model and acceptance checklist. Claude Code scaffolded the project, wrote the screens and checked each flow in headless Chrome. The design decisions and the spec are the author's.

Prototype · dữ liệu giả · Daniel Doan
