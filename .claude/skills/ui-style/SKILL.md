---
name: ui-style
description: CareNSafe frontend UI style guide and review checklist — customer storefront theme (brand gradient, blush/off-white bands, pink accents, serif accent words) and admin theme (slate + indigo), Tailwind v4 rules, layout containers, responsive/mobile-first, loading/empty/error states, toasts, lucide icons, framer-motion usage, and accessibility. Use when building or restyling any page or component in frontend/, or when asked to review UI consistency.
---

# CareNSafe UI style

The source of truth is the existing code: before writing a component, open its nearest sibling
(`frontend/src/components/<Feature>/` or `pages/<Feature>/`) and match it. `frontend/CLAUDE.md` ("UI standards for
new pages") has the full rules; this skill is the working checklist.

## Tailwind v4 rules
- Utility classes only. No new CSS files, no inline `style` (except existing gradient patterns).
- Never build class names dynamically (`bg-${color}-50` is not generated). Map states to full strings:
  `const TONE = { active: 'bg-emerald-50 text-emerald-700', blocked: 'bg-rose-50 text-rose-700' }`.
- `tailwind.config.js` is ignored by Tailwind v4. Theme tokens live in `src/index.css` (`@theme`), e.g. `font-accent`.
- `index.css` gives `body` a dark background: every page sets its own root background.

## Customer theme (storefront, auth, account pages)
- Root: `min-h-screen flex flex-col font-sans` + `PAGE_BACKGROUND`, with `<Header />` and `<Footer />`.
- Use the constants in `src/constants/customerTheme.js` instead of retyping classes:
  `CONTAINER` (`max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8`), `CONTAINER_BLEED` (edge-to-edge scrollers),
  `PAGE_BACKGROUND`, `BRAND_GRADIENT`, `PINK_BUTTON`, `FOCUS_RING`.
- Colours: headings `text-[#1e1a3a] font-extrabold`; accent `#d6008a`; brand gradient
  `bg-gradient-to-r from-[#3b2a8a] via-[#7c3aed] to-[#d6008a]` (primary buttons, highlighted words with
  `bg-clip-text text-transparent`).
- Section headings: `components/Home/SectionHeading` (eyebrow pill + one `font-accent italic` serif word).
- Sections alternate off-white / white / blush gradient bands; prefer CSS radial gradients over big `blur-[…]` blobs.
- Cards: `bg-white border border-slate-100 rounded-2xl`, hover
  `hover:shadow-[0_8px_24px_rgba(59,42,138,0.10)] hover:-translate-y-1 transition-all duration-200`.
- Money: rupees with `₹` and Indian grouping (`toLocaleString('en-IN')`); wallet / payment amounts arrive in paise —
  convert with the helpers in `src/utils/wallet.js` / `order.js`, never inline `/ 100` scattered around.

## Admin theme (inside `AdminDashboardLayout`)
- Wrapper `p-6 max-w-7xl mx-auto`, slate text.
- Primary buttons `bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold`.
- Cards `bg-white rounded-2xl border border-slate-100 shadow-sm`.
- Tables inside `overflow-x-auto`; header row `bg-slate-50/80` with uppercase `text-[12px]` labels.
- Status pills: emerald = active / paid / delivered, rose = blocked / inactive / failed, amber = pending.
- Lists use `components/common/Pagination.jsx`; search inputs debounce 400 ms and reset to page 1.

## Layout and responsiveness
- Mobile-first: base classes for phones, then `sm:` / `md:` / `lg:`. Grids start at `grid-cols-1`.
- No fixed widths without a fallback (`w-full sm:w-[320px]`); tables scroll horizontally; nothing overflows at 360 px.
- Tap targets at least 40 px high on mobile; sticky mobile action bars follow `MobileCheckoutBar.jsx`.

## States and feedback
- Every data view has loading (`Loader2` from lucide with `animate-spin`, or a skeleton like `CartSkeleton`), empty
  (icon + title + hint + next action), and error (rose message + retry where sensible) states.
- Toasts via `react-hot-toast` in mutation `onSuccess` / `onError` only, never during render.
  Inline rose banners for form-level API errors (`error?.response?.data?.message`).
- Disable submit buttons and show a spinner while `isPending`.
- Show what the server decided: e.g. order actions come from `canCancel` / `canReturn`; never re-implement rules in UI.

## Icons, type, motion
- Icons: `lucide-react` only, sized with `w-4 h-4` / `w-5 h-5`, `aria-hidden` when decorative.
- Fonts: Inter (`font-sans`), Outfit (display), Playfair (`font-accent`, single accent words only).
- Motion: `framer-motion` through `LazyMotion` + `domAnimation` + `m.*` (see `components/Home/Reveal.jsx`), subtle:
  opacity + 8–16 px y, 0.2–0.3 s. Page sections and modals only, not every list row. Respect reduced motion
  (`motion-reduce:` utilities / `useReducedMotion`).

## Accessibility
- Every input has a `<label>` (or `aria-label`); errors linked with `aria-describedby`.
- Visible focus: `FOCUS_RING` (customer) or `focus-visible:ring-2 focus-visible:ring-indigo-500` (admin).
- Text contrast ≥ 4.5:1 (no `text-slate-300` on white for body text). Images have meaningful `alt` or `alt=""`.
- Modals use `components/common/Modal.jsx` / `ConfirmDialog.jsx` (focus handling, Escape to close).

## Pages
- New routes are lazy-loaded (`React.lazy` + `Suspense` fallback) and call `usePageTitle("…")`.
- Paths from `FRONTEND_ROUTES`, API paths from `API_ROUTES`; no literals.

## Review checklist (run before finishing UI work)
1. Compare against the sibling component: spacing, radius (`rounded-xl` / `rounded-2xl`), colours, font weights.
2. Check 360 px, 768 px and 1280 px widths (or reason through the breakpoints if no browser is available).
3. Loading, empty and error states all render.
4. Keyboard: Tab order, visible focus, Enter / Escape on dialogs.
5. `npx eslint <changed files>` (no new errors) and `npm run build` in `frontend/`.
6. Report what was checked visually and what wasn't.
