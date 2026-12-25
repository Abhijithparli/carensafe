// Shared Tailwind class strings for customer-facing pages (full literals so Tailwind can generate them).
// Colours, fonts and radii are the @theme tokens in index.css.

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2";

export const BRAND_GRADIENT = "bg-brand-gradient";

// Compact primary action (Shop now in empty states, etc.)
export const PINK_BUTTON =
  "bg-brand-gradient text-white hover:opacity-90 active:scale-[0.98] transition-all duration-200";

// Page content width
export const CONTAINER = "mx-auto w-full max-w-[1280px] px-5 sm:px-6";

// Wider band: header, home hero, shop
export const SHELL = "mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-12";

// Lets horizontal scrollers run edge-to-edge inside CONTAINER (negative margin = container padding)
export const CONTAINER_BLEED = "-mx-5 px-5 sm:-mx-6 sm:px-6 scroll-px-5 sm:scroll-px-6";

export const PAGE_BACKGROUND = "bg-cream text-ink";

// White card (add the padding). Clickable cards add `surface-lift`
export const CARD_SURFACE = "rounded-card surface";

// Buttons: one variant + one size, e.g. `${BTN_PLUM} ${BTN_LG}`
const BTN =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-btn font-semibold transition-all duration-300 ease-glide active:scale-[0.97] [&_.lucide-arrow-right]:transition-transform [&_.lucide-arrow-right]:duration-300 hover:[&_.lucide-arrow-right]:translate-x-1 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2";
export const BTN_LG = "h-13 px-8 text-base";
export const BTN_MD = "h-11 px-6 text-sm";
// Main action on white
export const BTN_GRADIENT = `${BTN} sheen bg-brand-gradient text-white shadow-glow hover:shadow-glow-iris`;
// Main action on light sections; fades to the brand gradient on hover
export const BTN_PLUM = `${BTN} sheen bg-plum-800 text-cream before:absolute before:inset-0 before:-z-10 before:bg-brand-gradient before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100`;
// On dark sections
export const BTN_WHITE = `${BTN} bg-white text-plum-800 hover:bg-blush`;
export const BTN_OUTLINE = `${BTN} border border-iris-200 bg-white text-ink hover:border-brand-300 hover:bg-cream`;
// Second action on dark sections
export const BTN_GHOST_LIGHT = `${BTN} border border-cream/25 text-cream hover:bg-cream/10`;

// Form fields
export const INPUT_BASE =
  "w-full rounded-2xl border bg-white px-4 text-base text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-brand-500 focus:ring-3 focus:ring-brand-500/12 disabled:opacity-50 md:text-sm";
export const FIELD_LABEL = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft";
