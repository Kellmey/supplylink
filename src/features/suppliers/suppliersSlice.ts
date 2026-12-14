import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import { fetchSuppliers as fetchSuppliersApi } from '../../lib/api';
import type { RootState } from '../../app/store';
import type { RequestStatus, Supplier } from './types';

const suppliersAdapter = createEntityAdapter<Supplier>({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

interface SuppliersExtraState {
  status: RequestStatus;
  error: string | null;
}

const initialState = suppliersAdapter.getInitialState<SuppliersExtraState>({
  status: 'idle',
  error: null,
});

export const fetchSuppliers = createAsyncThunk<Supplier[], void, { state: RootState }>(
  'suppliers/fetchAll',
  (_, { signal }) => fetchSuppliersApi(signal),
  {
    // Skip the request if data is already loaded or on its way.
    condition: (_, { getState }) => {
      const { status } = getState().suppliers;
      return status === 'idle' || status === 'failed';
    },
  },
);

const suppliersSlice = createSlice({
  name: 'suppliers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSuppliers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        suppliersAdapter.setAll(state, action.payload);
      })
      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load suppliers';
      });
  },
});

export default suppliersSlice.reducer;

export const {
  selectAll: selectAllSuppliers,
  selectById: selectSupplierById,
  selectTotal: selectSupplierTotal,
} = suppliersAdapter.getSelectors<RootState>((state) => state.suppliers);

export const selectSuppliersStatus = (state: RootState) => state.suppliers.status;
export const selectSuppliersError = (state: RootState) => state.suppliers.error;
