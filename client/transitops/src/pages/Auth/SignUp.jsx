import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLES, ROLE_LABELS, ROLE_DESCRIPTIONS, ROLE_ICONS } from '../../constants/roles';
import { toast } from 'sonner';
import {
  Truck,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import Field from '../../components/ui/Field';
import TextInput from '../../components/ui/TextInput';

// Self-service signup must never grant the Fleet Manager (admin) role.
const SIGNUP_ROLES = [ROLES.DISPATCHER, ROLES.SAFETY_OFFICER, ROLES.FINANCIAL_ANALYST];

const SignUp = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: SIGNUP_ROLES[0],
    agreeTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState(SIGNUP_ROLES[0]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Enter a valid email address';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!formData.agreeTerms) newErrors.agreeTerms = 'You must agree to the terms and conditions';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setFormData((prev) => ({ ...prev, role }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    const result = await signup(formData.name, formData.email, formData.password, formData.role);
    setIsLoading(false);
    if (result.success) {
      toast.success('Account created successfully!', {
        description: result.message || 'Your account is pending admin approval.',
        duration: 8000,
      });
      navigate('/login', { state: { registered: true, email: formData.email } });
    } else {
      toast.error(result.error || 'Signup failed. Please try again.');
    }
  };

  const passwordStrength = (password) => {
    if (!password) return { score: 0, label: '', barClass: 'bg-gray-300' };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score <= 2) return { score, label: 'Weak', barClass: 'bg-red-500' };
    if (score <= 3) return { score, label: 'Fair', barClass: 'bg-yellow-500' };
    if (score <= 4) return { score, label: 'Good', barClass: 'bg-blue-500' };
    return { score, label: 'Strong', barClass: 'bg-green-500' };
  };

  const strength = passwordStrength(formData.password);

  return (
    <div className="w-full max-w-2xl animate-fade-in">
      <div className="text-center mb-8">
        <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-brand-50)] flex items-center justify-center">
            <Truck className="w-6 h-6 text-[var(--color-brand-600)]" strokeWidth={1.5} />
          </div>
          <span className="text-3xl font-bold text-[var(--text-primary)]">TransitOps</span>
        </Link>
        <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-2 tracking-tight">Create Your Account</h1>
        <p className="text-[var(--text-secondary)]">Choose your role and start managing your fleet</p>
      </div>

      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-8">
        {/* Role Selection */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4">Select Your Role</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SIGNUP_ROLES.map((value) => {
              const IconComponent = ROLE_ICONS[value];
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleRoleSelect(value)}
                  className={`relative p-4 rounded-2xl border-2 transition-all duration-200 text-left group ${
                    selectedRole === value
                      ? 'border-[var(--color-brand-600)] bg-[var(--color-brand-50)]'
                      : 'border-[var(--card-border)] hover:border-[var(--color-brand-600)]/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="w-11 h-11 rounded-2xl bg-[var(--background)] flex items-center justify-center">
                      <IconComponent className="w-6 h-6 text-[var(--text-secondary)]" strokeWidth={1.5} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[var(--text-primary)]">{ROLE_LABELS[value]}</div>
                      <div className="text-xs text-[var(--text-tertiary)] mt-0.5 leading-tight">{ROLE_DESCRIPTIONS[value]}</div>
                    </div>
                    {selectedRole === value && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[var(--color-brand-600)] text-white flex items-center justify-center">
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Field label="Full Name" required htmlFor="name" error={errors.name}>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
              <TextInput
                id="name"
                name="name"
                className="pl-11"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                disabled={isLoading}
                autoComplete="name"
              />
            </div>
          </Field>

          <Field label="Email Address" required htmlFor="signup-email" error={errors.email}>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
              <TextInput
                id="signup-email"
                name="email"
                type="email"
                className="pl-11"
                placeholder="you@company.com"
                value={formData.email}
                onChange={handleChange}
                disabled={isLoading}
                autoComplete="email"
              />
            </div>
          </Field>

          <Field label="Password" required htmlFor="signup-password" error={errors.password}>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
              <TextInput
                id="signup-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="pl-11 pr-11"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </Field>

          {formData.password && (
            <div className="space-y-1.5">
              <div className="h-1.5 rounded-full bg-[var(--color-surface-100)] overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-300 ${strength.barClass}`} style={{ width: `${(strength.score / 5) * 100}%` }} />
              </div>
              <p className="text-xs text-[var(--text-tertiary)]">{strength.label}</p>
            </div>
          )}

          <Field label="Confirm Password" required htmlFor="confirmPassword" error={errors.confirmPassword}>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
              <TextInput
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                className="pl-11"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
          </Field>

          <Field label="Terms & Conditions" required error={errors.agreeTerms}>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.agreeTerms}
                onChange={(e) => setFormData((prev) => ({ ...prev, agreeTerms: e.target.checked }))}
                className="mt-1"
              />
              <span className="text-sm text-[var(--text-secondary)]">I agree to the Terms and Conditions</span>
            </label>
          </Field>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-6 rounded-xl bg-[var(--color-brand-600)] text-white font-semibold text-base hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-[var(--accent-soft)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Creating Account...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Create Account
                <ArrowRight className="w-5 h-5" />
              </span>
            )}
          </button>
        </form>
      </div>

      <p className="text-center text-sm text-[var(--text-secondary)] mt-8">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[var(--color-brand-600)] hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  );
};

export default SignUp;
