import { Outlet } from 'react-router';
import { CartDrawer } from '../components/cart/CartDrawer';
import { Footer } from '../components/layout/Footer';
import { AnnouncementBar, Header } from '../components/layout/Header';
import { RouteFocus } from '../components/layout/RouteFocus';
import { SkipLink } from '../components/layout/SkipLink';

export function StoreLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <AnnouncementBar />
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <RouteFocus />
    </div>
  );
}
