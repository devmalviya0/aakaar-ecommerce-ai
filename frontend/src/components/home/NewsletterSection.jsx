import { useState } from 'react';
import { Check, Mail } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function NewsletterSection() {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address', 'neutral');
      return;
    }
    setSubscribed(true);
    setEmail('');
    showToast('Welcome to the Aakaar Atelier Journal');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="rounded-[2rem] border border-ivory-border bg-ivory-dark px-6 py-12 text-center sm:px-12 sm:py-16">
        <div className="mx-auto max-w-xl space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-blush-light text-forest">
            <Mail className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
            The Atelier Letter
          </p>
          <h2 className="font-serif text-3xl font-medium text-charcoal sm:text-4xl">
            Receive seasonal stem drops & studio notes.
          </h2>
          <p className="text-sm leading-relaxed text-charcoal-muted">
            Early access to limited-batch peonies, custom palette openings, and gentle botanical styling ideas—sent twice a month.
          </p>

          {subscribed ? (
            <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-sage bg-sage-light/50 px-5 py-3 text-sm font-medium text-forest">
              <Check className="h-4 w-4" />
              You are on the list. Thank you for joining Aakaar.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="editorial-input flex-1 rounded-full"
              />
              <button type="submit" className="btn-primary shrink-0 px-6">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
