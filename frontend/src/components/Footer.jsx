import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Youtube, Linkedin, Mail, Phone, MapPin, ArrowRight, Check } from 'lucide-react';
import Button from './ui/Button.jsx';
import { inputBaseClasses } from './ui/Primitives.jsx';
import Logo from './Logo.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4500);
    }
  };

  return (
    <footer className="relative bg-[#080A08] border-t border-[#292F29] overflow-hidden">

      {/* Briefing Subscription Band */}
      <div className="border-b border-[#292F29] bg-[#111411]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="lime-accent-line" />
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00]">
                Performance Dispatch
              </span>
            </div>
            <h3 className="font-space-grotesk font-extrabold text-white text-xl sm:text-2xl tracking-tight">
              Weekly training protocols &amp; precision nutrition research.
            </h3>
          </div>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {subscribed ? (
              <div className="flex items-center gap-2 text-[#B6FF00] text-xs font-semibold px-4 py-3 bg-[#171C17] border border-[#B6FF00]/35 rounded-xl">
                <Check size={14} /> Subscribed to FitTrack Pro Dispatch.
              </div>
            ) : (
              <>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="athlete@domain.com"
                  className={`${inputBaseClasses} sm:w-72`}
                />
                <Button type="submit" size="md" className="whitespace-nowrap">
                  Subscribe <ArrowRight size={14} />
                </Button>
              </>
            )}
          </form>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center mb-5">
              <Logo size="md" />
            </Link>
            <p className="text-[#A1A1AA] text-sm leading-relaxed mb-6 max-w-sm">
              Precision workout telemetry, macro intelligence, and longitudinal performance tracking built for disciplined athletes.
            </p>
            <div className="flex items-center gap-2.5">
              {[Instagram, Twitter, Youtube, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label="Social link"
                  className="w-9 h-9 rounded-xl bg-[#111411] border border-[#292F29] flex items-center justify-center text-[#A1A1AA] hover:text-[#B6FF00] hover:border-[#B6FF00] hover:bg-[#171C17] hover:shadow-[0_0_20px_rgba(182,255,0,0.25)] transition-all"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2">
            <h4 className="font-space-grotesk font-bold text-white mb-5 uppercase text-xs tracking-[0.2em]">
              Navigation
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'Home', href: '/' },
                { label: 'Capabilities', href: '/features' },
                { label: 'Workouts', href: '/workouts' },
                { label: 'Philosophy', href: '/about' },
                { label: 'Contact', href: '/contact' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-[#A1A1AA] hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Workspace Modules */}
          <div className="lg:col-span-3">
            <h4 className="font-space-grotesk font-bold text-white mb-5 uppercase text-xs tracking-[0.2em]">
              Workspace
            </h4>
            <ul className="space-y-3 text-sm text-[#A1A1AA]">
              <li><Link to="/register" className="hover:text-white transition-colors">Workout Management</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Nutrition &amp; Macros</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Body Measurements</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Fitness Goals</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Performance Analytics</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h4 className="font-space-grotesk font-bold text-white mb-5 uppercase text-xs tracking-[0.2em]">
              Headquarters
            </h4>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-sm text-[#A1A1AA]">
                <Mail size={15} className="text-[#B6FF00] shrink-0" />
                <a href="mailto:support@fittrackpro.com" className="hover:text-white transition-colors">
                  support@fittrackpro.com
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm text-[#A1A1AA]">
                <Phone size={15} className="text-[#B6FF00] shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-[#A1A1AA]">
                <MapPin size={15} className="text-[#B6FF00] shrink-0 mt-0.5" />
                <span>123 Fitness Ave, Health City, CA 90001</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Row */}
        <div className="border-t border-[#292F29] mt-14 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#71717A] text-xs">
            &copy; {new Date().getFullYear()} FITTRACK PRO. Engineered for discipline.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="text-[#71717A] hover:text-white text-xs transition-colors">Methodology</Link>
            <Link to="/contact" className="text-[#71717A] hover:text-white text-xs transition-colors">Support</Link>
            <Link to="/login" className="text-[#71717A] hover:text-white text-xs transition-colors">Member Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
