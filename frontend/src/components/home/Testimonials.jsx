import { Quote, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import SectionHeader from '../common/SectionHeader';

export default function Testimonials() {
  const { reviews } = useStore();
  const topReviews = reviews.slice(0, 3);

  return (
    <section className="border-t border-ivory-border/70 bg-ivory-dark/45 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Kind Words"
          title="Loved in Sunlit Homes"
          subtitle="Notes from customers who brought Aakaar into their studios, bedside tables, and celebrations."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {topReviews.map((review) => (
            <figure
              key={review.id}
              className="flex flex-col justify-between rounded-2xl border border-ivory-border bg-ivory p-7 shadow-card"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 text-blush-dark">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-blush-dark" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-sage/60" />
                </div>

                <blockquote className="mt-5 text-sm leading-relaxed text-charcoal">
                  “{review.quote}”
                </blockquote>
              </div>

              <figcaption className="mt-6 border-t border-ivory-border/80 pt-4">
                <p className="font-serif text-lg font-medium text-charcoal">{review.author}</p>
                <p className="text-xs text-charcoal-muted">
                  {review.location} · {review.product}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
