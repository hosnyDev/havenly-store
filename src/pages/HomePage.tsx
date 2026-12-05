import { Bestsellers } from '../components/home/Bestsellers';
import { CategoryTiles } from '../components/home/CategoryTiles';
import { CtaBand } from '../components/home/CtaBand';
import { Hero } from '../components/home/Hero';
import { HowItWorks } from '../components/home/HowItWorks';
import { PerksStrip } from '../components/home/PerksStrip';
import { PlansSection } from '../components/home/PlansSection';
import { SectionHeading } from '../components/home/SectionHeading';
import { StarterKitSection } from '../components/home/StarterKitSection';
import { Testimonials } from '../components/home/Testimonials';
import { FaqList } from '../components/ui/FaqList';
import { faqs } from '../content/home';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';

export function HomePage() {
  usePageTitle();
  return (
    <>
      <Hero />
      <PerksStrip />
      <CategoryTiles />
      <StarterKitSection />
      <Bestsellers />
      <HowItWorks />
      <PlansSection />
      <Testimonials />
      <section
        aria-labelledby="faq-title"
        className={cn(container, 'grid gap-10 py-20 sm:py-24 lg:grid-cols-[1fr_1.6fr]')}
      >
        <SectionHeading
          id="faq-title"
          eyebrow="FAQ"
          title="Good questions."
          body="Can’t find what you’re looking for? Our team is around seven days a week."
        />
        <FaqList items={faqs} />
      </section>
      <CtaBand />
    </>
  );
}
