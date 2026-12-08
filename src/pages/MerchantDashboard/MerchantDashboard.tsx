
import { useState, useEffect, type FormEvent } from "react";
import { LayoutDashboard, FilePlus2, History, LogOut, UserRound, ShieldCheck, ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";
import MerchantPaymentPanel, { type MerchantPayment } from "./MerchantPaymentPanel";
import "./MerchantDashboard.css";

type PassportType = "5-year" | "10-year";
type ApplicationType = "fresh" | "change-of-data";
type DashboardView = "overview" | "new-application" | "history" | "application-details";

interface ApplicantDetails {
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

interface CreatedApplication {
  id: string;
  applicationReference: string;
  passportType: PassportType;
  applicationType: ApplicationType;
  creationChannel: string;
  status: string;
  createdAt: string;
}

interface ApplicationResponse {
  success: boolean;
  message: string;
  application: CreatedApplication;
}

interface MerchantHistoryApplication {
  id: string;
  applicationReference: string;
  applicantName: string;
  passportType: PassportType;
  applicationType: ApplicationType;
  status: string;
  createdAt: string;
}

interface MerchantHistoryResponse {
  success: boolean;
  applications: MerchantHistoryApplication[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalApplications: number;
    limit: number;
  };
}

interface MerchantApplicationDetails {
  id: string;
  applicationReference: string;
  service: string;
  passportType: PassportType;
  applicationType: ApplicationType;
  status: string;
  createdAt: string;
  updatedAt: string;
  personalDetails: {
    fullName: string;
    dateOfBirth: string;
    gender: string;
    nationality: string;
    placeOfBirth: string;
    phone: string;
    email: string;
    residentialAddress: string;
    passportIssueDate: string | null;
    passportExpiryDate: string | null;
    informationToChange: string | null;
    correctionDetails: string | null;
  };
  payments?: MerchantPayment[];
}

interface MerchantApplicationDetailsResponse {
  success: boolean;
  application: MerchantApplicationDetails;
}

const initialDetails: ApplicantDetails = {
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

const MerchantDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeView, setActiveView] = useState<DashboardView>("overview");
  const [passportType, setPassportType] = useState<PassportType>("5-year");
  const [applicationType, setApplicationType] = useState<ApplicationType>("fresh");
  const [details, setDetails] = useState<ApplicantDetails>(initialDetails);
  const [declaration, setDeclaration] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<CreatedApplication | null>(null);
  const [historyApplications, setHistoryApplications] = useState<MerchantHistoryApplication[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPagination, setHistoryPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalApplications: 0,
    limit: 20,
  });

  const [selectedApplication, setSelectedApplication] = useState<MerchantApplicationDetails | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const isChangeOfData = applicationType === "change-of-data";
  const fetchMerchantApplications = async (page: number) => {
    setHistoryLoading(true);
    setHistoryError("");
    try {
      const response =
        await apiRequest<MerchantHistoryResponse>(
          `/merchant/applications/my-applications?page=${page}&limit=20`
        );

      setHistoryApplications(response.applications || []);

      setHistoryPagination(
        response.pagination || {
          currentPage: page,
          totalPages: 0,
          totalApplications: 0,
          limit: 20,
        }
      );
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "Unable to load your application history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchMerchantApplicationDetails = async (applicationId: string) => {
    setDetailsLoading(true);
    setDetailsError("");
    setSelectedApplication(null);
    setActiveView("application-details");

    try {
      const response =
        await apiRequest<MerchantApplicationDetailsResponse>(
          `/merchant/applications/${applicationId}`
        );

      setSelectedApplication(response.application);
    } catch (err) {
      setDetailsError(
        err instanceof Error
          ? err.message
          : "Unable to load application details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const backToApplicationHistory = () => {
    setSelectedApplication(null);
    setDetailsError("");
    setActiveView("history");
  };

  useEffect(() => {
    if (activeView === "history") {
      fetchMerchantApplications(historyPage);
    }
  }, [activeView, historyPage]);

  const updateField = (
    field: keyof ApplicantDetails,
    value: string
  ) => {
    setDetails((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setShowReview(false);
  };

  const openNewApplication = () => {
    setActiveView("new-application");
    setError("");
    setSuccess(null);
    setShowReview(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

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
      setError("Please complete all required applicant information.");
      return;
    }

    if (
      details.fullName.trim().length < 2 ||
      details.fullName.trim().length > 100
    ) {
      setError("Applicant name must be between 2 and 100 characters.");
      return;
    }

    if (!/^\d{11}$/.test(details.nin.trim())) {
      setError("NIN must contain exactly 11 digits.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (
      details.phone.trim().length < 7 ||
      details.phone.trim().length > 25
    ) {
      setError("Please enter a valid phone number.");
      return;
    }

    const birthDate = new Date(`${details.dateOfBirth}T00:00:00`);

    if (
      Number.isNaN(birthDate.getTime()) ||
      birthDate >= new Date() ||
      birthDate < new Date("1900-01-01")
    ) {
      setError("Please enter a valid date of birth.");
      return;
    }

    if (isChangeOfData) {
      if (
        !details.passportNumber.trim() ||
        !details.informationToChange ||
        !details.correctionDetails.trim()
      ) {
        setError(
          "Please complete the existing passport and correction details."
        );
        return;
      }
    }

    if (!declaration) {
      setError(
        "Please confirm that the applicant's information has been checked."
      );
      return;
    }

    setShowReview(true);
  };

  const handleSubmitApplication = async () => {
    setLoading(true);
    setError("");

    try {
      const response =
        await apiRequest<ApplicationResponse>(
          "/merchant/applications/passport",
          {
            method: "POST",
            body: JSON.stringify({
              ...details,
              passportType,
              applicationType,
            }),
          }
        );

      setSuccess(response.application);
      setShowReview(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create the application. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNewApplication = () => {
    setDetails(initialDetails);
    setPassportType("5-year");
    setApplicationType("fresh");
    setDeclaration(false);
    setShowReview(false);
    setSuccess(null);
    setError("");
    setActiveView("new-application");
  };

  const handleBackToOverview = () => {
    setActiveView("overview");
    setError("");
    setSuccess(null);
    setShowReview(false);
  };

  return (
    <div className="merchant-dashboard">
      <div className="container-fluid merchant-dashboard-container">
        <div className="merchant-dashboard-layout">

          {/* Sidebar */}
          <aside className="merchant-sidebar">
            <div className="merchant-sidebar-brand">
              <div className="merchant-brand-icon">
                <ShieldCheck size={23} />
              </div>

              <div>
                <h5>HomeDreams</h5>
                <span>MERCHANT PORTAL</span>
              </div>
            </div>

            <div className="merchant-sidebar-section">
              <span className="merchant-sidebar-label">
                WORKSPACE
              </span>

              <button
                type="button"
                className={`merchant-nav-link ${
                  activeView === "overview" ? "active" : ""
                }`}
                onClick={handleBackToOverview}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </button>

              <button
                type="button"
                className={`merchant-nav-link ${
                  activeView === "new-application" ? "active" : ""
                }`}
                onClick={handleNewApplication}
              >
                <FilePlus2 size={18} />
                New Application
              </button>

              <button
                type="button"
                className={`merchant-nav-link ${
                  activeView === "history" ? "active" : ""
                }`}
                onClick={() => {
                  setActiveView("history");
                  setError("");
                  setSuccess(null);
                }}
              >
                <History size={18} />
                Application History
              </button>
            </div>

            <div className="merchant-sidebar-bottom">
              <div className="merchant-sidebar-user">
                <div className="merchant-avatar">
                  <UserRound size={19} />
                </div>

                <div className="merchant-user-info">
                  <strong>{user?.fullName}</strong>
                  <span>Authorized Merchant</span>
                </div>
              </div>

              <button
                type="button"
                className="merchant-logout-button"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main content */}
          <main className="merchant-main-content">

            {/* Top bar */}
            <header className="merchant-topbar">
              <div>
                <span className="merchant-topbar-label">
                  HOMEDREAMS PAY
                </span>
                <h2>
                  {activeView === "overview"
                    ? "Merchant Dashboard"
                    : activeView === "new-application"
                    ? "New Passport Application"
                    : activeView === "history"
                    ? "Application History"
                    : "Application Details"}
                </h2>
              </div>

              <div className="merchant-topbar-profile">
                <div className="merchant-avatar">
                  <UserRound size={18} />
                </div>
                <div>
                  <strong>{user?.fullName}</strong>
                  <span>Merchant Account</span>
                </div>
              </div>
            </header>

            {/* Overview */}
            {activeView === "overview" && (
              <section className="merchant-overview">

                <div className="merchant-welcome-banner">
                  <div>
                    <span>MERCHANT WORKSPACE</span>
                    <h3>Welcome, {user?.fullName?.split(" ")[0]}!</h3>
                    <p>
                      Manage passport applications and assist customers
                      with their HomeDreams Pay transactions.
                    </p>

                    <button
                      type="button"
                      onClick={openNewApplication}
                    >
                      Create Passport Application
                      <ArrowRight size={17} />
                    </button>
                  </div>

                  <div className="merchant-welcome-icon">
                    <ClipboardList size={76} strokeWidth={1.2} />
                  </div>
                </div>

                <div className="merchant-section-heading">
                  <div>
                    <h3>Quick Actions</h3>
                    <p>Choose what you want to do.</p>
                  </div>
                </div>

                <div className="merchant-quick-actions">
                  <button
                    type="button"
                    className="merchant-action-card"
                    onClick={openNewApplication}
                  >
                    <div className="merchant-action-icon blue">
                      <FilePlus2 size={24} />
                    </div>
                    <h4>New Passport Application</h4>
                    <p>
                      Register a new applicant or assist a walk-in customer.
                    </p>
                    <span>
                      Start application <ArrowRight size={15} />
                    </span>
                  </button>

                  <button
                    type="button"
                    className="merchant-action-card"
                    onClick={() => setActiveView("history")}
                  >
                    <div className="merchant-action-icon green">
                      <History size={24} />
                    </div>
                    <h4>Application History</h4>
                    <p>
                      Access the applications created through your account.
                    </p>
                    <span>
                      View history <ArrowRight size={15} />
                    </span>
                  </button>
                </div>

                <div className="merchant-information-panel">
                  <div className="merchant-information-icon">
                    <ShieldCheck size={23} />
                  </div>

                  <div>
                    <h4>Secure Assisted Payment Process</h4>
                    <p>
                      Always ensure that applicant information is accurate.
                      Applicants must personally authorize their payments.
                      Never request or enter a customer's PIN or OTP.
                    </p>
                  </div>
                </div>

              </section>
            )}

            {/* New Application */}
            {activeView === "new-application" && (
              <section className="merchant-application-section">
                <button type="button" className="merchant-back-link" onClick={handleBackToOverview}>
                  <ArrowLeft size={17} />
                  Back to Dashboard
                </button>

                {success ? (
                  <div className="merchant-success-card">
                    <div className="merchant-success-icon">
                      <CheckCircle2 size={42} />
                    </div>
                    <h3>Application Created Successfully!</h3>

                    <p>
                      The assisted passport application has been saved.
                      Keep the reference number for future tracking.
                    </p>

                    <div className="merchant-success-reference">
                      <span>APPLICATION REFERENCE</span>
                      <strong>{success.applicationReference}</strong>
                    </div>

                    <div className="merchant-success-details">
                      <div>
                        <span>Applicant</span>
                        <strong>{details.fullName}</strong>
                      </div>

                      <div>
                        <span>Passport Type</span>
                        <strong>
                          {success.passportType === "5-year"
                            ? "5-Year Passport"
                            : "10-Year Passport"}
                        </strong>
                      </div>

                      <div>
                        <span>Application Type</span>
                        <strong>
                          {success.applicationType === "fresh"
                            ? "Fresh Application"
                            : "Change of Data"}
                        </strong>
                      </div>

                      <div>
                        <span>Status</span>
                        <strong className="merchant-status-received">
                          {success.status.replaceAll("-", " ")}
                        </strong>
                      </div>
                    </div>

                    <div className="merchant-success-notice">
                      Application creation does not mean payment has
                      been completed. Payment will be handled in the
                      next stage of the workflow.
                    </div>

                    <button
                      type="button"
                      className="merchant-primary-button"
                      onClick={handleNewApplication}
                    >
                      Create Another Application
                    </button>

                    <button
                      type="button"
                      className="merchant-secondary-button"
                      onClick={handleBackToOverview}
                    >
                      Return to Dashboard
                    </button>
                  </div>
                ) : (
                  <div className="merchant-form-card">
                    <div className="merchant-form-heading">
                      <div>
                        <span>ASSISTED APPLICATION</span>
                        <h3>Applicant Information</h3>
                        <p>
                          Enter the applicant's information carefully.
                          Fields marked with * are required.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleReview}>

                      {/* Application selection */}
                      <div className="merchant-form-section">
                        <h4>Application Selection</h4>

                        <div className="row g-3">
                          <div className="col-md-6">
                            <label className="merchant-form-label">
                              Passport Type *
                            </label>

                            <select
                              className="form-select merchant-form-input"
                              value={passportType}
                              onChange={(event) =>
                                setPassportType(
                                  event.target.value as PassportType
                                )
                              }
                            >
                              <option value="5-year">
                                5-Year Passport
                              </option>
                              <option value="10-year">
                                10-Year Passport
                              </option>
                            </select>
                          </div>

                          <div className="col-md-6">
                            <label className="merchant-form-label">
                              Application Type *
                            </label>

                            <select
                              className="form-select merchant-form-input"
                              value={applicationType}
                              onChange={(event) => {
                                setApplicationType(
                                  event.target.value as ApplicationType
                                );
                                setShowReview(false);
                                setError("");
                              }}
                            >
                              <option value="fresh">
                                Fresh Application
                              </option>
                              <option value="change-of-data">
                                Change of Data
                              </option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Personal details */}
                      <div className="merchant-form-section">
                        <h4>Personal Details</h4>

                        <div className="row g-3">
                          <div className="col-12">
                            <label className="merchant-form-label">
                              Applicant Full Name *
                            </label>
                            <input
                              type="text"
                              className="form-control merchant-form-input"
                              placeholder="Enter applicant's full name"
                              value={details.fullName}
                              onChange={(event) =>
                                updateField("fullName", event.target.value)
                              }
                              minLength={2}
                              maxLength={100}
                              required
                            />
                          </div>

                          <div className="col-md-6">
                            <label className="merchant-form-label">
                              Date of Birth *
                            </label>
                            <input
                              type="date"
                              className="form-control merchant-form-input"
                              value={details.dateOfBirth}
                              max={new Date().toISOString().split("T")[0]}
                              onChange={(event) =>
                                updateField("dateOfBirth", event.target.value)
                              }
                              required
                            />
                          </div>

                          <div className="col-md-6">
                            <label className="merchant-form-label">
                              Gender *
                            </label>
                            <select
                              className="form-select merchant-form-input"
                              value={details.gender}
                              onChange={(event) =>
                                updateField("gender", event.target.value)
                              }
                              required
                            >
                              <option value="">Select gender</option>
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                            </select>
                          </div>

                          <div className="col-md-6">
                            <label className="merchant-form-label">
                              Nationality *
                            </label>
                            <input
                              type="text"
                              className="form-control merchant-form-input"
                              value={details.nationality}
                              onChange={(event) =>
                                updateField("nationality", event.target.value)
                              }
                              required
                            />
                          </div>

                          <div className="col-md-6">
                            <label className="merchant-form-label">
                              Place of Birth *
                            </label>
                            <input
                              type="text"
                              className="form-control merchant-form-input"
                              placeholder="Enter place of birth"
                              value={details.placeOfBirth}
                              onChange={(event) =>
                                updateField("placeOfBirth", event.target.value)
                              }
                              required
                            />
                          </div>

                          <div className="col-12">
                            <label className="merchant-form-label">
                              National Identification Number (NIN) *
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={11}
                              className="form-control merchant-form-input"
                              placeholder="Enter 11-digit NIN"
                              value={details.nin}
                              onChange={(event) =>
                                updateField(
                                  "nin",
                                  event.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 11)
                                )
                              }
                              required
                            />
                            <small className="merchant-field-hint">
                              NIN is encrypted before it is stored.
                            </small>
                          </div>
                        </div>
                      </div>

                      {/* Contact details */}
                      <div className="merchant-form-section">
                        <h4>Contact Information</h4>

                        <div className="row g-3">
                          <div className="col-md-6">
                            <label className="merchant-form-label">
                              Phone Number *
                            </label>
                            <input
                              type="tel"
                              className="form-control merchant-form-input"
                              placeholder="Applicant's phone number"
                              value={details.phone}
                              onChange={(event) =>
                                updateField("phone", event.target.value)
                              }
                              minLength={7}
                              maxLength={25}
                              required
                            />
                          </div>

                          <div className="col-md-6">
                            <label className="merchant-form-label">
                              Email Address *
                            </label>
                            <input
                              type="email"
                              className="form-control merchant-form-input"
                              placeholder="Applicant's email address"
                              value={details.email}
                              onChange={(event) =>
                                updateField("email", event.target.value)
                              }
                              required
                            />
                          </div>

                          <div className="col-12">
                            <label className="merchant-form-label">
                              Residential Address *
                            </label>
                            <textarea
                              className="form-control merchant-form-input"
                              rows={3}
                              placeholder="Enter applicant's residential address"
                              value={details.residentialAddress}
                              onChange={(event) =>
                                updateField(
                                  "residentialAddress",
                                  event.target.value
                                )
                              }
                              required
                            />
                          </div>
                        </div>
                      </div>

                      {/* Change of data */}
                      {isChangeOfData && (
                        <div className="merchant-form-section">
                          <h4>Existing Passport Information</h4>

                          <div className="row g-3">
                            <div className="col-12">
                              <label className="merchant-form-label">
                                Existing Passport Number *
                              </label>
                              <input
                                type="text"
                                className="form-control merchant-form-input"
                                value={details.passportNumber}
                                onChange={(event) =>
                                  updateField(
                                    "passportNumber",
                                    event.target.value
                                  )
                                }
                                required
                              />
                            </div>

                            <div className="col-md-6">
                              <label className="merchant-form-label">
                                Passport Issue Date
                              </label>
                              <input
                                type="date"
                                className="form-control merchant-form-input"
                                value={details.passportIssueDate}
                                onChange={(event) =>
                                  updateField(
                                    "passportIssueDate",
                                    event.target.value
                                  )
                                }
                              />
                            </div>

                            <div className="col-md-6">
                              <label className="merchant-form-label">
                                Passport Expiry Date
                              </label>
                              <input
                                type="date"
                                className="form-control merchant-form-input"
                                value={details.passportExpiryDate}
                                onChange={(event) =>
                                  updateField(
                                    "passportExpiryDate",
                                    event.target.value
                                  )
                                }
                              />
                            </div>

                            <div className="col-md-6">
                              <label className="merchant-form-label">
                                Information to Change *
                              </label>
                              <select
                                className="form-select merchant-form-input"
                                value={details.informationToChange}
                                onChange={(event) =>
                                  updateField(
                                    "informationToChange",
                                    event.target.value
                                  )
                                }
                                required
                              >
                                <option value="">Select information</option>
                                <option value="Name">Name</option>
                                <option value="Date of Birth">
                                  Date of Birth
                                </option>
                                <option value="Other">Other</option>
                              </select>
                            </div>

                            <div className="col-12">
                              <label className="merchant-form-label">
                                Correction Details *
                              </label>
                              <textarea
                                className="form-control merchant-form-input"
                                rows={3}
                                placeholder="Describe the correction required"
                                value={details.correctionDetails}
                                onChange={(event) =>
                                  updateField(
                                    "correctionDetails",
                                    event.target.value
                                  )
                                }
                                required
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Declaration */}
                      <div className="merchant-declaration">
                        <label>
                          <input
                            type="checkbox"
                            checked={declaration}
                            onChange={(event) => {
                              setDeclaration(event.target.checked);
                              setShowReview(false);
                            }}
                          />
                          <span>
                            I confirm that I have checked the applicant's
                            information and that it is accurate to the
                            best of my knowledge.
                          </span>
                        </label>
                      </div>

                      {error && (
                        <div className="merchant-error" role="alert">
                          {error}
                        </div>
                      )}

                      <button
                        type="submit"
                        className="merchant-primary-button"
                      >
                        Review Application
                        <ArrowRight size={17} />
                      </button>
                    </form>

                    {/* Review */}
                    {showReview && (
                      <div className="merchant-review-panel">
                        <div className="merchant-review-heading">
                          <ShieldCheck size={23} />
                          <h4>Review Applicant Information</h4>
                        </div>

                        <p>
                          Confirm these details before creating the
                          application.
                        </p>

                        <div className="merchant-review-row">
                          <span>Applicant Name</span>
                          <strong>{details.fullName}</strong>
                        </div>

                        <div className="merchant-review-row">
                          <span>Passport Type</span>
                          <strong>{passportType}</strong>
                        </div>

                        <div className="merchant-review-row">
                          <span>Application Type</span>
                          <strong>
                            {isChangeOfData
                              ? "Change of Data"
                              : "Fresh Application"}
                          </strong>
                        </div>

                        <div className="merchant-review-row">
                          <span>Phone Number</span>
                          <strong>{details.phone}</strong>
                        </div>

                        <div className="merchant-review-row">
                          <span>Email Address</span>
                          <strong>{details.email}</strong>
                        </div>

                        <div className="merchant-review-row">
                          <span>NIN</span>
                          <strong>••••••••{details.nin.slice(-3)}</strong>
                        </div>

                        <div className="merchant-review-actions">
                          <button
                            type="button"
                            className="merchant-secondary-button"
                            onClick={() => setShowReview(false)}
                            disabled={loading}
                          >
                            Edit Details
                          </button>

                          <button
                            type="button"
                            className="merchant-primary-button"
                            onClick={handleSubmitApplication}
                            disabled={loading}
                          >
                            {loading
                              ? "Creating Application..."
                              : "Confirm and Create Application"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Application History */}
            {activeView === "history" && (
              <section className="merchant-history-section">

                <div className="merchant-history-header">
                  <div>
                    <h3>Your Applications</h3>
                    <p>
                      View and track passport applications created through your merchant account.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="merchant-primary-button"
                    onClick={openNewApplication}
                  >
                    <FilePlus2 size={17} />
                    New Application
                  </button>
                </div>

                <div className="merchant-history-summary">
                  <div>
                    <span>Total Applications</span>
                    <strong>
                      {historyPagination.totalApplications}
                    </strong>
                  </div>

                  <div>
                    <span>Current Page</span>
                    <strong>
                      {historyPagination.totalPages > 0
                        ? `${historyPagination.currentPage} of ${historyPagination.totalPages}`
                        : "0"}
                    </strong>
                  </div>
                </div>

                {historyLoading ? (
                  <div className="merchant-history-message">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p>Loading your applications...</p>
                  </div>
                ) : historyError ? (
                  <div className="merchant-history-error" role="alert">
                    <p>{historyError}</p>

                    <button
                      type="button"
                      className="merchant-secondary-button"
                      onClick={() => fetchMerchantApplications(historyPage)}
                    >
                      Try Again
                    </button>
                  </div>
                ) : historyApplications.length === 0 ? (
                  <div className="merchant-history-empty">
                    <div className="merchant-placeholder-icon">
                      <History size={36} />
                    </div>

                    <h4>No Applications Yet</h4>

                    <p>
                      Applications you create through your merchant account
                      will appear here.
                    </p>

                    <button
                      type="button"
                      className="merchant-primary-button"
                      onClick={openNewApplication}
                    >
                      Create Your First Application
                      <ArrowRight size={17} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="merchant-history-table-wrapper">
                      <table className="merchant-history-table">
                        <thead>
                          <tr>
                            <th>Application Reference</th>
                            <th>Applicant</th>
                            <th>Passport Type</th>
                            <th>Application Type</th>
                            <th>Status</th>
                            <th>Date Created</th>
                          </tr>
                        </thead>

                        <tbody>
                          {historyApplications.map((application) => (
                            <tr key={application.id}>
                              <td>
                                <button
                                  type="button"
                                  className="merchant-history-reference-button"
                                  onClick={() => fetchMerchantApplicationDetails(application.id)}>
                                  {application.applicationReference}
                                </button>
                              </td>

                              <td>{application.applicantName}</td>

                              <td>
                                {application.passportType === "5-year"
                                  ? "5-Year"
                                  : "10-Year"}
                              </td>

                              <td>
                                {application.applicationType === "fresh"
                                  ? "Fresh"
                                  : "Change of Data"}
                              </td>

                              <td>
                                <span
                                  className={`merchant-history-status status-${application.status}`}
                                >
                                  {application.status.replaceAll("-", " ")}
                                </span>
                              </td>

                              <td>
                                {new Date(application.createdAt).toLocaleDateString(
                                  "en-NG",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="merchant-history-pagination">
                      <span>
                        Showing {historyApplications.length} of{" "}
                        {historyPagination.totalApplications} applications
                      </span>

                      <div>
                        <button
                          type="button"
                          className="merchant-secondary-button"
                          disabled={
                            historyLoading ||
                            historyPagination.currentPage <= 1
                          }
                          onClick={() =>
                            setHistoryPage((previous) =>
                              Math.max(1, previous - 1)
                            )
                          }
                        >
                          Previous
                        </button>

                        <button
                          type="button"
                          className="merchant-secondary-button"
                          disabled={
                            historyLoading || historyPagination.currentPage >= historyPagination.totalPages
                          }
                          onClick={() => setHistoryPage((previous) => previous + 1)}>
                          Next
                        </button>
                      </div>
                    </div>
                  </>
                )}

              </section>
            )}

            {/* Application Details */}
            {activeView === "application-details" && (
              <section className="merchant-details-section">
                <button
                  type="button"
                  className="merchant-back-link"
                  onClick={backToApplicationHistory}
                >
                  <ArrowLeft size={17} />
                  Back to Application History
                </button>

                {detailsLoading ? (
                  <div className="merchant-history-message">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p>Loading application details...</p>
                  </div>
                ) : detailsError ? (
                  <div className="merchant-history-error" role="alert">
                    <p>{detailsError}</p>

                    <button
                      type="button"
                      className="merchant-secondary-button"
                      onClick={backToApplicationHistory}
                    >
                      Return to Application History
                    </button>
                  </div>
                ) : selectedApplication ? (
                  <>
                    <div className="merchant-details-banner">
                      <div>
                        <span>APPLICATION REFERENCE</span>
                        <h3>{selectedApplication.applicationReference}</h3>
                        <p>
                          Created on{" "}
                          {new Date(
                            selectedApplication.createdAt
                          ).toLocaleDateString("en-NG", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </div>

                      <span
                        className={`merchant-history-status status-${selectedApplication.status}`}
                      >
                        {selectedApplication.status.replaceAll("-", " ")}
                      </span>
                    </div>

                    <div className="merchant-details-card">
                      <div className="merchant-details-card-heading">
                        <h3>Application Information</h3>
                      </div>

                      <div className="merchant-details-grid">
                        <div>
                          <span>Service</span>
                          <strong>Nigerian International Passport</strong>
                        </div>

                        <div>
                          <span>Passport Type</span>
                          <strong>
                            {selectedApplication.passportType === "5-year"
                              ? "5-Year Passport"
                              : "10-Year Passport"}
                          </strong>
                        </div>

                        <div>
                          <span>Application Type</span>
                          <strong>
                            {selectedApplication.applicationType === "fresh"
                              ? "Fresh Application"
                              : "Change of Data"}
                          </strong>
                        </div>

                        <div>
                          <span>Created On</span>
                          <strong>
                            {new Date(
                              selectedApplication.createdAt
                            ).toLocaleString("en-NG")}
                          </strong>
                        </div>

                        <div>
                          <span>Last Updated</span>
                          <strong>
                            {new Date(
                              selectedApplication.updatedAt
                            ).toLocaleString("en-NG")}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="merchant-details-card">
                      <div className="merchant-details-card-heading">
                        <h3>Applicant Personal Information</h3>
                      </div>

                      <div className="merchant-details-grid">
                        <div>
                          <span>Full Name</span>
                          <strong>
                            {selectedApplication.personalDetails.fullName}
                          </strong>
                        </div>

                        <div>
                          <span>Date of Birth</span>
                          <strong>
                            {new Date(
                              selectedApplication.personalDetails.dateOfBirth
                            ).toLocaleDateString("en-NG", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })}
                          </strong>
                        </div>

                        <div>
                          <span>Gender</span>
                          <strong>
                            {selectedApplication.personalDetails.gender}
                          </strong>
                        </div>

                        <div>
                          <span>Nationality</span>
                          <strong>
                            {selectedApplication.personalDetails.nationality}
                          </strong>
                        </div>

                        <div>
                          <span>Place of Birth</span>
                          <strong>
                            {selectedApplication.personalDetails.placeOfBirth}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="merchant-details-card">
                      <div className="merchant-details-card-heading">
                        <h3>Contact Information</h3>
                      </div>

                      <div className="merchant-details-grid">
                        <div>
                          <span>Phone Number</span>
                          <strong>
                            {selectedApplication.personalDetails.phone}
                          </strong>
                        </div>

                        <div>
                          <span>Email Address</span>
                          <strong>
                            {selectedApplication.personalDetails.email}
                          </strong>
                        </div>

                        <div className="merchant-details-full-width">
                          <span>Residential Address</span>
                          <strong>
                            {selectedApplication.personalDetails.residentialAddress}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {selectedApplication.applicationType === "change-of-data" && (
                      <div className="merchant-details-card">
                        <div className="merchant-details-card-heading">
                          <h3>Existing Passport and Correction Information</h3>
                        </div>

                        <div className="merchant-details-grid">
                          <div>
                            <span>Information to Change</span>
                            <strong>
                              {selectedApplication.personalDetails.informationToChange || "Not provided"}
                            </strong>
                          </div>

                          <div>
                            <span>Passport Issue Date</span>
                            <strong>
                              {selectedApplication.personalDetails.passportIssueDate
                                ? new Date(
                                    selectedApplication.personalDetails.passportIssueDate
                                  ).toLocaleDateString("en-NG")
                                : "Not provided"}
                            </strong>
                          </div>

                          <div>
                            <span>Passport Expiry Date</span>
                            <strong>
                              {selectedApplication.personalDetails.passportExpiryDate
                                ? new Date(
                                    selectedApplication.personalDetails.passportExpiryDate
                                  ).toLocaleDateString("en-NG")
                                : "Not provided"}
                            </strong>
                          </div>

                          <div className="merchant-details-full-width">
                            <span>Correction Details</span>
                            <strong>
                              {selectedApplication.personalDetails.correctionDetails || "Not provided"}
                            </strong>
                          </div>
                        </div>

                        <div className="merchant-details-security-note">
                          Existing passport number is protected and is not displayed here.
                        </div>
                      </div>
                    )}

                    <MerchantPaymentPanel
                      applicationId={selectedApplication.id}
                      applicationReference={selectedApplication.applicationReference}
                      applicationStatus={selectedApplication.status}
                      payments={selectedApplication.payments || []}
                      applicant={{
                        fullName: selectedApplication.personalDetails.fullName,
                        email: selectedApplication.personalDetails.email,
                      }}
                      onPaymentUpdated={(payment, applicationStatus) => {
                        setSelectedApplication((previous) => {
                          if (!previous) return previous;

                          return {
                            ...previous,
                            status: applicationStatus,
                            updatedAt: new Date().toISOString(),
                            payments: [
                              payment,
                              ...(previous.payments || []).filter(
                                (item) => item.paymentId !== payment.paymentId
                              ),
                            ],
                          };
                        });
                      }}
                    />

                    <div className="merchant-details-security-note">
                      <ShieldCheck size={19} />
                      Sensitive identification information is protected and is not
                      displayed on this screen.
                    </div>

                    <div className="merchant-details-footer">
                      <button
                        type="button"
                        className="merchant-secondary-button"
                        onClick={backToApplicationHistory}
                      >
                        <ArrowLeft size={16} />
                        Back to Application History
                      </button>
                    </div>
                  </>
                ) : null}
              </section>
            )}

          </main>
        </div>
      </div>
    </div>
  );
};

export default MerchantDashboard;
