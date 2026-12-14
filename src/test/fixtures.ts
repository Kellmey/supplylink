import type { Supplier } from '../features/suppliers/types';

const base: Supplier = {
  id: 'sup-x',
  name: 'Base Supplier (Pty) Ltd',
  industry: 'IT & Software',
  province: 'Gauteng',
  city: 'Johannesburg',
  enterpriseSize: 'EME',
  bbbeeLevel: 1,
  blackOwnership: 100,
  blackWomenOwnership: 60,
  youthOwned: false,
  certificateExpiry: '2099-01-01',
  yearsTrading: 5,
  employees: 10,
  rating: 4.5,
  reviews: 20,
  contactPerson: 'Test Person',
  email: 'info@test.example.com',
  phone: '011 000 0000',
  description: 'A supplier used in tests.',
  services: ['Cloud services'],
};

export const makeSupplier = (overrides: Partial<Supplier>): Supplier => ({ ...base, ...overrides });

export const suppliers: Supplier[] = [
  makeSupplier({ id: 'sup-001', name: 'Ubuntu Digital (Pty) Ltd', bbbeeLevel: 1, rating: 4.1 }),
  makeSupplier({
    id: 'sup-002',
    name: 'Lesedi Solar (Pty) Ltd',
    industry: 'Renewable Energy',
    province: 'Western Cape',
    city: 'Cape Town',
    bbbeeLevel: 2,
    blackOwnership: 75,
    blackWomenOwnership: 10,
    youthOwned: true,
    rating: 4.9,
    services: ['Solar services'],
  }),
  makeSupplier({
    id: 'sup-003',
    name: 'Kopano Logistics (Pty) Ltd',
    industry: 'Logistics & Transport',
    province: 'KwaZulu-Natal',
    city: 'Durban',
    enterpriseSize: 'Generic',
    bbbeeLevel: 5,
    blackOwnership: 30,
    blackWomenOwnership: 5,
    certificateExpiry: '2020-01-01',
    rating: 3.8,
    services: ['Freight services'],
  }),
];
