import { describe, expect, it, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { LoadingProvider } from '@/lib/loading';
import { server } from '@mocks/server';

import { podcastRoutes } from '../../routes';

function renderHome() {
  const router = createMemoryRouter(podcastRoutes, { initialEntries: ['/'] });
  render(
    <LoadingProvider>
      <RouterProvider router={router} />
    </LoadingProvider>,
  );
  return router;
}

const cards = () => screen.getAllByRole('link');
const count = () => screen.getByRole('status', { name: 'Podcasts shown' });

describe('HomeView', () => {
  it('shows the top podcasts with their count', async () => {
    renderHome();

    expect(await screen.findByRole('link', { name: /NPR Music/ })).toBeInTheDocument();
    expect(cards()).toHaveLength(3);
    expect(count()).toHaveTextContent('3');
    expect(screen.getByText('Author: NPR')).toBeInTheDocument();
  });

  it('filters by title or author as the user types', async () => {
    renderHome();
    await screen.findByRole('link', { name: /NPR Music/ });

    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter podcasts' }), 'npr');

    expect(cards()).toHaveLength(1);
    expect(count()).toHaveTextContent('1');
  });

  it('says when no podcast matches', async () => {
    renderHome();
    await screen.findByRole('link', { name: /NPR Music/ });

    await userEvent.type(screen.getByRole('searchbox'), 'zzz');

    expect(screen.getByText('No podcasts found')).toBeInTheDocument();
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });

  it('opens the podcast detail on click', async () => {
    const router = renderHome();

    await userEvent.click(await screen.findByRole('link', { name: /NPR Music/ }));

    await waitFor(() => {
      expect(router.state.location.pathname).toMatch(/^\/podcast\/\d+$/);
    });
  });

  it('logs the error if the podcasts cannot be loaded', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    server.use(http.get(/toppodcasts/, () => HttpResponse.json({})));

    renderHome();

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith(
        'Could not load the top podcasts',
        expect.anything(),
      );
    });
    consoleError.mockRestore();
  });
});
