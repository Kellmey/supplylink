import { describe, expect, it } from 'vitest';
import reducer, {
  filtersReset,
  flagToggled,
  initialFiltersState,
  levelToggled,
  pageChanged,
  provinceToggled,
  searchChanged,
} from './filtersSlice';

describe('filtersSlice', () => {
  it('toggles provinces on and off', () => {
    let state = reducer(initialFiltersState, provinceToggled('Gauteng'));
    expect(state.provinces).toEqual(['Gauteng']);
    state = reducer(state, provinceToggled('Gauteng'));
    expect(state.provinces).toEqual([]);
  });

  it('keeps selected levels sorted', () => {
    let state = reducer(initialFiltersState, levelToggled(4));
    state = reducer(state, levelToggled(1));
    expect(state.levels).toEqual([1, 4]);
  });

  it('resets to page 1 whenever a filter changes', () => {
    const onPage3 = reducer(initialFiltersState, pageChanged(3));
    expect(reducer(onPage3, searchChanged('solar')).page).toBe(1);
    expect(reducer(onPage3, flagToggled('youthOwnedOnly')).page).toBe(1);
  });

  it('never goes below page 1', () => {
    expect(reducer(initialFiltersState, pageChanged(0)).page).toBe(1);
  });

  it('resets everything', () => {
    const dirty = reducer(reducer(initialFiltersState, searchChanged('x')), flagToggled('blackOwnedOnly'));
    expect(reducer(dirty, filtersReset())).toEqual(initialFiltersState);
  });
});
