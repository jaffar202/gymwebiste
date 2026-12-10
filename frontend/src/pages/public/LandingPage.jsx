import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Dumbbell, Apple, Target, TrendingUp, BarChart2, LayoutDashboard,
  Bell, FileText, ChevronDown, ArrowRight, ShieldCheck
} from 'lucide-react';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/ui/Button.jsx';
import { SectionHeading } from '../../components/ui/Primitives.jsx';
import { PerformanceBarChart, MacroDonutChart } from '../../components/ui/Charts.jsx';
import { RevealSection, StaggerGrid, StaggerItem } from '../../components/ui/Motion.jsx';

const HERO_VIDEO_SRC = '/video/hero_section_video.mp4';
const HERO_POSTER_SRC = '/images/hero-video-poster.jpg';

const analyticsRanges = {
  '7d': [
    { day: 'Mon', workouts: 3, calories: 620 },
    { day: 'Tue', workouts: 5, calories: 840 },
    { day: 'Wed', workouts: 2, calories: 450 },
    { day: 'Thu', workouts: 7, calories: 960 },
    { day: 'Fri', workouts: 4, calories: 720 },
    { day: 'Sat', workouts: 8, calories: 1150 },
    { day: 'Sun', workouts: 6, calories: 880 },
  ],
  '30d': [
    { day: 'Wk 1', workouts: 18, calories: 4200 },
    { day: 'Wk 2', workouts: 22, calories: 5100 },
    { day: 'Wk 3', workouts: 25, calories: 5640 },
    { day: 'Wk 4', workouts: 31, calories: 6820 },
  ],
};

const previewMacros = [
  { name: 'Protein', value: 185, fill: '#B6FF00' },
  { name: 'Carbs', value: 230, fill: '#8ED600' },
  { name: 'Fats', value: 62, fill: '#52525B' },
];

const coreCapabilities = [
  { num: '03', icon: Target, title: 'Personal Fitness Goals', desc: 'Set measurable weight, lifting, and weekly consistency targets with automated completion percentage progress.' },
  { num: '04', icon: TrendingUp, title: 'Body Progress Metrics', desc: 'Record body weight alongside chest, waist, arm, and hip measurements to detect plateaus early.' },
  { num: '05', icon: BarChart2, title: 'Performance Analytics', desc: 'Interactive volume load, metabolic expenditure, and workout modality trends across custom horizons.' },
  { num: '06', icon: LayoutDashboard, title: 'Unified Athlete Hub', desc: 'A calm dark cockpit combining live workouts, calorie compliance, goals, and reminders in one view.' },
  { num: '07', icon: Bell, title: 'Milestones & Alerts', desc: 'Timely session check-ins and threshold notifications keeping daily execution locked in.' },
  { num: '08', icon: FileText, title: 'Reports & CSV Export', desc: 'Own every byte of your effort with instant structured summaries and downloadable spreadsheet exports.' },
];

