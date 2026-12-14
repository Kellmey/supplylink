import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { certificateStatus, isBlackOwned, isBlackWomenOwned, recognisedSpend, recognitionFor } from '../../lib/bbbee';
import { PAGE_SIZE, type FiltersState } from '../filters/filtersSlice';
import { selectAllSuppliers } from './suppliersSlice';
import type { Supplier } from './types';

const selectFilters = (state: RootState) => state.filters;
const selectShortlistEntries = (state: RootState) => state.shortlist.entries;

const sorters: Record<FiltersState['sort'], (a: Supplier, b: Supplier) => number> = {
  level: (a, b) => a.bbbeeLevel - b.bbbeeLevel || b.rating - a.rating,
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  name: (a, b) => a.name.localeCompare(b.name),
  ownership: (a, b) => b.blackOwnership - a.blackOwnership,
};

/** Pure filter so it can be unit tested without a store. */
export function filterSuppliers(suppliers: Supplier[], filters: FiltersState, today = new Date()): Supplier[] {
  const query = filters.search.trim().toLowerCase();

  return suppliers
    .filter((s) => {
      if (query) {
        const haystack = `${s.name} ${s.industry} ${s.city} ${s.services.join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (filters.provinces.length && !filters.provinces.includes(s.province)) return false;
      if (filters.industries.length && !filters.industries.includes(s.industry)) return false;
      if (filters.levels.length && !filters.levels.includes(s.bbbeeLevel)) return false;
      if (filters.blackOwnedOnly && !isBlackOwned(s)) return false;
      if (filters.womenOwnedOnly && !isBlackWomenOwned(s)) return false;
      if (filters.youthOwnedOnly && !s.youthOwned) return false;
      if (filters.validCertificateOnly && certificateStatus(s.certificateExpiry, today) === 'expired') return false;
      return true;
    })
    .sort(sorters[filters.sort]);
}

export const selectFilteredSuppliers = createSelector([selectAllSuppliers, selectFilters], (suppliers, filters) =>
  filterSuppliers(suppliers, filters),
);

export const selectPagination = createSelector(
  [selectFilteredSuppliers, (state: RootState) => state.filters.page],
  (filtered, page) => {
    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const current = Math.min(page, pageCount);
    const start = (current - 1) * PAGE_SIZE;
    return {
      items: filtered.slice(start, start + PAGE_SIZE),
      page: current,
      pageCount,
      total: filtered.length,
    };
  },
);

export const selectIndustries = createSelector([selectAllSuppliers], (suppliers) =>
  Array.from(new Set(suppliers.map((s) => s.industry))).sort(),
);

export const selectActiveFilterCount = createSelector([selectFilters], (f) => {
  const flags = [f.blackOwnedOnly, f.womenOwnedOnly, f.youthOwnedOnly, f.validCertificateOnly].filter(Boolean).length;
  return f.provinces.length + f.industries.length + f.levels.length + flags + (f.search.trim() ? 1 : 0);
});

export const selectIsShortlisted = (state: RootState, supplierId: string) =>
  Boolean(state.shortlist.entries[supplierId]);

export const selectShortlistCount = (state: RootState) => Object.keys(state.shortlist.entries).length;

export const selectShortlistRows = createSelector(
  [selectShortlistEntries, (state: RootState) => state.suppliers.entities],
  (entries, entities) =>
    Object.values(entries)
      .map((entry) => {
        const supplier = entities[entry.supplierId];
        if (!supplier) return null;
        return {
          ...entry,
          supplier,
          recognitionLevel: recognitionFor(supplier.bbbeeLevel),
          recognisedSpend: recognisedSpend(entry.plannedSpend, supplier.bbbeeLevel),
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null)
      .sort((a, b) => a.addedAt.localeCompare(b.addedAt)),
);

export const selectShortlistTotals = createSelector([selectShortlistRows], (rows) => {
  const spend = rows.reduce((sum, r) => sum + r.plannedSpend, 0);
  const recognised = rows.reduce((sum, r) => sum + r.recognisedSpend, 0);
  const blackOwnedSpend = rows.filter((r) => isBlackOwned(r.supplier)).reduce((sum, r) => sum + r.plannedSpend, 0);
  return {
    spend,
    recognised,
    blackOwnedShare: spend > 0 ? blackOwnedSpend / spend : 0,
    effectiveRecognition: spend > 0 ? recognised / spend : 0,
  };
});

export const selectInsights = createSelector([selectAllSuppliers], (suppliers) => {
  const count = <K extends string | number>(key: (s: Supplier) => K) => {
    const map = new Map<K, number>();
    suppliers.forEach((s) => map.set(key(s), (map.get(key(s)) ?? 0) + 1));
    return map;
  };

  const byLevel = count((s) => s.bbbeeLevel);
  const byProvince = count((s) => s.province);
  const byIndustry = count((s) => s.industry);
  const total = suppliers.length || 1;

  return {
    total: suppliers.length,
    levels: ([1, 2, 3, 4, 5, 6, 7, 8] as const).map((level) => ({
      level: `Level ${level}`,
      suppliers: byLevel.get(level) ?? 0,
    })),
    provinces: Array.from(byProvince, ([province, suppliers]) => ({ province, suppliers })).sort(
      (a, b) => b.suppliers - a.suppliers,
    ),
    industries: Array.from(byIndustry, ([industry, suppliers]) => ({ industry, suppliers })).sort(
      (a, b) => b.suppliers - a.suppliers,
    ),
    blackOwnedPct: (suppliers.filter(isBlackOwned).length / total) * 100,
    womenOwnedPct: (suppliers.filter(isBlackWomenOwned).length / total) * 100,
    youthOwnedPct: (suppliers.filter((s) => s.youthOwned).length / total) * 100,
    expiringSoon: suppliers.filter((s) => certificateStatus(s.certificateExpiry) !== 'valid').length,
  };
});
