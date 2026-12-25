import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { useSelector } from "react-redux";
import PublicRoute from "../PublicRoute";
import ProtectedRoute from "../ProtectedRoute";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import SignupPage from "../../pages/Auth/SignupPage";
import LoginPage from "../../pages/Auth/LoginPage";
import PageLoader from "../../components/common/PageLoader";
import { runWhenIdle } from "../../utils/idle";
import { useSiteContent } from "../../hooks/common/useContent";
import { useSmoothLocation } from "../../hooks/common/useSmoothLocation";

const loadLandingPage = () => import("../../pages/LandingPage");
const loadHomePage = () => import("../../pages/HomePage");
const loadShopPage = () => import("../../pages/Shop/ShopPage");
const loadProductDetailPage = () => import("../../pages/Products/ProductDetailPage");

// Landing and Home share the home sections, so they share most of their chunk
const LandingPage = lazy(loadLandingPage);
const HomePage = lazy(loadHomePage);
const ShopPage = lazy(loadShopPage);
const ProductDetailPage = lazy(loadProductDetailPage);
const WishlistPage = lazy(() => import("../../pages/Wishlist/WishlistPage"));
const CartPage = lazy(() => import("../../pages/Cart/CartPage"));
const CheckoutPage = lazy(() => import("../../pages/Checkout/CheckoutPage"));
const OrderSuccessPage = lazy(() => import("../../pages/Checkout/OrderSuccessPage"));
const OrderDetailPage = lazy(() => import("../../pages/Orders/OrderDetailPage"));
const ProfileLayout = lazy(() => import("../../pages/Profile/ProfileLayout"));
const ProfileDashboardPage = lazy(() => import("../../pages/Profile/ProfileDashboardPage"));
const MemberDashboardPage = lazy(() => import("../../pages/Profile/MemberDashboardPage"));
const DownlineDashboardPage = lazy(() => import("../../pages/Profile/DownlineDashboardPage"));
const ProfileEditPage = lazy(() => import("../../pages/Profile/ProfileEditPage"));
const ProfileOrdersPage = lazy(() => import("../../pages/Profile/ProfileOrdersPage"));
const ProfileAddressesPage = lazy(() => import("../../pages/Profile/ProfileAddressesPage"));
const ProfileWalletPage = lazy(() => import("../../pages/Profile/ProfileWalletPage"));
const ProfileNetworkPage = lazy(() => import("../../pages/Profile/ProfileNetworkPage"));
const ComingSoonPage = lazy(() => import("../../pages/ComingSoon/ComingSoonPage"));
const AboutPage = lazy(() => import("../../pages/About/AboutPage"));
const ContactPage = lazy(() => import("../../pages/Contact/ContactPage"));
const MenstrualHealthPage = lazy(() => import("../../pages/Health/MenstrualHealthPage"));
const HealthArticlePage = lazy(() => import("../../pages/Health/HealthArticlePage"));
const DiscoverPage = lazy(() => import("../../pages/Discover/DiscoverPage"));
const TrackOrderPage = lazy(() => import("../../pages/TrackOrder/TrackOrderPage"));
const AffiliatePage = lazy(() => import("../../pages/Affiliate/AffiliatePage"));
const PoliciesPage = lazy(() => import("../../pages/Policies/PoliciesPage"));
const PolicyPage = lazy(() => import("../../pages/Policies/PolicyPage"));
const ReferralPage = lazy(() => import("../../pages/Referral/ReferralPage"));
const NotFoundPage = lazy(() => import("../../pages/NotFound/NotFoundPage"));

// Profile › Dashboard: network (MLM) accounts get their earnings / team dashboard, customers the shopping one
const ProfileHome = () => {
    const isNetwork = useSelector((state) => state.auth.user?.accountType === "network");
    return isNetwork ? <MemberDashboardPage /> : <ProfileDashboardPage />;
};

// Download the lazy pages' code while the browser is idle, so moving between pages never waits on it
const usePreloadPages = () => {
    useEffect(
        () =>
            runWhenIdle(() => {
                loadLandingPage();
                loadHomePage();
                loadShopPage();
                loadProductDetailPage();
            }),
        []
    );
};

const CONTENT_WAIT_MS = 1500;

// First visit only: waits a moment for the texts edited in the admin panel, so the original wording doesn't flash first.
// Later visits start from the copy kept in the browser; a slow or unreachable API never holds the page back for longer.
const useContentReady = () => {
    const { isPending } = useSiteContent();
    const [isLate, setIsLate] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setIsLate(true), CONTENT_WAIT_MS);
        return () => clearTimeout(timer);
    }, []);
    return !isPending || isLate;
};

