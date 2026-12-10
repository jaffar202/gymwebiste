import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Dumbbell, BookOpen, Utensils, TrendingUp,
  Target, BarChart2, FileText, Bell, User, Settings, HelpCircle,
  LogOut, ChevronLeft, ChevronRight, Shield, X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import Logo from './Logo.jsx';

const navGroups = [
  {
    title: 'Training',
    items: [
      { icon: LayoutDashboard, label: 'Overview', href: '/dashboard' },
      { icon: Dumbbell, label: 'My Workouts', href: '/my-workouts' },
      { icon: BookOpen, label: 'Exercise Library', href: '/exercise-library' },
      { icon: Utensils, label: 'Nutrition', href: '/nutrition' },
    ],
  },
  {
    title: 'Performance',
    items: [
      { icon: TrendingUp, label: 'Progress', href: '/progress' },
      { icon: Target, label: 'Fitness Goals', href: '/goals' },
      { icon: BarChart2, label: 'Analytics', href: '/analytics' },
      { icon: FileText, label: 'Reports', href: '/reports' },
      { icon: Bell, label: 'Notifications', href: '/notifications' },
    ],
  },
];

const bottomItems = [
  { icon: User, label: 'Profile', href: '/profile' },
  { icon: Settings, label: 'Settings', href: '/settings' },
  { icon: HelpCircle, label: 'Support', href: '/support' },
];

export default function Sidebar({
  mobileOpen = false,
  setMobileOpen = () => {},
  collapsed = false,
  setCollapsed = () => {},
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (href) => location.pathname === href;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/82 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full z-50 flex flex-col bg-[#111411] border-r border-[#292F29] transition-all duration-300 ${
          collapsed ? 'md:w-[72px]' : 'md:w-64'
        } ${
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className={`flex items-center ${collapsed ? 'md:justify-center' : 'justify-between'} h-16 px-4 border-b border-[#292F29] shrink-0`}>
          <Link to="/" className={`flex items-center ${collapsed ? 'md:hidden' : ''}`}>
            <Logo size="sm" className="!h-10" />
          </Link>

          {collapsed && (
            <Link
              to="/"
              title="FITTRACK PRO"
              className="hidden md:flex w-9 h-9 rounded-xl gradient-lime-pure items-center justify-center font-space-grotesk font-extrabold text-xs tracking-tight text-[#080A08] hover:shadow-[0_0_20px_rgba(182,255,0,0.25)] transition-all"
            >
              FT
            </Link>
          )}

          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden text-[#A1A1AA] hover:text-white p-1"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="hidden md:flex text-[#71717A] hover:text-white transition-colors p-1.5 rounded-lg hover:bg-[#171C17] cursor-pointer"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="hidden md:flex items-center justify-center py-2.5 text-[#71717A] hover:text-white transition-colors border-b border-[#292F29] hover:bg-[#171C17]/60 cursor-pointer"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <ChevronRight size={16} />
          </button>
        )}

        {/* Nav Groups */}
        <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              {(!collapsed || mobileOpen) && (
                <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71717A]">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map(({ icon: Icon, label, href }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={href}
                      to={href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? label : ''}
                      className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 ${
                        active
                          ? 'bg-[#171C17] text-white border border-[#B6FF00]/35 font-semibold'
                          : 'text-[#A1A1AA] hover:bg-[#171C17]/60 hover:text-white border border-transparent'
                      } ${collapsed ? 'md:justify-center md:px-0' : ''}`}
                    >
                      {active && !collapsed && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#B6FF00]" />
                      )}
                      <Icon
                        size={17}
                        className={`shrink-0 transition-colors ${
                          active ? 'text-[#B6FF00]' : 'text-[#71717A] group-hover:text-white'
                        }`}
                      />
                      {(!collapsed || mobileOpen) && <span className="text-xs font-medium">{label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {user?.role === 'admin' && (
            <div className="pt-2 border-t border-[#292F29]">
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                title={collapsed ? 'Admin Panel' : ''}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-[#171C17] text-white border border-[#B6FF00]/35 font-semibold'
                    : 'text-[#B6FF00] hover:bg-[#B6FF00]/10 border border-transparent hover:border-[#B6FF00]/35'
                } ${collapsed ? 'md:justify-center md:px-0' : ''}`}
              >
                <Shield size={17} className="shrink-0 text-[#B6FF00]" />
                {(!collapsed || mobileOpen) && <span className="text-xs font-bold uppercase tracking-wider">Admin Panel</span>}
              </Link>
            </div>
          )}
        </nav>

        {/* Bottom System Links + Athlete Card */}
        <div className="border-t border-[#292F29] py-3 px-2.5 space-y-1">
          {bottomItems.map(({ icon: Icon, label, href }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                to={href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? label : ''}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                  active
                    ? 'bg-[#171C17] text-white border border-[#B6FF00]/35 font-semibold'
                    : 'text-[#A1A1AA] hover:bg-[#171C17]/60 hover:text-white border border-transparent'
                } ${collapsed ? 'md:justify-center md:px-0' : ''}`}
              >
                <Icon size={16} className={`shrink-0 ${active ? 'text-[#B6FF00]' : 'text-[#71717A]'}`} />
                {(!collapsed || mobileOpen) && <span className="text-xs font-medium">{label}</span>}
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            title={collapsed ? 'Sign Out' : ''}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-colors text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 cursor-pointer ${
              collapsed ? 'md:justify-center md:px-0' : ''
            }`}
          >
            <LogOut size={16} className="shrink-0" />
            {(!collapsed || mobileOpen) && <span className="text-xs font-medium">Sign Out</span>}
          </button>

          {(!collapsed || mobileOpen) && user && (
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center gap-3 p-2.5 rounded-xl bg-[#171C17] border border-[#292F29] hover:border-[#B6FF00] hover:shadow-[0_0_20px_rgba(182,255,0,0.25)] transition-all"
            >
              <div className="w-8 h-8 rounded-lg gradient-lime-pure flex items-center justify-center text-[#080A08] font-space-grotesk font-bold text-xs shrink-0">
                {user.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-white text-xs font-bold truncate">{user.name || 'Athlete'}</p>
                <p className="text-[#A1A1AA] text-[10px] truncate">{user.fitnessLevel || 'Member'}</p>
              </div>
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
