import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function DashboardShell({ title, badge, links, active, onNavigate, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/');
  };

  const displayName = user?.hospitalName || user?.name || title || 'User';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-lifeflow">
        <div className="container-fluid px-3 px-lg-4">
          <div className="navbar-brand navbar-brand-lifeflow mb-0">
            <div className="brand-icon">
              <i className="fas fa-tint"></i>
            </div>
            <span>LifeFlow</span>
            {badge && (
              <span
                className={`badge bg-${badge.color} rounded-pill`}
                style={{ fontSize: '0.72rem', letterSpacing: '0.4px' }}
              >
                {badge.text}
              </span>
            )}
          </div>

          <div className="ms-auto d-flex align-items-center gap-3">
            <div className="d-none sm-flex d-sm-flex align-items-center gap-2 bg-light px-3 py-1 rounded-pill border">
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #DC2626, #991B1B)',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {initials}
              </div>
              <div className="lh-1">
                <div className="fw-bold text-dark" style={{ fontSize: '0.84rem' }}>
                  {displayName}
                </div>
                <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                  {badge?.text || 'Portal'}
                </small>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline-lifeflow btn-sm py-1 px-3"
            >
              <i className="fas fa-sign-out-alt"></i>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="container-fluid">
        <div className="row">
          {/* Desktop Sidebar */}
          <div className="col-lg-2 d-none d-lg-block px-0">
            <div className="sidebar-lifeflow d-flex flex-column justify-content-between">
              <div>
                <div className="px-3 mb-2">
                  <small
                    className="text-uppercase text-muted fw-bold"
                    style={{ fontSize: '0.68rem', letterSpacing: '0.08em' }}
                  >
                    Navigation Menu
                  </small>
                </div>
                {links.map((l) => (
                  <a
                    key={l.section}
                    href={`#${l.section}`}
                    className={`sidebar-link${active === l.section ? ' active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(l.section);
                    }}
                  >
                    <i className={`fas fa-${l.icon}`}></i>
                    <span>{l.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Horizontal Nav */}
          <div className="col-12 d-lg-none px-0">
            <div className="bg-white p-2 border-bottom d-flex gap-2 overflow-auto shadow-sm">
              {links.map((l) => (
                <button
                  key={l.section}
                  type="button"
                  className={`filter-pill text-nowrap d-inline-flex align-items-center gap-1${
                    active === l.section ? ' active' : ''
                  }`}
                  onClick={() => onNavigate(l.section)}
                >
                  <i className={`fas fa-${l.icon}`}></i>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Workspace */}
          <div className="col-lg-10">
            <div key={active} className="p-3 p-md-4 page-transition">
              {children}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}