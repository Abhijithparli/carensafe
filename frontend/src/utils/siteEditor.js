import { fieldType } from "./content";

/**
 * Website editor (Admin › Website editor): the editor shows the real website in a frame with this name. Only there, every
 * editable text ends in an invisible marker and every picture address in "#cms=<id>", so a click on the page can be traced
 * back to the content it shows. Visitors never get either.
 */
export const EDITOR_FRAME = "cns-site-editor";

const isInsideEditor = () => {
  try {
    return window.name === EDITOR_FRAME && window.parent !== window && window.parent.location.origin === window.location.origin;
  } catch {
    return false; // framed by another website
  }
};
export const IS_EDITING = isInsideEditor();

const ids = new Map();
const spots = []; // id → { key: "home.hero", path: ["cards", 0, "title"], value }
const sections = new Map(); // key → its content without markers

export const findSpot = (id) => spots[id];
export const findSpotId = (key, path) => ids.get(JSON.stringify([key, path]));
export const sectionContent = (key) => sections.get(key);

const register = (key, path, value) => {
  const name = JSON.stringify([key, path]);
  if (!ids.has(name)) ids.set(name, spots.length);
  const id = ids.get(name);
  spots[id] = { key, path, value };
  return id;
};

// Zero-width characters: \u200B <id in binary, \u200C = 0, \u200D = 1> \u200B
const MARKER = /\u200B([\u200C\u200D]+)\u200B/g;
const PICTURE_MARKER = /#cms=(\d+)$/;
const toMarker = (id) => `\u200B${[...id.toString(2)].map((bit) => (bit === "1" ? "\u200D" : "\u200C")).join("")}\u200B`;

export const stripMarkers = (text) => text.replace(MARKER, "");
export const markersOf = (text) => [...text.matchAll(MARKER)].map(([, bits]) => parseInt([...bits].map((bit) => (bit === "\u200D" ? "1" : "0")).join(""), 2));
export const pictureMarkerOf = (src) => {
  const found = src.match(PICTURE_MARKER);
  return found ? [Number(found[1])] : [];
};

// Fields the website compares or never shows as text
const UNMARKED = ["link", "icon", "switch"];
const isHiddenField = (name) => name === "group" || /(Description|Placeholder)$/.test(name);

const markField = (key, path, name, original, value) => {
  const type = fieldType(name, original);
  if (type === "list") return value.map((entry, index) => markField(key, [...path, index], "", original[0] ?? "", entry));
  if (type === "group") {
    return Object.fromEntries(Object.entries(value).map(([field, inner]) => [field, markField(key, [...path, field], field, original[field], inner)]));
  }
  if (!value || UNMARKED.includes(type) || isHiddenField(name)) return value;
  const id = register(key, path, value);
  return type === "image" ? `${value}#cms=${id}` : `${value}${toMarker(id)}`;
};

/** The content of a section with every text and picture marked. */
export const markContent = (key, original, value) => {
  sections.set(key, value);
  return markField(key, [], "", original, value);
};

/** Messages between the editor page and the website in its frame: same website only, and only from each other. */
export const sendMessage = (target, message) => target?.postMessage({ from: EDITOR_FRAME, ...message }, window.location.origin);
export const isMessageFrom = (event, source) => event.origin === window.location.origin && event.source === source && event.data?.from === EDITOR_FRAME;
