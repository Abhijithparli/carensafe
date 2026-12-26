import { BTN_LG, BTN_PLUM, FOCUS_RING, INPUT_BASE } from "../../constants/customerTheme";

// Shared by the login, signup, code and new-password forms
export const authInput = (error) => `${INPUT_BASE} h-13 focus:bg-white ${error ? "border-rose-400 bg-rose-50/60!" : "border-iris-100 bg-cream!"}`;
export const AUTH_SUBMIT = `${BTN_PLUM} ${BTN_LG} w-full`;
export const AUTH_LINK = `inline-flex min-h-10 items-center rounded-lg text-sm font-semibold text-brand-700 underline-offset-4 hover:underline disabled:pointer-events-none disabled:opacity-60 ${FOCUS_RING}`;
