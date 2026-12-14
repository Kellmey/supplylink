import { describe, expect, it } from 'vitest';
import { toCsv } from './format';

describe('toCsv', () => {
  it('returns an empty string for no rows', () => {
    expect(toCsv([])).toBe('');
  });

  it('quotes cells and escapes embedded quotes', () => {
    const csv = toCsv([{ Name: 'Acme "Best" Ltd', Spend: 1000 }]);
    expect(csv).toBe('"Name","Spend"\n"Acme ""Best"" Ltd","1000"');
  });
});
