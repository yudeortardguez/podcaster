import { describe, expect, it } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { LoadingProvider } from '@/lib/loading';
import podcastLookup from '@mocks/fixtures/podcast-lookup.json';
import { server } from '@mocks/server';

import { podcastRoutes } from '../../routes';

const NPR_MUSIC = '79687345';
const EPISODE = '1000807749138';

function renderEpisode() {
  const router = createMemoryRouter(podcastRoutes, {
    initialEntries: [`/podcast/${NPR_MUSIC}/episode/${EPISODE}`],
  });
  render(
    <LoadingProvider>
      <RouterProvider router={router} />
    </LoadingProvider>,
  );
}

describe('EpisodeView', () => {
  it('shows the same sidebar as the podcast, linking to it', async () => {
    renderEpisode();

    const sidebar = await screen.findByRole('complementary', { name: 'Podcast' });
    for (const name of ['NPR Music', 'by NPR']) {
      expect(within(sidebar).getByRole('link', { name })).toHaveAttribute(
        'href',
        `/podcast/${NPR_MUSIC}`,
      );
    }
  });

  it('shows the episode title, description and audio player', async () => {
    renderEpisode();

    const episode = await screen.findByRole('article', {
      name: "Unpacking NPR Music's song of the year",
    });
    expect(episode).toHaveTextContent('No Le Regales Tu Corazón');
    expect(document.querySelector('audio')).toHaveAttribute('src', expect.stringContaining('.mp3'));
  });

  it('renders the HTML of the description, without scripts', async () => {
    const [podcast, ...episodes] = podcastLookup.results;
    const withHtml = {
      ...episodes[0],
      description:
        'Sponsored by <a href="https://example.com">Example</a><script>alert(1)</script>',
    };
    server.use(
      http.get('https://itunes.apple.com/lookup', () =>
        HttpResponse.json({ results: [podcast, withHtml] }),
      ),
    );

    renderEpisode();

    expect(await screen.findByRole('link', { name: 'Example' })).toHaveAttribute(
      'href',
      'https://example.com',
    );
    expect(document.querySelector('article script')).toBeNull();
  });
});
