import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { notificationsAPI } from '../api/index.js';
import { Menu, Bell, Plus, Calendar } from 'lucide-react';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function AppLayout({ children, title, subtitle }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    notificationsAPI
      .getAll()
      .then((res) => {
        const list = Array.isArray(res?.notifications)
          ? res.notifications
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : [];
        setUnreadCount(list.filter((n) => !(n.read ?? n.isRead)).length);
      })
      .catch(() => {});
  }, []);

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#080A08] text-white flex flex-col md:flex-row">
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div
        className={`flex-1 transition-all duration-300 min-h-screen flex flex-col bg-[#080A08] relative ${
          collapsed ? 'md:ml-[72px]' : 'md:ml-64'
        }`}
      >
        {/* Sticky Top Workspace Header */}
        <header className="h-16 sticky top-0 z-30 bg-[#080A08]/90 backdrop-blur-md border-b border-[#292F29] px-4 sm:px-7 lg:px-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl bg-[#111411] border border-[#B6FF00]/55 text-white hover:border-[#B6FF00] hover:shadow-[0_0_18px_rgba(182,255,0,0.25)] transition-all"
              aria-label="Open Menu"
            >
              <Menu size={18} />
            </button>

            <Link to="/" className="md:hidden flex items-center shrink-0">
              <Logo size="sm" className="!h-10" />
            </Link>

            <div className="hidden md:flex items-center gap-2.5 text-xs text-[#A1A1AA]">
              <Calendar size={14} className="text-[#B6FF00]" />
              <span className="font-medium text-white">{todayFormatted}</span>
              <span className="text-[#292F29]">/</span>
              <span className="text-[#71717A]">Performance Workspace</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/my-workouts"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[11px] font-space-grotesk font-bold uppercase tracking-wider text-white bg-[#111411] border border-[#B6FF00]/55 hover:border-[#B6FF00] hover:bg-[#171C17] hover:shadow-[0_0_18px_rgba(182,255,0,0.25)] transition-all"
            >
              <Plus size={13} className="text-[#B6FF00]" /> Quick Log
            </Link>

            <ThemeToggle />

            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-xl bg-[#111411] border border-[#292F29] hover:border-[#B6FF00] hover:shadow-[0_0_20px_rgba(182,255,0,0.25)] text-[#A1A1AA] hover:text-white flex items-center justify-center transition-all"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B6FF00] text-[#080A08] text-[9px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl bg-[#111411] border border-[#292F29] hover:border-[#B6FF00] hover:shadow-[0_0_20px_rgba(182,255,0,0.25)] transition-all"
            >
              <div className="w-7 h-7 rounded-lg gradient-lime-pure text-[#080A08] font-space-grotesk font-bold text-xs flex items-center justify-center">
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-white max-w-[120px] truncate">
                {user?.name || 'Athlete'}
              </span>
            </Link>
          </div>
        </header>

        {/* Main Content Container */}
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
