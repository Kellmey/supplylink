import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { searchChanged } from '../../features/filters/filtersSlice';
import { useDebouncedCallback } from '../../hooks/useDebouncedCallback';
import styles from './SearchBar.module.css';

/**
 * Local input state keeps typing instant; the store is only updated once the user
 * pauses, so filtering doesn't re-run on every keystroke.
 */
export function SearchBar() {
  const dispatch = useAppDispatch();
  const storeValue = useAppSelector((state) => state.filters.search);
  const [value, setValue] = useState(storeValue);
  const [syncedStoreValue, setSyncedStoreValue] = useState(storeValue);
  const commitSearch = useDebouncedCallback((term: string) => dispatch(searchChanged(term)), 250);

  // If the search is changed elsewhere (e.g. "Clear all"), mirror it in the input.
  if (storeValue !== syncedStoreValue) {
    setSyncedStoreValue(storeValue);
    if (storeValue === '') setValue('');
  }

  return (
    <div className={styles.wrapper}>
      <label htmlFor="supplier-search" className="visually-hidden">
        Search suppliers
      </label>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        id="supplier-search"
        type="search"
        className={styles.input}
        placeholder="Search by name, service, industry or city"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          commitSearch(e.target.value);
        }}
        autoComplete="off"
      />
    </div>
  );
}
