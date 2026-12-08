
import { Link } from 'react-router-dom';

import { ArrowRight, ShieldCheck, CreditCard, Globe, Landmark, BriefcaseBusiness, PlusCircle, CheckCircle2, Clock, Headphones, Smartphone, UserRound, FileText, CircleHelp } from 'lucide-react';

import './Home.css';

const services = [
  {
    icon: Globe,
    title: 'NIS Passport Payments',
    description: 'Convenient payment services for Nigerian passport applications and related services.',
    color: 'blue',
    link: '/services/nis'
  },
  {
    icon: Landmark,
    title: 'Government & Institution Payments',
    description: 'A centralized platform for accessing payments across government institutions.',
    color: 'green',
    link: '/services/government'
  },
  {
    icon: BriefcaseBusiness,
    title: 'Business Payments',
    description: 'Simplify payment collection and transactions for participating businesses.',
    color: 'purple',
    link: '/services/business'
  },
  {
    icon: PlusCircle,
    title: 'More Institutions Coming Soon',
    description: 'Discover additional institutions and payment services as the platform expands.',
    color: 'orange',
    link: '/services'
  }
];

const steps = [
  {
    number: '01',
    icon: Globe,
    title: 'Choose a Service',
    description: 'Select the institution or service you want to make a payment for.'
  },
  {
    number: '02',
    icon: FileText,
    title: 'Provide Details',
    description: 'Enter the required application or transaction information.'
  },
  {
    number: '03',
    icon: CreditCard,
    title: 'Confirm & Pay',
    description: 'Review your payment details and proceed through the available payment options.'
  },
  {
    number: '04',
    icon: CheckCircle2,
    title: 'Track Your Payment',
    description: 'Access your transaction information and payment records.'
  }
];

const faqs = [
  {
    question: 'What is HomeDreams Pay?',
    answer: 'HomeDreams Pay is a digital payment platform designed to bring government, institutional and business payment services together in one convenient place.'
  },
  {
    question: 'Can I make payments without creating an account?',
    answer: 'Some services may support assisted or guest payment journeys. Other services may require an account, depending on their requirements.'
  },
  {
    question: 'What services are available on the platform?',
    answer: 'The platform is being developed to support NIS passport payments, government and institutional payments, and participating business payments.'
  },
  {
    question: 'Can merchants make payments on behalf of customers?',
    answer: 'Participating merchants can assist customers with payment processes where permitted. Customers must review and personally authorize their own payments.'
  },
  {
    question: 'How can I track my transactions?',
    answer: 'Registered users will be able to access their transaction records through their account dashboard as the platform services become available.'
  },
  {
    question: 'Is HomeDreams Pay currently processing real payments?',
    answer: 'The current homepage includes a demonstration environment for development and testing. Live payment processing will only be available after the required integrations and approvals are completed.'
  }
];

