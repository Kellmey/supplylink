// Generates deterministic mock supplier data for the SupplyLink demo.
// All companies, people and contact details are fictional.
// Usage: node scripts/generate-data.mjs
import { writeFileSync } from 'node:fs';

let seed = 20261214;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (min, max) => Math.round(min + rand() * (max - min));

const provinces = [
  'Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Limpopo',
  'Mpumalanga', 'North West', 'Free State', 'Northern Cape',
];
const provinceWeights = [30, 20, 15, 8, 6, 6, 5, 6, 4];
const weightedProvince = () => {
  const total = provinceWeights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < provinces.length; i++) {
    r -= provinceWeights[i];
    if (r <= 0) return provinces[i];
  }
  return provinces[0];
};

const industries = {
  'IT & Software': ['Digital', 'Tech', 'Systems', 'Data', 'Cloud'],
  'Construction': ['Build', 'Civils', 'Projects', 'Structures'],
  'Facilities Management': ['Facilities', 'Services', 'Hygiene', 'Maintenance'],
  'Logistics & Transport': ['Logistics', 'Freight', 'Couriers', 'Transport'],
  'Professional Services': ['Consulting', 'Advisory', 'Partners', 'Group'],
  'Renewable Energy': ['Solar', 'Energy', 'Power', 'Renewables'],
  'Catering & Hospitality': ['Catering', 'Kitchens', 'Foods', 'Events'],
  'Security Services': ['Security', 'Protection', 'Guarding'],
  'Manufacturing': ['Manufacturing', 'Industries', 'Fabrication'],
  'Marketing & Media': ['Media', 'Creative', 'Studio', 'Brands'],
};
const prefixes = [
  'Ubuntu', 'Thuso', 'Masakhe', 'Imvelo', 'Kgotso', 'Lesedi', 'Siyakha', 'Bokamoso',
  'Zizwe', 'Ithemba', 'Nala', 'Khanya', 'Mphatlalatsane', 'Vukani', 'Amandla',
  'Letsatsi', 'Sizwe', 'Naledi', 'Tshepo', 'Mvelo', 'Kopano', 'Sebenza', 'Rethabile',
  'Isibane', 'Mosa', 'Phakama', 'Zola', 'Ntsika', 'Hlanganani', 'Kagiso',
  'Bophelo', 'Sakhile', 'Ayanda', 'Khula', 'Duma', 'Tumelo', 'Lwazi', 'Nkanyezi',
  'Thandeka', 'Ikhwezi', 'Langa', 'Mpilo',
];
const firstNames = ['Thandi', 'Sipho', 'Lerato', 'Bongani', 'Nomsa', 'Kabelo', 'Ayesha', 'Pieter', 'Zanele', 'Tebogo', 'Naledi', 'Mandla', 'Refilwe', 'Yusuf', 'Palesa', 'Lindiwe'];
const lastNames = ['Dlamini', 'Nkosi', 'Mokoena', 'Naidoo', 'Botha', 'Khumalo', 'Mahlangu', 'Petersen', 'Molefe', 'Ndlovu', 'Pillay', 'Mthembu', 'Sithole', 'Adams'];
const cities = {
  Gauteng: ['Johannesburg', 'Pretoria', 'Soweto', 'Midrand', 'Tembisa'],
  'Western Cape': ['Cape Town', 'Bellville', 'Khayelitsha', 'Stellenbosch', 'Paarl'],
  'KwaZulu-Natal': ['Durban', 'Pietermaritzburg', 'Umlazi', 'Richards Bay'],
  'Eastern Cape': ['Gqeberha', 'East London', 'Mthatha'],
  Limpopo: ['Polokwane', 'Thohoyandou', 'Tzaneen'],
  Mpumalanga: ['Mbombela', 'eMalahleni', 'Secunda'],
  'North West': ['Rustenburg', 'Mahikeng', 'Klerksdorp'],
  'Free State': ['Bloemfontein', 'Welkom', 'Bethlehem'],
  'Northern Cape': ['Kimberley', 'Upington'],
};

const today = new Date('2026-12-14');
const used = new Set();
const suppliers = [];

for (let i = 0; i < 48; i++) {
  const industry = pick(Object.keys(industries));
  let name;
  do {
    name = `${pick(prefixes)} ${pick(industries[industry])}`;
  } while (used.has(name));
  used.add(name);

  const province = weightedProvince();
  const turnover = between(1, 100) <= 55 ? 'EME' : between(1, 100) <= 70 ? 'QSE' : 'Generic';
  // EMEs/QSEs that are majority black-owned typically achieve the best levels.
  const blackOwnership = turnover === 'Generic' ? between(26, 100) : between(51, 100);
  const level =
    blackOwnership === 100 ? 1 : blackOwnership >= 51 ? pick([1, 1, 2, 2, 3, 4]) : pick([3, 4, 5, 6, 7, 8]);
  const expiryOffsetDays = between(-60, 365);
  const certificateExpiry = new Date(today.getTime() + expiryOffsetDays * 86400000)
    .toISOString()
    .slice(0, 10);
  const contact = `${pick(firstNames)} ${pick(lastNames)}`;
  const yearsTrading = between(1, 22);
  const slug = name.toLowerCase().replace(/[^a-z]+/g, '');

  suppliers.push({
    id: `sup-${String(i + 1).padStart(3, '0')}`,
    name: `${name} (Pty) Ltd`,
    industry,
    province,
    city: pick(cities[province]),
    enterpriseSize: turnover,
    bbbeeLevel: level,
    blackOwnership,
    blackWomenOwnership: Math.min(blackOwnership, between(0, blackOwnership)),
    youthOwned: rand() > 0.7,
    certificateExpiry,
    yearsTrading,
    employees: turnover === 'EME' ? between(2, 25) : turnover === 'QSE' ? between(20, 120) : between(100, 900),
    rating: Math.round((3.2 + rand() * 1.8) * 10) / 10,
    reviews: between(0, 140),
    contactPerson: contact,
    email: `info@${slug}.example.com`,
    phone: `0${between(10, 87)} ${between(100, 999)} ${between(1000, 9999)}`,
    description: `${name} is a ${province}-based supplier in ${industry} with ${yearsTrading} ${yearsTrading === 1 ? 'year' : 'years'} of delivery experience, serving corporate and public-sector clients.`,
    services: Array.from(new Set([pick(industries[industry]), pick(industries[industry]), industry])).map(
      (s) => (s === industry ? `${industry} solutions` : `${s} services`),
    ),
  });
}

writeFileSync(new URL('../public/data/suppliers.json', import.meta.url), JSON.stringify(suppliers, null, 2));
console.log(`Wrote ${suppliers.length} suppliers`);
