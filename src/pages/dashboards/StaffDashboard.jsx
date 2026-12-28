import { useEffect, useState } from 'react';

import DashboardShell from '../../components/DashboardShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

import Alert from '../../components/Alert.jsx';
import useAlert from '../../components/useAlert.js';

const LINKS = [
  { section: 'dashboard', icon: 'tachometer-alt', label: 'Dashboard' },
  { section: 'verify-donors', icon: 'user-check', label: 'Verify Donors' },
  { section: 'verify-hospitals', icon: 'hospital', label: 'Verify Hospitals' },
  { section: 'verify-donations', icon: 'clipboard-check', label: 'Manage Donations' },
  { section: 'blood-stock', icon: 'tint', label: 'Blood Stock' },
  { section: 'blood-requests', icon: 'hand-holding-medical', label: 'Blood Requests' },
  { section: 'camp-reg', icon: 'campground', label: 'Camp Registrations' },
  { section: 'notifications', icon: 'bell', label: 'Notifications' }
];

const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')}/api`;

const REJECTION_PRESETS = {
  donation: [
    'Donor is not eligible for donation.',
    'Incomplete or invalid health details.',
    'Duplicate donation request.',
    'Scheduled date missed / no-show.'
  ],
  request: [
    'Insufficient blood stock for requested blood group.',
    'Incomplete or invalid patient/hospital details.',
    'Duplicate blood request.'
  ]
};

