import { useId, type ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  filtersReset,
  flagToggled,
  industryToggled,
  levelToggled,
  provinceToggled,
} from '../../features/filters/filtersSlice';
import { selectActiveFilterCount, selectIndustries } from '../../features/suppliers/selectors';
import type { BbbeeLevel, Province } from '../../features/suppliers/types';
import styles from './FilterPanel.module.css';

const PROVINCES: Province[] = [
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Free State',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
];
const LEVELS: BbbeeLevel[] = [1, 2, 3, 4, 5, 6, 7, 8];

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{title}</legend>
      {children}
    </fieldset>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  const id = useId();
  return (
    <div className={styles.option}>
      <input id={id} type="checkbox" checked={checked} onChange={onChange} />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

export function FilterPanel({ id, open = true }: { id?: string; open?: boolean }) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.filters);
  const industries = useAppSelector(selectIndustries);
  const activeCount = useAppSelector(selectActiveFilterCount);

  return (
    <aside id={id} className={`${styles.panel} ${open ? '' : styles.collapsed}`} aria-label="Filters">
      <div className={styles.heading}>
        <h2 className={styles.title}>Filters</h2>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => dispatch(filtersReset())}
          disabled={activeCount === 0}
        >
          Clear all{activeCount > 0 && ` (${activeCount})`}
        </button>
      </div>

      <FilterGroup title="B-BBEE level">
        <div className={styles.levels}>
          {LEVELS.map((level) => {
            const active = filters.levels.includes(level);
            return (
              <button
                key={level}
                type="button"
                className={`${styles.levelChip} ${active ? styles.levelActive : ''}`}
                aria-pressed={active}
                onClick={() => dispatch(levelToggled(level))}
              >
                {level}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Ownership & compliance">
        <Checkbox
          label="51%+ black-owned"
          checked={filters.blackOwnedOnly}
          onChange={() => dispatch(flagToggled('blackOwnedOnly'))}
        />
        <Checkbox
          label="30%+ black women-owned"
          checked={filters.womenOwnedOnly}
          onChange={() => dispatch(flagToggled('womenOwnedOnly'))}
        />
        <Checkbox
          label="Youth-owned"
          checked={filters.youthOwnedOnly}
          onChange={() => dispatch(flagToggled('youthOwnedOnly'))}
        />
        <Checkbox
          label="Hide expired certificates"
          checked={filters.validCertificateOnly}
          onChange={() => dispatch(flagToggled('validCertificateOnly'))}
        />
      </FilterGroup>

      <FilterGroup title="Province">
        {PROVINCES.map((province) => (
          <Checkbox
            key={province}
            label={province}
            checked={filters.provinces.includes(province)}
            onChange={() => dispatch(provinceToggled(province))}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Industry">
        {industries.map((industry) => (
          <Checkbox
            key={industry}
            label={industry}
            checked={filters.industries.includes(industry)}
            onChange={() => dispatch(industryToggled(industry))}
          />
        ))}
      </FilterGroup>
    </aside>
  );
}
