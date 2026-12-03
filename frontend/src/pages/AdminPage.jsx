import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Box,
  FolderPlus,
  IndianRupee,
  LayoutDashboard,
  Lock,
  PackageCheck,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge';
import SectionHeader from '../components/common/SectionHeader';
import { useStore } from '../context/StoreContext';
import { ORDER_STATUS_FLOW } from '../data/sampleProducts';
import { formatINR } from '../utils/currency';
import { validateProductForm } from '../utils/validators';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Box },
  { id: 'categories', label: 'Categories', icon: FolderPlus },
  { id: 'inventory', label: 'Inventory', icon: AlertTriangle },
  { id: 'orders', label: 'Orders', icon: PackageCheck },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
];

const SAMPLE_IMAGES = [
  { label: 'Blush Lily & Plush Kitty Bouquet', value: '/images/plush-kitty-lily-pink.jpg' },
  { label: 'Sacred Pink Lotus LED Lamp', value: '/images/pink-lotus-led-lamp.jpg' },
  { label: 'Midnight Velvet Lily LED Lamp', value: '/images/black-lily-led-lamp.jpg' },
  { label: 'Sky Blue Stitch & Lily Bouquet', value: '/images/stitch-blue-bouquet.jpg' },
  { label: 'Periwinkle Plush & Azure Lily', value: '/images/stitch-azure-lily-bouquet.jpg' },
  { label: 'Peach Pearl Lily & Kitty Bouquet', value: '/images/peach-pearl-kitty-bouquet.jpg' },
  { label: 'Golden Sunflower Bedside Lamp', value: '/images/sunflower-led-lamp.jpg' },
  { label: 'Sunlit Meadow Shadowbox', value: '/images/sunflower-shadowbox.jpg' },
  { label: 'Custom Birthday LED Frame', value: '/images/birthday-led-frame.jpg' },
  { label: 'Sunflower Cascade Wall Mirror', value: '/images/sunflower-wall-mirror.jpg' },
  { label: 'Mini Velvet Potted Blooms', value: '/images/mini-potted-blooms.jpg' },
  { label: 'Velvet Potted Fridge Magnets', value: '/images/fridge-magnet-pots.jpg' },
  { label: 'Botanical Garden Bookmarks', value: '/images/diy-flower-bookmarks.jpg' },
  { label: 'Golden Sunflower Bookmark', value: '/images/sunflower-bookmark.jpg' },
  { label: 'Single Tulip Gift Box', value: '/images/tulip-gift-boxes.jpg' },
  { label: 'Good Luck Sunflower Gift Card', value: '/images/sunflower-gift-cards.jpg' },
  { label: 'Blush Tulip Duo Keepsake Card', value: '/images/pink-tulip-duo-card.jpg' },
  { label: 'Sacred Lotus Pond Centerpiece', value: '/images/lotus-pond-centerpiece.jpg' },
  { label: 'Blush Botanical 3D Canvas Art', value: '/images/pink-lily-canvas-art.jpg' },
  { label: 'Petal Velvet Jewelry Tray', value: '/images/petal-jewelry-tray.jpg' },
  { label: 'Custom Name Floral Hoop', value: '/images/custom-name-floral-hoop.jpg' },
  { label: 'Blossom Chameleon Desk Buddy', value: '/images/pascal-chameleon-charm.jpg' },
  { label: 'Cherry Blossom Charger Vine', value: '/images/floral-charger-vine.jpg' },
  { label: 'Polaroid Memory Lily Bouquet', value: '/images/polaroid-lily-bouquet.jpg' },
  { label: 'Crimson Heart Blossom Bouquet', value: '/images/crimson-heart-bouquet.jpg' },
  { label: 'Cobalt & Ice Lily Glow Bouquet', value: '/images/cobalt-blue-lily-bouquet.jpg' },
  { label: 'Royal Crimson Velvet Lily Bouquet', value: '/images/crimson-velvet-lily-bouquet.jpg' },
  { label: 'Blush Tulip & Lily Fairy Bouquet', value: '/images/blush-fairy-tulip-lily-bouquet.jpg' },
  { label: 'Sunset Amber & Rust Lily Bouquet', value: '/images/sunset-amber-lily-bouquet.jpg' },
  { label: 'Obsidian & Ivory Noir Lily Bouquet', value: '/images/noir-black-white-lily-bouquet.jpg' },
  { label: 'Twilight Lavender Bouquet (Blush)', value: '/images/lavender-blush-wrap-bouquet.jpg' },
  { label: 'Royal Lilac Lavender Bouquet', value: '/images/lavender-lilac-wrap-bouquet.jpg' },
  { label: 'Sweet Chocolate & Lily Bouquet', value: '/images/chocolate-lily-bouquet.jpg' },
  { label: 'Stargazer Pink Lily Bouquet', value: '/images/stargazer-pink-lily-bouquet.jpg' },
  { label: 'Pleated Single Pink Tulip', value: '/images/single-pink-tulip-pleated.jpg' },
  { label: 'Birthday Blush & Cream Tulip Bouquet', value: '/images/birthday-tulip-bouquet.jpg' },
  { label: 'Starry Night Art Bouquet', value: '/images/starry-night-bouquet.jpg' },
  { label: 'Espresso & Ivory Lily Wreath', value: '/images/espresso-ivory-lily-wreath.jpg' },
  { label: 'Fuchsia & Rose Pearl Wreath', value: '/images/fuchsia-pearl-wreath.jpg' },
  { label: 'Autumn Pumpkin & Sunflower Wreath', value: '/images/autumn-pumpkin-wreath.jpg' },
  { label: 'Blush & Ivory Blossom Wreath', value: '/images/blush-ivory-blossom-wreath.jpg' },
  { label: 'White Daisy Ceramic Bud Vase', value: '/images/white-daisy-bud-vase.jpg' },
  { label: 'Blush Tulip Ribbed Ceramic Vase', value: '/images/pink-tulips-ribbed-vase.jpg' },
  { label: 'Cobalt & Glacier Mixed Floral Pot', value: '/images/cobalt-mixed-floral-pot.jpg' },
  { label: 'Azure & Indigo Rim Lily Vase', value: '/images/azure-indigo-lily-vase.jpg' },
  { label: 'Pastel Lily & Tulip Bedside Vase', value: '/images/pastel-lily-tulip-vase.jpg' },
];

