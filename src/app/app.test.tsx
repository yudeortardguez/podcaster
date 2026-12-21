import { describe, expect, it, jest } from '@jest/globals';
import { render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';

import { createAppRoutes } from './app-router';
import { AppShell } from './app-shell';

function renderApp(path: string, routes = createAppRoutes()) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<AppShell router={router} />);
  return router;
}

const indicator = () => screen.getByRole('status');

describe('App shell', () => {
  it.each([
    ['/', 'region', 'Podcasts'],
    ['/podcast/42', 'heading', 'Episodes: 510'],
    ['/podcast/42/episode/1000807749138', 'heading', "Unpacking NPR Music's song of the year"],
  ] as const)('renders the view for %s', async (path, role, name) => {
    renderApp(path);

    expect(await screen.findByRole(role, { name })).toBeInTheDocument();
  });

  it('shows the indicator while the view is loading and hides it afterwards', async () => {
    renderApp('/podcast/42');

    expect(within(indicator()).getByText('Loading')).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Episodes: 510' });
    await waitFor(() => {
      expect(indicator()).toBeEmptyDOMElement();
    });
  });

  it('goes back to the main view from the header title without reloading', async () => {
    const router = renderApp('/podcast/42');
    await screen.findByRole('heading', { name: 'Episodes: 510' });

    await userEvent.click(screen.getByRole('link', { name: 'Podcaster' }));

    expect(await screen.findByRole('region', { name: 'Podcasts' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('shows a not found page with a way back for unknown URLs', async () => {
    renderApp('/does/not/exist');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the podcast list' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('logs view errors and keeps the header visible', async () => {
    const error = new Error('broken view');
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const Broken = () => {
      throw error;
    };
    const routes = createAppRoutes([{ path: '/', Component: Broken }]);

    renderApp('/', routes);

    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Podcaster' })).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith('Unexpected error while showing the page', error);
  });

  it('shows the error screen for an episode that is not in the podcast', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    renderApp('/podcast/42/episode/0');

    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(
      'Unexpected error while showing the page',
      expect.objectContaining({ message: 'Episode 0 not found in podcast 42' }),
    );
    consoleError.mockRestore();
  });
});
