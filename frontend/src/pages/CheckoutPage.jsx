import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/common/SectionHeader';
import { useStore } from '../context/StoreContext';
import { apiClient } from '../services/apiClient';
import { formatINR } from '../utils/currency';
import { validateCheckoutForm } from '../utils/validators';

export default function CheckoutPage() {
  const { cart, cartSubtotal, shippingCost, currentUser, placeOrder } = useStore();
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [paymentConfig, setPaymentConfig] = useState({
    configured: false,
    mode: 'safe_demo',
    provider: 'razorpay',
    supportedMethods: [
      { id: 'upi', label: 'UPI / QR Payment (Hosted Gateway)' },
      { id: 'card_gateway', label: 'Card via Hosted Checkout (Tokenized)' },
      { id: 'cod', label: 'Cash on Delivery (Studio Verified)' },
    ],
  });

  const [form, setForm] = useState({
    fullName: currentUser?.name || '',
    email: currentUser?.email || '',
    address:
      currentUser?.address && !currentUser.address.includes('Add your')
        ? currentUser.address
        : '',
    city: currentUser?.city && currentUser.city !== 'Not specified' ? currentUser.city : '',
    postalCode: '',
    giftNote: '',
    paymentMethod: 'upi',
  });

  useEffect(() => {
    apiClient
      .getPaymentConfig()
      .then((cfg) => setPaymentConfig(cfg))
      .catch(() => {});
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setServerError('');
    setSubmitting(true);

    try {
      const created = await placeOrder(form);
      setPlacedOrder(created);
    } catch (err) {
      setServerError(err.message || 'Unable to place order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 animate-fade-up">
        <div className="rounded-3xl border border-ivory-border bg-white/85 p-10 shadow-card">
          <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
            Order Confirmed
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-charcoal">
            Thank you, {placedOrder.customerName}
          </h1>
          <p className="mt-3 text-sm text-charcoal-muted">
            Order <strong className="text-charcoal">{placedOrder.id}</strong> (Tracking{' '}
            <strong className="text-charcoal">{placedOrder.trackingCode}</strong>) has been saved to
            PostgreSQL and studio inventory has been updated.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={`/track-order?id=${placedOrder.id}`} className="btn-primary text-xs">
              Track Order Live
            </Link>
            <Link to="/orders" className="btn-secondary text-xs">
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="Secure Checkout"
        title="Delivery & Gift Details"
        subtitle="Card details are never stored directly by Aakaar—payment integrates via hosted gateway tokenization when configured."
        align="left"
      />

      {serverError && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-blush bg-blush-light/60 px-5 py-3 text-sm text-charcoal"
        >
          {serverError}
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-12">
        <form onSubmit={handleCheckout} noValidate className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-ivory-border bg-white/80 p-7 space-y-5 shadow-card">
            <h2 className="font-serif text-2xl font-medium text-charcoal">1. Shipping Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-charcoal">Full Name</label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Priya Nair"
                  className="editorial-input"
                />
                {errors.fullName && <p className="mt-1 text-xs text-blush-dark">{errors.fullName}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-charcoal">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="priya@example.com"
                  className="editorial-input"
                />
                {errors.email && <p className="mt-1 text-xs text-blush-dark">{errors.email}</p>}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-charcoal">Street Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="42 Rosewood Avenue, Indiranagar"
                className="editorial-input"
              />
              {errors.address && <p className="mt-1 text-xs text-blush-dark">{errors.address}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-charcoal">City</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru"
                  className="editorial-input"
                />
                {errors.city && <p className="mt-1 text-xs text-blush-dark">{errors.city}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-charcoal">Postal Code</label>
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  placeholder="560038"
                  className="editorial-input"
                />
                {errors.postalCode && (
                  <p className="mt-1 text-xs text-blush-dark">{errors.postalCode}</p>
                )}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-charcoal">
                Complimentary Handwritten Gift Note (Optional)
              </label>
              <textarea
                rows={3}
                value={form.giftNote}
                onChange={(e) => setForm({ ...form, giftNote: e.target.value })}
                placeholder="Wishing you blooms that stay bright all year..."
                className="editorial-input"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-ivory-border bg-ivory-dark/70 p-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-forest">
                <Lock className="h-4 w-4" />
                <h2 className="font-serif text-2xl font-medium text-charcoal">2. Payment Method</h2>
              </div>
              <span className="rounded-full border border-sage/40 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                {paymentConfig.configured ? `${paymentConfig.provider} Ready` : 'Safe Studio Mode'}
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              {paymentConfig.supportedMethods.map((method) => {
                const selected = form.paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: method.id })}
                    className={`flex items-center gap-2 rounded-2xl border p-3.5 text-left text-xs font-medium transition ${
                      selected
                        ? 'border-forest bg-forest text-ivory'
                        : 'border-ivory-border bg-white/80 text-charcoal hover:border-forest'
                    }`}
                  >
                    <CreditCard className="h-4 w-4 shrink-0" />
                    <span>{method.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-xs leading-relaxed text-charcoal-muted">
              For security and PCI compliance, Aakaar never collects or stores raw card numbers. Server calculates your final ₹ total and deducts inventory atomically in PostgreSQL.
            </p>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0 || submitting}
            className="btn-primary w-full py-4"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Confirming Studio Order...
              </>
            ) : (
              `Place Order · ${formatINR(cartSubtotal + shippingCost)}`
            )}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="rounded-3xl border border-ivory-border bg-white/80 p-7 space-y-5 shadow-card">
            <h2 className="font-serif text-2xl font-medium text-charcoal">In Your Bag</h2>
            {cart.length === 0 ? (
              <p className="text-sm text-charcoal-muted">
                Your bag is empty. <Link to="/shop" className="text-forest underline">Return to shop</Link>.
              </p>
            ) : (
              <ul className="space-y-4 border-b border-ivory-border pb-5">
                {cart.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantLabel}-${item.color}`}
                    className="flex items-center gap-3 text-sm"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 rounded-xl border border-ivory-border object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-charcoal">{item.name}</p>
                      <p className="text-xs text-charcoal-muted">
                        Qty {item.quantity} · {item.variantLabel}
                      </p>
                    </div>
                    <span className="font-semibold text-charcoal">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-charcoal-muted">
                <span>Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-charcoal-muted">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Complimentary' : formatINR(shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-ivory-border pt-3 text-base font-semibold text-charcoal">
                <span>Total</span>
                <span>{formatINR(cartSubtotal + shippingCost)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-charcoal-muted">
              <ShieldCheck className="h-4 w-4 text-forest" />
              Crush-safe studio packaging guaranteed.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
