import { useId, type ReactNode } from 'react';

import styles from './status-message.module.css';

interface StatusMessageProps {
  readonly title: string;
  readonly children?: ReactNode;
}

/** Full-page message for the error and not-found screens. */
export function StatusMessage({ title, children }: StatusMessageProps) {
  const titleId = useId();

  return (
    <section className={styles.message} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {children}
    </section>
  );
}
