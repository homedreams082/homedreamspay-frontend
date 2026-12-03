
import { Link } from 'react-router-dom';
import { Wallet, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa';

import "./Footer.css";

const Footer = () => {
  return (
    <footer className="main-footer" id="contact">
      <div className="container">

        <div className="row g-5 footer-top">

          {/* BRAND */}
          <div className="col-lg-4 col-md-6">
            <Link to="/" className="footer-brand">
              <span className="footer-brand-icon">
                <Wallet size={23} />
              </span>
              <span>
                HomeDreams<span className="brand-pay">Pay</span>
              </span>
            </Link>

            <p className="footer-description">
              A convenient digital platform designed to simplify
              government, institutional and business payments.
              Access services and manage your transactions
              from one place.
            </p>

            <div className="footer-socials">
              <a href="#facebook" aria-label="Facebook">
                <FaFacebookF size={18} />
              </a>
              <a href="#instagram" aria-label="Instagram">
                <FaInstagram size={18} />
              </a>
              <a href="#linkedin" aria-label="LinkedIn">
                <FaLinkedinIn size={18} />
              </a>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div className="col-lg-2 col-md-6">
            <h5>Quick Links</h5>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><a href="/#about">About Us</a></li>
              <li><a href="/#services">Our Services</a></li>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Create Account</Link></li>
            </ul>
          </div>

          {/* SERVICES */}
          <div className="col-lg-3 col-md-6">
            <h5>Our Services</h5>
            <ul className="footer-links">
              <li><Link to="/services/nis">NIS Passport Payments</Link></li>
              <li><Link to="/services/government">Government Payments</Link></li>
              <li><Link to="/services/business">Business Payments</Link></li>
              <li><Link to="/services">All Services</Link></li>
            </ul>
          </div>

          {/* CONTACT */}
          <div className="col-lg-3 col-md-6">
            <h5>Contact Information</h5>

            <ul className="footer-contact">
              <li>
                <Mail size={17} />
                <span>Support email coming soon</span>
              </li>
              <li>
                <Phone size={17} />
                <span>Support phone coming soon</span>
              </li>
              <li>
                <MapPin size={17} />
                <span>Contact address coming soon</span>
              </li>
            </ul>

            <a href="#contact" className="footer-contact-link">
              Contact Support <ArrowRight size={16} />
            </a>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} HomeDreams Pay.
            All rights reserved.
          </p>

          <div>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms & Conditions</Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
