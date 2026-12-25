import { Link } from "react-router-dom";
import { CircleUser, Heart, Search, ShoppingBag } from "lucide-react";
import CountBadge from "./CountBadge";
import UserMenu from "./UserMenu";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { useWishlistIds } from "../../../hooks/Wishlist/WishlistHooks";
import { useCartCount } from "../../../hooks/Cart/CartHooks";
import { FOCUS_RING } from "./navConfig";

const ICON_BUTTON = `relative grid h-11 w-11 place-items-center rounded-btn text-[#665A69] transition-all duration-300 ease-glide hover:-translate-y-0.5 hover:bg-white/70 hover:text-brand-500 ${FOCUS_RING}`;
const ICON = "h-[1.3rem] w-[1.3rem]";

const itemCount = (count) => `${count} ${count === 1 ? "item" : "items"}`;

// Below xl the cart, account and menu are in the tab bar at the bottom of the screen (TabBar)
const HeaderActions = ({ isLoggedIn, user, isSearchOpen, searchId, onToggleSearch, onLogout }) => {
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
      <button
        type="button"
        data-search-toggle
        onClick={onToggleSearch}
        aria-label="Search products"
        aria-expanded={isSearchOpen}
        aria-controls={searchId}
        className={`lg:hidden ${ICON_BUTTON}`}
      >
        <Search aria-hidden="true" className={ICON} />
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
        className={`max-xl:hidden ${ICON_BUTTON}`}
      >
        <ShoppingBag aria-hidden="true" className={ICON} />
        <CountBadge count={cartCount} />
      </Link>
    </div>
  );
};

export default HeaderActions;
