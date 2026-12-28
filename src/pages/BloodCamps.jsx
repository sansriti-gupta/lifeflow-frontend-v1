import { useEffect, useState } from 'react';
import { formatDate } from '../utils/storage.js';
import { useAuth } from '../context/AuthContext.jsx';
import Alert from '../components/Alert.jsx';
import useAlert from '../components/useAlert.js';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export default function BloodCamps() {
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState('');
  const { user } = useAuth();
  const { alert, show, clear } = useAlert();

  const loadCamps = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/camps`);
      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || 'Failed to load blood camps');
      }
      setCamps(Array.isArray(data.camps) ? data.camps : []);
    } catch (error) {
      console.error('Load Camps Error:', error);
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCamps();
  }, []);

  const register = async (campId) => {
    if (!user || user.role !== 'donor') {
      show('Please login as a donor to register for camp', 'danger');
      return;
    }

    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('authToken') ||
      localStorage.getItem('lifeflow_token');

    if (!token) {
      show('Login session expired. Please login again.', 'danger');
      return;
    }

    try {
      setRegisteringId(campId);
      const response = await fetch(`${API_URL}/api/camps/${campId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || 'Registration failed');
      }

      show(data.message || 'Registered for camp successfully!', 'success');
      await loadCamps();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setRegisteringId('');
    }
  };

  const isDonorRegistered = (camp) => {
    if (!user || !Array.isArray(camp.registrations)) return false;
    return camp.registrations.some(
      (reg) =>
        String(reg.donor) === String(user._id || user.id) ||
        (user.entityId && reg.donorId === user.entityId)
    );
  };

  return (
    <>
      <Alert message={alert?.message} type={alert?.type} onClose={clear} />
      <section className="py-5 page-transition">
        <div className="container">
          <div className="text-center">
            <h2 className="section-title">Blood Donation Camps</h2>
            <div className="section-divider"></div>
            <p className="section-subtitle">Join upcoming blood donation camps in your area</p>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status" />
            </div>
          ) : camps.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-campground fa-3x text-muted mb-3"></i>
              <h5 className="fw-bold">No Blood Camps Scheduled</h5>
              <p className="text-muted">Check back soon for upcoming blood donation drives.</p>
            </div>
          ) : (
            <div className="row g-4">
              {camps.map((camp) => {
                const alreadyRegistered = isDonorRegistered(camp);
                const isUpcoming = camp.status === 'Upcoming';

                return (
                  <div className="col-lg-4 col-md-6" key={camp._id || camp.id}>
                    <div className="camp-card h-100">
                      <div className="camp-card-header d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">{camp.name}</h5>
                        <span
                          className={`badge ${
                            camp.status === 'Upcoming'
                              ? 'bg-light text-dark'
                              : camp.status === 'Completed'
                                ? 'bg-success'
                                : 'bg-secondary'
                          }`}
                        >
                          {camp.status}
                        </span>
                      </div>
                      <div className="camp-card-body">
                        <div className="mb-3">
                          <i className="fas fa-map-marker-alt text-danger me-2"></i>
                          {camp.location}
                        </div>
                        <div className="mb-3">
                          <i className="fas fa-calendar text-danger me-2"></i>
                          {formatDate(camp.date)}
                        </div>
                        <div className="mb-3">
                          <i className="fas fa-clock text-danger me-2"></i>
                          {camp.time}
                        </div>
                        <div className="mb-3">
                          <i className="fas fa-user text-danger me-2"></i>
                          {camp.organizer}
                        </div>
                        <div className="mb-3">
                          <i className="fas fa-phone text-danger me-2"></i>
                          {camp.contact}
                        </div>
                        {camp.description && (
                          <div className="mb-3 small text-muted">{camp.description}</div>
                        )}

                        {alreadyRegistered ? (
                          <button className="btn btn-success w-100" disabled>
                            <i className="fas fa-check-circle me-1"></i> Registered
                          </button>
                        ) : isUpcoming ? (
                          <button
                            className="btn btn-lifeflow w-100"
                            disabled={registeringId === (camp._id || camp.id)}
                            onClick={() => register(camp._id || camp.id)}
                          >
                            <i className="fas fa-user-plus me-1"></i>
                            {registeringId === (camp._id || camp.id)
                              ? 'Registering...'
                              : 'Register for Camp'}
                          </button>
                        ) : (
                          <button className="btn btn-secondary w-100" disabled>
                            Registration Closed
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}