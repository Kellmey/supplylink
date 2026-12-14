import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { supplierRemoved, supplierShortlisted } from '../../features/shortlist/shortlistSlice';
import { selectIsShortlisted } from '../../features/suppliers/selectors';
import type { Supplier } from '../../features/suppliers/types';
import { isBlackOwned, isBlackWomenOwned } from '../../lib/bbbee';
import { CertificateBadge } from '../CertificateBadge/CertificateBadge';
import { LevelBadge } from '../LevelBadge/LevelBadge';
import styles from './SupplierCard.module.css';

function SupplierCardComponent({ supplier }: { supplier: Supplier }) {
  const dispatch = useAppDispatch();
  const shortlisted = useAppSelector((state) => selectIsShortlisted(state, supplier.id));

  const toggleShortlist = () =>
    dispatch(shortlisted ? supplierRemoved(supplier.id) : supplierShortlisted(supplier.id));

  return (
    <article className={`card ${styles.card}`} aria-labelledby={`${supplier.id}-name`}>
      <header className={styles.header}>
        <LevelBadge level={supplier.bbbeeLevel} />
        <span className={styles.size}>{supplier.enterpriseSize}</span>
      </header>

      <h3 id={`${supplier.id}-name`} className={styles.name}>
        <Link to={`/suppliers/${supplier.id}`} className={styles.link}>
          {supplier.name}
        </Link>
      </h3>
      <p className={styles.meta}>
        {supplier.industry} · {supplier.city}, {supplier.province}
      </p>

      <ul className={styles.tags} aria-label="Ownership">
        <li className={styles.tag}>{supplier.blackOwnership}% black-owned</li>
        {isBlackWomenOwned(supplier) && <li className={styles.tag}>Women-owned</li>}
        {supplier.youthOwned && <li className={styles.tag}>Youth-owned</li>}
        {!isBlackOwned(supplier) && <li className={`${styles.tag} ${styles.tagMuted}`}>Minority black-owned</li>}
      </ul>

      <footer className={styles.footer}>
        <div className={styles.footerMeta}>
          <span className={styles.rating} aria-label={`Rated ${supplier.rating} out of 5`}>
            ★ {supplier.rating.toFixed(1)} <span className={styles.reviews}>({supplier.reviews})</span>
          </span>
          <CertificateBadge expiry={supplier.certificateExpiry} />
        </div>
        <button
          type="button"
          className={`btn ${shortlisted ? 'btn-secondary' : 'btn-primary'}`}
          onClick={toggleShortlist}
          aria-pressed={shortlisted}
          aria-label={`${shortlisted ? 'Remove' : 'Add'} ${supplier.name} ${shortlisted ? 'from' : 'to'} shortlist`}
        >
          {shortlisted ? '✓ Shortlisted' : '+ Shortlist'}
        </button>
      </footer>
    </article>
  );
}

export const SupplierCard = memo(SupplierCardComponent);
