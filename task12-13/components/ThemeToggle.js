'use client';

import { useEffect, useState } from 'react';
import { createSettings } from '../lib/client/settings.js';

export default function ThemeToggle() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    createSettings().saveTheme(next);
    setTheme(next);
  }

  return (
    <button type="button" className="btn btn--ghost" onClick={toggle}>
      {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
    </button>
  );
}
