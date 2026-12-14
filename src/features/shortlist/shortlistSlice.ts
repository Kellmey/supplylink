import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ShortlistEntry {
  supplierId: string;
  /** Planned annual spend with this supplier, in rand */
  plannedSpend: number;
  addedAt: string;
}

export interface ShortlistState {
  entries: Record<string, ShortlistEntry>;
}

export const SHORTLIST_STORAGE_KEY = 'supplylink.shortlist.v1';

export const initialShortlistState: ShortlistState = { entries: {} };

const shortlistSlice = createSlice({
  name: 'shortlist',
  initialState: initialShortlistState,
  reducers: {
    supplierShortlisted: {
      reducer(state, action: PayloadAction<ShortlistEntry>) {
        state.entries[action.payload.supplierId] ??= action.payload;
      },
      prepare(supplierId: string) {
        return { payload: { supplierId, plannedSpend: 0, addedAt: new Date().toISOString() } };
      },
    },
    supplierRemoved(state, action: PayloadAction<string>) {
      delete state.entries[action.payload];
    },
    plannedSpendChanged(state, action: PayloadAction<{ supplierId: string; plannedSpend: number }>) {
      const entry = state.entries[action.payload.supplierId];
      if (entry) entry.plannedSpend = Math.max(0, action.payload.plannedSpend || 0);
    },
    shortlistCleared() {
      return initialShortlistState;
    },
  },
});

export const { supplierShortlisted, supplierRemoved, plannedSpendChanged, shortlistCleared } =
  shortlistSlice.actions;

export default shortlistSlice.reducer;

/** Reads the saved shortlist, falling back to empty if storage is unavailable or corrupt. */
export function loadShortlist(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): ShortlistState {
  try {
    const raw = storage?.getItem(SHORTLIST_STORAGE_KEY);
    if (!raw) return initialShortlistState;
    const parsed = JSON.parse(raw) as ShortlistState;
    return parsed && typeof parsed.entries === 'object' ? parsed : initialShortlistState;
  } catch {
    return initialShortlistState;
  }
}
