import { useEffect, useState } from 'react';
import DashboardShell from '../../components/DashboardShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

import {
  formatDate,
  checkEligibility
} from '../../utils/storage.js';

import Alert from '../../components/Alert.jsx';
import useAlert from '../../components/useAlert.js';
import { useNavigate } from 'react-router-dom';


// =====================================================
// DONOR DASHBOARD NAVIGATION
// =====================================================

const LINKS = [
  { section: 'dashboard', icon: 'tachometer-alt', label: 'Dashboard' },
  { section: 'profile', icon: 'user', label: 'My Profile' },
  { section: 'donate', icon: 'tint', label: 'Donate Blood' },
  { section: 'emergency', icon: 'ambulance', label: 'Emergency Request' },
  { section: 'history', icon: 'history', label: 'Donation History' },
  { section: 'camps', icon: 'campground', label: 'Blood Camps' },
  { section: 'centres', icon: 'hospital-alt', label: 'Nearby Centres & Guide' },
  { section: 'notifications', icon: 'bell', label: 'Notifications' },
  { section: 'eligibility', icon: 'check-circle', label: 'Eligibility' }
];


// =====================================================
// API URL & CONFIG
// =====================================================

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const ADVANCE_DONATION_DAYS = 7;

function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getMaxDonationDateString() {
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + ADVANCE_DONATION_DAYS);
  const year = maxDate.getFullYear();
  const month = String(maxDate.getMonth() + 1).padStart(2, '0');
  const day = String(maxDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getRecoveryProgress(lastDonation) {
  if (!lastDonation) {
    return { daysPassed: 90, remaining: 0, percent: 100 };
  }
  const last = new Date(lastDonation);
  const now = new Date();
  last.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.max(0, Math.floor((now - last) / (1000 * 60 * 60 * 24)));
  const clamped = Math.min(90, diffDays);
  const remaining = Math.max(0, 90 - diffDays);
  const percent = Math.round((clamped / 90) * 100);
  return { daysPassed: clamped, remaining, percent };
}


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function DonorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { alert, show, clear } = useAlert();

  // States
  const [section, setSection] = useState('dashboard');
  const [donor, setDonor] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donationLoading, setDonationLoading] = useState(false);
  const [error, setError] = useState('');

  // Donation mode, pre-selected center & date
  const [collectionType, setCollectionType] = useState('Center Visit');
  const [selectedCenterName, setSelectedCenterName] = useState('');
  const [selectedDonationDate, setSelectedDonationDate] = useState(getTodayDateString());

  // Emergency blood requests state
  const [emergencyRequests, setEmergencyRequests] = useState([]);
  const [emergencyLoading, setEmergencyLoading] = useState(false);

  // Nearby centres state
  const [centres, setCentres] = useState([]);
  const [centreSearch, setCentreSearch] = useState('');
  const [centresLoading, setCentresLoading] = useState(false);

  // Blood camps state
  const [camps, setCamps] = useState([]);
  const [campsLoading, setCampsLoading] = useState(false);
  const [registeringCampId, setRegisteringCampId] = useState('');
  const [selectedSlots, setSelectedSlots] = useState({});

  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);


  // ===================================================
  // GET AUTH TOKEN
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
  // FETCH NOTIFICATIONS
  // ===================================================

  const fetchNotifications = async () => {
    const token = getToken();
    if (!token) return;
    try {
      setNotifLoading(true);
      const response = await fetch(`${API_URL}/api/notifications`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error('Fetch Notifications Error:', err);
    } finally {
      setNotifLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);


  // ===================================================
  // FETCH BLOOD CAMPS
  // ===================================================

  const fetchCamps = async () => {
    try {
      setCampsLoading(true);
      const response = await fetch(`${API_URL}/api/camps`);
      const data = await response.json();
      if (response.ok && Array.isArray(data.camps)) {
        setCamps(data.camps);
      }
    } catch (err) {
      console.error('Fetch Camps Error:', err);
    } finally {
      setCampsLoading(false);
    }
  };

  useEffect(() => {
    fetchCamps();
  }, []);

  const registerForCamp = async (camp) => {
    const campId = camp._id || camp.id;
    const token = getToken();
    if (!token) {
      show('Your login session has expired. Please login again.', 'danger');
      navigate('/login');
      return;
    }

    const chosenSlot =
      selectedSlots[campId] ||
      (Array.isArray(camp.slots) && camp.slots[0]) ||
      '09:00 AM - 11:00 AM';

    try {
      setRegisteringCampId(campId);
      const response = await fetch(`${API_URL}/api/camps/${campId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ timeSlot: chosenSlot })
      });

      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || 'Unable to register for blood camp');
      }

      show(data.message || 'Registered for camp successfully!', 'success');
      await fetchCamps();
    } catch (err) {
      show(err.message || 'Something went wrong while registering.', 'danger');
    } finally {
      setRegisteringCampId('');
    }
  };


  // ===================================================
  // FETCH EMERGENCY REQUESTS & NEARBY CENTRES
  // ===================================================

  const fetchEmergencyRequests = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/api/donors/requests`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && Array.isArray(data.requests)) {
        setEmergencyRequests(data.requests);
      }
    } catch (err) {
      console.error('Fetch Emergency Requests Error:', err);
    }
  };

  const fetchNearbyCentres = async () => {
    const token = getToken();
    if (!token) return;
    try {
      setCentresLoading(true);
      const response = await fetch(`${API_URL}/api/donors/nearby-centres`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && Array.isArray(data.centres)) {
        setCentres(data.centres);
      }
    } catch (err) {
      console.error('Fetch Nearby Centres Error:', err);
    } finally {
      setCentresLoading(false);
    }
  };


  // ===================================================
  // FETCH DONOR PROFILE
  // ===================================================

  useEffect(() => {
    let mounted = true;

    const fetchDonorProfile = async () => {
      setLoading(true);
      setError('');

      const token = getToken();

      if (!token) {
        if (mounted) {
          setLoading(false);
          navigate('/login');
        }
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/donors/me`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to fetch donor profile');
        }

        const backendDonor = data.donor;
        if (!backendDonor) {
          throw new Error('Donor profile data was not returned by server');
        }

        const normalizedDonor = {
          ...backendDonor,
          fullName:
            backendDonor.fullName || backendDonor.name || user?.name || '',
          email: backendDonor.email || user?.email || '',
          donorId:
            backendDonor.donorId ||
            backendDonor.entityId ||
            user?.entityId ||
            backendDonor.id ||
            '',
          fatherName: backendDonor.fatherName || '',
          gender: backendDonor.gender || '',
          dob: backendDonor.dob || '',
          age: backendDonor.age || '',
          bloodGroup: backendDonor.bloodGroup || '',
          weight: backendDonor.weight || '',
          mobile: backendDonor.mobile || '',
          address: backendDonor.address || '',
          city: backendDonor.city || '',
          state: backendDonor.state || '',
          pincode: backendDonor.pincode || '',
          lastDonation: backendDonor.lastDonation || null,
          status: backendDonor.status || 'Verified',
          registeredAt: backendDonor.registeredAt || backendDonor.createdAt || null
        };

        if (!mounted) return;
        setDonor(normalizedDonor);
      } catch (err) {
        console.error('Fetch Donor Profile Error:', err);
        if (!mounted) return;
        setError(err.message || 'Unable to load donor profile');
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchDonorProfile();

    return () => {
      mounted = false;
    };
  }, [user, navigate]);


  // ===================================================
  // FETCH DONATION HISTORY
  // ===================================================

  const fetchDonations = async () => {
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/donors/donations`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to fetch donation history');
      }

      setDonations(Array.isArray(data.donations) ? data.donations : []);
    } catch (err) {
      console.error('Fetch Donations Error:', err);
      setDonations([]);
    }
  };

  useEffect(() => {
    if (!donor) return;
    fetchDonations();
    fetchEmergencyRequests();
    fetchNearbyCentres();
  }, [donor]);


  // ===================================================
  // LOADING & FALLBACK
  // ===================================================

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: '100vh', background: '#f8f9fa' }}
      >
        <div className="text-center">
          <div className="spinner-border text-danger mb-3" role="status" />
          <h5 className="fw-bold">Loading Donor Dashboard...</h5>
          <p className="text-muted mb-0">
            Fetching your profile from LifeFlow server
          </p>
        </div>
      </div>
    );
  }

  if (!donor) {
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
          <h4>Donor Profile Not Found</h4>
          <p className="text-muted">We could not load your donor profile.</p>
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

  const eligibility = checkEligibility({
    dob: donor.dob,
    weight: Number(donor.weight) || 0,
    lastDonation: donor.lastDonation
  });

  const recovery = getRecoveryProgress(donor.lastDonation);
  const completedCount = donations.filter((d) => d.status === 'Completed').length;
  const todayDate = getTodayDateString();
  const maxDonationDate = getMaxDonationDateString();

  const copyPassText = (text) => {
    navigator.clipboard?.writeText(text);
    show('Collection/Dispatch pass details copied to clipboard!', 'success');
  };


  // ===================================================
  // SUBMIT NEW DONATION
  // ===================================================

  const submitDonation = async (e) => {
    e.preventDefault();

    const selectedDate = e.target.donation_date.value;

    if (!selectedDate) {
      show('Please select a donation date.', 'danger');
      return;
    }

    if (selectedDate < todayDate) {
      show('Donation date cannot be in the past.', 'danger');
      return;
    }

    if (selectedDate > maxDonationDate) {
      show('You can register for donation only up to 7 days in advance.', 'danger');
      return;
    }

    if (!eligibility.eligible) {
      show(eligibility.reason || 'You are currently not eligible to donate.', 'danger');
      return;
    }

    if (donor.lastDonation) {
      const lastDonationDate = new Date(donor.lastDonation);
      const selectedDonationDateObj = new Date(`${selectedDate}T12:00:00`);
      lastDonationDate.setHours(0, 0, 0, 0);
      selectedDonationDateObj.setHours(0, 0, 0, 0);

      const difference = Math.floor(
        (selectedDonationDateObj.getTime() - lastDonationDate.getTime()) /
          (1000 * 60 * 60 * 24)
      );

      if (difference < 90) {
        const remaining = 90 - difference;
        show(
          `You must wait ${remaining} more days before donating on this date.`,
          'danger'
        );
        return;
      }
    }

    const token = getToken();
    if (!token) {
      show('Your login session has expired. Please login again.', 'danger');
      navigate('/login');
      return;
    }

    const fd = new FormData(e.target);

    const donationData = {
      weight: Number(fd.get('weight')),
      hemoglobin: Number(fd.get('hemoglobin')),
      bloodPressure: fd.get('blood_pressure'),
      collectionType,
      collectionCenter:
        collectionType === 'Center Visit'
          ? selectedCenterName.trim()
          : 'Home Collection',
      homeAddress:
        collectionType === 'Home Collection'
          ? fd.get('home_address')
          : '',
      preferredSlot:
        collectionType === 'Home Collection'
          ? fd.get('preferred_slot')
          : '',
      donationDate: selectedDate,
      quantity: 1,
      remarks: fd.get('remarks') || ''
    };

    if (
      !donationData.weight ||
      !donationData.hemoglobin ||
      !donationData.bloodPressure ||
      !donationData.donationDate
    ) {
      show('Please fill all required donation details.', 'danger');
      return;
    }

    if (collectionType === 'Center Visit' && !donationData.collectionCenter) {
      show('Please enter or select a blood collection center.', 'danger');
      return;
    }

    if (collectionType === 'Home Collection' && !donationData.homeAddress) {
      show('Please enter your home address for home blood collection.', 'danger');
      return;
    }

    setDonationLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/donors/donations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(donationData)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to record donation');
      }

      await fetchDonations();

      show(
        data.message ||
          'Blood donation request submitted successfully! It is now pending verification.',
        'success'
      );

      e.target.reset();
      setSelectedDonationDate(getTodayDateString());
      setSelectedCenterName('');
      setCollectionType('Center Visit');
    } catch (err) {
      console.error('Record Donation Error:', err);
      show(
        err.message || 'Something went wrong while recording donation.',
        'danger'
      );
    } finally {
      setDonationLoading(false);
    }
  };


  // ===================================================
  // SUBMIT EMERGENCY BLOOD REQUEST
  // ===================================================

  const submitEmergencyRequest = async (e) => {
    e.preventDefault();
    const token = getToken();
    if (!token) {
      show('Your login session has expired. Please login again.', 'danger');
      navigate('/login');
      return;
    }

    const fd = new FormData(e.target);

    const payload = {
      patientName: fd.get('patient_name'),
      patientAge: Number(fd.get('patient_age')),
      bloodGroup: fd.get('blood_group'),
      unitsRequired: Number(fd.get('units_required')),
      hospitalLocation: fd.get('hospital_location') || '',
      doctorName: fd.get('doctor_name') || '',
      emergencyLevel: fd.get('emergency_level') || 'Critical',
      fulfillmentMode: fd.get('fulfillment_mode') || 'Self Pickup',
      mobile: fd.get('mobile'),
      requestDate: fd.get('request_date'),
      address: fd.get('address') || ''
    };

    try {
      setEmergencyLoading(true);
      const response = await fetch(`${API_URL}/api/donors/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to submit emergency blood request');
      }

      show(data.message || 'Emergency blood request submitted!', 'success');
      e.target.reset();
      await fetchEmergencyRequests();
    } catch (err) {
      show(err.message || 'Something went wrong while submitting emergency request.', 'danger');
    } finally {
      setEmergencyLoading(false);
    }
  };

  const filteredCentres = centres.filter((c) =>
    `${c.hospitalName || c.name || ''} ${c.city || ''} ${c.address || ''}`
      .toLowerCase()
      .includes(centreSearch.toLowerCase())
  );

  const upcomingCamps = camps.filter((c) => c.status === 'Upcoming');
  const activeApprovedPasses = emergencyRequests.filter((r) => r.status === 'Approved');


  // ===================================================
  // RENDER
  // ===================================================

  return (
    <>
      <Alert message={alert?.message} type={alert?.type} onClose={clear} />

      <DashboardShell
        title={donor.fullName ? `Hello, ${donor.fullName}` : 'Hello, Donor'}
        badge={{ color: 'danger', text: `Donor • ${donor.bloodGroup || 'Hero'}` }}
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
                  Welcome back, {donor.fullName || 'Donor'}
                </h3>
                <p className="text-muted small mb-0">
                  Donor ID: <strong>{donor.donorId || 'N/A'}</strong> • Potential Lives Impacted:{' '}
                  <strong className="text-danger">{completedCount * 3}</strong>
                </p>
              </div>
              <button
                className="btn btn-lifeflow btn-sm rounded-3"
                onClick={() => setSection('donate')}
              >
                <i className="fas fa-tint me-1" /> Schedule Donation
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
                icon="tint"
                bg="#FEE2E2"
                color="#DC2626"
                value={donations.length}
                label="Total Donations"
              />

              <StatCard
                icon="calendar"
                bg="#DBEAFE"
                color="#2563EB"
                value={
                  donor.lastDonation
                    ? formatDate(donor.lastDonation)
                    : 'Never'
                }
                label="Last Donation"
                small
              />

              <StatCard
                icon="heart"
                bg="#FEF3C7"
                color="#D97706"
                value={donor.bloodGroup || 'N/A'}
                label="Blood Group"
              />

              <StatCard
                icon="check-circle"
                bg="#D1FAE5"
                color="#059669"
                value={eligibility.eligible ? 'Eligible' : 'Resting'}
                label="Eligibility"
                small
                valueColor={eligibility.eligible ? '#059669' : '#DC2626'}
              />
            </div>

            {/* 90-DAY RECOVERY PROGRESS BAR */}
            <div className="dashboard-card p-3 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-bold small">
                  <i className="fas fa-heartbeat text-danger me-2" />
                  90-Day Donation Recovery Tracker
                </span>
                <span className="small fw-semibold text-muted">
                  {recovery.remaining === 0
                    ? '100% Recovered — Ready to Donate!'
                    : `${recovery.daysPassed} / 90 days (${recovery.remaining} days remaining)`}
                </span>
              </div>
              <div className="lifeflow-progress">
                <div
                  className="lifeflow-progress-bar"
                  style={{
                    width: `${recovery.percent}%`,
                    background: recovery.remaining === 0 ? '#059669' : '#D97706'
                  }}
                />
              </div>
            </div>

            {/* ACTIVE EMERGENCY COLLECTION PASS ALERT IF ANY */}
            {activeApprovedPasses.length > 0 && (
              <div
                className="p-3 mb-4 rounded-4"
                style={{
                  background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
                  border: '1px solid #6EE7B7'
                }}
              >
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                  <div>
                    <span className="badge bg-success mb-1">
                      <i className="fas fa-ticket-alt me-1" /> Active Blood Allotment Pass
                    </span>
                    <div className="fw-bold text-dark">
                      {activeApprovedPasses[0].patientName} ({activeApprovedPasses[0].bloodGroup} •{' '}
                      {activeApprovedPasses[0].unitsRequired} unit)
                    </div>
                    <div className="small text-success fw-semibold">
                      {activeApprovedPasses[0].allotmentDetails}
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-success rounded-3"
                      onClick={() =>
                        copyPassText(activeApprovedPasses[0].allotmentDetails)
                      }
                    >
                      <i className="fas fa-copy me-1" /> Copy Pass
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-success rounded-3"
                      onClick={() => setSection('emergency')}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="row g-4">
              <div className="col-lg-8">
                <div className="dashboard-card p-3 h-100">
                  <h5 className="fw-bold mb-3">Recent Donations</h5>

                  {donations.length === 0 ? (
                    <p className="text-muted text-center py-4 mb-0">
                      <i className="fas fa-tint me-2" />
                      No donations yet
                    </p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table-lifeflow">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Blood Group</th>
                            <th>Mode / Center</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {donations.slice(0, 5).map((d) => (
                            <tr key={d._id || d.donationId}>
                              <td>{formatDate(d.donationDate)}</td>
                              <td>
                                <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                                  {d.bloodGroup || donor.bloodGroup || 'N/A'}
                                </span>
                              </td>
                              <td>
                                {d.collectionType === 'Home Collection' && (
                                  <span className="badge bg-info text-dark me-1">
                                    Home
                                  </span>
                                )}
                                {d.collectionCenter || 'N/A'}
                              </td>
                              <td>
                                <span
                                  className={`status-badge status-${(
                                    d.status || 'Pending'
                                  ).toLowerCase()}`}
                                >
                                  {d.status || 'Pending'}
                                </span>

                                {d.status === 'Rejected' && d.remarks && (
                                  <div
                                    className="small text-danger mt-1"
                                    style={{ maxWidth: '240px' }}
                                  >
                                    <strong>Reason:</strong> {d.remarks}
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
              </div>

              <div className="col-lg-4">
                <div className="dashboard-card p-3 h-100">
                  <h5 className="fw-bold mb-3">Quick Actions</h5>

                  <div className="d-grid gap-2">
                    <button
                      className="btn btn-lifeflow"
                      onClick={() => setSection('donate')}
                    >
                      <i className="fas fa-tint me-2" />
                      Donate Now / Home Pickup
                    </button>

                    <button
                      className="btn btn-outline-danger"
                      onClick={() => setSection('emergency')}
                    >
                      <i className="fas fa-ambulance me-2" />
                      Emergency Blood Request
                    </button>

                    <button
                      className="btn btn-outline-lifeflow"
                      onClick={() => setSection('centres')}
                    >
                      <i className="fas fa-hospital-alt me-2" />
                      Nearby Centres & Guide
                    </button>

                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => setSection('eligibility')}
                    >
                      <i className="fas fa-check-circle me-2" />
                      Check Eligibility
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}


        {/* =================================================
            PROFILE
        ================================================= */}

        {section === 'profile' && (
          <>
            <h3 className="fw-bold mb-4">My Profile</h3>

            <div className="glass-card">
              <div className="row g-3">
                <ProfileItem label="Donor ID" value={donor.donorId || 'Not assigned'} />
                <ProfileItem label="Full Name" value={donor.fullName || 'N/A'} />
                <ProfileItem label="Father's Name" value={donor.fatherName || 'N/A'} />
                <ProfileItem label="Gender" value={donor.gender || 'N/A'} />
                <ProfileItem
                  label="Date of Birth"
                  value={donor.dob ? formatDate(donor.dob) : 'N/A'}
                />
                <ProfileItem
                  label="Age"
                  value={donor.age ? `${donor.age} years` : 'N/A'}
                />
                <ProfileItem
                  label="Blood Group"
                  value={donor.bloodGroup || 'N/A'}
                  highlight
                />
                <ProfileItem
                  label="Weight"
                  value={donor.weight ? `${donor.weight} kg` : 'N/A'}
                />
                <ProfileItem label="Mobile" value={donor.mobile || 'N/A'} />
                <ProfileItem label="Email" value={donor.email || 'N/A'} />
                <ProfileItem label="City" value={donor.city || 'N/A'} />
                <ProfileItem label="State" value={donor.state || 'N/A'} />

                <div className="col-12">
                  <strong>Address:</strong> {donor.address || 'N/A'}
                  {donor.city && `, ${donor.city}`}
                  {donor.state && `, ${donor.state}`}
                  {donor.pincode && ` - ${donor.pincode}`}
                </div>

                <div className="col-12">
                  <strong>Status:</strong>{' '}
                  <span
                    className={`status-badge status-${(
                      donor.status || 'Verified'
                    ).toLowerCase()}`}
                  >
                    {donor.status || 'Verified'}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}


        {/* =================================================
            DONATE BLOOD (CENTER VISIT OR HOME COLLECTION)
        ================================================= */}

        {section === 'donate' && (
          <>
            <h3 className="fw-bold mb-4">Donate Blood</h3>

            {!eligibility.eligible && (
              <div className="alert alert-danger">
                <i className="fas fa-exclamation-circle me-2" />
                <strong>You cannot donate right now.</strong>
                <br />
                {eligibility.reason}
              </div>
            )}

            <div className="glass-card">
              <div className="mb-4">
                <label className="form-label-lifeflow d-block mb-2">
                  Donation Mode *
                </label>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={`btn ${
                      collectionType === 'Center Visit'
                        ? 'btn-lifeflow'
                        : 'btn-outline-secondary'
                    }`}
                    onClick={() => setCollectionType('Center Visit')}
                  >
                    <i className="fas fa-hospital me-2" />
                    Visit Blood Bank / Center
                  </button>
                  <button
                    type="button"
                    className={`btn ${
                      collectionType === 'Home Collection'
                        ? 'btn-lifeflow'
                        : 'btn-outline-secondary'
                    }`}
                    onClick={() => setCollectionType('Home Collection')}
                  >
                    <i className="fas fa-home me-2" />
                    Home Blood Collection
                  </button>
                </div>
                {collectionType === 'Home Collection' && (
                  <small className="text-success d-block mt-2">
                    <i className="fas fa-info-circle me-1" />
                    Our certified phlebotomy team will visit your address in the selected time slot.
                  </small>
                )}
              </div>

              <form onSubmit={submitDonation}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Donor Name</label>
                    <input
                      type="text"
                      readOnly
                      value={donor.fullName || ''}
                      className="form-control form-control-lifeflow"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Blood Group</label>
                    <input
                      type="text"
                      readOnly
                      value={donor.bloodGroup || 'N/A'}
                      className="form-control form-control-lifeflow"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Weight (kg) *</label>
                    <input
                      name="weight"
                      type="number"
                      step="0.1"
                      defaultValue={donor.weight || ''}
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Hemoglobin *</label>
                    <input
                      name="hemoglobin"
                      type="number"
                      step="0.1"
                      placeholder="e.g. 13.5"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Blood Pressure *</label>
                    <input
                      name="blood_pressure"
                      type="text"
                      placeholder="e.g. 120/80"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  {collectionType === 'Center Visit' ? (
                    <div className="col-md-6">
                      <label className="form-label-lifeflow">
                        Collection Center / Partner Hospital *
                      </label>
                      <input
                        name="collection_center"
                        type="text"
                        list="verifiedCentresList"
                        value={selectedCenterName}
                        onChange={(e) => setSelectedCenterName(e.target.value)}
                        placeholder="Select or type collection center"
                        className="form-control form-control-lifeflow"
                        required
                      />
                      <datalist id="verifiedCentresList">
                        <option value="LifeFlow Central Blood Bank" />
                        {centres.map((c) => (
                          <option
                            key={c._id}
                            value={`${c.hospitalName || c.name}${c.city ? ` (${c.city})` : ''}`}
                          />
                        ))}
                      </datalist>
                    </div>
                  ) : (
                    <>
                      <div className="col-md-6">
                        <label className="form-label-lifeflow">
                          Preferred Pickup Time Slot *
                        </label>
                        <select
                          name="preferred_slot"
                          className="form-control form-control-lifeflow"
                          required
                        >
                          <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                          <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                          <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
                          <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</option>
                        </select>
                      </div>

                      <div className="col-12">
                        <label className="form-label-lifeflow">
                          Complete Home Address for Pickup *
                        </label>
                        <input
                          name="home_address"
                          type="text"
                          defaultValue={[
                            donor.address,
                            donor.city,
                            donor.state,
                            donor.pincode
                          ]
                            .filter(Boolean)
                            .join(', ')}
                          placeholder="Enter house no., street, landmark, city, pincode"
                          className="form-control form-control-lifeflow"
                          required
                        />
                      </div>
                    </>
                  )}

                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Donation Date *</label>
                    <input
                      name="donation_date"
                      type="date"
                      value={selectedDonationDate}
                      min={todayDate}
                      max={maxDonationDate}
                      onChange={(e) => setSelectedDonationDate(e.target.value)}
                      className="form-control form-control-lifeflow"
                      required
                    />
                    <small className="text-muted d-block mt-2">
                      <i className="fas fa-calendar-alt me-1" />
                      You can register a donation from today up to the next{' '}
                      {ADVANCE_DONATION_DAYS} days.
                    </small>
                  </div>

                  <div className="col-12">
                    <label className="form-label-lifeflow">Remarks</label>
                    <textarea
                      name="remarks"
                      rows="2"
                      placeholder="Any additional remarks or landmark..."
                      className="form-control form-control-lifeflow"
                    />
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-lifeflow"
                      disabled={!eligibility.eligible || donationLoading}
                    >
                      {donationLoading ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"
                            role="status"
                          />
                          Saving Request...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-tint me-2" />
                          {collectionType === 'Home Collection'
                            ? 'Schedule Home Collection'
                            : 'Register Donation'}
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
            EMERGENCY BLOOD REQUEST (WITH PICKUP / DISPATCH)
        ================================================= */}

        {section === 'emergency' && (
          <>
            <h3 className="fw-bold mb-2">Emergency Blood Request</h3>
            <p className="text-muted mb-3">
              Submit an urgent blood request. Once approved by Blood Bank Staff/Admin, a collection slip or hospital cold-chain dispatch pass will be generated below.
            </p>

            {/* 4-STEP WORKFLOW INFO BANNER */}
            <div className="alert alert-light border mb-4 small">
              <strong>How Emergency Request Works:</strong>{' '}
1. Submit Request (Pending) → 2. Staff/Admin verifies stock & allots Pickup Counter / Hospital Dispatch Pass (Approved) → 3. Attendant collects blood bag with Slip or Van delivers to Hospital → 4. Stock deducted & marked Completed.
            </div>

            <div className="glass-card mb-4">
              <form onSubmit={submitEmergencyRequest}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label-lifeflow">Patient Name *</label>
                    <input
                      name="patient_name"
                      type="text"
                      placeholder="Enter patient full name"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-3">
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

                  <div className="col-md-3">
                    <label className="form-label-lifeflow">Blood Group *</label>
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
                      defaultValue="1"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Fulfillment Mode *</label>
                    <select
                      name="fulfillment_mode"
                      className="form-control form-control-lifeflow"
                      required
                    >
                      <option value="Self Pickup">
                        Self / Attendant Pickup from Blood Bank
                      </option>
                      <option value="Hospital Dispatch">
                        Cold-Chain Dispatch to Admitted Hospital
                      </option>
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Required Date *</label>
                    <input
                      name="request_date"
                      type="date"
                      defaultValue={todayDate}
                      min={todayDate}
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Urgency Level *</label>
                    <select
                      name="emergency_level"
                      defaultValue="Critical"
                      className="form-control form-control-lifeflow"
                      required
                    >
                      <option value="Critical">Critical (Immediate)</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">
                      Admitted Hospital Name *
                    </label>
                    <input
                      name="hospital_location"
                      type="text"
                      placeholder="e.g., Paras HMRI / PMCH Patna"
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label-lifeflow">Contact Mobile *</label>
                    <input
                      name="mobile"
                      type="tel"
                      pattern="[0-9]{10}"
                      defaultValue={donor.mobile || ''}
                      className="form-control form-control-lifeflow"
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label-lifeflow">
                      Hospital Address / Ward / Doctor Requisition Note
                    </label>
                    <textarea
                      name="address"
                      rows="2"
                      placeholder="Enter hospital ward/bed info, doctor name, or emergency note..."
                      className="form-control form-control-lifeflow"
                    />
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-lifeflow"
                      disabled={emergencyLoading}
                    >
                      <i className="fas fa-ambulance me-2" />
                      {emergencyLoading
                        ? 'Submitting Request...'
                        : 'Submit Emergency Blood Request'}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* DIGITAL COLLECTION / DISPATCH PASSES FOR APPROVED REQUESTS */}
            {activeApprovedPasses.length > 0 && (
              <div className="mb-4">
                <h5 className="fw-bold mb-3">
                  <i className="fas fa-ticket-alt text-success me-2" />
                  Approved Digital Collection / Dispatch Passes
                </h5>
                <div className="row g-3">
                  {activeApprovedPasses.map((passReq) => (
                    <div className="col-md-6" key={passReq._id}>
                      <div
                        className="p-4 rounded-4 h-100"
                        style={{
                          background: 'linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%)',
                          border: '2px dashed #10B981'
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <span className="badge bg-success">READY FOR COLLECTION</span>
                          <span className="fw-bold text-danger fs-5">
                            {passReq.bloodGroup} ({passReq.unitsRequired}u)
                          </span>
                        </div>
                        <div className="fw-bold mb-1">
                          Patient: {passReq.patientName} • {passReq.requestId}
                        </div>
                        <p className="small text-success fw-semibold mb-3">
                          {passReq.allotmentDetails}
                        </p>
                        <button
                          type="button"
                          className="btn btn-sm btn-success w-100 rounded-3"
                          onClick={() => copyPassText(passReq.allotmentDetails)}
                        >
                          <i className="fas fa-copy me-1" /> Copy Pass Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MY EMERGENCY REQUESTS LIST */}
            <div className="dashboard-card p-3">
              <h5 className="fw-bold mb-3">My Emergency Requests & Allotment Status</h5>
              {emergencyRequests.length === 0 ? (
                <p className="text-muted text-center py-3 mb-0">
                  You have not raised any emergency blood requests yet.
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>Request ID</th>
                        <th>Patient</th>
                        <th>Blood</th>
                        <th>Mode</th>
                        <th>Date</th>
                        <th>Status & Allotment Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emergencyRequests.map((req) => (
                        <tr key={req._id}>
                          <td>{req.requestId}</td>
                          <td>
                            {req.patientName} ({req.unitsRequired}u)
                          </td>
                          <td>
                            <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                              {req.bloodGroup}
                            </span>
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border">
                              {req.fulfillmentMode || 'Self Pickup'}
                            </span>
                          </td>
                          <td>{formatDate(req.requestDate)}</td>
                          <td>
                            <span
                              className={`status-badge status-${(
                                req.status || 'Pending'
                              ).toLowerCase()}`}
                            >
                              {req.status}
                            </span>

                            {req.status === 'Approved' && req.allotmentDetails && (
                              <div
                                className="small text-success mt-1 fw-semibold"
                                style={{ maxWidth: '300px' }}
                              >
                                <i className="fas fa-ticket-alt me-1" />
                                {req.allotmentDetails}
                              </div>
                            )}

                            {req.status === 'Completed' && (
                              <div
                                className="small text-primary mt-1"
                                style={{ maxWidth: '300px' }}
                              >
                                <i className="fas fa-check-double me-1" />
                                Blood units handed over / dispatched.
                              </div>
                            )}

                            {req.status === 'Rejected' && req.remarks && (
                              <div
                                className="small text-danger mt-1"
                                style={{ maxWidth: '300px' }}
                              >
                                <strong>Reason:</strong> {req.remarks}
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
            DONATION HISTORY
        ================================================= */}

        {section === 'history' && (
          <>
            <h3 className="fw-bold mb-4">Donation History</h3>

            <div className="dashboard-card p-3">
              {donations.length === 0 ? (
                <div className="text-center py-5">
                  <i
                    className="fas fa-history text-muted mb-3"
                    style={{ fontSize: '2.5rem' }}
                  />
                  <p className="text-muted mb-0">
                    No donation history available.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table-lifeflow">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Date</th>
                        <th>Blood Group</th>
                        <th>Mode & Center</th>
                        <th>Quantity</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...donations].reverse().map((d) => (
                        <tr key={d._id || d.donationId}>
                          <td>{d.donationId}</td>
                          <td>{formatDate(d.donationDate)}</td>
                          <td>
                            <span className="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
                              {d.bloodGroup || donor.bloodGroup || 'N/A'}
                            </span>
                          </td>
                          <td>
                            {d.collectionType === 'Home Collection' && (
                              <span className="badge bg-info text-dark me-1">
                                Home Pickup
                              </span>
                            )}
                            {d.collectionCenter || 'N/A'}
                          </td>
                          <td>{d.quantity || 1} unit</td>
                          <td>
                            <span
                              className={`status-badge status-${(
                                d.status || 'Pending'
                              ).toLowerCase()}`}
                            >
                              {d.status || 'Pending'}
                            </span>

                            {d.status === 'Rejected' && d.remarks && (
                              <div
                                className="small text-danger mt-1"
                                style={{ maxWidth: '260px' }}
                              >
                                <strong>Reason:</strong> {d.remarks}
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
            BLOOD CAMPS
        ================================================= */}

        {section === 'camps' && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="fw-bold mb-0">Blood Donation Camps</h3>

              <button
                className="btn btn-outline-danger btn-sm"
                onClick={fetchCamps}
                disabled={campsLoading}
              >
                <i className="fas fa-sync-alt me-1" />
                Refresh
              </button>
            </div>

            {campsLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-danger" role="status" />
              </div>
            ) : camps.length === 0 ? (
              <div className="dashboard-card p-5 text-center">
                <i
                  className="fas fa-campground text-muted mb-3"
                  style={{ fontSize: '2.5rem' }}
                />
                <h5 className="fw-bold">No Blood Camps Scheduled</h5>
                <p className="text-muted mb-0">
                  Upcoming blood donation camps will appear here.
                </p>
              </div>
            ) : (
              <div className="row g-4">
                {camps.map((camp) => {
                  const campId = camp._id || camp.id;
                  const myRegistration = Array.isArray(camp.registrations)
                    ? camp.registrations.find(
                        (reg) =>
                          String(reg.donor) ===
                            String(
                              donor._id || donor.id || user?._id || user?.id
                            ) ||
                          (donor.donorId && reg.donorId === donor.donorId)
                      )
                    : null;

                  const isUpcoming = camp.status === 'Upcoming';
                  const availableSlots = Number(camp.availableSlots ?? 50);
                  const maxCapacity = Number(camp.maxCapacity ?? 50);
                  const bookedCount = Math.max(0, maxCapacity - availableSlots);
                  const bookedPct = Math.min(100, Math.round((bookedCount / maxCapacity) * 100));

                  const slotOptions =
                    Array.isArray(camp.slots) && camp.slots.length > 0
                      ? camp.slots
                      : [
                          '09:00 AM - 11:00 AM',
                          '11:00 AM - 01:00 PM',
                          '02:00 PM - 04:00 PM'
                        ];

                  return (
                    <div className="col-lg-4 col-md-6" key={campId}>
                      <div className="camp-card h-100">
                        <div className="camp-card-header d-flex justify-content-between align-items-center">
                          <h5 className="mb-0">{camp.name}</h5>
                          <span
                            className={`badge ${
                              isUpcoming ? 'bg-light text-dark' : 'bg-success'
                            }`}
                          >
                            {camp.status}
                          </span>
                        </div>

                        <div className="camp-card-body">
                          <div className="mb-2">
                            <i className="fas fa-map-marker-alt text-danger me-2" />
                            {camp.location}
                          </div>
                          <div className="mb-2">
                            <i className="fas fa-calendar text-danger me-2" />
                            {formatDate(camp.date)}
                          </div>
                          <div className="mb-2">
                            <i className="fas fa-clock text-danger me-2" />
                            {camp.time}
                          </div>
                          <div className="mb-2">
                            <i className="fas fa-user text-danger me-2" />
                            {camp.organizer}
                          </div>
                          <div className="mb-2">
                            <i className="fas fa-phone text-danger me-2" />
                            {camp.contact}
                          </div>

                          <div className="mb-3">
                            <div className="d-flex justify-content-between small mb-1">
                              <span>
                                <i className="fas fa-users text-danger me-1" />
                                Available Seats
                              </span>
                              <span
                                className={
                                  availableSlots > 0
                                    ? 'text-success fw-bold'
                                    : 'text-danger fw-bold'
                                }
                              >
                                {availableSlots} / {maxCapacity}
                              </span>
                            </div>
                            <div className="lifeflow-progress">
                              <div
                                className="lifeflow-progress-bar"
                                style={{
                                  width: `${bookedPct}%`,
                                  background: availableSlots > 5 ? '#059669' : '#DC2626'
                                }}
                              />
                            </div>
                          </div>

                          {camp.description && (
                            <p className="small text-muted mb-3">
                              {camp.description}
                            </p>
                          )}

                          {myRegistration ? (
                            <div>
                              <div className="alert alert-light border py-2 px-3 mb-2 small">
                                <strong>Booked Slot:</strong>{' '}
                                {myRegistration.timeSlot || 'Morning Slot'}
                              </div>
                              {myRegistration.status === 'Attended' ? (
                                <button className="btn btn-primary w-100" disabled>
                                  <i className="fas fa-award me-1" />
                                  Attended / Participated
                                </button>
                              ) : myRegistration.status === 'Not Attended' ? (
                                <button className="btn btn-danger w-100" disabled>
                                  <i className="fas fa-times-circle me-1" />
                                  Not Attended / Missed
                                </button>
                              ) : (
                                <button className="btn btn-success w-100" disabled>
                                  <i className="fas fa-check-circle me-1" />
                                  Registered
                                </button>
                              )}
                            </div>
                          ) : isUpcoming ? (
                            <>
                              <div className="mb-3">
                                <label className="form-label small fw-semibold mb-1">
                                  Select Preferred Time Slot
                                </label>
                                <select
                                  className="form-select form-select-sm"
                                  value={selectedSlots[campId] || slotOptions[0]}
                                  onChange={(e) =>
                                    setSelectedSlots({
                                      ...selectedSlots,
                                      [campId]: e.target.value
                                    })
                                  }
                                  disabled={availableSlots <= 0}
                                >
                                  {slotOptions.map((slot, i) => (
                                    <option key={i} value={slot}>
                                      {slot}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <button
                                className="btn btn-lifeflow w-100"
                                disabled={
                                  registeringCampId === campId ||
                                  availableSlots <= 0
                                }
                                onClick={() => registerForCamp(camp)}
                              >
                                <i className="fas fa-user-plus me-1" />
                                {availableSlots <= 0
                                  ? 'Slots Full'
                                  : registeringCampId === campId
                                    ? 'Registering...'
                                    : 'Register for Camp'}
                              </button>
                            </>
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
          </>
        )}


        {/* =================================================
            NEARBY CENTRES & DONATION GUIDANCE
        ================================================= */}

        {section === 'centres' && (
          <>
            <h3 className="fw-bold mb-4">
              Nearby Hospitals, Blood Centres & Donation Guide
            </h3>

            {/* DONATION GUIDANCE CARDS */}
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="glass-card h-100">
                  <h6 className="fw-bold text-danger">
                    <i className="fas fa-utensils me-2" />
                    Before Donation
                  </h6>
                  <ul className="small text-muted mb-0 ps-3">
                    <li>Eat a healthy, iron-rich meal 2–3 hours prior.</li>
                    <li>Drink at least 2–3 glasses of water before visiting.</li>
                    <li>Get at least 7 hours of proper sleep the night before.</li>
                    <li>Carry a valid government photo ID.</li>
                  </ul>
                </div>
              </div>

              <div className="col-md-4">
                <div className="glass-card h-100">
                  <h6 className="fw-bold text-primary">
                    <i className="fas fa-notes-medical me-2" />
                    During Donation
                  </h6>
                  <ul className="small text-muted mb-0 ps-3">
                    <li>Basic vitals (weight, BP, hemoglobin ≥ 12.5 g/dL) are checked.</li>
                    <li>Sterile, single-use needle kit is opened in front of you.</li>
                    <li>Actual blood collection takes only 8–10 minutes.</li>
                  </ul>
                </div>
              </div>

              <div className="col-md-4">
                <div className="glass-card h-100">
                  <h6 className="fw-bold text-success">
                    <i className="fas fa-heartbeat me-2" />
                    After Donation
                  </h6>
                  <ul className="small text-muted mb-0 ps-3">
                    <li>Rest for 10–15 minutes and have juice/light snacks.</li>
                    <li>Avoid heavy lifting or intense exercise for 24 hours.</li>
                    <li>Keep bandage on for 4–5 hours and stay hydrated.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* SEARCHABLE VERIFIED HOSPITALS & CENTRES */}
            <div className="dashboard-card p-3 mb-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h5 className="fw-bold mb-0">Verified Partner Hospitals & Blood Centres</h5>
                  <small className="text-muted">
                    Auto-synced from hospitals registered & verified on LifeFlow
                  </small>
                </div>
                <input
                  type="text"
                  value={centreSearch}
                  onChange={(e) => setCentreSearch(e.target.value)}
                  className="form-control form-control-lifeflow"
                  style={{ maxWidth: '300px' }}
                  placeholder="Search by city or hospital name..."
                />
              </div>

              {centresLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-danger" role="status" />
                </div>
              ) : filteredCentres.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">
                  No verified hospitals/centres found matching your search.
                </p>
              ) : (
                <div className="row g-3">
                  {filteredCentres.map((c) => {
                    const displayName = c.hospitalName || c.name;
                    const fullAddr = [c.address, c.city, c.state, c.pincode]
                      .filter(Boolean)
                      .join(', ');
                    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${displayName} ${fullAddr}`
                    )}`;

                    return (
                      <div className="col-md-6" key={c._id}>
                        <div className="border rounded-4 p-3 h-100 bg-light d-flex flex-column justify-content-between">
                          <div>
                            <div className="d-flex justify-content-between align-items-start mb-1">
                              <h6 className="fw-bold mb-0 text-dark">
                                <i className="fas fa-hospital text-danger me-2" />
                                {displayName}
                              </h6>
                              <span className="badge bg-success">Verified</span>
                            </div>
                            <div className="small text-muted mb-1">
                              <i className="fas fa-map-marker-alt me-1 text-danger" />
                              {fullAddr || 'Address not specified'}
                            </div>
                            <div className="small text-muted mb-3">
                              <i className="fas fa-phone me-1 text-danger" />
                              {c.mobile || 'N/A'} |{' '}
                              <i className="fas fa-envelope me-1 text-danger" />
                              {c.email || 'N/A'}
                            </div>
                          </div>

                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-lifeflow btn-sm"
                              onClick={() => {
                                setCollectionType('Center Visit');
                                setSelectedCenterName(
                                  `${displayName}${c.city ? ` (${c.city})` : ''}`
                                );
                                setSection('donate');
                              }}
                            >
                              <i className="fas fa-tint me-1" />
                              Donate Here
                            </button>

                            <a
                              href={mapUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-outline-secondary btn-sm"
                            >
                              <i className="fas fa-map-marked-alt me-1" />
                              View on Map
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ACTIVE UPCOMING BLOOD CAMPS (SCHEDULED BY ADMIN / STAFF) */}
            <div className="dashboard-card p-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="fw-bold mb-0">Upcoming Blood Donation Camps</h5>
                  <small className="text-muted">
                    Scheduled by Blood Bank Admin & Staff
                  </small>
                </div>
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => setSection('camps')}
                >
                  View All Camps
                </button>
              </div>

              {upcomingCamps.length === 0 ? (
                <p className="text-muted text-center py-3 mb-0">
                  No upcoming camps scheduled right now.
                </p>
              ) : (
                <div className="row g-3">
                  {upcomingCamps.map((camp) => (
                    <div className="col-md-6" key={camp._id || camp.id}>
                      <div className="border rounded-4 p-3 bg-light d-flex justify-content-between align-items-center">
                        <div>
                          <div className="fw-bold text-dark">{camp.name}</div>
                          <div className="small text-muted">
                            <i className="fas fa-map-marker-alt text-danger me-1" />
                            {camp.location} | {formatDate(camp.date)}
                          </div>
                        </div>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => setSection('camps')}
                        >
                          Join Camp
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}


        {/* =================================================
            NOTIFICATIONS
        ================================================= */}

        {section === 'notifications' && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="fw-bold mb-0">Notifications & Alerts</h3>

              <button
                className="btn btn-outline-danger btn-sm"
                onClick={fetchNotifications}
                disabled={notifLoading}
              >
                <i className="fas fa-sync-alt me-1" />
                Refresh
              </button>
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
                    <div key={n._id} className="list-group-item py-3">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <strong className="text-dark">
                          <i className="fas fa-bell text-danger me-2" />
                          {n.title}
                        </strong>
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


        {/* =================================================
            ELIGIBILITY
        ================================================= */}

        {section === 'eligibility' && (
          <>
            <h3 className="fw-bold mb-4">Eligibility Check</h3>

            <div className="glass-card">
              <div className="text-center mb-4">
                <div
                  className={`eligibility-indicator ${
                    eligibility.eligible
                      ? 'eligibility-yes'
                      : 'eligibility-no'
                  }`}
                  style={{
                    justifyContent: 'center',
                    fontSize: '1.15rem'
                  }}
                >
                  <i
                    className={`fas fa-${
                      eligibility.eligible ? 'check-circle' : 'times-circle'
                    } me-2`}
                  />
                  {eligibility.eligible
                    ? 'You are eligible to donate blood!'
                    : `Not Eligible: ${eligibility.reason}`}
                </div>
              </div>

              <div className="mb-4 p-3 bg-light rounded-4 border">
                <div className="d-flex justify-content-between small fw-bold mb-2">
                  <span>90-Day Recovery Progress</span>
                  <span>{recovery.percent}% Complete</span>
                </div>
                <div className="lifeflow-progress">
                  <div
                    className="lifeflow-progress-bar"
                    style={{
                      width: `${recovery.percent}%`,
                      background: recovery.remaining === 0 ? '#059669' : '#DC2626'
                    }}
                  />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-4">
                  <div className="stat-card text-center">
                    <div
                      className="stat-number"
                      style={{ fontSize: '1.5rem' }}
                    >
                      {donor.age || 'N/A'}
                    </div>
                    <div className="stat-label">Age (18-65 required)</div>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="stat-card text-center">
                    <div
                      className="stat-number"
                      style={{ fontSize: '1.5rem' }}
                    >
                      {donor.weight ? `${donor.weight} kg` : 'N/A'}
                    </div>
                    <div className="stat-label">Weight (50kg+ required)</div>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="stat-card text-center">
                    <div
                      className="stat-number"
                      style={{ fontSize: '1.2rem' }}
                    >
                      {donor.lastDonation
                        ? formatDate(donor.lastDonation)
                        : 'Never'}
                    </div>
                    <div className="stat-label">
                      Last Donation (90 days gap)
                    </div>
                  </div>
                </div>
              </div>

              <hr className="my-4" />

              <div className="row g-3">
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded-4">
                    <i className="fas fa-user-clock text-danger me-2" />
                    <strong>Age</strong>
                    <p className="mb-0 text-muted small">
                      Donor must be between 18 and 65 years.
                    </p>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="p-3 bg-light rounded-4">
                    <i className="fas fa-weight text-danger me-2" />
                    <strong>Weight</strong>
                    <p className="mb-0 text-muted small">
                      Minimum required weight is 50 kg.
                    </p>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="p-3 bg-light rounded-4">
                    <i className="fas fa-calendar-check text-danger me-2" />
                    <strong>Donation Gap</strong>
                    <p className="mb-0 text-muted small">
                      Minimum 90 days between donations.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

      </DashboardShell>
    </>
  );
}


// =====================================================
// STAT CARD & PROFILE ITEM
// =====================================================

function StatCard({ icon, bg, color, value, label, small, valueColor }) {
  return (
    <div className="col-lg-3 col-md-6">
      <div className="stat-card text-center">
        <div
          className="stat-icon mx-auto"
          style={{ background: bg, color }}
        >
          <i className={`fas fa-${icon}`} />
        </div>

        <div
          className="stat-number"
          style={{
            fontSize: small ? '1.2rem' : undefined,
            color: valueColor || color
          }}
        >
          {value}
        </div>

        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function ProfileItem({ label, value, highlight }) {
  return (
    <div className="col-md-6">
      <strong>{label}:</strong>{' '}
      <span className={highlight ? 'fw-bold text-danger' : ''}>
        {value || 'N/A'}
      </span>
    </div>
  );
}