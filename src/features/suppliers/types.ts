export type Province =
  | 'Gauteng'
  | 'Western Cape'
  | 'KwaZulu-Natal'
  | 'Eastern Cape'
  | 'Limpopo'
  | 'Mpumalanga'
  | 'North West'
  | 'Free State'
  | 'Northern Cape';

export type EnterpriseSize = 'EME' | 'QSE' | 'Generic';

export type BbbeeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface Supplier {
  id: string;
  name: string;
  industry: string;
  province: Province;
  city: string;
  enterpriseSize: EnterpriseSize;
  bbbeeLevel: BbbeeLevel;
  /** Percentage of black ownership, 0–100 */
  blackOwnership: number;
  /** Percentage of black women ownership, 0–100 */
  blackWomenOwnership: number;
  youthOwned: boolean;
  /** ISO date (YYYY-MM-DD) */
  certificateExpiry: string;
  yearsTrading: number;
  employees: number;
  rating: number;
  reviews: number;
  contactPerson: string;
  email: string;
  phone: string;
  description: string;
  services: string[];
}

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
