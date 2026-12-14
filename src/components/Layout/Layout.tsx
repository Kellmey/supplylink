import { NavLink, Outlet } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { selectShortlistCount } from '../../features/suppliers/selectors';
import styles from './Layout.module.css';

export function Layout() {
  const shortlistCount = useAppSelector(selectShortlistCount);
  const navClass = ({ isActive }: { isActive: boolean }) => `${styles.navLink} ${isActive ? styles.active : ''}`;

  return (
    <>
      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>
      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
          <NavLink to="/" className={styles.brand} aria-label="SupplyLink home">
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path
                d="M9 20a5 5 0 0 1 0-8h5M23 12a5 5 0 0 1 0 8h-5M12 16h8"
                stroke="#f4b740"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
            <span className={styles.brandName}>SupplyLink</span>
          </NavLink>
          <nav aria-label="Main">
            <ul className={styles.nav}>
              <li>
                <NavLink to="/" end className={navClass}>
                  Marketplace
                </NavLink>
              </li>
              <li>
                <NavLink to="/insights" className={navClass}>
                  Insights
                </NavLink>
              </li>
              <li>
                <NavLink to="/shortlist" className={navClass}>
                  Shortlist
                  <span className={styles.count} aria-label={`${shortlistCount} suppliers`}>
                    {shortlistCount}
                  </span>
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className="container">
          Demo project by Kelly Meyer · All suppliers and contact details are fictional ·{' '}
          <a href="https://github.com/Kellmey/supplylink">Source on GitHub</a>
        </div>
      </footer>
    </>
  );
}
