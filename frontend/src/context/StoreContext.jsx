import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CATEGORIES as SEED_CATEGORIES,
  PRODUCTS as SEED_PRODUCTS,
  SAMPLE_CUSTOMERS as SEED_CUSTOMERS,
  SAMPLE_ORDERS as SEED_ORDERS,
  TESTIMONIALS as SEED_REVIEWS,
} from '../data/sampleProducts';
import { apiClient, getAuthToken, setAuthToken } from '../services/apiClient';
import { clearAllStored, loadStored, saveStored } from '../services/storageService';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../utils/currency';

const StoreContext = createContext(null);

const DEFAULT_CART = [
  {
    productId: 'bc-001',
    slug: 'blush-lily-plush-kitty-bouquet',
    name: 'Blush Lily & Plush Kitty Bouquet',
    variantLabel: 'Standard Plush + 3 Lilies',
    color: 'Blush Pink',
    unitPrice: 1749,
    quantity: 1,
    image: '/images/plush-kitty-lily-pink.jpg',
  },
];

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => loadStored('products', SEED_PRODUCTS));
  const [categories, setCategories] = useState(() => loadStored('categories', SEED_CATEGORIES));
  const [orders, setOrders] = useState(() => loadStored('orders', SEED_ORDERS));
  const [customers, setCustomers] = useState(() => loadStored('customers', SEED_CUSTOMERS));
  const [reviews, setReviews] = useState(() =>
    loadStored(
      'reviews',
      SEED_REVIEWS.map((r) => ({ ...r, productId: 'bc-001' }))
    )
  );
  const [currentUser, setCurrentUser] = useState(() => loadStored('user', null));
  const [cart, setCart] = useState(() => loadStored('cart', DEFAULT_CART));
  const [wishlistIds, setWishlistIds] = useState(() =>
    loadStored('wishlist', ['bc-002', 'bc-004'])
  );

  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => saveStored('products', products), [products]);
  useEffect(() => saveStored('categories', categories), [categories]);
  useEffect(() => saveStored('orders', orders), [orders]);
  useEffect(() => saveStored('customers', customers), [customers]);
  useEffect(() => saveStored('reviews', reviews), [reviews]);
  useEffect(() => saveStored('user', currentUser), [currentUser]);
  useEffect(() => saveStored('cart', cart), [cart]);
  useEffect(() => saveStored('wishlist', wishlistIds), [wishlistIds]);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
    window.clearTimeout(window.__bloomcraftToastTimer);
    window.__bloomcraftToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [liveCats, liveProds, liveReviews] = await Promise.all([
        apiClient.getCategories(),
        apiClient.getProducts({ limit: 200 }),
        apiClient.getReviews(24),
      ]);
      setCategories(liveCats);
      setProducts(liveProds);
      setReviews(liveReviews);
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    } finally {
      setIsCatalogLoading(false);
    }
  }, []);

  const hydrateUserSession = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setCurrentUser(null);
      return;
    }
    try {
      const me = await apiClient.getMe();
      setCurrentUser(me);
      if (me.role === 'admin') {
        const [allOrders, allCustomers] = await Promise.all([
          apiClient.adminListOrders(),
          apiClient.adminListCustomers(),
        ]);
        setOrders(allOrders);
        setCustomers(allCustomers);
      } else {
        const myOrders = await apiClient.getMyOrders();
        setOrders(myOrders);
      }
    } catch {
      setAuthToken('');
      setCurrentUser(null);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
    hydrateUserSession();
  }, [refreshCatalog, hydrateUserSession]);

  const addToCart = (product, options = {}) => {
    if (product.stock <= 0) {
      showToast(`"${product.name}" is currently out of stock.`, 'neutral');
      return;
    }
    const selectedVariant = options.variant || product.variants[0];
    const selectedColor = options.color || product.colors[0];
    const quantity = options.quantity || 1;
    const unitPrice = product.price + (selectedVariant?.priceDelta || 0);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.variantLabel === selectedVariant.label &&
          item.color === selectedColor
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        const nextQty = Math.min(product.stock, updated[existingIndex].quantity + quantity);
        updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          variantLabel: selectedVariant.label,
          color: selectedColor,
          unitPrice,
          quantity: Math.min(product.stock, quantity),
          image: product.image,
        },
      ];
    });

    showToast(`Added "${product.name}" to your bag`);
    if (options.openDrawer !== false) {
      setIsCartOpen(true);
    }
  };

  const updateCartQty = (index, delta) => {
    setCart((prev) =>
      prev
        .map((item, idx) => {
          if (idx !== index) return item;
          const product = products.find((p) => p.id === item.productId);
          const maxStock = product ? product.stock : 99;
          return { ...item, quantity: Math.min(maxStock, item.quantity + delta) };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (index) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
    showToast('Item removed from bag', 'neutral');
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId) => {
    const product = products.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(
        exists
          ? `Removed "${product?.name || 'Bloom'}" from wishlist`
          : `Saved "${product?.name || 'Bloom'}" to wishlist`,
        exists ? 'neutral' : 'success'
      );
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const login = async ({ email, password, roleOverride }) => {
    const targetEmail =
      roleOverride === 'admin'
        ? 'admin@aakaar.studio'
        : roleOverride === 'customer'
          ? 'ananya.sharma@example.com'
          : email.trim().toLowerCase();
    const targetPassword =
      roleOverride === 'admin'
        ? 'AakaarAdmin@2026'
        : roleOverride === 'customer'
          ? 'Customer@123'
          : password;

    const data = await apiClient.login({ email: targetEmail, password: targetPassword });
    setAuthToken(data.access_token);
    setCurrentUser(data.user);

    if (data.user.role === 'admin') {
      const [allOrders, allCustomers] = await Promise.all([
        apiClient.adminListOrders(),
        apiClient.adminListCustomers(),
      ]);
      setOrders(allOrders);
      setCustomers(allCustomers);
      showToast('Signed in as Aakaar Admin (PostgreSQL)');
    } else {
      const myOrders = await apiClient.getMyOrders();
      setOrders(myOrders);
      showToast(`Welcome back, ${data.user.name}`);
    }
    return data.user;
  };

  const signup = async ({ name, email, password, city = 'Bengaluru' }) => {
    const data = await apiClient.register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      city,
    });
    setAuthToken(data.access_token);
    setCurrentUser(data.user);
    setOrders([]);
    showToast(`Account created for ${data.user.name}`);
    return data.user;
  };

  const logout = () => {
    setAuthToken('');
    setCurrentUser(null);
    setOrders(SEED_ORDERS);
    showToast('Signed out cleanly', 'neutral');
  };

  const updateProfile = async (updates) => {
    if (!currentUser) return null;
    const updated = await apiClient.updateMe(updates);
    setCurrentUser(updated);
    showToast('Profile saved to database');
    return updated;
  };

  const placeOrder = async (shippingDetails) => {
    const created = await apiClient.createOrder({
      fullName: shippingDetails.fullName.trim(),
      email: shippingDetails.email.trim().toLowerCase(),
      address: shippingDetails.address.trim(),
      city: shippingDetails.city.trim(),
      postalCode: shippingDetails.postalCode.trim(),
      giftNote: shippingDetails.giftNote || '',
      paymentMethod: shippingDetails.paymentMethod || 'upi',
      items: cart.map((item) => ({
        productId: item.productId,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
      })),
    });

    setOrders((prev) => [created, ...prev]);
    setCart([]);
    await refreshCatalog();
    showToast(`Order ${created.id} confirmed & saved!`);
    return created;
  };

  const lookupOrder = async (reference) => {
    return apiClient.trackOrder(reference);
  };

  const addProductReview = async (productId, { author, location, rating, quote }) => {
    const created = await apiClient.addReview(productId, {
      author: author.trim(),
      location: location.trim() || 'India',
      rating: Number(rating),
      quote: quote.trim(),
    });
    setReviews((prev) => [created, ...prev]);
    await refreshCatalog();
    showToast('Thank you! Your review is now live.');
    return created;
  };

  const addProduct = async (productInput) => {
    const created = await apiClient.adminCreateProduct({
      name: productInput.name.trim(),
      category: productInput.category,
      price: Number(productInput.price),
      compareAtPrice: productInput.compareAtPrice ? Number(productInput.compareAtPrice) : null,
      stock: Number(productInput.stock),
      shortDescription: productInput.shortDescription.trim(),
      description: productInput.description?.trim() || productInput.shortDescription.trim(),
      image: productInput.image || '/images/plush-kitty-lily-pink.jpg',
      badge: productInput.badge || 'New Studio Drop',
      isFeatured: Boolean(productInput.isFeatured),
    });
    await refreshCatalog();
    showToast(`Added "${created.name}" to PostgreSQL catalog`);
    return created;
  };

  const updateProduct = async (productId, updates) => {
    const updated = await apiClient.adminUpdateProduct(productId, updates);
    setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
    showToast(`Updated "${updated.name}"`);
    return updated;
  };

  const deleteProduct = async (productId) => {
    await apiClient.adminDeleteProduct(productId);
    await refreshCatalog();
    showToast('Product deleted from catalog', 'neutral');
  };

  const addCategory = async ({ name, tagline, description }) => {
    const created = await apiClient.adminCreateCategory({
      name: name.trim(),
      tagline: tagline.trim(),
      description: description?.trim() || tagline.trim(),
      image: '/images/pink-lotus-led-lamp.jpg',
    });
    await refreshCatalog();
    showToast(`Category "${created.name}" created`);
    return created;
  };

  const updateOrderStatus = async (orderId, nextStatus) => {
    const updated = await apiClient.adminUpdateOrderStatus(orderId, nextStatus);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    showToast(`Order ${orderId} updated to "${nextStatus}"`);
    return updated;
  };

  const resetDemoData = () => {
    clearAllStored();
    setAuthToken('');
    setCurrentUser(null);
    setCart(DEFAULT_CART);
    setWishlistIds(['bc-002', 'bc-004']);
    refreshCatalog();
    showToast('Local session cleared & catalog refreshed from server', 'neutral');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingCost =
    cartSubtotal === 0 ? 0 : cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        orders,
        customers,
        reviews,
        currentUser,
        isCatalogLoading,
        apiConnected,
        cart,
        cartCount,
        cartSubtotal,
        shippingCost,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        wishlistIds,
        wishlistProducts,
        toggleWishlist,
        login,
        signup,
        logout,
        updateProfile,
        placeOrder,
        lookupOrder,
        addProductReview,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateOrderStatus,
        refreshCatalog,
        resetDemoData,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
