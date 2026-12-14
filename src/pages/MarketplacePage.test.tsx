import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../lib/api';
import { suppliers } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

vi.mock('../lib/api', () => ({ fetchSuppliers: vi.fn() }));
const fetchSuppliers = vi.mocked(api.fetchSuppliers);

const cardNames = () =>
  screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent);

describe('Marketplace page', () => {
  beforeEach(() => {
    fetchSuppliers.mockReset();
  });

  it('loads suppliers and shows the result count', async () => {
    fetchSuppliers.mockResolvedValue(suppliers);
    renderRoute('/');

    expect(screen.getByLabelText('Loading suppliers')).toBeInTheDocument();
    expect(await screen.findByText('3 suppliers found')).toBeInTheDocument();
    expect(cardNames()).toEqual(suppliers.map((s) => s.name));
  });

  it('filters by search after the user stops typing', async () => {
    fetchSuppliers.mockResolvedValue(suppliers);
    const { user } = renderRoute('/');
    await screen.findByText('3 suppliers found');

    await user.type(screen.getByRole('searchbox', { name: /search suppliers/i }), 'cape town');

    expect(await screen.findByText('1 supplier found')).toBeInTheDocument();
    expect(cardNames()).toEqual(['Lesedi Solar (Pty) Ltd']);
  });

  it('filters by B-BBEE level and can clear filters from the empty state', async () => {
    fetchSuppliers.mockResolvedValue(suppliers);
    const { user } = renderRoute('/');
    await screen.findByText('3 suppliers found');

    const levelGroup = screen.getByRole('group', { name: /b-bbee level/i });
    await user.click(within(levelGroup).getByRole('button', { name: '5' }));
    expect(screen.getByText('1 supplier found')).toBeInTheDocument();

    await user.click(screen.getByLabelText('51%+ black-owned'));
    expect(screen.getByText('No suppliers match those filters')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(screen.getByText('3 suppliers found')).toBeInTheDocument();
  });

  it('shows an error with a working retry', async () => {
    fetchSuppliers.mockRejectedValueOnce(new Error('Network Error')).mockResolvedValueOnce(suppliers);
    const { user } = renderRoute('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('Network Error');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.getByText('3 suppliers found')).toBeInTheDocument());
    expect(fetchSuppliers).toHaveBeenCalledTimes(2);
  });

  it('updates the shortlist count in the header', async () => {
    fetchSuppliers.mockResolvedValue(suppliers);
    const { user } = renderRoute('/');
    await screen.findByText('3 suppliers found');

    await user.click(screen.getAllByRole('button', { name: /add .* to shortlist/i })[0]!);
    expect(screen.getByLabelText('1 suppliers')).toBeInTheDocument();
  });
});
