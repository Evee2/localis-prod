import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { login as loginRequest } from '../services/api';
import { isAuthenticated, setToken } from '../utils/auth';

function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/admin/dashboard';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated()) {
    navigate(redirectTo, { replace: true });
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const token = await loginRequest(username, password);
      setToken(token);
      navigate(redirectTo, { replace: true });
    } catch (submitError) {
      setError(submitError.message || 'Sign in failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="section-space">
      <div className="shell">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="card-surface bg-charcoal p-8 text-paper sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone">
              Admin Access
            </p>
            <h1 className="mt-4 text-4xl leading-tight">Sign in to manage Localis</h1>
            <p className="mt-5 text-base leading-7 text-stone">
              This is a portfolio project — sign-in is protected by a single
              shared admin credential rather than a full user system.
            </p>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm leading-7 text-stone">
                Requests are authorized with a signed, time-limited token
                verified independently by every write endpoint (create,
                update, delete) — not just gated on the frontend.
              </p>
            </div>
          </div>

          <form className="card-surface p-8 sm:p-10" onSubmit={handleSubmit} noValidate>
            <h2 className="text-3xl text-charcoal">Welcome back</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Sign in to review listings, update featured businesses, and
              manage the directory.
            </p>

            {error ? (
              <p
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {error}
              </p>
            ) : null}

            <div className="mt-8 space-y-5">
              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-charcoal">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="input-base"
                  placeholder="admin"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-charcoal"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="input-base"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <button type="submit" className="button-primary mt-8 w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default AdminLogin;
