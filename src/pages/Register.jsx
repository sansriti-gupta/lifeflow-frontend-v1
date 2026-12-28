import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { calculateAge } from '../utils/storage.js';
import Alert from '../components/Alert.jsx';
import useAlert from '../components/useAlert.js';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const API_BASE_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')}/api`;

function DonorForm({ show, navigate }) {
  const [form, setForm] = useState({
    full_name: '',
    father_name: '',
    gender: '',
    dob: '',
    blood_group: '',
    weight: '',
    last_donation_date: '',
    never_donated: true,
    mobile: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    password: '',
    confirm_password: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const age = form.dob ? calculateAge(form.dob) : '';

  const ageHint =
    age === ''
      ? null
      : age < 18
        ? { color: 'text-danger', msg: 'Must be 18+ to donate' }
        : age > 65
          ? { color: 'text-danger', msg: 'Must be under 65 to donate' }
          : { color: 'text-success', msg: 'Eligible age' };

  const submit = async (e) => {
    e.preventDefault();

    if (!age || age < 18) {
      show('Age must be 18 or above', 'danger');
      return;
    }
    if (age > 65) {
      show('Age must be under 65 to donate', 'danger');
      return;
    }
    if (!form.weight || parseFloat(form.weight) < 50) {
      show('Weight must be 50kg or above', 'danger');
      return;
    }
    if (form.password !== form.confirm_password) {
      show('Passwords do not match', 'danger');
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.full_name,
          email: form.email,
          password: form.password,
          role: 'donor',
          fatherName: form.father_name,
          gender: form.gender,
          dob: form.dob,
          age: Number(age),
          bloodGroup: form.blood_group,
          weight: Number(form.weight),
          lastDonation: form.last_donation_date || null,
          mobile: form.mobile,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode
        })
      });

      const data = await response.json();
      setSubmitting(false);

      if (!response.ok || !data.success) {
        show(data.message || 'Registration failed', 'danger');
        return;
      }

      show('Registration successful! Redirecting to login...', 'success');
      setTimeout(() => navigate('/login'), 1500);
    } catch (error) {
      setSubmitting(false);
      console.error('Donor Registration Error:', error);
      show('Cannot connect to LifeFlow backend. Please make sure server is running.', 'danger');
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="p-3 rounded-4 mb-4" style={{ background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
        <h6 className="fw-bold mb-3 text-danger">
          <i className="fas fa-user me-2"></i>
          1. Personal & Health Details
        </h6>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label-lifeflow">Full Name *</label>
            <input
              name="full_name"
              type="text"
              value={form.full_name}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              placeholder="e.g. Aman Gupta"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label-lifeflow">Father's Name *</label>
            <input
              name="father_name"
              type="text"
              value={form.father_name}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">Gender *</label>
            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">Date of Birth *</label>
            <input
              name="dob"
              type="date"
              value={form.dob}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">Age *</label>
            <input
              type="number"
              value={age}
              readOnly
              placeholder="Auto"
              className="form-control form-control-lifeflow bg-light"
            />
            {ageHint && (
              <small className={`${ageHint.color} fw-semibold d-block mt-1`}>
                {ageHint.msg}
              </small>
            )}
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">Blood Group *</label>
            <select
              name="blood_group"
              value={form.blood_group}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            >
              <option value="">Select Group</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">Weight (kg) *</label>
            <input
              name="weight"
              type="number"
              step="0.1"
              value={form.weight}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              placeholder="Min 50 kg"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">Last Donation Date</label>
            <input
              name="last_donation_date"
              type="date"
              value={form.last_donation_date}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              disabled={form.never_donated}
            />
            <div className="form-check mt-2">
              <input
                id="never_donated"
                name="never_donated"
                type="checkbox"
                className="form-check-input"
                checked={form.never_donated}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setForm((prev) => ({
                    ...prev,
                    never_donated: checked,
                    last_donation_date: checked ? '' : prev.last_donation_date
                  }));
                }}
              />
              <label htmlFor="never_donated" className="form-check-label small text-muted">
                First-time donor
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="p-3 rounded-4 mb-4" style={{ background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
        <h6 className="fw-bold mb-3 text-danger">
          <i className="fas fa-address-book me-2"></i>
          2. Contact & Location
        </h6>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label-lifeflow">Mobile Number *</label>
            <input
              name="mobile"
              type="tel"
              value={form.mobile}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              pattern="[0-9]{10}"
              placeholder="10-digit mobile"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label-lifeflow">Email Address *</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              placeholder="donor@example.com"
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label-lifeflow">Full Address *</label>
            <textarea
              name="address"
              rows="2"
              value={form.address}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              placeholder="House no., street, landmark"
              required
            ></textarea>
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">City *</label>
            <input
              name="city"
              type="text"
              value={form.city}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">State *</label>
            <input
              name="state"
              type="text"
              value={form.state}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">Pincode *</label>
            <input
              name="pincode"
              type="text"
              value={form.pincode}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              pattern="[0-9]{6}"
              placeholder="6-digit"
              required
            />
          </div>
        </div>
      </div>

      <div className="p-3 rounded-4 mb-4" style={{ background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
        <h6 className="fw-bold mb-3 text-danger">
          <i className="fas fa-lock me-2"></i>
          3. Account Password
        </h6>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label-lifeflow">Password *</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              minLength="6"
              placeholder="Min 6 characters"
              autoComplete="new-password"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label-lifeflow">Confirm Password *</label>
            <input
              name="confirm_password"
              type="password"
              value={form.confirm_password}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              minLength="6"
              placeholder="Re-enter password"
              autoComplete="new-password"
              required
            />
          </div>
        </div>
      </div>

      <button type="submit" disabled={submitting} className="btn btn-lifeflow w-100 py-3">
        <i className="fas fa-user-plus"></i>
        {submitting ? 'Creating Donor Account...' : 'Complete Donor Registration'}
      </button>
    </form>
  );
}

function HospitalForm({ show, navigate }) {
  const [form, setForm] = useState({
    hospital_name: '',
    registration_number: '',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    password: '',
    confirm_password: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirm_password) {
      show('Passwords do not match', 'danger');
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.hospital_name,
          email: form.email,
          password: form.password,
          role: 'hospital',
          hospitalName: form.hospital_name,
          registrationNumber: form.registration_number,
          contactPerson: form.contact_person,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode
        })
      });

      const data = await response.json();
      setSubmitting(false);

      if (!response.ok || !data.success) {
        show(data.message || 'Hospital registration failed', 'danger');
        return;
      }

      show('Hospital registered! Awaiting Admin/Staff verification.', 'success');
      setTimeout(() => navigate('/login'), 1500);
    } catch (error) {
      setSubmitting(false);
      console.error('Hospital Registration Error:', error);
      show('Cannot connect to LifeFlow backend. Please make sure server is running.', 'danger');
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="p-3 rounded-4 mb-4" style={{ background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
        <h6 className="fw-bold mb-3 text-danger">
          <i className="fas fa-hospital me-2"></i>
          1. Hospital & License Information
        </h6>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label-lifeflow">Hospital Name *</label>
            <input
              name="hospital_name"
              type="text"
              value={form.hospital_name}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label-lifeflow">Registration / License No. *</label>
            <input
              name="registration_number"
              type="text"
              value={form.registration_number}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label-lifeflow">Contact Person *</label>
            <input
              name="contact_person"
              type="text"
              value={form.contact_person}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label-lifeflow">Phone Number *</label>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              pattern="[0-9]{10}"
              placeholder="10-digit number"
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label-lifeflow">Official Email *</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label-lifeflow">Hospital Address *</label>
            <textarea
              name="address"
              rows="2"
              value={form.address}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            ></textarea>
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">City *</label>
            <input
              name="city"
              type="text"
              value={form.city}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">State *</label>
            <input
              name="state"
              type="text"
              value={form.state}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label-lifeflow">Pincode *</label>
            <input
              name="pincode"
              type="text"
              value={form.pincode}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              pattern="[0-9]{6}"
              required
            />
          </div>
        </div>
      </div>

      <div className="p-3 rounded-4 mb-4" style={{ background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
        <h6 className="fw-bold mb-3 text-danger">
          <i className="fas fa-lock me-2"></i>
          2. Portal Security
        </h6>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label-lifeflow">Password *</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              minLength="6"
              autoComplete="new-password"
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label-lifeflow">Confirm Password *</label>
            <input
              name="confirm_password"
              type="password"
              value={form.confirm_password}
              onChange={handleChange}
              className="form-control form-control-lifeflow"
              minLength="6"
              autoComplete="new-password"
              required
            />
          </div>
        </div>
      </div>

      <button type="submit" disabled={submitting} className="btn btn-lifeflow w-100 py-3">
        <i className="fas fa-hospital"></i>
        {submitting ? 'Registering Hospital...' : 'Complete Hospital Registration'}
      </button>
    </form>
  );
}

export default function Register() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get('role') === 'hospital' ? 'hospital' : 'donor');
  const { alert, show, clear } = useAlert();
  const navigate = useNavigate();

  useEffect(() => {
    if (params.get('role') === 'hospital') {
      setTab('hospital');
    }
  }, [params]);

  return (
    <div className="auth-page d-block py-4">
      <Alert message={alert?.message} type={alert?.type} onClose={clear} />

      <div className="container">
        {/* Top Bar */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <Link to="/" className="text-decoration-none d-flex align-items-center gap-2 text-white">
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #DC2626, #991B1B)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className="fas fa-tint text-white"></i>
            </div>
            <span className="fw-bold fs-4">LifeFlow</span>
          </Link>

          <Link to="/login" className="hero-btn hero-btn-secondary py-2 px-3 small">
            <i className="fas fa-sign-in-alt"></i> Already Registered? Login
          </Link>
        </div>

        <div className="row g-4 align-items-start page-transition">
          {/* Left Side Info Panel (Eliminates Empty Look!) */}
          <div className="col-lg-4 text-white">
            <div
              className="p-4 rounded-4 h-100"
              style={{
                background: 'rgba(255, 255, 255, 0.07)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.14)'
              }}
            >
              <span className="badge bg-danger px-3 py-2 rounded-pill mb-3">
                {tab === 'donor' ? 'DONOR ONBOARDING' : 'HOSPITAL PARTNER'}
              </span>

              <h3 className="fw-bold mb-3">
                {tab === 'donor'
                  ? 'Join Our Life-Saving Donor Network'
                  : 'Connect Your Hospital to Live Blood Stock'}
              </h3>

              <p style={{ color: 'rgba(255,255,255,0.78)', fontSize: '0.94rem' }}>
                {tab === 'donor'
                  ? 'Register once to book center visits, request doorstep home blood collection, and track your 90-day recovery eligibility.'
                  : 'Verified hospitals can raise critical or normal blood requests, track real-time status, and receive instant PASS-XXXXX collection slips.'}
              </p>

              <hr style={{ borderColor: 'rgba(255,255,255,0.15)' }} />

              <ul className="list-unstyled d-flex flex-column gap-3 mb-0 small">
                {tab === 'donor' ? (
                  <>
                    <li className="d-flex gap-2">
                      <i className="fas fa-check-circle text-danger mt-1"></i>
                      <span>Age 18–65 years & minimum 50 kg weight required</span>
                    </li>
                    <li className="d-flex gap-2">
                      <i className="fas fa-home text-danger mt-1"></i>
                      <span>Doorstep Home Blood Collection slot booking</span>
                    </li>
                    <li className="d-flex gap-2">
                      <i className="fas fa-calendar-alt text-danger mt-1"></i>
                      <span>Reserve seats in local Blood Donation Camps</span>
                    </li>
                    <li className="d-flex gap-2">
                      <i className="fas fa-ambulance text-danger mt-1"></i>
                      <span>Raise emergency blood requests for family & patients</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="d-flex gap-2">
                      <i className="fas fa-check-circle text-danger mt-1"></i>
                      <span>Instant digital Gate Pass (PASS-XXXXX) upon approval</span>
                    </li>
                    <li className="d-flex gap-2">
                      <i className="fas fa-bolt text-danger mt-1"></i>
                      <span>Priority handling for Critical Emergency blood requests</span>
                    </li>
                    <li className="d-flex gap-2">
                      <i className="fas fa-boxes text-danger mt-1"></i>
                      <span>Live visibility into verified blood bank availability</span>
                    </li>
                    <li className="d-flex gap-2">
                      <i className="fas fa-shield-alt text-danger mt-1"></i>
                      <span>35-day shelf-life verified & screened blood units</span>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* Right Side Form Card */}
          <div className="col-lg-8">
            <div className="bg-white rounded-4 p-4 p-md-5 shadow-lg">
              {/* Role Switcher Pills */}
              <div className="d-flex gap-2 p-1 rounded-3 mb-4" style={{ background: '#F3F4F6' }}>
                <button
                  type="button"
                  onClick={() => setTab('donor')}
                  className={`btn flex-fill fw-bold py-2 rounded-3 ${
                    tab === 'donor' ? 'btn-lifeflow' : 'btn-light text-muted border-0'
                  }`}
                >
                  <i className="fas fa-user me-2"></i>
                  Donor Registration
                </button>
                <button
                  type="button"
                  onClick={() => setTab('hospital')}
                  className={`btn flex-fill fw-bold py-2 rounded-3 ${
                    tab === 'hospital' ? 'btn-lifeflow' : 'btn-light text-muted border-0'
                  }`}
                >
                  <i className="fas fa-hospital me-2"></i>
                  Hospital Registration
                </button>
              </div>

              {tab === 'donor' ? (
                <DonorForm show={show} navigate={navigate} />
              ) : (
                <HospitalForm show={show} navigate={navigate} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}