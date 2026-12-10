import React from 'react';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/ui/Button.jsx';
import { RevealSection, StaggerGrid, StaggerItem } from '../../components/ui/Motion.jsx';
import { ShieldCheck, Award, Layers, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-[#080A08] text-white selection:bg-[#B6FF00] selection:text-[#080A08] flex flex-col">
      <Navbar />
      <main className="relative z-10 flex-1 pt-36 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-16 animate-page-enter">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="lime-accent-line" />
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00]">
                Our Philosophy
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-space-grotesk font-extrabold tracking-tight text-white mb-6">
              THE PURSUIT OF <span className="lime-gradient-text">DISCIPLINE.</span>
            </h1>
            <p className="text-[#A1A1AA] text-base sm:text-lg leading-relaxed">
              FITTRACK PRO was created around a clear principle: dedicated athletes deserve an uncluttered, high-contrast command system where training, nutrition, and adaptation stay front and center.
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {[
              {
                icon: ShieldCheck,
                num: '01',
                title: 'Integrity of Data',
                desc: 'Zero vanity noise. Every logged set, lifted kilogram, macronutrient entry, and check-in reflects authentic effort.'
              },
              {
                icon: Layers,
                num: '02',
                title: 'Focused Interface',
                desc: 'Clean dark surfaces designed to reduce visual fatigue and keep daily logging fast.'
              },
              {
                icon: Award,
                num: '03',
                title: 'Longitudinal Mastery',
                desc: 'Historical check-ins and measurable goal milestones expose plateaus early so progression stays intentional.'
              }
            ].map((p) => {
              const Icon = p.icon;
              return (
                <StaggerItem key={p.num}>
                  <div className="obsidian-card p-8 h-full hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.25)]">
                    <div className="flex items-center justify-between mb-6">
                      <Icon size={20} className="text-[#B6FF00]" />
                      <span className="font-space-grotesk text-xs font-bold text-[#71717A]">{p.num}</span>
                    </div>
                    <h3 className="text-lg font-space-grotesk font-bold text-white mb-3">{p.title}</h3>
                    <p className="text-[#A1A1AA] text-sm leading-relaxed">{p.desc}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          <RevealSection className="mb-16">
            <div className="glass-card rounded-3xl p-8 sm:p-10 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#292F29]">
              {[
                { val: '10K+', label: 'Active Members', lime: true },
                { val: '50K+', label: 'Workouts Tracked', lime: false },
                { val: '1M+', label: 'Calories Logged', lime: true },
                { val: '95%', label: 'Satisfaction', lime: false },
              ].map((m) => (
                <div key={m.label} className="py-4 lg:py-0 lg:px-6 text-center">
                  <p className={`text-3xl lg:text-4xl font-space-grotesk font-extrabold counter mb-1 ${m.lime ? 'lime-gradient-text' : 'metallic-text'}`}>
                    {m.val}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#71717A] font-semibold">{m.label}</p>
                </div>
              ))}
            </div>
          </RevealSection>

          <RevealSection>
            <div className="obsidian-card border-l-2 border-l-[#B6FF00] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <p className="text-lg sm:text-xl font-space-grotesk font-semibold text-white leading-relaxed mb-4">
                  &ldquo;Greatness isn&rsquo;t a sudden breakthrough. It is daily discipline measured with uncompromising clarity.&rdquo;
                </p>
                <p className="text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
                  FITTRACK PRO Design Principle
                </p>
              </div>
              <Button to="/register" size="lg" className="shrink-0">
                Start Now <ArrowRight size={15} />
              </Button>
            </div>
          </RevealSection>
        </div>
      </main>
      <Footer />
    </div>
  );
}
