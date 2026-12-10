import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext.jsx';

export default function ThemeToggle({ variant = 'icon', className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-space-grotesk font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
          isDark
            ? 'bg-[#171C17] border-[#292F29] text-white hover:border-[#B6FF00]/60 hover:shadow-[0_0_16px_rgba(182,255,0,0.25)]'
            : 'bg-white border-[#E4E4E8] text-[#111115] hover:border-[#8ED600] shadow-xs'
        } ${className}`}
      >
        {isDark ? <Sun size={14} className="text-[#B6FF00]" /> : <Moon size={14} className="text-[#111115]" />}
        <span>{isDark ? 'Light' : 'Dark'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 ${
        isDark
          ? 'bg-[#111411] border-[#292F29] text-[#A1A1AA] hover:text-[#B6FF00] hover:border-[#B6FF00]/60 hover:shadow-[0_0_16px_rgba(182,255,0,0.25)]'
          : 'bg-white border-[#E4E4E8] text-[#44444F] hover:text-[#111115] hover:border-[#8ED600] shadow-xs'
      } ${className}`}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
