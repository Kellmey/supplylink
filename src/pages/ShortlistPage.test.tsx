import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { suppliers } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

vi.mock('../lib/api', () => ({ fetchSuppliers: vi.fn(() => Promise.resolve(suppliers)) }));

const shortlistState = {
  shortlist: {
    entries: {
      'sup-001': { supplierId: 'sup-001', plannedSpend: 0, addedAt: '2026-12-01T00:00:00Z' },
    },
  },
};

describe('Shortlist page', () => {
  it('shows an empty state when nothing is shortlisted', async () => {
    renderRoute('/shortlist');
    expect(await screen.findByText('Your shortlist is empty')).toBeInTheDocument();
  });

  it('calculates recognised spend as the user types', async () => {
    const { user } = renderRoute('/shortlist', { preloadedState: shortlistState });

    const input = await screen.findByLabelText(/planned spend for ubuntu digital/i);
    await user.type(input, '100000');

    // Level 1 supplier: R100 000 is recognised as R135 000.
    expect(screen.getAllByText(/135\s000/).length).toBeGreaterThan(0);
    expect(screen.getByText('135%', { selector: 'span' })).toBeInTheDocument();
  });

  it('removes suppliers', async () => {
    const { user } = renderRoute('/shortlist', { preloadedState: shortlistState });
    await user.click(await screen.findByRole('button', { name: /remove ubuntu digital/i }));
    expect(screen.getByText('Your shortlist is empty')).toBeInTheDocument();
  });
});
