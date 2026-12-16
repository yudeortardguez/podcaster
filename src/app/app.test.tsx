import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';

import { App } from './app';

describe('App', () => {
  it('renders the application title', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Podcaster' })).toBeInTheDocument();
  });
});