const workoutDisciplines = [
  {
    id: 'strength',
    num: '01',
    name: 'Strength & Hypertrophy',
    tag: 'COMPOUND LIFTS',
    exercises: '120+ Movements',
    focus: 'Tonnage · 1RM Tracking',
    image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1000&q=85',
    desc: 'Structured progressive overload blocks tracking heavy barbell compounds, isolated accessory sets, and cumulative weekly tonnage.'
  },
  {
    id: 'hiit',
    num: '02',
    name: 'Metabolic Conditioning',
    tag: 'HIIT PROTOCOLS',
    exercises: '45 Interval Circuits',
    focus: 'Anaerobic Output · Power',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1000&q=85',
    desc: 'High-density interval protocols crafted to elevate threshold capacity, caloric burn density, and explosive athletic stamina.'
  },
  {
    id: 'endurance',
    num: '03',
    name: 'Endurance & Aerobic Base',
    tag: 'VO2 MAX CONDITIONING',
    exercises: 'Zone 2 / Zone 5 Splits',
    focus: 'Pacing · Recovery Index',
    image: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=1000&q=85',
    desc: 'Paced aerobic volume tracking across road, ergometer, and tempo runs calibrated for sustained cardiovascular capacity.'
  },
  {
    id: 'mobility',
    num: '04',
    name: 'Flexibility & Mobility',
    tag: 'RECOVERY ARCHITECTURE',
    exercises: '60+ Joint Drills',
    focus: 'Range · Decompression',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=85',
    desc: 'Dedicated dynamic decompression and end-range joint conditioning built to sustain heavy training blocks injury-free.'
  },
  {
    id: 'functional',
    num: '05',
    name: 'Full Body Conditioning',
    tag: 'FUNCTIONAL ATHLETICISM',
    exercises: '75+ Complexes',
    focus: 'Stability · Work Capacity',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85',
    desc: 'Multi-planar functional circuits blending loaded carries, kettlebell ballistics, and bodyweight mastery.'
  },
  {
    id: 'longevity',
    num: '06',
    name: 'Longevity & Vitality',
    tag: 'SUSTAINABLE DISCIPLINE',
    exercises: 'Daily Habits',
    focus: 'Consistency · Readiness',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=85',
    desc: 'Repeatable daily training routines engineered for lifelong strength retention, low stress load, and clean energy balance.'
  }
];

const workflowSteps = [
  { n: '01', title: 'Create Profile', desc: 'Initialize your account, biometric baseline, and preferred metric or imperial units in 30 seconds.' },
  { n: '02', title: 'Define Targets', desc: 'Set strength milestones, body composition goals, and daily protein/calorie targets.' },
  { n: '03', title: 'Execute & Log', desc: 'Record sessions, exercises, meals, and periodic body check-ins inside one clean system.' },
  { n: '04', title: 'Analyze Output', desc: 'Inspect trend curves, spot plateaus early, and export clean CSV or executive audit logs.' },
];

const testimonials = [
  {
    initials: 'MS',
    name: 'Marcus Sterling',
    role: 'Competitive Strength Athlete',
    metric: '185 kg Deadlift PR · 100% Block Compliance',
    text: 'FITTRACK PRO replaced three bloated spreadsheets and cluttered fitness apps. Logging heavy compound work and verifying daily protein takes seconds — calm, dark, and laser focused.'
  },
  {
    initials: 'SJ',
    name: 'Sarah Jenkins',
    role: 'Head Strength Coach',
    text: 'Every metric sits right where it belongs with zero social distractions. Athletes stay disciplined on tonnage progression and daily fuel.'
  },
  {
    initials: 'AV',
    name: 'Alex Vance',
    role: 'Endurance Performance Coach',
    text: 'Unifying Zone 2 volume, body composition trends, and nutrition targets inside one instrument brought complete clarity to every prep cycle.'
  }
];

const faqs = [
  { q: 'Is FITTRACK PRO free to start?', a: 'Yes. Create an athlete account right away with no credit card required to log workouts, macronutrients, tape progress, and personal milestones.' },
  { q: 'Can I monitor strength training and macronutrients together?', a: 'Yes. Training sessions, tonnage load, daily calorie budgets, and protein/carb/fat breakdowns sync cleanly inside your unified dashboard.' },
  { q: 'How responsive is the workspace on tablets and phones?', a: 'Both the landing site and the full athlete dashboard adapt fluidly across ultra-wide desktop displays, laptops, tablets, and mobile phones.' },
  { q: 'Do I own my historical data?', a: 'Always. Visit Performance Reports at any time to download clean executive text summaries or structured CSV logs of your complete history.' },
  { q: 'How are athlete accounts secured?', a: 'All passwords use cryptographic PBKDF2 hashing and authenticated routes are protected with signed JWT verification.' },
];

