import { describe, expect, it } from 'vitest';
import { certificateStatus, isBlackOwned, isBlackWomenOwned, recognisedSpend, recognitionFor } from './bbbee';

describe('recognitionFor', () => {
  it.each([
    [1, 1.35],
    [4, 1.0],
    [8, 0.1],
  ] as const)('level %i is recognised at %f', (level, expected) => {
    expect(recognitionFor(level)).toBe(expected);
  });
});

describe('recognisedSpend', () => {
  it('applies the level multiplier', () => {
    expect(recognisedSpend(100_000, 1)).toBe(135_000);
    expect(recognisedSpend(100_000, 6)).toBe(60_000);
  });

  it('treats invalid or negative spend as zero', () => {
    expect(recognisedSpend(-500, 1)).toBe(0);
    expect(recognisedSpend(Number.NaN, 2)).toBe(0);
  });
});

describe('certificateStatus', () => {
  const today = new Date('2026-12-14T12:00:00');

  it('flags expired, expiring and valid certificates', () => {
    expect(certificateStatus('2026-12-01', today)).toBe('expired');
    expect(certificateStatus('2027-01-20', today)).toBe('expiring');
    expect(certificateStatus('2027-06-30', today)).toBe('valid');
  });

  it('counts the expiry date itself as still valid', () => {
    expect(certificateStatus('2026-12-14', today)).toBe('expiring');
  });
});

describe('ownership thresholds', () => {
  it('uses 51% for black-owned and 30% for black women-owned', () => {
    expect(isBlackOwned({ blackOwnership: 51 })).toBe(true);
    expect(isBlackOwned({ blackOwnership: 50 })).toBe(false);
    expect(isBlackWomenOwned({ blackWomenOwnership: 30 })).toBe(true);
    expect(isBlackWomenOwned({ blackWomenOwnership: 29 })).toBe(false);
  });
});
