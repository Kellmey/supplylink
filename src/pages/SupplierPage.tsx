import { Link, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CertificateBadge } from '../components/CertificateBadge/CertificateBadge';
import { LevelBadge } from '../components/LevelBadge/LevelBadge';
import { EmptyState, ErrorState } from '../components/States/States';
import { SupplierCard } from '../components/SupplierCard/SupplierCard';
import { supplierRemoved, supplierShortlisted } from '../features/shortlist/shortlistSlice';
import { selectIsShortlisted } from '../features/suppliers/selectors';
import { selectAllSuppliers, selectSupplierById } from '../features/suppliers/suppliersSlice';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSuppliers } from '../hooks/useSuppliers';
import { recognitionFor } from '../lib/bbbee';
import styles from './SupplierPage.module.css';

function OwnershipBar({ label, value }: { label: string; value: number }) {
  return (
    <div className={styles.bar}>
      <div className={styles.barLabel}>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div
        className={styles.barTrack}
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={styles.barFill} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function SupplierPage() {
  const { supplierId = '' } = useParams();
  const dispatch = useAppDispatch();
  const { isLoading, error, retry } = useSuppliers();
  const supplier = useAppSelector((state) => selectSupplierById(state, supplierId));
  const shortlisted = useAppSelector((state) => selectIsShortlisted(state, supplierId));
  const similar = useAppSelector(selectAllSuppliers)
    .filter((s) => supplier && s.id !== supplier.id && s.industry === supplier.industry)
    .slice(0, 3);
  useDocumentTitle(supplier?.name ?? 'Supplier');

  if (error) return <div className={`container ${styles.page}`}><ErrorState message={error} onRetry={retry} /></div>;
  if (isLoading) return <div className={`container ${styles.page}`} aria-busy="true">Loading supplier…</div>;
  if (!supplier) {
    return (
      <div className={`container ${styles.page}`}>
        <EmptyState title="Supplier not found">
          <Link to="/">Back to the marketplace</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link to="/">Marketplace</Link> <span aria-hidden="true">/</span> <span>{supplier.name}</span>
      </nav>

      <div className={styles.layout}>
        <div className={styles.main}>
          <section className={`card ${styles.hero}`}>
            <div className={styles.badges}>
              <LevelBadge level={supplier.bbbeeLevel} size="lg" />
              <CertificateBadge expiry={supplier.certificateExpiry} showDate />
            </div>
            <h1 className={styles.name}>{supplier.name}</h1>
            <p className={styles.meta}>
              {supplier.industry} · {supplier.city}, {supplier.province} · {supplier.enterpriseSize}
            </p>
            <p className={styles.description}>{supplier.description}</p>
            <ul className={styles.services}>
              {supplier.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </section>

          <section className={`card ${styles.section}`} aria-labelledby="ownership-heading">
            <h2 id="ownership-heading" className={styles.sectionTitle}>
              Ownership profile
            </h2>
            <OwnershipBar label="Black ownership" value={supplier.blackOwnership} />
            <OwnershipBar label="Black women ownership" value={supplier.blackWomenOwnership} />
            <p className={styles.note}>
              Spend with this supplier is recognised at{' '}
              <strong>{Math.round(recognitionFor(supplier.bbbeeLevel) * 100)}%</strong> on your preferential
              procurement scorecard{supplier.youthOwned && ' and it counts as youth-owned'}.
            </p>
          </section>
        </div>

        <aside className={styles.side}>
          <div className={`card ${styles.section}`}>
            <button
              type="button"
              className={`btn ${shortlisted ? 'btn-secondary' : 'btn-primary'} ${styles.fullWidth}`}
              onClick={() => dispatch(shortlisted ? supplierRemoved(supplier.id) : supplierShortlisted(supplier.id))}
              aria-pressed={shortlisted}
            >
              {shortlisted ? '✓ On your shortlist' : '+ Add to shortlist'}
            </button>
            <dl className={styles.facts}>
              <div>
                <dt>Rating</dt>
                <dd>
                  ★ {supplier.rating.toFixed(1)} ({supplier.reviews} reviews)
                </dd>
              </div>
              <div>
                <dt>Years trading</dt>
                <dd>{supplier.yearsTrading}</dd>
              </div>
              <div>
                <dt>Employees</dt>
                <dd>{supplier.employees}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>{supplier.contactPerson}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${supplier.email}`}>{supplier.email}</a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{supplier.phone}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className={styles.similar} aria-labelledby="similar-heading">
          <h2 id="similar-heading" className={styles.sectionTitle}>
            Similar suppliers
          </h2>
          <div className={styles.similarGrid}>
            {similar.map((s) => (
              <SupplierCard key={s.id} supplier={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
