import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Toast from './components/common/Toast';
import CartDrawer from './components/layout/CartDrawer';
import Footer from './components/layout/Footer';
import Navbar from './components/layout/Navbar';
import { StoreProvider } from './context/StoreContext';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const ShopAllPage = lazy(() => import('./pages/ShopAllPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4 text-center">
      <div className="space-y-2">
        <p className="font-serif text-2xl text-charcoal">Aakaar Atelier</p>
        <p className="text-xs tracking-[0.16em] uppercase text-charcoal-muted">
          Preparing your handmade collection...
        </p>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopAllPage />} />
                <Route path="/product/:slug" element={<ProductDetailsPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/account" element={<AccountPage defaultTab="profile" />} />
                <Route path="/orders" element={<AccountPage defaultTab="orders" />} />
                <Route path="/track-order" element={<AccountPage defaultTab="tracking" />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <CartDrawer />
          <Toast />
        </div>
      </BrowserRouter>
    </StoreProvider>
  );
}
