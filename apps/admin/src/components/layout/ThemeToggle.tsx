import { useState } from 'react';

const key = 'codelibrary-theme';
function currentTheme() {
  const saved = document.documentElement.dataset.theme;
  return saved === 'light' || saved === 'dark' ? saved : undefined;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);
  function toggle() {
    const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(key, next);
    } catch {
      /* Keep the current choice in memory. */
    }
    setTheme(next);
  }
  return (
    <button
      type="button"
      className="control"
      onClick={toggle}
      aria-label="Toggle light or dark theme"
    >
      {theme ? `${theme[0].toUpperCase()}${theme.slice(1)}` : 'Theme'}
    </button>
  );
}
