
import { useState } from "react";
import { Link, useNavigate  } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, ShieldCheck, Clock } from "lucide-react";
import "./Passport.css";

type PassportType = "5-year" | "10-year";
type ApplicationType = "fresh" | "change-of-data";

const Passport = () => {
  const [passportType, setPassportType] = useState<PassportType | "">("");
  const [applicationType, setApplicationType] = useState<ApplicationType | "">("");
  const [error, setError] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (!passportType || !applicationType) {
      setError("Please select your passport type and application type.");
      return;
    }

    setError("");
    navigate("/services/passport/application", {
      state: {
        passportType,
        applicationType,
      },
    });
  };

  return (
    <div className="passport-page">
      <section className="passport-header">
        <div className="container">
          <Link to="/services" className="passport-back-link">
            <ArrowLeft size={17} />
            Back to Services
          </Link>

          <span className="passport-eyebrow">
            HOME DREAMS PAY / PASSPORT SERVICES
          </span>

          <h1>Nigerian International Passport</h1>

          <p>
            Start your passport application through a simple and
            convenient process.
          </p>
        </div>
      </section>

      <section className="passport-content-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="passport-form-card">
                <div className="passport-step-heading">
                  <div className="passport-step-number">01</div>

                  <div>
                    <h2>Application Details</h2>
                    <p>
                      Select the passport option that applies to you.
                    </p>
                  </div>
                </div>

                <div className="passport-field-group">
                  <label className="passport-field-label">
                    Select Passport Validity
                  </label>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <button
                        type="button"
                        className={`passport-option-card ${
                          passportType === "5-year" ? "selected" : ""
                        }`}
                        onClick={() => {
                          setPassportType("5-year");
                          setShowSummary(false);
                          setError("");
                        }}
                      >
                        <div className="passport-option-top">
                          <span className="passport-option-icon">
                            <FileText size={23} />
                          </span>

                          {passportType === "5-year" && (
                            <CheckCircle2
                              size={21}
                              className="passport-selected-icon"
                            />
                          )}
                        </div>

                        <h3>5-Year Passport</h3>
                        <p>Passport with 5-year validity.</p>
                      </button>
                    </div>

                    <div className="col-md-6">
                      <button
                        type="button"
                        className={`passport-option-card ${
                          passportType === "10-year" ? "selected" : ""
                        }`}
                        onClick={() => {
                          setPassportType("10-year");
                          setShowSummary(false);
                          setError("");
                        }}
                      >
                        <div className="passport-option-top">
                          <span className="passport-option-icon">
                            <FileText size={23} />
                          </span>

                          {passportType === "10-year" && (
                            <CheckCircle2
                              size={21}
                              className="passport-selected-icon"
                            />
                          )}
                        </div>

                        <h3>10-Year Passport</h3>
                        <p>Passport with 10-year validity.</p>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="passport-field-group">
                  <label className="passport-field-label">
                    Select Application Type
                  </label>

                  <div className="passport-application-options">
                    <button
                      type="button"
                      className={`passport-application-option ${
                        applicationType === "fresh" ? "selected" : ""
                      }`}
                      onClick={() => {
                        setApplicationType("fresh");
                        setShowSummary(false);
                        setError("");
                      }}
                    >
                      <span className="passport-radio-indicator"></span>

                      <span>
                        <strong>Fresh Application</strong>
                        <small>
                          I am applying for a passport for the first time.
                        </small>
                      </span>

                      {applicationType === "fresh" && (
                        <CheckCircle2
                          size={20}
                          className="passport-selected-icon"
                        />
                      )}
                    </button>

                    <button
                      type="button"
                      className={`passport-application-option ${
                        applicationType === "change-of-data"
                          ? "selected"
                          : ""
                      }`}
                      onClick={() => {
                        setApplicationType("change-of-data");
                        setShowSummary(false);
                        setError("");
                      }}
                    >
                      <span className="passport-radio-indicator"></span>

                      <span>
                        <strong>Change of Data</strong>
                        <small>
                          I need to update information on my existing passport.
                        </small>
                      </span>

                      {applicationType === "change-of-data" && (
                        <CheckCircle2
                          size={20}
                          className="passport-selected-icon"
                        />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="passport-error-message">
                    {error}
                  </div>
                )}

                <div className="passport-continue-area">
                  <button
                    type="button"
                    className="passport-continue-btn"
                    onClick={handleContinue}
                  >
                    Continue <ArrowRight size={18} />
                  </button>
                </div>

                {showSummary && (
                  <div className="passport-summary">
                    <div className="passport-summary-heading">
                      <CheckCircle2 size={21} />
                      <h3>Your Selection</h3>
                    </div>

                    <div className="passport-summary-row">
                      <span>Passport validity</span>
                      <strong>
                        {passportType === "5-year"
                          ? "5-Year Passport"
                          : "10-Year Passport"}
                      </strong>
                    </div>

                    <div className="passport-summary-row">
                      <span>Application type</span>
                      <strong>
                        {applicationType === "fresh"
                          ? "Fresh Application"
                          : "Change of Data"}
                      </strong>
                    </div>

                    <p>
                      Your selections are ready. The next step will collect
                      your personal information and application details.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <aside className="passport-info-card">
                <div className="passport-info-icon">
                  <ShieldCheck size={27} />
                </div>

                <h3>Secure Application</h3>

                <p>
                  Your application information will be handled through
                  a secure process.
                </p>

                <div className="passport-info-divider"></div>

                <div className="passport-info-item">
                  <Clock size={19} />
                  <span>
                    <strong>Simple process</strong>
                    <small>Complete your application step by step.</small>
                  </span>
                </div>

                <div className="passport-info-item">
                  <ShieldCheck size={19} />
                  <span>
                    <strong>Payment security</strong>
                    <small>
                      Payment authorization remains with the customer.
                    </small>
                  </span>
                </div>

                <div className="passport-info-notice">
                  Passport fees and applicable service charges will be
                  displayed before payment once confirmed.
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Passport;
