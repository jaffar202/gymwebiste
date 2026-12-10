import React, { useEffect } from 'react';
import { X, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import Button from './Button.jsx';

/* Editorial Section Eyebrow + Title */
export function SectionHeading({ eyebrow, title, subtitle, action, align = 'left', className = '' }) {
  return (
    <div className={`flex flex-col ${align === 'center' ? 'items-center text-center mx-auto max-w-2xl' : 'md:flex-row md:items-end justify-between gap-6'} ${className}`}>
      <div className={align === 'center' ? '' : 'max-w-2xl'}>
        {eyebrow && (
          <div className={`inline-flex items-center gap-2.5 mb-3 ${align === 'center' ? 'justify-center' : ''}`}>
            <span className="lime-accent-line" />
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00]">
              {eyebrow}
            </span>
          </div>
        )}
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-space-grotesk font-extrabold tracking-tight text-white leading-[1.05]">
          {title}
        </h2>
        {subtitle && align === 'center' && (
          <p className="text-[#A1A1AA] text-sm sm:text-base mt-3.5 leading-relaxed">{subtitle}</p>
        )}
      </div>
      {subtitle && align !== 'center' && (
        <p className="text-[#A1A1AA] text-sm max-w-sm leading-relaxed">{subtitle}</p>
      )}
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* Dashboard KPI Card with subtle neon green accent & hover glow */
export function StatCard({ label, value, unit, sub, icon: Icon, trend, accent = false, className = '' }) {
  return (
    <div className={`stat-card rounded-2xl p-5 sm:p-6 relative overflow-hidden group ${className}`}>
      {accent && (
        <div className="absolute top-0 inset-x-0 h-[2px] bg-[#B6FF00] shadow-[0_0_12px_rgba(182,255,0,0.35)]" />
      )}
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11px] font-bold text-[#A1A1AA] uppercase tracking-[0.14em]">
          {label}
        </span>
        {Icon && (
          <div className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-200 ${
            accent
              ? 'bg-[#B6FF00]/12 border-[#B6FF00]/35 text-[#B6FF00]'
              : 'bg-[#111411] border-[#292F29] text-[#A1A1AA] group-hover:text-[#B6FF00] group-hover:border-[#B6FF00]/40'
          }`}>
            <Icon size={16} />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-1.5 mb-2">
        <span className="text-2xl sm:text-3xl font-space-grotesk font-extrabold text-white counter tracking-tight">
          {value}
        </span>
        {unit && <span className="text-xs font-semibold text-[#A1A1AA] uppercase">{unit}</span>}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-[#A1A1AA] truncate">{sub}</span>
        {trend !== undefined && trend !== null && (
          <span className={`inline-flex items-center gap-0.5 font-semibold counter shrink-0 ${
            Number(trend) >= 0 ? 'text-[#B6FF00]' : 'text-red-400'
          }`}>
            {Number(trend) >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(Number(trend))}%
          </span>
        )}
      </div>
    </div>
  );
}

/* Unified Dark Luxury Form Controls */
export function FieldLabel({ children, className = '' }) {
  return (
    <label className={`block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA] mb-1.5 ${className}`}>
      {children}
    </label>
  );
}

export const inputBaseClasses =
  'w-full bg-[#111411] border border-[#292F29] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] transition-all focus:border-[#B6FF00] focus:ring-2 focus:ring-[#B6FF00]/20 hover:border-[#B6FF00]/45';

export function StatusBadge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    crimson: 'bg-[#B6FF00]/12 border-[#B6FF00]/35 text-[#B6FF00]',
    lime: 'bg-[#B6FF00]/12 border-[#B6FF00]/35 text-[#B6FF00]',
    accent: 'bg-[#B6FF00]/12 border-[#B6FF00]/35 text-[#B6FF00]',
    success: 'bg-[#8ED600]/12 border-[#8ED600]/35 text-[#B6FF00]',
    warning: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    danger: 'bg-red-500/12 border-red-500/35 text-red-400',
    neutral: 'bg-[#111411] border-[#292F29] text-[#A1A1AA]',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-[0.14em] ${tones[tone] || tones.neutral} ${className}`}>
      {children}
    </span>
  );
}

/* Modal Wrapper */
export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-lg flex items-center justify-center p-4 animate-page-enter"
      onClick={onClose}
    >
      <div
        className={`glass-card rounded-2xl w-full ${maxWidth} p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-8 h-8 rounded-lg bg-[#111411] border border-[#292F29] text-[#A1A1AA] hover:text-[#B6FF00] hover:border-[#B6FF00]/55 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>

        {title && (
          <div className="mb-6 pr-8">
            <div className="lime-accent-line mb-3" />
            <h2 className="text-xl font-space-grotesk font-extrabold text-white tracking-tight">{title}</h2>
            {subtitle && <p className="text-xs text-[#A1A1AA] mt-1">{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

/* Confirmation Dialog */
export function ConfirmModal({ open, onClose, onConfirm, title = 'Confirm Action', message, confirmText = 'Delete', loading = false }) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-sm">
      <div className="flex items-start gap-3.5 mb-5">
        <div className="w-10 h-10 rounded-xl bg-red-500/12 border border-red-500/35 text-red-400 flex items-center justify-center shrink-0">
          <AlertTriangle size={18} />
        </div>
        <div>
          <h3 className="text-base font-space-grotesk font-extrabold text-white uppercase tracking-tight">{title}</h3>
          <p className="text-xs text-[#A1A1AA] leading-relaxed mt-1.5">{message}</p>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#292F29]">
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" variant="danger" size="sm" loading={loading} onClick={onConfirm}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}

/* Loading Skeletons */
export function SkeletonGrid({ count = 4, cols = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4', height = 'h-32' }) {
  return (
    <div className={`grid ${cols} gap-5`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`rounded-2xl border border-[#292F29] skeleton ${height}`} />
      ))}
    </div>
  );
}

export function SkeletonRows({ count = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-16 rounded-xl border border-[#292F29] skeleton" />
      ))}
    </div>
  );
}

/* Empty State */
export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="obsidian-card py-16 px-6 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#111411] border border-[#292F29] text-[#B6FF00] flex items-center justify-center mx-auto mb-4">
          <Icon size={22} />
        </div>
      )}
      <h3 className="font-space-grotesk font-bold text-white text-base mb-1.5">{title}</h3>
      {description && (
        <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto leading-relaxed mb-6">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} size="md">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
