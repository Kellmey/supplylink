import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary/ErrorBoundary';
import { Layout } from '../components/Layout/Layout';
import MarketplacePage from '../pages/MarketplacePage';

// Secondary pages are code-split so the marketplace loads fast.
const SupplierPage = lazy(() => import('../pages/SupplierPage'));
const ShortlistPage = lazy(() => import('../pages/ShortlistPage'));
const InsightsPage = lazy(() => import('../pages/InsightsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<div className="container" style={{ paddingTop: 'var(--space-6)' }}>Loading…</div>}>
    {element}
  </Suspense>
);

export const routes: RouteObject[] = [
  {
    path: '/',
    element: (
      <ErrorBoundary>
        <Layout />
      </ErrorBoundary>
    ),
    children: [
      { index: true, element: <MarketplacePage /> },
      { path: 'suppliers/:supplierId', element: withSuspense(<SupplierPage />) },
      { path: 'shortlist', element: withSuspense(<ShortlistPage />) },
      { path: 'insights', element: withSuspense(<InsightsPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
];

