import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getData } from '../utils/storage.js';

export default function FindDonor() {
  const [donors, setDonors] = useState([]);
  const [bloodGroup, setBloodGroup] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    setDonors(getData('donors'));
  }, []);

  const search = () => {
    const filtered = donors.filter((d) => {
      if (d.status !== 'Verified') return false;
      if (bloodGroup && d.bloodGroup !== bloodGroup) return false;
      if (city && !d.city.toLowerCase().includes(city.toLowerCase())) return false;
      if (pincode && d.pincode !== pincode) return false;
      return true;
    });
    setResults(filtered);
    setSearched(true);
  };

  const reset = () => {
    setBloodGroup('');
    setCity('');
    setPincode('');
    setResults([]);
    setSearched(false);
  };

  return (
    <section className="py-5 page-transition">
      <div className="container">
        <div className="text-center">
          <h2 className="section-title">Find a Donor</h2>
          <div className="section-divider"></div>
          <p className="section-subtitle">Search for blood donors near you</p>
        </div>

        <div className="glass-card mb-4">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label-lifeflow">Blood Group</label>
              <select
                className="form-control form-control-lifeflow"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
              >
                <option value="">All Blood Groups</option>
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label-lifeflow">City</label>
              <input
                type="text"
                className="form-control form-control-lifeflow"
                placeholder="Enter city name"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label-lifeflow">Pincode</label>
              <input
                type="text"
                className="form-control form-control-lifeflow"
                placeholder="Enter pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
              />
            </div>
            <div className="col-12">
              <button className="btn btn-lifeflow me-2" onClick={search}>
                <i className="fas fa-search"></i> Search Donors
              </button>
              <button className="btn btn-outline-lifeflow" onClick={reset}>
                <i className="fas fa-redo"></i> Reset
              </button>
            </div>
          </div>
        </div>

        {searched && results.length === 0 && (
          <div className="glass-card text-center">
            <i className="fas fa-search fa-3x text-muted mb-3"></i>
            <h5>No donors found</h5>
            <p className="text-muted">Try adjusting your search criteria or register as a donor to help others.</p>
            <Link to="/register?role=donor" className="btn btn-lifeflow">Become a Donor</Link>
          </div>
        )}

        {results.length > 0 && (
          <>
            <h5 className="fw-bold mb-3">{results.length} Donor(s) Found</h5>
            <div className="row g-3">
              {results.map((donor) => (
                <div className="col-lg-4 col-md-6" key={donor.donorId}>
                  <div className="donor-card h-100">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div
                        style={{
                          width: 50,
                          height: 50,
                          background: 'var(--light-red)',
                          borderRadius: 12,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--primary-red)',
                          fontWeight: 700
                        }}
                      >
                        {donor.bloodGroup}
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0">{donor.fullName}</h6>
                        <small className="text-muted">{donor.gender}, {donor.age} years</small>
                      </div>
                    </div>
                    <div className="mb-2"><i className="fas fa-map-marker-alt text-danger me-2"></i>{donor.city}, {donor.state}</div>
                    <div className="mb-2"><i className="fas fa-phone text-danger me-2"></i>{donor.mobile}</div>
                    <div className="mb-3"><i className="fas fa-envelope text-danger me-2"></i>{donor.email}</div>
                    <button className="btn btn-outline-lifeflow btn-sm w-100">
                      <i className="fas fa-phone"></i> Contact Donor
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
