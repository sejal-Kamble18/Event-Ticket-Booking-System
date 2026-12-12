import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { App } from './App';

describe('App', () => {
  it('presents the M1 platform foundation', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /great events deserve a graceful beginning/i })).toBeVisible();
    expect(screen.getByText(/foundation milestone/i)).toBeVisible();
  });
});
