import { useState } from "react";
import { Link } from "react-router-dom";
import { CircleUser, Heart, Menu, Search, ShoppingBag } from "lucide-react";
import UserMenu from "./UserMenu";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { useWishlistIds } from "../../../hooks/Wishlist/WishlistHooks";
import { useCartCount } from "../../../hooks/Cart/CartHooks";
import { FOCUS_RING } from "./navConfig";

const ICON_BUTTON = `relative grid h-11 w-11 place-items-center rounded-btn text-[#665A69] transition-all duration-300 ease-glide hover:-translate-y-0.5 hover:bg-white/70 hover:text-brand-500 ${FOCUS_RING}`;
const ICON = "h-[1.3rem] w-[1.3rem]";

const itemCount = (count) => `${count} ${count === 1 ? "item" : "items"}`;

// Pops when the count changes (not when a page opens with it)
const CountBadge = ({ count }) => {
  const [initialCount] = useState(count);
  if (!(count > 0)) return null;
  return (
    <span
      key={count}
      className={`${count === initialCount ? "" : "animate-badge-pop"} absolute right-0.5 top-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold leading-[18px] text-center ring-2 ring-white`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
};

const HeaderActions = ({
  isLoggedIn,
  user,
  isSearchOpen,
  searchId,
  onToggleSearch,
  isDrawerOpen,
  drawerId,
  onOpenDrawer,
  onLogout,
}) => {
  const { data: cartCount = 0 } = useCartCount();
  const { data: wishlistIds } = useWishlistIds();
  const wishlistCount = wishlistIds?.size || 0;

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        data-search-toggle
        onClick={onToggleSearch}
        aria-label="Search products"
        aria-expanded={isSearchOpen}
        aria-controls={searchId}
        className={`mr-1 hidden h-9 w-[118px] items-center gap-2 rounded-full border border-plum-800/8 bg-white/50 px-3.5 text-[13px] text-ink-faint transition-colors hover:border-brand-200 hover:text-ink-soft lg:flex ${FOCUS_RING}`}
      >
        <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
        Search
      </button>

      <Link
        to={FRONTEND_ROUTES.WISHLIST}
        aria-label={wishlistCount ? `Wishlist, ${itemCount(wishlistCount)}` : "Wishlist"}
        title="Wishlist"
        className={ICON_BUTTON}
      >
        <Heart aria-hidden="true" className={ICON} />
        <CountBadge count={wishlistCount} />
      </Link>

      <div className="hidden xl:block">
        {isLoggedIn ? (
          <UserMenu user={user} onLogout={onLogout} />
        ) : (
          <Link
            to={FRONTEND_ROUTES.LOGIN}
            className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-plum-800/10 bg-white/50 px-3.5 text-[13px] font-semibold text-[#514555] transition-colors hover:border-brand-300 hover:text-brand-600 ${FOCUS_RING}`}
          >
            <CircleUser aria-hidden="true" className="h-4 w-4 shrink-0" />
            Sign In
          </Link>
        )}
      </div>

      <Link
        to={FRONTEND_ROUTES.CART}
        aria-label={cartCount ? `Cart, ${itemCount(cartCount)}` : "Cart"}
        title="Cart"
        className={ICON_BUTTON}
      >
        <ShoppingBag aria-hidden="true" className={ICON} />
        <CountBadge count={cartCount} />
      </Link>

      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open menu"
        title="Menu"
        aria-expanded={isDrawerOpen}
        aria-controls={drawerId}
        className={`xl:hidden ${ICON_BUTTON}`}
      >
        <Menu aria-hidden="true" className={ICON} />
      </button>
    </div>
  );
};

export default HeaderActions;
