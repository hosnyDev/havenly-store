import type { RouteObject } from 'react-router';
import { RootLayout } from './app/RootLayout';
import { StoreLayout } from './app/StoreLayout';
import { BuildPage } from './pages/BuildPage';
import { CartPage } from './pages/CartPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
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
          { path: 'build', element: <BuildPage /> },
          { path: 'cart', element: <CartPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
