import { FRONTEND_ROUTES } from "../constants/frontendRoutes";
import { fieldType, isAddress } from "./content";

// Rules that turn the original content of a section (src/content) into form fields

const LABELS = {
  eyebrow: "Small heading",
  accent: "Title, coloured words",
  titleEnd: "Title, last words",
  secondButton: "Second button",
  spots: "Points on the picture",
  statement: "Highlighted sentence",
  quote: "Quote",
  image: "Picture",
  imageDescription: "Picture description (for screen readers)",
  visible: "Show this section on the website",
  link: "Goes to",
  body: "Text",
  items: "Entries",
  points: "Bullet points",
  length: "Length in mm",
  minutes: "Reading time in minutes",
  phone2: "Second phone",
  mapLink: "Map link",
  when: "When it happens",
  signs: "Things you may notice",
  guestText: "Text for visitors",
  guestButton: "Button for visitors",
  partnerText: "Text for partners",
  memberButton: "Button for partners",
  trackLink: "Name of the order tracking link",
  partnersLink: "Name of the partner link",
  updated: "Last updated",
};

const readable = (name) => {
  const words = name.replace(/([A-Z])/g, " $1").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};
export const fieldLabel = (name) => LABELS[name] || readable(name);

// What to call an entry of a list while it is closed
export const entryTitle = (entry, index) => {
  const text = typeof entry === "string" ? entry : ["title", "name", "question", "label", "myth", "text"].map((name) => entry[name]).find(Boolean);
  return text || `Entry ${index + 1}`;
};

/** First thing that would break the page, or null: a missing picture or an address that leads nowhere. */
export const contentProblem = (original, value, name = "") => {
  const type = fieldType(name, original);
  if (type === "list") return value.map((entry) => contentProblem(original[0] ?? "", entry)).find(Boolean) || null;
  if (type === "group") return Object.keys(original).map((key) => contentProblem(original[key], value[key], key)).find(Boolean) || null;
  if (type === "image" && !value) return "One entry has no picture yet. Upload one before saving.";
  if (type === "link" && value.trim() && !isAddress(value.trim())) return `“${value}” isn’t a full address. Use a page like /shop or a link starting with https://`;
  return null;
};

export const PAGE_LINKS = [
  { value: FRONTEND_ROUTES.LANDING, label: "Home" },
  { value: FRONTEND_ROUTES.SHOP, label: "Shop" },
  { value: `${FRONTEND_ROUTES.SHOP}?combo=true`, label: "Shop: combo packs" },
  { value: FRONTEND_ROUTES.ABOUT, label: "Our story" },
  { value: FRONTEND_ROUTES.MENSTRUAL_HEALTH, label: "Menstrual health" },
  { value: FRONTEND_ROUTES.DISCOVER, label: "Discover" },
  { value: FRONTEND_ROUTES.AFFILIATE, label: "Partner programme" },
  { value: FRONTEND_ROUTES.CONTACT, label: "Contact" },
  { value: FRONTEND_ROUTES.POLICIES, label: "Policies" },
  { value: FRONTEND_ROUTES.TRACK_ORDER, label: "Track my order" },
];
