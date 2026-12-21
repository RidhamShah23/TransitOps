import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'sonner';
import {
  Truck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
} from 'lucide-react';
import Field from '../../components/ui/Field';
import TextInput from '../../components/ui/TextInput';

const SignIn = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.registered) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state?.registered]);

  const validateField = (name, value) => {
    if (name === 'email') {
      return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Enter a valid email address' : '';
    }
    return value.length < 1 ? 'Password is required' : '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (validateField('email', formData.email)) newErrors.email = validateField('email', formData.email);
    if (validateField('password', formData.password)) newErrors.password = validateField('password', formData.password);
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setIsLoading(true);
    const result = await login(formData.email, formData.password);
    setIsLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      // Pending or rejected accounts get a clear message
      toast.error(result?.error || 'Invalid email or password');
    }
  };

  return (
    <div className="w-full max-w-md animate-fade-in">
      <div className="text-center mb-10">
        <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-brand-50)] flex items-center justify-center">
            <Truck className="w-7 h-7 text-[var(--color-brand-600)]" strokeWidth={1.5} />
          </div>
          <span className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">TransitOps</span>
        </Link>
        <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-2 tracking-tight">Welcome Back</h1>
        <p className="text-[var(--text-secondary)] text-lg">Sign in to manage your fleet operations</p>
      </div>

      <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Field
            label="Email Address"
            required
            htmlFor="email"
            error={errors.email}
          >
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
              <TextInput
                id="email"
                name="email"
                type="email"
                className="pl-11"
                placeholder="john@company.com"
                value={formData.email}
                onChange={handleChange}
                disabled={isLoading}
                autoComplete="email"
              />
            </div>
          </Field>

          <Field
            label="Password"
            required
            htmlFor="password"
            error={errors.password}
          >
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
              <TextInput
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="pl-11 pr-11"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
                autoComplete="current-password"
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

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-6 rounded-xl bg-[var(--color-brand-600)] text-white font-semibold text-base hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-[var(--accent-soft)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Signing In...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Sign In
                <LogIn className="w-5 h-5" />
              </span>
            )}
          </button>
        </form>
      </div>

      <p className="text-center text-sm text-[var(--text-secondary)] mt-8">
        Don't have an account?{' '}
        <Link to="/signup" className="font-semibold text-[var(--color-brand-600)] hover:underline">
          Create Account
        </Link>
      </p>
    </div>
  );
};

export default SignIn;
