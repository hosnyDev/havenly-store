import { Link, isRouteErrorResponse, useRouteError } from 'react-router';
import { LogoMark } from '../components/layout/Logo';
import { buttonClass } from '../components/ui/Button';

/** Last-resort screen for errors thrown while rendering a route. */
export function RouteErrorPage() {
  const error = useRouteError();
  const detail = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : null;
  return (
    <div className="grid min-h-dvh place-items-center bg-night-900 px-6">
      <div role="alert" className="flex max-w-md flex-col items-center gap-4 text-center">
        <LogoMark className="size-12" />
        <h1 className="text-2xl font-bold text-white">Something went wrong.</h1>
        <p className="text-night-muted">
          Sorry about that. Reload the page, or head back home. {detail}
        </p>
        <Link to="/" reloadDocument className={buttonClass('primary', 'md')}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