export default function StaffDashboard() {
  const { user } = useAuth();
  const { alert, show, clear } = useAlert();

  const [section, setSection] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [donationFilter, setDonationFilter] = useState('All');
  const [requestFilter, setRequestFilter] = useState('All');

  const [dashboard, setDashboard] = useState(null);
  const [donors, setDonors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [donations, setDonations] = useState([]);
  const [bloodStock, setBloodStock] = useState([]);
  const [bloodRequests, setBloodRequests] = useState([]);
  const [campRegs, setCampRegs] = useState([]);

  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [sendingNotif, setSendingNotif] = useState(false);
  const [notifForm, setNotifForm] = useState({
    title: '',
    message: '',
    targetRole: 'donor',
    type: 'warning'
  });

  const [rejectModal, setRejectModal] = useState({
    open: false,
    type: '',
    id: '',
    title: '',
    subtitle: '',
    reason: ''
  });

  const getToken = () =>
    localStorage.getItem('token') ||
    localStorage.getItem('lifeflow_token') ||
    localStorage.getItem('authToken');

  const apiRequest = async (endpoint, options = {}) => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
      }
    });

    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }
    return data;
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/staff/dashboard');
      setDashboard(data.dashboard || null);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const loadPendingDonors = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/staff/donors/pending');
      setDonors(data.donors || []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const loadPendingHospitals = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/staff/hospitals/pending');
      setHospitals(data.hospitals || []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const loadDonations = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/staff/donations');
      setDonations(data.donations || []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const loadBloodStock = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/staff/blood-stock');
      setBloodStock(data.bloodStock || data.stock || []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const loadBloodRequests = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/staff/blood-requests');
      setBloodRequests(data.requests || []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const loadCampData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/camps`);
      const data = await response.json();
      const campList = Array.isArray(data.camps) ? data.camps : [];
      const serverToday = data.todayDate || new Date().toISOString().split('T')[0];

      const allRegs = [];
      campList.forEach((camp) => {
        const campDateStr =
          camp.campDateStr ||
          (camp.date ? new Date(camp.date).toISOString().split('T')[0] : '');
        const isFutureCamp = campDateStr > serverToday;

        (camp.registrations || []).forEach((reg) => {
          allRegs.push({
            _id: reg._id,
            campMongoId: camp._id,
            campId: camp.campId,
            campName: camp.name,
            campDate: camp.date,
            isFutureCamp,
            donorId: reg.donorId,
            donorName: reg.donorName,
            bloodGroup: reg.bloodGroup,
            timeSlot: reg.timeSlot || '09:00 AM - 11:00 AM',
            registeredAt: reg.registeredAt,
            status: reg.status
          });
        });
      });
      setCampRegs(allRegs);
    } catch (error) {
      console.error('Camp Data Error:', error);
    }
  };

  const loadNotifications = async () => {
    try {
      setNotifLoading(true);
      const data = await apiRequest('/notifications');
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setNotifLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    loadCampData();
    loadNotifications();
  }, []);

  useEffect(() => {
    if (section === 'dashboard') loadDashboard();
    if (section === 'verify-donors') loadPendingDonors();
    if (section === 'verify-hospitals') loadPendingHospitals();
    if (section === 'verify-donations') loadDonations();
    if (section === 'blood-stock') loadBloodStock();
    if (section === 'blood-requests') loadBloodRequests();
    if (section === 'camp-reg') loadCampData();
    if (section === 'notifications') loadNotifications();
  }, [section]);

  const handleSendStaffNotification = async (e) => {
    e.preventDefault();
    try {
      setSendingNotif(true);
      const data = await apiRequest('/notifications', {
        method: 'POST',
        body: JSON.stringify(notifForm)
      });
      show(data.message || 'Operational alert sent successfully!', 'success');
      setNotifForm({ title: '', message: '', targetRole: 'donor', type: 'warning' });
      await loadNotifications();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setSendingNotif(false);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PUT' });
      show('All notifications marked as read', 'success');
      await loadNotifications();
    } catch (error) {
      show(error.message, 'danger');
    }
  };

  const openRejectModal = ({ type, id, title, subtitle }) => {
    setRejectModal({ open: true, type, id, title, subtitle, reason: '' });
  };

  const closeRejectModal = () => {
    if (actionLoading) return;
    setRejectModal({ open: false, type: '', id: '', title: '', subtitle: '', reason: '' });
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    const cleanReason = String(rejectModal.reason || '').trim();
    if (!cleanReason) {
      show('Please enter a rejection reason before submitting.', 'danger');
      return;
    }

    try {
      setActionLoading(true);
      if (rejectModal.type === 'donation') {
        const data = await apiRequest(`/staff/donations/${rejectModal.id}/reject`, {
          method: 'PUT',
          body: JSON.stringify({ remarks: cleanReason })
        });
        show(data.message || 'Donation rejected successfully', 'success');
        closeRejectModal();
        await loadDonations();
        await loadBloodStock();
        await loadDashboard();
      } else if (rejectModal.type === 'request') {
        const data = await apiRequest(`/staff/blood-requests/${rejectModal.id}/reject`, {
          method: 'PUT',
          body: JSON.stringify({ remarks: cleanReason })
        });
        show(data.message || 'Blood request rejected successfully', 'success');
        closeRejectModal();
        await loadBloodRequests();
        await loadDashboard();
      }
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const verifyDonor = async (id) => {
    try {
      setActionLoading(true);
      const data = await apiRequest(`/staff/donors/${id}/verify`, { method: 'PUT' });
      show(data.message || 'Donor verified successfully', 'success');
      await loadPendingDonors();
      await loadDashboard();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const rejectDonor = async (id) => {
    if (!window.confirm('Are you sure you want to reject this donor?')) return;
    try {
      setActionLoading(true);
      const data = await apiRequest(`/staff/donors/${id}/reject`, { method: 'PUT' });
      show(data.message || 'Donor rejected successfully', 'success');
      await loadPendingDonors();
      await loadDashboard();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const approveHospital = async (id) => {
    if (!window.confirm('Approve this hospital?')) return;
    try {
      setActionLoading(true);
      const data = await apiRequest(`/staff/hospitals/${id}/approve`, { method: 'PUT' });
      show(data.message || 'Hospital approved successfully', 'success');
      await loadPendingHospitals();
      await loadDashboard();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const rejectHospital = async (id) => {
    if (!window.confirm('Are you sure you want to reject this hospital?')) return;
    try {
      setActionLoading(true);
      const data = await apiRequest(`/staff/hospitals/${id}/reject`, { method: 'PUT' });
      show(data.message || 'Hospital rejected successfully', 'success');
      await loadPendingHospitals();
      await loadDashboard();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const approveDonation = async (id) => {
    if (!window.confirm('Approve this donation?')) return;
    try {
      setActionLoading(true);
      const data = await apiRequest(`/staff/donations/${id}/approve`, { method: 'PUT' });
      show(data.message || 'Donation approved successfully', 'success');
      await loadDonations();
      await loadDashboard();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const completeDonation = async (id) => {
    if (!window.confirm('Mark this donation as completed?')) return;
    try {
      setActionLoading(true);
      const data = await apiRequest(`/staff/donations/${id}/complete`, { method: 'PUT' });
      show(data.message || 'Donation marked as completed', 'success');
      await loadDonations();
      await loadBloodStock();
      await loadDashboard();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const rejectDonation = (donation) => {
    openRejectModal({
      type: 'donation',
      id: donation._id,
      title: 'Reject Blood Donation',
      subtitle: `${donation.donorName || 'Donor'} (${donation.bloodGroup || '-'}) • ${formatDate(donation.donationDate)}`
    });
  };

  const approveBloodRequest = async (id) => {
    if (!window.confirm('Approve this blood request & generate collection pass?')) return;
    try {
      setActionLoading(true);
      const data = await apiRequest(`/staff/blood-requests/${id}/approve`, { method: 'PUT' });
      show(data.message || 'Blood request approved successfully', 'success');
      await loadBloodRequests();
      await loadDashboard();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const completeBloodRequest = async (id) => {
    if (!window.confirm('Complete this blood request and deduct units from blood stock?')) return;
    try {
      setActionLoading(true);
      const data = await apiRequest(`/staff/blood-requests/${id}/complete`, { method: 'PUT' });
      show(data.message || 'Blood request completed successfully', 'success');
      await loadBloodRequests();
      await loadBloodStock();
      await loadDashboard();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const rejectBloodRequest = (request) => {
    openRejectModal({
      type: 'request',
      id: request._id,
      title: 'Reject Blood Request',
      subtitle: `${request.hospitalName || 'Hospital'} • Patient: ${request.patientName || '-'} (${request.bloodGroup || '-'} - ${request.unitsRequired || 1} unit(s))`
    });
  };

  const markAttended = async (campMongoId, regId) => {
    try {
      setActionLoading(true);
      const data = await apiRequest(
        `/camps/${campMongoId}/registrations/${regId}/attend`,
        { method: 'PUT' }
      );
      show(data.message || 'Marked as attended', 'success');
      await loadCampData();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const markNotAttended = async (campMongoId, regId) => {
    if (!window.confirm('Mark this donor as Not Attended (No-Show)?')) return;
    try {
      setActionLoading(true);
      const data = await apiRequest(
        `/camps/${campMongoId}/registrations/${regId}/not-attended`,
        { method: 'PUT' }
      );
      show(data.message || 'Marked as Not Attended', 'warning');
      await loadCampData();
    } catch (error) {
      show(error.message, 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-warning text-dark';
      case 'Verified':
        return 'bg-success';
      case 'Approved':
        return 'bg-primary';
      case 'Completed':
        return 'bg-success';
      case 'Rejected':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  };

  const maxStaffStock = Math.max(10, ...bloodStock.map((s) => Number(s.units || 0)));
  const filteredDonations = donations.filter(
    (d) => donationFilter === 'All' || d.status === donationFilter
  );
  const filteredRequests = bloodRequests.filter(
    (r) => requestFilter === 'All' || r.status === requestFilter
  );

  return (
    <>
      <Alert message={alert?.message} type={alert?.type} onClose={clear} />

      <DashboardShell
        title={user?.name || 'Staff'}
        badge={{ color: 'info', text: 'Staff Portal' }}
        links={LINKS}
        active={section}
        onNavigate={setSection}
      >
        {/* DASHBOARD */}
        {section === 'dashboard' && (
          <>
            <div className="mb-4">
              <h3 className="fw-bold mb-1">Staff Operations Desk</h3>
              <p className="text-muted small mb-0">
                Verify accounts, process blood collections, and dispatch emergency passes
              </p>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-danger" />
              </div>
            ) : (
              <div className="row g-3 mb-4">
                <StatCard
                  icon="user-clock"
                  bg="#FEF3C7"
                  color="#D97706"
                  value={dashboard?.donors?.pending || 0}
                  label="Pending Donors"
                />
                <StatCard
                  icon="hospital"
                  bg="#DBEAFE"
                  color="#2563EB"
                  value={dashboard?.hospitals?.pending || 0}
                  label="Pending Hospitals"
                />
                <StatCard
                  icon="tint"
                  bg="#FEE2E2"
                  color="#DC2626"
                  value={dashboard?.donations?.pending || 0}
                  label="Pending Donations"
                />
                <StatCard
                  icon="hand-holding-medical"
                  bg="#E0E7FF"
                  color="#4F46E5"
                  value={dashboard?.bloodRequests?.pending || 0}
                  label="Pending Requests"
                />
              </div>
            )}

            <div className="row g-4">
              <div className="col-lg-4">
                <div className="dashboard-card p-4 h-100">
                  <h5 className="fw-bold mb-3">
                    <i className="fas fa-users text-danger me-2" />
                    Accounts Summary
                  </h5>
                  <p className="mb-2">
                    Total Donors: <strong>{dashboard?.donors?.total || 0}</strong> (Verified:{' '}
                    <strong className="text-success">{dashboard?.donors?.verified || 0}</strong>)
                  </p>
                  <p className="mb-0">
                    Total Hospitals: <strong>{dashboard?.hospitals?.total || 0}</strong> (Verified:{' '}
                    <strong className="text-success">{dashboard?.hospitals?.verified || 0}</strong>)
                  </p>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="dashboard-card p-4 h-100">
                  <h5 className="fw-bold mb-3">
                    <i className="fas fa-tint text-danger me-2" />
                    Donation Pipeline
                  </h5>
                  <p className="mb-2">
                    Approved: <strong className="text-primary">{dashboard?.donations?.approved || 0}</strong>{' '}
                    | Completed: <strong className="text-success">{dashboard?.donations?.completed || 0}</strong>
                  </p>
                  <p className="mb-0">
                    Rejected: <strong className="text-danger">{dashboard?.donations?.rejected || 0}</strong>
                  </p>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="dashboard-card p-4 h-100">
                  <h5 className="fw-bold mb-3">
                    <i className="fas fa-ambulance text-danger me-2" />
                    Request Fulfillment
                  </h5>
                  <p className="mb-2">
                    Approved: <strong className="text-primary">{dashboard?.bloodRequests?.approved || 0}</strong>{' '}
                    | Completed: <strong className="text-success">{dashboard?.bloodRequests?.completed || 0}</strong>
                  </p>
                  <p className="mb-0">
                    Rejected: <strong className="text-danger">{dashboard?.bloodRequests?.rejected || 0}</strong>
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* VERIFY DONORS */}
        {section === 'verify-donors' && (
          <>
            <h3 className="fw-bold mb-4">Verify Pending Donors</h3>
            <div className="dashboard-card p-3">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-danger" />
                </div>
              ) : donors.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">No donors pending verification</p>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Blood Group</th>
                        <th>Weight</th>
                        <th>Mobile</th>
                        <th>City</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {donors.map((donor) => (
                        <tr key={donor._id}>
                          <td>{donor.entityId || donor.donorId || donor._id}</td>
                          <td className="fw-semibold">{donor.name || donor.fullName || '-'}</td>
                          <td>
                            <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                              {donor.bloodGroup || '-'}
                            </span>
                          </td>
                          <td>{donor.weight ? `${donor.weight} kg` : '-'}</td>
                          <td>{donor.mobile || donor.phone || '-'}</td>
                          <td>{donor.city || '-'}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-success me-1"
                              disabled={actionLoading}
                              onClick={() => verifyDonor(donor._id)}
                            >
                              <i className="fas fa-check" /> Verify
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              disabled={actionLoading}
                              onClick={() => rejectDonor(donor._id)}
                            >
                              <i className="fas fa-times" /> Reject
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
        )}

        {/* VERIFY HOSPITALS */}
        {section === 'verify-hospitals' && (
          <>
            <h3 className="fw-bold mb-4">Verify Pending Hospitals</h3>
            <div className="dashboard-card p-3">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-danger" />
                </div>
              ) : hospitals.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">No hospitals pending verification</p>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Hospital Name</th>
                        <th>Email</th>
                        <th>Mobile</th>
                        <th>City</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {hospitals.map((hospital) => (
                        <tr key={hospital._id}>
                          <td>{hospital.entityId || hospital.hospitalId || hospital._id}</td>
                          <td className="fw-semibold">{hospital.hospitalName || hospital.name || '-'}</td>
                          <td>{hospital.email || '-'}</td>
                          <td>{hospital.mobile || hospital.phone || '-'}</td>
                          <td>{hospital.city || '-'}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-success me-1"
                              disabled={actionLoading}
                              onClick={() => approveHospital(hospital._id)}
                            >
                              <i className="fas fa-check" /> Approve
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              disabled={actionLoading}
                              onClick={() => rejectHospital(hospital._id)}
                            >
                              <i className="fas fa-times" /> Reject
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
        )}

        {/* MANAGE DONATIONS */}
        {section === 'verify-donations' && (
          <>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
              <h3 className="fw-bold mb-0">Manage Donations</h3>
              <div className="d-flex flex-wrap gap-2">
                {['All', 'Pending', 'Approved', 'Completed', 'Rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${donationFilter === st ? 'active' : ''}`}
                    onClick={() => setDonationFilter(st)}
                  >
                    {st} (
                    {st === 'All'
                      ? donations.length
                      : donations.filter((d) => d.status === st).length}
                    )
                  </button>
                ))}
              </div>
            </div>

            <div className="dashboard-card p-3">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-danger" />
                </div>
              ) : filteredDonations.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">No donations in this filter</p>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Donor</th>
                        <th>Blood Group</th>
                        <th>Weight</th>
                        <th>Date</th>
                        <th>Center / Mode</th>
                        <th>Status / Remarks</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDonations.map((donation) => (
                        <tr key={donation._id}>
                          <td>{donation.donationId || donation._id}</td>
                          <td className="fw-semibold">{donation.donorName || '-'}</td>
                          <td>
                            <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                              {donation.bloodGroup || '-'}
                            </span>
                          </td>
                          <td>{donation.weight ? `${donation.weight} kg` : '-'}</td>
                          <td>{formatDate(donation.donationDate)}</td>
                          <td>{donation.collectionCenter || '-'}</td>
                          <td style={{ maxWidth: '240px' }}>
                            <span className={`badge ${getStatusClass(donation.status)}`}>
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
                            {donation.status === 'Pending' && (
                              <>
                                <button
                                  className="btn btn-sm btn-success me-1 mb-1"
                                  disabled={actionLoading}
                                  onClick={() => approveDonation(donation._id)}
                                >
                                  <i className="fas fa-check" /> Approve
                                </button>
                                <button
                                  className="btn btn-sm btn-danger mb-1"
                                  disabled={actionLoading}
                                  onClick={() => rejectDonation(donation)}
                                >
                                  <i className="fas fa-times" /> Reject
                                </button>
                              </>
                            )}

                            {donation.status === 'Approved' && (
                              <>
                                <button
                                  className="btn btn-sm btn-primary me-1 mb-1"
                                  disabled={actionLoading}
                                  onClick={() => completeDonation(donation._id)}
                                >
                                  <i className="fas fa-check-double" /> Complete
                                </button>
                                <button
                                  className="btn btn-sm btn-danger mb-1"
                                  disabled={actionLoading}
                                  onClick={() => rejectDonation(donation)}
                                >
                                  <i className="fas fa-times" /> Reject
                                </button>
                              </>
                            )}

                            {(donation.status === 'Completed' || donation.status === 'Rejected') && (
                              <span className="text-muted small">Closed</span>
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

        {/* BLOOD STOCK */}
        {section === 'blood-stock' && (
          <>
            <h3 className="fw-bold mb-4">Blood Stock Inventory</h3>
            <div className="dashboard-card p-4">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-danger" />
                </div>
              ) : (
                <div className="row g-3">
                  {bloodStock.map((item) => {
                    const units = Number(item.units || 0);
                    const pct = Math.min(100, Math.round((units / maxStaffStock) * 100));
                    const barColor = units <= 0 ? '#DC2626' : units <= 5 ? '#D97706' : '#059669';

                    return (
                      <div className="col-lg-3 col-md-4 col-sm-6" key={item.bloodGroup}>
                        <div className="blood-stock-card h-100">
                          <h4 className="blood-group-display text-danger">{item.bloodGroup}</h4>
                          <div className="units-count mb-2">{units} Units</div>
                          <div className="lifeflow-progress mb-3">
                            <div
                              className="lifeflow-progress-bar"
                              style={{ width: `${pct}%`, background: barColor }}
                            />
                          </div>
                          <span
                            className={`badge ${
                              units <= 0
                                ? 'bg-danger'
                                : units <= 5
                                  ? 'bg-warning text-dark'
                                  : 'bg-success'
                            }`}
                          >
                            {units <= 0 ? 'Out of Stock' : units <= 5 ? 'Low Stock' : 'Available'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* BLOOD REQUESTS */}
        {section === 'blood-requests' && (
          <>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
              <h3 className="fw-bold mb-0">Hospital & Emergency Blood Requests</h3>
              <div className="d-flex flex-wrap gap-2">
                {['All', 'Pending', 'Approved', 'Completed', 'Rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${requestFilter === st ? 'active' : ''}`}
                    onClick={() => setRequestFilter(st)}
                  >
                    {st} (
                    {st === 'All'
                      ? bloodRequests.length
                      : bloodRequests.filter((r) => r.status === st).length}
                    )
                  </button>
                ))}
              </div>
            </div>

            <div className="dashboard-card p-3">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-danger" />
                </div>
              ) : filteredRequests.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">No blood requests in this filter</p>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>Request ID</th>
                        <th>Hospital / Requester</th>
                        <th>Patient</th>
                        <th>Blood Group</th>
                        <th>Units</th>
                        <th>Emergency</th>
                        <th>Status / Remarks</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRequests.map((req) => (
                        <tr key={req._id}>
                          <td>{req.requestId || req._id}</td>
                          <td className="fw-semibold">{req.hospitalName || '-'}</td>
                          <td>{req.patientName || '-'}</td>
                          <td>
                            <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                              {req.bloodGroup || '-'}
                            </span>
                          </td>
                          <td className="fw-bold">{req.unitsRequired}</td>
                          <td>
                            <span
                              className={`badge ${
                                req.emergencyLevel === 'Critical'
                                  ? 'bg-danger'
                                  : req.emergencyLevel === 'High'
                                    ? 'bg-warning text-dark'
                                    : 'bg-info text-dark'
                              }`}
                            >
                              {req.emergencyLevel}
                            </span>
                          </td>
                          <td style={{ maxWidth: '240px' }}>
                            <span className={`badge ${getStatusClass(req.status)}`}>
                              {req.status}
                            </span>
                            {req.allotmentDetails && req.status !== 'Rejected' && (
                              <div className="small text-success mt-1 fw-semibold">
                                <i className="fas fa-ticket-alt me-1" />
                                {req.allotmentDetails}
                              </div>
                            )}
                            {req.status === 'Rejected' && req.remarks && (
                              <div className="small text-danger mt-1">
                                <strong>Reason:</strong> {req.remarks}
                              </div>
                            )}
                          </td>
                          <td>
                            {req.status === 'Pending' && (
                              <>
                                <button
                                  className="btn btn-sm btn-success me-1 mb-1"
                                  disabled={actionLoading}
                                  onClick={() => approveBloodRequest(req._id)}
                                >
                                  <i className="fas fa-check" /> Approve
                                </button>
                                <button
                                  className="btn btn-sm btn-danger mb-1"
                                  disabled={actionLoading}
                                  onClick={() => rejectBloodRequest(req)}
                                >
                                  <i className="fas fa-times" /> Reject
                                </button>
                              </>
                            )}

                            {req.status === 'Approved' && (
                              <>
                                <button
                                  className="btn btn-sm btn-primary me-1 mb-1"
                                  disabled={actionLoading}
                                  onClick={() => completeBloodRequest(req._id)}
                                >
                                  <i className="fas fa-check-double" /> Complete
                                </button>
                                <button
                                  className="btn btn-sm btn-danger mb-1"
                                  disabled={actionLoading}
                                  onClick={() => rejectBloodRequest(req)}
                                >
                                  <i className="fas fa-times" /> Reject
                                </button>
                              </>
                            )}

                            {(req.status === 'Completed' || req.status === 'Rejected') && (
                              <span className="text-muted small">Closed</span>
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

        {/* CAMP REGISTRATIONS */}
        {section === 'camp-reg' && (
          <>
            <h3 className="fw-bold mb-4">Camp Registrations</h3>
            <div className="dashboard-card p-3">
              {campRegs.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">No camp registrations</p>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>Camp</th>
                        <th>Donor</th>
                        <th>Booked Slot</th>
                        <th>Camp Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {campRegs.map((registration, index) => (
                        <tr key={registration._id || index}>
                          <td className="fw-semibold">{registration.campName || registration.campId}</td>
                          <td>
                            {registration.donorName}{' '}
                            {registration.bloodGroup && (
                              <span className="fw-bold text-danger">
                                ({registration.bloodGroup})
                              </span>
                            )}
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border">
                              {registration.timeSlot}
                            </span>
                          </td>
                          <td>{formatDate(registration.campDate)}</td>
                          <td>
                            <span
                              className={`badge ${
                                registration.status === 'Attended'
                                  ? 'bg-success'
                                  : registration.status === 'Not Attended'
                                    ? 'bg-danger'
                                    : 'bg-primary'
                              }`}
                            >
                              {registration.status}
                            </span>
                          </td>
                          <td>
                            {registration.status === 'Registered' ? (
                              registration.isFutureCamp ? (
                                <span
                                  className="text-muted small"
                                  title="Attendance can only be marked on camp date"
                                >
                                  <i className="fas fa-clock me-1" />
                                  Starts on {formatDate(registration.campDate)}
                                </span>
                              ) : (
                                <div className="d-flex flex-wrap gap-1">
                                  <button
                                    className="btn btn-sm btn-success"
                                    disabled={actionLoading}
                                    onClick={() =>
                                      markAttended(
                                        registration.campMongoId,
                                        registration._id
                                      )
                                    }
                                  >
                                    <i className="fas fa-check me-1" /> Mark Attended
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    disabled={actionLoading}
                                    onClick={() =>
                                      markNotAttended(
                                        registration.campMongoId,
                                        registration._id
                                      )
                                    }
                                  >
                                    <i className="fas fa-times me-1" /> Not Attended
                                  </button>
                                </div>
                              )
                            ) : (
                              <span className="text-muted small">
                                {registration.status === 'Not Attended' ? 'Marked Absent' : 'Completed'}
                              </span>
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

        {/* NOTIFICATIONS & ALERTS */}
        {section === 'notifications' && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="fw-bold mb-0">Staff Alerts & Notifications</h3>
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
                  onClick={loadNotifications}
                  disabled={notifLoading}
                >
                  <i className="fas fa-sync-alt me-1" />
                  Refresh
                </button>
              </div>
            </div>

            <div className="glass-card mb-4">
              <h5 className="fw-bold mb-3">
                <i className="fas fa-bullhorn text-danger me-2" />
                Send Operational Alert (Low Stock / Camp / Hospital Update)
              </h5>
              <form onSubmit={handleSendStaffNotification}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Alert Title *</label>
                    <input
                      value={notifForm.title}
                      onChange={(e) =>
                        setNotifForm({ ...notifForm, title: e.target.value })
                      }
                      className="form-control form-control-lifeflow"
                      placeholder="e.g., Urgent Need for O- Donors at Blood Bank"
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label-lifeflow">Send To</label>
                    <select
                      value={notifForm.targetRole}
                      onChange={(e) =>
                        setNotifForm({ ...notifForm, targetRole: e.target.value })
                      }
                      className="form-control form-control-lifeflow"
                    >
                      <option value="donor">Donors</option>
                      <option value="hospital">Hospitals</option>
                      <option value="all">All Users</option>
                    </select>
                  </div>

                  <div className="col-md-3">
                    <label className="form-label-lifeflow">Priority</label>
                    <select
                      value={notifForm.type}
                      onChange={(e) =>
                        setNotifForm({ ...notifForm, type: e.target.value })
                      }
                      className="form-control form-control-lifeflow"
                    >
                      <option value="warning">Urgent / Warning</option>
                      <option value="danger">Critical Emergency</option>
                      <option value="info">General Update</option>
                      <option value="camp">Camp Reminder</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label-lifeflow">Message *</label>
                    <textarea
                      rows="2"
                      value={notifForm.message}
                      onChange={(e) =>
                        setNotifForm({ ...notifForm, message: e.target.value })
                      }
                      className="form-control form-control-lifeflow"
                      placeholder="Write alert details..."
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-lifeflow w-100 mt-3"
                  disabled={sendingNotif}
                >
                  <i className="fas fa-paper-plane me-1" />
                  {sendingNotif ? 'Sending...' : 'Send Alert'}
                </button>
              </form>
            </div>

            <div className="dashboard-card p-3">
              <h5 className="fw-bold mb-3">Inbox & Admin Notices</h5>
              {notifLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-danger" role="status" />
                </div>
              ) : notifications.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">
                  No notifications received yet.
                </p>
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
                                  : n.type === 'camp'
                                    ? 'primary'
                                    : 'secondary'
                            }`}
                          >
                            {(n.type || 'INFO').toUpperCase()}
                          </span>
                          <strong>{n.title}</strong>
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

      {/* REJECTION REASON MODAL */}
      {rejectModal.open && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(17, 24, 39, 0.55)', backdropFilter: 'blur(4px)', zIndex: 1055 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <form onSubmit={handleConfirmReject}>
                <div className="modal-header bg-danger text-white rounded-top-4">
                  <h5 className="modal-title fw-bold">
                    <i className="fas fa-exclamation-triangle me-2" />
                    {rejectModal.title}
                  </h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    disabled={actionLoading}
                    onClick={closeRejectModal}
                  />
                </div>

                <div className="modal-body">
                  <p className="text-muted small mb-3">{rejectModal.subtitle}</p>

                  <label className="form-label fw-semibold small">Quick Select Reason</label>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {(REJECTION_PRESETS[rejectModal.type] || []).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`filter-pill ${rejectModal.reason === preset ? 'active' : ''}`}
                        onClick={() =>
                          setRejectModal((prev) => ({ ...prev, reason: preset }))
                        }
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <label className="form-label fw-semibold small">
                    Rejection Reason <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className="form-control form-control-lifeflow"
                    rows="3"
                    required
                    placeholder="Enter clear reason for rejection (visible to user)..."
                    value={rejectModal.reason}
                    onChange={(e) =>
                      setRejectModal((prev) => ({
                        ...prev,
                        reason: e.target.value
                      }))
                    }
                  />
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3"
                    disabled={actionLoading}
                    onClick={closeRejectModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger rounded-3"
                    disabled={actionLoading || !rejectModal.reason.trim()}
                  >
                    {actionLoading ? 'Rejecting...' : 'Confirm Reject'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function StatCard({ icon, bg, color, value, label }) {
  return (
    <div className="col-lg-3 col-md-6">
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