function useCounter(target, duration = 1500, startCounting) {
  const [count, setCount] = useState(target);
  useEffect(() => {
    if (!startCounting) return;
    let current = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, startCounting]);
  return count;
}

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const [activeDiscipline, setActiveDiscipline] = useState(0);
  const [previewRange, setPreviewRange] = useState('7d');
  const [videoFailed, setVideoFailed] = useState(false);

  const heroRef = useRef(null);
  const heroVideoRef = useRef(null);
  const statsRef = useRef(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const videoParallaxY = useTransform(heroProgress, [0, 1], ['0%', '8%']);
  const heroTextOpacity = useTransform(heroProgress, [0, 0.75], [1, 0.2]);

  const c1 = useCounter(10000, 1400, statsVisible);
  const c2 = useCounter(50000, 1600, statsVisible);
  const c3 = useCounter(1000000, 1800, statsVisible);
  const c4 = useCounter(95, 1200, statsVisible);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true); },
      { threshold: 0.2 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPlayback = () => {
      if (motionQuery.matches) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    syncPlayback();
    motionQuery.addEventListener('change', syncPlayback);
    return () => motionQuery.removeEventListener('change', syncPlayback);
  }, []);

  const fmt = (n) => n >= 1000000 ? `${(n / 1000000).toFixed(0)}M+` : n >= 1000 ? `${(n / 1000).toFixed(0)}K+` : `${n}%`;
  const currentDiscipline = workoutDisciplines[activeDiscipline];
  const chartData = analyticsRanges[previewRange];

  return (
    <div className="min-h-screen bg-[#080A08] text-white selection:bg-[#B6FF00] selection:text-[#080A08]">
      <Navbar />

      {/* ────────────────── 1. CINEMATIC 3D VIDEO HERO ────────────────── */}
      <section
        ref={heroRef}
        aria-label="FITTRACK PRO Hero"
        className="keep-dark relative min-h-[100svh] lg:h-[100svh] lg:min-h-[700px] lg:max-h-[980px] flex flex-col justify-end lg:justify-center bg-[#080A08] overflow-hidden"
      >
        {/* Parallax Video Container — Preserves Hero Video & Athlete Framing */}
        <motion.div
          style={{ y: videoParallaxY }}
          className="absolute -inset-y-6 inset-x-0 z-0 pointer-events-none select-none overflow-hidden"
        >
          {!videoFailed ? (
            <video
              ref={heroVideoRef}
              className="w-full h-full object-cover object-[59%_22%] sm:object-[58%_24%] lg:object-[18%_center] xl:object-[15%_center]"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={HERO_POSTER_SRC}
              disablePictureInPicture
              aria-hidden="true"
              onError={() => setVideoFailed(true)}
            >
              <source src={HERO_VIDEO_SRC} type="video/mp4" />
            </video>
          ) : (
            <img
              src={HERO_POSTER_SRC}
              alt="Athlete strength training in dramatic red-lit dark gym"
              className="w-full h-full object-cover object-[59%_22%] sm:object-[58%_24%] lg:object-[18%_center] xl:object-[15%_center]"
            />
          )}

          {/* Top Edge Readability Feather for Floating Navbar */}
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#080A08]/80 via-[#080A08]/30 to-transparent" />

          {/* Desktop Left Directional Scrim — keeps right-center athlete crisp & clear */}
          <div
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(8, 10, 8, 0.94) 0%, rgba(8, 10, 8, 0.74) 24%, rgba(8, 10, 8, 0.25) 42%, rgba(8, 10, 8, 0) 56%)',
            }}
          />

          {/* Mobile & Tablet Bottom Scrim */}
          <div
            className="lg:hidden absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(8, 10, 8, 0.97) 0%, rgba(8, 10, 8, 0.85) 26%, rgba(8, 10, 8, 0.34) 45%, rgba(8, 10, 8, 0) 62%)',
            }}
          />

          {/* Bottom Seamless Transition into Telemetry Rail */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#080A08] via-[#080A08]/65 to-transparent" />
        </motion.div>

        {/* HeroScene3D removed — circles disabled */}

        {/* Left-Anchored Editorial Copy */}
        <motion.div
          style={{ opacity: heroTextOpacity }}
          className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 pt-32 pb-10 sm:pb-14 lg:pt-28 lg:pb-16"
        >
          <div className="max-w-[530px] lg:max-w-[485px] xl:max-w-[520px]">
            <div className="hero-reveal hero-reveal-1 inline-flex items-center gap-2.5 mb-5">
              <span className="lime-accent-line" />
              <span className="text-[11px] font-space-grotesk font-bold uppercase tracking-[0.22em] text-[#A1A1AA]">
                Strength &amp; Conditioning Platform
              </span>
            </div>

            <h1 className="hero-reveal hero-reveal-2 font-space-grotesk font-extrabold uppercase text-white tracking-[-0.035em] leading-[0.93] text-[2.4rem] sm:text-6xl xl:text-[4.65rem]">
              BUILD YOUR <br />
              <span className="lime-gradient-text">
                STRONGER
              </span>{' '}
              <span className="metallic-text">SELF.</span>
            </h1>

            <p className="hero-reveal hero-reveal-3 mt-5 sm:mt-6 text-[#A1A1AA] text-sm sm:text-base lg:text-[17px] leading-[1.6] max-w-[445px] font-normal">
              Train smarter, track your progress, and transform your fitness journey with one clear platform built for disciplined athletes.
            </p>

            <div className="hero-reveal hero-reveal-4 mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
              <Button to="/register" size="lg" className="group">
                <span>Start Your Journey</span>
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Button>
              <Button
                to="/features"
                variant="secondary"
                size="lg"
                className="bg-transparent border-[#B6FF00]/60 hover:border-[#B6FF00] hover:shadow-[0_0_20px_rgba(182,255,0,0.25)]"
              >
                Explore Features
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Minimal Scroll Indicator */}
        <a
          href="#metrics-rail"
          aria-label="Scroll to metrics"
          className="hidden lg:flex absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-1.5 text-[10px] font-space-grotesk font-bold uppercase tracking-[0.24em] text-[#A1A1AA] hover:text-white transition-colors"
        >
          <span>Scroll</span>
          <ChevronDown size={14} className="text-[#B6FF00]" />
        </a>
      </section>

      {/* ────────────────── 2. METRICS BAR ────────────────── */}
      <section id="metrics-rail" ref={statsRef} className="relative bg-[#080A08] border-y border-[#292F29]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#292F29] pb-6 lg:pb-0 lg:pr-8">
              <div className="inline-flex items-center gap-2.5 mb-2.5">
                <span className="lime-accent-line" />
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00]">
                  Performance Standard
                </p>
              </div>
              <h2 className="font-space-grotesk font-extrabold text-xl sm:text-2xl text-white tracking-tight">
                Measurable output across every rep and calorie.
              </h2>
            </div>

            <div className="lg:col-span-8 glass-card rounded-2xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#292F29] overflow-hidden">
              {[
                { value: fmt(c1), label: 'Active Athletes' },
                { value: fmt(c2), label: 'Workouts Tracked' },
                { value: fmt(c3), label: 'Calories Logged' },
                { value: `${c4}%`, label: 'Goal Retention', accent: true },
              ].map((s, idx) => (
                <div
                  key={idx}
                  className="p-5 sm:p-6 relative"
                >
                  {s.accent && (
                    <div className="absolute top-0 inset-x-0 h-[2px] bg-[#B6FF00] shadow-[0_0_12px_rgba(182,255,0,0.35)]" />
                  )}
                  <div className={`font-space-grotesk text-2xl sm:text-3xl lg:text-4xl font-extrabold counter tracking-tight ${s.accent ? 'lime-gradient-text' : 'metallic-text'}`}>
                    {s.value}
                  </div>
                  <p className="text-[11px] text-[#A1A1AA] font-semibold mt-1.5 uppercase tracking-[0.12em]">{s.label}</p>
                </div>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ────────────────── 3. FEATURES SECTION ────────────────── */}
      <section id="features" className="relative py-24 lg:py-28 bg-[#080A08]">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeading
              eyebrow="Core Capabilities"
              title="BUILT FOR REAL TRAINING."
              subtitle="Dedicated modules for tracking workouts, nutrition, goals, and body progress — without clutter."
              className="mb-14"
            />
          </RevealSection>

          {/* Top Feature Pair */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
            {/* Spotlight 01 */}
            <div className="lg:col-span-7">
              <div className="obsidian-card p-7 sm:p-8 flex flex-col justify-between h-full hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.25)]">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-8">
                  <div className="max-w-md">
                    <div className="flex items-center gap-2.5 mb-4">
                      <Dumbbell size={18} className="text-[#B6FF00]" />
                      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#71717A]">01 · Workout Logging</span>
                    </div>
                    <h3 className="font-space-grotesk font-extrabold text-2xl text-white mb-2.5">
                      Smart Workout &amp; Tonnage Tracking
                    </h3>
                    <p className="text-sm text-[#A1A1AA] leading-relaxed">
                      Record sets, reps, load, and duration across Strength, HIIT, Cardio, Mobility, and Endurance blocks with automatic volume calculations.
                    </p>
                  </div>
                </div>

                {/* Embedded Mini Sample */}
                <div className="bg-[#171C17] border border-[#292F29] rounded-xl p-4 grid grid-cols-3 divide-x divide-[#292F29]">
                  <div className="pr-3">
                    <span className="text-[10px] uppercase tracking-wider text-[#71717A] font-bold block">Compound Lift</span>
                    <span className="font-space-grotesk font-bold text-white text-sm sm:text-base mt-0.5 block">Barbell Deadlift</span>
                  </div>
                  <div className="px-3 text-center">
                    <span className="text-[10px] uppercase tracking-wider text-[#71717A] font-bold block">Working Load</span>
                    <span className="font-space-grotesk font-extrabold text-[#B6FF00] text-sm sm:text-base mt-0.5 counter block">4 × 180 kg</span>
                  </div>
                  <div className="pl-3 text-right">
                    <span className="text-[10px] uppercase tracking-wider text-[#71717A] font-bold block">Delta vs Last</span>
                    <span className="font-space-grotesk font-bold text-[#B6FF00] text-sm sm:text-base mt-0.5 counter block">+12.4%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Spotlight 02 */}
            <div className="lg:col-span-5">
              <div className="obsidian-card p-7 sm:p-8 flex flex-col justify-between h-full hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.25)]">
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <Apple size={18} className="text-[#B6FF00]" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#71717A]">02 · Nutrition &amp; Macros</span>
                  </div>
                  <h3 className="font-space-grotesk font-extrabold text-2xl text-white mb-2.5">
                    Nutrition &amp; Macro Monitor
                  </h3>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed mb-6">
                    Log Breakfast, Lunch, Dinner, and Snacks with instant daily calorie and protein balance indicators.
                  </p>
                </div>

                <div className="bg-[#171C17] border border-[#292F29] rounded-xl p-4 space-y-3">
                  {[
                    { name: 'Protein Target', val: '185 / 190g', pct: 97, color: '#B6FF00' },
                    { name: 'Complex Carbs', val: '230 / 260g', pct: 88, color: '#8ED600' },
                    { name: 'Essential Fats', val: '62 / 65g', pct: 95, color: '#52525B' },
                  ].map((m) => (
                    <div key={m.name}>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="text-[#A1A1AA] font-medium">{m.name}</span>
                        <span className="font-space-grotesk font-bold text-white counter">{m.val}</span>
                      </div>
                      <div className="macro-bar">
                        <div className="macro-bar-fill" style={{ width: `${m.pct}%`, backgroundColor: m.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 6 Capability Modules */}
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {coreCapabilities.map((f) => {
              const Icon = f.icon;
              return (
                <StaggerItem key={f.num}>
                  <div className="obsidian-card p-6 flex flex-col justify-between h-full hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.25)]">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <Icon size={19} className="text-[#B6FF00]" />
                        <span className="font-space-grotesk text-xs font-bold text-[#71717A]">
                          {f.num}
                        </span>
                      </div>
                      <h3 className="font-space-grotesk font-bold text-white text-base mb-2">{f.title}</h3>
                      <p className="text-xs text-[#A1A1AA] leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* ────────────────── 4. INTERACTIVE WORKOUT DISCIPLINE SHOWCASE ────────────────── */}
      <section className="py-24 lg:py-28 bg-[#111411] border-y border-[#292F29]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeading
              eyebrow="Training Modalities"
              title="BUILT FOR EVERY DISCIPLINE."
              action={
                <Link
                  to="/workouts"
                  className="inline-flex items-center gap-2 text-xs font-space-grotesk font-bold uppercase tracking-widest text-white hover:text-[#B6FF00] transition-colors"
                >
                  Explore All Modalities <ArrowRight size={15} className="text-[#B6FF00]" />
                </Link>
              }
              className="mb-14"
            />
          </RevealSection>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Interactive Index List */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              {workoutDisciplines.map((d, idx) => {
                const isSelected = idx === activeDiscipline;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveDiscipline(idx)}
                      className={`w-full text-left px-5 py-4 rounded-xl border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                      isSelected
                        ? 'bg-[#171C17] border-[#B6FF00]/60 shadow-[0_0_22px_rgba(182,255,0,0.22)]'
                        : 'bg-[#080A08] border-[#292F29] hover:border-[#B6FF00]/60 hover:bg-[#171C17]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.2)]'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className={`font-space-grotesk font-extrabold text-sm counter ${
                        isSelected ? 'text-[#B6FF00]' : 'text-[#71717A]'
                      }`}>
                        {d.num}
                      </span>
                      <div className="min-w-0">
                        <p className="font-space-grotesk font-bold text-white text-sm sm:text-base truncate">
                          {d.name}
                        </p>
                        <p className="text-[11px] text-[#71717A] truncate">{d.exercises}</p>
                      </div>
                    </div>
                    <ArrowRight
                      size={15}
                      className={`shrink-0 transition-all ${
                        isSelected ? 'text-[#B6FF00] translate-x-0.5' : 'text-[#71717A]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Active Spotlight Frame */}
            <div className="lg:col-span-7 glass-card rounded-2xl overflow-hidden flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentDiscipline.id}
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.4 }}
                  transition={{ duration: 0.25 }}
                  className="flex-1 flex flex-col justify-between"
                >
                  <div className="keep-dark relative h-64 sm:h-80 bg-[#171C17] overflow-hidden">
                    <img
                      src={currentDiscipline.image}
                      alt={currentDiscipline.name}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080A08] via-[#080A08]/35 to-transparent" />
                    <div className="absolute top-5 left-5 flex items-center gap-2">
                      <span className="px-3 py-1 rounded-md bg-[#111411]/90 border border-[#292F29] text-[10px] font-bold uppercase tracking-[0.16em] text-[#B6FF00]">
                        {currentDiscipline.tag}
                      </span>
                    </div>
                    <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA] block mb-1">
                          {currentDiscipline.focus}
                        </span>
                        <h3 className="font-space-grotesk font-extrabold text-2xl sm:text-3xl text-white">
                          {currentDiscipline.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-[#292F29]">
                    <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-md">
                      {currentDiscipline.desc}
                    </p>
                    <Button to="/register" size="md" className="shrink-0">
                      Start Protocol <ArrowRight size={14} />
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────── 5. HOW IT WORKS ────────────────── */}
      <section className="py-24 lg:py-28 bg-[#080A08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeading
              eyebrow="How It Works"
              title="FOUR SIMPLE STEPS."
              subtitle="Go from scattered gym notes to structured training analytics in minutes."
              align="center"
              className="mb-16"
            />
          </RevealSection>

          <div className="relative">
            <div className="hidden md:block absolute top-6 left-[12%] right-[12%] h-[1px] bg-[#292F29]" />

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-10">
              {workflowSteps.map((s, idx) => (
                <StaggerItem key={s.n} className="relative flex flex-col">
                  <div className="flex items-center mb-6 relative z-10">
                    <span
                      className={`w-12 h-12 rounded-xl font-space-grotesk font-extrabold text-sm flex items-center justify-center border transition-colors ${
                        idx === 0
                          ? 'bg-[#B6FF00] text-[#080A08] border-[#B6FF00] shadow-[0_0_22px_rgba(182,255,0,0.25)]'
                          : 'bg-[#111411] text-white border-[#292F29]'
                      }`}
                    >
                      {s.n}
                    </span>
                  </div>
                  <h3 className="font-space-grotesk font-bold text-white text-lg mb-2.5">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">{s.desc}</p>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* ────────────────── 6. DASHBOARD PREVIEW ────────────────── */}
      <section className="py-24 lg:py-28 bg-[#111411] border-y border-[#292F29]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeading
              eyebrow="Dashboard Preview"
              title="CLARITY IN EVERY METRIC."
              subtitle="Switch periods or hover chart bars to inspect training volume and daily nutrition."
              className="mb-12"
              action={
                <div className="inline-flex items-center p-1 rounded-xl bg-[#080A08] border border-[#292F29]">
                  {['7d', '30d'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setPreviewRange(r)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-space-grotesk font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        previewRange === r
                          ? 'bg-[#B6FF00] text-[#080A08]'
                          : 'text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              }
            />
          </RevealSection>

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="bg-[#080A08] px-6 py-3.5 border-b border-[#292F29] flex items-center justify-between gap-4">
              <span className="text-xs font-space-grotesk font-bold tracking-wider uppercase text-white">
                FITTRACK PRO <span className="text-[#71717A] font-normal">/ Athlete Analytics</span>
              </span>
              <span className="text-[11px] font-semibold text-[#A1A1AA]">
                {previewRange === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
              </span>
            </div>

            <div className="p-6 sm:p-8 lg:p-10">
              {/* Top Metric Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Sessions Completed', val: previewRange === '7d' ? '35 Sessions' : '96 Sessions', highlight: false },
                  { label: 'Active Output', val: previewRange === '7d' ? '5,620 kcal' : '21,760 kcal', highlight: true },
                  { label: 'Lifted Tonnage', val: previewRange === '7d' ? '65.4 tons' : '248.2 tons', highlight: false },
                  { label: 'Milestones', val: '4 Achieved', accent: true },
                ].map((k) => (
                  <div key={k.label} className="p-4 bg-[#171C17] rounded-xl border border-[#292F29]">
                    <span className="text-[10px] text-[#71717A] uppercase font-bold tracking-wider">{k.label}</span>
                    <p className={`font-space-grotesk text-xl font-extrabold mt-1 counter ${
                      k.highlight || k.accent ? 'text-[#B6FF00]' : 'text-white'
                    }`}>
                      {k.val}
                    </p>
                  </div>
                ))}
              </div>

              {/* Charts Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 bg-[#080A08] border border-[#292F29] rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-space-grotesk font-bold uppercase tracking-wider text-white">Training Frequency</span>
                    <span className="text-[11px] text-[#71717A]">Hover columns to inspect</span>
                  </div>
                  <div className="h-60">
                    <PerformanceBarChart
                      data={chartData}
                      xKey="day"
                      yKey="workouts"
                      unit="sessions"
                      height={220}
                    />
                  </div>
                </div>

                <div className="lg:col-span-4 bg-[#080A08] border border-[#292F29] rounded-2xl p-5 flex flex-col items-center">
                  <span className="text-xs font-space-grotesk font-bold uppercase tracking-wider text-white self-start mb-2">Macro Split</span>
                  <div className="h-44 w-full">
                    <MacroDonutChart data={previewMacros} centerValue="2,340" centerLabel="kcal avg" />
                  </div>
                  <div className="w-full grid grid-cols-3 gap-2 pt-3 border-t border-[#292F29] text-center">
                    {previewMacros.map((m) => (
                      <div key={m.name}>
                        <span className="text-[10px] text-[#71717A] uppercase block">{m.name}</span>
                        <span className="text-xs font-space-grotesk font-bold text-white counter">{m.value}g</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────── 7. MEMBER STORIES ────────────────── */}
      <section className="py-24 lg:py-28 bg-[#080A08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <SectionHeading
              eyebrow="Athlete Perspectives"
              title="TRUSTED BY DISCIPLINED LIFTERS."
              className="mb-14"
            />
          </RevealSection>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Lead Pull-Quote */}
            <div className="lg:col-span-7">
              <div className="obsidian-card border-l-2 border-l-[#B6FF00] p-8 sm:p-10 flex flex-col justify-between h-full">
                <div>
                  <span className="font-space-grotesk text-5xl font-extrabold text-[#B6FF00] leading-none block mb-4">&ldquo;</span>
                  <p className="font-space-grotesk text-xl sm:text-2xl font-bold text-white leading-snug mb-8">
                    {testimonials[0].text}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#292F29]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#B6FF00] text-[#080A08] flex items-center justify-center font-space-grotesk font-extrabold text-sm">
                      {testimonials[0].initials}
                    </div>
                    <div>
                      <h4 className="font-space-grotesk font-bold text-white text-sm">{testimonials[0].name}</h4>
                      <span className="text-xs text-[#71717A]">{testimonials[0].role}</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-md bg-[#171C17] border border-[#292F29] text-[11px] font-semibold text-[#A1A1AA]">
                    {testimonials[0].metric}
                  </span>
                </div>
              </div>
            </div>

            {/* Stacked Compact Perspectives */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {testimonials.slice(1).map((t) => (
                <div key={t.name} className="obsidian-card p-6 flex-1 flex flex-col justify-between">
                  <p className="text-sm text-[#A1A1AA] leading-relaxed mb-5">&ldquo;{t.text}&rdquo;</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-[#292F29]">
                    <div className="w-9 h-9 rounded-xl bg-[#171C17] border border-[#292F29] flex items-center justify-center font-space-grotesk font-bold text-xs text-[#B6FF00]">
                      {t.initials}
                    </div>
                    <div>
                      <h4 className="font-space-grotesk font-bold text-white text-sm">{t.name}</h4>
                      <span className="text-[11px] text-[#71717A]">{t.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────── 8. FAQ ────────────────── */}
      <section className="py-24 bg-[#111411] border-t border-[#292F29]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-4 lg:sticky lg:top-28 self-start">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="lime-accent-line" />
                <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00]">
                  Questions
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-space-grotesk font-extrabold tracking-tight text-white mb-4">
                FREQUENTLY ASKED.
              </h2>
              <p className="text-sm text-[#A1A1AA] leading-relaxed mb-6">
                Everything you need to know about privacy, CSV exports, and training tracking.
              </p>
              <Button to="/contact" variant="outline" size="sm">
                Ask Our Team
              </Button>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {faqs.map((f, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    className={`bg-[#080A08] border rounded-2xl overflow-hidden transition-all ${
                      isOpen ? 'border-[#B6FF00]/60 shadow-[0_0_22px_rgba(182,255,0,0.16)]' : 'border-[#292F29] hover:border-[#B6FF00]/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 cursor-pointer"
                    >
                      <span className="font-space-grotesk font-bold text-white text-sm sm:text-base">
                        {f.q}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-[#B6FF00] shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-5 pt-3 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed border-t border-[#292F29]">
                            {f.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────── 9. FINAL CALL TO ACTION ────────────────── */}
      <section className="relative py-24 lg:py-32 bg-[#080A08] border-t border-[#292F29]">
        <RevealSection className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00] mb-3">
            Get Started
          </p>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-space-grotesk font-extrabold tracking-tight text-white mb-5">
            YOUR NEXT LEVEL STARTS <span className="lime-gradient-text">TODAY.</span>
          </h2>
          <p className="text-[#A1A1AA] text-sm sm:text-base max-w-xl mx-auto mb-9 leading-relaxed">
            Join athletes tracking strength progression, nutrition macros, and real training data in one place.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button to="/register" size="lg" className="w-full sm:w-auto">
              Start Your Journey <ArrowRight size={15} />
            </Button>
            <Button to="/login" variant="secondary" size="lg" className="w-full sm:w-auto">
              <ShieldCheck size={15} className="text-[#B6FF00]" /> Sign In to Portal
            </Button>
          </div>
        </RevealSection>
      </section>

      <Footer />
    </div>
  );
}
