import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../api.js';

// Loads a list for an admin table.
// "fetcher" must be a stable function (defined outside the component) that
// returns a promise resolving to { data: [...] }.
export default function useList(fetcher) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(
    () =>
      fetcher()
        .then((res) => {
          setRows(res.data);
          setError('');
        })
        .catch((err) => setError(errorMessage(err)))
        .finally(() => setLoading(false)),
    [fetcher]
  );

  useEffect(() => {
    reload();
  }, [reload]);

  return { rows, setRows, loading, error, setError, reload };
}
