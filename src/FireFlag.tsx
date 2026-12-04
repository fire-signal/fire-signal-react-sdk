import { Fragment } from 'react';
import { useFlagDecision } from './hooks';
import type { FireFlagProps } from './types';

export function FireFlag<T = unknown>({
  flag,
  context = {},
  options = {},
  fallback = null,
  children,
}: FireFlagProps<T>) {
  const { loading, decision } = useFlagDecision<T>(flag, context, options);

  if (loading || !decision || !decision.enabled) {
    return <Fragment>{fallback}</Fragment>;
  }

  return <Fragment>{children(decision)}</Fragment>;
}
