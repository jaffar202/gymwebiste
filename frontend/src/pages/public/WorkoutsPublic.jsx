import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import { StaggerGrid, StaggerItem } from '../../components/ui/Motion.jsx';
import { Dumbbell, Activity, Zap, Award, Flame, Heart, ArrowRight } from 'lucide-react';

const categories = [
  {
    name: 'Strength Training',
    category: 'Strength',
    tag: 'HYPERTROPHY & POWER',
    icon: Dumbbell,
    desc: 'Heavy compound lifts, targeted isolation work, progressive overload mechanics, and 1RM tracking.',
    stats: '150+ Exercises · All Muscle Groups',
    image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'High Intensity Interval Training',
    category: 'HIIT',
    tag: 'METABOLIC CONDITIONING',
    icon: Zap,
    desc: 'Explosive interval circuits engineered for cardiovascular output and post-workout expenditure.',
    stats: 'Tabata · EMOM · AMRAP Protocols',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Endurance & Cardio',
    category: 'Cardio',
    tag: 'STAMINA & VO2 MAX',
    icon: Activity,
    desc: 'Zone-based cardiovascular conditioning, pacing benchmarks, and distance tracking.',
    stats: 'Running · Cycling · Rowing',
    image: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Flexibility & Mobility',
    category: 'Flexibility',
    tag: 'RECOVERY & LONGEVITY',
    icon: Award,
    desc: 'Joint decompression, dynamic flow routines, and postural maintenance drills.',
    stats: 'Mobility · Flow · Decompression',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Full Body Conditioning',
    category: 'Strength',
    tag: 'FUNCTIONAL POWER',
    icon: Flame,
    desc: 'Multi-joint functional sessions combining kettlebell complexes, calisthenics, and carries.',
    stats: 'Functional Strength · Core Control',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Cardiorespiratory Health',
    category: 'Endurance',
    tag: 'VITALITY & AEROBIC BASE',
    icon: Heart,
    desc: 'Structured Zone 2 aerobic sessions to build heart capacity and recovery endurance.',
    stats: 'Steady State · Recovery Sessions',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80'
  }
];

const filters = ['All', 'Strength', 'HIIT', 'Cardio', 'Flexibility', 'Endurance'];

export default function WorkoutsPublic() {
  const [selected, setSelected] = useState('All');

  const visible = selected === 'All'
    ? categories
    : categories.filter((c) => c.category === selected);

  return (
    <div className="min-h-screen bg-[#080A08] text-white selection:bg-[#B6FF00] selection:text-[#080A08] flex flex-col">
      <Navbar />
      <main className="relative z-10 flex-1 pt-36 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 animate-page-enter">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="lime-accent-line" />
                <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00]">
                  Training Disciplines
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-space-grotesk font-extrabold tracking-tight text-white mb-4">
                TRAIN WITH <span className="lime-gradient-text">PURPOSE.</span>
              </h1>
              <p className="text-[#A1A1AA] text-base sm:text-lg leading-relaxed">
                Structured modalities engineered for strength athletes, runners, and everyday high performers.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSelected(f)}
                  className={`px-4 py-2 rounded-xl text-xs font-space-grotesk font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    selected === f
                      ? 'bg-[#B6FF00] text-[#080A08] font-bold shadow-[0_0_22px_rgba(182,255,0,0.25)]'
                      : 'bg-[#111411] border border-[#292F29] text-[#A1A1AA] hover:text-white hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.2)]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <StaggerGrid key={selected} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <StaggerItem key={`${cat.name}-${i}`}>
                  <div className="obsidian-card overflow-hidden group flex flex-col h-full hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.25)]">
                    <div className="keep-dark h-52 overflow-hidden relative bg-[#171C17]">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300 opacity-85 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111411] via-[#111411]/25 to-transparent" />
                      <span className="absolute top-4 left-4 px-3 py-1 bg-[#111411]/90 rounded-md border border-[#292F29] text-[10px] font-bold text-[#B6FF00] tracking-[0.14em] uppercase">
                        {cat.tag}
                      </span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2.5 mb-3">
                          <Icon size={18} className="text-[#B6FF00] shrink-0" />
                          <h3 className="font-space-grotesk font-bold text-lg text-white">{cat.name}</h3>
                        </div>
                        <p className="text-[#A1A1AA] text-xs leading-relaxed mb-5">{cat.desc}</p>
                      </div>
                      <div className="border-t border-[#292F29] pt-4 flex items-center justify-between text-xs text-[#71717A]">
                        <span>{cat.stats}</span>
                        <Link
                          to="/register"
                          className="text-[#B6FF00] hover:text-white font-bold inline-flex items-center gap-1 transition-colors"
                        >
                          Start <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </main>
      <Footer />
    </div>
  );
}
