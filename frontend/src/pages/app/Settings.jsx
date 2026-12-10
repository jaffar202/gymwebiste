import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import ThemeToggle from '../../components/ThemeToggle.jsx';
import { Bell, Eye, ShieldAlert, LogOut } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';

function Toggle({ value, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={label}
      onClick={onChange}
      className={`relative w-11 h-6 rounded-full transition-all duration-200 shrink-0 cursor-pointer ${
        value
          ? 'bg-[#B6FF00] shadow-[0_0_14px_rgba(182,255,0,0.28)]'
          : 'bg-[#292F29] hover:bg-[#3A423A]'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-transform duration-200 shadow-sm ${
          value ? 'translate-x-5' : 'translate-x-0'
        }`}
        style={{ backgroundColor: value ? '#080A08' : '#FFFFFF' }}
      />
    </button>
  );
}

export default function Settings() {
  const { logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const toast = useToast();

  const [prefs, setPrefs] = useState({
    workoutReminders: true,
    mealAlerts: true,
    weeklyProgressEmail: true,
    achievementBadges: true,
    metricUnits: true,
  });

  const toggle = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    toast.info('Preferences auto-saved.');
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  return (
    <AppLayout
      title="Settings"
      subtitle="Configure workout reminders, measurement units, and active session security."
    >
      <div className="space-y-6 max-w-4xl">
        {/* Notification Preferences */}
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-4 mb-2 border-b border-[#292F29]">
            <div className="w-9 h-9 rounded-xl bg-[#111411] border border-[#292F29] text-[#B6FF00] flex items-center justify-center">
              <Bell size={17} />
            </div>
            <div>
              <h3 className="font-space-grotesk font-bold text-white text-base">Notification Preferences</h3>
              <p className="text-xs text-[#A1A1AA]">Control scheduled workout, nutrition, and milestone alerts.</p>
            </div>
          </div>

          <div className="divide-y divide-[#292F29]">
            {[
              {
                key: 'workoutReminders',
                title: 'Workout Reminders',
                sub: 'Notify 30 minutes before scheduled training sessions',
              },
              {
                key: 'mealAlerts',
                title: 'Meal & Nutrition Alerts',
                sub: 'Prompt to log daily macronutrients and caloric targets',
              },
              {
                key: 'weeklyProgressEmail',
                title: 'Weekly Progress Report',
                sub: 'Receive weekly training volume and biometric overview digest',
              },
              {
                key: 'achievementBadges',
                title: 'Achievement Badges',
                sub: 'Celebrate personal records and completed milestone streaks',
              },
            ].map((item) => (
              <div key={item.key} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">{item.sub}</p>
                </div>
                <Toggle
                  value={prefs[item.key]}
                  onChange={() => toggle(item.key)}
                  label={item.title}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Measurement Units */}
        <div className="bg-[#111411] border border-[#292F29] rounded-2xl p-6 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] transition-all duration-200">
          <div className="flex items-center gap-3 pb-4 mb-2 border-b border-[#292F29]">
            <div className="w-9 h-9 rounded-xl bg-[#171C17] border border-[#292F29] text-[#A1A1AA] flex items-center justify-center">
              <Eye size={17} />
            </div>
            <div>
              <h3 className="font-space-grotesk font-bold text-white text-base">Measurement Units</h3>
              <p className="text-xs text-[#A1A1AA]">
                {prefs.metricUnits ? 'Using metric units (kg, cm)' : 'Using imperial units (lbs, in)'}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#292F29]">
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">Metric System (kg / cm)</p>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Toggle off to display load and tape measurements in imperial units
                </p>
              </div>
              <Toggle
                value={prefs.metricUnits}
                onChange={() => toggle('metricUnits')}
                label="Metric System"
              />
            </div>

            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">Interface Theme</p>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  {isDark ? 'Obsidian dark mode calibrated for low-light focus' : 'Clean editorial light mode calibrated for daylight clarity'}
                </p>
              </div>
              <ThemeToggle variant="pill" />
            </div>
          </div>
        </div>

        {/* Session & Security */}
        <div className="bg-[#111411] border border-red-500/35 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#292F29]">
            <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/35 text-red-400 flex items-center justify-center">
              <ShieldAlert size={17} />
            </div>
            <div>
              <h3 className="font-space-grotesk font-bold text-white text-base">Session &amp; Security</h3>
              <p className="text-xs text-[#A1A1AA]">Sign out of your FITTRACK PRO account on this device.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#A1A1AA] leading-relaxed max-w-lg">
              Ending your current session removes cached JWT authentication tokens from this browser immediately.
            </p>
            <Button type="button" variant="danger" onClick={handleSignOut} className="shrink-0">
              <LogOut size={14} /> Sign Out
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
