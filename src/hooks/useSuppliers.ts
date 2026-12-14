import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  fetchSuppliers,
  selectSuppliersError,
  selectSuppliersStatus,
} from '../features/suppliers/suppliersSlice';

/** Loads suppliers once and exposes the request state plus a retry function. */
export function useSuppliers() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectSuppliersStatus);
  const error = useAppSelector(selectSuppliersError);

  useEffect(() => {
    // The thunk's `condition` skips the request when data is already loaded,
    // so every page can call this hook without duplicate fetches.
    dispatch(fetchSuppliers());
  }, [dispatch]);

  return {
    status,
    error,
    isLoading: status === 'idle' || status === 'loading',
    retry: () => dispatch(fetchSuppliers()),
  };
}
