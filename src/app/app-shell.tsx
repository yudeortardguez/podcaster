import { RouterProvider } from 'react-router/dom';

import { LoadingProvider } from '@/lib/loading';

import type { AppRouter } from './app-router';

export function AppShell({ router }: { readonly router: AppRouter }) {
  return (
    <LoadingProvider>
      <RouterProvider router={router} />
    </LoadingProvider>
  );
}
