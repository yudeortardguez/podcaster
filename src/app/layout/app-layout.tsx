import { Outlet, useNavigation } from 'react-router';

import { useLoadingTask } from '@/lib/loading';

import styles from './app-layout.module.css';
import { Header } from './header';

/** Keeps the indicator on while the router loads the next view (including back and forward). */
function NavigationLoadingTask() {
  const navigation = useNavigation();
  useLoadingTask(navigation.state !== 'idle');
  return null;
}

export function AppLayout() {
  return (
    <>
      <NavigationLoadingTask />
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}

/** Shown on the first load, while the chunk of the requested view is downloaded. */
export function AppLayoutFallback() {
  useLoadingTask(true);
  return (
    <>
      <Header />
      <main className={styles.main} />
    </>
  );
}
