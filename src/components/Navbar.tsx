
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet, Menu, X, ChevronDown, LayoutDashboard, LogOut } from "lucide-react";

import { useAuth } from "../context/useAuth";
import "./Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const closeMenu = () => setMenuOpen(false);
  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/", { replace: true });
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white sticky-top shadow-sm main-navbar">
      <div className="container">
        {/* BRAND */}
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2" onClick={closeMenu}>
          <span className="brand-icon">
            <Wallet size={23} />
          </span>

          <span className="brand-name">
            HomeDreams<span>Pay</span>
          </span>
        </Link>

        {/* MOBILE TOGGLE */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="mainNavbar"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

        {/* NAVIGATION LINKS */}
        <div id="mainNavbar" className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
          <ul className="navbar-nav mx-auto align-items-lg-center gap-lg-3">
            <li className="nav-item">
              <Link to="/" className="nav-link" onClick={closeMenu}>Home</Link>
            </li>
            <li className="nav-item">
              <a href="/#about" className="nav-link" onClick={closeMenu}>About</a>
            </li>
            <li className="nav-item">
              <a href="/#services" className="nav-link d-flex align-items-center gap-1" onClick={closeMenu}>
                Our Services <ChevronDown size={14} />
              </a>
            </li>

            <li className="nav-item">
              <a
                href="/#faqs"
                className="nav-link"
                onClick={closeMenu}
              >
                FAQs
              </a>
            </li>

            <li className="nav-item">
              <a
                href="/#contact"
                className="nav-link"
                onClick={closeMenu}
              >
                Contact
              </a>
            </li>
          </ul>

          {/* AUTHENTICATED CUSTOMER ACTIONS */}
          {isAuthenticated ? (
            <div className="navbar-actions d-flex flex-column flex-lg-row gap-2 mt-3 mt-lg-0">
              <span className="navbar-user-greeting">
                Hello, {user?.fullName?.split(" ")[0]}
              </span>

              <Link
                to="/dashboard"
                className="btn btn-primary-custom"
                onClick={closeMenu}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>

              <button
                type="button"
                className="btn btn-login"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          ) : (
            /* GUEST ACTIONS */
            <div className="navbar-actions d-flex flex-column flex-lg-row gap-2 mt-3 mt-lg-0">
              <Link
                to="/login"
                className="btn btn-login"
                onClick={closeMenu}
              >
                Login
              </Link>

              <Link
                to="/register"
                className="btn btn-primary-custom"
                onClick={closeMenu}
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
