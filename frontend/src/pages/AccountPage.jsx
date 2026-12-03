import { useEffect, useState } from 'react';
import { Check, LogOut, Package, RotateCcw, Search, Shield, Truck, User } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge';
import SectionHeader from '../components/common/SectionHeader';
import { useStore } from '../context/StoreContext';
import { ORDER_STATUS_FLOW } from '../data/sampleProducts';
import { formatINR } from '../utils/currency';

export default function AccountPage({ defaultTab = 'profile' }) {
  const { currentUser, orders, updateProfile, logout, resetDemoData } = useStore();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [trackingInput, setTrackingInput] = useState(
    searchParams.get('id') || orders[0]?.id || 'BC-2026-1042'
  );
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    city: currentUser?.city || '',
    address: currentUser?.address || '',
  });

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) setTrackingInput(paramId);
  }, [searchParams]);

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name,
        city: currentUser.city || '',
        address: currentUser.address || '',
      });
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center animate-fade-up">
        <div className="rounded-3xl border border-ivory-border bg-white/85 p-10 shadow-card">
          <User className="mx-auto h-10 w-10 text-forest" />
          <h1 className="mt-4 font-serif text-3xl text-charcoal">Sign in to view your account</h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            Access your profile, past handmade orders, and live shipment tracking.
          </p>
          <Link to="/auth" className="btn-primary mt-6 text-xs">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const customerOrders =
    currentUser.role === 'admin'
      ? orders
      : orders.filter(
          (o) =>
            !o.customerEmail ||
            o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
        );

  const visibleOrders = customerOrders.length > 0 ? customerOrders : orders;

  const trackedOrder =
    orders.find(
      (o) =>
        o.id.toLowerCase() === trackingInput.trim().toLowerCase() ||
        o.trackingCode.toLowerCase() === trackingInput.trim().toLowerCase()
    ) || orders[0];

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) return;
    updateProfile(profileForm);
    setEditingProfile(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="Customer Portal"
        title="My Atelier Account"
        subtitle="Manage your profile, inspect past handmade arrangements, and follow studio shipping updates."
        align="left"
        action={
          <div className="flex flex-wrap gap-2">
            {currentUser.role === 'admin' && (
              <Link to="/admin" className="btn-primary px-4 py-2 text-xs">
                <Shield className="h-3.5 w-3.5" />
                Open Admin Panel
              </Link>
            )}
            <button type="button" onClick={logout} className="btn-secondary px-4 py-2 text-xs">
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        }
      />

      <div className="mb-8 flex flex-wrap gap-2 border-b border-ivory-border pb-4">
        {[
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'orders', label: `My Orders (${visibleOrders.length})`, icon: Package },
          { id: 'tracking', label: 'Order Tracking', icon: Truck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium transition ${
                active
                  ? 'bg-forest text-ivory'
                  : 'border border-ivory-border bg-white/80 text-charcoal-muted hover:border-forest hover:text-charcoal'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'profile' && (
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-ivory-border bg-white/80 p-7 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-charcoal">Member Details</h2>
              <Badge tone={currentUser.role === 'admin' ? 'forest' : 'sage'}>
                {currentUser.role}
              </Badge>
            </div>

            {editingProfile ? (
              <form onSubmit={handleProfileSave} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-charcoal-muted">Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-charcoal-muted">City</label>
                  <input
                    type="text"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-charcoal-muted">Default Delivery Address</label>
                  <input
                    type="text"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button type="submit" className="btn-primary px-5 py-2 text-xs">
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="btn-secondary px-5 py-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-charcoal-muted">Name</p>
                    <p className="font-medium text-charcoal">{currentUser.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-charcoal-muted">Email</p>
                    <p className="font-medium text-charcoal">{currentUser.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-charcoal-muted">Default Delivery Address</p>
                    <p className="font-medium text-charcoal">{currentUser.address}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    className="btn-primary px-5 py-2 text-xs"
                  >
                    Edit Profile
                  </button>
                  <Link to="/auth" className="btn-secondary px-5 py-2 text-xs">
                    Switch Account
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="rounded-3xl border border-ivory-border bg-ivory-dark/70 p-7 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-charcoal">Atelier Preferences</h2>
            <p className="text-sm leading-relaxed text-charcoal-muted">
              Preferred Palette: <strong className="text-charcoal">Warm Ivory & Blush Pink</strong>
            </p>
            <p className="text-sm leading-relaxed text-charcoal-muted">
              Saved Wishlist Items:{' '}
              <Link to="/wishlist" className="font-semibold text-forest underline">
                View Wishlist
              </Link>
            </p>
            <div className="border-t border-ivory-border pt-4">
              <p className="text-xs text-charcoal-muted">
                All edits, orders, and reviews in Phase 2 persist in your browser storage.
              </p>
              <button
                type="button"
                onClick={resetDemoData}
                className="btn-ghost mt-2 px-3 py-1.5 text-xs text-charcoal-muted hover:text-forest"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Store Data
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-6">
          {visibleOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-ivory-border bg-white/80 p-6 sm:p-7 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ivory-border pb-4">
                <div>
                  <p className="text-xs text-charcoal-muted">
                    Order #{order.id} · Placed {order.date}
                  </p>
                  <p className="mt-1 font-serif text-2xl font-medium text-charcoal">
                    {formatINR(order.total)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={order.status === 'Delivered' ? 'sage' : 'blush'}>
                    {order.status}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackingInput(order.id);
                      setActiveTab('tracking');
                    }}
                    className="btn-secondary px-4 py-2 text-xs"
                  >
                    Track Shipment
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {order.items.map((item, idx) => (
                  <div key={`${item.name}-${idx}`} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 rounded-xl border border-ivory-border object-cover"
                    />
                    <div className="text-sm">
                      <p className="font-medium text-charcoal">{item.name}</p>
                      <p className="text-xs text-charcoal-muted">
                        {item.variant} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'tracking' && trackedOrder && (
        <div className="space-y-8">
          <div className="rounded-3xl border border-ivory-border bg-white/80 p-6 sm:p-8 shadow-card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  Track Your Arrangement
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Enter any order ID (e.g., <code className="text-forest">{orders[0]?.id}</code>)
                </p>
              </div>
              <div className="relative flex w-full max-w-xs items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-charcoal-soft" />
                <input
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="Order ID or Tracking Code"
                  className="editorial-input pl-10"
                />
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-ivory-border bg-ivory-dark/50 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-muted">
                <span>
                  Order <strong className="text-charcoal">{trackedOrder.id}</strong> · Tracking{' '}
                  <strong className="text-charcoal">{trackedOrder.trackingCode}</strong>
                </span>
                <span>Estimated Delivery: {trackedOrder.estimatedDelivery}</span>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-4">
                {ORDER_STATUS_FLOW.map((step, index) => {
                  const completed = index <= trackedOrder.stepIndex;
                  return (
                    <div key={step} className="flex items-center gap-3 sm:flex-col sm:items-start">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                          completed
                            ? 'border-forest bg-forest text-ivory'
                            : 'border-ivory-border bg-white text-charcoal-soft'
                        }`}
                      >
                        {completed ? <Check className="h-4 w-4" /> : index + 1}
                      </div>
                      <p className={`text-xs font-semibold ${completed ? 'text-forest' : 'text-charcoal-muted'}`}>
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
