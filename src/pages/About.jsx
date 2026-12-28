export default function About() {
  return (
    <section className="py-5 page-transition">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <img
              src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=600&q=80"
              className="img-fluid rounded-4 shadow"
              alt="Blood Donation"
            />
          </div>
          <div className="col-lg-6">
            <h2 className="section-title text-start">About LifeFlow</h2>
            <div className="section-divider" style={{ marginLeft: 0 }}></div>
            <p className="text-muted">
              LifeFlow is a comprehensive Smart Blood Bank Management System designed to bridge the
              gap between blood donors and those in need. Our platform connects donors, hospitals,
              and blood banks in a seamless digital ecosystem.
            </p>
            <p className="text-muted">
              Founded with the mission to ensure no life is lost due to blood shortage, LifeFlow
              leverages technology to make blood donation and request processes efficient,
              transparent, and accessible to everyone.
            </p>
            <div className="row g-3 mt-3">
              <div className="col-6">
                <div className="stat-card text-center">
                  <div className="stat-number" style={{ fontSize: '1.5rem', color: 'var(--primary-red)' }}>24/7</div>
                  <div className="stat-label">Service Available</div>
                </div>
              </div>
              <div className="col-6">
                <div className="stat-card text-center">
                  <div className="stat-number" style={{ fontSize: '1.5rem', color: 'var(--primary-red)' }}>100%</div>
                  <div className="stat-label">Secure & Safe</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-5">
          <h2 className="section-title">Our Mission & Vision</h2>
          <div className="section-divider"></div>
        </div>
        <div className="row g-4 mt-3">
          {[
            { icon: 'bullseye', title: 'Our Mission', text: 'To ensure adequate and safe blood supply for everyone by building a connected network of donors and healthcare facilities.' },
            { icon: 'eye', title: 'Our Vision', text: 'A world where no life is lost due to unavailability of safe blood. We envision a connected community of voluntary donors.' },
            { icon: 'hand-holding-heart', title: 'Our Values', text: 'Compassion, transparency, accessibility, and innovation drive everything we do at LifeFlow.' }
          ].map((c) => (
            <div className="col-lg-4" key={c.title}>
              <div className="glass-card h-100 text-center">
                <i className={`fas fa-${c.icon} fa-3x mb-3`} style={{ color: 'var(--primary-red)' }}></i>
                <h5>{c.title}</h5>
                <p className="text-muted">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
