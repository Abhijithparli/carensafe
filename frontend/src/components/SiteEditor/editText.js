import { fieldType } from "../../utils/content";
import { markersOf, stripMarkers } from "../../utils/siteEditor";

// Browsers keep no cursor inside a <button>: its text is typed in a box laid over it
const placeOver = (input, node) => {
  const range = document.createRange();
  range.selectNodeContents(node);
  const { left, top, width } = range.getBoundingClientRect();
  const { font, letterSpacing, textTransform } = window.getComputedStyle(node.parentElement);
  Object.assign(input.style, { font, letterSpacing, textTransform, left: `${left - 4}px`, top: `${top - 2}px`, minWidth: `${width + 12}px` });
  input.style.cssText += "position:fixed;z-index:400;max-width:90vw;padding:2px 4px;border-radius:6px;background:#fff;color:#2a1657;";
  document.body.append(input);
};

/**
 * Typing straight on the page: a text on the page (`node`) is swapped for an editable copy until it is finished.
 * Returns null when the text can't be edited in place (it is only a part of what is saved, or joined with other texts).
 * `onDone(value)` gets the new saved text, or undefined when nothing changed.
 */
export const editText = ({ node, value, path }, onDone) => {
  const shown = stripMarkers(node.nodeValue);
  if (markersOf(node.nodeValue).length !== 1) return null;
  const start = value.indexOf(shown);
  if (start < 0 || value.indexOf(shown, start + 1) >= 0) return null;
  const isLong = fieldType(path.at(-1), "") === "long";

  const original = node.nodeValue;
  const input = document.createElement("span");
  input.textContent = shown;
  input.style.cssText = "white-space:pre-wrap;outline:none;cursor:text;user-select:text;-webkit-user-select:text;min-width:1ch;";
  input.setAttribute("role", "textbox");
  input.setAttribute("aria-label", "Edit text");
  try {
    input.contentEditable = "plaintext-only";
  } catch {
    input.contentEditable = "true"; // older browsers
  }
  // The page's own text node stays in place (empty), so the page can still be drawn again around it
  const isInButton = Boolean(node.parentElement.closest("button"));
  if (isInButton) placeOver(input, node);
  else {
    node.parentNode.insertBefore(input, node);
    node.nodeValue = "";
  }
  input.focus({ preventScroll: true });
  window.getSelection().selectAllChildren(input);
  window.getSelection().collapseToEnd();

  let isOpen = true;
  const finish = (isSaved) => {
    if (!isOpen) return;
    isOpen = false;
    window.removeEventListener("scroll", save);
    const typed = stripMarkers(input.textContent).replace(/\u00A0/g, " ").trim();
    input.remove();
    if (node.nodeValue === "") node.nodeValue = original;
    onDone(isSaved && typed !== shown.trim() ? value.slice(0, start) + typed + value.slice(start + shown.length) : undefined);
  };

  const save = () => finish(true);
  if (isInButton) window.addEventListener("scroll", save);
  input.addEventListener("blur", save);
  input.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Escape") finish(false);
    if (event.key === "Enter" && !event.isComposing && !(isLong && event.shiftKey)) {
      event.preventDefault();
      finish(true);
    }
  });
  input.addEventListener("paste", (event) => {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, isLong ? text : text.replace(/\s+/g, " "));
  });
  return { input, finish };
};
