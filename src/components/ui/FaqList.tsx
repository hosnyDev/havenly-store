import { Icon } from './Icon';

export interface FaqItem {
  question: string;
  answer: string;
}

/** Native <details> accordion: keyboard and screen reader support for free. */
export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="divide-y divide-line rounded-[2rem] bg-white px-6 shadow-card ring-1 ring-line/60 sm:px-8">
      {items.map((item: FaqItem) => (
        <details key={item.question} className="group py-2">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[17px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {item.question}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-canvas text-ink transition group-open:rotate-180">
              <Icon name="chevronDown" className="size-4" />
            </span>
          </summary>
          <p className="pr-12 pb-4 leading-relaxed text-ink-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
