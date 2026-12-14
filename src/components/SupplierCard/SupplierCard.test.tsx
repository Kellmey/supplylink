import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SHORTLIST_STORAGE_KEY } from '../../features/shortlist/shortlistSlice';
import { suppliers } from '../../test/fixtures';
import { renderWithStore } from '../../test/renderWithProviders';
import { SupplierCard } from './SupplierCard';

const supplier = suppliers[1]!;

describe('SupplierCard', () => {
  it('shows the key supplier details', () => {
    renderWithStore(
      <MemoryRouter>
        <SupplierCard supplier={supplier} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: supplier.name })).toHaveAttribute('href', `/suppliers/${supplier.id}`);
    expect(screen.getByText('75% black-owned')).toBeInTheDocument();
    expect(screen.getByText('Youth-owned')).toBeInTheDocument();
    expect(screen.queryByText('Women-owned')).not.toBeInTheDocument();
  });

  it('toggles the shortlist and persists it', async () => {
    const { user, store } = renderWithStore(
      <MemoryRouter>
        <SupplierCard supplier={supplier} />
      </MemoryRouter>,
    );

    const button = screen.getByRole('button', { name: /add .* to shortlist/i });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    await user.click(button);
    expect(store.getState().shortlist.entries[supplier.id]).toBeDefined();
    expect(JSON.parse(localStorage.getItem(SHORTLIST_STORAGE_KEY)!).entries).toHaveProperty(supplier.id);
    expect(screen.getByRole('button', { name: /remove .* from shortlist/i })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: /remove .* from shortlist/i }));
    expect(store.getState().shortlist.entries).toEqual({});
  });
});
