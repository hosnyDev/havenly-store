import { Link } from 'react-router';
import { Icon } from '../ui/Icon';

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-subtle">
        {items.map((item: Crumb, position: number) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {position > 0 && <Icon name="chevronRight" className="size-3.5" />}
            {item.to ? (
              <Link to={item.to} className="transition hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
