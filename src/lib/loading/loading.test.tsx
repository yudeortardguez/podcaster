import { describe, expect, it, jest } from '@jest/globals';
import { render, renderHook, screen } from '@testing-library/react';

import { LoadingProvider, useIsLoading, useLoadingTask } from './loading';

function Task({ active = true }: { readonly active?: boolean }) {
  useLoadingTask(active);
  return null;
}

function Indicator() {
  return <p>{useIsLoading() ? 'loading' : 'idle'}</p>;
}

function renderTasks(tasks: { first: boolean; second: boolean; active?: boolean }) {
  return (
    <LoadingProvider>
      {tasks.first && <Task {...(tasks.active === undefined ? {} : { active: tasks.active })} />}
      {tasks.second && <Task />}
      <Indicator />
    </LoadingProvider>
  );
}

describe('loading', () => {
  it('is idle when no task is running', () => {
    render(renderTasks({ first: false, second: false }));

    expect(screen.getByText('idle')).toBeInTheDocument();
  });

  it('stays loading until every task has finished', () => {
    const { rerender } = render(renderTasks({ first: true, second: true }));
    expect(screen.getByText('loading')).toBeInTheDocument();

    rerender(renderTasks({ first: false, second: true }));
    expect(screen.getByText('loading')).toBeInTheDocument();

    rerender(renderTasks({ first: false, second: false }));
    expect(screen.getByText('idle')).toBeInTheDocument();
  });

  it('ends the task when it becomes inactive', () => {
    const { rerender } = render(renderTasks({ first: true, second: false, active: true }));
    expect(screen.getByText('loading')).toBeInTheDocument();

    rerender(renderTasks({ first: true, second: false, active: false }));
    expect(screen.getByText('idle')).toBeInTheDocument();
  });

  it('fails clearly outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(useIsLoading)).toThrow(/LoadingProvider/);
    expect(() =>
      renderHook(() => {
        useLoadingTask(true);
      }),
    ).toThrow(/LoadingProvider/);
  });
});
