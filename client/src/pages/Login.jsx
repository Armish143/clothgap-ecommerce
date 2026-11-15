import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { errorMessage } from '../api.js';
import { useAuth } from '../context/contexts.js';

// One form for both pages: <AuthForm mode="login" /> and <AuthForm mode="register" />
export function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Already logged in: nothing to do on this page.
  if (user && !busy) return <Navigate to={from || (user.role === 'admin' ? '/admin' : '/')} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const loggedIn = isRegister
        ? await register(form)
        : await login({ email: form.email, password: form.password });
      navigate(from || (loggedIn.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="container auth">
      <form className="card auth-card" onSubmit={submit}>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">
          {isRegister ? 'Sign up to place orders and track them.' : 'Log in to check out and see your orders.'}
        </p>

        {error && <p className="alert alert-error">{error}</p>}

        {isRegister && (
          <label>
            Full name
            <input name="name" value={form.name} onChange={onChange} required autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={onChange} required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            required
            minLength={isRegister ? 8 : undefined}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
          {isRegister && <span className="muted small">At least 8 characters.</span>}
        </label>

        <button className="btn btn-primary btn-wide" disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
        </button>

        <p className="muted center-text">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Link to={isRegister ? '/login' : '/register'} state={location.state}>
            {isRegister ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function Login() {
  return <AuthForm mode="login" />;
}
