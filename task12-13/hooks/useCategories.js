import { useCallback, useEffect, useState } from 'react';
import { getCategories } from '../lib/client/api.js';

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getCategories();
        if (!cancelled) {
          setCategories(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const addCategory = useCallback((category) => {
    setCategories((previous) => [...previous, category]);
  }, []);

  return { categories, error, reload, addCategory };
}
