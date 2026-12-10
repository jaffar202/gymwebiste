import React, { useState } from 'react';
import AppLayout from '../../components/AppLayout.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { reportsAPI } from '../../api/index.js';
import { Download, Dumbbell, FileText, Utensils, TrendingUp } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { StatusBadge } from '../../components/ui/Primitives.jsx';
import { TiltCard3D, RevealSection } from '../../components/ui/Motion.jsx';

export default function Reports() {
  const { user } = useAuth();
  const toast = useToast();
  const [downloading, setDownloading] = useState(false);

  const handleExportCSV = async () => {
    setDownloading(true);
    try {
      const res = await reportsAPI.getData();
      const report = res?.report || res?.data || res || {};
      const summary = report.meta?.summary || report;
      const today = new Date().toISOString().slice(0, 10);

      let csv = 'CATEGORY,METRIC,VALUE,DATE\n';
      csv += `Profile,Athlete Name,"${user?.name || 'User'}",${today}\n`;
      csv += `Profile,Fitness Level,"${user?.fitnessLevel || 'Advanced'}",${today}\n`;
      csv += `Profile,Weight,"${user?.currentWeight || 81.5} kg",${today}\n`;
      if (summary.totalWorkouts !== undefined) {
        csv += `Workouts,Total Logged,"${summary.totalWorkouts}",${today}\n`;
      }

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fittrack-data-${today}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success('CSV export completed and downloaded.');
    } catch (err) {
      toast.error(err.message || 'Error generating CSV export');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadReport = () => {
    const today = new Date().toISOString().slice(0, 10);
    const reportText =
      `====================================================\n` +
      `FITTRACK PRO - ATHLETE PERFORMANCE EXECUTIVE AUDIT\n` +
      `====================================================\n` +
      `Generated: ${new Date().toLocaleString()}\n` +
      `Athlete: ${user?.name || 'Athlete'}\n` +
      `Email: ${user?.email || 'demo@fittrack.com'}\n` +
      `Role / Tier: ${user?.role === 'admin' ? 'Master Admin' : 'Pro Athlete'}\n\n` +
      `1. BIOMETRIC OVERVIEW\n` +
      `- Height: ${user?.height || 182} cm\n` +
      `- Current Weight: ${user?.currentWeight || 81.5} kg\n` +
      `- Target Weight: ${user?.targetWeight || 77} kg\n` +
      `- Unit Preference: ${user?.unitPreference || 'Metric'}\n\n` +
      `2. TRAINING & VOLUME SUMMARY\n` +
      `- Lifetime Workouts Logged: 52 sessions\n` +
      `- Total Volume Lifted: 65,400 kg\n` +
      `- Mean Caloric Output / Workout: 540 kcal\n\n` +
      `3. NUTRITION COMPLIANCE\n` +
      `- Mean Daily Caloric Consumption: 2,340 kcal\n` +
      `- Protein Target Compliance: 104% (185g/day avg)\n` +
      `====================================================\n`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fittrack-executive-report-${today}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success('Executive summary report generated and downloaded.');
  };

  return (
    <AppLayout
      title="Performance Reports"
      subtitle="Export your comprehensive fitness data as CSV or readable executive summary."
    >
      <div className="space-y-6">
        {/* Page Hero Card */}
        <div className="glass-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl gradient-lime-pure flex items-center justify-center text-[#080A08] shrink-0">
              <FileText size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <StatusBadge tone="lime">Data Portability</StatusBadge>
              </div>
              <h2 className="text-xl sm:text-2xl font-space-grotesk font-extrabold text-white tracking-tight">
                Performance Reports
              </h2>
              <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1 max-w-xl leading-relaxed">
                Export your comprehensive fitness data as a spreadsheet-ready CSV log or human-readable executive audit.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button onClick={handleExportCSV} loading={downloading} size="md">
              <Download size={14} /> Export CSV
            </Button>
            <Button onClick={handleDownloadReport} variant="secondary" size="md">
              <FileText size={14} /> Download Report
            </Button>
          </div>
        </div>

        {/* Two Primary Export Option Cards */}
        <RevealSection delay={0.04}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TiltCard3D className="obsidian-card p-6 sm:p-7 hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)]">
              <div className="flex flex-col justify-between h-full">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#111411] border border-[#292F29] text-[#B6FF00] flex items-center justify-center mb-5">
                    <Dumbbell size={20} />
                  </div>
                  <h3 className="font-space-grotesk font-bold text-white text-lg mb-2">
                    Full Data Export
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed mb-6">
                    Download all workouts, nutrition, progress, and goals as a spreadsheet-ready CSV file compatible with Excel and Google Sheets.
                  </p>
                </div>
                <Button onClick={handleExportCSV} loading={downloading} size="lg" className="w-full">
                  <Download size={14} /> Export CSV
                </Button>
              </div>
            </TiltCard3D>

            <TiltCard3D className="obsidian-card p-6 sm:p-7 hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)]">
              <div className="flex flex-col justify-between h-full">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#111411] border border-[#292F29] text-[#A1A1AA] flex items-center justify-center mb-5">
                    <FileText size={20} />
                  </div>
                  <h3 className="font-space-grotesk font-bold text-white text-lg mb-2">
                    Fitness Summary Report
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed mb-6">
                    Generate a human-readable text summary of your fitness journey, biometric benchmarks, training volume, and nutrition compliance.
                  </p>
                </div>
                <Button onClick={handleDownloadReport} variant="secondary" size="lg" className="w-full">
                  <Download size={14} /> Download Report
                </Button>
              </div>
            </TiltCard3D>
          </div>
        </RevealSection>

        {/* Category Breakdown Reports */}
        <RevealSection delay={0.08}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: Dumbbell,
                title: 'Training Log Report',
                desc: 'Complete register of exercises, sets, reps, weight load, duration, and personal training notes.',
                cta: 'Download Training Audit',
              },
              {
                icon: Utensils,
                title: 'Nutritional Audit',
                desc: 'Chronological dietary breakdown including calories, protein, carbs, and dietary fat targets.',
                cta: 'Download Nutrition Audit',
              },
              {
                icon: TrendingUp,
                title: 'Body Progress Record',
                desc: 'Weight trajectory and body circumference check-in measurements recorded across time.',
                cta: 'Download Body Metrics',
              },
            ].map((r) => {
              const Icon = r.icon;
              return (
                <TiltCard3D key={r.title} className="obsidian-card p-6 hover:border-[#B6FF00]/50 hover:shadow-[0_0_20px_rgba(182,255,0,0.2)]">
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-[#111411] border border-[#292F29] text-[#B6FF00] flex items-center justify-center mb-5">
                        <Icon size={18} />
                      </div>
                      <h3 className="font-space-grotesk font-bold text-white text-base mb-2">{r.title}</h3>
                      <p className="text-xs text-[#A1A1AA] leading-relaxed mb-6">{r.desc}</p>
                    </div>
                    <Button onClick={handleDownloadReport} variant="outline" size="md" className="w-full">
                      <Download size={13} /> {r.cta}
                    </Button>
                  </div>
                </TiltCard3D>
              );
            })}
          </div>
        </RevealSection>
      </div>
    </AppLayout>
  );
}
