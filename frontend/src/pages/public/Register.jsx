import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, AtSign, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import Button from '../../components/ui/Button.jsx';
import { FieldLabel, inputBaseClasses } from '../../components/ui/Primitives.jsx';
import Logo from '../../components/Logo.jsx';
import ThemeToggle from '../../components/ThemeToggle.jsx';

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

function validatePassword(password) {
  const errors = [];
  if (password.length < 8) errors.push('At least 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('At least one uppercase letter');
  if (!/[0-9]/.test(password)) errors.push('At least one number');
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('At least one special character');
  return errors;
}

const perks = [
  'Unlimited workout & exercise logs',
  'Automated daily calorie & macro breakdown',
  'Body measurement & weight history',
  'Personal goals & CSV/report exports',
];

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Full name is required.';
    if (!form.username.trim()) errors.username = 'Username is required.';
    if (!form.email.trim()) {
      errors.email = 'Email is required.';
    } else if (!validateEmail(form.email)) {
      errors.email = 'Enter a valid email address.';
    }
    const pwErrors = validatePassword(form.password);
    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (pwErrors.length > 0) {
      errors.password = pwErrors.join(', ') + '.';
    }
    if (!form.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    try {
      setLoading(true);
      setError('');
      await register({
        name: form.name,
        username: form.username,
        email: form.email,
        password: form.password,
      });
      toast.success('Account created! Welcome to FITTRACK PRO.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = getPasswordStrength(form.password);
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Elite'];
  const strengthColors = ['', '#EF4444', '#F59E0B', '#EAB308', '#8ED600', '#B6FF00'];

  const fields = [
    { key: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe', icon: User, autoComplete: 'name' },
    { key: 'username', label: 'Username', type: 'text', placeholder: 'johndoe', icon: AtSign, autoComplete: 'username' },
    { key: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com', icon: Mail, autoComplete: 'email' },
  ];

  return (
    <div className="min-h-screen bg-[#080A08] text-white selection:bg-[#B6FF00] selection:text-[#080A08] flex relative overflow-hidden">
      <div className="fixed top-5 right-5 z-50">
        <ThemeToggle />
      </div>
      {/* Left Editorial Panel */}
      <div className="keep-dark hidden lg:flex lg:w-5/12 xl:w-1/2 relative flex-col justify-between p-12 xl:p-16 bg-[#080A08] border-r border-[#292F29] overflow-hidden">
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

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-3">
            <span className="lime-accent-line" />
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B6FF00]">
              New Membership
            </span>
          </div>
          <h1 className="text-4xl xl:text-5xl font-space-grotesk font-extrabold text-white leading-[1.04] tracking-tight">
            EVERY REP <br />
            <span className="lime-gradient-text">COUNTS.</span>
          </h1>
          <p className="text-[#A1A1AA] text-base leading-relaxed">
            Set up your private training, nutrition, and goal cockpit in seconds.
          </p>
          <div className="space-y-3 pt-2">
            {perks.map((text) => (
              <div key={text} className="flex items-center gap-2.5 text-sm text-[#E4E7E4]">
                <CheckCircle2 size={15} className="text-[#B6FF00] shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
          {[
            { val: '10K+', label: 'Members' },
            { val: '50K+', label: 'Workouts' },
            { val: '95%', label: 'Satisfaction' },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-space-grotesk font-extrabold text-white counter">{s.val}</p>
              <p className="text-[11px] uppercase tracking-wider text-[#A1A1AA] mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-[#080A08]">
        <div className="w-full max-w-md animate-page-enter">
          <Link to="/" className="flex lg:hidden items-center mb-8 w-fit">
            <Logo size="md" />
          </Link>

          <div className="glass-card rounded-2xl p-8">
            <div className="mb-6">
              <div className="lime-accent-line mb-4" />
              <h2 className="text-3xl font-space-grotesk font-extrabold text-white tracking-tight">
                Create Account
              </h2>
              <p className="text-[#A1A1AA] text-sm mt-1">
                Start tracking your workouts and nutrition cleanly.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/35 rounded-xl text-red-400 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {fields.map(({ key, label, type, placeholder, icon: Icon, autoComplete }) => (
                <div key={key}>
                  <FieldLabel>{label}</FieldLabel>
                  <div className="relative">
                    <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" />
                    <input
                      type={type}
                      name={key}
                      value={form[key]}
                      onChange={handleChange}
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      className={`${inputBaseClasses} pl-10 pr-4 py-3 ${
                        fieldErrors[key] ? '!border-red-500' : ''
                      }`}
                    />
                  </div>
                  {fieldErrors[key] && (
                    <p className="mt-1 text-red-400 text-xs">{fieldErrors[key]}</p>
                  )}
                </div>
              ))}

              <div>
                <FieldLabel>Password</FieldLabel>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 8 characters"
                    autoComplete="new-password"
                    className={`${inputBaseClasses} pl-10 pr-11 py-3 ${
                      fieldErrors.password ? '!border-red-500' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {form.password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className="h-1 flex-1 rounded-full transition-colors"
                          style={{ background: i <= pwStrength ? (strengthColors[pwStrength] || '#B6FF00') : '#292F29' }}
                        />
                      ))}
                    </div>
                    <p className="text-[11px]" style={{ color: strengthColors[pwStrength] || '#71717A' }}>
                      {pwStrength > 0 ? `${strengthLabels[pwStrength]} password` : ''}
                    </p>
                  </div>
                )}
                {fieldErrors.password && (
                  <p className="mt-1 text-red-400 text-xs">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <FieldLabel>Confirm Password</FieldLabel>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={`${inputBaseClasses} pl-10 pr-11 py-3 ${
                      fieldErrors.confirmPassword ? '!border-red-500' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-red-400 text-xs">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              <Button type="submit" loading={loading} size="lg" className="w-full mt-2">
                <span>Create Account</span> <ArrowRight size={14} />
              </Button>
            </form>

            <p className="text-center text-[#71717A] text-xs mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-[#B6FF00] font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
