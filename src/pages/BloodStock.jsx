import { useEffect, useState } from 'react';
import { getData } from '../utils/storage.js';

export default function BloodStock() {
  const [stock, setStock] = useState([]);
  const [search, setSearch] = useState('');
  const [updated] = useState(() => new Date().toLocaleString());

  useEffect(() => {
    setStock(getData('blood_stock'));
  }, []);

  const filtered = stock.filter((s) =>
    search ? s.group.toUpperCase() === search.toUpperCase() : true
  );

  return (
    <section className="py-5 page-transition">
      <div className="container">
        <div className="text-center">
          <h2 className="section-title">Blood Stock Availability</h2>
          <div className="section-divider"></div>
          <p className="section-subtitle">Real-time blood inventory across all blood groups</p>
        </div>

        <div className="row justify-content-center mb-4">
          <div className="col-md-6">
            <div className="input-group">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control form-control-lifeflow"
                placeholder="Search blood group (e.g., A+, O-)"
              />
              <button className="btn btn-lifeflow">
                <i className="fas fa-search"></i>
              </button>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {filtered.map((item) => {
            const statusClass =
              item.status === 'Critical' ? 'border-danger' : item.status === 'Low' ? 'border-warning' : 'border-success';
            const color =
              item.status === 'Critical' ? '#DC2626' : item.status === 'Low' ? '#D97706' : '#059669';
            const icon =
              item.status === 'Critical' ? 'exclamation-triangle' : item.status === 'Low' ? 'exclamation-circle' : 'check-circle';
            return (
              <div className="col-lg-3 col-md-4 col-6" key={item.group}>
                <div className={`blood-stock-card ${statusClass}`} style={{ borderWidth: 2 }}>
                  <div className="blood-group-display" style={{ color }}>{item.group}</div>
                  <div className="units-count">{item.units} Units</div>
                  <span className={`status-badge status-${item.status.toLowerCase()}`}>{item.status}</span>
                  <div className="mt-2">
                    <i className={`fas fa-${icon}`} style={{ color }}></i>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="row mt-5">
          <div className="col-lg-8 mx-auto">
            <div className="glass-card">
              <h5 className="fw-bold mb-3">
                <i className="fas fa-info-circle text-danger me-2"></i>Blood Stock Information
              </h5>
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="d-flex align-items-center gap-2">
                    <span className="status-badge status-sufficient">Sufficient</span>
                    <small className="text-muted">More than 5 units available</small>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="d-flex align-items-center gap-2">
                    <span className="status-badge status-low">Low</span>
                    <small className="text-muted">3-5 units available</small>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="d-flex align-items-center gap-2">
                    <span className="status-badge status-critical">Critical</span>
                    <small className="text-muted">Less than 3 units</small>
                  </div>
                </div>
              </div>
              <hr />
              <p className="text-muted small mb-0">
                <i className="fas fa-clock me-1"></i> Last updated: {updated}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
