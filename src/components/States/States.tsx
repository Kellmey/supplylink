import type { ReactNode } from 'react';
import styles from './States.module.css';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.state} role="status">
      <h2 className={styles.title}>{title}</h2>
      {children && <div className={styles.body}>{children}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className={`${styles.state} ${styles.error}`} role="alert">
      <h2 className={styles.title}>Something went wrong</h2>
      <p className={styles.body}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className={styles.grid} aria-busy="true" aria-label="Loading suppliers">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`card ${styles.skeleton}`}>
          <span className={styles.bar} style={{ width: '30%' }} />
          <span className={styles.bar} style={{ width: '80%', height: 18 }} />
          <span className={styles.bar} style={{ width: '60%' }} />
          <span className={styles.bar} style={{ width: '45%' }} />
        </div>
      ))}
    </div>
  );
}
