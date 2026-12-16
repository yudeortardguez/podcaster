import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';

// Two contexts: components that only start tasks do not re-render when the indicator changes.
const IsLoadingContext = createContext<boolean | null>(null);
const SetPendingContext = createContext<Dispatch<SetStateAction<number>> | null>(null);

/** Counts running tasks, so two overlapping loads never turn the indicator off too early. */
export function LoadingProvider({ children }: { readonly children: ReactNode }) {
  const [pending, setPending] = useState(0);

  return (
    <SetPendingContext.Provider value={setPending}>
      <IsLoadingContext.Provider value={pending > 0}>{children}</IsLoadingContext.Provider>
    </SetPendingContext.Provider>
  );
}

export function useIsLoading(): boolean {
  const isLoading = useContext(IsLoadingContext);
  if (isLoading === null) {
    throw new Error('useIsLoading must be used inside <LoadingProvider>');
  }
  return isLoading;
}

/** Counts as one running task while `active` is true and the component is mounted. */
export function useLoadingTask(active: boolean): void {
  const setPending = useContext(SetPendingContext);
  if (!setPending) {
    throw new Error('useLoadingTask must be used inside <LoadingProvider>');
  }

  useEffect(() => {
    if (!active) {
      return undefined;
    }
    setPending((count) => count + 1);
    return () => {
      setPending((count) => count - 1);
    };
  }, [active, setPending]);
}
