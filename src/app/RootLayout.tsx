import { Outlet, ScrollRestoration } from 'react-router';
import { LogoMark } from '../components/layout/Logo';
import { buttonClass } from '../components/ui/Button';
import { useCatalog } from '../hooks/useCatalog';
import { CartDrawerProvider } from '../state/CartDrawerProvider';
import { CartProvider } from '../state/CartProvider';

function FullPageLoader() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center bg-night-900">
      <LogoMark className="size-12 animate-pulse" />
      <span className="sr-only">Loading Havenly…</span>
    </div>
  );
}

function FullPageError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-night-900 px-6">
      <div role="alert" className="flex max-w-md flex-col items-center gap-4 text-center">
        <LogoMark className="size-12" />
        <p className="text-xl font-bold text-white">We couldn’t load the store.</p>
        <p className="text-night-muted">Check that the API is running, then try again.</p>
        <button type="button" onClick={onRetry} className={buttonClass('primary', 'md')}>
          Try again
        </button>
      </div>
    </div>
  );
}

/** Loads the catalog once, then provides the cart to every page. */
export function RootLayout() {
  const catalogState = useCatalog();

  return (
    <>
      <ScrollRestoration />
      {catalogState.status === 'loading' && <FullPageLoader />}
      {catalogState.status === 'error' && <FullPageError onRetry={catalogState.retry} />}
      {catalogState.status === 'ready' && (
        <CartProvider catalog={catalogState.catalog}>
          <CartDrawerProvider>
            <Outlet />
          </CartDrawerProvider>
        </CartProvider>
      )}
    </>
  );
}
