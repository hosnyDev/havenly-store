import { formatCents } from '../../lib/money';
import { ProductImage } from '../product/ProductImage';

export interface SummaryLine {
  key: string;
  title: string;
  variantLabel?: string;
  image: string;
  quantity: number;
  lineCents: number;
  lineCompareAtCents?: number;
}

/** Read-only order lines (checkout summary, confirmation, order tracking). */
export function SummaryLines({ lines }: { lines: SummaryLine[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {lines.map((line: SummaryLine) => (
        <li key={line.key} className="flex items-center gap-4">
          <div className="relative shrink-0">
            <ProductImage
              src={line.image}
              className="size-16 rounded-2xl ring-1 ring-line"
              imgClassName="p-2"
            />
            <span className="absolute -top-2 -right-2 grid h-6 min-w-6 place-items-center rounded-full bg-night-900 px-1.5 text-xs font-bold text-white tabular">
              <span className="sr-only">Quantity </span>
              {line.quantity}
            </span>
          </div>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold text-ink">{line.title}</p>
            {line.variantLabel && <p className="text-ink-subtle">{line.variantLabel}</p>}
          </div>
          <p className="text-right text-sm tabular">
            {line.lineCompareAtCents !== undefined && line.lineCompareAtCents > line.lineCents && (
              <s className="block text-[13px] text-ink-subtle">
                <span className="sr-only">Regular price </span>
                {formatCents(line.lineCompareAtCents)}
              </s>
            )}
            <span className="font-semibold text-ink">
              {line.lineCents === 0 ? 'FREE' : formatCents(line.lineCents)}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}
