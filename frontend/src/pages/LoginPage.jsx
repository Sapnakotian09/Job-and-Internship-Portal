import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Mail, Lock, AlertCircle } from 'lucide-react';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login(email.trim(), password);
      const defaultPath = loggedUser.role.toLowerCase() === 'recruiter'
        ? '/recruiter/dashboard'
        : '/applicant/dashboard';
      const destination = location.state?.from?.pathname || defaultPath;
      navigate(destination, { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail || 'Invalid email or password.';
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (sampleEmail, samplePassword) => {
    setEmail(sampleEmail);
    setPassword(samplePassword);
    setError('');
  };

  return (
    <div style={{ padding: '3rem 1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 140px)' }}>
      <div style={{ maxWidth: '420px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div className="brand-icon-box" style={{ width: '42px', height: '42px', margin: '0 auto 0.8rem' }}>
            <Briefcase size={22} />
          </div>
          <h1 style={{ fontSize: '1.5rem', color: 'var(--slate-900)' }}>Login to JobConnect</h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Enter your email and password to continue
          </p>
        </div>

        <div className="form-card">
          {error && (
            <div style={{ background: 'var(--danger-50)', border: '1px solid #fecaca', color: '#991b1b', padding: '0.7rem', borderRadius: 'var(--radius-md)', fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.1rem' }}>
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: '2.35rem' }}
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail size={16} color="var(--slate-400)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: '2.35rem' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Lock size={16} color="var(--slate-400)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.4rem' }}
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.88rem', color: 'var(--slate-600)' }}>
            New user?{' '}
            <Link to="/register" style={{ fontWeight: 600, color: 'var(--primary-600)' }}>
              Register here
            </Link>
          </div>
        </div>

        <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: '#ffffff', border: '1px solid var(--slate-200)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--slate-500)', textAlign: 'center' }}>
          <div style={{ marginBottom: '0.35rem', fontWeight: 600, color: 'var(--slate-600)' }}>Test Accounts (Password: password123)</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button
              type="button"
              onClick={() => fillCredentials('applicant@gmail.com', 'password123')}
              style={{ background: 'none', color: 'var(--primary-600)', textDecoration: 'underline', fontSize: '0.8rem' }}
            >
              Fill Applicant
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('recruiter@technova.com', 'password123')}
              style={{ background: 'none', color: 'var(--primary-600)', textDecoration: 'underline', fontSize: '0.8rem' }}
            >
              Fill Recruiter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
