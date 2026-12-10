import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { authAPI } from '../../api/index.js';
import Button from '../../components/ui/Button.jsx';
import { FieldLabel, inputBaseClasses } from '../../components/ui/Primitives.jsx';
import Logo from '../../components/Logo.jsx';
import ThemeToggle from '../../components/ThemeToggle.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authAPI.forgotPassword({ email });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Unable to process reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080A08] text-white selection:bg-[#B6FF00] selection:text-[#080A08] flex items-center justify-center p-6 relative">
      <div className="fixed top-5 right-5 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-md w-full glass-card rounded-2xl p-8 animate-page-enter">
        <Link to="/" className="inline-flex items-center mb-8 w-fit">
          <Logo size="md" />
        </Link>

        {submitted ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 bg-[#B6FF00]/10 border border-[#B6FF00]/30 text-[#B6FF00] rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={24} />
            </div>
            <h2 className="text-xl font-space-grotesk font-extrabold text-white mb-2">
              Reset Link Dispatched
            </h2>
            <p className="text-[#A1A1AA] text-sm mb-6 leading-relaxed">
              If an account exists for <span className="text-white font-semibold">{email}</span>, recovery instructions have been issued.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B6FF00] hover:underline"
            >
              <ArrowLeft size={14} /> Return to Sign In
            </Link>
          </div>
        ) : (
          <div>
            <div className="lime-accent-line mb-4" />
            <h2 className="text-2xl font-space-grotesk font-extrabold text-white mb-2">
              Reset Password
            </h2>
            <p className="text-[#A1A1AA] text-sm mb-6">
              Enter your registered email address to receive reset instructions.
            </p>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/35 text-red-400 text-xs rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <FieldLabel>Email Address</FieldLabel>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`${inputBaseClasses} pl-10 pr-4 py-3`}
                  />
                </div>
              </div>

              <Button type="submit" loading={loading} size="lg" className="w-full">
                Send Reset Link
              </Button>
            </form>

            <div className="mt-6 text-center border-t border-[#292F29] pt-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white transition-colors"
              >
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
