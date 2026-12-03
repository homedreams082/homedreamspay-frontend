
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  CalendarDays,
  RefreshCw,
  ArrowRight,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";

import "./Applications.css";

interface Application {
  _id: string;
  applicationReference: string;
  service: string;
  passportType: "5-year" | "10-year";
  applicationType: "fresh" | "change-of-data";
  status:
    | "received"
    | "under-review"
    | "awaiting-payment"
    | "payment-pending"
    | "processing"
    | "completed"
    | "rejected"
    | "cancelled";
  createdAt: string;
  updatedAt: string;
}

interface ApplicationsResponse {
  success: boolean;
  count: number;
  applications: Application[];
}

const statusLabels: Record<Application["status"], string> = {
  received: "Received",
  "under-review": "Under Review",
  "awaiting-payment": "Awaiting Payment",
  "payment-pending": "Payment Pending",
  processing: "Processing",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

// Fetch customer applications
const getApplications = async (token: string) => {
  const response = await apiRequest<ApplicationsResponse>(
    "/applications/my-applications",
    {
      method: "GET",
      token,
    }
  );

  if (!response.success) {
    throw new Error(
      "Unable to retrieve your applications."
    );
  }

  return response;
};

const Applications = () => {
  const { token } = useAuth();

  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Load applications
  const loadApplications = useCallback(async () => {
    if (!token) return;

    try {
      const response = await getApplications(token);

      setApplications(response.applications || []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your applications. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  // Initial applications request
  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    const fetchApplications = async () => {
      try {
        const response = await getApplications(token);

        if (!isMounted) return;

        setApplications(response.applications || []);
        setError("");
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your applications. Please try again."
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void fetchApplications();

    return () => {
      isMounted = false;
    };
  }, [token]);

  // Refresh applications manually
  const handleRefresh = () => {
    setIsLoading(true);
    setError("");

    void loadApplications();
  };

  // Format application dates safely
  const formatDate = (date: string) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Application status styling
  const getStatusClass = (status: Application["status"]) => {
    if (status === "completed") {
      return "status-completed";
    }

    if (status === "rejected" || status === "cancelled") {
      return "status-rejected";
    }

    if (
      status === "awaiting-payment" ||
      status === "payment-pending"
    ) {
      return "status-payment";
    }

    if (
      status === "processing" ||
      status === "under-review"
    ) {
      return "status-processing";
    }

    return "status-received";
  };

  return (
    <div className="applications-page">

      {/* Page Header */}
      <section className="applications-header">
        <div className="container">
          <div className="applications-header-content">

            <div>
              <span className="applications-eyebrow">
                CUSTOMER DASHBOARD
              </span>

              <h1>My Applications</h1>

              <p>
                View and track the progress of your submitted
                passport applications.
              </p>
            </div>

            <Link
              to="/services"
              className="applications-new-button"
            >
              Apply for a Service
              <ArrowRight size={18} />
            </Link>

          </div>
        </div>
      </section>

      {/* Applications Content */}
      <section className="applications-content">
        <div className="container">

          {/* Applications Summary */}
          <div className="applications-summary">

            <div className="applications-summary-icon">
              <FileText size={25} />
            </div>

            <div>
              <span>Total Applications</span>

              <h2>
                {isLoading ? "--" : applications.length}
              </h2>
            </div>

            <button
              type="button"
              className="applications-refresh"
              onClick={handleRefresh}
              disabled={isLoading || !token}
            >
              <RefreshCw
                size={17}
                className={
                  isLoading ? "refresh-spinning" : ""
                }
              />

              Refresh
            </button>

          </div>

          {/* No Authentication */}
          {!token ? (

            <div className="applications-state applications-error">
              <AlertCircle size={38} />

              <h3>Session unavailable</h3>

              <p>
                Please log in again to view your applications.
              </p>

              <Link
                to="/login"
                className="applications-retry-button"
              >
                Log In
              </Link>
            </div>

          ) : isLoading ? (

            /* Loading State */
            <div className="applications-state">
              <div className="applications-spinner"></div>

              <h3>Loading your applications</h3>

              <p>
                Please wait while we retrieve your records.
              </p>
            </div>

          ) : error ? (

            /* Error State */
            <div className="applications-state applications-error">
              <AlertCircle size={38} />

              <h3>Unable to load applications</h3>

              <p>{error}</p>

              <button
                type="button"
                onClick={handleRefresh}
                className="applications-retry-button"
                disabled={isLoading}
              >
                Try Again
              </button>
            </div>

          ) : applications.length === 0 ? (

            /* Empty State */
            <div className="applications-state">

              <div className="applications-empty-icon">
                <FileText size={38} />
              </div>

              <h3>No applications yet</h3>

              <p>
                You haven't submitted any applications. Start
                your first application to see it here.
              </p>

              <Link
                to="/services"
                className="applications-retry-button"
              >
                Explore Services
                <ArrowRight size={17} />
              </Link>

            </div>

          ) : (

            /* Applications List */
            <div className="applications-list">

              {applications.map((application) => (

                <article
                  className="application-card"
                  key={application._id}
                >

                  {/* Card Top */}
                  <div className="application-card-top">

                    <div className="application-card-icon">
                      <FileText size={25} />
                    </div>

                    <span
                      className={`application-status ${getStatusClass(
                        application.status
                      )}`}
                    >

                      {application.status === "completed" ? (
                        <CheckCircle2 size={15} />
                      ) : (
                        <Clock3 size={15} />
                      )}

                      {statusLabels[application.status]}

                    </span>

                  </div>

                  {/* Application Title */}
                  <h3>Nigerian International Passport</h3>

                  {/* Reference Number */}
                  <div className="application-reference">

                    <span>Application Reference</span>

                    <strong>
                      {application.applicationReference}
                    </strong>

                  </div>

                  {/* Application Information */}
                  <div className="application-details">

                    <div>
                      <span>Passport Type</span>

                      <strong>
                        {application.passportType === "5-year"
                          ? "5-Year Passport"
                          : "10-Year Passport"}
                      </strong>
                    </div>

                    <div>
                      <span>Application Type</span>

                      <strong>
                        {application.applicationType === "fresh"
                          ? "Fresh Application"
                          : "Change of Data"}
                      </strong>
                    </div>

                    <div>
                      <span>Submission Date</span>

                      <strong>
                        <CalendarDays size={15} />

                        {formatDate(application.createdAt)}
                      </strong>
                    </div>

                  </div>

                  {/* View Application Details */}
                  <Link
                    to={`/applications/${application._id}`}
                    className="application-view-details"
                  >
                    View Application Details

                    <ArrowRight size={17} />
                  </Link>

                </article>

              ))}

            </div>

          )}

        </div>
      </section>

    </div>
  );
};

export default Applications;
