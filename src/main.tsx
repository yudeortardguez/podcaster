import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@/styles/index.css';

import { createAppRouter } from '@/app/app-router';
import { AppShell } from '@/app/app-shell';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element "#root" was not found in index.html');
}

const router = createAppRouter();

createRoot(container).render(
  <StrictMode>
    <AppShell router={router} />
  </StrictMode>,
);
