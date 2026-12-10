import React from 'react';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/ui/Button.jsx';
import { RevealSection, StaggerGrid, StaggerItem } from '../../components/ui/Motion.jsx';
import {
  Dumbbell, Utensils, Target, TrendingUp, BarChart2, Bell, FileText,
  LayoutDashboard, Check, ArrowRight
} from 'lucide-react';

const featureList = [
  {
    num: '01',
    icon: Dumbbell,
    title: 'Smart Workout Tracking',
    desc: 'Log exercises, sets, reps, lifted tonnage, and session durations with precision across Strength, Cardio, HIIT, Flexibility, and Endurance.',
    perks: ['Exercise volume & tonnage logs', 'Duration & notes history', 'Category search & filtering']
  },
  {
    num: '02',
    icon: Utensils,
    title: 'Nutrition & Macro Monitor',
    desc: 'Record breakfast, lunch, dinner, and snacks with automated daily calorie budgets and protein, carb, and fat totals.',
    perks: ['Daily calorie ring compliance', 'Protein, carbs & fats breakdown', 'Chronological meal ledger']
  },
  {
    num: '03',
    icon: Target,
    title: 'Personal Fitness Goals',
    desc: 'Define measurable targets for workout frequency, body weight, or strength benchmarks with real-time progress completion.',
    perks: ['Dynamic completion percentages', 'Target deadline tracking', 'Achievement status indicators']
  },
  {
    num: '04',
    icon: TrendingUp,
    title: 'Body Progress & Measurements',
    desc: 'Track weight trajectories and circumference check-ins across chest, waist, arms, and hips cleanly over time.',
    perks: ['Historical weight trajectory', 'Check-in comparison deltas', 'Structured measurement table']
  },
  {
    num: '05',
    icon: BarChart2,
    title: 'Advanced Analytics',
    desc: 'Interactive vector visualizations for workout volume, daily caloric burn, weight curve trends, and discipline balance.',
    perks: ['Interactive hover tooltips', 'Period filters (7d / 30d / 90d)', 'Clarity across training blocks']
  },
  {
    num: '06',
    icon: LayoutDashboard,
    title: 'Unified Athlete Cockpit',
    desc: 'A distraction-free black command interface uniting live training metrics, daily nutrition, goals, and recent activity.',
    perks: ['Database-backed metrics', 'One-click workout & meal entry', 'Contextual header overview']
  },
  {
    num: '07',
    icon: Bell,
    title: 'Reminders & Alerts',
    desc: 'Monitor logged workouts, reached goals, and scheduled reminders inside an organized chronological feed.',
    perks: ['Unread & read filtering', 'Batch mark-as-read controls', 'Persistent alert history']
  },
  {
    num: '08',
    icon: FileText,
    title: 'Reports & CSV Export',
    desc: 'Download executive performance briefings or raw structured CSV training logs anytime with complete data portability.',
    perks: ['One-click CSV export', 'Executive text audit', 'Full athlete data ownership']
  }
];

export default function Features() {
  return (
    <div className="min-h-screen bg-[#080A08] text-white selection:bg-[#B6FF00] selection:text-[#080A08] flex flex-col">
      <Navbar />
      <main className="relative z-10 flex-1 pt-36 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-16 animate-page-enter">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="lime-accent-line" />
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00]">
                Platform Capabilities
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-space-grotesk font-extrabold tracking-tight text-white mb-5">
              EVERYTHING YOU NEED TO <span className="lime-gradient-text">PERFORM.</span>
            </h1>
            <p className="text-[#A1A1AA] text-base sm:text-lg leading-relaxed">
              FITTRACK PRO replaces cluttered spreadsheets and disconnected trackers with one cohesive, precision dark training platform.
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {featureList.map((f) => {
              const Icon = f.icon;
              return (
                <StaggerItem key={f.num}>
                  <div className="obsidian-card p-6 flex flex-col justify-between group h-full hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.25)]">
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <Icon size={19} className="text-[#B6FF00]" />
                        <span className="font-space-grotesk text-xs font-bold text-[#71717A]">
                          {f.num}
                        </span>
                      </div>
                      <h3 className="text-base font-space-grotesk font-bold text-white mb-2.5">{f.title}</h3>
                      <p className="text-[#A1A1AA] text-xs leading-relaxed mb-5">{f.desc}</p>
                    </div>
                    <div className="border-t border-[#292F29] pt-4 space-y-2">
                      {f.perks.map((p, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-[11px] text-[#A1A1AA]">
                          <Check size={13} className="text-[#B6FF00] shrink-0" />
                          <span>{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          <RevealSection className="mt-20">
            <div className="glass-card border-t-2 border-t-[#B6FF00] rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-space-grotesk font-extrabold text-white mb-2">
                  Ready to simplify your training?
                </h2>
                <p className="text-[#A1A1AA] text-sm max-w-xl">
                  Create your free account and start tracking workouts, meals, measurements, and milestones today.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button to="/register" size="lg">
                  Get Started <ArrowRight size={15} />
                </Button>
                <Button to="/login" variant="secondary" size="lg">
                  Sign In
                </Button>
              </div>
            </div>
          </RevealSection>
        </div>
      </main>
      <Footer />
    </div>
  );
}
