import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import SectionHeader from '../components/common/SectionHeader';
import { useStore } from '../context/StoreContext';

export default function ContactPage() {
  const { showToast } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'Custom Bouquet Commission',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      showToast('Please complete all required fields', 'neutral');
      return;
    }
    setSubmitted(true);
    showToast('Inquiry received! Our studio replies within 24 hours.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="Atelier Concierge"
        title="Contact & Custom Commissions"
        subtitle="Planning wedding favors, a bespoke color palette, or corporate gifting? Write to our studio bench."
        align="left"
      />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-ivory-border bg-ivory-dark/60 p-7 space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-forest">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-muted">
                  Email
                </p>
                <p className="mt-1 text-sm font-medium text-charcoal">atelier@aakaar.studio</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-forest">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-muted">
                  Studio Hours
                </p>
                <p className="mt-1 text-sm font-medium text-charcoal">
                  Mon – Sat · 10:00 AM – 6:30 PM
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-forest">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-muted">
                  Workshop
                </p>
                <p className="mt-1 text-sm font-medium text-charcoal">
                  18 Linden Courtyard, Artisan Quarter
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-ivory-border bg-white/80 p-7 sm:p-9 shadow-card">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
                <h2 className="font-serif text-3xl text-charcoal">Message Received</h2>
                <p className="mx-auto max-w-md text-sm text-charcoal-muted">
                  Thank you, {form.name}. This is a Phase 1 UI prototype—once our FastAPI backend is connected in Phase 3, inquiries will dispatch directly to our studio inbox.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', email: '', topic: 'Custom Bouquet Commission', message: '' });
                  }}
                  className="btn-secondary text-xs"
                >
                  Send Another Note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-charcoal">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Aarav Mehta"
                      className="editorial-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-charcoal">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="aarav@example.com"
                      className="editorial-input"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="mb-1.5 block text-xs font-medium text-charcoal">
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    className="editorial-input"
                  >
                    <option>Custom Bouquet Commission</option>
                    <option>Wedding & Event Florals</option>
                    <option>Existing Order Support</option>
                    <option>Wholesale & Boutique Stockists</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-charcoal">
                    Your Palette, Occasion, or Question
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us the stems, colors, or timeline you have in mind..."
                    className="editorial-input"
                  />
                </div>

                <button type="submit" className="btn-primary">
                  Send Studio Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
