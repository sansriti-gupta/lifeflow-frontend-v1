import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer-lifeflow">
      <div className="container">
        {/* Top Emergency Banner */}
        <div
          className="p-4 rounded-4 mb-5 d-flex flex-column flex-md-row align-items-center justify-content-between gap-3"
          style={{
            background: 'linear-gradient(135deg, rgba(220,38,38,0.22), rgba(153,27,27,0.35))',
            border: '1px solid rgba(248,113,113,0.3)'
          }}
        >
          <div className="d-flex align-items-center gap-3">
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 14,
                background: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.35rem',
                flexShrink: 0
              }}
            >
              <i className="fas fa-ambulance text-white"></i>
            </div>
            <div>
              <h5 className="mb-1 text-white">Need Urgent Blood Support?</h5>
              <p className="mb-0 small" style={{ color: 'rgba(255,255,255,0.8)' }}>
                24/7 Emergency Blood Bank Desk & Instant Collection Pass Allotment
              </p>
            </div>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <Link to="/find-donor" className="btn btn-light text-danger fw-bold px-3 py-2 rounded-3">
              <i className="fas fa-search me-1"></i> Find Donor
            </Link>
            <Link to="/register?role=donor" className="btn btn-danger fw-bold px-3 py-2 rounded-3">
              <i className="fas fa-hand-holding-heart me-1"></i> Register to Donate
            </Link>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div
                className="brand-icon"
                style={{
                  width: 42,
                  height: 42,
                  background: 'linear-gradient(135deg,#DC2626,#991B1B)',
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white'
                }}
              >
                <i className="fas fa-tint"></i>
              </div>
              <div>
                <h5 className="mb-0">LifeFlow</h5>
                <small style={{ color: 'rgba(255,255,255,0.6)' }}>Smart Blood Bank System</small>
              </div>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.94rem' }}>
              Connecting verified blood donors, partner hospitals, and blood camps with real-time
              35-day inventory tracking and instant emergency passes.
            </p>
            <div className="d-flex gap-3 mt-3">
              <a href="#facebook" onClick={(e) => e.preventDefault()} aria-label="Facebook">
                <i className="fab fa-facebook fa-lg"></i>
              </a>
              <a href="#twitter" onClick={(e) => e.preventDefault()} aria-label="Twitter">
                <i className="fab fa-twitter fa-lg"></i>
              </a>
              <a href="#instagram" onClick={(e) => e.preventDefault()} aria-label="Instagram">
                <i className="fab fa-instagram fa-lg"></i>
              </a>
              <a href="#linkedin" onClick={(e) => e.preventDefault()} aria-label="LinkedIn">
                <i className="fab fa-linkedin fa-lg"></i>
              </a>
            </div>
          </div>

          <div className="col-lg-2 col-md-6">
            <h5>Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/">Home</Link></li>
              <li className="mb-2"><Link to="/about">About Us</Link></li>
              <li className="mb-2"><Link to="/blood-camps">Blood Camps</Link></li>
              <li className="mb-2"><Link to="/donation-centers">Donation Centers</Link></li>
              <li className="mb-2"><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h5>For Users</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/register?role=donor">Become a Donor</Link></li>
              <li className="mb-2"><Link to="/register?role=hospital">Register Hospital</Link></li>
              <li className="mb-2"><Link to="/find-donor">Search Verified Donors</Link></li>
              <li className="mb-2"><Link to="/login">Staff & Admin Portal</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h5>Contact Info</h5>
            <ul className="list-unstyled" style={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.93rem' }}>
              <li className="mb-2">
                <i className="fas fa-map-marker-alt text-danger me-2"></i>
                Central Blood Bank, Bailey Road, Patna
              </li>
              <li className="mb-2">
                <i className="fas fa-phone text-danger me-2"></i>
                +91 98765 43210
              </li>
              <li className="mb-2">
                <i className="fas fa-envelope text-danger me-2"></i>
                support@lifeflow.org
              </li>
              <li className="mb-2">
                <i className="fas fa-clock text-danger me-2"></i>
                24/7 Emergency Blood Service
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom text-center">
          <p className="mb-0 small" style={{ color: 'rgba(255,255,255,0.55)' }}>
            &copy; 2026 LifeFlow – Smart Blood Bank Management System. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}