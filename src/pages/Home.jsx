import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const COMPATIBILITY = {
  'O-': {
    give: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    receive: ['O-'],
    tag: 'Universal Donor'
  },
  'O+': {
    give: ['O+', 'A+', 'B+', 'AB+'],
    receive: ['O-', 'O+'],
    tag: 'Most Common Donor'
  },
  'A-': {
    give: ['A-', 'A+', 'AB-', 'AB+'],
    receive: ['O-', 'A-'],
    tag: 'Universal Platelet Donor'
  },
  'A+': {
    give: ['A+', 'AB+'],
    receive: ['O-', 'O+', 'A-', 'A+'],
    tag: 'High Demand'
  },
  'B-': {
    give: ['B-', 'B+', 'AB-', 'AB+'],
    receive: ['O-', 'B-'],
    tag: 'Rare Donor'
  },
  'B+': {
    give: ['B+', 'AB+'],
    receive: ['O-', 'O+', 'B-', 'B+'],
    tag: 'High Demand'
  },
  'AB-': {
    give: ['AB-', 'AB+'],
    receive: ['O-', 'A-', 'B-', 'AB-'],
    tag: 'Universal Plasma Donor'
  },
  'AB+': {
    give: ['AB+'],
    receive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    tag: 'Universal Recipient'
  }
};

function Counter({ target }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let current = 0;
    const inc = target / 50;

    const t = setInterval(() => {
      current += inc;
      if (current >= target) {
        setCount(target);
        clearInterval(t);
      } else {
        setCount(Math.floor(current));
      }
    }, 25);

    return () => clearInterval(t);
  }, [target]);

  return <>{count.toLocaleString()}+</>;
}

