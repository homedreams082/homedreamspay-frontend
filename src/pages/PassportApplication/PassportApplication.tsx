
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, UserRound, FileText, ShieldCheck } from "lucide-react";
import "./PassportApplication.css";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";

type PassportType = "5-year" | "10-year";
type ApplicationType = "fresh" | "change-of-data";

interface ApplicationSelection {
  passportType: PassportType;
  applicationType: ApplicationType;
}

interface PersonalDetails {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  placeOfBirth: string;
  nin: string;
  phone: string;
  email: string;
  residentialAddress: string;
  passportNumber: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  informationToChange: string;
  correctionDetails: string;
}

interface SubmissionResponse {
  success: boolean;
  message: string;
  application: {
    id: string;
    applicationReference: string;
    passportType: PassportType;
    applicationType: ApplicationType;
    status: string;
    createdAt: string;
  };
}

const initialDetails: PersonalDetails = {
  fullName: "",
  dateOfBirth: "",
  gender: "",
  nationality: "Nigerian",
  placeOfBirth: "",
  nin: "",
  phone: "",
  email: "",
  residentialAddress: "",
  passportNumber: "",
  passportIssueDate: "",
  passportExpiryDate: "",
  informationToChange: "",
  correctionDetails: "",
};

const PassportApplication = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const selection = location.state as ApplicationSelection | null;

  const [details, setDetails] = useState<PersonalDetails>(initialDetails);
  const [error, setError] = useState("");
  const [showReview, setShowReview] = useState(false);
  const [declaration, setDeclaration] = useState(false);
  const { token } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResponse["application"] | null>(null);

  if ( !selection || !["5-year", "10-year"].includes(selection.passportType) || !["fresh", "change-of-data"].includes(selection.applicationType) ) {
    return (
      <div className="container py-5 text-center">
        <h3>Application selection not found</h3>
        <p>Please select your passport and application type first.</p>
        <Link to="/services/passport" className="btn btn-primary">
          Start Application
        </Link>
      </div>
    );
  }

  const isChangeOfData = selection.applicationType === "change-of-data";

  const updateField = ( field: keyof PersonalDetails, value: string ) => {
    setDetails((previous) => ({
      ...previous,
      [field]: value,
    }));
    setError("");
    setShowReview(false);
  };

  const handleReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const requiredFields = [
      details.fullName,
      details.dateOfBirth,
      details.gender,
      details.nationality,
      details.placeOfBirth,
      details.nin,
      details.phone,
      details.email,
      details.residentialAddress,
    ];

    if (requiredFields.some((value) => !value.trim())) {
      setError("Please complete all required personal information fields.");
      return;
    }

    if (!/^\d{11}$/.test(details.nin)) {
      setError("Please enter a valid 11-digit NIN.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (isChangeOfData) {
      if (
        !details.passportNumber.trim() ||
        !details.informationToChange ||
        !details.correctionDetails.trim()
      ) {
        setError("Please complete all existing passport and correction details.");
        return;
      }
    }

    if (!declaration) {
      setError("Please confirm that the information provided is accurate.");
      return;
    }

    setError("");
    setShowReview(true);
  };

  const handleSubmitApplication = async () => {
    if (!token) {
      setError("Please log in before submitting your application.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const result = await apiRequest<SubmissionResponse>(
        "/applications/passport",
        {
          method: "POST",
          token,
          body: JSON.stringify({
            ...details,
            passportType: selection.passportType,
            applicationType: selection.applicationType,
          }),
        }
      );

      setSubmissionResult(result.application);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to submit your application. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate("/services/passport", {
      state: selection,
    });
  };

  return (
    <div className="passport-application-page">
      <section className="passport-application-header">
        <div className="container">
          <Link to="/services" className="application-back-link">
            <ArrowLeft size={17} />
            Back to Services
          </Link>

          <span className="application-eyebrow">
            PASSPORT APPLICATION / PERSONAL INFORMATION
          </span>

          <h1>Personal Information</h1>

          <p>
            Provide your details carefully. Ensure that your information
            is accurate before proceeding.
          </p>
        </div>
      </section>

      <section className="passport-application-content">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="application-form-card">
                <div className="application-form-heading">
                  <div className="application-heading-icon">
                    <UserRound size={24} />
                  </div>

                  <div>
                    <h2>Applicant Details</h2>
                    <p>Fields marked with * are required.</p>
                  </div>
                </div>

                <form onSubmit={handleReview}>
                  <div className="application-form-section">
                    <h3>Personal Details</h3>

                    <div className="row g-3">
                      <div className="col-12">
                        <label className="application-label">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          className="form-control application-input"
                          placeholder="Enter your full name"
                          value={details.fullName}
                          onChange={(e) =>
                            updateField("fullName", e.target.value)
                          }
                          autoComplete="name"
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="application-label">
                          Date of Birth *
                        </label>
                        <input
                          type="date"
                          className="form-control application-input"
                          value={details.dateOfBirth}
                          onChange={(e) =>
                            updateField("dateOfBirth", e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="application-label">
                          Gender *
                        </label>
                        <select
                          className="form-select application-input"
                          value={details.gender}
                          onChange={(e) =>
                            updateField("gender", e.target.value)
                          }
                          required
                        >
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>

                      <div className="col-md-6">
                        <label className="application-label">
                          Nationality *
                        </label>
                        <input
                          type="text"
                          className="form-control application-input"
                          value={details.nationality}
                          onChange={(e) =>
                            updateField("nationality", e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="application-label">
                          Place of Birth *
                        </label>
                        <input
                          type="text"
                          className="form-control application-input"
                          placeholder="Enter place of birth"
                          value={details.placeOfBirth}
                          onChange={(e) =>
                            updateField("placeOfBirth", e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="col-12">
                        <label className="application-label">
                          National Identification Number (NIN) *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={11}
                          className="form-control application-input"
                          placeholder="Enter your 11-digit NIN"
                          value={details.nin}
                          onChange={(e) =>
                            updateField(
                              "nin",
                              e.target.value.replace(/\D/g, "").slice(0, 11)
                            )
                          }
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="application-form-section">
                    <h3>Contact Information</h3>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="application-label">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          className="form-control application-input"
                          placeholder="Enter phone number"
                          value={details.phone}
                          onChange={(e) =>
                            updateField("phone", e.target.value)
                          }
                          autoComplete="tel"
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="application-label">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          className="form-control application-input"
                          placeholder="Enter email address"
                          value={details.email}
                          onChange={(e) =>
                            updateField("email", e.target.value)
                          }
                          autoComplete="email"
                          required
                        />
                      </div>

                      <div className="col-12">
                        <label className="application-label">
                          Residential Address *
                        </label>
                        <textarea
                          className="form-control application-input"
                          rows={3}
                          placeholder="Enter your residential address"
                          value={details.residentialAddress}
                          onChange={(e) =>
                            updateField(
                              "residentialAddress",
                              e.target.value
                            )
                          }
                          autoComplete="street-address"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {isChangeOfData && (
                    <div className="application-form-section">
                      <h3>Existing Passport Details</h3>

                      <div className="row g-3">
                        <div className="col-12">
                          <label className="application-label">
                            Existing Passport Number *
                          </label>
                          <input
                            type="text"
                            className="form-control application-input"
                            placeholder="Enter existing passport number"
                            value={details.passportNumber}
                            onChange={(e) =>
                              updateField("passportNumber", e.target.value)
                            }
                            required
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="application-label">
                            Passport Issue Date
                          </label>
                          <input
                            type="date"
                            className="form-control application-input"
                            value={details.passportIssueDate}
                            onChange={(e) =>
                              updateField("passportIssueDate", e.target.value)
                            }
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="application-label">
                            Passport Expiry Date
                          </label>
                          <input
                            type="date"
                            className="form-control application-input"
                            value={details.passportExpiryDate}
                            onChange={(e) =>
                              updateField("passportExpiryDate", e.target.value)
                            }
                          />
                        </div>

                        <div className="col-12">
                          <label className="application-label">
                            Information to Change *
                          </label>
                          <select
                            className="form-select application-input"
                            value={details.informationToChange}
                            onChange={(e) =>
                              updateField(
                                "informationToChange",
                                e.target.value
                              )
                            }
                            required
                          >
                            <option value="">Select information to change</option>
                            <option value="Name">Name</option>
                            <option value="Date of Birth">Date of Birth</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div className="col-12">
                          <label className="application-label">
                            Explain the Correction Required *
                          </label>
                          <textarea
                            className="form-control application-input"
                            rows={3}
                            placeholder="Describe the information that needs correction"
                            value={details.correctionDetails}
                            onChange={(e) =>
                              updateField(
                                "correctionDetails",
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="application-declaration">
                    <label>
                      <input
                        type="checkbox"
                        checked={declaration}
                        onChange={(e) => {
                          setDeclaration(e.target.checked);
                          setShowReview(false);
                        }}
                      />
                      <span>
                        I confirm that the information provided is accurate
                        and complete to the best of my knowledge.
                      </span>
                    </label>
                  </div>

                  {error && (
                    <div className="application-error">
                      {error}
                    </div>
                  )}

                  <div className="application-form-actions">
                    <button
                      type="button"
                      className="application-back-button"
                      onClick={handleBack}
                    >
                      <ArrowLeft size={17} />
                      Previous
                    </button>

                    <button
                      type="submit"
                      className="application-continue-button"
                    >
                      Review Information <ArrowRight size={18} />
                    </button>
                  </div>
                </form>

                {showReview && (
                  <div className="application-review">
                    <div className="application-review-heading">
                      <ShieldCheck size={22} />
                      <h3>Information Review</h3>
                    </div>

                    <p>
                      Your information has passed the initial form
                      validation. Please review it before the next stage.
                    </p>

                    <div className="application-review-row">
                      <span>Applicant</span>
                      <strong>{details.fullName}</strong>
                    </div>

                    <div className="application-review-row">
                      <span>Passport type</span>
                      <strong>
                        {selection.passportType === "5-year"
                          ? "5-Year Passport"
                          : "10-Year Passport"}
                      </strong>
                    </div>

                    <div className="application-review-row">
                      <span>Application type</span>
                      <strong>
                        {isChangeOfData
                          ? "Change of Data"
                          : "Fresh Application"}
                      </strong>
                    </div>

                    <div className="application-review-row">
                      <span>Email</span>
                      <strong>{details.email}</strong>
                    </div>

                    {!submissionResult ? (
                      <>
                        <p className="application-review-note">
                          Please confirm your details before submitting.
                          Your application will be saved to your HomeDreams Pay account.
                        </p>

                        <button type="button" className="application-submit-button" onClick={handleSubmitApplication} disabled={isSubmitting}>
                          {isSubmitting ? "Submitting..." : "Submit Application"}
                        </button>
                      </>
                    ) : (
                      <div className="application-success" aria-live="polite">
                        <h4>Application Received!</h4>
                        <p>Your passport application has been successfully saved.</p>
                        <div className="application-reference">
                          <span>Application Reference</span>
                          <strong>{submissionResult.applicationReference}</strong>
                        </div>
                        <p>Keep this reference number for tracking your application.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <aside className="application-summary-card">
                <div className="application-summary-icon">
                  <FileText size={25} />
                </div>

                <h3>Application Summary</h3>

                <div className="application-summary-item">
                  <span>Service</span>
                  <strong>International Passport</strong>
                </div>

                <div className="application-summary-item">
                  <span>Passport validity</span>
                  <strong>
                    {selection.passportType === "5-year"
                      ? "5 Years"
                      : "10 Years"}
                  </strong>
                </div>

                <div className="application-summary-item">
                  <span>Application type</span>
                  <strong>
                    {isChangeOfData ? "Change of Data" : "Fresh Application"}
                  </strong>
                </div>

                <div className="application-summary-notice">
                  Passport fees and applicable service charges will be
                  calculated and displayed at the appropriate stage.
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PassportApplication;
