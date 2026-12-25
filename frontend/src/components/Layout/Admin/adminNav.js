import { LayoutDashboard, Gauge, Users, Package, ShoppingBag, BarChart2, PlusCircle, RotateCcw, Network, Tags, Coins, HandCoins, RefreshCcwDot, ScrollText, Settings, PanelsTopLeft } from "lucide-react";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";

export const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: FRONTEND_ROUTES.ADMIN_DASHBOARD },
      { label: "Insights", icon: Gauge, path: FRONTEND_ROUTES.ADMIN_INSIGHTS },
      { label: "Sales reports", icon: BarChart2, path: FRONTEND_ROUTES.ADMIN_SALES_REPORTS },
    ],
  },
  {
    label: "Store",
    items: [
      { label: "Orders", icon: ShoppingBag, path: FRONTEND_ROUTES.ADMIN_ORDERS },
      { label: "Returns", icon: RotateCcw, path: FRONTEND_ROUTES.ADMIN_RETURNS, badge: "pendingReturns" },
      { label: "Products", icon: Package, path: FRONTEND_ROUTES.ADMIN_PRODUCTS },
      { label: "Add product", icon: PlusCircle, path: FRONTEND_ROUTES.ADMIN_ADD_PRODUCTS },
      { label: "Website editor", icon: PanelsTopLeft, path: FRONTEND_ROUTES.ADMIN_CONTENT },
      { label: "Users", icon: Users, path: FRONTEND_ROUTES.ADMIN_USERS },
    ],
  },
  {
    label: "Network",
    items: [
      { label: "Members", icon: Network, path: FRONTEND_ROUTES.ADMIN_NETWORK },
      { label: "Roles & tags", icon: Tags, path: FRONTEND_ROUTES.ADMIN_NETWORK_SETTINGS },
      { label: "Level bonus", icon: Coins, path: FRONTEND_ROUTES.ADMIN_LEVEL_BONUS },
      { label: "Bonus payouts", icon: HandCoins, path: FRONTEND_ROUTES.ADMIN_BONUS_PAYOUTS },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Settings", icon: Settings, path: FRONTEND_ROUTES.ADMIN_SETTINGS },
      { label: "Audit log", icon: ScrollText, path: FRONTEND_ROUTES.ADMIN_AUDIT_LOG },
      // Only listed when the API allows it (ALLOW_TEST_RESET=true)
      { label: "Test reset", icon: RefreshCcwDot, path: FRONTEND_ROUTES.ADMIN_TEST_RESET, onlyWhen: "testReset" },
    ],
  },
];

// The item a URL belongs to: the longest matching path, so detail pages keep their list highlighted
export const activeNavItem = (pathname) =>
  NAV_GROUPS.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })))
    .filter((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
