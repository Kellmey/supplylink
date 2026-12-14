import { certificateStatus } from '../../lib/bbbee';
import { formatDate } from '../../lib/format';
import styles from './CertificateBadge.module.css';

const LABELS = {
  valid: 'Certificate valid',
  expiring: 'Expires soon',
  expired: 'Certificate expired',
} as const;

export function CertificateBadge({ expiry, showDate = false }: { expiry: string; showDate?: boolean }) {
  const status = certificateStatus(expiry);
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {LABELS[status]}
      {showDate && <span className={styles.date}>· {formatDate(expiry)}</span>}
    </span>
  );
}
