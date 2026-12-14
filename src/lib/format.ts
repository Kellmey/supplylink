const currency = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
  maximumFractionDigits: 0,
});

const date = new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatRand = (value: number) => currency.format(value);

export const formatDate = (iso: string) => date.format(new Date(`${iso}T00:00:00`));

export const formatPercent = (value: number) => `${Math.round(value)}%`;

/** Turns rows into a CSV string, quoting every cell. */
export function toCsv(rows: Array<Record<string, string | number | boolean>>): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]!);
  const escape = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
  return [headers.map(escape).join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join(
    '\n',
  );
}
