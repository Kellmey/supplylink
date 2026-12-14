import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAppSelector } from '../app/hooks';
import { ErrorState } from '../components/States/States';
import { selectInsights } from '../features/suppliers/selectors';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSuppliers } from '../hooks/useSuppliers';
import { formatPercent } from '../lib/format';
import styles from './InsightsPage.module.css';

const BRAND = '#0f5132';
const ACCENT = '#c98a12';
const axisProps = { tick: { fontSize: 12, fill: '#56635c' }, axisLine: false, tickLine: false } as const;

export default function InsightsPage() {
  useDocumentTitle('Insights');
  const { isLoading, error, retry } = useSuppliers();
  const insights = useAppSelector(selectInsights);

  if (error) return <div className={`container ${styles.page}`}><ErrorState message={error} onRetry={retry} /></div>;

  const stats = [
    { label: 'Verified suppliers', value: String(insights.total) },
    { label: '51%+ black-owned', value: formatPercent(insights.blackOwnedPct) },
    { label: '30%+ black women-owned', value: formatPercent(insights.womenOwnedPct) },
    { label: 'Certificates expiring or expired', value: String(insights.expiringSoon) },
  ];

  return (
    <div className={`container ${styles.page}`}>
      <header>
        <h1 className={styles.title}>Supplier base insights</h1>
        <p className={styles.subtitle}>A live view of the supplier database, computed with memoised Redux selectors.</p>
      </header>

      <section className={styles.stats} aria-label="Key figures">
        {stats.map((s) => (
          <div key={s.label} className={`card ${styles.stat}`}>
            <span className={styles.statValue}>{isLoading ? '–' : s.value}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </section>

      <div className={styles.charts}>
        <section className={`card ${styles.chart}`} aria-labelledby="levels-chart">
          <h2 id="levels-chart" className={styles.chartTitle}>
            Suppliers by B-BBEE level
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={insights.levels} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid vertical={false} stroke="#e3e0d8" />
              <XAxis dataKey="level" {...axisProps} />
              <YAxis allowDecimals={false} {...axisProps} />
              <Tooltip cursor={{ fill: '#eef7f1' }} />
              <Bar dataKey="suppliers" fill={BRAND} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className={`card ${styles.chart}`} aria-labelledby="province-chart">
          <h2 id="province-chart" className={styles.chartTitle}>
            Suppliers by province
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={insights.provinces} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 24 }}>
              <CartesianGrid horizontal={false} stroke="#e3e0d8" />
              <XAxis type="number" allowDecimals={false} {...axisProps} />
              <YAxis type="category" dataKey="province" width={100} {...axisProps} />
              <Tooltip cursor={{ fill: '#fdf1d6' }} />
              <Bar dataKey="suppliers" fill={ACCENT} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className={`card ${styles.chart} ${styles.wide}`} aria-labelledby="industry-chart">
          <h2 id="industry-chart" className={styles.chartTitle}>
            Suppliers by industry
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={insights.industries} margin={{ top: 8, right: 8, bottom: 40, left: -20 }}>
              <CartesianGrid vertical={false} stroke="#e3e0d8" />
              <XAxis dataKey="industry" interval={0} angle={-25} textAnchor="end" {...axisProps} />
              <YAxis allowDecimals={false} {...axisProps} />
              <Tooltip cursor={{ fill: '#eef7f1' }} />
              <Bar dataKey="suppliers" fill={BRAND} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      </div>
    </div>
  );
}
