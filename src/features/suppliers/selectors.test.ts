import { describe, expect, it } from 'vitest';
import { makeStore } from '../../app/store';
import { suppliers } from '../../test/fixtures';
import { initialFiltersState, type FiltersState } from '../filters/filtersSlice';
import { plannedSpendChanged, supplierShortlisted } from '../shortlist/shortlistSlice';
import { filterSuppliers, selectShortlistTotals } from './selectors';
import { fetchSuppliers } from './suppliersSlice';

const filters = (overrides: Partial<FiltersState>): FiltersState => ({ ...initialFiltersState, ...overrides });
const names = (list: typeof suppliers) => list.map((s) => s.id);
const today = new Date('2026-12-14');

describe('filterSuppliers', () => {
  it('searches across name, industry, city and services', () => {
    expect(names(filterSuppliers(suppliers, filters({ search: 'durban' }), today))).toEqual(['sup-003']);
    expect(names(filterSuppliers(suppliers, filters({ search: 'SOLAR' }), today))).toEqual(['sup-002']);
  });

  it('combines filters with AND logic', () => {
    const result = filterSuppliers(suppliers, filters({ levels: [1, 2], youthOwnedOnly: true }), today);
    expect(names(result)).toEqual(['sup-002']);
  });

  it('applies ownership thresholds and hides expired certificates', () => {
    expect(names(filterSuppliers(suppliers, filters({ blackOwnedOnly: true }), today))).toEqual(['sup-001', 'sup-002']);
    expect(names(filterSuppliers(suppliers, filters({ validCertificateOnly: true }), today))).not.toContain('sup-003');
  });

  it('sorts by level by default and by rating on request', () => {
    expect(names(filterSuppliers(suppliers, filters({}), today))).toEqual(['sup-001', 'sup-002', 'sup-003']);
    expect(names(filterSuppliers(suppliers, filters({ sort: 'rating' }), today))).toEqual([
      'sup-002',
      'sup-001',
      'sup-003',
    ]);
  });

  it('does not mutate the input array', () => {
    const copy = [...suppliers];
    filterSuppliers(suppliers, filters({ sort: 'name' }), today);
    expect(suppliers).toEqual(copy);
  });
});

describe('selectShortlistTotals', () => {
  it('sums planned and recognised spend', () => {
    const store = makeStore();
    store.dispatch(fetchSuppliers.fulfilled(suppliers, 'req'));
    store.dispatch(supplierShortlisted('sup-001')); // Level 1, 135%
    store.dispatch(supplierShortlisted('sup-003')); // Level 5, 80%, not black-owned
    store.dispatch(plannedSpendChanged({ supplierId: 'sup-001', plannedSpend: 100_000 }));
    store.dispatch(plannedSpendChanged({ supplierId: 'sup-003', plannedSpend: 100_000 }));

    const totals = selectShortlistTotals(store.getState());
    expect(totals.spend).toBe(200_000);
    expect(totals.recognised).toBeCloseTo(215_000);
    expect(totals.blackOwnedShare).toBe(0.5);
    expect(totals.effectiveRecognition).toBeCloseTo(1.075);
  });
});
