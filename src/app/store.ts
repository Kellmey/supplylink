import { combineReducers, configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import suppliersReducer from '../features/suppliers/suppliersSlice';
import filtersReducer from '../features/filters/filtersSlice';
import shortlistReducer, {
  SHORTLIST_STORAGE_KEY,
  loadShortlist,
  plannedSpendChanged,
  shortlistCleared,
  supplierRemoved,
  supplierShortlisted,
} from '../features/shortlist/shortlistSlice';

const rootReducer = combineReducers({
  suppliers: suppliersReducer,
  filters: filtersReducer,
  shortlist: shortlistReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/** Saves the shortlist to localStorage whenever it changes. */
const persistence = createListenerMiddleware();
persistence.startListening({
  matcher: isAnyOf(supplierShortlisted, supplierRemoved, plannedSpendChanged, shortlistCleared),
  effect: (_action, api) => {
    try {
      const { shortlist } = api.getState() as RootState;
      localStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(shortlist));
    } catch {
      // Storage can be full or blocked (e.g. private mode); the in-memory state still works.
    }
  },
});

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState: { shortlist: loadShortlist(), ...preloadedState },
    middleware: (getDefault) => getDefault().prepend(persistence.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
