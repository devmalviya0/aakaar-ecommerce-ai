import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HandmadeStory() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[2rem] border border-ivory-border bg-ivory-dark shadow-soft">
            <img
              src="/images/craft-story.jpg"
              alt="Aakaar artisan workbench with pastel chenille stems, brass shears, and handmade blooms"
              loading="lazy"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6 lg:pl-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
            From Our Workbench · by Sidhi
          </p>
          <h2 className="font-serif text-3xl font-medium leading-tight text-charcoal sm:text-4xl lg:text-[2.7rem]">
            A quiet rebellion against throwaway bouquets.
          </h2>
          <p className="text-sm leading-relaxed text-charcoal-muted sm:text-base">
            Aakaar began at Sidhi’s sunlit workbench with bundles of soft blush and sage chenille wire, a pair of brass floral shears, and a wish to sculpt keepsake flowers that feel warm, organic, and deeply personal.
          </p>
          <p className="text-sm leading-relaxed text-charcoal-muted sm:text-base">
            Rather than mass-produced silk plastic, every Aakaar petal is shaped by fingers—gently curved, layered around hand-wrapped stems, and paired with linen paper so each gift carries hours of unhurried care.
          </p>

          <div className="pt-2">
            <Link to="/about" className="btn-secondary">
              Read Our Full Story
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
