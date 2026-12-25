import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import EmptyCard from "../common/EmptyCard";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { FOCUS_RING } from "../../constants/customerTheme";

// wishlistCount > 0 adds a link to the wishlist
const EmptyCart = ({ wishlistCount = 0 }) => (
  <EmptyCard
    icon={ShoppingBag}
    title="Your cart is empty"
    text="Looks like you haven’t added anything yet."
    to={FRONTEND_ROUTES.SHOP}
    actionLabel="Browse Products"
  >
    {wishlistCount > 0 && (
      <Link
        to={FRONTEND_ROUTES.WISHLIST}
        className={`mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2 text-sm font-semibold text-brand-600 hover:underline ${FOCUS_RING}`}
      >
        <Heart aria-hidden="true" className="h-4 w-4" />
        You have {wishlistCount} {wishlistCount === 1 ? "item" : "items"} in your wishlist
      </Link>
    )}
  </EmptyCard>
);

export default EmptyCart;
