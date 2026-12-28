import { useEffect, useState } from 'react';

import DashboardShell from '../../components/DashboardShell.jsx';
import Alert from '../../components/Alert.jsx';
import useAlert from '../../components/useAlert.js';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const LINKS = [
  { section: 'dashboard', icon: 'tachometer-alt', label: 'Dashboard' },
  { section: 'donors', icon: 'users', label: 'Manage Donors' },
  { section: 'hospitals', icon: 'hospital', label: 'Manage Hospitals' },
  { section: 'staff', icon: 'user-md', label: 'Manage Staff' },
  { section: 'stock', icon: 'tint', label: 'Blood Stock' },
  { section: 'donations', icon: 'hand-holding-heart', label: 'Donations' },
  { section: 'requests', icon: 'clipboard-list', label: 'Requests' },
  { section: 'camps', icon: 'campground', label: 'Blood Camps' },
  { section: 'notifications', icon: 'bell', label: 'Notifications' },
  { section: 'reports', icon: 'chart-bar', label: 'Reports' }
];

const getToken = () => {
  const directToken =
    localStorage.getItem('token') ||
    localStorage.getItem('lifeflow_token') ||
    localStorage.getItem('authToken');

  if (directToken) return directToken;

  const storedSession = localStorage.getItem('session');
  if (storedSession) {
    try {
      const session = JSON.parse(storedSession);
      if (session?.loggedIn && session?.token) return session.token;
    } catch (error) {
      console.error('Session parse error:', error);
    }
  }

  const storedUser =
    localStorage.getItem('user') || localStorage.getItem('lifeflow_user');

  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser);
      if (parsed?.token) return parsed.token;
    } catch (error) {
      console.error('Stored user parse error:', error);
    }
  }

  return null;
};

const apiFetch = async (endpoint, options = {}) => {
  const token = getToken();
  if (!token) throw new Error('Admin login session expired.');

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });

  const responseText = await response.text();
  let data = null;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    console.error('Invalid API response:', responseText);
    throw new Error(
      `Backend returned an invalid response for ${endpoint}. Please check API route/server.`
    );
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
};