export default function AdminPage() {
  const {
    currentUser,
    login,
    products,
    categories,
    orders,
    customers,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateOrderStatus,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [signingInAdmin, setSigningInAdmin] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  const [productForm, setProductForm] = useState({
    name: '',
    category: categories[0]?.slug || 'floral-bouquets',
    price: '',
    stock: '10',
    image: SAMPLE_IMAGES[0].value,
    shortDescription: '',
    isFeatured: true,
  });
  const [productErrors, setProductErrors] = useState({});

  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    price: '',
    stock: '',
    badge: '',
    shortDescription: '',
  });

  const [catForm, setCatForm] = useState({ name: '', tagline: '', description: '' });
  const [catError, setCatError] = useState('');

  const metrics = useMemo(() => {
    const totalSales = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const lowStockItems = products.filter((p) => p.stock <= 8);

    const categoryTotals = categories.map((cat) => {
      const catProductIds = new Set(
        products.filter((p) => p.category === cat.slug).map((p) => p.id)
      );
      let revenue = 0;
      orders.forEach((order) => {
        order.items.forEach((item) => {
          if (catProductIds.has(item.productId)) {
            revenue += item.price * item.quantity;
          }
        });
      });
      return { name: cat.name, revenue };
    });

    const maxCategoryRev = Math.max(1, ...categoryTotals.map((c) => c.revenue));
    return { totalSales, lowStockItems, categoryTotals, maxCategoryRev };
  }, [orders, products, categories]);

  const handleAdminSignIn = async () => {
    setSigningInAdmin(true);
    try {
      await login({ roleOverride: 'admin' });
    } catch (err) {
      showToast(err.message || 'Unable to sign in as Admin', 'neutral');
    } finally {
      setSigningInAdmin(false);
    }
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center animate-fade-up">
        <div className="rounded-3xl border border-ivory-border bg-white/85 p-10 shadow-card space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush-light text-forest">
            <Lock className="h-6 w-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
            Authorized Access Only
          </p>
          <h1 className="font-serif text-4xl font-medium text-charcoal">
            Admin Studio Restricted
          </h1>
          <p className="text-sm leading-relaxed text-charcoal-muted">
            Only authorized Aakaar administrators can manage products, inventory, orders, and reports. Sign in with an admin JWT session to continue.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={signingInAdmin}
              onClick={handleAdminSignIn}
              className="btn-primary text-xs"
            >
              {signingInAdmin ? 'Authenticating...' : 'Sign In as Demo Admin'}
            </button>
            <Link to="/auth" className="btn-secondary text-xs">
              Go to Login Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const errs = validateProductForm(productForm);
    if (Object.keys(errs).length > 0) {
      setProductErrors(errs);
      return;
    }
    setProductErrors({});
    setBusyAction(true);
    try {
      await addProduct(productForm);
      setProductForm({
        name: '',
        category: categories[0]?.slug || 'floral-bouquets',
        price: '',
        stock: '10',
        image: SAMPLE_IMAGES[0].value,
        shortDescription: '',
        isFeatured: true,
      });
    } catch (err) {
      showToast(err.message || 'Could not add product', 'neutral');
    } finally {
      setBusyAction(false);
    }
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      badge: product.badge || '',
      shortDescription: product.shortDescription,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editForm.name.trim() || Number(editForm.price) <= 0 || Number(editForm.stock) < 0) {
      showToast('Please enter valid name, price (> 0), and stock (>= 0).', 'neutral');
      return;
    }
    setBusyAction(true);
    try {
      await updateProduct(editingProduct.id, {
        name: editForm.name.trim(),
        price: Number(editForm.price),
        stock: Number(editForm.stock),
        badge: editForm.badge.trim() || null,
        shortDescription: editForm.shortDescription.trim(),
      });
      setEditingProduct(null);
    } catch (err) {
      showToast(err.message || 'Update failed', 'neutral');
    } finally {
      setBusyAction(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim() || !catForm.tagline.trim()) {
      setCatError('Please enter both category name and tagline.');
      return;
    }
    setCatError('');
    setBusyAction(true);
    try {
      await addCategory(catForm);
      setCatForm({ name: '', tagline: '', description: '' });
    } catch (err) {
      setCatError(err.message || 'Could not create category');
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="Aakaar Operations · by Sidhi"
        title="Atelier Admin Dashboard"
        subtitle="Manage PostgreSQL catalog, edit ₹ prices, restock inventory, and advance customer orders."
        align="left"
        action={
          <Link to="/shop" className="btn-secondary px-5 py-2.5 text-xs">
            Preview Storefront
          </Link>
        }
      />

      <div className="mb-8 flex flex-wrap gap-2 border-b border-ivory-border pb-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
                active
                  ? 'bg-forest text-ivory'
                  : 'border border-ivory-border bg-white/80 text-charcoal-muted hover:border-forest hover:text-charcoal'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
              {tab.id === 'inventory' && metrics.lowStockItems.length > 0 && (
                <span className="rounded-full bg-blush px-1.5 py-0.5 text-[10px] font-semibold text-charcoal">
                  {metrics.lowStockItems.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-ivory-border bg-white/80 p-6 shadow-card">
              <div className="flex items-center justify-between text-xs text-charcoal-muted">
                <span>Total Sales</span>
                <IndianRupee className="h-4 w-4 text-forest" />
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-forest">
                {formatINR(metrics.totalSales)}
              </p>
              <p className="mt-1 text-[11px] text-sage-dark">Across {orders.length} recorded orders</p>
            </div>

            <div className="rounded-2xl border border-ivory-border bg-white/80 p-6 shadow-card">
              <div className="flex items-center justify-between text-xs text-charcoal-muted">
                <span>Total Orders</span>
                <ShoppingBag className="h-4 w-4 text-forest" />
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-charcoal">{orders.length}</p>
              <p className="mt-1 text-[11px] text-charcoal-muted">Persisted in PostgreSQL</p>
            </div>

            <div className="rounded-2xl border border-ivory-border bg-white/80 p-6 shadow-card">
              <div className="flex items-center justify-between text-xs text-charcoal-muted">
                <span>Total Customers</span>
                <Users className="h-4 w-4 text-forest" />
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-charcoal">
                {customers.length}
              </p>
              <p className="mt-1 text-[11px] text-charcoal-muted">Registered buyer accounts</p>
            </div>

            <div className="rounded-2xl border border-ivory-border bg-white/80 p-6 shadow-card">
              <div className="flex items-center justify-between text-xs text-charcoal-muted">
                <span>Total Products</span>
                <Box className="h-4 w-4 text-forest" />
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-charcoal">
                {products.length}
              </p>
              <p className="mt-1 text-[11px] text-blush-dark">
                {metrics.lowStockItems.length} low-stock alerts
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="rounded-3xl border border-ivory-border bg-white/80 p-7 shadow-card lg:col-span-6">
              <h2 className="font-serif text-2xl font-medium text-charcoal">Revenue by Category</h2>
              <p className="text-xs text-charcoal-muted">
                Calculated live from persisted orders in PostgreSQL.
              </p>
              <div className="mt-6 space-y-4">
                {metrics.categoryTotals.map((cat) => (
                  <div key={cat.name}>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium text-charcoal">{cat.name}</span>
                      <span className="font-semibold text-forest">{formatINR(cat.revenue)}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-ivory-dark">
                      <div
                        className="h-full rounded-full bg-forest transition-all duration-500"
                        style={{
                          width: `${Math.max(6, Math.round((cat.revenue / metrics.maxCategoryRev) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-ivory-border bg-white/80 p-7 shadow-card lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-medium text-charcoal">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  Manage All →
                </button>
              </div>
              <ul className="mt-5 divide-y divide-ivory-border">
                {orders.slice(0, 5).map((order) => (
                  <li key={order.id} className="flex items-center justify-between py-3.5 text-sm">
                    <div>
                      <p className="font-medium text-charcoal">
                        {order.id} · {order.customerName || 'Customer'}
                      </p>
                      <p className="text-xs text-charcoal-muted">{order.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={order.status === 'Delivered' ? 'sage' : 'blush'}>
                        {order.status}
                      </Badge>
                      <span className="font-semibold text-charcoal">{formatINR(order.total)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddProduct}
            className="rounded-3xl border border-ivory-border bg-white/80 p-7 shadow-card space-y-4 lg:col-span-4"
          >
            <h2 className="font-serif text-2xl font-medium text-charcoal">Add Arrangement</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal">Product Name</label>
              <input
                type="text"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                placeholder="Sage Eucalyptus & Daisy Posy"
                className="editorial-input"
              />
              {productErrors.name && (
                <p className="mt-1 text-xs text-blush-dark">{productErrors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-charcoal">Price (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  placeholder="999"
                  className="editorial-input"
                />
                {productErrors.price && (
                  <p className="mt-1 text-xs text-blush-dark">{productErrors.price}</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-charcoal">Initial Stock</label>
                <input
                  type="number"
                  min="0"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="editorial-input"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal">Category</label>
              <select
                value={productForm.category}
                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                className="editorial-input"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal">Studio Photo</label>
              <select
                value={productForm.image}
                onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                className="editorial-input"
              >
                {SAMPLE_IMAGES.map((img) => (
                  <option key={img.value} value={img.value}>
                    {img.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal">
                Short Description
              </label>
              <textarea
                rows={3}
                value={productForm.shortDescription}
                onChange={(e) =>
                  setProductForm({ ...productForm, shortDescription: e.target.value })
                }
                placeholder="Velvety chenille blooms wrapped in Belgian linen..."
                className="editorial-input"
              />
              {productErrors.shortDescription && (
                <p className="mt-1 text-xs text-blush-dark">{productErrors.shortDescription}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-charcoal">
              <input
                type="checkbox"
                checked={productForm.isFeatured}
                onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                className="accent-forest"
              />
              Show in Homepage Featured Section
            </label>

            <button type="submit" disabled={busyAction} className="btn-primary w-full text-xs">
              <Plus className="h-4 w-4" />
              {busyAction ? 'Saving...' : 'Add to Catalog'}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ivory-border bg-white/80 p-4 shadow-card"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-16 w-16 rounded-xl border border-ivory-border object-cover"
                  />
                  <div>
                    <p className="font-serif text-xl font-medium text-charcoal">{product.name}</p>
                    <p className="text-xs text-charcoal-muted">
                      {product.categoryLabel} · {formatINR(product.price)} · Stock: {product.stock}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    className="inline-flex items-center gap-1 rounded-full border border-ivory-border bg-ivory px-3 py-1.5 text-xs font-medium text-charcoal transition hover:border-forest hover:text-forest"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(product.id, { isFeatured: !product.isFeatured })}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      product.isFeatured
                        ? 'border-forest bg-sage-light/40 text-forest'
                        : 'border-ivory-border text-charcoal-muted'
                    }`}
                  >
                    {product.isFeatured ? 'Featured' : 'Standard'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(product.id)}
                    aria-label={`Delete ${product.name}`}
                    className="rounded-full p-2 text-charcoal-soft hover:bg-ivory-dark hover:text-charcoal"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddCategory}
            className="rounded-3xl border border-ivory-border bg-white/80 p-7 shadow-card space-y-4 lg:col-span-4"
          >
            <h2 className="font-serif text-2xl font-medium text-charcoal">New Category</h2>
            {catError && (
              <p className="rounded-xl bg-blush-light/70 px-3 py-2 text-xs text-charcoal">
                {catError}
              </p>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal">Category Name</label>
              <input
                type="text"
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="Wedding Keepsakes"
                className="editorial-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal">Tagline</label>
              <input
                type="text"
                value={catForm.tagline}
                onChange={(e) => setCatForm({ ...catForm, tagline: e.target.value })}
                placeholder="Bridal stems crafted to last decades"
                className="editorial-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-charcoal">Description</label>
              <textarea
                rows={3}
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                className="editorial-input"
              />
            </div>
            <button type="submit" disabled={busyAction} className="btn-primary w-full text-xs">
              Create Category
            </button>
          </form>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl border border-ivory-border bg-white/80 p-5 shadow-card"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sage-dark">
                  /{cat.slug}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-charcoal">{cat.name}</h3>
                <p className="mt-1 text-xs text-charcoal-muted">{cat.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="rounded-3xl border border-ivory-border bg-white/80 p-7 shadow-card">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            Inventory & Low-Stock Thresholds
          </h2>
          <p className="text-xs text-charcoal-muted">
            Arrangements with 8 or fewer units remaining are flagged for small-batch restocking.
          </p>
          <div className="mt-6 space-y-3">
            {products.map((product) => {
              const isLow = product.stock <= 8;
              return (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ivory-border bg-ivory/70 px-5 py-4"
                >
                  <div>
                    <p className="font-medium text-charcoal">{product.name}</p>
                    <p className="text-xs text-charcoal-muted">{product.craftTime}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge tone={isLow ? 'blush' : 'sage'}>
                      {product.stock} in stock {isLow ? '· Low' : ''}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => updateProduct(product.id, { stock: product.stock + 5 })}
                      className="btn-secondary px-4 py-1.5 text-xs"
                    >
                      +5 Restock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ivory-border bg-white/80 p-6 shadow-card"
            >
              <div>
                <p className="text-xs text-charcoal-muted">
                  {order.id} · {order.date} · {order.customerName || 'Customer'}
                </p>
                <p className="mt-1 font-serif text-2xl font-medium text-charcoal">
                  {formatINR(order.total)}
                </p>
                <p className="text-xs text-charcoal-muted">
                  {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-charcoal-muted">Status:</label>
                <select
                  value={order.status}
                  onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                  className="rounded-xl border border-ivory-border bg-ivory px-3 py-2 text-xs font-medium text-charcoal focus:border-forest focus:outline-none"
                >
                  {ORDER_STATUS_FLOW.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="overflow-hidden rounded-3xl border border-ivory-border bg-white/80 shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ivory-border bg-ivory-dark/70 text-xs uppercase tracking-[0.12em] text-charcoal-muted">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">City</th>
                <th className="px-6 py-4">Orders</th>
                <th className="px-6 py-4 text-right">Total Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {customers.map((cust) => (
                <tr key={cust.id}>
                  <td className="px-6 py-4">
                    <p className="font-medium text-charcoal">{cust.name}</p>
                    <p className="text-xs text-charcoal-muted">{cust.email}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-charcoal-muted">{cust.city}</td>
                  <td className="px-6 py-4 text-xs font-medium text-charcoal">
                    {cust.ordersCount ?? 0}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-forest">
                    {formatINR(cust.totalSpent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="rounded-3xl border border-ivory-border bg-white/80 p-7 shadow-card space-y-6">
          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              Sales Report Snapshot (Pre-ML)
            </h2>
            <p className="text-xs text-charcoal-muted">
              Live revenue summary from PostgreSQL. In Phases 6–7, Python, Pandas, and Scikit-learn will power K-Means segmentation, demand forecasting, and recommendations.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-5">
              <p className="text-xs text-charcoal-muted">Average Order Value</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">
                {orders.length ? formatINR(Math.round(metrics.totalSales / orders.length)) : '₹0'}
              </p>
            </div>
            <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-5">
              <p className="text-xs text-charcoal-muted">Top Rated Bouquet</p>
              <p className="mt-2 font-serif text-2xl font-medium text-charcoal">
                {products[0]?.name}
              </p>
            </div>
            <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-5">
              <p className="text-xs text-charcoal-muted">Catalog Stock Value</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-forest">
                {formatINR(products.reduce((sum, p) => sum + p.price * p.stock, 0))}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Edit ${editingProduct.name}`}
            className="w-full max-w-md rounded-3xl border border-ivory-border bg-ivory p-7 shadow-2xl animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-ivory-border pb-4">
              <h2 className="font-serif text-2xl font-medium text-charcoal">Edit Arrangement</h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-charcoal-muted hover:bg-ivory-dark"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-charcoal">Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="editorial-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-charcoal">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-charcoal">Stock</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editForm.stock}
                    onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                    className="editorial-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-charcoal">Badge</label>
                <input
                  type="text"
                  value={editForm.badge}
                  onChange={(e) => setEditForm({ ...editForm, badge: e.target.value })}
                  placeholder="Best Seller"
                  className="editorial-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-charcoal">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={editForm.shortDescription}
                  onChange={(e) =>
                    setEditForm({ ...editForm, shortDescription: e.target.value })
                  }
                  className="editorial-input"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={busyAction} className="btn-primary flex-1 text-xs">
                  {busyAction ? 'Saving...' : 'Save to PostgreSQL'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="btn-secondary px-5 text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
