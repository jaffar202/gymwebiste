import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { analyticsAPI, workoutsAPI, nutritionAPI, notificationsAPI } from '../../api/index.js';
import {
  Dumbbell, Flame, Scale, Target, Bell, Plus, ArrowUpRight
} from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { StatCard, SkeletonGrid, SkeletonRows } from '../../components/ui/Primitives.jsx';
import { PerformanceBarChart, CircularProgressRing } from '../../components/ui/Charts.jsx';
import { RevealSection } from '../../components/ui/Motion.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [nutritionToday, setNutritionToday] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [aRes, wRes, nRes, notifRes] = await Promise.allSettled([
          analyticsAPI.getDashboard(),
          workoutsAPI.getAll('?limit=5'),
          nutritionAPI.getDailySummary(new Date().toISOString().slice(0, 10)),
          notificationsAPI.getAll()
        ]);

        if (aRes.status === 'fulfilled') {
          setAnalytics(aRes.value?.data || aRes.value);
        }
        if (wRes.status === 'fulfilled') {
          const wVal = wRes.value;
          setWorkouts(Array.isArray(wVal?.workouts) ? wVal.workouts : Array.isArray(wVal?.data) ? wVal.data : Array.isArray(wVal) ? wVal : []);
        }
        if (nRes.status === 'fulfilled') {
          setNutritionToday(nRes.value?.summary || nRes.value?.data || nRes.value);
        }
        if (notifRes.status === 'fulfilled') {
          const nVal = notifRes.value;
          setNotifications(Array.isArray(nVal?.notifications) ? nVal.notifications : Array.isArray(nVal?.data) ? nVal.data : Array.isArray(nVal) ? nVal : []);
        }
      } catch (e) {
        console.error('Dashboard load error:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const summaryStats = analytics?.summary || analytics || {};

  const weeklyActivity = (analytics?.weeklyActivity && analytics.weeklyActivity.length > 0)
    ? analytics.weeklyActivity
    : [
        { day: 'Mon', workouts: 2, calories: 520 },
        { day: 'Tue', workouts: 1, calories: 410 },
        { day: 'Wed', workouts: 3, calories: 780 },
        { day: 'Thu', workouts: 0, calories: 150 },
        { day: 'Fri', workouts: 2, calories: 620 },
        { day: 'Sat', workouts: 4, calories: 950 },
        { day: 'Sun', workouts: 1, calories: 340 }
      ];

  const totalCalories = nutritionToday?.totalCalories ?? 1820;
  const targetCalories = nutritionToday?.targetCalories || 2400;
  const proteinVal = nutritionToday?.totalProtein ?? nutritionToday?.macros?.protein ?? analytics?.macros?.totalProtein ?? 140;
  const carbsVal = nutritionToday?.totalCarbs ?? nutritionToday?.macros?.carbs ?? analytics?.macros?.totalCarbs ?? 210;
  const fatsVal = nutritionToday?.totalFats ?? nutritionToday?.macros?.fats ?? analytics?.macros?.totalFats ?? 55;

  const macroBreakdown = [
    { label: 'Protein', val: proteinVal, target: 185, color: '#B6FF00', gradient: 'linear-gradient(90deg, #8ED600 0%, #B6FF00 100%)' },
    { label: 'Carbs', val: carbsVal, target: 250, color: '#8ED600' },
    { label: 'Fats', val: fatsVal, target: 65, color: '#A1A1AA' },
  ];

  return (
    <AppLayout
      title={`Welcome back, ${user?.name || 'Athlete'}`}
      subtitle="Live training telemetry, daily fuel balance, and milestone progress."
    >
      <div className="space-y-6">
        {/* Athlete Command Strip */}
        <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl gradient-lime-pure flex items-center justify-center font-space-grotesk font-extrabold text-lg text-[#080A08] shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <p className="font-space-grotesk font-bold text-white text-base">
                  {user?.fitnessLevel || 'Elite'} Protocol
                </p>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider badge-lime">
                  Active
                </span>
              </div>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Target Weight: <span className="text-white font-semibold counter">{user?.targetWeight || 75} kg</span> · Unit System: <span className="capitalize">{user?.unitPreference || 'Metric'}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button to="/my-workouts" size="md">
              <Plus size={14} /> Log Workout
            </Button>
            <Button to="/nutrition" variant="secondary" size="md">
              <Plus size={14} /> Log Meal
            </Button>
          </div>
        </div>

        {/* 4 Metric KPI Cards */}
        {loading ? (
          <SkeletonGrid count={4} height="h-36" />
        ) : (
          <RevealSection delay={0.04}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                label="Total Workouts"
                value={summaryStats?.totalWorkouts ?? (workouts?.length || 0)}
                sub="Logged training sessions"
                icon={Dumbbell}
                accent
              />
              <StatCard
                label="Calories Burned"
                value={Number(summaryStats?.totalCaloriesBurned ?? 0).toLocaleString()}
                unit="kcal"
                sub="Active session output"
                icon={Flame}
              />
              <StatCard
                label="Current Weight"
                value={summaryStats?.currentWeight || user?.currentWeight || 81.5}
                unit="kg"
                sub={`Target: ${user?.targetWeight || 77} kg`}
                icon={Scale}
              />
              <StatCard
                label="Active Goals"
                value={summaryStats?.activeGoals ?? 0}
                sub="Tracked milestones"
                icon={Target}
                accent
              />
            </div>
          </RevealSection>
        )}

        {/* Charts Row */}
        <RevealSection delay={0.08}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Weekly Activity Bar Chart */}
            <div className="lg:col-span-8 glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#292F29]">
                <div>
                  <h3 className="font-space-grotesk font-bold text-white text-base">Weekly Workout Activity</h3>
                  <p className="text-xs text-[#71717A]">Hover any column for daily breakdown</p>
                </div>
                <Link
                  to="/analytics"
                  className="text-xs text-[#B6FF00] font-bold uppercase tracking-wider hover:text-white flex items-center gap-1 transition-colors"
                >
                  Full Analytics <ArrowUpRight size={14} />
                </Link>
              </div>
              <div className="h-60">
                <PerformanceBarChart data={weeklyActivity} xKey="day" yKey="workouts" unit="sessions" height={220} />
              </div>
            </div>

            {/* Daily Fuel & Macros Card */}
            <div className="lg:col-span-4 glass-card rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-[#292F29]">
                  <h3 className="font-space-grotesk font-bold text-white text-base">Daily Fuel</h3>
                  <Link to="/nutrition" className="text-[11px] font-bold uppercase tracking-wider text-[#B6FF00] hover:underline">
                    Nutrition &rarr;
                  </Link>
                </div>

                <div className="flex items-center justify-center py-2">
                  <CircularProgressRing
                    value={totalCalories}
                    max={targetCalories}
                    size={132}
                    strokeWidth={10}
                    label={`${totalCalories}`}
                    sub={`/ ${targetCalories} kcal`}
                  />
                </div>
              </div>

              <div className="border-t border-[#292F29] pt-4 space-y-3 mt-4">
                {macroBreakdown.map((m) => {
                  const barPct = Math.min(100, Math.round((m.val / m.target) * 100));
                  return (
                    <div key={m.label}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[#A1A1AA] font-medium">{m.label}</span>
                        <span className="font-space-grotesk font-bold text-white counter">
                          {m.val}g <span className="text-[#71717A] font-normal">/ {m.target}g</span>
                        </span>
                      </div>
                      <div className="macro-bar">
                        <div className="macro-bar-fill" style={{ width: `${barPct}%`, background: m.gradient || m.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Bottom Section: Recent Workouts & Notifications */}
        <RevealSection delay={0.12}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#292F29]">
                <h3 className="font-space-grotesk font-bold text-white text-base">Recent Training Sessions</h3>
                <Link to="/my-workouts" className="text-xs text-[#B6FF00] font-bold uppercase tracking-wider hover:underline">
                  View All
                </Link>
              </div>

              {loading ? (
                <SkeletonRows count={3} />
              ) : workouts && workouts.length > 0 ? (
                <div className="space-y-3">
                  {workouts.slice(0, 4).map((w, idx) => (
                    <div
                      key={w._id || idx}
                      className="bg-[#171C17] border border-[#292F29] hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] rounded-xl p-4 flex items-center justify-between gap-4 transition-all"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#111411] border border-[#292F29] text-[#B6FF00] flex items-center justify-center shrink-0">
                          <Dumbbell size={16} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-space-grotesk font-bold text-white text-sm truncate">
                            {w.workoutName || w.exerciseName || 'Strength Session'}
                          </h4>
                          <p className="text-xs text-[#A1A1AA] truncate">
                            {w.category || 'Strength'} · {w.sets || 3} sets × {w.repetitions || 10} reps {w.weight ? `@ ${w.weight}kg` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-space-grotesk font-bold text-white block counter">{w.duration || 45} min</span>
                        <span className="text-[11px] text-[#71717A]">
                          {w.workoutDate ? new Date(w.workoutDate).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-[#71717A] text-xs">
                  No workouts recorded yet. Click &ldquo;Log Workout&rdquo; above to begin.
                </div>
              )}
            </div>

            <div className="lg:col-span-4 glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#292F29]">
                <h3 className="font-space-grotesk font-bold text-white text-base">Alerts Feed</h3>
                <Link to="/notifications" className="text-xs text-[#A1A1AA] hover:text-[#B6FF00] font-semibold transition-colors">
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {loading ? (
                  <SkeletonRows count={3} />
                ) : notifications && notifications.length > 0 ? (
                  notifications.slice(0, 3).map((n, idx) => {
                    const isRead = Boolean(n.read ?? n.isRead);
                    return (
                      <div
                        key={n._id || idx}
                        className={`bg-[#171C17] border border-[#292F29] hover:border-[#B6FF00]/50 rounded-xl p-3.5 transition-colors ${!isRead ? 'border-l-2 border-l-[#B6FF00]' : ''}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <Bell size={14} className="text-[#B6FF00] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <h5 className="font-semibold text-white text-xs mb-1 truncate">{n.title}</h5>
                            <p className="text-[11px] text-[#A1A1AA] leading-relaxed line-clamp-2">{n.message}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-10 text-[#71717A] text-xs">
                    All alerts reviewed.
                  </div>
                )}
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </AppLayout>
  );
}
