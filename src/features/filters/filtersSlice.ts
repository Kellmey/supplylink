import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { BbbeeLevel, Province } from '../suppliers/types';

export type SortKey = 'level' | 'rating' | 'name' | 'ownership';

export interface FiltersState {
  search: string;
  provinces: Province[];
  industries: string[];
  levels: BbbeeLevel[];
  blackOwnedOnly: boolean;
  womenOwnedOnly: boolean;
  youthOwnedOnly: boolean;
  validCertificateOnly: boolean;
  sort: SortKey;
  page: number;
}

export const PAGE_SIZE = 12;

export const initialFiltersState: FiltersState = {
  search: '',
  provinces: [],
  industries: [],
  levels: [],
  blackOwnedOnly: false,
  womenOwnedOnly: false,
  youthOwnedOnly: false,
  validCertificateOnly: false,
  sort: 'level',
  page: 1,
};

type ToggleFlag = 'blackOwnedOnly' | 'womenOwnedOnly' | 'youthOwnedOnly' | 'validCertificateOnly';

const toggleIn = <T,>(list: T[], value: T): T[] =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

const filtersSlice = createSlice({
  name: 'filters',
  initialState: initialFiltersState,
  reducers: {
    searchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
    provinceToggled(state, action: PayloadAction<Province>) {
      state.provinces = toggleIn(state.provinces, action.payload);
      state.page = 1;
    },
    industryToggled(state, action: PayloadAction<string>) {
      state.industries = toggleIn(state.industries, action.payload);
      state.page = 1;
    },
    levelToggled(state, action: PayloadAction<BbbeeLevel>) {
      state.levels = toggleIn(state.levels, action.payload).sort();
      state.page = 1;
    },
    flagToggled(state, action: PayloadAction<ToggleFlag>) {
      state[action.payload] = !state[action.payload];
      state.page = 1;
    },
    sortChanged(state, action: PayloadAction<SortKey>) {
      state.sort = action.payload;
      state.page = 1;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.page = Math.max(1, action.payload);
    },
    filtersReset() {
      return initialFiltersState;
    },
  },
});

export const {
  searchChanged,
  provinceToggled,
  industryToggled,
  levelToggled,
  flagToggled,
  sortChanged,
  pageChanged,
  filtersReset,
} = filtersSlice.actions;

export default filtersSlice.reducer;
