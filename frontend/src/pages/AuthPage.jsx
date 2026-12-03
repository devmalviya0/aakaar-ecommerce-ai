import { useState } from 'react';
import { Shield, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { validateEmail, validatePassword, validateRequired } from '../utils/validators';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const { login, signup } = useStore();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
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
    if (mode === 'login') {
      const session = login({ email: form.email });
      navigate(session.role === 'admin' ? '/admin' : '/account');
    } else {
      signup({ name: form.name, email: form.email });
      navigate('/account');
    }
  };

  const handleDemoLogin = (role) => {
    if (role === 'admin') {
      login({ email: 'admin@aakaar.studio', roleOverride: 'admin' });
      navigate('/admin');
    } else {
      login({ email: 'ananya.sharma@example.com', roleOverride: 'customer' });
      navigate('/account');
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
          Track handmade orders, save wishlists, and switch between customer or admin studio roles.
        </p>

        <div className="mt-6 grid grid-cols-2 rounded-full border border-ivory-border bg-ivory p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrors({});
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
            }}
            className={`rounded-full py-2 transition ${
              mode === 'signup' ? 'bg-forest text-ivory' : 'text-charcoal-muted'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {mode === 'signup' && (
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
          )}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-charcoal">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ananya@example.com"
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
          <button type="submit" className="btn-primary w-full">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 border-t border-ivory-border pt-5">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-muted">
            Quick Demo Access (Phase 2)
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleDemoLogin('customer')}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <UserCheck className="h-3.5 w-3.5" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin')}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Studio
            </button>
          </div>
          <p className="mt-3 text-center text-[11px] text-charcoal-muted">
            Real JWT & password hashing connect in Phases 3–5.
          </p>
        </div>
      </div>
    </div>
  );
}
