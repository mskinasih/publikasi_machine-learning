import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('theme');
    const prefersDark =
      stored === 'dark' ||
      (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setIsDark(prefersDark);
    document.documentElement.classList.toggle('dark', prefersDark);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    localStorage.setItem('theme', nextDark ? 'dark' : 'light');
  };

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Ubah tema tampilan"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E2E8F0] bg-white/90 text-slate-600 shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300"
      >
        <Sun className="h-5 w-5" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      title={isDark ? 'Mode Terang' : 'Mode Gelap'}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E2E8F0] bg-white/90 text-slate-700 shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-indigo-300 hover:text-[#4F46E5] dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

