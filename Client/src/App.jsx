import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import Preloader from './components/Preloader';
import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import QuickViewModal from './components/QuickViewModal';
import HomePage from './pages/HomePage';

const ProductListingPage = lazy(() => import('./pages/ProductListingPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const LoaderPreviewPage = lazy(() => import('./pages/LoaderPreviewPage'));

const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'));
const AccountLayout = lazy(() => import('./pages/account/AccountLayout'));
const ProfilePage = lazy(() => import('./pages/account/ProfilePage'));
const SavedAddressesPage = lazy(() => import('./pages/account/SavedAddressesPage'));
const OrdersPage = lazy(() => import('./pages/account/OrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/account/OrderDetailPage'));
const WishlistPage = lazy(() => import('./pages/account/WishlistPage'));
const SupportPage = lazy(() => import('./pages/account/SupportPage'));
const MyReviewsPage = lazy(() => import('./pages/account/MyReviewsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const ShippingPage = lazy(() => import('./pages/ShippingPage'));
const CancellationPage = lazy(() => import('./pages/CancellationPage'));
import api from './services/api';
import { fetchProfile } from './redux/slices/authSlice';
import { fetchWishlist } from './redux/slices/wishlistSlice';
import { fetchCart } from './redux/slices/cartSlice';

import { getAccessToken } from './utils/tokenStorage';

const App = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const [initialLoading, setInitialLoading] = useState(() => {
    try {
      return !sessionStorage.getItem('ta_preloader_shown');
    } catch {
      return true;
    }
  });

  // ── Bootstrap: fetch profile whenever a token exists ────────────────────────
  // Runs once on mount. If a token is in localStorage, call /getme to load
  // fresh customer data into Redux — covers page refresh, new tab, etc.
  // ── Bootstrap: fetch profile, wishlist & cart whenever a token exists ───────
  useEffect(() => {
    if (getAccessToken()) {
      dispatch(fetchProfile());
      dispatch(fetchWishlist());
      dispatch(fetchCart());
    }
  }, [dispatch]);






  return (
    <>
      {initialLoading && (
        <Preloader
          minimumDuration={450}
          onFinish={() => {
            try { sessionStorage.setItem('ta_preloader_shown', '1'); } catch {}
            setInitialLoading(false);
          }}
        />
      )}
      <ScrollToTop />
      <Navbar />
      <CartDrawer />
      <QuickViewModal />
      <Toaster
        position="top-center"
        containerStyle={{ zIndex: 999999 }}
        toastOptions={{
          duration: 2500,
          success: { duration: 2000 },
          error: { duration: 3500 },
          style: {
            zIndex: 999999,
            fontSize: '15px',
            padding: '14px 20px',
            borderRadius: '14px',
          },
        }}
      />
      <Suspense fallback={null}>
        <Routes>
        <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductListingPage />} />
          <Route path="/category/:slug" element={<ProductListingPage />} />
          <Route path="/category/:slug/:sub" element={<ProductListingPage />} />
          <Route path="/products/:slug" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
           <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
          <Route path="/loader-preview" element={<LoaderPreviewPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/terms-and-conditions" element={<Navigate to="/terms" replace />} />
          <Route path="/shipping" element={<ShippingPage />} />
          <Route path="/cancellation" element={<CancellationPage />} />
          <Route path="/cancellation-policy" element={<CancellationPage />} />
          <Route path="/refund-policy" element={<CancellationPage />} />
          <Route path="/returns" element={<CancellationPage />} />
          <Route path="/login" element={<Navigate to={isAuthenticated ? "/account" : "/account?view=login"} replace />} />
          <Route path="/signin" element={<Navigate to={isAuthenticated ? "/account" : "/account?view=login"} replace />} />
          <Route path="/sign-in" element={<Navigate to={isAuthenticated ? "/account" : "/account?view=login"} replace />} />
          <Route path="/register" element={<Navigate to={isAuthenticated ? "/account" : "/account?view=register"} replace />} />
          <Route path="/signup" element={<Navigate to={isAuthenticated ? "/account" : "/account?view=register"} replace />} />
          <Route path="/sign-up" element={<Navigate to={isAuthenticated ? "/account" : "/account?view=register"} replace />} />
          <Route path="/forgot-password" element={<Navigate to={isAuthenticated ? "/account" : "/account?view=forgot"} replace />} />
          <Route path="/account" element={<AccountLayout />}>
            <Route index element={<ProfilePage />} />
            <Route path="addresses" element={<SavedAddressesPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderDetailPage />} />
            <Route path="returns" element={<Navigate to="/account/orders" replace />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="loyalty" element={<Navigate to="/account" replace />} />
            <Route path="personal-shopper" element={<Navigate to="/account" replace />} />
            <Route path="support" element={<SupportPage />} />
            <Route path="reviews" element={<MyReviewsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
};

export default App;