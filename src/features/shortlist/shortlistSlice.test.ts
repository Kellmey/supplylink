import { describe, expect, it } from 'vitest';
import reducer, {
  initialShortlistState,
  loadShortlist,
  plannedSpendChanged,
  supplierRemoved,
  supplierShortlisted,
} from './shortlistSlice';

describe('shortlistSlice', () => {
  it('adds a supplier once and keeps the original entry', () => {
    let state = reducer(initialShortlistState, supplierShortlisted('sup-001'));
    state = reducer(state, plannedSpendChanged({ supplierId: 'sup-001', plannedSpend: 5000 }));
    state = reducer(state, supplierShortlisted('sup-001'));
    expect(Object.keys(state.entries)).toEqual(['sup-001']);
    expect(state.entries['sup-001']?.plannedSpend).toBe(5000);
  });

  it('clamps negative or empty spend to zero', () => {
    let state = reducer(initialShortlistState, supplierShortlisted('sup-001'));
    state = reducer(state, plannedSpendChanged({ supplierId: 'sup-001', plannedSpend: -10 }));
    expect(state.entries['sup-001']?.plannedSpend).toBe(0);
    state = reducer(state, plannedSpendChanged({ supplierId: 'sup-001', plannedSpend: Number.NaN }));
    expect(state.entries['sup-001']?.plannedSpend).toBe(0);
  });

  it('removes a supplier', () => {
    const state = reducer(reducer(initialShortlistState, supplierShortlisted('sup-001')), supplierRemoved('sup-001'));
    expect(state.entries).toEqual({});
  });
});

describe('loadShortlist', () => {
  it('returns an empty shortlist for missing or corrupt data', () => {
    expect(loadShortlist({ getItem: () => null })).toEqual(initialShortlistState);
    expect(loadShortlist({ getItem: () => '{not json' })).toEqual(initialShortlistState);
  });

  it('restores a saved shortlist', () => {
    const saved = { entries: { 'sup-001': { supplierId: 'sup-001', plannedSpend: 10, addedAt: 'x' } } };
    expect(loadShortlist({ getItem: () => JSON.stringify(saved) })).toEqual(saved);
  });
});
