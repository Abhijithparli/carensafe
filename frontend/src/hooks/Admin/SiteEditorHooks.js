import { useReducer } from "react";

const HISTORY_LIMIT = 100;
const TYPING_PAUSE_MS = 1200;
const DRAFTS = "cns_editor_drafts";

// Unpublished changes survive leaving the editor or a reload (this tab only)
const readDrafts = () => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFTS)) || {};
  } catch {
    return {};
  }
};
export const keepDrafts = (drafts) => {
  try {
    sessionStorage.setItem(DRAFTS, JSON.stringify(drafts));
  } catch {
    // Storage full or blocked: only the safety net is lost
  }
};

const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const without = (drafts, key) => Object.fromEntries(Object.entries(drafts).filter(([name]) => name !== key));

const reducer = (state, action) => {
  const { drafts, past, future } = state;
  switch (action.type) {
    // edit(value) makes the new content of a section; `saved` is what is published now
    case "edit": {
      const { key, saved, edit, isTyping, time } = action;
      const old = drafts[key] ?? saved;
      const value = edit(old);
      if (isSame(value, old)) return state;
      const next = isSame(value, saved) ? without(drafts, key) : { ...drafts, [key]: value };
      // Typing in a field is one step to undo, not one per letter
      const isSameStep = isTyping && state.typing?.key === key && time - state.typing.time < TYPING_PAUSE_MS;
      return {
        drafts: next,
        past: isSameStep ? past : [...past, drafts].slice(-HISTORY_LIMIT),
        future: [],
        typing: isTyping ? { key, time } : null,
      };
    }
    case "undo":
      return past.length ? { drafts: past.at(-1), past: past.slice(0, -1), future: [drafts, ...future], typing: null } : state;
    case "redo":
      return future.length ? { drafts: future[0], past: [...past, drafts], future: future.slice(1), typing: null } : state;
    // Published sections are no longer drafts; steps before a publish can't be undone
    case "published":
      return { drafts: without(drafts, action.key), past: [], future: [], typing: null };
    case "discard":
      return { drafts: {}, past: [...past, drafts], future: [], typing: null };
    default:
      return state;
  }
};

/** Unpublished content by section key ({ "home.hero": value }) with undo and redo. */
export const useContentDrafts = () => useReducer(reducer, null, () => ({ drafts: readDrafts(), past: [], future: [], typing: null }));
