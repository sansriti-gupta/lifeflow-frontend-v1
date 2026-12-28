import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = [
  { id: 'donor', label: 'Donor', icon: 'heart' },
  { id: 'hospital', label: 'Hospital', icon: 'hospital' },
  { id: 'staff', label: 'Staff', icon: 'user-nurse' },
  { id: 'admin', label: 'Admin', icon: 'user-shield' }
];

export default function Login() {
  const [role, setRole] = useState('donor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email or username.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    const result = await login(email, password, role);
    setLoading(false);

    if (result.success) {
      navigate(`/${result.user.role}-dashboard`, { replace: true });
    } else {
      setError(result.message || 'Login failed');
    }
  };

  return (
    <section className="auth-page">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-8">
            <div className="auth-card page-transition">
              {/* Top Back Link */}
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Link to="/" className="text-decoration-none text-muted small fw-semibold">
                  <i className="fas fa-arrow-left me-1"></i> Back to Home
                </Link>
                <span className="badge bg-danger-subtle text-danger rounded-pill">
                  Secure Portal
                </span>
              </div>

              {/* Header */}
              <div className="auth-header">
                <div className="auth-icon">
                  <i className="fas fa-tint"></i>
                </div>
                <h3 className="fw-bold mb-1">Welcome Back</h3>
                <p className="text-muted small mb-0">
                  Select your role and login to LifeFlow
                </p>
              </div>

              {/* Interactive Role Selector Pills */}
              <div className="mb-4">
                <label className="form-label-lifeflow">Login As</label>
                <div className="row g-2">
                  {ROLES.map((r) => {
                    const active = role === r.id;
                    return (
                      <div className="col-6 col-sm-3" key={r.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setRole(r.id);
                            setError('');
                          }}
                          className={`w-100 py-2 px-1 rounded-3 border text-center fw-semibold transition ${
                            active
                              ? 'bg-danger text-white border-danger shadow-sm'
                              : 'bg-light text-dark border-light-subtle'
                          }`}
                          style={{ fontSize: '0.82rem', transition: 'all 0.2s ease' }}
                        >
                          <i className={`fas fa-${r.icon} d-block mb-1`}></i>
                          {r.label}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="alert alert-danger py-2 px-3 small">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={submit}>
                {/* Email / Username */}
                <div className="mb-3">
                  <label className="form-label-lifeflow">
                    {role === 'admin' ? 'Email / Username' : 'Email Address'}
                  </label>
                  <input
                    type={role === 'admin' ? 'text' : 'email'}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    className="form-control form-control-lifeflow"
                    placeholder={
                      role === 'admin'
                        ? 'Enter admin username or email'
                        : `Enter your ${role} email`
                    }
                    required
                  />
                </div>

                {/* Password */}
                <div className="mb-4">
                  <label className="form-label-lifeflow">Password</label>
                  <div className="position-relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
                      className="form-control form-control-lifeflow pe-5"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      className="btn position-absolute end-0 top-0 h-100 text-muted"
                      onClick={() => setShowPass((v) => !v)}
                      style={{ border: 'none', background: 'transparent' }}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                    >
                      <i className={`fas fa-eye${showPass ? '-slash' : ''}`}></i>
                    </button>
                  </div>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-lifeflow w-100 mb-3 py-2"
                >
                  <i className="fas fa-sign-in-alt"></i>
                  {loading ? 'Signing in...' : `Login as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                </button>
              </form>

              {/* Register */}
              <div className="text-center pt-2 border-top">
                <p className="text-muted small mb-2">
                  New to LifeFlow? Create a Donor or Hospital account
                </p>
                <Link to="/register" className="btn btn-outline-lifeflow btn-sm w-100">
                  <i className="fas fa-user-plus"></i> Register Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}