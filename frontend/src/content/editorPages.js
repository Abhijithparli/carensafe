import { FRONTEND_ROUTES, healthArticlePath, policyPath } from "../constants/frontendRoutes";
import { CONTENT_PAGES } from ".";
import { ARTICLES, GUIDE_SLUGS } from "./articles";
import { POLICIES, POLICY_SLUGS } from "./policies";

const keysOf = (id, names) => (names || Object.keys(CONTENT_PAGES.find((page) => page.id === id).sections)).map((name) => `${id}.${name}`);

/**
 * The pages of the website editor: where they are and which sections they show, in the order of the page. The product page
 * gets its address from the first product in the shop.
 */
export const EDITOR_PAGES = [
  { id: "home", label: "Home", path: FRONTEND_ROUTES.LANDING, sections: [...keysOf("home"), "health.calculator"] },
  { id: "shop", label: "Shop", path: FRONTEND_ROUTES.SHOP, sections: keysOf("shop", ["hero", "empty", "guide", "benefits", "closing"]) },
  { id: "product", label: "Product page", path: null, sections: keysOf("shop", ["features", "padUse", "razorUse"]) },
  { id: "about", label: "Our Story", path: FRONTEND_ROUTES.ABOUT, sections: keysOf("about") },
  { id: "health", label: "Menstrual Health", path: FRONTEND_ROUTES.MENSTRUAL_HEALTH, sections: keysOf("health") },
  { id: "discover", label: "Discover", path: FRONTEND_ROUTES.DISCOVER, sections: keysOf("discover") },
  { id: "contact", label: "Contact", path: FRONTEND_ROUTES.CONTACT, sections: [...keysOf("contact"), "site.brand"] },
  { id: "affiliate", label: "Partner programme", path: FRONTEND_ROUTES.AFFILIATE, sections: keysOf("affiliate") },
  { id: "login", label: "Log in", path: FRONTEND_ROUTES.LOGIN, sections: ["site.login"] },
  { id: "signup", label: "Sign up", path: FRONTEND_ROUTES.SIGNUP, sections: ["site.signup"] },
  { id: "cart", label: "Empty cart and wishlist", path: FRONTEND_ROUTES.CART, sections: ["site.emptyCart", "site.emptyWishlist"] },
  { id: "missing", label: "Page not found", path: "/page-not-found", sections: ["site.notFound"] },
  ...GUIDE_SLUGS.map((slug) => ({
    id: `guide-${slug}`,
    group: "Health guides",
    label: ARTICLES.sections[slug].label,
    path: healthArticlePath(slug),
    sections: [`${ARTICLES.id}.${slug}`, "health.notes"],
  })),
  { id: "policies", group: "Policies", label: "Policy list", path: FRONTEND_ROUTES.POLICIES, sections: ["policies.overview"] },
  ...POLICY_SLUGS.map((slug) => ({
    id: `policy-${slug}`,
    group: "Policies",
    label: POLICIES.sections[slug].label,
    path: policyPath(slug),
    sections: [`${POLICIES.id}.${slug}`],
  })),
];

// Shown around every page
export const SHARED_SECTIONS = ["site.announcement", "site.menu", "site.brand", "site.footer"];

const SECTIONS = Object.fromEntries(CONTENT_PAGES.flatMap((page) => Object.entries(page.sections).map(([name, section]) => [`${page.id}.${name}`, section])));
/** { label, hint, value } of a section by its key ("home.hero") */
export const sectionByKey = (key) => SECTIONS[key];

export const pageByPath = (path) => EDITOR_PAGES.find((page) => page.path === path) || (path.startsWith("/product/") ? EDITOR_PAGES.find(({ id }) => id === "product") : null);
