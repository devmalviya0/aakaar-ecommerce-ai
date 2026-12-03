import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/common/SectionHeader';
import { FAQS } from '../data/sampleProducts';

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="Everything To Know"
        title="Frequently Asked Questions"
        subtitle="Answers about velvet chenille care, allergy-free safety, shipping boxes, and custom palettes."
      />

      <div className="space-y-3">
        {FAQS.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={faq.question}
              className="overflow-hidden rounded-2xl border border-ivory-border bg-white/80 transition"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
              >
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-sage-dark">
                    {faq.category}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-charcoal">
                    {faq.question}
                  </h2>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-charcoal-muted transition-transform duration-300 ${
                    isOpen ? 'rotate-180 text-forest' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-ivory-border/70 px-6 pb-5 pt-4 text-sm leading-relaxed text-charcoal-muted">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-3xl border border-ivory-border bg-ivory-dark/70 p-8 text-center">
        <h3 className="font-serif text-2xl text-charcoal">Still have a custom question?</h3>
        <p className="mt-1 text-sm text-charcoal-muted">
          Our studio makers are happy to suggest palettes or stem heights for your vase.
        </p>
        <Link to="/contact" className="btn-primary mt-5 text-xs">
          Ask Our Atelier
        </Link>
      </div>
    </div>
  );
}
