import { type ReactNode, useEffect, useRef } from 'react';
import { cn } from '../../lib/cn';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** id of the element that names the sheet (its heading). */
  labelledBy: string;
  side?: 'right' | 'left';
  className?: string;
  children: ReactNode;
}

/**
 * A side sheet built on the native modal <dialog>: the browser gives us the focus trap,
 * Esc to close, an inert page behind it and focus restoration for free.
 */
export function Sheet({
  open,
  onClose,
  labelledBy,
  side = 'right',
  className,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      // A click on the backdrop lands on the <dialog> element itself.
      onClick={(event) => event.target === ref.current && onClose()}
      className={cn(
        'fixed inset-y-0 m-0 h-dvh max-h-dvh w-full max-w-md bg-white p-0 text-ink shadow-lift',
        side === 'right'
          ? 'right-0 left-auto open:animate-sheet-right'
          : 'left-0 open:animate-fade-in',
        className,
      )}
    >
      {open && children}
    </dialog>
  );
}