const UserRoutes = () => {
    const isContentReady = useContentReady();
    usePreloadPages();
    const location = useSmoothLocation();

    if (!isContentReady) return <PageLoader />;

    // One boundary for every page: navigations run in a transition (useSmoothLocation, which also animates them), so the current
    // page stays on screen until the next one is ready. The loader only shows on the very first load.
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes location={location}>
                {/* Guests only: logged-in users go to /home (or back to where the login gate sent them from) */}
                <Route element={<PublicRoute />}>
                    <Route path={FRONTEND_ROUTES.LANDING} element={<LandingPage />} />
                    <Route path={FRONTEND_ROUTES.SIGNUP} element={<SignupPage />} />
                    <Route path={FRONTEND_ROUTES.LOGIN} element={<LoginPage />} />
                </Route>

                {/* Open to everyone, logged in or not (actions that need an account go through useRequireAuth) */}
                <Route path={FRONTEND_ROUTES.SHOP} element={<ShopPage />} />
                <Route path={FRONTEND_ROUTES.PRODUCT_DETAIL} element={<ProductDetailPage />} />
                <Route path={FRONTEND_ROUTES.ABOUT} element={<AboutPage />} />
                <Route path={FRONTEND_ROUTES.CONTACT} element={<ContactPage />} />
                <Route path={FRONTEND_ROUTES.MENSTRUAL_HEALTH} element={<MenstrualHealthPage />} />
                <Route path={FRONTEND_ROUTES.HEALTH_ARTICLE} element={<HealthArticlePage />} />
                <Route path={FRONTEND_ROUTES.DISCOVER} element={<DiscoverPage />} />
                <Route path={FRONTEND_ROUTES.AFFILIATE} element={<AffiliatePage />} />
                <Route path={FRONTEND_ROUTES.POLICIES} element={<PoliciesPage />} />
                <Route path={FRONTEND_ROUTES.POLICY} element={<PolicyPage />} />
                {/* Guests have a cart in the browser (utils/guestCart.js); checkout needs an account */}
                <Route path={FRONTEND_ROUTES.CART} element={<CartPage />} />
                {/* Affiliate links: remembers the code (logged-in visitors are told they already have an account) */}
                <Route path={FRONTEND_ROUTES.REFERRAL} element={<ReferralPage />} />

                {/* Member home; guests are sent to the landing page (same sections) quietly */}
                <Route element={<ProtectedRoute guestRedirect={FRONTEND_ROUTES.LANDING} />}>
                    <Route path={FRONTEND_ROUTES.HOME} element={<HomePage />} />
                </Route>

                {/* Account pages: guests get the login toast, log in, then come back here */}
                <Route element={<ProtectedRoute />}>
                    <Route path={FRONTEND_ROUTES.WISHLIST} element={<WishlistPage />} />
                    <Route path={FRONTEND_ROUTES.CHECKOUT} element={<CheckoutPage />} />
                    <Route path={FRONTEND_ROUTES.ORDER_SUCCESS} element={<OrderSuccessPage />} />
                    <Route path={FRONTEND_ROUTES.ORDER_DETAIL} element={<OrderDetailPage />} />
                    <Route path={FRONTEND_ROUTES.TRACK_ORDER} element={<TrackOrderPage />} />
                    <Route path={FRONTEND_ROUTES.REWARDS} element={<ComingSoonPage />} />

                    {/* Profile area: shared sidebar / tab layout, each tab its own lazy chunk */}
                    <Route path={FRONTEND_ROUTES.PROFILE} element={<ProfileLayout />}>
                        <Route index element={<ProfileHome />} />
                        <Route path={FRONTEND_ROUTES.PROFILE_EDIT} element={<ProfileEditPage />} />
                        <Route path={FRONTEND_ROUTES.ORDERS} element={<ProfileOrdersPage />} />
                        <Route path={FRONTEND_ROUTES.PROFILE_ADDRESSES} element={<ProfileAddressesPage />} />
                        <Route path={FRONTEND_ROUTES.WALLET} element={<ProfileWalletPage />} />
                        <Route path={FRONTEND_ROUTES.MY_NETWORK} element={<ProfileNetworkPage />} />
                        <Route path={FRONTEND_ROUTES.MEMBER_DASHBOARD} element={<DownlineDashboardPage />} />
                    </Route>
                </Route>

                {/* Any other URL */}
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </Suspense>
    );
};

export default UserRoutes;
