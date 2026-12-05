import type { RouteObject } from 'react-router';
import { CheckoutLayout } from './app/CheckoutLayout';
import { RootLayout } from './app/RootLayout';
import { StoreLayout } from './app/StoreLayout';
import { AboutPage } from './pages/AboutPage';
import { BuildPage } from './pages/BuildPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { ProductPage } from './pages/ProductPage';
import { RouteErrorPage } from './pages/RouteErrorPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <StoreLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'shop', element: <ShopPage /> },
          { path: 'shop/:categoryId', element: <ShopPage /> },
          { path: 'products/:productId', element: <ProductPage /> },
          { path: 'build', element: <BuildPage /> },
          { path: 'cart', element: <CartPage /> },
          { path: 'about', element: <AboutPage /> },
          { path: 'contact', element: <ContactPage /> },
          { path: 'orders/:orderNumber', element: <OrderConfirmationPage /> },
          { path: 'track', element: <TrackOrderPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        // Checkout drops the store navigation, so there's nothing to wander off into.
        element: <CheckoutLayout />,
        children: [{ path: 'checkout', element: <CheckoutPage /> }],
      },
    ],
  },
];
