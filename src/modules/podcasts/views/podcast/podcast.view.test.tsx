import { describe, expect, it, jest } from '@jest/globals';
import { render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { LoadingProvider } from '@/lib/loading';
import { server } from '@mocks/server';

import { podcastRoutes } from '../../routes';

const NPR_MUSIC = '79687345';

function renderPodcast() {
  const router = createMemoryRouter(podcastRoutes, { initialEntries: [`/podcast/${NPR_MUSIC}`] });
  render(
    <LoadingProvider>
      <RouterProvider router={router} />
    </LoadingProvider>,
  );
  return router;
}

const episodeRows = () =>
  within(screen.getByRole('table', { name: 'Episodes' }))
    .getAllByRole('row')
    .slice(1);

describe('PodcastView', () => {
  it('shows the podcast in the sidebar', async () => {
    renderPodcast();

    const sidebar = await screen.findByRole('complementary', { name: 'Podcast' });
    expect(within(sidebar).getByRole('link', { name: 'NPR Music' })).toHaveAttribute(
      'href',
      `/podcast/${NPR_MUSIC}`,
    );
    expect(within(sidebar).getByText('by NPR')).toBeInTheDocument();
    expect(within(sidebar).getByText('Description:')).toBeInTheDocument();
  });

  it('shows the episode count and a row per episode', async () => {
    renderPodcast();

    expect(await screen.findByRole('heading', { name: 'Episodes: 510' })).toBeInTheDocument();
    expect(episodeRows()).toHaveLength(3);

    const [first, , last] = episodeRows();
    expect(first).toHaveTextContent("Unpacking NPR Music's song of the year16/12/202630:30");
    expect(last).toHaveTextContent(/-$/);
  });

  it('opens the episode on click', async () => {
    const router = renderPodcast();

    await userEvent.click(
      await screen.findByRole('link', { name: "Unpacking NPR Music's song of the year" }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(`/podcast/${NPR_MUSIC}/episode/1000807749138`);
    });
  });

  it('logs the error if the podcast cannot be loaded', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    server.use(http.get(/lookup/, () => HttpResponse.json({ results: [] })));

    renderPodcast();

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith(
        `Could not load the podcast ${NPR_MUSIC}`,
        expect.any(Error),
      );
    });
    consoleError.mockRestore();
  });
});
