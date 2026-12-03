import { useState } from 'react';
import { Loader2, Shield, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { validateEmail, validatePassword, validateRequired } from '../utils/validators';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', city: 'Bengaluru' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, signup } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (mode === 'signup') {
      const nameErr = validateRequired(form.name, 'Full name');
      if (nameErr) nextErrors.name = nameErr;
    }
    const emailErr = validateEmail(form.email);
    const passErr = validatePassword(form.password);
    if (emailErr) nextErrors.email = emailErr;
    if (passErr) nextErrors.password = passErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setServerError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const session = await login({ email: form.email, password: form.password });
        navigate(session.role === 'admin' ? '/admin' : '/account');
      } else {
        await signup({
          name: form.name,
          email: form.email,
          password: form.password,
          city: form.city,
        });
        navigate('/account');
      }
    } catch (err) {
      setServerError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setServerError('');
    setSubmitting(true);
    try {
      const session = await login({ roleOverride: role });
      navigate(session.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      setServerError(err.message || 'Unable to reach FastAPI server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6 animate-fade-up">
      <div className="rounded-3xl border border-ivory-border bg-white/85 p-8 shadow-soft">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
          Aakaar Member
        </p>
        <h1 className="mt-2 text-center font-serif text-4xl font-medium text-charcoal">
          {mode === 'login' ? 'Welcome Back' : 'Create an Account'}
        </h1>
        <p className="mt-2 text-center text-xs text-charcoal-muted">
          Track handmade orders, save wishlists, and authenticate securely via JWT.
        </p>

        <div className="mt-6 grid grid-cols-2 rounded-full border border-ivory-border bg-ivory p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrors({});
              setServerError('');
            }}
            className={`rounded-full py-2 transition ${
              mode === 'login' ? 'bg-forest text-ivory' : 'text-charcoal-muted'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrors({});
              setServerError('');
            }}
            className={`rounded-full py-2 transition ${
              mode === 'signup' ? 'bg-forest text-ivory' : 'text-charcoal-muted'
            }`}
          >
            Sign Up
          </button>
        </div>

        {serverError && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-blush bg-blush-light/60 px-4 py-2.5 text-xs text-charcoal"
          >
            {serverError}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-charcoal">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ananya Sharma"
                  className="editorial-input"
                />
                {errors.name && <p className="mt-1 text-xs text-blush-dark">{errors.name}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-charcoal">City</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru"
                  className="editorial-input"
                />
              </div>
            </>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-charcoal">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ananya.sharma@example.com"
              className="editorial-input"
            />
            {errors.email && <p className="mt-1 text-xs text-blush-dark">{errors.email}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-charcoal">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="editorial-input"
            />
            {errors.password && <p className="mt-1 text-xs text-blush-dark">{errors.password}</p>}
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : mode === 'login' ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-ivory-border pt-5">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-muted">
            Demo JWT Accounts (PostgreSQL Seeded)
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemoLogin('customer')}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <UserCheck className="h-3.5 w-3.5" />
              Customer
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemoLogin('admin')}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
