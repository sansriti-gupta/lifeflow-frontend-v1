import { useState } from 'react';
import Alert from '../components/Alert.jsx';
import useAlert from '../components/useAlert.js';

export default function Contact() {
  const { alert, show, clear } = useAlert();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    show('Message sent successfully! We will get back to you soon.', 'success');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <>
      <Alert message={alert?.message} type={alert?.type} onClose={clear} />
      <section className="py-5 page-transition">
        <div className="container">
          <div className="text-center">
            <h2 className="section-title">Contact Us</h2>
            <div className="section-divider"></div>
            <p className="section-subtitle">Have questions? We'd love to hear from you.</p>
          </div>
          <div className="row g-5">
            <div className="col-lg-7">
              <div className="glass-card">
                <h4 className="fw-bold mb-4">Send us a Message</h4>
                <form onSubmit={submit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label-lifeflow">Full Name</label>
                      <input name="name" type="text" value={form.name} onChange={handleChange} className="form-control form-control-lifeflow" required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label-lifeflow">Email Address</label>
                      <input name="email" type="email" value={form.email} onChange={handleChange} className="form-control form-control-lifeflow" required />
                    </div>
                    <div className="col-12">
                      <label className="form-label-lifeflow">Subject</label>
                      <input name="subject" type="text" value={form.subject} onChange={handleChange} className="form-control form-control-lifeflow" required />
                    </div>
                    <div className="col-12">
                      <label className="form-label-lifeflow">Message</label>
                      <textarea name="message" rows="5" value={form.message} onChange={handleChange} className="form-control form-control-lifeflow" required></textarea>
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn btn-lifeflow">
                        <i className="fas fa-paper-plane"></i> Send Message
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="glass-card h-100">
                <h4 className="fw-bold mb-4">Get in Touch</h4>
                {[
                  { icon: 'map-marker-alt', title: 'Address', lines: ['123 Health Street, Medical City, India - 110001'] },
                  { icon: 'phone', title: 'Phone', lines: ['+91 98765 43210', '+91 11 2345 6789'] },
                  { icon: 'envelope', title: 'Email', lines: ['info@lifeflow.com', 'support@lifeflow.com'] },
                  { icon: 'clock', title: 'Working Hours', lines: ['Emergency: 24/7', 'Office: Mon-Sat, 9AM - 6PM'] }
                ].map((c) => (
                  <div className="d-flex align-items-start gap-3 mb-4" key={c.title}>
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
                        flexShrink: 0
                      }}
                    >
                      <i className={`fas fa-${c.icon}`}></i>
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">{c.title}</h6>
                      {c.lines.map((l, i) => (
                        <p className="text-muted mb-0" key={i}>{l}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
