import type { BbbeeLevel, Supplier } from '../features/suppliers/types';

/**
 * Procurement recognition levels from the Amended B-BBEE Codes of Good Practice.
 * Spend with a supplier is recognised at this percentage on the buyer's scorecard.
 */
export const RECOGNITION_BY_LEVEL: Record<BbbeeLevel, number> = {
  1: 1.35,
  2: 1.25,
  3: 1.1,
  4: 1.0,
  5: 0.8,
  6: 0.6,
  7: 0.5,
  8: 0.1,
};

export function recognitionFor(level: BbbeeLevel): number {
  return RECOGNITION_BY_LEVEL[level];
}

/** Spend that counts towards the buyer's preferential procurement score. */
export function recognisedSpend(spend: number, level: BbbeeLevel): number {
  if (!Number.isFinite(spend) || spend <= 0) return 0;
  return spend * recognitionFor(level);
}

export type CertificateStatus = 'valid' | 'expiring' | 'expired';

/** A certificate is "expiring" within 60 days of its expiry date. */
export function certificateStatus(expiry: string, today: Date = new Date()): CertificateStatus {
  const expiryDate = new Date(`${expiry}T23:59:59`);
  const days = (expiryDate.getTime() - today.getTime()) / 86_400_000;
  if (days < 0) return 'expired';
  if (days <= 60) return 'expiring';
  return 'valid';
}

/** Majority (51%+) black-owned, as defined by the codes. */
export function isBlackOwned(supplier: Pick<Supplier, 'blackOwnership'>): boolean {
  return supplier.blackOwnership >= 51;
}

/** 30%+ black women-owned. */
export function isBlackWomenOwned(supplier: Pick<Supplier, 'blackWomenOwnership'>): boolean {
  return supplier.blackWomenOwnership >= 30;
}
