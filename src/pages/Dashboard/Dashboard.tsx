
import { useCallback, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserRound, FileText, CreditCard, ShieldCheck, ArrowRight, LogOut, Clock3, CheckCircle2, XCircle, RefreshCw, AlertCircle } from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";
import "./Dashboard.css";

interface PassportApplication {
  _id: string;
  applicationReference: string;
  service: string;
  passportType: string;
  applicationType: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

interface ApplicationsResponse {
  success: boolean;
  count: number;
  applications: PassportApplication[];
}

const pendingStatuses = [
  "received",
  "under-review",
  "awaiting-payment",
  "payment-pending",
  "processing",
];

const formatStatus = (status: string) => {
  return status
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatApplicationType = (type: string) => {
  if (type === "fresh") return "Fresh Application";
  if (type === "change-of-data") return "Change of Data";

  return formatStatus(type);
};

const formatPassportType = (type: string) => {
  if (type === "5-year") return "5-Year Passport";
  if (type === "10-year") return "10-Year Passport";

  return type;
};

const formatDate = (date: string) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [applications, setApplications] = useState<
    PassportApplication[]
  >([]);

  const [isLoadingApplications, setIsLoadingApplications] =
    useState(true);

  const [applicationError, setApplicationError] = useState("");

  // Load applications for manual refresh
  const loadApplications = useCallback(async () => {
    try {
      const response =
        await apiRequest<ApplicationsResponse>(
          "/applications/my-applications",
          {
            method: "GET",
          }
        );

      if (!response.success) {
        throw new Error(
          "Unable to retrieve your applications."
        );
      }

      setApplications(response.applications || []);
      setApplicationError("");
    } catch (error) {
      setApplicationError(
        error instanceof Error
          ? error.message
          : "Unable to load your applications. Please try again."
      );
    } finally {
      setIsLoadingApplications(false);
    }
  }, []);

  // Initial applications request
  useEffect(() => {
    let isMounted = true;

    const fetchApplications = async () => {
      try {
        const response =
          await apiRequest<ApplicationsResponse>(
            "/applications/my-applications",
            {
              method: "GET",
            }
          );

        if (!isMounted) return;

        if (!response.success) {
          throw new Error(
            "Unable to retrieve your applications."
          );
        }

        setApplications(response.applications || []);
        setApplicationError("");
      } catch (error) {
        if (!isMounted) return;

        setApplicationError(
          error instanceof Error
            ? error.message
            : "Unable to load your applications. Please try again."
        );
      } finally {
        if (isMounted) {
          setIsLoadingApplications(false);
        }
      }
    };

    void fetchApplications();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refresh applications manually
  const handleRefreshApplications = () => {
    setIsLoadingApplications(true);
    void loadApplications();
  };

  // Logout
  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  // Application statistics
  const totalApplications = applications.length;

  const pendingApplications = applications.filter(
    (application) =>
      pendingStatuses.includes(application.status)
  ).length;

  const completedApplications = applications.filter(
    (application) => application.status === "completed"
  ).length;

  const rejectedApplications = applications.filter(
    (application) => application.status === "rejected"
  ).length;

  const recentApplications = applications.slice(0, 5);

  // Application status styling
  const getStatusClass = (status: string) => {
    switch (status) {
      case "completed":
        return "completed";

      case "rejected":
        return "rejected";

      case "cancelled":
        return "cancelled";

      case "processing":
        return "processing";

      case "awaiting-payment":
      case "payment-pending":
        return "awaiting-payment";

      default:
        return "pending";
    }
  };

  return (
    <section className="dashboard-section">
      <div className="container">

        {/* Dashboard welcome */}
        <div className="dashboard-welcome">
          <div>
            <span className="dashboard-label">
              CUSTOMER DASHBOARD
            </span>

            <h1>
              Welcome, {user?.fullName?.split(" ")[0] || "Customer"}!
            </h1>

            <p>
              Manage your services, applications and payments
              from one convenient place.
            </p>
          </div>

          <button
            type="button"
            className="dashboard-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>

        {/* Customer profile */}
        <div className="dashboard-profile">
          <div className="dashboard-profile-icon">
            <UserRound size={27} />
          </div>

          <div className="dashboard-profile-details">
            <h3>{user?.fullName}</h3>
            <p>{user?.email}</p>
          </div>

          <div className="dashboard-account-status">
            <ShieldCheck size={16} />

            <span>
              {user?.accountStatus === "active"
                ? "Active account"
                : user?.accountStatus}
            </span>
          </div>
        </div>

        {/* Application statistics */}
        <div className="dashboard-section-heading">
          <div>
            <h2>Application overview</h2>
            <p>Track the progress of your applications.</p>
          </div>

          <button
            type="button"
            className="dashboard-refresh-btn"
            onClick={handleRefreshApplications}
            disabled={isLoadingApplications}
          >
            <RefreshCw
              size={15}
              className={
                isLoadingApplications
                  ? "dashboard-spinning"
                  : ""
              }
            />
            Refresh
          </button>
        </div>

        {/* Application error */}
        {applicationError && (
          <div className="dashboard-error">
            <AlertCircle size={19} />

            <span>{applicationError}</span>

            <button
              type="button"
              onClick={handleRefreshApplications}
              disabled={isLoadingApplications}
            >
              Try again
            </button>
          </div>
        )}

        {/* Statistics cards */}
        <div className="row g-4 dashboard-statistics">

          <div className="col-6 col-lg-3">
            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon blue">
                <FileText size={23} />
              </div>

              <div className="dashboard-stat-content">
                <span>Total applications</span>

                <h3>
                  {isLoadingApplications
                    ? "--"
                    : totalApplications}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-6 col-lg-3">
            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon orange">
                <Clock3 size={23} />
              </div>

              <div className="dashboard-stat-content">
                <span>Pending</span>

                <h3>
                  {isLoadingApplications
                    ? "--"
                    : pendingApplications}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-6 col-lg-3">
            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon green">
                <CheckCircle2 size={23} />
              </div>

              <div className="dashboard-stat-content">
                <span>Completed</span>

                <h3>
                  {isLoadingApplications
                    ? "--"
                    : completedApplications}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-6 col-lg-3">
            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon red">
                <XCircle size={23} />
              </div>

              <div className="dashboard-stat-content">
                <span>Rejected</span>

                <h3>
                  {isLoadingApplications
                    ? "--"
                    : rejectedApplications}
                </h3>
              </div>
            </div>
          </div>

        </div>

        {/* Recent applications heading */}
        <div className="dashboard-section-heading dashboard-recent-heading">
          <div>
            <h2>Recent applications</h2>
            <p>Your latest submitted applications.</p>
          </div>

          <Link
            to="/applications"
            className="dashboard-view-all"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {/* Recent applications card */}
        <div className="dashboard-recent-card">

          {isLoadingApplications ? (
            <div className="dashboard-empty-state">
              <div
                className="spinner-border text-primary"
                role="status"
              >
                <span className="visually-hidden">
                  Loading applications...
                </span>
              </div>

              <p>Loading your applications...</p>
            </div>
          ) : applicationError ? (
            <div className="dashboard-empty-state">
              <AlertCircle size={30} />
              <p>Applications could not be loaded.</p>
            </div>
          ) : recentApplications.length === 0 ? (
            <div className="dashboard-empty-state">
              <FileText size={35} />

              <h4>No applications yet</h4>

              <p>
                You have not submitted any applications. Explore
                our available services to get started.
              </p>

              <Link
                to="/services"
                className="dashboard-empty-link"
              >
                Explore services <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="dashboard-application-list">
              {recentApplications.map((application) => (
                <div
                  className="dashboard-application-item"
                  key={application._id}
                >
                  <div className="dashboard-application-icon">
                    <FileText size={21} />
                  </div>

                  <div className="dashboard-application-details">
                    <h4>
                      {application.applicationReference}
                    </h4>

                    <p>
                      Nigerian Passport ·{" "}
                      {formatPassportType(
                        application.passportType
                      )}
                    </p>

                    <span>
                      {formatApplicationType(
                        application.applicationType
                      )}
                      {" · "}
                      {formatDate(application.createdAt)}
                    </span>
                  </div>

                  <span
                    className={`dashboard-application-status ${getStatusClass(
                      application.status
                    )}`}
                  >
                    {formatStatus(application.status)}
                  </span>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Quick access heading */}
        <div className="dashboard-section-heading dashboard-quick-heading">
          <div>
            <h2>Quick access</h2>
            <p>Choose what you would like to do.</p>
          </div>
        </div>

        {/* Quick access cards */}
        <div className="row g-4">

          <div className="col-md-6 col-lg-4">
            <Link
              to="/services"
              className="dashboard-action-card"
            >
              <div className="dashboard-action-icon green">
                <FileText size={25} />
              </div>

              <h3>Available services</h3>

              <p>
                Explore government and other available services.
              </p>

              <span className="dashboard-card-link">
                Explore services <ArrowRight size={16} />
              </span>
            </Link>
          </div>

          <div className="col-md-6 col-lg-4">
            <Link
              to="/applications"
              className="dashboard-action-card"
            >
              <div className="dashboard-action-icon blue">
                <Clock3 size={25} />
              </div>

              <h3>My applications</h3>

              <p>
                View and track the status of your applications.
              </p>

              <span className="dashboard-card-link">
                View applications <ArrowRight size={16} />
              </span>
            </Link>
          </div>

          <div className="col-md-6 col-lg-4">
            <Link
              to="/payments"
              className="dashboard-action-card"
            >
              <div className="dashboard-action-icon purple">
                <CreditCard size={25} />
              </div>

              <h3>Payment history</h3>

              <p>
                Review your payment records and transactions.
              </p>

              <span className="dashboard-card-link">
                View payments <ArrowRight size={16} />
              </span>
            </Link>
          </div>

        </div>

        {/* Security notice */}
        <div className="dashboard-notice">
          <ShieldCheck size={22} />

          <div>
            <h4>Your account security matters</h4>

            <p>
              Never share your password, payment PIN or one-time
              verification codes with anyone.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Dashboard;
