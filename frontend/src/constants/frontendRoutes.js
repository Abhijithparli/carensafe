import { generatePath } from "react-router-dom";

export const FRONTEND_ROUTES = {
  LANDING: "/",
  SIGNUP: "/signup",
  LOGIN: "/login",
  HOME: "/home",

  // Storefront & account
  SHOP: "/shop",
  PRODUCT_DETAIL: "/product/:id", // build links with productDetailPath()
  CARE_SHORTS: "/care-shorts",
  ABOUT: "/about",
  CONTACT: "/contact",
  MENSTRUAL_HEALTH: "/menstrual-health",
  HEALTH_ARTICLE: "/menstrual-health/:slug", // build links with healthArticlePath()
  DISCOVER: "/discover",
  TRACK_ORDER: "/track-order",
  AFFILIATE: "/affiliate",
  POLICIES: "/policies",
  POLICY: "/policies/:slug", // build links with policyPath()
  CART: "/cart",
  CHECKOUT: "/checkout",
  ORDER_SUCCESS: "/order-success/:id", // build links with orderSuccessPath()
  ORDER_DETAIL: "/orders/:id", // build links with orderDetailPath()
  WISHLIST: "/wishlist",
  REWARDS: "/rewards",

  // Profile area: /profile is the dashboard, the rest are its tabs
  PROFILE: "/profile",
  PROFILE_EDIT: "/profile/edit",
  ORDERS: "/profile/orders",
  PROFILE_ADDRESSES: "/profile/addresses",
  WALLET: "/profile/wallet",
  MY_NETWORK: "/profile/network", // network (MLM) accounts only
  MEMBER_DASHBOARD: "/profile/network/members/:userId", // a downline member's dashboard
  REFERRAL: "/r/:code", // affiliate links: remembers the code, then signup

  // Admin Routes
  ADMIN_LOGIN: "/admin/login",
  ADMIN_DASHBOARD: "/admin/dashboard",
  ADMIN_INSIGHTS: "/admin/insights",
  ADMIN_USERS: "/admin/users",
  ADMIN_AUDIT_LOG: "/admin/audit-log",
  ADMIN_SETTINGS: "/admin/settings",
  ADMIN_CONTENT: "/admin/content",
  ADMIN_PRODUCTS: "/admin/products",
  ADMIN_EDIT_PRODUCT: "/admin/products/:id", // build links with adminProductPath()
  ADMIN_ADD_PRODUCTS: "/admin/add-products",
  ADMIN_ORDERS: "/admin/orders",
  ADMIN_ORDER_DETAIL: "/admin/orders/:id", // build links with adminOrderDetailPath()
  ADMIN_RETURNS: "/admin/returns",
  ADMIN_SALES_REPORTS: "/admin/sales-reports",
  ADMIN_NETWORK: "/admin/network",
  ADMIN_NETWORK_SETTINGS: "/admin/roles-tags",
  ADMIN_LEVEL_BONUS: "/admin/level-bonus",
  ADMIN_BONUS_PAYOUTS: "/admin/bonus-payouts",
  ADMIN_TEST_RESET: "/admin/test-reset",
};

// Our Story is hidden until its new page is ready: nothing links to it (the page itself still opens at /about).
// true = the link is back in the menu, the footer and on Discover.
export const SHOW_OUR_STORY = false;

// "/shop" or "/shop?combo=true" etc. (the shop keeps its filters in the URL)
export const shopPath = (params = {}) => {
  const search = new URLSearchParams(params).toString();
  return search ? `${FRONTEND_ROUTES.SHOP}?${search}` : FRONTEND_ROUTES.SHOP;
};

// Where a logged-in user can't go back to: the auth pages, and "/" (members have /home)
const NOT_AFTER_LOGIN = [FRONTEND_ROUTES.LOGIN, FRONTEND_ROUTES.SIGNUP, FRONTEND_ROUTES.LANDING];

// After login: back to the page that sent the user to login (router state `{ from: location }`, set by
// ProtectedRoute and useRequireAuth), filters / selected variant included, else home — or, for network (MLM)
// accounts, their dashboard on the profile home. Router state can't come
// from the URL; still, only internal paths are accepted ("/x", never "//host", "/\host" or a full URL).
export const postLoginPath = (locationState, user) => {
  const from = locationState?.from;
  const pathname = from?.pathname;
  const isInternal =
    typeof pathname === "string" && pathname.startsWith("/") && !pathname.startsWith("//") && !pathname.startsWith("/\\");

  if (!isInternal || NOT_AFTER_LOGIN.includes(pathname)) return user?.accountType === "network" ? FRONTEND_ROUTES.PROFILE : FRONTEND_ROUTES.HOME;
  const search = typeof from.search === "string" && from.search.startsWith("?") ? from.search : "";
  return `${pathname}${search}`;
};

// "/product/<id>" or "/product/<id>?variant=<variantId>" (the detail page keeps the selected variant in the URL)
export const productDetailPath = (id, variantId) => {
  const path = generatePath(FRONTEND_ROUTES.PRODUCT_DETAIL, { id });
  return variantId ? `${path}?variant=${variantId}` : path;
};

// A section of the home page ("why", "layers", "technology", "responsibility"…). "/" sends members to /home, which would
// drop the #hash, so the link depends on being logged in.
export const homeSectionPath = (id, isLoggedIn) => `${isLoggedIn ? FRONTEND_ROUTES.HOME : FRONTEND_ROUTES.LANDING}#${id}`;

export const healthArticlePath = (slug) => generatePath(FRONTEND_ROUTES.HEALTH_ARTICLE, { slug });
export const policyPath = (slug) => generatePath(FRONTEND_ROUTES.POLICY, { slug });
export const memberDashboardPath = (userId) => generatePath(FRONTEND_ROUTES.MEMBER_DASHBOARD, { userId });
export const orderDetailPath = (id) => generatePath(FRONTEND_ROUTES.ORDER_DETAIL, { id });
export const orderSuccessPath = (id) => generatePath(FRONTEND_ROUTES.ORDER_SUCCESS, { id });
export const adminProductPath = (id) => generatePath(FRONTEND_ROUTES.ADMIN_EDIT_PRODUCT, { id });
export const adminOrderDetailPath = (id) => generatePath(FRONTEND_ROUTES.ADMIN_ORDER_DETAIL, { id });
