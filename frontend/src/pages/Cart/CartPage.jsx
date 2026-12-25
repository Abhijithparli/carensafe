import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { m } from "framer-motion";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import Breadcrumb from "../../components/Layout/Breadcrumb";
import StorePage from "../../components/Layout/StorePage";
import SectionError from "../../components/Home/SectionError";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import CartItemCard from "../../components/Cart/CartItemCard";
import CartActionToast from "../../components/Cart/CartActionToast";
import CartRecommendations from "../../components/Cart/CartRecommendations";
import CartSkeleton from "../../components/Cart/CartSkeleton";
import EmptyCart from "../../components/Cart/EmptyCart";
import FreeShippingBar from "../../components/Cart/FreeShippingBar";
import DeliveryOfferStrip from "../../components/common/DeliveryOfferStrip";
import MobileCheckoutBar from "../../components/Cart/MobileCheckoutBar";
import OrderSummary from "../../components/Cart/OrderSummary";
import {
  useAddToCart,
  useClearCart,
  useGetCart,
  useMoveToWishlist,
  useRemoveCartItem,
  useUpdateCartItem,
} from "../../hooks/Cart/CartHooks";
import { useWishlistIds } from "../../hooks/Wishlist/WishlistHooks";
import { showLoginRequired, useRequireAuth } from "../../hooks/Auth/useRequireAuth";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const UNDO_DURATION = 5000;

const itemsLabel = (count) => `${count} ${count === 1 ? "item" : "items"}`;

const CartPage = () => {
  const navigate = useNavigate();
  const [isClearOpen, setIsClearOpen] = useState(false);
  // Guests have a cart in the browser: checkout and the wishlist need an account
  const isLoggedIn = useSelector((state) => Boolean(state.token.accessToken));
  const requireAuth = useRequireAuth();

  const { data, isLoading, isError, isFetching, refetch } = useGetCart();
  const { mutate: updateItem, isPending: isUpdating } = useUpdateCartItem();
  const { mutateAsync: removeItem } = useRemoveCartItem();
  const { mutateAsync: moveToWishlist } = useMoveToWishlist();
  const { mutate: addItem } = useAddToCart();
  const { mutate: clearCart, isPending: isClearing } = useClearCart();
  const { data: wishlistIds } = useWishlistIds();

  const items = data?.data?.items || [];
  const summary = data?.data?.summary;
  const hasItems = items.length > 0;
  // Enabled while at least one line can be ordered (out-of-stock / unavailable lines are left out of the total)
  const canCheckout = Boolean(summary?.itemCount);

  usePageTitle("My Cart");

  const handleQuantityChange = (itemId, quantity) => updateItem({ itemId, quantity });

  // Optimistic; available lines get an Undo that adds them back with the same quantity
  const handleRemove = (item) => {
    removeItem(item.itemId)
      .then(() => {
        const toastId = `cart-removed-${item.itemId}`;
        if (!item.isAvailable) {
          toast.success("Removed from your cart", { id: toastId });
          return;
        }
        toast(
          (t) => (
            <CartActionToast
              message="Removed from your cart"
              actionLabel="Undo"
              toastId={t.id}
              onAction={() => addItem({ productId: item.productId, variantId: item.variantId, quantity: item.quantity })}
            />
          ),
          { id: toastId, duration: UNDO_DURATION, icon: <Trash2 size={18} aria-hidden="true" /> }
        );
      })
      // Already rolled back and reported by the mutation hook
      .catch(() => {});
  };

  const handleMoveToWishlist = (item) => {
    if (!requireAuth("Log in to save items to your wishlist")) return;
    moveToWishlist(item.itemId)
      .then(() => toast.success("Moved to your wishlist", { id: `cart-moved-${item.itemId}` }))
      .catch(() => {});
  };

  // Guests log in (or sign up) first, then land on checkout with this cart added to their account (useGuestCartMerge)
  const handleCheckout = () => {
    if (isLoggedIn) {
      navigate(FRONTEND_ROUTES.CHECKOUT);
      return;
    }
    showLoginRequired("Log in to check out. Your cart will be saved to your account.");
    navigate(FRONTEND_ROUTES.LOGIN, { state: { from: { pathname: FRONTEND_ROUTES.CHECKOUT } } });
  };

  const handleClear = () => {
    clearCart(undefined, {
      onSuccess: () => toast.success("Your cart is now empty", { id: "cart-cleared" }),
      onSettled: () => setIsClearOpen(false),
    });
  };

  let content;
  if (isLoading) {
    content = <CartSkeleton />;
  } else if (isError) {
    content = <SectionError message="We couldn't load your cart." onRetry={refetch} isRetrying={isFetching} />;
  } else if (!hasItems) {
    content = <EmptyCart wishlistCount={wishlistIds?.size || 0} />;
  } else {
    content = (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-3">
          <FreeShippingBar summary={summary} />
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.itemId}>
                <CartItemCard
                  item={item}
                  onQuantityChange={handleQuantityChange}
                  onRemove={handleRemove}
                  onMoveToWishlist={handleMoveToWishlist}
                />
              </li>
            ))}
          </ul>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setIsClearOpen(true)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-btn px-3 text-[13px] font-semibold text-ink-soft hover:bg-rose-50 hover:text-rose-600 transition-colors ${FOCUS_RING}`}
            >
              <Trash2 size={15} aria-hidden="true" />
              Clear cart
            </button>
          </div>
        </div>

        <div className="lg:sticky lg:top-28">
          <OrderSummary
            summary={summary}
            canCheckout={canCheckout}
            onCheckout={handleCheckout}
            isUpdating={isUpdating || isFetching}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <StorePage>
        <section className={`${CONTAINER} py-10`}>
          <Breadcrumb items={[{ label: "Cart" }]} />
          <m.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: "easeOut" }}>
            <h1 className="mt-4 flex flex-wrap items-baseline gap-x-3 font-display text-3xl text-ink">
              Your Cart
              {hasItems && (
                <span className="font-sans text-base font-medium text-ink-soft" aria-live="polite">
                  ({itemsLabel(summary.totalQuantity)})
                </span>
              )}
            </h1>
            <DeliveryOfferStrip className="mt-6" />
            <div className="mt-6">{content}</div>
          </m.div>
        </section>

        {!isLoading && !isError && <CartRecommendations hasItems={hasItems} />}

        {hasItems && (
          <MobileCheckoutBar total={summary.total} itemCount={summary.itemCount} canCheckout={canCheckout} onCheckout={handleCheckout} />
        )}
      </StorePage>

      {/* Keeps the page end reachable above the phone / tablet checkout bar */}
      {hasItems && <div aria-hidden="true" className="h-20 bg-cream lg:hidden" />}

      <ConfirmDialog
        open={isClearOpen}
        title="Clear your cart?"
        description={`This removes all ${itemsLabel(summary?.totalQuantity || 0)} from your cart.`}
        confirmLabel="Clear cart"
        icon={Trash2}
        isPending={isClearing}
        onConfirm={handleClear}
        onCancel={() => setIsClearOpen(false)}
      />
    </>
  );
};

export default CartPage;
