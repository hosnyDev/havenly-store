import { perks } from '../../content/company';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { Icon } from '../ui/Icon';

export function PerksStrip() {
  return (
    <section aria-label="Why Havenly" className="border-b border-line bg-white">
      <ul className={cn(container, 'grid grid-cols-2 gap-6 py-8 lg:grid-cols-4')}>
        {perks.map((perk) => (
          <li key={perk.title} className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
              <Icon name={perk.icon} className="size-5" />
            </span>
            <span>
              <span className="block text-[15px] font-bold text-ink">{perk.title}</span>
              <span className="block text-sm text-ink-muted">{perk.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
