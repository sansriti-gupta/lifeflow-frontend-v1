import { useState, useCallback, useEffect } from 'react';

export default function useAlert() {
  const [alert, setAlert] = useState(null);

  const show = useCallback((message, type = 'success') => {
    setAlert({ message, type });
  }, []);

  const clear = useCallback(() => setAlert(null), []);

  useEffect(() => {
    if (!alert) return;
    const t = setTimeout(() => setAlert(null), 4000);
    return () => clearTimeout(t);
  }, [alert]);

  return { alert, show, clear };
}
