import React from 'react';
import { Link } from 'react-router-dom';

const variants = {
  primary:
    'gradient-lime-pure text-[#080A08] border border-[#B6FF00]/60 active:scale-[0.985]',
  secondary:
    'bg-transparent hover:bg-[#B6FF00]/10 text-white border border-[#B6FF00]/60 hover:border-[#B6FF00] hover:shadow-[0_0_24px_rgba(182,255,0,0.25)] active:scale-[0.985]',
  outline:
    'bg-[#111411]/80 hover:bg-[#171C17] text-white border border-[#292F29] hover:border-[#B6FF00] hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] active:scale-[0.985]',
  danger:
    'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/35 hover:border-red-500 active:scale-[0.985]',
  ghost:
    'bg-transparent hover:bg-[#171C17] text-[#A1A1AA] hover:text-[#B6FF00] border border-transparent active:scale-[0.985]',
};

const sizes = {
  sm: 'h-9 px-3.5 text-[11px] rounded-xl gap-1.5',
  md: 'h-10 px-5 text-xs rounded-xl gap-2',
  lg: 'h-12 px-7 text-xs rounded-xl gap-2.5',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  to,
  href,
  className = '',
  ...props
}) {
  const classes = `inline-flex items-center justify-center font-space-grotesk font-bold uppercase tracking-[0.12em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]/60 disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  const content = loading ? (
    <>
      <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full spinner" />
      <span>Processing...</span>
    </>
  ) : (
    children
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button disabled={disabled || loading} className={classes} {...props}>
      {content}
    </button>
  );
}
