import type { BbbeeLevel } from '../../features/suppliers/types';
import { recognitionFor } from '../../lib/bbbee';
import styles from './LevelBadge.module.css';

interface LevelBadgeProps {
  level: BbbeeLevel;
  size?: 'sm' | 'lg';
}

export function LevelBadge({ level, size = 'sm' }: LevelBadgeProps) {
  const tier = level <= 2 ? 'top' : level <= 4 ? 'mid' : 'low';
  const recognition = Math.round(recognitionFor(level) * 100);

  return (
    <span
      className={`${styles.badge} ${styles[tier]} ${styles[size]}`}
      title={`B-BBEE Level ${level}: ${recognition}% procurement recognition`}
    >
      <span className={styles.label}>Level</span>
      <span className={styles.value}>{level}</span>
      {size === 'lg' && <span className={styles.recognition}>{recognition}% recognition</span>}
    </span>
  );
}
