import styles from './spinner.module.css';

interface SpinnerProps {
  /** Text read by screen readers instead of the animation. */
  readonly label: string;
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <span className={styles.spinner}>
      <span className={styles.label}>{label}</span>
    </span>
  );
}
