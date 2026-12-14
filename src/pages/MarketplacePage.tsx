import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { FilterPanel } from '../components/FilterPanel/FilterPanel';
import { Pagination } from '../components/Pagination/Pagination';
import { SearchBar } from '../components/SearchBar/SearchBar';
import { CardSkeletonGrid, EmptyState, ErrorState } from '../components/States/States';
import { SupplierCard } from '../components/SupplierCard/SupplierCard';
import { filtersReset, pageChanged, sortChanged, type SortKey } from '../features/filters/filtersSlice';
import { selectActiveFilterCount, selectPagination } from '../features/suppliers/selectors';
import { selectSupplierTotal } from '../features/suppliers/suppliersSlice';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSuppliers } from '../hooks/useSuppliers';
import styles from './MarketplacePage.module.css';

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'level', label: 'Best B-BBEE level' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'ownership', label: 'Black ownership' },
  { value: 'name', label: 'Name (A–Z)' },
];

export default function MarketplacePage() {
  useDocumentTitle('');
  const dispatch = useAppDispatch();
  const { isLoading, error, retry } = useSuppliers();
  const { items, page, pageCount, total } = useAppSelector(selectPagination);
  const allCount = useAppSelector(selectSupplierTotal);
  const sort = useAppSelector((state) => state.filters.sort);
  const activeFilters = useAppSelector(selectActiveFilterCount);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const goToPage = (next: number) => {
    dispatch(pageChanged(next));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <p className={styles.eyebrow}>Preferential procurement, simplified</p>
          <h1 className={styles.title}>Find verified, B-BBEE compliant suppliers</h1>
          <p className={styles.lede}>
            Search {allCount || 'our'} black-owned and empowering suppliers across South Africa, shortlist the right
            partners and see how your spend counts towards your scorecard.
          </p>
          <div className={styles.toolbar}>
            <SearchBar />
            <label className={styles.sort}>
              <span className="visually-hidden">Sort by</span>
              <select value={sort} onChange={(e) => dispatch(sortChanged(e.target.value as SortKey))}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    Sort: {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      <div className={`container ${styles.layout}`}>
        <button
          type="button"
          className={`btn btn-secondary ${styles.filtersToggle}`}
          aria-expanded={filtersOpen}
          aria-controls="filter-panel"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          {filtersOpen ? 'Hide filters' : 'Show filters'}
          {activeFilters > 0 && ` (${activeFilters})`}
        </button>
        <FilterPanel id="filter-panel" open={filtersOpen} />

        <section aria-labelledby="results-heading">
          <div className={styles.resultsHeader}>
            <h2 id="results-heading" className={styles.resultsTitle}>
              Suppliers
            </h2>
            <p className={styles.count} aria-live="polite">
              {isLoading ? 'Loading…' : `${total} ${total === 1 ? 'supplier' : 'suppliers'} found`}
            </p>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={retry} />
          ) : isLoading ? (
            <CardSkeletonGrid />
          ) : items.length === 0 ? (
            <EmptyState title="No suppliers match those filters">
              <p>Try removing a filter or searching for a broader term.</p>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ marginTop: 'var(--space-4)' }}
                onClick={() => dispatch(filtersReset())}
              >
                Clear all filters
              </button>
            </EmptyState>
          ) : (
            <>
              <div className={styles.grid}>
                {items.map((supplier) => (
                  <SupplierCard key={supplier.id} supplier={supplier} />
                ))}
              </div>
              <Pagination page={page} pageCount={pageCount} onPageChange={goToPage} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
