import { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/blood-camps', label: 'Blood Camps' },
  { to: '/donation-centers', label: 'Donation Centers' },
  { to: '/find-donor', label: 'Find Donor' },
  { to: '/contact', label: 'Contact' }
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className={`navbar navbar-expand-lg navbar-lifeflow${scrolled ? ' scrolled' : ''}`}>
      <div className="container">
        <Link className="navbar-brand navbar-brand-lifeflow" to="/">
          <div className="brand-icon">
            <i className="fas fa-tint"></i>
          </div>
          <div>
            <span>LifeFlow</span>
            <span
              className="d-none d-sm-inline-block ms-2 badge bg-danger-subtle text-danger border border-danger-subtle"
              style={{ fontSize: '0.65rem', verticalAlign: 'middle' }}
            >
              24/7 LIVE
            </span>
          </div>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav mx-auto gap-1">
            {links.map((l) => (
              <li className="nav-item" key={l.to}>
                <NavLink
                  end={l.end}
                  to={l.to}
                  className={({ isActive }) =>
                    'nav-link nav-link-lifeflow' + (isActive ? ' active' : '')
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">
            {user ? (
              <>
                <Link
                  to={`/${user.role}-dashboard`}
                  className="btn btn-nav d-flex align-items-center gap-2"
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.22)',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {getInitials(user.name || user.hospitalName)}
                  </span>
                  <span>Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-outline-lifeflow btn-sm py-2 px-3"
                  title="Logout"
                >
                  <i className="fas fa-sign-out-alt"></i>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-lifeflow btn-sm py-2 px-3">
                  <i className="fas fa-sign-in-alt me-1"></i> Login
                </Link>
                <Link to="/register" className="btn btn-nav">
                  <i className="fas fa-heart me-1"></i> Donate / Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}