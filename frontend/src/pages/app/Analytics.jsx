import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { analyticsAPI } from '../../api/index.js';
import { BarChart2, Dumbbell, Clock, Flame } from 'lucide-react';
import { StatCard, SkeletonGrid, SkeletonRows, StatusBadge } from '../../components/ui/Primitives.jsx';
import {
  PerformanceBarChart, PerformanceLineChart, MacroDonutChart
} from '../../components/ui/Charts.jsx';
import { RevealSection } from '../../components/ui/Motion.jsx';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [timeRange, setTimeRange] = useState('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsAPI
      .getDashboard(`?range=${timeRange}`)
      .then((res) => setData(res?.data || res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [timeRange]);

  const weekly = Array.isArray(data?.weeklyActivity) && data.weeklyActivity.length > 0
    ? data.weeklyActivity
    : null;

  const workoutVolumeData = weekly
    ? weekly.map((d) => ({
        name: d.day || d.date,
        volume: d.duration ? d.duration * 250 : (d.workouts || 0) * 3200,
      }))
    : [
        { name: 'W1', volume: 14500 },
        { name: 'W2', volume: 16800 },
        { name: 'W3', volume: 15900 },
        { name: 'W4', volume: 18200 },
      ];

  const calorieBurnTrend = weekly
    ? weekly.map((d) => ({
        name: d.day || d.date,
        burn: d.caloriesBurned || 0,
      }))
    : [
        { name: 'W1', burn: 2400 },
        { name: 'W2', burn: 2800 },
        { name: 'W3', burn: 2600 },
        { name: 'W4', burn: 3100 },
      ];

  const summary = data?.summary || data || {};
  const totalWorkouts = summary?.totalWorkouts ?? workoutVolumeData.reduce((s, x) => s + (x.volume > 0 ? 1 : 0), 0);
  const avgDuration = weekly
    ? (() => {
        const activeDays = weekly.filter((d) => (d.duration || 0) > 0);
        if (activeDays.length === 0) return 54.2;
        return (activeDays.reduce((s, d) => s + d.duration, 0) / activeDays.length).toFixed(1);
      })()
    : 54.2;
  const totalCaloriesBurned =
    summary?.totalCaloriesBurned ??
    calorieBurnTrend.reduce((s, d) => s + (Number(d.burn) || 0), 0);

  const rawMacros = data?.macros || {};
  const proteinG = Number(rawMacros.totalProtein ?? rawMacros.protein) || 165;
  const carbsG = Number(rawMacros.totalCarbs ?? rawMacros.carbs) || 240;
  const fatsG = Number(rawMacros.totalFats ?? rawMacros.fats) || 72;
  const macroTotalG = proteinG + carbsG + fatsG || 1;

  const macroDistribution = [
    { name: 'Protein', value: proteinG, fill: '#B6FF00' },
    { name: 'Carbs', value: carbsG, fill: '#8ED600' },
    { name: 'Fats', value: fatsG, fill: '#4B554B' },
  ];

  const palette = ['#B6FF00', '#8ED600', '#D9FF66', '#4B554B', '#292F29'];
  const rawCats = data?.categoryDistribution;
  const totalCatCount = rawCats ? rawCats.reduce((sum, c) => sum + (c.count || 0), 0) : 0;

  const categoryDistribution =
    rawCats && totalCatCount > 0
      ? rawCats
          .filter((c) => c.count > 0)
          .map((c, idx) => ({
            name: c.name,
            value: Math.round((c.count / totalCatCount) * 100),
            fill: palette[idx % palette.length],
          }))
      : [
          { name: 'Strength', value: 45, fill: '#B6FF00' },
          { name: 'HIIT', value: 25, fill: '#8ED600' },
          { name: 'Cardio', value: 20, fill: '#D9FF66' },
          { name: 'Flexibility', value: 10, fill: '#4B554B' },
        ];

  return (
    <AppLayout
      title="Performance Analytics"
      subtitle="Training volume, metabolic expenditure, and macronutrient distribution."
    >
      <div className="space-y-6">
        {/* Period Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card rounded-2xl p-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#111411] border border-[#292F29] text-[#B6FF00] flex items-center justify-center">
              <BarChart2 size={16} />
            </div>
            <div>
              <span className="font-space-grotesk font-bold text-white text-sm block">Telemetry Window</span>
              <span className="text-[11px] text-[#A1A1AA]">Filter training and nutrition curves by range</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-[#111411] border border-[#292F29] p-1 rounded-xl self-start sm:self-auto">
            {['7d', '30d', '90d', '1y'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setTimeRange(r)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  timeRange === r
                    ? 'bg-[#B6FF00] text-[#080A08] shadow-[0_0_16px_rgba(182,255,0,0.25)]'
                    : 'text-[#A1A1AA] hover:text-white hover:bg-[#171C17]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Metric Cards */}
        {loading ? (
          <SkeletonGrid count={3} cols="grid-cols-1 md:grid-cols-3" height="h-32" />
        ) : (
          <RevealSection delay={0.04}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <StatCard
                label="Total Workouts"
                value={totalWorkouts}
                sub={`Active window (${timeRange})`}
                icon={Dumbbell}
                accent
              />
              <StatCard
                label="Avg Duration"
                value={avgDuration}
                unit="mins"
                sub="Consistent session pacing"
                icon={Clock}
              />
              <StatCard
                label="Calories Burned"
                value={Number(totalCaloriesBurned).toLocaleString()}
                unit="kcal"
                sub="Estimated metabolic expenditure"
                icon={Flame}
                accent
              />
            </div>
          </RevealSection>
        )}

        {/* Primary Charts Row */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#111411] border border-[#292F29] rounded-2xl p-6">
              <SkeletonRows count={3} />
            </div>
            <div className="bg-[#111411] border border-[#292F29] rounded-2xl p-6">
              <SkeletonRows count={3} />
            </div>
          </div>
        ) : (
          <>
            <RevealSection delay={0.08}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Volume Chart */}
                <div className="bg-[#111411] border border-[#292F29] hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] transition-all duration-200 rounded-2xl p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#292F29]">
                    <div>
                      <h3 className="font-space-grotesk font-bold text-white text-base">Training Volume</h3>
                      <p className="text-xs text-[#A1A1AA]">Estimated sets × reps × load</p>
                    </div>
                    <StatusBadge tone="lime">kg</StatusBadge>
                  </div>
                  <div className="h-60">
                    <PerformanceBarChart
                      data={workoutVolumeData}
                      xKey="name"
                      yKey="volume"
                      unit="kg"
                      height={220}
                    />
                  </div>
                </div>

                {/* Calorie Burn Trend */}
                <div className="bg-[#111411] border border-[#292F29] hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] transition-all duration-200 rounded-2xl p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#292F29]">
                    <div>
                      <h3 className="font-space-grotesk font-bold text-white text-base">Calorie Burn Trend</h3>
                      <p className="text-xs text-[#A1A1AA]">Daily session caloric output</p>
                    </div>
                    <StatusBadge tone="neutral">kcal</StatusBadge>
                  </div>
                  <div className="h-60">
                    <PerformanceLineChart
                      data={calorieBurnTrend}
                      xKey="name"
                      yKey="burn"
                      unit="kcal"
                      height={220}
                    />
                  </div>
                </div>
              </div>
            </RevealSection>

            {/* Donut Breakdown Row */}
            <RevealSection delay={0.12}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Macro Distribution */}
                <div className="bg-[#111411] border border-[#292F29] hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] transition-all duration-200 rounded-2xl p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#292F29]">
                    <div>
                      <h3 className="font-space-grotesk font-bold text-white text-base">Macro Distribution</h3>
                      <p className="text-xs text-[#A1A1AA]">Protein, carbohydrate, and fat ratio</p>
                    </div>
                    <StatusBadge tone="neutral">{macroTotalG}g total</StatusBadge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-6">
                    <div className="h-52">
                      <MacroDonutChart
                        data={macroDistribution}
                        centerValue={`${macroTotalG}g`}
                        centerLabel="Macros"
                      />
                    </div>
                    <div className="space-y-4">
                      {macroDistribution.map((m) => {
                        const pct = Math.round((m.value / macroTotalG) * 100);
                        return (
                          <div key={m.name}>
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="text-white font-semibold flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.fill }} />
                                {m.name}
                              </span>
                              <span className="font-space-grotesk font-bold text-white counter">
                                {m.value}g <span className="text-[#A1A1AA] font-normal">({pct}%)</span>
                              </span>
                            </div>
                            <div className="macro-bar">
                              <div className="macro-bar-fill" style={{ width: `${pct}%`, backgroundColor: m.fill }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Training Discipline Allocation */}
                <div className="bg-[#111411] border border-[#292F29] hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)] transition-all duration-200 rounded-2xl p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#292F29]">
                    <div>
                      <h3 className="font-space-grotesk font-bold text-white text-base">Modality Allocation</h3>
                      <p className="text-xs text-[#A1A1AA]">Share across training disciplines</p>
                    </div>
                    <StatusBadge tone="lime">{categoryDistribution.length} Types</StatusBadge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-6">
                    <div className="h-52">
                      <MacroDonutChart
                        data={categoryDistribution}
                        centerValue={`${categoryDistribution[0]?.value ?? 0}%`}
                        centerLabel={categoryDistribution[0]?.name || 'Focus'}
                      />
                    </div>
                    <div className="space-y-4">
                      {categoryDistribution.map((cat) => (
                        <div key={cat.name}>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-white font-semibold flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.fill }} />
                              {cat.name}
                            </span>
                            <span className="font-space-grotesk font-bold text-white counter">{cat.value}%</span>
                          </div>
                          <div className="macro-bar">
                            <div className="macro-bar-fill" style={{ width: `${cat.value}%`, backgroundColor: cat.fill }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </RevealSection>
          </>
        )}
      </div>
    </AppLayout>
  );
}
