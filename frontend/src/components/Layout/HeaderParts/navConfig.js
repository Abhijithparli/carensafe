import { Truck, ShieldCheck, Heart, Leaf, User, Package, Gift, Wallet, Info, Headset, Network, LayoutDashboard } from "lucide-react";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { matchPath } from "react-router-dom";

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6008a]/30";

export const BRAND_GRADIENT = "bg-gradient-to-r from-[#3b2a8a] via-[#231043] to-[#d6008a]";

export const TRUST_POINTS = [
  // label: replaced by AnnouncementBar from the live shipping settings (offerBarLabel)
  { icon: Truck, label: "Free Delivery on All Combo Packs", isDeliveryOffer: true },
  { icon: ShieldCheck, label: "NABL Certified" },
  { icon: Heart, label: "25 Lakh+ Happy Women" },
  { icon: Leaf, label: "100% Organic Cotton" },
];

// `authTo` overrides `to` when logged in ("/" redirects logged-in users via PublicRoute)
export const NAV_LINKS = [
  { label: "Home", to: FRONTEND_ROUTES.LANDING, authTo: FRONTEND_ROUTES.HOME },
  { label: "Shop", to: FRONTEND_ROUTES.SHOP },
  // { label: "Care Shorts", to: FRONTEND_ROUTES.CARE_SHORTS },
  { label: "About Us", to: FRONTEND_ROUTES.ABOUT },
  { label: "Contact", to: FRONTEND_ROUTES.CONTACT },
];

export const ACCOUNT_LINKS = [
  // Network (MLM) accounts only (accountLinksFor): their dashboard lives on the profile home
  { label: "My Dashboard", icon: LayoutDashboard, to: FRONTEND_ROUTES.PROFILE, networkOnly: true },
  { label: "My Profile", icon: User, to: FRONTEND_ROUTES.PROFILE_EDIT },
  { label: "My Network", icon: Network, to: FRONTEND_ROUTES.MY_NETWORK, networkOnly: true },
  { label: "My Orders", icon: Package, to: FRONTEND_ROUTES.ORDERS },
  { label: "Wishlist", icon: Heart, to: FRONTEND_ROUTES.WISHLIST },
  { label: "Rewards", icon: Gift, to: FRONTEND_ROUTES.REWARDS },
  // Shows the live wallet balance (useWalletBalance) next to the label
  { label: "Wallet", icon: Wallet, to: FRONTEND_ROUTES.WALLET, showsWalletBalance: true },
];

// The account menu for this user: network accounts also get their dashboard / network links (customerOnly hides a link from them)
export const isNetworkAccount = (user) => user?.accountType === "network";
export const accountLinksFor = (user) =>
  ACCOUNT_LINKS.filter((link) => (isNetworkAccount(user) ? !link.customerOnly : !link.networkOnly));

// Info / help pages: the desktop footer, the drawer's "Info" section and the phone links on the profile dashboard.
// Shipping, Refund & Cancellation, Terms and Privacy go here once those pages exist.
export const INFO_LINKS = [
  { label: "About Us", icon: Info, to: FRONTEND_ROUTES.ABOUT },
  { label: "Customer Support", icon: Headset, to: FRONTEND_ROUTES.CONTACT },
];

export const resolveNavPath = (link, isLoggedIn) => (isLoggedIn && link.authTo) || link.to;

// Search is UI-only for now: hands the term to the (future) Shop page as ?search=
export const buildShopSearch = (term) => ({
  pathname: FRONTEND_ROUTES.SHOP,
  search: `?${new URLSearchParams({ search: term })}`,
});

export const getInitials = (user) => {
  const first = user?.firstName?.trim()?.[0] || "";
  const last = user?.lastName?.trim()?.[0] || "";
  return (first + last).toUpperCase() || "U";
};

// Login / signup: phones get only a back arrow + logo on top, and no bottom tab bar (the form is the whole page)
const AUTH_PAGES = [FRONTEND_ROUTES.LOGIN, FRONTEND_ROUTES.SIGNUP];
export const isAuthPage = (pathname) => AUTH_PAGES.some((pattern) => matchPath(pattern, pathname));

// Phones / tablets: the bottom tab bar is hidden on pages that pin their own action bar to the bottom, and on login /
// signup
const OWN_BOTTOM_BAR = [FRONTEND_ROUTES.CART, FRONTEND_ROUTES.CHECKOUT, FRONTEND_ROUTES.PRODUCT_DETAIL];
export const showsBottomNav = (pathname) =>
  !isAuthPage(pathname) && !OWN_BOTTOM_BAR.some((pattern) => matchPath(pattern, pathname));