function RejectReasonModal({
  isOpen,
  title,
  subtitle,
  suggestions = [],
  reason,
  onReasonChange,
  onClose,
  onConfirm,
  submitting
}) {
  if (!isOpen) return null;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundColor: 'rgba(17, 24, 39, 0.55)',
        backdropFilter: 'blur(4px)',
        zIndex: 1055,
        padding: '1rem'
      }}
    >
      <div
        className="bg-white rounded-4 shadow-lg p-4 w-100 page-transition"
        style={{ maxWidth: '500px' }}
      >
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h5 className="fw-bold text-danger mb-0">
            <i className="fas fa-times-circle me-2" />
            {title}
          </h5>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            disabled={submitting}
          />
        </div>

        {subtitle && <p className="text-muted small mb-3">{subtitle}</p>}

        {suggestions.length > 0 && (
          <div className="mb-3">
            <div className="small fw-semibold text-secondary mb-2">
              Quick Select Reason:
            </div>
            <div className="d-flex flex-wrap gap-1">
              {suggestions.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`filter-pill ${reason === item ? 'active' : ''}`}
                  onClick={() => onReasonChange(item)}
                  disabled={submitting}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mb-3">
          <label className="form-label fw-semibold small">
            Rejection Reason <span className="text-danger">*</span>
          </label>
          <textarea
            className="form-control form-control-lifeflow"
            rows="3"
            placeholder="Write clear reason for rejection..."
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="d-flex justify-content-end gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm px-3 rounded-3"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm px-3 rounded-3"
            onClick={onConfirm}
            disabled={submitting || !reason.trim()}
          >
            {submitting ? 'Rejecting...' : 'Confirm Reject'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [section, setSection] = useState('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);
  const { alert, show, clear } = useAlert();

  const refresh = () => setRefreshKey((value) => value + 1);

  return (
    <>
      <Alert message={alert?.message} type={alert?.type} onClose={clear} />

      <DashboardShell
        title="Admin"
        badge={{ color: 'danger', text: 'Admin Portal' }}
        links={LINKS}
        active={section}
        onNavigate={setSection}
      >
        {section === 'dashboard' && (
          <DashboardSection refreshKey={refreshKey} show={show} onNavigate={setSection} />
        )}
        {section === 'donors' && <DonorsSection refresh={refresh} show={show} />}
        {section === 'hospitals' && <HospitalsSection refresh={refresh} show={show} />}
        {section === 'staff' && <StaffSection refresh={refresh} show={show} />}
        {section === 'donations' && <DonationsSection refresh={refresh} show={show} />}
        {section === 'requests' && <BloodRequestsSection refresh={refresh} show={show} />}
        {section === 'stock' && <BloodStockSection refresh={refresh} show={show} />}
        {section === 'camps' && <BloodCampsSection refresh={refresh} show={show} />}
        {section === 'notifications' && <NotificationsSection show={show} />}
        {section === 'reports' && <ReportsSection show={show} />}
      </DashboardShell>
    </>
  );
}

function StatCard({ icon, bg, color, value, label }) {
  return (
    <div className="col-lg-2 col-md-4 col-6">
      <div className="stat-card text-center">
        <div className="stat-icon mx-auto" style={{ background: bg, color }}>
          <i className={`fas fa-${icon}`} />
        </div>
        <div className="stat-number">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function DashboardSection({ refreshKey, show, onNavigate }) {
  const [data, setData] = useState(null);
  const [donors, setDonors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [donations, setDonations] = useState([]);
  const [stock, setStock] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [
          dashboardResponse,
          donorsResponse,
          hospitalsResponse,
          donationsResponse,
          stockResponse,
          requestsResponse
        ] = await Promise.all([
          apiFetch('/api/admin/dashboard'),
          apiFetch('/api/admin/donors'),
          apiFetch('/api/admin/hospitals'),
          apiFetch('/api/admin/donations'),
          apiFetch('/api/admin/blood-stock'),
          apiFetch('/api/admin/blood-requests')
        ]);

        if (!mounted) return;

        setData(dashboardResponse.dashboard || {});
        setDonors(Array.isArray(donorsResponse.donors) ? donorsResponse.donors : []);
        setHospitals(Array.isArray(hospitalsResponse.hospitals) ? hospitalsResponse.hospitals : []);
        setDonations(Array.isArray(donationsResponse.donations) ? donationsResponse.donations : []);
        setStock(
          Array.isArray(stockResponse.stock)
            ? stockResponse.stock
            : Array.isArray(stockResponse.bloodStock)
              ? stockResponse.bloodStock
              : []
        );
        setRequests(Array.isArray(requestsResponse.requests) ? requestsResponse.requests : []);
      } catch (error) {
        console.error('Admin Dashboard Error:', error);
        if (mounted) show(error.message, 'danger');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      mounted = false;
    };
  }, [refreshKey, show]);

  if (loading) return <Loading title="Loading Admin Dashboard..." />;

  if (!data) {
    return (
      <EmptyState
        title="Unable to load dashboard"
        message="Please check the backend server and login session."
      />
    );
  }

  const completedDonations = donations.filter((d) => d.status === 'Completed');

  const totalBloodStock = stock.reduce(
    (total, item) =>
      total +
      Number(item.units ?? item.availableUnits ?? item.totalUnits ?? item.quantity ?? 0),
    0
  );

  const recentActivity = [
    ...donors.map((donor) => ({
      id: `donor-${donor._id}`,
      icon: 'user-plus',
      badge: 'Donor',
      title: 'New Donor Registration',
      message: `${donor.name || 'A donor'} (${donor.bloodGroup || 'N/A'}) registered.`,
      date: donor.createdAt || donor.registeredAt
    })),
    ...hospitals.map((hospital) => ({
      id: `hospital-${hospital._id}`,
      icon: 'hospital',
      badge: 'Hospital',
      title: 'Hospital Registration',
      message: `${hospital.hospitalName || hospital.name || 'A hospital'} registered.`,
      date: hospital.createdAt || hospital.registeredAt
    })),
    ...donations.map((donation) => ({
      id: `donation-${donation._id}`,
      icon: 'tint',
      badge: donation.status,
      title: 'Blood Donation',
      message: `${donation.donorName || 'Donor'} • ${donation.bloodGroup} (${donation.quantity} unit)`,
      date: donation.createdAt || donation.donationDate
    })),
    ...requests.map((request) => ({
      id: `request-${request._id}`,
      icon: 'ambulance',
      badge: request.status,
      title: 'Blood Request',
      message: `${request.hospitalName || 'Requester'} requested ${request.unitsRequired || 0} unit(s) of ${request.bloodGroup || 'blood'}.`,
      date: request.createdAt || request.requestDate
    }))
  ]
    .filter((activity) => activity.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  const requestCount = requests.length;
  const livesSaved = completedDonations.length * 3;
  const maxStockUnits = Math.max(
    10,
    ...stock.map(
      (s) =>
        Number(s.units ?? s.availableUnits ?? s.totalUnits ?? s.quantity ?? 0) || 0
    )
  );

  return (
    <div>
      {/* Header Banner */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Admin Command Center</h3>
          <p className="text-muted small mb-0">
            Real-time blood bank inventory, approvals, and operational analytics
          </p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-danger btn-sm rounded-3"
            onClick={() => onNavigate('stock')}
          >
            <i className="fas fa-hourglass-half me-1" /> 35-Day Expiry Check
          </button>
          <button
            className="btn btn-lifeflow btn-sm rounded-3"
            onClick={() => onNavigate('reports')}
          >
            <i className="fas fa-chart-bar me-1" /> Analytics & CSV
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <StatCard
          icon="users"
          bg="#FEE2E2"
          color="#DC2626"
          value={data.donors?.verified ?? 0}
          label="Verified Donors"
        />
        <StatCard
          icon="hospital"
          bg="#DBEAFE"
          color="#2563EB"
          value={data.hospitals?.verified ?? 0}
          label="Hospitals"
        />
        <StatCard
          icon="tint"
          bg="#D1FAE5"
          color="#059669"
          value={data.donations?.completed ?? completedDonations.length}
          label="Donations"
        />
        <StatCard
          icon="clipboard-list"
          bg="#FEF3C7"
          color="#D97706"
          value={requestCount}
          label="Requests"
        />
        <StatCard
          icon="database"
          bg="#E0E7FF"
          color="#4338CA"
          value={totalBloodStock}
          label="Units In Stock"
        />
        <StatCard
          icon="heartbeat"
          bg="#FCE7F3"
          color="#BE185D"
          value={livesSaved}
          label="Lives Saved"
        />
      </div>

      <div className="row g-4">
        {/* Visual Blood Stock Card Grid */}
        <div className="col-lg-6">
          <div className="dashboard-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">
                <i className="fas fa-tint text-danger me-2" />
                Live Blood Stock Levels
              </h5>
              <span className="badge bg-danger-subtle text-danger rounded-pill">
                {totalBloodStock} Total Units
              </span>
            </div>

            <div className="row g-3">
              {stock.map((item) => {
                const units =
                  Number(
                    item.units ??
                      item.availableUnits ??
                      item.totalUnits ??
                      item.quantity ??
                      0
                  ) || 0;

                const bloodGroup = item.bloodGroup || item.group || 'N/A';
                const stockStatus =
                  item.status ||
                  (units <= 0 ? 'Critical' : units <= 5 ? 'Low' : 'Sufficient');

                const isCritical =
                  stockStatus === 'Critical' || stockStatus === 'Out of Stock';
                const isLow = stockStatus === 'Low';

                const color = isCritical
                  ? '#DC2626'
                  : isLow
                    ? '#D97706'
                    : '#059669';

                const pct = Math.min(100, Math.round((units / maxStockUnits) * 100));

                return (
                  <div className="col-6 col-sm-3" key={item._id || bloodGroup}>
                    <div
                      className="p-3 rounded-4 text-center h-100"
                      style={{
                        background: isCritical ? '#FEF2F2' : '#F9FAFB',
                        border: `1px solid ${isCritical ? '#FECACA' : '#E5E7EB'}`
                      }}
                    >
                      <div style={{ fontSize: '1.45rem', fontWeight: 900, color }}>
                        {bloodGroup}
                      </div>
                      <div className="fw-bold small mb-2">{units} units</div>
                      <div className="lifeflow-progress mb-2">
                        <div
                          className="lifeflow-progress-bar"
                          style={{ width: `${pct}%`, background: color }}
                        />
                      </div>
                      <span
                        className={`status-badge status-${stockStatus
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                        style={{ fontSize: '0.65rem', padding: '0.25rem 0.55rem' }}
                      >
                        {stockStatus}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="col-lg-6">
          <div className="dashboard-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">
                <i className="fas fa-stream text-danger me-2" />
                Recent System Activity
              </h5>
              <span className="text-muted small">Latest updates</span>
            </div>

            {recentActivity.length === 0 ? (
              <p className="text-muted text-center py-4 mb-0">No recent activity</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {recentActivity.map((activity) => (
                  <div
                    className="d-flex align-items-start gap-3 p-2 rounded-3"
                    style={{ background: '#F9FAFB', border: '1px solid #F3F4F6' }}
                    key={activity.id}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: '#FEE2E2',
                        color: '#DC2626',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <i className={`fas fa-${activity.icon}`} />
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center">
                        <strong className="small">{activity.title}</strong>
                        <span className="badge bg-light text-dark border" style={{ fontSize: '0.68rem' }}>
                          {activity.badge}
                        </span>
                      </div>
                      <div className="small text-muted">{activity.message}</div>
                      <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                        {formatDateTime(activity.date)}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// DONORS SECTION
// =====================================================
function DonorsSection({ refresh, show }) {
  const [donors, setDonors] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadDonors = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('/api/admin/donors');
      setDonors(Array.isArray(response.donors) ? response.donors : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDonors();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await apiFetch(
        `/api/admin/donors/${id}/${status === 'Verified' ? 'approve' : 'reject'}`,
        { method: 'PUT' }
      );
      show(`Donor ${status.toLowerCase()} successfully`, 'success');
      await loadDonors();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this donor?')) return;
    try {
      await apiFetch(`/api/admin/donors/${id}`, { method: 'DELETE' });
      show('Donor deleted successfully', 'success');
      await loadDonors();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  const filtered = donors.filter((donor) => {
    const matchesStatus = statusFilter === 'All' || donor.status === statusFilter;
    const matchesSearch = JSON.stringify(donor)
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <h3 className="fw-bold mb-0">Manage Donors</h3>
        <div className="d-flex flex-wrap gap-2">
          {['All', 'Pending', 'Verified', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st} (
              {st === 'All'
                ? donors.length
                : donors.filter((d) => d.status === st).length}
              )
            </button>
          ))}
        </div>
      </div>

      <div className="dashboard-card p-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-control form-control-lifeflow mb-3"
          placeholder="Search donors by name, blood group, city, or ID..."
        />

        {loading ? (
          <Loading title="Loading donors..." small />
        ) : filtered.length === 0 ? (
          <EmptyState title="No donors found" message="No matching donor records." />
        ) : (
          <div className="table-responsive">
            <table className="table-lifeflow">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Blood Group</th>
                  <th>City</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((donor) => (
                  <tr key={donor._id}>
                    <td>{donor.entityId || donor._id}</td>
                    <td className="fw-semibold">{donor.name}</td>
                    <td>
                      <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                        {donor.bloodGroup || 'N/A'}
                      </span>
                    </td>
                    <td>{donor.city || 'N/A'}</td>
                    <td>{donor.mobile || 'N/A'}</td>
                    <td>
                      <span
                        className={`status-badge status-${(
                          donor.status || 'Pending'
                        ).toLowerCase()}`}
                      >
                        {donor.status}
                      </span>
                    </td>
                    <td>
                      {donor.status === 'Pending' && (
                        <>
                          <button
                            className="btn btn-sm btn-success me-1"
                            onClick={() => updateStatus(donor._id, 'Verified')}
                            title="Verify Donor"
                          >
                            <i className="fas fa-check" />
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => updateStatus(donor._id, 'Rejected')}
                            title="Reject Donor"
                          >
                            <i className="fas fa-times" />
                          </button>
                        </>
                      )}
                      <button
                        className="btn btn-sm btn-outline-danger ms-1"
                        onClick={() => remove(donor._id)}
                        title="Delete"
                      >
                        <i className="fas fa-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// =====================================================
// HOSPITALS SECTION
// =====================================================
function HospitalsSection({ refresh, show }) {
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadHospitals = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('/api/admin/hospitals');
      setHospitals(Array.isArray(response.hospitals) ? response.hospitals : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHospitals();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await apiFetch(
        `/api/admin/hospitals/${id}/${status === 'Verified' ? 'approve' : 'reject'}`,
        { method: 'PUT' }
      );
      show(`Hospital ${status.toLowerCase()} successfully`, 'success');
      await loadHospitals();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this hospital?')) return;
    try {
      await apiFetch(`/api/admin/hospitals/${id}`, { method: 'DELETE' });
      show('Hospital deleted successfully', 'success');
      await loadHospitals();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  const filtered = hospitals.filter((hospital) => {
    const matchesStatus = statusFilter === 'All' || hospital.status === statusFilter;
    const matchesSearch = JSON.stringify(hospital)
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <h3 className="fw-bold mb-0">Manage Hospitals</h3>
        <div className="d-flex flex-wrap gap-2">
          {['All', 'Pending', 'Verified', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st} (
              {st === 'All'
                ? hospitals.length
                : hospitals.filter((h) => h.status === st).length}
              )
            </button>
          ))}
        </div>
      </div>

      <div className="dashboard-card p-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-control form-control-lifeflow mb-3"
          placeholder="Search hospitals by name, registration number, or city..."
        />

        {loading ? (
          <Loading title="Loading hospitals..." small />
        ) : filtered.length === 0 ? (
          <EmptyState title="No hospitals found" message="No matching hospital records." />
        ) : (
          <div className="table-responsive">
            <table className="table-lifeflow">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Hospital</th>
                  <th>Registration No.</th>
                  <th>City</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((hospital) => (
                  <tr key={hospital._id}>
                    <td>{hospital.entityId || hospital._id}</td>
                    <td className="fw-semibold">{hospital.hospitalName || hospital.name || 'N/A'}</td>
                    <td>{hospital.registrationNumber || 'N/A'}</td>
                    <td>{hospital.city || 'N/A'}</td>
                    <td>{hospital.mobile || 'N/A'}</td>
                    <td>
                      <span
                        className={`status-badge status-${(
                          hospital.status || 'Pending'
                        ).toLowerCase()}`}
                      >
                        {hospital.status}
                      </span>
                    </td>
                    <td>
                      {hospital.status === 'Pending' && (
                        <>
                          <button
                            className="btn btn-sm btn-success me-1"
                            onClick={() => updateStatus(hospital._id, 'Verified')}
                          >
                            <i className="fas fa-check" />
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => updateStatus(hospital._id, 'Rejected')}
                          >
                            <i className="fas fa-times" />
                          </button>
                        </>
                      )}
                      <button
                        className="btn btn-sm btn-outline-danger ms-1"
                        onClick={() => remove(hospital._id)}
                      >
                        <i className="fas fa-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// =====================================================
// STAFF SECTION
// =====================================================
function StaffSection({ refresh, show }) {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    city: '',
    password: ''
  });

  const loadStaff = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('/api/admin/staff');
      setStaff(Array.isArray(response.staff) ? response.staff : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addStaff = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/staff', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      show('Staff added successfully', 'success');
      setForm({ name: '', email: '', mobile: '', city: '', password: '' });
      setShowAdd(false);
      await loadStaff();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this staff member?')) return;
    try {
      await apiFetch(`/api/admin/staff/${id}`, { method: 'DELETE' });
      show('Staff deleted successfully', 'success');
      await loadStaff();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">Manage Staff</h3>
        <button
          className="btn btn-lifeflow"
          onClick={() => setShowAdd((value) => !value)}
        >
          <i className={`fas fa-${showAdd ? 'times' : 'plus'} me-1`} />
          {showAdd ? 'Cancel' : 'Add Staff'}
        </button>
      </div>

      {showAdd && (
        <div className="glass-card mb-4">
          <form onSubmit={addStaff}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label-lifeflow">Full Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="form-control form-control-lifeflow"
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label-lifeflow">Email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className="form-control form-control-lifeflow"
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label-lifeflow">Mobile</label>
                <input
                  name="mobile"
                  type="tel"
                  value={form.mobile}
                  onChange={handleChange}
                  className="form-control form-control-lifeflow"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label-lifeflow">City</label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className="form-control form-control-lifeflow"
                />
              </div>
              <div className="col-12">
                <label className="form-label-lifeflow">Password</label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  className="form-control form-control-lifeflow"
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-lifeflow w-100 mt-3">
              Create Staff Account
            </button>
          </form>
        </div>
      )}

      <div className="dashboard-card p-3">
        {loading ? (
          <Loading title="Loading staff..." small />
        ) : staff.length === 0 ? (
          <EmptyState title="No staff members" message="No staff records are available." />
        ) : (
          <div className="table-responsive">
            <table className="table-lifeflow">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((member) => (
                  <tr key={member._id}>
                    <td>{member.entityId || member._id}</td>
                    <td className="fw-semibold">{member.name}</td>
                    <td>{member.email}</td>
                    <td>{member.mobile || 'N/A'}</td>
                    <td>{member.city || 'N/A'}</td>
                    <td>
                      <span
                        className={`status-badge status-${(
                          member.status || 'Active'
                        ).toLowerCase()}`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => remove(member._id)}
                      >
                        <i className="fas fa-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// =====================================================
// DONATIONS SECTION
// =====================================================
const DONATION_REJECTION_SUGGESTIONS = [
  'Donor is not eligible for donation.',
  'Required medical information is incomplete.',
  'Donation appointment cannot be accepted.'
];

function DonationsSection({ refresh, show }) {
  const [donations, setDonations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [rejectModalDonation, setRejectModalDonation] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadDonations = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('/api/admin/donations');
      setDonations(Array.isArray(response.donations) ? response.donations : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDonations();
  }, []);

  const approveDonation = async (donation) => {
    try {
      setActionLoading(true);
      await apiFetch(`/api/admin/donations/${donation._id}/approve`, {
        method: 'PUT'
      });
      show('Donation approved successfully', 'success');
      await loadDonations();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = (donation) => {
    setRejectModalDonation(donation);
    setRejectReason('');
  };

  const closeRejectModal = () => {
    if (actionLoading) return;
    setRejectModalDonation(null);
    setRejectReason('');
  };

  const confirmRejectDonation = async () => {
    if (!rejectModalDonation) return;
    const cleanReason = rejectReason.trim();
    if (!cleanReason) {
      show('Please enter a rejection reason.', 'danger');
      return;
    }

    try {
      setActionLoading(true);
      await apiFetch(`/api/admin/donations/${rejectModalDonation._id}/reject`, {
        method: 'PUT',
        body: JSON.stringify({ remarks: cleanReason })
      });

      show('Donation rejected successfully', 'success');
      setRejectModalDonation(null);
      setRejectReason('');
      await loadDonations();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = donations.filter(
    (d) => statusFilter === 'All' || d.status === statusFilter
  );

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <h3 className="fw-bold mb-0">Manage Donations</h3>
        <div className="d-flex flex-wrap align-items-center gap-2">
          {['All', 'Pending', 'Approved', 'Completed', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st} (
              {st === 'All'
                ? donations.length
                : donations.filter((d) => d.status === st).length}
              )
            </button>
          ))}
          <button
            className="btn btn-outline-danger btn-sm rounded-pill"
            onClick={loadDonations}
            disabled={loading}
          >
            <i className="fas fa-sync-alt" />
          </button>
        </div>
      </div>

      <RejectReasonModal
        isOpen={Boolean(rejectModalDonation)}
        title="Reject Donation"
        subtitle={
          rejectModalDonation
            ? `Donor: ${rejectModalDonation.donorName} (${rejectModalDonation.bloodGroup}) — ID: ${rejectModalDonation.donationId}`
            : ''
        }
        suggestions={DONATION_REJECTION_SUGGESTIONS}
        reason={rejectReason}
        onReasonChange={setRejectReason}
        onClose={closeRejectModal}
        onConfirm={confirmRejectDonation}
        submitting={actionLoading}
      />

      <div className="dashboard-card p-3">
        {loading ? (
          <Loading title="Loading donations..." small />
        ) : filtered.length === 0 ? (
          <EmptyState title="No donations" message="No matching donation records." />
        ) : (
          <div className="table-responsive">
            <table className="table-lifeflow">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Donor</th>
                  <th>Blood Group</th>
                  <th>Quantity</th>
                  <th>Date</th>
                  <th>Center / Mode</th>
                  <th>Status & Reason</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((donation) => (
                  <tr key={donation._id}>
                    <td>{donation.donationId}</td>
                    <td className="fw-semibold">{donation.donorName}</td>
                    <td>
                      <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                        {donation.bloodGroup}
                      </span>
                    </td>
                    <td>{donation.quantity} unit</td>
                    <td>{formatDate(donation.donationDate)}</td>
                    <td>{donation.collectionCenter}</td>
                    <td style={{ maxWidth: '260px' }}>
                      <span
                        className={`status-badge status-${(
                          donation.status || 'Pending'
                        ).toLowerCase()}`}
                      >
                        {donation.status}
                      </span>
                      {donation.status === 'Rejected' && donation.remarks && (
                        <div className="small text-danger mt-1">
                          <strong>Reason:</strong> {donation.remarks}
                        </div>
                      )}
                      {donation.status !== 'Rejected' && donation.remarks && (
                        <div className="small text-muted mt-1">{donation.remarks}</div>
                      )}
                    </td>
                    <td>
                      {donation.status === 'Pending' ? (
                        <>
                          <button
                            className="btn btn-sm btn-success me-1"
                            disabled={actionLoading}
                            onClick={() => approveDonation(donation)}
                            title="Approve Donation"
                          >
                            <i className="fas fa-check" />
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            disabled={actionLoading}
                            onClick={() => openRejectModal(donation)}
                            title="Reject Donation"
                          >
                            <i className="fas fa-times" />
                          </button>
                        </>
                      ) : (
                        <span className="text-muted small">Completed / Locked</span>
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
  );
}

// =====================================================
// BLOOD STOCK, AUDIT TRAIL & EXPIRY/WASTAGE SECTION
// =====================================================
function BloodStockSection({ refresh, show }) {
  const [activeTab, setActiveTab] = useState('stock');
  const [stock, setStock] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [discardingId, setDiscardingId] = useState('');

  const loadAllStockData = async () => {
    try {
      setLoading(true);
      const [stockRes, auditRes, expiryRes] = await Promise.all([
        apiFetch('/api/admin/blood-stock'),
        apiFetch('/api/admin/stock-audit'),
        apiFetch('/api/admin/stock-expiry')
      ]);

      setStock(
        Array.isArray(stockRes.stock)
          ? stockRes.stock
          : Array.isArray(stockRes.bloodStock)
            ? stockRes.bloodStock
            : []
      );
      setAuditLog(Array.isArray(auditRes.auditLog) ? auditRes.auditLog : []);
      setBatches(Array.isArray(expiryRes.batches) ? expiryRes.batches : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllStockData();
  }, []);

  const handleDiscardBatch = async (batch) => {
    const reason = window.prompt(
      `Discard ${batch.remainingUnits} unit(s) of ${batch.bloodGroup} (Batch ${batch.donationId})?\nEnter wastage/discard reason:`,
      batch.expiryStatus === 'Expired'
        ? 'Expired (35-day shelf life exceeded)'
        : 'Damaged / Hemolyzed blood bag'
    );
    if (!reason || !reason.trim()) return;

    try {
      setDiscardingId(batch._id);
      const res = await apiFetch(`/api/admin/donations/${batch._id}/discard`, {
        method: 'PUT',
        body: JSON.stringify({ reason: reason.trim() })
      });
      show(res.message || 'Blood units discarded and deducted from stock.', 'success');
      await loadAllStockData();
      if (refresh) refresh();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setDiscardingId('');
    }
  };

  const getUnits = (item) =>
    Number(
      item.units ?? item.availableUnits ?? item.totalUnits ?? item.quantity ?? 0
    ) || 0;

  const getStatus = (item) => {
    if (item.status) return item.status;
    const units = getUnits(item);
    if (units <= 0) return 'Critical';
    if (units <= 2) return 'Low';
    if (units <= 5) return 'Medium';
    return 'Sufficient';
  };

  const totalUnits = stock.reduce((total, item) => total + getUnits(item), 0);
  const countStatus = (status) =>
    stock.filter((item) => getStatus(item) === status).length;
  const expiringOrExpiredCount = batches.filter(
    (b) => b.expiryStatus === 'Expired' || b.expiryStatus === 'Expiring Soon'
  ).length;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">Blood Stock, Audit & Expiry</h3>
        <button
          className="btn btn-outline-danger btn-sm"
          onClick={loadAllStockData}
          disabled={loading}
        >
          <i className="fas fa-sync-alt me-1" />
          Refresh
        </button>
      </div>

      <div className="row g-3 mb-4">
        <StatCard
          icon="tint"
          bg="#FEE2E2"
          color="#DC2626"
          value={totalUnits}
          label="Total Units Available"
        />
        <StatCard
          icon="check-circle"
          bg="#D1FAE5"
          color="#059669"
          value={countStatus('Sufficient') + countStatus('Available')}
          label="Healthy Groups"
        />
        <StatCard
          icon="exclamation-triangle"
          bg="#FEF3C7"
          color="#D97706"
          value={expiringOrExpiredCount}
          label="Expiring / Expired"
        />
        <StatCard
          icon="history"
          bg="#E0E7FF"
          color="#4338CA"
          value={auditLog.length}
          label="Audit Entries"
        />
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          className={`filter-pill ${activeTab === 'stock' ? 'active' : ''}`}
          onClick={() => setActiveTab('stock')}
        >
          <i className="fas fa-tint me-1" />
          Current Blood Stock
        </button>
        <button
          className={`filter-pill ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <i className="fas fa-exchange-alt me-1" />
          Stock Audit Trail (IN / OUT)
        </button>
        <button
          className={`filter-pill ${activeTab === 'expiry' ? 'active' : ''}`}
          onClick={() => setActiveTab('expiry')}
        >
          <i className="fas fa-hourglass-half me-1" />
          35-Day Shelf Life & Wastage ({expiringOrExpiredCount})
        </button>
      </div>

      {activeTab === 'stock' && (
        <div className="dashboard-card p-3">
          {loading ? (
            <Loading title="Loading blood stock..." small />
          ) : stock.length === 0 ? (
            <EmptyState
              title="No blood stock found"
              message="Completed and verified donations will appear here as available blood stock."
            />
          ) : (
            <div className="table-responsive">
              <table className="table-lifeflow">
                <thead>
                  <tr>
                    <th>Blood Group</th>
                    <th>Total Collected</th>
                    <th>Total Issued / Discarded</th>
                    <th>Available Units</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stock.map((item) => {
                    const units = getUnits(item);
                    const status = getStatus(item);
                    const bloodGroup = item.bloodGroup || item.group || 'N/A';

                    const badgeClass =
                      status === 'Critical' || status === 'Out of Stock'
                        ? 'bg-danger'
                        : status === 'Low'
                          ? 'bg-warning text-dark'
                          : status === 'Medium'
                            ? 'bg-primary'
                            : 'bg-success';

                    return (
                      <tr key={item._id || bloodGroup}>
                        <td>
                          <span className="fw-bold text-danger fs-6">
                            {bloodGroup}
                          </span>
                        </td>
                        <td>{item.totalQuantity ?? units}</td>
                        <td>{item.usedQuantity ?? 0}</td>
                        <td className="fw-bold">{units} units</td>
                        <td>
                          <span className={`badge ${badgeClass}`}>{status}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="dashboard-card p-3">
          <h5 className="fw-bold mb-3">Inventory Audit Ledger (Inflows & Outflows)</h5>
          {loading ? (
            <Loading title="Loading audit trail..." small />
          ) : auditLog.length === 0 ? (
            <EmptyState
              title="No audit logs yet"
              message="Completed donations and issued blood requests will automatically appear here."
            />
          ) : (
            <div className="table-responsive">
              <table className="table-lifeflow">
                <thead>
                  <tr>
                    <th>Reference ID</th>
                    <th>Type</th>
                    <th>Blood Group</th>
                    <th>Units</th>
                    <th>Donor / Hospital</th>
                    <th>Date</th>
                    <th>Audit Note</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLog.map((entry, idx) => (
                    <tr key={`${entry.id}-${idx}`}>
                      <td>{entry.id}</td>
                      <td>
                        <span
                          className={`badge ${
                            entry.type === 'IN' ? 'bg-success' : 'bg-primary'
                          }`}
                        >
                          {entry.type === 'IN' ? '+ INFLOW' : '- OUTFLOW'}
                        </span>
                      </td>
                      <td>
                        <span className="fw-bold text-danger">
                          {entry.bloodGroup}
                        </span>
                      </td>
                      <td className="fw-bold">
                        {entry.type === 'IN' ? `+${entry.units}` : `-${entry.units}`}
                      </td>
                      <td>{entry.party}</td>
                      <td>{formatDate(entry.date)}</td>
                      <td className="small text-muted">{entry.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'expiry' && (
        <div className="dashboard-card p-3">
          <div className="mb-3">
            <h5 className="fw-bold mb-1">Blood Bag Shelf-Life (35 Days) & Wastage Control</h5>
            <small className="text-muted">
              Whole blood bags have a standard 35-day shelf life. Discard expired or damaged bags to keep stock accurate.
            </small>
          </div>

          {loading ? (
            <Loading title="Checking shelf-life batches..." small />
          ) : batches.length === 0 ? (
            <EmptyState
              title="No active stock batches"
              message="No unissued blood units are currently stored in inventory."
            />
          ) : (
            <div className="table-responsive">
              <table className="table-lifeflow">
                <thead>
                  <tr>
                    <th>Batch / Donation ID</th>
                    <th>Blood Group</th>
                    <th>Donor</th>
                    <th>Remaining Units</th>
                    <th>Collected Date</th>
                    <th>Expiry Date</th>
                    <th>Shelf Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {batches.map((b) => (
                    <tr key={b._id}>
                      <td>{b.donationId}</td>
                      <td>
                        <span className="fw-bold text-danger">{b.bloodGroup}</span>
                      </td>
                      <td>{b.donorName}</td>
                      <td className="fw-bold">{b.remainingUnits} unit(s)</td>
                      <td>{formatDate(b.collectedDate)}</td>
                      <td>{formatDate(b.expiryDate)}</td>
                      <td>
                        <span
                          className={`badge ${
                            b.expiryStatus === 'Expired'
                              ? 'bg-danger'
                              : b.expiryStatus === 'Expiring Soon'
                                ? 'bg-warning text-dark'
                                : 'bg-success'
                          }`}
                        >
                          {b.expiryStatus === 'Expired'
                            ? `Expired (${Math.abs(b.daysLeft)}d ago)`
                            : `${b.expiryStatus} (${b.daysLeft}d left)`}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          disabled={discardingId === b._id}
                          onClick={() => handleDiscardBatch(b)}
                        >
                          <i className="fas fa-trash-alt me-1" />
                          {discardingId === b._id ? 'Discarding...' : 'Discard / Wastage'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}

// =====================================================
// BLOOD REQUESTS SECTION
// =====================================================
const REQUEST_REJECTION_SUGGESTIONS = [
  'Insufficient blood stock for requested blood group.',
  'Hospital verification or request details incomplete.',
  'Unable to fulfill request within required timeframe.'
];

function BloodRequestsSection({ refresh, show }) {
  const [requests, setRequests] = useState([]);
  const [stock, setStock] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [rejectModalRequest, setRejectModalRequest] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadRequests = async () => {
    try {
      setLoading(true);
      const [requestsResponse, stockResponse] = await Promise.all([
        apiFetch('/api/admin/blood-requests'),
        apiFetch('/api/admin/blood-stock')
      ]);

      setRequests(
        Array.isArray(requestsResponse.requests) ? requestsResponse.requests : []
      );

      setStock(
        Array.isArray(stockResponse.stock)
          ? stockResponse.stock
          : Array.isArray(stockResponse.bloodStock)
            ? stockResponse.bloodStock
            : []
      );
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const getAvailableStock = (bloodGroup) => {
    const stockItem = stock.find(
      (item) =>
        (item.bloodGroup || item.group || '').trim().toUpperCase() ===
        (bloodGroup || '').trim().toUpperCase()
    );
    if (!stockItem) return 0;
    return (
      Number(
        stockItem.units ??
          stockItem.availableUnits ??
          stockItem.totalUnits ??
          stockItem.quantity ??
          0
      ) || 0
    );
  };

  const openRejectModal = (request) => {
    const availableStock = getAvailableStock(request.bloodGroup);
    const requiredUnits = Number(request.unitsRequired || 0);
    const isLowStock = availableStock < requiredUnits;

    setRejectModalRequest(request);
    setRejectReason(
      isLowStock ? 'Insufficient blood stock for requested blood group.' : ''
    );
  };

  const closeRejectModal = () => {
    if (actionLoading) return;
    setRejectModalRequest(null);
    setRejectReason('');
  };

  const confirmRejectRequest = async () => {
    if (!rejectModalRequest) return;
    const cleanReason = rejectReason.trim();
    if (!cleanReason) {
      show('Please enter a rejection reason.', 'danger');
      return;
    }

    try {
      setActionLoading(true);
      const response = await apiFetch(
        `/api/admin/blood-requests/${rejectModalRequest._id}/reject`,
        {
          method: 'PUT',
          body: JSON.stringify({ remarks: cleanReason })
        }
      );

      show(response.message || 'Blood request rejected successfully', 'success');
      setRejectModalRequest(null);
      setRejectReason('');
      await loadRequests();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const updateRequest = async (request, action) => {
    let confirmationMessage = `Are you sure you want to ${action} this blood request?`;

    if (action === 'approve') {
      const availableStock = getAvailableStock(request.bloodGroup);
      const requiredUnits = Number(request.unitsRequired || 0);

      if (availableStock < requiredUnits) {
        show(
          `Insufficient ${request.bloodGroup} blood stock. Required: ${requiredUnits} units, Available: ${availableStock} units.`,
          'danger'
        );
        return;
      }

      confirmationMessage = `Approve this request & generate Collection/Dispatch Pass?\n\nBlood Group: ${request.bloodGroup}\nRequired: ${requiredUnits} units\nMode: ${request.fulfillmentMode || 'Self Pickup'}\nAvailable Stock: ${availableStock} units`;
    }

    if (action === 'complete') {
      confirmationMessage =
        'Mark this blood request as completed? Blood units will be handed over & deducted from stock.';
    }

    if (!window.confirm(confirmationMessage)) return;

    try {
      setActionLoading(true);
      const response = await apiFetch(
        `/api/admin/blood-requests/${request._id}/${action}`,
        { method: 'PUT' }
      );

      show(response.message || `Blood request ${action}d successfully`, 'success');
      await loadRequests();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const approvedCount = requests.filter((r) => r.status === 'Approved').length;
  const completedCount = requests.filter((r) => r.status === 'Completed').length;

  const filteredRequests = requests.filter(
    (r) => statusFilter === 'All' || r.status === statusFilter
  );

  return (
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <h3 className="fw-bold mb-0">Blood Requests</h3>
        <div className="d-flex flex-wrap align-items-center gap-2">
          {['All', 'Pending', 'Approved', 'Completed', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st} (
              {st === 'All'
                ? requests.length
                : requests.filter((r) => r.status === st).length}
              )
            </button>
          ))}
          <button
            className="btn btn-outline-danger btn-sm rounded-pill"
            onClick={loadRequests}
            disabled={loading}
          >
            <i className="fas fa-sync-alt" />
          </button>
        </div>
      </div>

      <RejectReasonModal
        isOpen={Boolean(rejectModalRequest)}
        title="Reject Blood Request"
        subtitle={
          rejectModalRequest
            ? `Hospital: ${rejectModalRequest.hospitalName || 'N/A'} | Blood Group: ${rejectModalRequest.bloodGroup} (${rejectModalRequest.unitsRequired} unit(s))`
            : ''
        }
        suggestions={REQUEST_REJECTION_SUGGESTIONS}
        reason={rejectReason}
        onReasonChange={setRejectReason}
        onClose={closeRejectModal}
        onConfirm={confirmRejectRequest}
        submitting={actionLoading}
      />

      <div className="row g-3 mb-4">
        <StatCard
          icon="clipboard-list"
          bg="#FEF3C7"
          color="#D97706"
          value={pendingCount}
          label="Pending Requests"
        />
        <StatCard
          icon="check-circle"
          bg="#DBEAFE"
          color="#2563EB"
          value={approvedCount}
          label="Approved Passes"
        />
        <StatCard
          icon="check-double"
          bg="#D1FAE5"
          color="#059669"
          value={completedCount}
          label="Fulfilled"
        />
        <StatCard
          icon="list"
          bg="#FEE2E2"
          color="#DC2626"
          value={requests.length}
          label="Total Requests"
        />
      </div>

      <div className="dashboard-card p-3">
        {loading ? (
          <Loading title="Loading blood requests..." small />
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            title="No blood requests found"
            message="No matching blood requests in this status."
          />
        ) : (
          <div className="table-responsive">
            <table className="table-lifeflow">
              <thead>
                <tr>
                  <th>Hospital / Requester</th>
                  <th>Blood Group</th>
                  <th>Requested</th>
                  <th>Available Stock</th>
                  <th>Mode & Urgency</th>
                  <th>Date</th>
                  <th>Status & Allotment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => {
                  const hospitalName =
                    request.hospital?.hospitalName ||
                    request.hospital?.name ||
                    request.hospitalName ||
                    'N/A';

                  const status = request.status || 'Pending';
                  const requiredUnits = Number(request.unitsRequired || 0);
                  const availableStock = getAvailableStock(request.bloodGroup);
                  const hasEnoughStock = availableStock >= requiredUnits;

                  const badgeClass =
                    status === 'Pending'
                      ? 'bg-warning text-dark'
                      : status === 'Approved'
                        ? 'bg-primary'
                        : status === 'Completed'
                          ? 'bg-success'
                          : 'bg-danger';

                  return (
                    <tr key={request._id}>
                      <td>
                        <strong>{hospitalName}</strong>
                        {request.patientName && (
                          <div className="small text-muted">
                            Patient: {request.patientName}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                          {request.bloodGroup || 'N/A'}
                        </span>
                      </td>
                      <td className="fw-semibold">{requiredUnits}</td>
                      <td>
                        <span
                          className={
                            hasEnoughStock
                              ? 'fw-bold text-success'
                              : 'fw-bold text-danger'
                          }
                        >
                          {availableStock} units
                        </span>
                      </td>
                      <td>
                        <div>{request.urgency || request.emergencyLevel || 'Normal'}</div>
                        <span className="badge bg-light text-dark border">
                          {request.fulfillmentMode || 'Self Pickup'}
                        </span>
                      </td>
                      <td>
                        {formatDate(
                          request.requiredDate ||
                            request.requestDate ||
                            request.createdAt
                        )}
                      </td>
                      <td style={{ maxWidth: '280px' }}>
                        <span className={`badge ${badgeClass}`}>{status}</span>
                        {request.allotmentDetails && status !== 'Rejected' && (
                          <div className="small text-success mt-1 fw-semibold">
                            <i className="fas fa-ticket-alt me-1" />
                            {request.allotmentDetails}
                          </div>
                        )}
                        {status === 'Rejected' && request.remarks && (
                          <div className="small text-danger mt-1">
                            <strong>Reason:</strong> {request.remarks}
                          </div>
                        )}
                      </td>
                      <td>
                        {status === 'Pending' && (
                          <>
                            <button
                              className="btn btn-sm btn-success me-1 mb-1"
                              disabled={actionLoading || !hasEnoughStock}
                              title={
                                !hasEnoughStock
                                  ? `Insufficient stock. Required ${requiredUnits}, available ${availableStock}`
                                  : 'Approve & Allot Pass'
                              }
                              onClick={() => updateRequest(request, 'approve')}
                            >
                              <i className="fas fa-check" /> Approve
                            </button>

                            <button
                              className="btn btn-sm btn-danger mb-1"
                              disabled={actionLoading}
                              onClick={() => openRejectModal(request)}
                            >
                              <i className="fas fa-times" /> Reject
                            </button>

                            {!hasEnoughStock && (
                              <div className="small text-danger mt-1">
                                Insufficient stock
                              </div>
                            )}
                          </>
                        )}

                        {status === 'Approved' && (
                          <>
                            <button
                              className="btn btn-sm btn-primary me-1 mb-1"
                              disabled={actionLoading}
                              onClick={() => updateRequest(request, 'complete')}
                            >
                              <i className="fas fa-check-double" /> Complete
                            </button>

                            <button
                              className="btn btn-sm btn-danger mb-1"
                              disabled={actionLoading}
                              onClick={() => openRejectModal(request)}
                            >
                              <i className="fas fa-times" /> Reject
                            </button>
                          </>
                        )}

                        {(status === 'Completed' || status === 'Rejected') && (
                          <span className="text-muted small">Closed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// =====================================================
// BLOOD CAMPS SECTION
// =====================================================
function BloodCampsSection({ refresh, show }) {
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedCampRegs, setSelectedCampRegs] = useState(null);

  const [form, setForm] = useState({
    name: '',
    location: '',
    date: '',
    time: '09:00 AM - 04:00 PM',
    organizer: '',
    contact: '',
    maxCapacity: 50,
    slots: '09:00 AM - 11:00 AM, 11:00 AM - 01:00 PM, 02:00 PM - 04:00 PM',
    description: '',
    status: 'Upcoming'
  });

  const loadCamps = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('/api/camps');
      setCamps(Array.isArray(response.camps) ? response.camps : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCamps();
  }, []);

  const resetForm = () => {
    setForm({
      name: '',
      location: '',
      date: '',
      time: '09:00 AM - 04:00 PM',
      organizer: '',
      contact: '',
      maxCapacity: 50,
      slots: '09:00 AM - 11:00 AM, 11:00 AM - 01:00 PM, 02:00 PM - 04:00 PM',
      description: '',
      status: 'Upcoming'
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (camp) => {
    const formattedDate = camp.date
      ? new Date(camp.date).toISOString().split('T')[0]
      : '';

    setForm({
      name: camp.name || '',
      location: camp.location || '',
      date: formattedDate,
      time: camp.time || '',
      organizer: camp.organizer || '',
      contact: camp.contact || '',
      maxCapacity: camp.maxCapacity || 50,
      slots: Array.isArray(camp.slots)
        ? camp.slots.join(', ')
        : '09:00 AM - 11:00 AM, 11:00 AM - 01:00 PM, 02:00 PM - 04:00 PM',
      description: camp.description || '',
      status: camp.status || 'Upcoming'
    });
    setEditingId(camp._id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingId) {
        const res = await apiFetch(`/api/camps/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form)
        });
        show(res.message || 'Blood camp updated successfully', 'success');
      } else {
        const res = await apiFetch('/api/camps', {
          method: 'POST',
          body: JSON.stringify(form)
        });
        show(res.message || 'Blood camp created successfully', 'success');
      }
      resetForm();
      await loadCamps();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blood camp?')) return;
    try {
      const res = await apiFetch(`/api/camps/${id}`, { method: 'DELETE' });
      show(res.message || 'Blood camp deleted successfully', 'success');
      await loadCamps();
      refresh();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">Manage Blood Camps</h3>
        <button
          className="btn btn-lifeflow"
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
        >
          <i className={`fas fa-${showForm ? 'times' : 'plus'} me-1`} />
          {showForm ? 'Cancel' : 'Create Blood Camp'}
        </button>
      </div>

      {showForm && (
        <div className="glass-card mb-4">
          <h5 className="fw-bold mb-3">
            {editingId ? 'Edit Blood Camp' : 'Create New Blood Camp'}
          </h5>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label-lifeflow">Camp Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="form-control form-control-lifeflow"
                  placeholder="e.g., Mega Blood Donation Drive"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label-lifeflow">Location / Venue *</label>
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="form-control form-control-lifeflow"
                  placeholder="e.g., Gandhi Maidan, Patna"
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label-lifeflow">Date *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="form-control form-control-lifeflow"
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label-lifeflow">Camp Timing *</label>
                <input
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="form-control form-control-lifeflow"
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label-lifeflow">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="form-control form-control-lifeflow"
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label-lifeflow">Organizer *</label>
                <input
                  value={form.organizer}
                  onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                  className="form-control form-control-lifeflow"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label-lifeflow">Contact Number *</label>
                <input
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  className="form-control form-control-lifeflow"
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label-lifeflow">Max Donor Capacity *</label>
                <input
                  type="number"
                  min="1"
                  value={form.maxCapacity}
                  onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
                  className="form-control form-control-lifeflow"
                  required
                />
              </div>

              <div className="col-md-8">
                <label className="form-label-lifeflow">Time Slots (Comma Separated)</label>
                <input
                  value={form.slots}
                  onChange={(e) => setForm({ ...form, slots: e.target.value })}
                  className="form-control form-control-lifeflow"
                />
              </div>

              <div className="col-12">
                <label className="form-label-lifeflow">Description (Optional)</label>
                <textarea
                  rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="form-control form-control-lifeflow"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-lifeflow w-100 mt-3"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : editingId
                  ? 'Update Blood Camp'
                  : 'Create Blood Camp'}
            </button>
          </form>
        </div>
      )}

      <div className="dashboard-card p-3">
        {loading ? (
          <Loading title="Loading blood camps..." small />
        ) : camps.length === 0 ? (
          <EmptyState
            title="No blood camps found"
            message="Click 'Create Blood Camp' to schedule a blood donation camp."
          />
        ) : (
          <div className="table-responsive">
            <table className="table-lifeflow">
              <thead>
                <tr>
                  <th>Camp ID</th>
                  <th>Camp Name</th>
                  <th>Location</th>
                  <th>Date & Time</th>
                  <th>Organizer</th>
                  <th>Booked Seats</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {camps.map((camp) => (
                  <tr key={camp._id}>
                    <td>{camp.campId}</td>
                    <td>
                      <strong>{camp.name}</strong>
                    </td>
                    <td>{camp.location}</td>
                    <td>
                      {formatDate(camp.date)}
                      <div className="small text-muted">{camp.time}</div>
                    </td>
                    <td>
                      {camp.organizer}
                      <div className="small text-muted">{camp.contact}</div>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => setSelectedCampRegs(camp)}
                      >
                        {camp.registrationsCount || 0} / {camp.maxCapacity || 50}
                      </button>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          camp.status === 'Upcoming'
                            ? 'bg-primary'
                            : camp.status === 'Completed'
                              ? 'bg-success'
                              : 'bg-secondary'
                        }`}
                      >
                        {camp.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-secondary me-1"
                        onClick={() => handleEdit(camp)}
                        title="Edit Camp"
                      >
                        <i className="fas fa-edit" />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(camp._id)}
                        title="Delete Camp"
                      >
                        <i className="fas fa-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedCampRegs && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{
            backgroundColor: 'rgba(17, 24, 39, 0.55)',
            backdropFilter: 'blur(4px)',
            zIndex: 1055,
            padding: '1rem'
          }}
        >
          <div className="bg-white rounded-4 shadow-lg p-4 w-100" style={{ maxWidth: '650px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">
                Registered Donors — {selectedCampRegs.name}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setSelectedCampRegs(null)}
              />
            </div>

            {!selectedCampRegs.registrations ||
            selectedCampRegs.registrations.length === 0 ? (
              <p className="text-muted text-center py-3">
                No donors have registered for this camp yet.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table-lifeflow">
                  <thead>
                    <tr>
                      <th>Donor</th>
                      <th>Blood Group</th>
                      <th>Slot</th>
                      <th>Mobile</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedCampRegs.registrations.map((reg) => (
                      <tr key={reg._id}>
                        <td>{reg.donorName}</td>
                        <td>
                          <span className="fw-bold text-danger">
                            {reg.bloodGroup || 'N/A'}
                          </span>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border">
                            {reg.timeSlot || 'Default'}
                          </span>
                        </td>
                        <td>{reg.mobile || 'N/A'}</td>
                        <td>
                          <span
                            className={`badge ${
                              reg.status === 'Attended' ? 'bg-success' : 'bg-primary'
                            }`}
                          >
                            {reg.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// =====================================================
// REPORTS & ANALYTICS SECTION
// =====================================================
function ReportsSection({ show }) {
  const [loading, setLoading] = useState(true);
  const [donors, setDonors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [stock, setStock] = useState([]);
  const [camps, setCamps] = useState([]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      const [
        donorsRes,
        hospitalsRes,
        donationsRes,
        requestsRes,
        stockRes,
        campsRes
      ] = await Promise.all([
        apiFetch('/api/admin/donors'),
        apiFetch('/api/admin/hospitals'),
        apiFetch('/api/admin/donations'),
        apiFetch('/api/admin/blood-requests'),
        apiFetch('/api/admin/blood-stock'),
        apiFetch('/api/camps')
      ]);

      setDonors(Array.isArray(donorsRes.donors) ? donorsRes.donors : []);
      setHospitals(Array.isArray(hospitalsRes.hospitals) ? hospitalsRes.hospitals : []);
      setDonations(Array.isArray(donationsRes.donations) ? donationsRes.donations : []);
      setRequests(Array.isArray(requestsRes.requests) ? requestsRes.requests : []);
      setStock(
        Array.isArray(stockRes.stock)
          ? stockRes.stock
          : Array.isArray(stockRes.bloodStock)
            ? stockRes.bloodStock
            : []
      );
      setCamps(Array.isArray(campsRes.camps) ? campsRes.camps : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, []);

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  const verifiedDonors = donors.filter((d) => d.status === 'Verified').length;
  const verifiedHospitals = hospitals.filter((h) => h.status === 'Verified').length;
  const completedDonations = donations.filter((d) => d.status === 'Completed');
  const completedRequests = requests.filter((r) => r.status === 'Completed');

  const totalCollectedUnits = completedDonations.reduce(
    (sum, d) => sum + (Number(d.quantity) || 1),
    0
  );
  const totalIssuedUnits = completedRequests.reduce(
    (sum, r) => sum + (Number(r.unitsRequired) || 0),
    0
  );
  const totalAvailableUnits = stock.reduce(
    (sum, s) =>
      sum +
      (Number(s.units ?? s.availableUnits ?? s.totalUnits ?? s.quantity ?? 0) || 0),
    0
  );

  const groupAnalytics = BLOOD_GROUPS.map((bg) => {
    const stockItem = stock.find(
      (s) => (s.bloodGroup || s.group || '').toUpperCase() === bg
    );
    const available =
      Number(
        stockItem?.units ??
          stockItem?.availableUnits ??
          stockItem?.totalUnits ??
          stockItem?.quantity ??
          0
      ) || 0;

    const donorCount = donors.filter(
      (d) => (d.bloodGroup || '').toUpperCase() === bg && d.status === 'Verified'
    ).length;

    const collected = completedDonations
      .filter((d) => (d.bloodGroup || '').toUpperCase() === bg)
      .reduce((sum, d) => sum + (Number(d.quantity) || 1), 0);

    const issued = completedRequests
      .filter((r) => (r.bloodGroup || '').toUpperCase() === bg)
      .reduce((sum, r) => sum + (Number(r.unitsRequired) || 0), 0);

    return { bloodGroup: bg, donorCount, collected, issued, available };
  });

  const maxAvail = Math.max(10, ...groupAnalytics.map((g) => g.available));

  const monthlyMap = {};
  completedDonations.forEach((d) => {
    const dt = new Date(d.donationDate || d.createdAt);
    if (isNaN(dt)) return;
    const key = dt.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    if (!monthlyMap[key])
      monthlyMap[key] = {
        month: key,
        sortDate: dt,
        donations: 0,
        unitsCollected: 0,
        requestsFulfilled: 0,
        unitsIssued: 0
      };
    monthlyMap[key].donations += 1;
    monthlyMap[key].unitsCollected += Number(d.quantity) || 1;
  });

  completedRequests.forEach((r) => {
    const dt = new Date(r.requestDate || r.createdAt);
    if (isNaN(dt)) return;
    const key = dt.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    if (!monthlyMap[key])
      monthlyMap[key] = {
        month: key,
        sortDate: dt,
        donations: 0,
        unitsCollected: 0,
        requestsFulfilled: 0,
        unitsIssued: 0
      };
    monthlyMap[key].requestsFulfilled += 1;
    monthlyMap[key].unitsIssued += Number(r.unitsRequired) || 0;
  });

  const monthlyStats = Object.values(monthlyMap)
    .sort((a, b) => b.sortDate - a.sortDate)
    .slice(0, 6);

  const downloadReport = (type) => {
    try {
      let title = '';
      let headers = [];
      let rows = [];

      if (type === 'donors') {
        title = 'LifeFlow_Donors_Report';
        headers = ['ID', 'Name', 'Email', 'Blood Group', 'City', 'Mobile', 'Status'];
        rows = donors.map((d) => [
          d.entityId || d._id,
          d.name,
          d.email,
          d.bloodGroup || '',
          d.city || '',
          d.mobile || '',
          d.status
        ]);
      } else if (type === 'hospitals') {
        title = 'LifeFlow_Hospitals_Report';
        headers = ['ID', 'Hospital Name', 'Email', 'Registration No', 'City', 'Mobile', 'Status'];
        rows = hospitals.map((h) => [
          h.entityId || h._id,
          h.hospitalName || h.name || '',
          h.email,
          h.registrationNumber || '',
          h.city || '',
          h.mobile || '',
          h.status
        ]);
      } else if (type === 'donations') {
        title = 'LifeFlow_Donations_Report';
        headers = ['Donation ID', 'Donor', 'Blood Group', 'Units', 'Date', 'Center', 'Status', 'Remarks'];
        rows = donations.map((d) => [
          d.donationId || d._id,
          d.donorName,
          d.bloodGroup,
          d.quantity || 1,
          formatDate(d.donationDate),
          d.collectionCenter || '',
          d.status,
          d.remarks || ''
        ]);
      } else if (type === 'requests') {
        title = 'LifeFlow_Blood_Requests_Report';
        headers = ['Request ID', 'Hospital', 'Patient', 'Blood Group', 'Units', 'Emergency', 'Date', 'Status', 'Remarks'];
        rows = requests.map((r) => [
          r.requestId || r._id,
          r.hospitalName || r.hospital?.hospitalName || '',
          r.patientName || '',
          r.bloodGroup,
          r.unitsRequired,
          r.emergencyLevel || r.urgency || 'Medium',
          formatDate(r.requestDate || r.createdAt),
          r.status,
          r.remarks || ''
        ]);
      } else if (type === 'stock') {
        title = 'LifeFlow_Blood_Stock_Analytics';
        headers = ['Blood Group', 'Verified Donors', 'Total Collected Units', 'Total Issued Units', 'Current Available Units'];
        rows = groupAnalytics.map((g) => [
          g.bloodGroup,
          g.donorCount,
          g.collected,
          g.issued,
          g.available
        ]);
      }

      const escapeCSV = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

      let csv = `${title.replace(/_/g, ' ')} (Generated: ${new Date().toLocaleString('en-IN')})\n\n`;
      csv += headers.map(escapeCSV).join(',') + '\n';
      rows.forEach((row) => {
        csv += row.map(escapeCSV).join(',') + '\n';
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      show(`${title.replace(/_/g, ' ')} downloaded successfully!`, 'success');
    } catch (error) {
      show(error.message || 'Unable to download report', 'danger');
    }
  };

  if (loading) return <Loading title="Generating Real-Time Analytics & Reports..." />;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Reports & Analytics</h3>
          <p className="text-muted small mb-0">
            Live MongoDB statistics, visual utilization bars & downloadable CSV reports
          </p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => window.print()}
          >
            <i className="fas fa-print me-1" />
            Print / Save PDF
          </button>
          <button
            className="btn btn-outline-danger btn-sm"
            onClick={loadReportData}
          >
            <i className="fas fa-sync-alt me-1" />
            Refresh Data
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <StatCard
          icon="user-check"
          bg="#FEE2E2"
          color="#DC2626"
          value={verifiedDonors}
          label="Verified Donors"
        />
        <StatCard
          icon="hospital"
          bg="#DBEAFE"
          color="#2563EB"
          value={verifiedHospitals}
          label="Active Hospitals"
        />
        <StatCard
          icon="hand-holding-heart"
          bg="#D1FAE5"
          color="#059669"
          value={totalCollectedUnits}
          label="Units Collected"
        />
        <StatCard
          icon="share-square"
          bg="#FEF3C7"
          color="#D97706"
          value={totalIssuedUnits}
          label="Units Issued"
        />
        <StatCard
          icon="tint"
          bg="#E0E7FF"
          color="#4338CA"
          value={totalAvailableUnits}
          label="Units In Stock"
        />
        <StatCard
          icon="campground"
          bg="#FCE7F3"
          color="#BE185D"
          value={camps.length}
          label="Blood Camps"
        />
      </div>

      <div className="dashboard-card p-3 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">Blood Group Stock & Utilization Analytics</h5>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => downloadReport('stock')}
          >
            <i className="fas fa-file-csv me-1" />
            Export Stock CSV
          </button>
        </div>

        <div className="table-responsive">
          <table className="table-lifeflow">
            <thead>
              <tr>
                <th>Blood Group</th>
                <th>Verified Donors</th>
                <th>Total Collected</th>
                <th>Total Issued</th>
                <th>Current Stock</th>
                <th style={{ minWidth: '150px' }}>Visual Capacity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {groupAnalytics.map((g) => {
                const pct = Math.min(100, Math.round((g.available / maxAvail) * 100));
                const barColor =
                  g.available <= 0 ? '#DC2626' : g.available <= 5 ? '#D97706' : '#059669';

                return (
                  <tr key={g.bloodGroup}>
                    <td>
                      <span className="fw-bold text-danger">{g.bloodGroup}</span>
                    </td>
                    <td>{g.donorCount}</td>
                    <td className="text-success fw-semibold">+{g.collected} units</td>
                    <td className="text-primary fw-semibold">-{g.issued} units</td>
                    <td className="fw-bold">{g.available} units</td>
                    <td>
                      <div className="lifeflow-progress">
                        <div
                          className="lifeflow-progress-bar"
                          style={{ width: `${pct}%`, background: barColor }}
                        />
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          g.available <= 0
                            ? 'bg-danger'
                            : g.available <= 5
                              ? 'bg-warning text-dark'
                              : 'bg-success'
                        }`}
                      >
                        {g.available <= 0
                          ? 'Critical'
                          : g.available <= 5
                            ? 'Low Stock'
                            : 'Healthy'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-card p-3 mb-4">
        <h5 className="fw-bold mb-3">Monthly Activity Summary</h5>
        {monthlyStats.length === 0 ? (
          <p className="text-muted text-center py-3 mb-0">
            No completed donations or fulfilled requests recorded yet.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table-lifeflow">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Completed Donations</th>
                  <th>Units Collected</th>
                  <th>Requests Fulfilled</th>
                  <th>Units Issued</th>
                </tr>
              </thead>
              <tbody>
                {monthlyStats.map((m) => (
                  <tr key={m.month}>
                    <td className="fw-bold">{m.month}</td>
                    <td>{m.donations}</td>
                    <td className="text-success fw-semibold">+{m.unitsCollected} units</td>
                    <td>{m.requestsFulfilled}</td>
                    <td className="text-primary fw-semibold">-{m.unitsIssued} units</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <h5 className="fw-bold mb-3">Export Detailed CSV Reports</h5>
      <div className="row g-3">
        {[
          {
            type: 'donors',
            icon: 'users',
            title: 'Donors Directory',
            count: `${donors.length} records`,
            description: 'Complete list of registered donors & verification status'
          },
          {
            type: 'hospitals',
            icon: 'hospital',
            title: 'Hospitals Registry',
            count: `${hospitals.length} records`,
            description: 'Registered hospitals, registration numbers & status'
          },
          {
            type: 'donations',
            icon: 'hand-holding-heart',
            title: 'Donations Log',
            count: `${donations.length} records`,
            description: 'All donation appointments, statuses & remarks'
          },
          {
            type: 'requests',
            icon: 'clipboard-list',
            title: 'Blood Requests Log',
            count: `${requests.length} records`,
            description: 'Hospital requests, urgency levels & fulfillment status'
          }
        ].map((report) => (
          <div className="col-lg-3 col-md-6" key={report.type}>
            <div className="glass-card text-center h-100 d-flex flex-column justify-content-between">
              <div>
                <i className={`fas fa-${report.icon} fa-2x text-danger mb-2`} />
                <h6 className="fw-bold mb-1">{report.title}</h6>
                <span className="badge bg-light text-dark border mb-2">
                  {report.count}
                </span>
                <p className="text-muted small">{report.description}</p>
              </div>
              <button
                className="btn btn-lifeflow btn-sm w-100"
                onClick={() => downloadReport(report.type)}
              >
                <i className="fas fa-download me-1" />
                Download CSV
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// =====================================================
// NOTIFICATIONS SECTION
// =====================================================
function NotificationsSection({ show }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [form, setForm] = useState({
    title: '',
    message: '',
    targetRole: 'all',
    type: 'info'
  });

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await apiFetch('/api/notifications');
      setNotifications(Array.isArray(res.notifications) ? res.notifications : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    try {
      setSending(true);
      const res = await apiFetch('/api/notifications', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      show(res.message || 'Notification sent successfully', 'success');
      setForm({ title: '', message: '', targetRole: 'all', type: 'info' });
      await loadNotifications();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notification?')) return;
    try {
      await apiFetch(`/api/notifications/${id}`, { method: 'DELETE' });
      show('Notification deleted', 'success');
      await loadNotifications();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">Notifications & Announcements</h3>
        <button
          className="btn btn-outline-danger btn-sm"
          onClick={loadNotifications}
          disabled={loading}
        >
          <i className="fas fa-sync-alt me-1" />
          Refresh
        </button>
      </div>

      <div className="glass-card mb-4">
        <h5 className="fw-bold mb-3">
          <i className="fas fa-bullhorn text-danger me-2" />
          Send New Announcement / Alert
        </h5>
        <form onSubmit={handleSend}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label-lifeflow">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="form-control form-control-lifeflow"
                placeholder="e.g., Urgent O- Blood Required / Camp Alert"
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label-lifeflow">Target Audience</label>
              <select
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                className="form-control form-control-lifeflow"
              >
                <option value="all">All Users</option>
                <option value="donor">Donors Only</option>
                <option value="hospital">Hospitals Only</option>
                <option value="staff">Staff Only</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label-lifeflow">Alert Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="form-control form-control-lifeflow"
              >
                <option value="info">General Info</option>
                <option value="warning">Urgent / Warning</option>
                <option value="danger">Critical Emergency</option>
                <option value="camp">Blood Camp</option>
                <option value="success">Good News / Update</option>
              </select>
            </div>

            <div className="col-12">
              <label className="form-label-lifeflow">Message *</label>
              <textarea
                rows="2"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="form-control form-control-lifeflow"
                placeholder="Write notification message..."
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-lifeflow w-100 mt-3"
            disabled={sending}
          >
            <i className="fas fa-paper-plane me-1" />
            {sending ? 'Sending...' : 'Send Notification'}
          </button>
        </form>
      </div>

      <div className="dashboard-card p-3">
        <h5 className="fw-bold mb-3">Sent & System Notifications</h5>
        {loading ? (
          <Loading title="Loading notifications..." small />
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No notifications yet"
            message="Send an announcement above or create a blood camp to trigger notifications."
          />
        ) : (
          <div className="list-group list-group-flush">
            {notifications.map((item) => (
              <div
                key={item._id}
                className="list-group-item d-flex justify-content-between align-items-start py-3"
              >
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span
                      className={`badge bg-${
                        item.type === 'danger'
                          ? 'danger'
                          : item.type === 'warning'
                            ? 'warning text-dark'
                            : item.type === 'camp'
                              ? 'primary'
                              : item.type === 'success'
                                ? 'success'
                                : 'secondary'
                      }`}
                    >
                      {item.type.toUpperCase()}
                    </span>
                    <span className="badge bg-light text-dark border">
                      To: {item.targetRole.toUpperCase()}
                    </span>
                    <strong>{item.title}</strong>
                  </div>
                  <p className="mb-1 text-muted small">{item.message}</p>
                  <small className="text-muted">
                    {formatDateTime(item.createdAt)}
                  </small>
                </div>

                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => handleDelete(item._id)}
                  title="Delete"
                >
                  <i className="fas fa-trash" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function Loading({ title = 'Loading...', small = false }) {
  return (
    <div className={`text-center ${small ? 'py-3' : 'py-5'}`}>
      <div className="spinner-border text-danger mb-3" role="status" />
      <div className={small ? 'text-muted' : 'fw-bold'}>{title}</div>
    </div>
  );
}

function EmptyState({ title, message }) {
  return (
    <div className="text-center py-4">
      <i className="fas fa-info-circle text-muted mb-2" style={{ fontSize: '2rem' }} />
      <h6 className="fw-bold">{title}</h6>
      <p className="text-muted mb-0">{message}</p>
    </div>
  );
}

function formatDate(date) {
  if (!date) return 'N/A';
  try {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return 'N/A';
  }
}

function formatDateTime(date) {
  if (!date) return 'N/A';
  try {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'N/A';
  }
}