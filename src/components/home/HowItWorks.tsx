import { steps } from '../../content/home';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { SectionHeading } from './SectionHeading';

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="bg-canvas">
      <div className={cn(container, 'py-20 sm:py-24')}>
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title="Protected by this afternoon."
          body="No installers, no appointments, no contracts. Just three steps."
          align="center"
        />
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((step, position: number) => (
            <li key={step.title} className="relative rounded-[2rem] bg-white p-8 shadow-card">
              <span className="grid size-12 place-items-center rounded-2xl bg-night-900 text-lg font-extrabold text-glow">
                {position + 1}
              </span>
              <h3 className="mt-6 text-xl font-bold text-ink">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
