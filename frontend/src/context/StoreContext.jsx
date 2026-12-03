import { createContext, useContext, useEffect, useState } from 'react';
import {
  CATEGORIES as SEED_CATEGORIES,
  ORDER_STATUS_FLOW,
  PRODUCTS as SEED_PRODUCTS,
  SAMPLE_CUSTOMERS as SEED_CUSTOMERS,
  SAMPLE_ORDERS as SEED_ORDERS,
  TESTIMONIALS as SEED_REVIEWS,
} from '../data/sampleProducts';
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

const DEFAULT_USER = {
  id: 'cust-1',
  name: 'Ananya Sharma',
  email: 'ananya.sharma@example.com',
  role: 'customer',
  city: 'Bengaluru',
  address: '14 Indiranagar, 12th Main, Bengaluru 560038',
};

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
  const [currentUser, setCurrentUser] = useState(() => loadStored('user', DEFAULT_USER));
  const [cart, setCart] = useState(() => loadStored('cart', DEFAULT_CART));
  const [wishlistIds, setWishlistIds] = useState(() =>
    loadStored('wishlist', ['bc-002', 'bc-004'])
  );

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

  const showToast = (message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
    window.clearTimeout(window.__bloomcraftToastTimer);
    window.__bloomcraftToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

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

  const login = ({ email, roleOverride }) => {
    const cleanEmail = email.trim().toLowerCase();
    const isAdmin = roleOverride === 'admin' || cleanEmail === 'admin@aakaar.studio';
    if (isAdmin) {
      const adminUser = {
        id: 'admin-1',
        name: 'Sidhi (Atelier Admin)',
        email: 'admin@aakaar.studio',
        role: 'admin',
        city: 'Bengaluru',
        address: '18 Linden Courtyard, Artisan Quarter',
      };
      setCurrentUser(adminUser);
      showToast('Signed in as Aakaar Admin');
      return adminUser;
    }

    const existing = customers.find((c) => c.email.toLowerCase() === cleanEmail);
    const userSession = existing || {
      id: `cust-${Date.now()}`,
      name: cleanEmail.split('@')[0].replace(/[._]/g, ' '),
      email: cleanEmail,
      role: 'customer',
      city: 'Bengaluru',
      address: 'Address not set yet',
    };
    setCurrentUser(userSession);
    showToast(`Welcome back, ${userSession.name}`);
    return userSession;
  };

  const signup = ({ name, email }) => {
    const cleanEmail = email.trim().toLowerCase();
    const newCustomer = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      role: 'customer',
      city: 'Not specified',
      address: 'Add your default shipping address in Profile',
      ordersCount: 0,
      totalSpent: 0,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    setCurrentUser(newCustomer);
    showToast(`Account created for ${newCustomer.name}`);
    return newCustomer;
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('Signed out cleanly', 'neutral');
  };

  const updateProfile = (updates) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setCustomers((prev) =>
      prev.map((c) => (c.email === currentUser.email ? { ...c, ...updates } : c))
    );
    showToast('Profile details updated');
  };

  const placeOrder = (shippingDetails) => {
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = subtotal + shipping;
    const orderId = `BC-2026-${Math.floor(1100 + Math.random() * 8800)}`;
    const trackingCode = `TRK-${Math.floor(1000 + Math.random() * 8999)}-BLC`;

    const newOrder = {
      id: orderId,
      customerName: shippingDetails.fullName,
      customerEmail: shippingDetails.email,
      shippingAddress: `${shippingDetails.address}, ${shippingDetails.city} ${shippingDetails.postalCode}`,
      giftNote: shippingDetails.giftNote || '',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      status: ORDER_STATUS_FLOW[0],
      stepIndex: 0,
      total,
      estimatedDelivery: '7–9 business days',
      carrier: 'Aakaar Priority Studio Courier',
      trackingCode,
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        variant: item.variantLabel,
        quantity: item.quantity,
        price: item.unitPrice,
        image: item.image,
      })),
    };

    setOrders((prev) => [newOrder, ...prev]);

    setProducts((prev) =>
      prev.map((prod) => {
        const boughtQty = cart
          .filter((c) => c.productId === prod.id)
          .reduce((sum, c) => sum + c.quantity, 0);
        if (!boughtQty) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - boughtQty) };
      })
    );

    setCustomers((prev) => {
      const idx = prev.findIndex(
        (c) => c.email.toLowerCase() === shippingDetails.email.trim().toLowerCase()
      );
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          ordersCount: copy[idx].ordersCount + 1,
          totalSpent: copy[idx].totalSpent + total,
        };
        return copy;
      }
      return [
        {
          id: `cust-${Date.now()}`,
          name: shippingDetails.fullName,
          email: shippingDetails.email,
          role: 'customer',
          city: shippingDetails.city,
          address: `${shippingDetails.address}, ${shippingDetails.city} ${shippingDetails.postalCode}`,
          ordersCount: 1,
          totalSpent: total,
          joinedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ];
    });

    setCart([]);
    showToast(`Order ${orderId} placed!`);
    return newOrder;
  };

  const addProductReview = (productId, { author, location, rating, quote }) => {
    const newReview = {
      id: `rev-${Date.now()}`,
      productId,
      author: author.trim(),
      location: location.trim() || 'Verified Buyer',
      rating: Number(rating),
      quote: quote.trim(),
      product: products.find((p) => p.id === productId)?.name || '',
    };
    setReviews((prev) => [newReview, ...prev]);
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id !== productId) return prod;
        const nextCount = prod.reviewCount + 1;
        const nextAvg = ((prod.rating * prod.reviewCount + Number(rating)) / nextCount).toFixed(1);
        return { ...prod, reviewCount: nextCount, rating: Number(nextAvg) };
      })
    );
    showToast('Thank you for sharing your review!');
  };

  // --- Admin Operations (UI-guarded in Phase 2, API-enforced in Phase 3+) ---
  const addProduct = (productInput) => {
    const cat = categories.find((c) => c.slug === productInput.category);
    const slug = productInput.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const created = {
      id: `bc-${Date.now().toString().slice(-4)}`,
      slug: `${slug}-${Date.now().toString().slice(-3)}`,
      name: productInput.name.trim(),
      category: productInput.category,
      categoryLabel: cat?.name || 'Curated Blooms',
      price: Number(productInput.price),
      compareAtPrice: productInput.compareAtPrice ? Number(productInput.compareAtPrice) : null,
      rating: 5.0,
      reviewCount: 0,
      isFeatured: Boolean(productInput.isFeatured),
      isBestSeller: false,
      badge: productInput.badge || 'New Studio Drop',
      stock: Number(productInput.stock),
      craftTime: productInput.craftTime || '3 hours per arrangement',
      dimensions: productInput.dimensions || 'Height 30 cm · Width 22 cm',
      shortDescription: productInput.shortDescription.trim(),
      description: productInput.description?.trim() || productInput.shortDescription.trim(),
      image: productInput.image || '/images/plush-kitty-lily-pink.jpg',
      gallery: [productInput.image || '/images/plush-kitty-lily-pink.jpg'],
      variants: [{ id: 'v1', label: 'Standard Arrangement', priceDelta: 0 }],
      colors: ['Blush & Ivory', 'Soft Sage'],
      careNotes: ['Dust gently with a soft dry brush; keep away from water.'],
    };
    setProducts((prev) => [created, ...prev]);
    showToast(`Added "${created.name}" to catalog`);
    return created;
  };

  const updateProduct = (productId, updates) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updates } : p))
    );
    showToast('Product updated');
  };

  const deleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Product removed from catalog', 'neutral');
  };

  const addCategory = ({ name, tagline, description }) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const created = {
      id: slug,
      slug,
      name: name.trim(),
      tagline: tagline.trim(),
      description: description.trim() || tagline.trim(),
      image: '/images/pink-lotus-led-lamp.jpg',
      itemCount: 0,
    };
    setCategories((prev) => [...prev, created]);
    showToast(`Category "${created.name}" added`);
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    const nextStepIndex = Math.max(0, ORDER_STATUS_FLOW.indexOf(nextStatus));
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: nextStatus,
              stepIndex: nextStepIndex,
              estimatedDelivery:
                nextStatus === 'Delivered' ? 'Delivered' : order.estimatedDelivery,
            }
          : order
      )
    );
    showToast(`Order ${orderId} updated to "${nextStatus}"`);
  };

  const resetDemoData = () => {
    clearAllStored();
    setProducts(SEED_PRODUCTS);
    setCategories(SEED_CATEGORIES);
    setOrders(SEED_ORDERS);
    setCustomers(SEED_CUSTOMERS);
    setReviews(SEED_REVIEWS.map((r) => ({ ...r, productId: 'bc-001' })));
    setCurrentUser(DEFAULT_USER);
    setCart(DEFAULT_CART);
    setWishlistIds(['bc-002', 'bc-004']);
    showToast('Demo store data reset to defaults', 'neutral');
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
        addProductReview,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateOrderStatus,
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
