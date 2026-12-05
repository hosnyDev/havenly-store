import { testimonials } from '../../content/home';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { StarIcon } from '../ui/Icon';
import { SectionHeading } from './SectionHeading';

export function Testimonials() {
  return (
    <section aria-labelledby="reviews-title" className="bg-canvas">
      <div className={cn(container, 'py-20 sm:py-24')}>
        <SectionHeading
          id="reviews-title"
          eyebrow="Reviews"
          title="Homes that sleep better."
          align="center"
        />
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((review) => (
            <li key={review.name}>
              <figure className="flex h-full flex-col rounded-[2rem] bg-white p-8 shadow-card">
                <div className="flex gap-1 text-star" aria-label="5 out of 5 stars" role="img">
                  {[1, 2, 3, 4, 5].map((star: number) => (
                    <StarIcon key={star} />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 text-[17px] leading-relaxed text-ink">
                  “{review.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-11 place-items-center rounded-full bg-night-900 text-sm font-bold text-glow"
                  >
                    {review.name.slice(0, 1)}
                  </span>
                  <span className="text-sm">
                    <span className="block font-semibold text-ink">{review.name}</span>
                    <span className="block text-ink-subtle">{review.detail}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-sm text-ink-subtle">
          Illustrative reviews: Havenly is a demo store.
        </p>
      </div>
    </section>
  );
}