export default function Home() {
  const [selectedGroup, setSelectedGroup] = useState('O-');

  const stats = [
    {
      icon: 'users',
      bg: '#FEE2E2',
      color: '#DC2626',
      target: 150,
      label: 'Verified Donors'
    },
    {
      icon: 'hospital',
      bg: '#DBEAFE',
      color: '#2563EB',
      target: 45,
      label: 'Partner Hospitals'
    },
    {
      icon: 'tint',
      bg: '#D1FAE5',
      color: '#059669',
      target: 500,
      label: 'Blood Units Collected'
    },
    {
      icon: 'heartbeat',
      bg: '#FEF3C7',
      color: '#D97706',
      target: 1500,
      label: 'Lives Impacted'
    }
  ];

  const activeCompat = COMPATIBILITY[selectedGroup];

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-7 hero-content">
              <div
                className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.18)'
                }}
              >
                <div className="pulse-dot"></div>
                <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', fontWeight: 600 }}>
                  Smart 35-Day Inventory & Instant Emergency Allotment
                </span>
              </div>

              <h1 className="hero-title">
                Donate Blood,
                <br />
                Save Lives Today
              </h1>

              <p className="hero-subtitle">
                Every drop counts. Book a center visit or doorstep home blood collection,
                track live inventory, and generate instant hospital collection passes.
              </p>

              <div className="d-flex gap-3 flex-wrap mb-4">
                <Link to="/register?role=donor" className="hero-btn hero-btn-primary">
                  <i className="fas fa-heart"></i>
                  Become a Donor
                </Link>

                <Link to="/register?role=hospital" className="hero-btn hero-btn-secondary">
                  <i className="fas fa-hospital"></i>
                  Hospital Portal
                </Link>
              </div>

              {/* Trust Highlights */}
              <div className="d-flex flex-wrap gap-4 pt-2" style={{ color: 'rgba(255,255,255,0.78)', fontSize: '0.88rem' }}>
                <div>
                  <i className="fas fa-check-circle text-danger me-2"></i>
                  Doorstep Home Collection
                </div>
                <div>
                  <i className="fas fa-check-circle text-danger me-2"></i>
                  90-Day Health Cooldown Guard
                </div>
                <div>
                  <i className="fas fa-check-circle text-danger me-2"></i>
                  24/7 Emergency Pass
                </div>
              </div>
            </div>

            <div className="col-lg-5 d-none d-lg-block">
              <div className="floating-animation">
                <div className="blood-bag"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="py-5 bg-white border-bottom">
        <div className="container">
          <div className="row g-4">
            {stats.map((s) => (
              <div className="col-lg-3 col-md-6" key={s.label}>
                <div className="stat-card text-center">
                  <div
                    className="stat-icon mx-auto"
                    style={{ background: s.bg, color: s.color }}
                  >
                    <i className={`fas fa-${s.icon}`}></i>
                  </div>
                  <div className="stat-number">
                    <Counter target={s.target} />
                  </div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= INTERACTIVE BLOOD COMPATIBILITY ================= */}
      <section className="py-5" style={{ background: 'var(--light-gray)' }}>
        <div className="container">
          <div className="text-center mb-4">
            <span className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill mb-2 fw-bold">
              INTERACTIVE GUIDE
            </span>
            <h2 className="section-title">Blood Type Compatibility Checker</h2>
            <div className="section-divider"></div>
            <p className="text-muted">
              Select a blood group below to see who can receive from or donate to it
            </p>
          </div>

          <div className="dashboard-card p-4 p-md-5 mx-auto" style={{ maxWidth: 920 }}>
            {/* Blood Group Selector Buttons */}
            <div className="d-flex justify-content-center flex-wrap gap-2 mb-4">
              {Object.keys(COMPATIBILITY).map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setSelectedGroup(bg)}
                  className={`btn fw-bold px-4 py-2 rounded-3 ${
                    selectedGroup === bg ? 'btn-lifeflow' : 'btn-outline-lifeflow'
                  }`}
                  style={{ minWidth: 74 }}
                >
                  {bg}
                </button>
              ))}
            </div>

            <div className="text-center mb-4">
              <span className="badge bg-danger px-3 py-2 rounded-pill fs-6">
                Selected: {selectedGroup} • {activeCompat.tag}
              </span>
            </div>

            <div className="row g-4">
              <div className="col-md-6">
                <div className="p-4 rounded-4 h-100" style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}>
                  <h6 className="fw-bold text-danger mb-3">
                    <i className="fas fa-hand-holding-heart me-2"></i>
                    Can Donate Blood To ({activeCompat.give.length} Groups)
                  </h6>
                  <div className="d-flex flex-wrap gap-2">
                    {activeCompat.give.map((g) => (
                      <span
                        key={g}
                        className="badge bg-danger text-white px-3 py-2 rounded-3 fs-6"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="p-4 rounded-4 h-100" style={{ background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                  <h6 className="fw-bold text-primary mb-3">
                    <i className="fas fa-tint me-2"></i>
                    Can Receive Blood From ({activeCompat.receive.length} Groups)
                  </h6>
                  <div className="d-flex flex-wrap gap-2">
                    {activeCompat.receive.map((g) => (
                      <span
                        key={g}
                        className="badge bg-primary text-white px-3 py-2 rounded-3 fs-6"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= WHY DONATE ================= */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="text-center">
            <h2 className="section-title">Why Donate With LifeFlow?</h2>
            <div className="section-divider"></div>
          </div>

          <div className="row g-4 mt-2">
            {[
              {
                icon: 'heart',
                title: 'Save Up to 3 Lives',
                text: 'A single blood donation is screened, tracked with a 35-day shelf-life cycle, and dispatched to critical hospital patients.'
              },
              {
                icon: 'home',
                title: 'Home & Camp Flexibility',
                text: 'Book a doorstep Home Blood Collection slot or reserve your seat at an upcoming local Blood Donation Camp.'
              },
              {
                icon: 'shield-alt',
                title: 'Safe Medical Cooldown',
                text: 'Automated 90-day recovery tracking and pre-donation vitals screening ensure donor safety at every step.'
              }
            ].map((f) => (
              <div className="col-lg-4 col-md-6" key={f.title}>
                <div className="glass-card text-center h-100">
                  <div
                    className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 18,
                      background: 'var(--soft-red)',
                      fontSize: '1.85rem',
                      color: 'var(--primary-red)'
                    }}
                  >
                    <i className={`fas fa-${f.icon}`}></i>
                  </div>
                  <h5 className="fw-bold">{f.title}</h5>
                  <p className="text-muted mb-0">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PROCESS ================= */}
      <section className="py-5" style={{ background: 'var(--light-gray)' }}>
        <div className="container">
          <div className="text-center">
            <h2 className="section-title">How LifeFlow Works</h2>
            <div className="section-divider"></div>
            <p className="section-subtitle">4 simple steps from registration to life-saving impact</p>
          </div>

          <div className="row g-4">
            {[
              {
                n: 1,
                icon: 'user-plus',
                title: 'Register & Verify',
                text: 'Create your Donor or Hospital account and get verified by our medical staff'
              },
              {
                n: 2,
                icon: 'calendar-check',
                title: 'Book Slot / Home Visit',
                text: 'Choose a Center Visit, Blood Camp slot, or doorstep Home Collection'
              },
              {
                n: 3,
                icon: 'tint',
                title: 'Safe Donation',
                text: 'Quick hemoglobin & vitals check followed by an 8–10 minute donation'
              },
              {
                n: 4,
                icon: 'clipboard-check',
                title: 'Live Stock & Pass',
                text: 'Units enter 35-day tracked inventory and fulfill emergency hospital passes'
              }
            ].map((p) => (
              <div className="col-lg-3 col-md-6" key={p.n}>
                <div className="process-step">
                  <div className="step-number">{p.n}</div>
                  <div className="step-icon">
                    <i className={`fas fa-${p.icon}`} style={{ color: 'var(--primary-red)' }}></i>
                  </div>
                  <h5 className="fw-bold">{p.title}</h5>
                  <p className="text-muted small mb-0">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section
        className="py-5"
        style={{ background: 'linear-gradient(135deg, #DC2626, #991B1B)' }}
      >
        <div className="container text-center text-white">
          <h2 className="fw-bold mb-3">Ready to Make a Difference?</h2>
          <p className="mb-4" style={{ opacity: 0.9 }}>
            Join verified donors and partner hospitals saving lives every day.
          </p>

          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <Link
              to="/register?role=donor"
              className="hero-btn"
              style={{ background: 'white', color: 'var(--primary-red)' }}
            >
              <i className="fas fa-user-plus"></i>
              Become a Donor
            </Link>

            <Link to="/find-donor" className="hero-btn hero-btn-secondary">
              <i className="fas fa-search"></i>
              Find a Donor
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}