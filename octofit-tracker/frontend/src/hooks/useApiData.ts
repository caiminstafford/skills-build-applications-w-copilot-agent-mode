import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

export function useApiData<T>(path: string): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<T>(path)
      .then((data) => {
        if (active) setState({ status: 'success', data });
      })
      .catch((cause: unknown) => {
        if (active) {
          setState({
            status: 'error',
            message: cause instanceof Error ? cause.message : 'The request failed.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [path]);

  return state;
}
