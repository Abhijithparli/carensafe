import { Heart, User, Package, Gift, Wallet, Headset, Network, LayoutDashboard, FileText, MapPinned, Handshake } from "lucide-react";
import { FRONTEND_ROUTES, SHOW_OUR_STORY } from "../../../constants/frontendRoutes";

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30";

export const BRAND_GRADIENT = "bg-brand-gradient";

// Names are editable content (content/site.js, "menu"). `authTo` overrides `to` when logged in ("/" redirects logged-in users via PublicRoute)
export const NAV_LINKS = [
  { name: "home", to: FRONTEND_ROUTES.LANDING, authTo: FRONTEND_ROUTES.HOME },
  { name: "shop", to: FRONTEND_ROUTES.SHOP },
  ...(SHOW_OUR_STORY ? [{ name: "about", to: FRONTEND_ROUTES.ABOUT }] : []),
  { name: "health", to: FRONTEND_ROUTES.MENSTRUAL_HEALTH },
  { name: "discover", to: FRONTEND_ROUTES.DISCOVER },
  { name: "contact", to: FRONTEND_ROUTES.CONTACT },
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

// Help links in the phone menu (the footer has the full list) and on the profile dashboard
export const INFO_LINKS = [
  { label: "Track My Order", icon: MapPinned, to: FRONTEND_ROUTES.TRACK_ORDER },
  { label: "Partner programme", icon: Handshake, to: FRONTEND_ROUTES.AFFILIATE },
  { label: "Policies", icon: FileText, to: FRONTEND_ROUTES.POLICIES },
  { label: "Customer Support", icon: Headset, to: FRONTEND_ROUTES.CONTACT },
];

export const resolveNavPath = (link, isLoggedIn) => (isLoggedIn && link.authTo) || link.to;

// Hands the term to the Shop page as ?search=
export const buildShopSearch = (term) => ({
  pathname: FRONTEND_ROUTES.SHOP,
  search: `?${new URLSearchParams({ search: term })}`,
});

export const getInitials = (user) => {
  const first = user?.firstName?.trim()?.[0] || "";
  const last = user?.lastName?.trim()?.[0] || "";
  return (first + last).toUpperCase() || "U";
};
