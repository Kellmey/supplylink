import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { LevelBadge } from '../components/LevelBadge/LevelBadge';
import { EmptyState, ErrorState } from '../components/States/States';
import { plannedSpendChanged, shortlistCleared, supplierRemoved } from '../features/shortlist/shortlistSlice';
import { selectShortlistRows, selectShortlistTotals } from '../features/suppliers/selectors';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSuppliers } from '../hooks/useSuppliers';
import { formatPercent, formatRand, toCsv } from '../lib/format';
import styles from './ShortlistPage.module.css';

function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}

export default function ShortlistPage() {
  useDocumentTitle('Shortlist');
  const dispatch = useAppDispatch();
  const { isLoading, error, retry } = useSuppliers();
  const rows = useAppSelector(selectShortlistRows);
  const totals = useAppSelector(selectShortlistTotals);

  const exportCsv = () =>
    downloadCsv(
      'supplylink-shortlist.csv',
      toCsv(
        rows.map((r) => ({
          Supplier: r.supplier.name,
          Industry: r.supplier.industry,
          Province: r.supplier.province,
          'B-BBEE level': r.supplier.bbbeeLevel,
          'Black ownership %': r.supplier.blackOwnership,
          'Planned spend (ZAR)': r.plannedSpend,
          'Recognition %': Math.round(r.recognitionLevel * 100),
          'Recognised spend (ZAR)': Math.round(r.recognisedSpend),
          Contact: r.supplier.contactPerson,
          Email: r.supplier.email,
        })),
      ),
    );

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Your shortlist</h1>
          <p className={styles.subtitle}>
            Enter your planned annual spend to see how much counts towards your preferential procurement score.
          </p>
        </div>
        {rows.length > 0 && (
          <div className={styles.actions}>
            <button type="button" className="btn btn-secondary" onClick={exportCsv}>
              Export CSV
            </button>
            <button type="button" className="btn btn-danger" onClick={() => dispatch(shortlistCleared())}>
              Clear shortlist
            </button>
          </div>
        )}
      </header>

      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : isLoading ? (
        <p aria-busy="true">Loading…</p>
      ) : rows.length === 0 ? (
        <EmptyState title="Your shortlist is empty">
          <p>
            Browse the <Link to="/">marketplace</Link> and add suppliers you'd like to compare. Your shortlist is saved
            in this browser.
          </p>
        </EmptyState>
      ) : (
        <>
          <section className={styles.stats} aria-label="Shortlist summary">
            <div className={`card ${styles.stat}`}>
              <span className={styles.statLabel}>Planned spend</span>
              <span className={styles.statValue}>{formatRand(totals.spend)}</span>
            </div>
            <div className={`card ${styles.stat} ${styles.statHighlight}`}>
              <span className={styles.statLabel}>Recognised B-BBEE spend</span>
              <span className={styles.statValue}>{formatRand(totals.recognised)}</span>
            </div>
            <div className={`card ${styles.stat}`}>
              <span className={styles.statLabel}>Effective recognition</span>
              <span className={styles.statValue}>{formatPercent(totals.effectiveRecognition * 100)}</span>
            </div>
            <div className={`card ${styles.stat}`}>
              <span className={styles.statLabel}>Spend with 51%+ black-owned</span>
              <span className={styles.statValue}>{formatPercent(totals.blackOwnedShare * 100)}</span>
            </div>
          </section>

          <div className={`card ${styles.tableWrap}`}>
            <table className={styles.table}>
              <caption className="visually-hidden">Shortlisted suppliers and recognised spend</caption>
              <thead>
                <tr>
                  <th scope="col">Supplier</th>
                  <th scope="col">Level</th>
                  <th scope="col" className={styles.num}>
                    Planned spend (R)
                  </th>
                  <th scope="col" className={styles.num}>
                    Recognition
                  </th>
                  <th scope="col" className={styles.num}>
                    Recognised spend
                  </th>
                  <th scope="col">
                    <span className="visually-hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.supplierId}>
                    <td>
                      <Link to={`/suppliers/${row.supplierId}`} className={styles.supplierLink}>
                        {row.supplier.name}
                      </Link>
                      <span className={styles.supplierMeta}>
                        {row.supplier.industry} · {row.supplier.province}
                      </span>
                    </td>
                    <td>
                      <LevelBadge level={row.supplier.bbbeeLevel} />
                    </td>
                    <td className={styles.num}>
                      <label className="visually-hidden" htmlFor={`spend-${row.supplierId}`}>
                        Planned spend for {row.supplier.name}
                      </label>
                      <input
                        id={`spend-${row.supplierId}`}
                        className={styles.spendInput}
                        type="number"
                        min={0}
                        step={10000}
                        inputMode="numeric"
                        value={row.plannedSpend || ''}
                        placeholder="0"
                        onChange={(e) =>
                          dispatch(
                            plannedSpendChanged({ supplierId: row.supplierId, plannedSpend: e.target.valueAsNumber }),
                          )
                        }
                      />
                    </td>
                    <td className={styles.num}>{Math.round(row.recognitionLevel * 100)}%</td>
                    <td className={`${styles.num} ${styles.strong}`}>{formatRand(row.recognisedSpend)}</td>
                    <td className={styles.num}>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => dispatch(supplierRemoved(row.supplierId))}
                        aria-label={`Remove ${row.supplier.name}`}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={styles.footnote}>
            Recognition levels follow the Amended B-BBEE Codes of Good Practice (Level 1 = 135% down to Level 8 = 10%).
            This is a planning aid, not a verified scorecard.
          </p>
        </>
      )}
    </div>
  );
}
