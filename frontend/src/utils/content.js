import { DEFAULT_ICON } from "../content/icons";

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

// An empty entry with the same fields as `sample` (for "Add" in the admin form, and to fill gaps in saved entries)
export const blankLike = (sample, name) => {
  if (Array.isArray(sample)) return [];
  if (isObject(sample)) return Object.fromEntries(Object.entries(sample).map(([key, value]) => [key, blankLike(value, key)]));
  if (typeof sample === "boolean") return true;
  return name === "icon" ? DEFAULT_ICON : "";
};

/**
 * The saved version of a section on top of its original. Only values of the original's type are used, so an old or partial
 * saved version can never break a page. A saved list replaces the original list as a whole; its entries are checked against
 * the first original entry (at any depth), and what they lack is left empty. `fallback` stands in for missing values.
 */
export const mergeContent = (original, saved, fallback = original) => {
  if (saved === undefined || saved === null) return fallback;
  if (Array.isArray(original)) {
    if (!Array.isArray(saved)) return fallback;
    if (original.length === 0) return saved.filter((item) => typeof item === "string");
    const blank = blankLike(original[0]);
    return saved.filter((item) => typeof item === typeof original[0] && !Array.isArray(item)).map((item) => mergeContent(original[0], item, blank));
  }
  if (isObject(original)) {
    if (!isObject(saved)) return fallback;
    return Object.fromEntries(Object.entries(original).map(([key, value]) => [key, mergeContent(value, saved[key], fallback[key])]));
  }
  return typeof saved === typeof original ? saved : fallback;
};

const IMAGE_FIELDS = ["image", "logo"];
export const isAddress = (text) => /^(\/|#|https?:|mailto:|tel:)/i.test(text);

/** icon | image | link | switch | long | text | list | group. `original` is the value in src/content. */
export const fieldType = (name, original) => {
  if (Array.isArray(original)) return "list";
  if (typeof original === "object") return "group";
  if (typeof original === "boolean") return "switch";
  if (name === "icon") return "icon";
  if (IMAGE_FIELDS.includes(name)) return "image";
  if (name === "link" || (name.endsWith("Link") && isAddress(original))) return "link";
  return name === "body" ? "long" : "text";
};

/** Long text as typed in the admin form: blank line = new paragraph, lines starting with "- " = list. */
export const textBlocks = (text) => {
  // In the website editor the text ends in an invisible marker (utils/siteEditor.js): every block needs it
  const [marker] = text.match(/\u200B[\u200C\u200D]+\u200B$/) || [""];
  return text
    .slice(0, text.length - marker.length)
    .split(/\n\s*\n/)
    .flatMap((part) => {
      const blocks = [];
      for (const line of part.split("\n").map((text) => text.trim()).filter(Boolean)) {
        const last = blocks[blocks.length - 1];
        if (line.startsWith("- ")) {
          if (Array.isArray(last)) last.push(line.slice(2));
          else blocks.push([line.slice(2)]);
        } else if (typeof last === "string") blocks[blocks.length - 1] = `${last} ${line}`;
        else blocks.push(line);
      }
      return blocks;
    })
    .map((block) => (Array.isArray(block) ? block.map((item) => item + marker) : block + marker));
};

export const phoneHref = (phone) => `tel:${phone.replace(/[^\d+]/g, "")}`;
