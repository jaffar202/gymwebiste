import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  FileText,
  ArrowLeft,
  LogOut,
  Shield,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const adminNav = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
  { icon: Users, label: 'User Management', href: '/admin/users' },
  { icon: MessageSquare, label: 'Support Tickets', href: '/admin/support' },
  { icon: FileText, label: 'System Reports', href: '/admin/reports' },
];

export default function AdminLayout({ children, title, subtitle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const renderSidebar = (isMobile = false) => {
    const isSlim = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full bg-[#111411]">
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#292F29] shrink-0">
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-8 h-8 rounded-xl gradient-lime-pure flex items-center justify-center shrink-0">
              <Shield size={16} className="text-[#080A08]" />
            </div>
            {!isSlim && (
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B6FF00] leading-none">
                  ADMIN
                </p>
                <Logo size="sm" className="!h-9 mt-0.5" />
              </div>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="text-[#A1A1AA] hover:text-white p-1.5 rounded-lg hover:bg-[#171C17]"
              aria-label="Close Menu"
            >
              <X size={18} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden md:flex w-7 h-7 rounded-lg bg-[#171C17] border border-[#292F29] text-[#A1A1AA] hover:text-white hover:border-[#B6FF00] hover:shadow-[0_0_20px_rgba(182,255,0,0.25)] items-center justify-center transition-all shrink-0 cursor-pointer"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-5 px-2.5 space-y-1 overflow-y-auto">
          {!isSlim && (
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
              Administration
            </p>
          )}
          {adminNav.map(({ icon: Icon, label, href }) => {
            const isActive = location.pathname === href;
            return (
              <Link
                key={href}
                to={href}
                onClick={() => setMobileOpen(false)}
                title={isSlim ? label : undefined}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-xs border ${
                  isSlim ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-[#171C17] text-white border-[#B6FF00]/35 font-semibold'
                    : 'text-[#A1A1AA] hover:bg-[#171C17]/60 hover:text-white border-transparent font-medium'
                }`}
              >
                {isActive && !isSlim && (
                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#B6FF00]" />
                )}
                <Icon
                  size={17}
                  className={`shrink-0 transition-colors ${isActive ? 'text-[#B6FF00]' : 'text-[#71717A] group-hover:text-white'}`}
                />
                {!isSlim && <span className="flex-1 truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Identity & System Links */}
        <div className="border-t border-[#292F29] p-3 space-y-2">
          {!isSlim && (
            <div className="bg-[#171C17] border border-[#292F29] rounded-xl p-3 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg gradient-lime-pure flex items-center justify-center text-[#080A08] shrink-0">
                <Shield size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">
                  {user?.name || 'Administrator'}
                </p>
                <span className="inline-block text-[9px] font-bold uppercase tracking-[0.16em] text-[#B6FF00]">
                  Administrator
                </span>
              </div>
            </div>
          )}

          <Link
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            title={isSlim ? 'Athlete App' : undefined}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#A1A1AA] hover:bg-[#171C17] hover:text-white transition-colors ${
              isSlim ? 'justify-center px-0' : ''
            }`}
          >
            <ArrowLeft size={16} className="text-[#B6FF00] shrink-0" />
            {!isSlim && <span>Athlete App</span>}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title={isSlim ? 'Sign Out' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 transition-colors text-left cursor-pointer ${
              isSlim ? 'justify-center px-0' : ''
            }`}
          >
            <LogOut size={16} className="shrink-0" />
            {!isSlim && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#080A08] text-white flex flex-col md:flex-row">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden md:flex fixed left-0 top-0 h-full bg-[#111411] border-r border-[#292F29] flex-col z-30 transition-all duration-300 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/82 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full bg-[#111411] border-r border-[#292F29] flex flex-col">
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex-1 transition-all duration-300 min-h-screen flex flex-col bg-[#080A08] ${
          collapsed ? 'md:ml-[72px]' : 'md:ml-64'
        }`}
      >
        {/* Top Sticky Header */}
        <header className="h-16 sticky top-0 z-30 bg-[#080A08]/90 backdrop-blur-md border-b border-[#292F29] px-4 sm:px-7 lg:px-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl bg-[#111411] border border-[#B6FF00]/55 text-white hover:border-[#B6FF00] hover:shadow-[0_0_18px_rgba(182,255,0,0.25)] transition-all"
              aria-label="Open Menu"
            >
              <Menu size={18} />
            </button>

            <Link to="/admin" className="md:hidden flex items-center shrink-0">
              <Logo size="sm" className="!h-10" />
            </Link>

            <div className="hidden md:flex items-center gap-2.5 text-xs text-[#A1A1AA] min-w-0">
              <Calendar size={14} className="text-[#B6FF00] shrink-0" />
              <span className="font-medium text-white shrink-0">{todayFormatted}</span>
              <span className="text-[#292F29]">/</span>
              <span className="text-[#71717A] truncate">{title || 'Admin Command'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-[0.14em] badge-lime hidden sm:inline-flex items-center gap-1.5">
              <Shield size={11} /> Master Admin
            </span>
            <ThemeToggle />
            <Link
              to="/dashboard"
              className="px-3 py-1.5 rounded-xl bg-[#111411] border border-[#B6FF00]/55 hover:border-[#B6FF00] hover:shadow-[0_0_18px_rgba(182,255,0,0.25)] text-[11px] font-space-grotesk font-bold uppercase tracking-wider text-white transition-all"
            >
              Athlete View
            </Link>
          </div>
        </header>

        {/* Page Container */}
        <main className="relative z-10 flex-1 p-5 sm:p-7 lg:p-10 max-w-7xl w-full mx-auto animate-page-enter">
          {title && (
            <div className="mb-8 border-b border-[#292F29] pb-5">
              <div className="lime-accent-line mb-3" />
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-space-grotesk font-extrabold text-white tracking-tight uppercase">
                {title}
              </h1>
              {subtitle && (
                <p className="text-[#A1A1AA] mt-1.5 text-xs sm:text-sm font-normal">
                  {subtitle}
                </p>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
