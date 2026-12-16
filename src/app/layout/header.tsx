import { Link } from 'react-router';

import { useIsLoading } from '@/lib/loading';
import { routePaths } from '@/modules/podcasts';
import { Spinner } from '@/ui/spinner';

import styles from './header.module.css';

export function Header() {
  const isLoading = useIsLoading();

  return (
    <header className={styles.header}>
      <Link to={routePaths.home} className={styles.title}>
        Podcaster
      </Link>
      {/* The live region is always rendered so screen readers announce when loading starts. */}
      <div role="status" aria-live="polite" className={styles.indicator}>
        {isLoading && <Spinner label="Loading" />}
      </div>
    </header>
  );
}
