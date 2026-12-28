import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import DashboardShell from '../../components/DashboardShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

import { formatDate } from '../../utils/storage.js';

import Alert from '../../components/Alert.jsx';
import useAlert from '../../components/useAlert.js';


// =====================================================
// HOSPITAL DASHBOARD NAVIGATION
// =====================================================

const LINKS = [
  {
    section: 'dashboard',
    icon: 'tachometer-alt',
    label: 'Dashboard'
  },
  {
    section: 'profile',
    icon: 'hospital',
    label: 'Hospital Profile'
  },
  {
    section: 'request',
    icon: 'hand-holding-medical',
    label: 'Request Blood'
  },
  {
    section: 'history',
    icon: 'history',
    label: 'Request History'
  },
  {
    section: 'track',
    icon: 'map-marker-alt',
    label: 'Track & Gate Passes'
  },
  {
    section: 'notifications',
    icon: 'bell',
    label: 'Notifications'
  }
];


// =====================================================
// API URL
// =====================================================

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function HospitalDashboard() {

  const { user } = useAuth();
  const navigate = useNavigate();
  const { alert, show, clear } = useAlert();

  // ---------------------------------------------------
  // STATES
  // ---------------------------------------------------

  const [section, setSection] = useState('dashboard');
  const [hospital, setHospital] = useState(null);
  const [requests, setRequests] = useState([]);
  const [historyFilter, setHistoryFilter] = useState('All');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);
  const [error, setError] = useState('');


  // ===================================================
  // GET TOKEN
  // ===================================================

  const getToken = () => {
    if (user?.token) return user.token;

    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('lifeflow_token') ||
      localStorage.getItem('authToken');

    if (token) return token;

    const storedUser =
      localStorage.getItem('user') ||
      localStorage.getItem('lifeflow_user');

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser?.token) return parsedUser.token;
      } catch (err) {
        console.error('Stored user parse error:', err);
      }
    }

    return null;
  };


  // ===================================================
  // FETCH HOSPITAL PROFILE
  // ===================================================

  const fetchHospitalProfile = async () => {
    const token = getToken();
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/hospitals/me`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to fetch hospital profile');
      }

      if (!data.hospital) {
        throw new Error('Hospital profile data was not returned by server');
      }

      setHospital(data.hospital);
    } catch (err) {
      console.error('Fetch Hospital Profile Error:', err);
      setError(err.message || 'Unable to load hospital profile');
    }
  };


  // ===================================================
  // FETCH BLOOD REQUESTS
  // ===================================================

  const fetchRequests = async () => {
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/hospitals/requests`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to fetch blood requests');
      }

      setRequests(Array.isArray(data.requests) ? data.requests : []);
    } catch (err) {
      console.error('Fetch Hospital Requests Error:', err);
      setRequests([]);
    }
  };


  // ===================================================
  // FETCH NOTIFICATIONS
  // ===================================================

  const fetchNotifications = async () => {
    const token = getToken();
    if (!token) return;

    try {
      setNotifLoading(true);
      const response = await fetch(`${API_URL}/api/notifications`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (response.ok && Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error('Fetch Hospital Notifications Error:', err);
    } finally {
      setNotifLoading(false);
    }
  };

  const markAllNotificationsRead = async () => {
    const token = getToken();
    if (!token) return;

    try {
      await fetch(`${API_URL}/api/notifications/read-all`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      await fetchNotifications();
      show('All notifications marked as read', 'success');
    } catch (err) {
      show(err.message || 'Unable to update notifications', 'danger');
    }
  };


  // ===================================================
  // INITIAL LOAD
  // ===================================================

  useEffect(() => {
    let mounted = true;

    const loadHospitalDashboard = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      setLoading(true);
      setError('');

      const token = getToken();
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        await fetchHospitalProfile();
        await fetchRequests();
        await fetchNotifications();
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadHospitalDashboard();

    return () => {
      mounted = false;
    };
  }, [user, navigate]);


  // ===================================================
  // SUBMIT BLOOD REQUEST
  // ===================================================

  const submitRequest = async (e) => {
    e.preventDefault();

    const token = getToken();
    if (!token) {
      show('Your login session has expired. Please login again.', 'danger');
      navigate('/login');
      return;
    }

    const fd = new FormData(e.target);

    const requestData = {
      patientName: fd.get('patient_name'),
      patientAge: Number(fd.get('patient_age')),
      bloodGroup: fd.get('blood_group'),
      unitsRequired: Number(fd.get('units_required')),
      doctorName: fd.get('doctor_name') || '',
      emergencyLevel: fd.get('emergency_level'),
      mobile: fd.get('mobile'),
      requestDate: fd.get('request_date'),
      address: fd.get('address') || ''
    };

    setRequestLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/hospitals/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to submit blood request');
      }

      await fetchRequests();
      show('Blood request submitted successfully!', 'success');
      e.target.reset();
    } catch (err) {
      console.error('Submit Blood Request Error:', err);
      show(err.message || 'Something went wrong while submitting the request.', 'danger');
    } finally {
      setRequestLoading(false);
    }
  };


  // ===================================================
  // LOADING SCREEN
  // ===================================================

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: '100vh', background: '#f8f9fa' }}
      >
        <div className="text-center">
          <div className="spinner-border text-danger mb-3" role="status" />
          <h5 className="fw-bold">Loading Hospital Dashboard...</h5>
          <p className="text-muted mb-0">
            Fetching your hospital data from LifeFlow server
          </p>
        </div>
      </div>
    );
  }


  // ===================================================
  // HOSPITAL NOT FOUND
  // ===================================================

  if (!hospital) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: '100vh' }}
      >
        <div className="text-center">
          <i
            className="fas fa-exclamation-circle text-danger mb-3"
            style={{ fontSize: '3rem' }}
          />
          <h4>Hospital Profile Not Found</h4>
          <p className="text-muted">We could not load your hospital profile.</p>
          <button
            className="btn btn-lifeflow"
            onClick={() => navigate('/login')}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }


  // ===================================================
  // REQUEST STATISTICS
  // ===================================================

  const stats = {
    total: requests.length,
    approved: requests.filter(
      (r) => r.status === 'Approved' || r.status === 'Completed'
    ).length,
    pending: requests.filter((r) => r.status === 'Pending').length,
    rejected: requests.filter((r) => r.status === 'Rejected').length
  };

  const activeRequests = requests.filter(
    (r) => r.status === 'Pending' || r.status === 'Approved'
  );

  const filteredHistory = requests
    .filter((r) => historyFilter === 'All' || r.status === historyFilter)
    .sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate));

  const copyPassDetails = (details) => {
    navigator.clipboard?.writeText(details);
    show('Digital Gate Pass details copied to clipboard!', 'success');
  };


  // ===================================================
  // RENDER
  // ===================================================

  return (
    <>
      <Alert message={alert?.message} type={alert?.type} onClose={clear} />

      <DashboardShell
        title={hospital.hospitalName || 'Hospital Dashboard'}
        badge={{ color: 'info', text: 'Partner Hospital' }}
        links={LINKS}
        active={section}
        onNavigate={setSection}
      >

        {/* =================================================
            DASHBOARD
        ================================================= */}

        {section === 'dashboard' && (
          <>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
              <div>
                <h3 className="fw-bold mb-1">
                  {hospital.hospitalName || 'Hospital Dashboard'}
                </h3>
                <p className="text-muted small mb-0">
                  Hospital ID: <strong>{hospital.hospitalId || 'N/A'}</strong> • City:{' '}
                  <strong>{hospital.city || 'N/A'}</strong>
                </p>
              </div>
              <button
                className="btn btn-lifeflow btn-sm rounded-3"
                onClick={() => setSection('request')}
              >
                <i className="fas fa-plus me-1" /> New Blood Request
              </button>
            </div>

            {error && (
              <div className="alert alert-warning">
                <i className="fas fa-info-circle me-2" />
                {error}
              </div>
            )}

            <div className="row g-4 mb-4">
              <StatCard
                icon="clipboard-list"
                bg="#DBEAFE"
                color="#2563EB"
                value={stats.total}
                label="Total Requests"
              />

              <StatCard
                icon="check-circle"
                bg="#D1FAE5"
                color="#059669"
                value={stats.approved}
                label="Approved / Issued"
              />

              <StatCard
                icon="clock"
                bg="#FEF3C7"
                color="#D97706"
                value={stats.pending}
                label="Pending"
              />

              <StatCard
                icon="times-circle"
                bg="#FEE2E2"
                color="#DC2626"
                value={stats.rejected}
                label="Rejected"
              />
            </div>

            <div className="dashboard-card p-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Recent Blood Requests</h5>
                <button
                  className="btn btn-outline-danger btn-sm rounded-pill"
                  onClick={() => setSection('track')}
                >
                  Track & Gate Passes ({activeRequests.length})
                </button>
              </div>

              {requests.length === 0 ? (
                <p className="text-muted text-center py-3 mb-0">
                  No requests yet
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>Request ID</th>
                        <th>Patient</th>
                        <th>Blood Group</th>
                        <th>Units</th>
                        <th>Emergency</th>
                        <th>Status & Pass</th>
                      </tr>
                    </thead>

                    <tbody>
                      {requests.slice(0, 5).map((r) => (
                        <tr key={r._id || r.requestId}>
                          <td>{r.requestId}</td>
                          <td className="fw-semibold">{r.patientName}</td>
                          <td>
                            <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                              {r.bloodGroup}
                            </span>
                          </td>
                          <td>{r.unitsRequired}</td>
                          <td>
                            <span
                              className={`status-badge status-${
                                r.emergencyLevel === 'Critical'
                                  ? 'critical'
                                  : r.emergencyLevel === 'High'
                                    ? 'low'
                                    : 'sufficient'
                              }`}
                            >
                              {r.emergencyLevel}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`status-badge status-${(
                                r.status || 'Pending'
                              ).toLowerCase()}`}
                            >
                              {r.status || 'Pending'}
                            </span>

                            {r.status === 'Approved' && r.allotmentDetails && (
                              <div className="small text-success mt-1 fw-semibold">
                                <i className="fas fa-ticket-alt me-1" />
                                {r.allotmentDetails}
                              </div>
                            )}

                            {r.status === 'Rejected' && r.remarks && (
                              <div
                                className="small text-danger mt-1"
                                style={{ maxWidth: '240px' }}
                              >
                                <strong>Reason:</strong> {r.remarks}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}


        {/* =================================================
            HOSPITAL PROFILE
        ================================================= */}

        {section === 'profile' && (
          <>
            <h3 className="fw-bold mb-4">Hospital Profile</h3>

            <div className="glass-card">
              <div className="row g-3">
                <div className="col-md-6">
                  <strong>Hospital ID:</strong> {hospital.hospitalId || 'N/A'}
                </div>

                <div className="col-md-6">
                  <strong>Hospital Name:</strong> {hospital.hospitalName || 'N/A'}
                </div>

                <div className="col-md-6">
                  <strong>Registration No:</strong> {hospital.registrationNumber || 'N/A'}
                </div>

                <div className="col-md-6">
                  <strong>Contact Person:</strong> {hospital.contactPerson || 'N/A'}
                </div>

                <div className="col-md-6">
                  <strong>Phone:</strong> {hospital.mobile || 'N/A'}
                </div>

                <div className="col-md-6">
                  <strong>Email:</strong> {hospital.email || 'N/A'}
                </div>

                <div className="col-12">
                  <strong>Address:</strong> {hospital.address || 'N/A'}
                  {hospital.city && `, ${hospital.city}`}
                  {hospital.state && `, ${hospital.state}`}
                  {hospital.pincode && ` - ${hospital.pincode}`}
                </div>

                <div className="col-12">
                  <strong>Status:</strong>{' '}
                  <span
                    className={`status-badge status-${(
                      hospital.status || 'Pending'
                    ).toLowerCase()}`}
                  >
                    {hospital.status || 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}


        {/* =================================================
            REQUEST BLOOD
        ================================================= */}

        {section === 'request' && (
          <>
            <h3 className="fw-bold mb-4">Request Blood</h3>

            <div className="glass-card">
              <form onSubmit={submitRequest}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Hospital Name</label>
                    <input
                      readOnly
                      value={hospital.hospitalName || ''}
                      className="form-control form-control-lifeflow"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Patient Name *</label>
                    <input
                      name="patient_name"
                      type="text"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Patient Age *</label>
                    <input
                      name="patient_age"
                      type="number"
                      min="0"
                      max="120"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Blood Group Required *</label>
                    <select
                      name="blood_group"
                      className="form-control form-control-lifeflow"
                      required
                    >
                      <option value="">Select</option>
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Units Required *</label>
                    <input
                      name="units_required"
                      type="number"
                      min="1"
                      max="10"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Doctor Name</label>
                    <input
                      name="doctor_name"
                      type="text"
                      className="form-control form-control-lifeflow"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Emergency Level *</label>
                    <select
                      name="emergency_level"
                      defaultValue="Medium"
                      className="form-control form-control-lifeflow"
                      required
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Critical</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Mobile Number *</label>
                    <input
                      name="mobile"
                      type="tel"
                      pattern="[0-9]{10}"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Request Date *</label>
                    <input
                      name="request_date"
                      type="date"
                      defaultValue={new Date().toISOString().split('T')[0]}
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label-lifeflow">Address / Ward Notes</label>
                    <textarea
                      name="address"
                      rows="2"
                      className="form-control form-control-lifeflow"
                    />
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-lifeflow"
                      disabled={requestLoading}
                    >
                      {requestLoading ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"
                            role="status"
                          />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-hand-holding-medical me-2" />
                          Submit Request
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </>
        )}


        {/* =================================================
            REQUEST HISTORY
        ================================================= */}

        {section === 'history' && (
          <>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
              <h3 className="fw-bold mb-0">Request History</h3>
              <div className="d-flex flex-wrap gap-2">
                {['All', 'Pending', 'Approved', 'Completed', 'Rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${historyFilter === st ? 'active' : ''}`}
                    onClick={() => setHistoryFilter(st)}
                  >
                    {st} (
                    {st === 'All'
                      ? requests.length
                      : requests.filter((r) => r.status === st).length}
                    )
                  </button>
                ))}
              </div>
            </div>

            <div className="dashboard-card p-3">
              {filteredHistory.length === 0 ? (
                <p className="text-muted text-center py-3 mb-0">
                  No requests found in this status
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>Request ID</th>
                        <th>Date</th>
                        <th>Patient</th>
                        <th>Blood Group</th>
                        <th>Units</th>
                        <th>Status & Details</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredHistory.map((r) => (
                        <tr key={r._id || r.requestId}>
                          <td>{r.requestId}</td>
                          <td>{formatDate(r.requestDate)}</td>
                          <td className="fw-semibold">{r.patientName}</td>
                          <td>
                            <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                              {r.bloodGroup}
                            </span>
                          </td>
                          <td>{r.unitsRequired}</td>
                          <td>
                            <span
                              className={`status-badge status-${(
                                r.status || 'Pending'
                              ).toLowerCase()}`}
                            >
                              {r.status || 'Pending'}
                            </span>

                            {r.status === 'Approved' && r.allotmentDetails && (
                              <div className="small text-success mt-1 fw-semibold">
                                <i className="fas fa-ticket-alt me-1" />
                                {r.allotmentDetails}
                              </div>
                            )}

                            {r.status === 'Rejected' && r.remarks && (
                              <div
                                className="small text-danger mt-1"
                                style={{ maxWidth: '260px' }}
                              >
                                <strong>Reason:</strong> {r.remarks}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}


        {/* =================================================
            TRACK REQUESTS & DIGITAL GATE PASSES
        ================================================= */}

        {section === 'track' && (
          <>
            <h3 className="fw-bold mb-2">Track Active Requests & Gate Passes</h3>
            <p className="text-muted small mb-4">
              Monitor live approval progress and present approved Digital Gate Passes at the Blood Bank dispatch counter.
            </p>

            {activeRequests.length === 0 ? (
              <div className="dashboard-card p-5 text-center">
                <i
                  className="fas fa-clipboard-check text-muted mb-3"
                  style={{ fontSize: '2.5rem' }}
                />
                <h5 className="fw-bold">No Active Pending or Approved Requests</h5>
                <p className="text-muted mb-0">
                  All your submitted requests have been closed or fulfilled.
                </p>
              </div>
            ) : (
              <div className="row g-4">
                {activeRequests.map((r) => {
                  const isApproved = r.status === 'Approved';
                  return (
                    <div className="col-lg-6" key={r._id || r.requestId}>
                      <div
                        className="p-4 rounded-4 h-100"
                        style={{
                          background: isApproved
                            ? 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)'
                            : '#FFFFFF',
                          border: isApproved
                            ? '2px dashed #10B981'
                            : '1px solid #E5E7EB',
                          boxShadow: '0 8px 20px rgba(0,0,0,0.04)'
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div>
                            <span
                              className={`badge ${
                                isApproved ? 'bg-success' : 'bg-warning text-dark'
                              } mb-1`}
                            >
                              {isApproved ? 'GATE PASS READY' : 'AWAITING VERIFICATION'}
                            </span>
                            <h5 className="fw-bold mb-0">{r.patientName}</h5>
                            <small className="text-muted">
                              Request ID: {r.requestId} • Date: {formatDate(r.requestDate)}
                            </small>
                          </div>
                          <div className="text-end">
                            <span className="badge bg-danger-subtle text-danger fs-6 fw-bold px-3 py-2">
                              {r.bloodGroup} • {r.unitsRequired}u
                            </span>
                          </div>
                        </div>

                        {/* 3-STEP PIPELINE TRACKER */}
                        <div className="mb-3">
                          <div className="d-flex justify-content-between small fw-semibold mb-1">
                            <span className="text-success">1. Submitted</span>
                            <span className={isApproved ? 'text-success' : 'text-muted'}>
                              2. Stock Allotted
                            </span>
                            <span className="text-muted">3. Handed Over</span>
                          </div>
                          <div className="lifeflow-progress">
                            <div
                              className="lifeflow-progress-bar"
                              style={{
                                width: isApproved ? '70%' : '35%',
                                background: isApproved ? '#059669' : '#D97706'
                              }}
                            />
                          </div>
                        </div>

                        {isApproved && r.allotmentDetails ? (
                          <div className="p-3 rounded-3 bg-white border border-success-subtle mb-3">
                            <div className="small fw-bold text-success mb-1">
                              <i className="fas fa-ticket-alt me-1" />
                              Allotment & Dispatch Details:
                            </div>
                            <div className="small text-dark fw-semibold">
                              {r.allotmentDetails}
                            </div>
                          </div>
                        ) : (
                          <div className="small text-muted mb-3">
                            <i className="fas fa-hourglass-half text-warning me-1" />
                            Blood bank staff is verifying stock for {r.bloodGroup}.
                          </div>
                        )}

                        {isApproved && r.allotmentDetails && (
                          <button
                            type="button"
                            className="btn btn-sm btn-success w-100 rounded-3"
                            onClick={() => copyPassDetails(r.allotmentDetails)}
                          >
                            <i className="fas fa-copy me-1" /> Copy Gate Pass Details
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}


        {/* =================================================
            NOTIFICATIONS
        ================================================= */}

        {section === 'notifications' && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="fw-bold mb-0">Notifications & Alerts</h3>

              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={markAllNotificationsRead}
                >
                  <i className="fas fa-check-double me-1" />
                  Mark All Read
                </button>

                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={fetchNotifications}
                  disabled={notifLoading}
                >
                  <i className="fas fa-sync-alt me-1" />
                  Refresh
                </button>
              </div>
            </div>

            <div className="dashboard-card p-3">
              {notifLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-danger" role="status" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-5">
                  <i
                    className="fas fa-bell-slash text-muted mb-3"
                    style={{ fontSize: '2.5rem' }}
                  />
                  <p className="text-muted mb-0">
                    No notifications available right now.
                  </p>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`list-group-item py-3 ${!n.isRead ? 'bg-light' : ''}`}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <div>
                          <span
                            className={`badge me-2 bg-${
                              n.type === 'danger'
                                ? 'danger'
                                : n.type === 'warning'
                                  ? 'warning text-dark'
                                  : n.type === 'success'
                                    ? 'success'
                                    : 'primary'
                            }`}
                          >
                            {(n.type || 'INFO').toUpperCase()}
                          </span>

                          <strong className="text-dark">{n.title}</strong>

                          {!n.isRead && (
                            <span className="badge bg-danger ms-2">New</span>
                          )}
                        </div>

                        <small className="text-muted">
                          {formatDate(n.createdAt)}
                        </small>
                      </div>

                      <p className="mb-0 text-muted small">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

      </DashboardShell>
    </>
  );
}


// =====================================================
// STAT CARD
// =====================================================

function StatCard({ icon, bg, color, value, label }) {
  return (
    <div className="col-lg-3 col-md-6">
      <div className="stat-card text-center">
        <div
          className="stat-icon mx-auto"
          style={{ background: bg, color }}
        >
          <i className={`fas fa-${icon}`} />
        </div>

        <div className="stat-number">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}