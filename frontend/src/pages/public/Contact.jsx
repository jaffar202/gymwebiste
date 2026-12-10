import React, { useState } from 'react';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import Button from '../../components/ui/Button.jsx';
import { FieldLabel, inputBaseClasses } from '../../components/ui/Primitives.jsx';
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#080A08] text-white selection:bg-[#B6FF00] selection:text-[#080A08] flex flex-col">
      <Navbar />
      <main className="relative z-10 flex-1 pt-36 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14 animate-page-enter">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="lime-accent-line" />
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#B6FF00]">
                Direct Contact
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-space-grotesk font-extrabold tracking-tight text-white mb-4">
              CONNECT WITH OUR <span className="lime-gradient-text">TEAM.</span>
            </h1>
            <p className="text-[#A1A1AA] text-base leading-relaxed">
              Questions regarding team setups, coaching workflows, or technical support? Reach out directly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-4">
              {[
                {
                  icon: Mail,
                  title: 'Email Support',
                  sub: 'Priority athlete response',
                  value: 'support@fittrackpro.com',
                  href: 'mailto:support@fittrackpro.com'
                },
                {
                  icon: Phone,
                  title: 'Direct Line',
                  sub: 'Mon – Fri · 8:00 AM – 6:00 PM PST',
                  value: '+1 (555) 123-4567'
                },
                {
                  icon: MapPin,
                  title: 'Performance Lab',
                  sub: 'Headquarters',
                  value: '123 Fitness Ave, Health City, CA 90001'
                }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="obsidian-card p-6 flex items-start gap-4 hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.25)]">
                    <div className="w-10 h-10 rounded-xl bg-[#171C17] border border-[#292F29] flex items-center justify-center text-[#B6FF00] shrink-0">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h4 className="font-space-grotesk font-bold text-white text-sm mb-1">{item.title}</h4>
                      <p className="text-xs text-[#71717A] mb-1.5">{item.sub}</p>
                      {item.href ? (
                        <a href={item.href} className="text-sm text-[#B6FF00] font-semibold hover:underline">
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm text-[#A1A1AA] font-medium">{item.value}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-2 glass-card rounded-3xl p-8 lg:p-10">
              {submitted ? (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 rounded-full bg-[#B6FF00]/10 border border-[#B6FF00]/30 flex items-center justify-center text-[#B6FF00] mx-auto mb-4">
                    <CheckCircle size={28} />
                  </div>
                  <h3 className="text-2xl font-space-grotesk font-bold text-white mb-2">Message Dispatched</h3>
                  <p className="text-[#A1A1AA] text-sm max-w-md mx-auto mb-6">
                    Thank you for reaching out. Our team will respond within 12 hours.
                  </p>
                  <Button
                    variant="secondary"
                    onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', message: '' }); }}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <FieldLabel>Full Name</FieldLabel>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Marcus Sterling"
                        className={inputBaseClasses}
                      />
                    </div>
                    <div>
                      <FieldLabel>Email Address</FieldLabel>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="marcus@example.com"
                        className={inputBaseClasses}
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel>Subject</FieldLabel>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Performance tracking inquiry"
                      className={inputBaseClasses}
                    />
                  </div>

                  <div>
                    <FieldLabel>Message</FieldLabel>
                    <textarea
                      rows={5}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="How can we assist you?"
                      className={`${inputBaseClasses} resize-none`}
                    />
                  </div>

                  <Button type="submit" loading={loading} size="lg" className="w-full sm:w-auto">
                    Send Message <Send size={14} />
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
