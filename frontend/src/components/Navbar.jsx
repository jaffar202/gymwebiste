import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, LayoutDashboard, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/features' },
  { label: 'Workouts', href: '/workouts' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'px-3 sm:px-6 pt-2.5 sm:pt-3' : 'px-0 pt-0'
      }`}
    >
      <div
        className={`mx-auto transition-all duration-300 ${
          scrolled
            ? `max-w-7xl rounded-2xl border px-4 sm:px-6 ${
                isDark
                  ? 'bg-[#111411]/88 backdrop-blur-xl border-[#292F29] shadow-[0_18px_45px_-14px_rgba(0,0,0,0.9),0_0_24px_rgba(182,255,0,0.06)]'
                  : 'bg-white/92 backdrop-blur-xl border-[#E2E6E2] shadow-[0_14px_36px_-12px_rgba(8,10,8,0.12)]'
              }`
            : `w-full border-b px-4 sm:px-6 lg:px-8 ${
                isDark
                  ? 'bg-[#080A08]/68 backdrop-blur-md border-[#292F29]/80'
                  : 'bg-white/85 backdrop-blur-md border-[#E2E6E2]'
              }`
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between h-[68px] sm:h-[74px] gap-4">
          {/* Brand Emblem */}
          <Link
            to="/"
            className="flex items-center shrink-0 py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]/60"
          >
            <Logo size="md" className="!h-10 sm:!h-11 lg:!h-12" />
          </Link>

          {/* Centered Floating Segmented Pill Dock */}
          <nav
            aria-label="Main navigation"
            className={`hidden lg:flex items-center gap-1 p-1.5 rounded-full border transition-colors ${
              isDark
                ? 'bg-[#080A08]/85 border-[#292F29] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                : 'bg-[#F1F3EF] border-[#E2E6E2]'
            }`}
          >
            {navLinks.map((link) => {
              const active = location.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`relative px-4 py-1.5 rounded-full text-[11px] font-space-grotesk font-bold tracking-[0.11em] uppercase transition-colors duration-200 flex items-center gap-1.5 ${
                    active
                      ? isDark
                        ? 'text-white'
                        : 'text-[#080A08]'
                      : isDark
                      ? 'text-[#A1A1AA] hover:text-white'
                      : 'text-[#4B524B] hover:text-[#080A08]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className={`absolute inset-0 rounded-full border ${
                        isDark
                          ? 'bg-[#171C17] border-[#B6FF00]/45 shadow-[0_0_16px_rgba(182,255,0,0.14)]'
                          : 'bg-white border-[#8ED600]/60 shadow-xs'
                      }`}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B6FF00] shadow-[0_0_8px_rgba(182,255,0,0.8)]" />
                    )}
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Action Cluster */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <ThemeToggle className="!rounded-full" />

            <span className={`h-5 w-px ${isDark ? 'bg-[#292F29]' : 'bg-[#E2E6E2]'}`} aria-hidden="true" />

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-space-grotesk font-bold uppercase tracking-wider border transition-all ${
                      isDark
                        ? 'text-[#B6FF00] bg-[#171C17] border-[#B6FF00]/40 hover:border-[#B6FF00] hover:shadow-[0_0_20px_rgba(182,255,0,0.25)]'
                        : 'text-[#3F6212] bg-[#F1F3EF] border-[#8ED600]/60 hover:border-[#65A30D]'
                    }`}
                  >
                    <Shield size={13} /> Admin
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-space-grotesk font-bold uppercase tracking-wider text-[#080A08] gradient-lime-pure"
                >
                  <LayoutDashboard size={13} /> Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                    isDark
                      ? 'text-[#A1A1AA] bg-[#171C17] border-[#292F29] hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/10'
                      : 'text-[#4B524B] bg-white border-[#E2E6E2] hover:text-red-600 hover:border-red-400 hover:bg-red-50'
                  }`}
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className={`px-4 py-2 rounded-full text-xs font-space-grotesk font-semibold tracking-wider uppercase border transition-all ${
                    isDark
                      ? 'text-white bg-transparent border-[#B6FF00]/50 hover:border-[#B6FF00] hover:bg-[#B6FF00]/10 hover:shadow-[0_0_20px_rgba(182,255,0,0.25)]'
                      : 'text-[#080A08] bg-transparent border-[#8ED600] hover:bg-[#B6FF00]/15'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-space-grotesk font-bold tracking-wider uppercase text-[#080A08] gradient-lime-pure group"
                >
                  <span>Get Started</span>
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile/Tablet Controls */}
          <div className="lg:hidden flex items-center gap-2">
            <ThemeToggle className="!rounded-full" />
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                isDark
                  ? 'text-white bg-[#171C17] border-[#B6FF00]/45 hover:border-[#B6FF00] hover:shadow-[0_0_18px_rgba(182,255,0,0.25)]'
                  : 'text-[#080A08] bg-white border-[#E2E6E2] hover:border-[#8ED600]'
              }`}
              aria-label="Toggle Navigation"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* Animated Responsive Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`lg:hidden mb-3 rounded-2xl border p-4 shadow-2xl ${
                isDark
                  ? 'bg-[#111411]/95 backdrop-blur-xl border-[#292F29]'
                  : 'bg-white border-[#E2E6E2]'
              }`}
            >
              <div className="space-y-1">
                {navLinks.map((link) => {
                  const active = location.pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      to={link.href}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-space-grotesk font-bold uppercase tracking-wider transition-all ${
                        active
                          ? isDark
                            ? 'bg-[#171C17] text-white border border-[#B6FF00]/35'
                            : 'bg-[#F1F3EF] text-[#080A08] border border-[#8ED600]/60'
                          : isDark
                          ? 'text-[#A1A1AA] hover:text-white hover:bg-[#171C17]/60 border border-transparent'
                          : 'text-[#4B524B] hover:text-[#080A08] hover:bg-[#F6F7F5] border border-transparent'
                      }`}
                    >
                      <span>{link.label}</span>
                      {active && (
                        <span className="w-2 h-2 rounded-full bg-[#B6FF00] shadow-[0_0_8px_rgba(182,255,0,0.75)]" />
                      )}
                    </Link>
                  );
                })}
              </div>

              <div className={`mt-4 pt-4 border-t ${isDark ? 'border-[#292F29]' : 'border-[#E2E6E2]'}`}>
                {user ? (
                  <div className="space-y-2.5">
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-xs font-space-grotesk font-bold uppercase tracking-wider border transition-all ${
                          isDark
                            ? 'text-[#B6FF00] bg-[#171C17] border-[#B6FF00]/40 hover:border-[#B6FF00]'
                            : 'text-[#3F6212] bg-[#F1F3EF] border-[#8ED600]/60'
                        }`}
                      >
                        <Shield size={14} /> Admin Center
                      </Link>
                    )}
                    <Link
                      to="/dashboard"
                      className="flex items-center justify-center gap-2 w-full py-3 rounded-full text-xs font-space-grotesk font-bold uppercase tracking-wider text-[#080A08] gradient-lime-pure"
                    >
                      <LayoutDashboard size={14} /> Open Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className={`w-full py-2.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        isDark
                          ? 'text-[#A1A1AA] hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/40 bg-[#171C17] border-[#292F29]'
                          : 'text-[#4B524B] hover:text-red-600 bg-[#F6F7F5] border-[#E2E6E2]'
                      }`}
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      className={`py-2.5 rounded-full text-xs font-space-grotesk font-bold uppercase tracking-wider text-center border transition-all ${
                        isDark
                          ? 'text-white bg-transparent border-[#B6FF00]/55 hover:border-[#B6FF00] hover:shadow-[0_0_18px_rgba(182,255,0,0.25)]'
                          : 'text-[#080A08] bg-white border-[#8ED600]'
                      }`}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="py-2.5 rounded-full text-xs font-space-grotesk font-bold uppercase tracking-wider text-center text-[#080A08] gradient-lime-pure"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
