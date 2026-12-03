
import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileText,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  BriefcaseBusiness,
} from "lucide-react";

import "./Services.css";

const Services = () => {
  return (
    <div className="services-page">

      {/* Hero Section */}
      <section className="services-hero">
        <div className="container">
          <div className="services-hero-content">
            <span className="services-eyebrow">
              HOME DREAMS PAY SERVICES
            </span>

            <h1>
              Government Services,
              <span> Made Simpler.</span>
            </h1>

            <p>
              Access government services through a secure and convenient
              digital platform. Apply, manage your applications, and
              track your progress from one place.
            </p>

            <Link
              to="/services/passport"
              className="services-hero-btn"
            >
              Explore Services
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-intro-section">
        <div className="container">

          <div className="services-section-heading">
            <span className="section-label">
              OUR SERVICES
            </span>

            <h2>Explore Our Services</h2>

            <p>
              Choose a service and begin your application through
              our simple and secure digital platform.
            </p>
          </div>

          <div className="row g-4">

            {/* Passport Service */}
            <div className="col-lg-6">
              <div className="service-card">

                <div className="service-card-top">
                  <div className="service-icon">
                    <FileText size={30} />
                  </div>

                  <span className="service-status">
                    <span></span>
                    Available
                  </span>
                </div>

                <h3>Nigerian International Passport</h3>

                <p className="service-description">
                  Apply for a fresh Nigerian international passport
                  or request a change of personal information through
                  our guided application process.
                </p>

                <div className="service-features">
                  <div>
                    <CheckCircle2 size={17} />
                    Fresh passport application
                  </div>

                  <div>
                    <CheckCircle2 size={17} />
                    Change of personal data
                  </div>

                  <div>
                    <CheckCircle2 size={17} />
                    5-year and 10-year passport options
                  </div>

                  <div>
                    <CheckCircle2 size={17} />
                    Application tracking
                  </div>
                </div>

                <div className="service-card-footer">
                  <div className="service-meta">
                    <ShieldCheck size={16} />
                    Secure application process
                  </div>

                  <Link
                    to="/services/passport"
                    className="service-action"
                  >
                    Get Started
                    <ArrowRight size={17} />
                  </Link>
                </div>

              </div>
            </div>

            {/* Coming Soon */}
            <div className="col-lg-6">
              <div className="service-coming-card">

                <div className="service-coming-icon">
                  <BriefcaseBusiness size={27} />
                </div>

                <span className="coming-soon-label">
                  COMING SOON
                </span>

                <h3>More Services on the Way</h3>

                <p>
                  We are working to bring more government services
                  to HomeDreams Pay. Additional services will be
                  introduced as the platform grows.
                </p>

                <div className="service-meta mt-3">
                  <Clock3 size={16} />
                  New services coming soon
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};

export default Services;
