import { useEffect, useState } from 'react';
import { getData } from '../utils/storage.js';

export default function DonationCenters() {
  const [centers, setCenters] = useState([]);
  const [search, setSearch] = useState('');
  const [view, setView] = useState('list');

  useEffect(() => {
    setCenters(getData('donation_centers'));
  }, []);

  const filtered = centers.filter((c) => {
    const s = search.toLowerCase();
    return c.city.toLowerCase().includes(s) || c.name.toLowerCase().includes(s);
  });

  return (
    <section className="py-5 page-transition">
      <div className="container">
        <div className="text-center">
          <h2 className="section-title">Donation Centers</h2>
          <div className="section-divider"></div>
          <p className="section-subtitle">Find nearby blood donation centers</p>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control form-control-lifeflow"
              placeholder="Search by city or name"
            />
          </div>
          <div className="col-md-4">
            <select className="form-control form-control-lifeflow">
              <option value="">All Centers</option>
              <option value="open">Open Now</option>
              <option value="5km">Within 5 KM</option>
              <option value="10km">Within 10 KM</option>
              <option value="25km">Within 25 KM</option>
            </select>
          </div>
          <div className="col-md-4">
            <div className="btn-group w-100">
              <button
                className={`btn btn-outline-lifeflow${view === 'list' ? ' active' : ''}`}
                onClick={() => setView('list')}
              >
                <i className="fas fa-list"></i> List
              </button>
              <button
                className={`btn btn-outline-lifeflow${view === 'map' ? ' active' : ''}`}
                onClick={() => setView('map')}
              >
                <i className="fas fa-map"></i> Map
              </button>
            </div>
          </div>
        </div>

        {view === 'list' && (
          <div className="row g-4">
            {filtered.map((c) => (
              <div className="col-lg-6" key={c.id}>
                <div className="center-card h-100">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="fw-bold mb-0">{c.name}</h5>
                    <span className="badge bg-success">Open</span>
                  </div>
                  <div className="mb-2">
                    <i className="fas fa-map-marker-alt text-danger me-2"></i>
                    {c.address}, {c.city}, {c.state} - {c.pincode}
                  </div>
                  <div className="mb-2">
                    <i className="fas fa-phone text-danger me-2"></i>{c.phone}
                  </div>
                  <div className="mb-3">
                    <i className="fas fa-clock text-danger me-2"></i>{c.open} - {c.close}
                  </div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-lifeflow btn-sm flex-fill">
                      <i className="fas fa-info-circle"></i> View Details
                    </button>
                    <button
                      className="btn btn-outline-lifeflow btn-sm flex-fill"
                      onClick={() =>
                        window.open(`https://maps.google.com/?q=${c.lat},${c.lng}`, '_blank')
                      }
                    >
                      <i className="fas fa-directions"></i> Get Directions
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {view === 'map' && (
          <div className="glass-card">
            <div
              style={{
                height: 500,
                background: '#E5E7EB',
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <div className="text-center">
                <i className="fas fa-map-marked-alt fa-3x text-muted mb-3"></i>
                <p className="text-muted">Map view requires Google Maps API integration</p>
                <p className="text-muted small">
                  In production, integrate with Google Maps or Leaflet for interactive map
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
