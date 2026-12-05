import type { RouteObject } from 'react-router';
import { RootLayout } from './app/RootLayout';
import { StoreLayout } from './app/StoreLayout';
import { BuildPage } from './pages/BuildPage';
import { CartPage } from './pages/CartPage';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductPage } from './pages/ProductPage';
import { RouteErrorPage } from './pages/RouteErrorPage';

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
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
