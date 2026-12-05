import { Link } from 'react-router';
import { buttonClass } from '../components/ui/Button';
import { company } from '../content/company';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';

export function HomePage() {
  usePageTitle();
  return (
    <section className="bg-night-900 text-white">
      <div className={cn(container, 'py-24')}>
        <h1 className="max-w-2xl text-5xl font-extrabold tracking-tight">{company.tagline}</h1>
        <Link to="/build" className={buttonClass('primary', 'lg', 'mt-8')}>
          Build your system
        </Link>
      </div>
    </section>
  );
}
