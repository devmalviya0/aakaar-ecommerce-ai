import { Link } from 'react-router-dom';
import SectionHeader from '../components/common/SectionHeader';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
            Our Atelier Story · by Sidhi
          </p>
          <h1 className="font-serif text-4xl font-medium leading-tight text-charcoal sm:text-5xl">
            Elevating humble pipe cleaners into lasting floral art.
          </h1>
          <p className="text-sm leading-relaxed text-charcoal-muted sm:text-base">
            Aakaar was founded by Sidhi with one simple observation: fresh bouquets fade in days, while synthetic plastic florals rarely carry warmth or soul. By working with plush velvet chenille stems, each petal is bent, layered, and finished completely by hand.
          </p>
          <p className="text-sm leading-relaxed text-charcoal-muted sm:text-base">
            Our small studio mixes muted botanical hues—warm ivory, soft sage, forest green, and blush pink—so every arrangement integrates gracefully into modern interiors.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link to="/shop" className="btn-primary">
              Browse the Collection
            </Link>
            <Link to="/contact" className="btn-secondary">
              Commission Custom Blooms
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[2rem] border border-ivory-border bg-ivory-dark shadow-soft">
            <img
              src="/images/craft-story.jpg"
              alt="Aakaar crafting table by Sidhi"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-20 grid gap-6 border-t border-ivory-border pt-14 md:grid-cols-3">
        <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-7">
          <p className="font-serif text-4xl font-medium text-forest">01</p>
          <h2 className="mt-3 font-serif text-2xl text-charcoal">Material Selection</h2>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
            We use high-density 8mm velvet chenille stems paired with matte floral tape and unbleached linen wrap.
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-7">
          <p className="font-serif text-4xl font-medium text-forest">02</p>
          <h2 className="mt-3 font-serif text-2xl text-charcoal">Sculptural Layering</h2>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
            Each flower requires 15 to 40 individual wire twists to capture natural petal curvature and volume.
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-7">
          <p className="font-serif text-4xl font-medium text-forest">03</p>
          <h2 className="mt-3 font-serif text-2xl text-charcoal">Heirloom Longevity</h2>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
            Designed to mark weddings, graduations, and quiet home rituals without ever ending up in the compost bin.
          </p>
        </div>
      </div>

      <div className="mt-16">
        <SectionHeader
          eyebrow="Sustainability"
          title="Zero water. Zero cold-chain air freight."
          subtitle="Fresh cut flowers often travel thousands of miles in refrigerated planes for a 5-day lifespan. Everlasting studio stems drastically lower recurring waste."
        />
      </div>
    </div>
  );
}
