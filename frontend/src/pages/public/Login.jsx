import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import Button from '../../components/ui/Button.jsx';
import { FieldLabel, inputBaseClasses } from '../../components/ui/Primitives.jsx';
import Logo from '../../components/Logo.jsx';
import ThemeToggle from '../../components/ThemeToggle.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await login({ email, password });
      toast.success('Welcome back to FITTRACK PRO.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080A08] text-white selection:bg-[#B6FF00] selection:text-[#080A08] flex relative overflow-hidden">
      <div className="fixed top-5 right-5 z-50">
        <ThemeToggle />
      </div>
      {/* Left Side Editorial Panel */}
      <div className="keep-dark hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 xl:p-16 bg-[#080A08] border-r border-[#292F29] overflow-hidden">
        {/* Background Luxury Gym Image + Directional Scrim */}
        <img
          src="/images/auth-gym-bg.jpg"
          alt="Luxury dark performance gym with strength rack"
          className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02] select-none pointer-events-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(105deg, rgba(8, 10, 8, 0.92) 0%, rgba(8, 10, 8, 0.72) 48%, rgba(8, 10, 8, 0.34) 100%)',
          }}
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#080A08]/85 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#080A08]/95 via-[#080A08]/55 to-transparent pointer-events-none" />

        <Link to="/" className="relative z-10 inline-flex items-center w-fit">
          <Logo size="lg" />
        </Link>

        <div className="relative z-10 max-w-md">
          <div className="inline-flex items-center gap-3 mb-5">
            <span className="lime-accent-line" />
            <span className="text-[#B6FF00] text-[11px] font-bold tracking-[0.22em] uppercase">
              Member Access
            </span>
          </div>
          <h1 className="font-space-grotesk text-white text-5xl xl:text-6xl font-extrabold leading-[1.02] tracking-tight">
            WELCOME BACK,
            <br />
            <span className="lime-gradient-text">ATHLETE.</span>
          </h1>
          <p className="text-[#A1A1AA] text-base mt-6 leading-relaxed">
            Every session logged, every calorie measured, every milestone tracked — continue building with precision.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 border-t border-white/10 pt-8 gap-6">
          {[
            { value: '10K+', label: 'Active Members' },
            { value: '50K+', label: 'Workouts Logged' },
            { value: '95%', label: 'Satisfaction' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-space-grotesk text-white text-2xl font-extrabold counter">{stat.value}</p>
              <p className="text-[#A1A1AA] text-[11px] font-semibold tracking-wider uppercase mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Side Login Card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10 bg-[#080A08]">
        <div className="w-full max-w-md animate-page-enter">
          <Link to="/" className="flex lg:hidden items-center mb-8 w-fit">
            <Logo size="md" />
          </Link>

          <div className="glass-card rounded-2xl p-8">
            <div className="mb-7">
              <div className="lime-accent-line mb-4" />
              <h2 className="font-space-grotesk text-white text-3xl font-extrabold tracking-tight">Sign In</h2>
              <p className="text-[#A1A1AA] mt-1.5 text-sm">Enter your credentials to open your cockpit.</p>
            </div>

            {error && (
              <div className="mb-6 p-3.5 bg-red-500/10 border border-red-500/35 rounded-xl text-red-400 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Quick Fill Demo Credentials */}
              <div className="p-3.5 bg-[#171C17]/90 border border-[#292F29] rounded-xl">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#71717A] block mb-2.5">
                  Demo Access
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => { setEmail('demo@fittrack.com'); setPassword('Demo123!'); }}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#111411] border border-[#292F29] hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.2)] text-[#A1A1AA] hover:text-white transition-all cursor-pointer"
                  >
                    Demo User
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEmail('admin@fittrack.com'); setPassword('Admin123!'); }}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#111411] border border-[#292F29] hover:border-[#B6FF00]/60 hover:shadow-[0_0_22px_rgba(182,255,0,0.2)] text-[#A1A1AA] hover:text-[#B6FF00] transition-all cursor-pointer"
                  >
                    Admin User
                  </button>
                </div>
              </div>

              <div>
                <FieldLabel>Email or Username</FieldLabel>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={`${inputBaseClasses} pl-10 pr-4 py-3`}
                  />
                </div>
              </div>

              <div>
                <FieldLabel>Password</FieldLabel>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className={`${inputBaseClasses} pl-10 pr-11 py-3`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-[#B6FF00] rounded bg-[#171C17] border-[#292F29]"
                  />
                  <span className="text-[#A1A1AA] text-xs">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-[#B6FF00] text-xs font-semibold hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" loading={loading} size="lg" className="w-full">
                <span>Sign In</span> <ArrowRight size={14} />
              </Button>
            </form>

            <p className="text-center text-[#71717A] text-xs mt-6">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-[#B6FF00] font-semibold hover:underline">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
