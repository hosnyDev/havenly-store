import { Link } from 'react-router';
import { useCart } from '../../state/cartContext';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';

export function EmptyCart({ onNavigate }: { onNavigate?: () => void }) {
  const { catalog, addStarterKit } = useCart();
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-accent-soft text-accent">
        <Icon name="bag" className="size-8" />
      </span>
      <p className="mt-5 text-lg font-bold text-ink">Your cart is empty</p>
      <p className="mt-1 max-w-xs text-[15px] text-ink-muted">
        Start with our most popular kit, or pick cameras and sensors one by one.
      </p>
      <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
        <button type="button" onClick={addStarterKit} className={buttonClass('primary', 'md')}>
          Add {catalog.starterKit.title}
        </button>
        <Link to="/shop" onClick={onNavigate} className={buttonClass('secondary', 'md')}>
          Browse the shop
        </Link>
      </div>
    </div>
  );
}
