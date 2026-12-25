import { entryPath, getAt } from "../../utils/contentEdit";
import { findSpot, findSpotId, markersOf, pictureMarkerOf, sectionContent } from "../../utils/siteEditor";

// From a place on the page to the content it shows. A selection is { kind, key, path, element, link?, productId? }:
// kind "text" | "picture" | "entry" (of a list) | "section" | "product"; `link` = address of the link around it.

const TOUCH = 3;
const isInside = (rect, x, y) => x >= rect.left - TOUCH && x <= rect.right + TOUCH && y >= rect.top - TOUCH && y <= rect.bottom + TOUCH;

const textNodesOf = (element) => {
  const nodes = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) if (markersOf(walker.currentNode.nodeValue).length) nodes.push(walker.currentNode);
  return nodes;
};

const spotsIn = (element) => {
  const pictures = element.tagName === "IMG" ? [element] : [...element.querySelectorAll('img[src*="#cms="]')];
  return [...textNodesOf(element).flatMap(({ nodeValue }) => markersOf(nodeValue)), ...pictures.flatMap(({ src }) => pictureMarkerOf(src))].map(findSpot).filter(Boolean);
};

const startsWith = (path, start) => start.every((step, index) => path[index] === step);

// The biggest box around `element` that shows nothing but content of this section (and entry)
const boxOf = (element, key, path) => {
  let box = element;
  while (box.parentElement && !["MAIN", "BODY"].includes(box.parentElement.tagName)) {
    if (!spotsIn(box.parentElement).every((spot) => spot.key === key && startsWith(spot.path, path))) break;
    box = box.parentElement;
  }
  return box;
};

const linkAround = (element) => {
  const address = element.closest("a[href]")?.getAttribute("href");
  return address?.startsWith("/") ? address : null;
};

const rectsOf = (node) => {
  const range = document.createRange();
  range.selectNodeContents(node);
  return [...range.getClientRects()];
};

const productAt = (element) => {
  const card = element.closest("article");
  const address = card?.querySelector('a[href^="/product/"]')?.getAttribute("href") || (element.closest("main") && window.location.pathname);
  const [, productId] = address?.match(/^\/product\/([0-9a-f]{24})/) || [];
  return productId && { kind: "product", productId, element: card || element, link: card ? address : null };
};

/** What the visitor sees at this point: a text first, then a picture, a product, an entry of a list, the section. */
export const spotAt = (x, y) => {
  const stack = document.elementsFromPoint(x, y);
  // The header, the tabs and open windows cover what lies behind them
  const cover = stack[0]?.closest("header, dialog, [role=dialog], [data-tab-bar]");
  const elements = cover ? stack.filter((element) => cover.contains(element)) : stack;

  const textAt = (element, isHit) => {
    const node = [...element.childNodes].find((child) => child.nodeType === Node.TEXT_NODE && markersOf(child.nodeValue).length && isHit(child));
    const spot = node && findSpot(markersOf(node.nodeValue)[0]);
    return spot ? { kind: "text", ...spot, element, node, link: linkAround(element) } : null;
  };
  for (const element of elements) {
    const text = textAt(element, (node) => rectsOf(node).some((rect) => isInside(rect, x, y)));
    if (text) return text;
  }
  // Beside the words, on the same line
  const beside = elements[0] && textAt(elements[0], () => true);
  if (beside) return beside;
  const product = elements[0] && productAt(elements[0]);
  for (const element of elements) {
    if (element.tagName !== "IMG") continue;
    const spot = findSpot(pictureMarkerOf(element.src)[0]);
    if (spot) return { kind: "picture", ...spot, element, link: linkAround(element) };
  }
  if (product) return product;
  for (const element of elements) {
    if (["MAIN", "BODY", "HTML"].includes(element.tagName)) break;
    const [first, ...others] = spotsIn(element);
    if (!first) continue;
    if (others.some(({ key }) => key !== first.key)) break;
    const entry = entryPath(first.path);
    const isEntry = entry && others.every(({ path }) => startsWith(path, entry));
    return selectPart(first.key, isEntry ? entry : [], element);
  }
  return null;
};

/** Selects an entry of a list, or a whole section (empty path). */
export const selectPart = (key, path, element) => ({
  kind: path.length ? "entry" : "section",
  key,
  path,
  element: boxOf(element, key, path),
  link: null,
});

// Where a text, picture, entry or section is on the page now (it is drawn again after every change), or null
export const findPart = (key, path) => {
  const id = findSpotId(key, path);
  const isWanted = (spot) => spot.key === key && startsWith(spot.path, path);
  for (const node of textNodesOf(document.body)) {
    const [own] = markersOf(node.nodeValue);
    if (own === id) return node.parentElement;
    if (isWanted(findSpot(own) || { path: [] })) return boxOf(node.parentElement, key, path);
  }
  const picture = [...document.querySelectorAll('img[src*="#cms="]')].find(({ src }) => isWanted(findSpot(pictureMarkerOf(src)[0])));
  if (!picture) return null;
  return pictureMarkerOf(picture.src)[0] === id ? picture : boxOf(picture, key, path);
};

/** What can be done with a selection. */
export const optionsFor = ({ kind, key, path }) => {
  const content = sectionContent(key);
  if (!content || kind === "product") return {};
  const entry = entryPath(path);
  const group = path.slice(0, -1);
  return {
    entry,
    entryCount: entry ? getAt(content, entry.slice(0, -1))?.length : 0,
    // A button: its text and its address are saved side by side
    linkGroup: kind === "text" && getAt(content, group)?.link !== undefined ? group : null,
    canHide: kind === "section" && content.visible === true,
  };
};