const Home = () => {
  return (
    <main className="home-page">
      <section className="welcome-banner" aria-label="Welcome to HomeDreams Pay" />

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center gy-5">
            <div className="col-lg-7">
              <div className="hero-content">
                <span className="hero-badge">
                  <ShieldCheck size={16} />
                  Simple, Secure & Convenient Payments
                </span>
                <h1>Payments made simpler.
                  <span> Services made accessible.</span>
                </h1>

                <p className="hero-description">
                  HomeDreams Pay provides a convenient digital platform
                  for government, institutional and business payments.
                  Access services, make payments and track your
                  transactions from one place.
                </p>

                <div className="hero-actions">
                  <a href="#quick-payment" className="btn btn-primary-custom btn-lg">
                    Make a Payment <ArrowRight size={18} />
                  </a>

                  <a href="#services" className="btn btn-outline-custom btn-lg">
                    Explore Services
                  </a>
                </div>

                <div className="hero-features">
                  <div>
                    <ShieldCheck size={19} />
                    <span>Secure transactions</span>
                  </div>

                  <div>
                    <Clock size={19} />
                    <span>Convenient access</span>
                  </div>

                  <div>
                    <CreditCard size={19} />
                    <span>Multiple payment options</span>
                  </div>
                </div>

              </div>
            </div>

            {/* QUICK PAYMENT PANEL */}
            <div className="col-lg-5">
              <div className="quick-payment-card" id="quick-payment">

                <div className="quick-payment-header">
                  <div className="quick-payment-icon">
                    <CreditCard size={23} />
                  </div>

                  <div>
                    <h4>Quick Payment</h4>
                    <p>Get started with a payment service</p>
                  </div>
                </div>

                <div className="quick-payment-body">

                  <label>Selected Institution</label>

                  <div className="payment-select">
                    <Globe size={19} />
                    <span>Nigerian Immigration Service</span>
                  </div>

                  <label>Selected Service</label>

                  <div className="payment-select">
                    <CreditCard size={19} />
                    <span>Passport Application Payment</span>
                  </div>

                  <div className="demo-notice">
                    <ShieldCheck size={19} />
                    <div>
                      <strong>NIS Demonstration Mode</strong>
                      <p>
                        This is a simulated payment environment
                        for platform development and testing.
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/services/nis"
                    className="btn btn-primary-custom w-100 mt-3"
                  >
                    Continue <ArrowRight size={18} />
                  </Link>

                  <p className="payment-note">
                    No payment will be processed in demonstration mode.
                  </p>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* HOMEDREAMS PAY HIGHLIGHTS */}
      <section className="home-carousel-section" aria-label="HomeDreams Pay highlights">
        <div className="container">
          <div className="home-carousel-heading">
            <span className="home-carousel-eyebrow">DISCOVER HOMEDREAMS PAY</span>
            <h2>Payments designed around <span>you.</span></h2>
            <p>Explore a simpler, more convenient way to access trusted payment services.</p>
          </div>

          <div
            id="homeHighlightsCarousel"
            className="carousel slide carousel-fade home-carousel"
            data-bs-ride="carousel"
            data-bs-interval="6500"
            data-bs-pause="hover"
            aria-roledescription="carousel"
          >
            <div className="carousel-indicators">
              {[0, 1, 2, 3, 4, 5, 6].map((slide) => (
                <button
                  key={slide}
                  type="button"
                  data-bs-target="#homeHighlightsCarousel"
                  data-bs-slide-to={slide}
                  className={slide === 0 ? 'active' : ''}
                  aria-current={slide === 0 ? 'true' : undefined}
                  aria-label={`Go to highlight ${slide + 1}`}
                />
              ))}
            </div>

            <div className="carousel-inner">
              {[
                ['sliding-image.jpeg', 'Secure transactions'],
                ['sliding-image1.jpeg', 'Convenient digital payments'],
                ['sliding-image2.jpeg', 'Reliable payment services'],
                ['sliding-image3.jpeg', 'Simple payment experience'],
                ['sliding-image4.jpeg', 'Accessible services'],
                ['sliding-image5.jpeg', 'Trusted payment platform'],
                ['sliding-image6.jpeg', 'HomeDreams Pay services'],
              ].map(([image, description], index) => (
                <div className={`carousel-item${index === 0 ? ' active' : ''}`} key={image}>
                  <img
                    src={`/images/${image}`}
                    className="d-block w-100"
                    alt={`HomeDreams Pay: ${description}`}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                </div>
              ))}
            </div>

            <button
              className="carousel-control-prev"
              type="button"
              data-bs-target="#homeHighlightsCarousel"
              data-bs-slide="prev"
              aria-label="Previous highlight"
            >
              <span className="carousel-control-prev-icon" aria-hidden="true" />
            </button>
            <button
              className="carousel-control-next"
              type="button"
              data-bs-target="#homeHighlightsCarousel"
              data-bs-slide="next"
              aria-label="Next highlight"
            >
              <span className="carousel-control-next-icon" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* TRUST SECTION */}
      <section className="trust-section">
        <div className="container">
          <div className="row g-4">

            <div className="col-md-4">
              <div className="trust-item">
                <ShieldCheck size={28} />
                <div>
                  <h6>Secure Payment Experience</h6>
                  <p>Designed with transaction security in mind.</p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="trust-item">
                <Smartphone size={28} />
                <div>
                  <h6>Accessible Anywhere</h6>
                  <p>Access services through your web browser.</p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="trust-item">
                <Headphones size={28} />
                <div>
                  <h6>Convenient Service Access</h6>
                  <p>Find participating services in one place.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="services-section section-padding" id="services">
        <div className="container">

          <div className="section-heading text-center">
            <span className="section-label">OUR SERVICES</span>

            <h2>
              One Platform. <span>Multiple Services.</span>
            </h2>

            <p>
              Access a growing range of payment services
              through one convenient digital platform.
            </p>
          </div>

          <div className="row g-4 mt-3">

            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <div className="col-md-6 col-lg-3" key={index}>
                  <div className="service-card">

                    <div className={`service-icon ${service.color}`}>
                      <Icon size={27} />
                    </div>

                    <h5>{service.title}</h5>

                    <p>{service.description}</p>

                    <Link to={service.link} className="service-link">
                      Explore Service <ArrowRight size={17} />
                    </Link>

                  </div>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section section-padding" id="about">
        <div className="container">
          <div className="row align-items-center gy-4">

            <div className="col-lg-6">
              <span className="section-label">ABOUT HOMEDREAMS PAY</span>

              <h2>
                Making digital payments
                <span> easier for everyone.</span>
              </h2>

              <p>
                HomeDreams Pay is designed to bring different
                payment services together in one accessible platform.
                Whether you are an individual, merchant or participating
                institution, our goal is to simplify how payments
                are initiated, managed and tracked.
              </p>

              <a href="#services" className="btn btn-primary-custom mt-3">
                Discover Our Services <ArrowRight size={18} />
              </a>
            </div>

            <div className="col-lg-6">
              <div className="about-highlight">

                <div className="about-highlight-icon">
                  <CheckCircle2 size={30} />
                </div>

                <h4>A simpler way to access payment services.</h4>

                <p>
                  Bringing customers, merchants and participating
                  institutions together through a unified payment
                  experience.
                </p>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-it-works-section section-padding">
        <div className="container">

          <div className="section-heading text-center">
            <span className="section-label">HOW IT WORKS</span>

            <h2>
              Payments made <span>easy and convenient.</span>
            </h2>

            <p>
              A straightforward process designed to help you
              access payment services with confidence.
            </p>
          </div>

          <div className="row g-4 mt-4">

            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div className="col-md-6 col-lg-3" key={step.number}>
                  <div className="process-card">

                    <div className="process-top">
                      <span className="process-number">
                        {step.number}
                      </span>

                      <div className="process-icon">
                        <Icon size={25} />
                      </div>
                    </div>

                    <h5>{step.title}</h5>

                    <p>{step.description}</p>

                  </div>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="faq-section section-padding" id="faqs">
        <div className="container">

          <div className="row justify-content-center">
            <div className="col-lg-8">

              <div className="section-heading text-center">
                <span className="section-label">FAQs</span>

                <h2>
                  Frequently asked <span>questions.</span>
                </h2>

                <p>
                  Find answers to some common questions
                  about using HomeDreams Pay.
                </p>
              </div>

              <div className="faq-list mt-5">

                {faqs.map((faq, index) => (
                  <details className="faq-item" key={index}>
                    <summary>
                      <span>{faq.question}</span>
                      <ChevronDownIcon />
                    </summary>

                    <p>{faq.answer}</p>
                  </details>
                ))}

              </div>

              <div className="faq-support">
                <CircleHelp size={22} />

                <div>
                  <strong>Still have questions?</strong>
                  <p>Our support team will be happy to assist you.</p>
                </div>

                <a href="#contact">
                  Contact Us <ArrowRight size={16} />
                </a>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">

            <div className="cta-icon">
              <UserRound size={28} />
            </div>

            <h2>
              Ready to get started with
              <span> HomeDreams Pay?</span>
            </h2>

            <p>
              Create an account and experience a simpler
              way to access participating payment services.
            </p>

            <div className="cta-actions">
              <Link to="/register" className="btn cta-primary-btn">
                Create Your Account <ArrowRight size={18} />
              </Link>

              <Link to="/login" className="btn cta-outline-btn">
                Sign In
              </Link>
            </div>

          </div>
        </div>
      </section>

    </main>
  );
};

/* Small reusable FAQ icon */
const ChevronDownIcon = () => (
  <ArrowRight className="faq-chevron" size={19} />
);

export default Home;
