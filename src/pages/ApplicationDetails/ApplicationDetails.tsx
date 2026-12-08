import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";
import "./ApplicationDetails.css";
import PaymentReceipt from "./PaymentReceipt";
import PaymentCheckout from "./PaymentCheckout";

interface Application {
  _id: string;
  applicationReference: string;
  service: string;
  passportType: string;
  applicationType: string;
  personalDetails: {
    fullName: string;
    dateOfBirth: string;
    gender: string;
    nationality: string;
    placeOfBirth: string;
    phone: string;
    email: string;
    residentialAddress: string;
    nin?: string | null;
    passportNumber?: string | null;
    passportIssueDate?: string | null;
    passportExpiryDate?: string | null;
    informationToChange?: string | null;
    correctionDetails?: string | null;
  };
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface ApplicationResponse {
  success: boolean;
  application: Application;
}

interface Payment {
  paymentId: string;
  transactionReference: string;
  passportFee: number;
  serviceCharge: number;
  totalAmount: number;
  amountInNaira: number;
  currency: string;
  status: string;
  gateway: string;
  paymentMethod: string | null;
  paidAt: string | null;
  createdAt: string;
  checkoutUrl?: string | null;
}

interface PaymentHistoryResponse {
  success: boolean;
  applicationReference: string;
  count: number;
  payments: Payment[];
}

const statusLabels: Record<string, string> = {
  received: "Application Received",
  "under-review": "Under Review",
  "awaiting-payment": "Awaiting Payment",
  "payment-pending": "Payment Pending",
  processing: "Processing",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const progressSteps = [
  { status: "received", label: "Received" },
  { status: "under-review", label: "Review" },
  { status: "awaiting-payment", label: "Payment" },
  { status: "processing", label: "Processing" },
  { status: "completed", label: "Completed" },
];

const statusProgress: Record<string, number> = {
  received: 0,
  "under-review": 1,
  "awaiting-payment": 2,
  "payment-pending": 2,
  processing: 3,
  completed: 4,
};

const paymentStatusLabels: Record<string, string> = {
  initiated: "Initiated",
  pending: "Pending",
  successful: "Successful",
  failed: "Failed",
  cancelled: "Cancelled",
};

const ApplicationDetails = () => {
  const { applicationId } = useParams();
  const { token } = useAuth();

  const [application, setApplication] = useState<Application | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isPaymentsLoading, setIsPaymentsLoading] = useState(true);

  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<Payment | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchDetails = async () => {
      if (!applicationId || !token) {
        if (isMounted) {
          setError("Unable to identify this application.");
          setIsLoading(false);
          setIsPaymentsLoading(false);
        }
        return;
      }

      // Fetch application information.
      const applicationRequest = apiRequest<ApplicationResponse>(
        `/applications/${applicationId}`,
        { token }
      );

      // Fetch payment history independently.
      const paymentsRequest = apiRequest<PaymentHistoryResponse>(
        `/payments/application/${applicationId}`,
        { token }
      );

      try {
        const response = await applicationRequest;
        if (isMounted) {
          setApplication(response.application);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError( err instanceof Error ? err.message : "Unable to retrieve application details." );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
      try {
        const response = await paymentsRequest;
        if (isMounted) {
          setPayments(response.payments || []);
          setPaymentError("");
        }
      } catch (err) {
        if (isMounted) {
          setPaymentError(
            err instanceof Error ? err.message : "Unable to retrieve payment history."
          );
        }
      } finally {
        if (isMounted) {
          setIsPaymentsLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [applicationId, token]);

  const handlePaymentUpdated = ( updatedPayment: Payment, updatedApplicationStatus: string ) => {
    setPayments((previousPayments) => {
      const exists = previousPayments.some(
        (payment) => payment.paymentId === updatedPayment.paymentId
      );

      if (exists) {
        return previousPayments.map((payment) =>
          payment.paymentId === updatedPayment.paymentId ? updatedPayment : payment
        );
      }
      return [updatedPayment, ...previousPayments];
    });
    setApplication((previousApplication) =>
      previousApplication ? { ...previousApplication, status: updatedApplicationStatus, updatedAt: new Date().toISOString(), } : previousApplication
    );
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "Not provided";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return "Not provided";
    }

    return parsedDate.toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (date?: string | null) => {
    if (!date) return "Not available";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatValue = (value?: string | null) =>
    value?.trim() || "Not provided";

  const formatMoney = (amountInKobo: number, currency = "NGN") => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountInKobo / 100);
  };

  const getPaymentStatusLabel = (status: string) =>
    paymentStatusLabels[status] || status;

  const getPaymentStatusClass = (status: string) =>
    `payment-status payment-status-${status}`;

  const getPaymentMethodLabel = (method: string | null) => {
    if (!method) return "Not available";

    const labels: Record<string, string> = {
      transfer: "Bank Transfer",
      card: "Card",
      ussd: "USSD",
      wallet: "Wallet",
    };

    return labels[method] || method;
  };

  const getGatewayLabel = (gateway: string) => {
    if (gateway === "demo") return "Demo Payment";
    if (gateway === "flutterwave") return "Flutterwave";

    return gateway;
  };

  if (isLoading) {
    return (
      <div className="application-details-page">
        <div className="application-details-message">
          <div className="details-loading-spinner"></div>
          <p>Loading application details...</p>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="application-details-page">
        <div className="application-details-message error">
          <h3>Unable to load application</h3>
          <p>{error || "Application not found."}</p>

          <Link to="/applications" className="details-back-link">
            Back to My Applications
          </Link>
        </div>
      </div>
    );
  }

  const { personalDetails } = application;

  const isTerminalStatus = ["rejected", "cancelled"].includes(
    application.status
  );

  const currentProgress = statusProgress[application.status] ?? -1;

  return (
    <div className="application-details-page">
      <div className="application-details-container">
        <Link to="/applications" className="details-back-link">
          ← Back to My Applications
        </Link>

        {/* Page heading */}
        <div className="details-heading">
          <div>
            <span className="details-eyebrow">APPLICATION DETAILS</span>
            <h1>Track Your Application</h1>
            <p>
              View your passport application information and current progress.
            </p>
          </div>

          <span className={`details-status status-${application.status}`}>
            {statusLabels[application.status] || application.status}
          </span>
        </div>

        {/* Application reference */}
        <section className="details-reference-card">
          <div>
            <span>Application Reference</span>
            <h2>{application.applicationReference}</h2>
          </div>

          <div>
            <span>Date Submitted</span>
            <strong>{formatDate(application.createdAt)}</strong>
          </div>
        </section>

        {/* Application information */}
        <section className="details-section">
          <div className="details-section-heading">
            <h2>Application Information</h2>
            <p>Details about your passport application.</p>
          </div>

          <div className="details-grid">
            <div className="details-field">
              <span>Service</span>
              <strong>
                {application.service === "nigerian-passport"
                  ? "Nigerian International Passport"
                  : application.service}
              </strong>
            </div>

            <div className="details-field">
              <span>Passport Validity</span>
              <strong>
                {application.passportType === "10-year"
                  ? "10 Years"
                  : "5 Years"}
              </strong>
            </div>

            <div className="details-field">
              <span>Application Type</span>
              <strong>
                {application.applicationType === "fresh"
                  ? "Fresh Application"
                  : "Change of Data"}
              </strong>
            </div>

            <div className="details-field">
              <span>Last Updated</span>
              <strong>{formatDate(application.updatedAt)}</strong>
            </div>
          </div>
        </section>

        {/* Applicant information */}
        <section className="details-section">
          <div className="details-section-heading">
            <h2>Applicant Information</h2>
            <p>Your personal information submitted with this application.</p>
          </div>

          <div className="details-grid">
            <div className="details-field">
              <span>Full Name</span>
              <strong>{personalDetails.fullName}</strong>
            </div>

            <div className="details-field">
              <span>Date of Birth</span>
              <strong>{formatDate(personalDetails.dateOfBirth)}</strong>
            </div>

            <div className="details-field">
              <span>Gender</span>
              <strong>{personalDetails.gender}</strong>
            </div>

            <div className="details-field">
              <span>Nationality</span>
              <strong>{personalDetails.nationality}</strong>
            </div>

            <div className="details-field">
              <span>Place of Birth</span>
              <strong>{personalDetails.placeOfBirth}</strong>
            </div>

            <div className="details-field">
              <span>Phone Number</span>
              <strong>{personalDetails.phone}</strong>
            </div>

            <div className="details-field">
              <span>Email Address</span>
              <strong>{personalDetails.email}</strong>
            </div>

            <div className="details-field details-field-full">
              <span>Residential Address</span>
              <strong>{personalDetails.residentialAddress}</strong>
            </div>
          </div>
        </section>

        {/* Identity information */}
        <section className="details-section">
          <div className="details-section-heading">
            <h2>Identity Information</h2>
            <p>
              Sensitive identification numbers are masked for your security.
            </p>
          </div>

          <div className="details-grid">
            <div className="details-field">
              <span>National Identification Number (NIN)</span>
              <strong className="details-masked-value">
                {formatValue(personalDetails.nin)}
              </strong>
            </div>

            {application.applicationType === "change-of-data" && (
              <div className="details-field">
                <span>Existing Passport Number</span>
                <strong className="details-masked-value">
                  {formatValue(personalDetails.passportNumber)}
                </strong>
              </div>
            )}
          </div>
        </section>

        {/* Passport information */}
        <section className="details-section">
          <div className="details-section-heading">
            <h2>Passport Information</h2>
            <p>Passport information associated with your application.</p>
          </div>

          <div className="details-grid">
            <div className="details-field">
              <span>Passport Issue Date</span>
              <strong>
                {formatDate(personalDetails.passportIssueDate)}
              </strong>
            </div>

            <div className="details-field">
              <span>Passport Expiry Date</span>
              <strong>
                {formatDate(personalDetails.passportExpiryDate)}
              </strong>
            </div>
          </div>
        </section>

        {/* Change of data */}
        {application.applicationType === "change-of-data" && (
          <section className="details-section">
            <div className="details-section-heading">
              <h2>Correction Information</h2>
              <p>Information provided for your requested correction.</p>
            </div>

            <div className="details-grid">
              <div className="details-field">
                <span>Information to Change</span>
                <strong>
                  {formatValue(personalDetails.informationToChange)}
                </strong>
              </div>

              <div className="details-field details-field-full">
                <span>Correction Details</span>
                <strong>
                  {formatValue(personalDetails.correctionDetails)}
                </strong>
              </div>
            </div>
          </section>
        )}

        {/* Application progress */}
        <section className="details-section tracking-section">
          <div className="details-section-heading">
            <h2>Application Progress</h2>
            <p>Follow the progress of your passport application.</p>
          </div>

          {isTerminalStatus ? (
            <div
              className={`tracking-current-status terminal-${application.status}`}
            >
              <span className="tracking-indicator"></span>

              <div>
                <strong>{statusLabels[application.status]}</strong>

                <p>
                  {application.status === "rejected"
                    ? "Your application has been rejected. Please contact support for further information."
                    : "This application has been cancelled."}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="details-progress-track">
                {progressSteps.map((step, index) => {
                  const isComplete = index < currentProgress;
                  const isCurrent = index === currentProgress;

                  return (
                    <div
                      className={`details-progress-step ${
                        isComplete ? "complete" : ""
                      } ${isCurrent ? "current" : ""}`}
                      key={step.status}
                    >
                      <div className="details-progress-circle">
                        {isComplete ? "✓" : index + 1}
                      </div>

                      <span>{step.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="tracking-current-status">
                <span className="tracking-indicator"></span>

                <div>
                  <strong>
                    {statusLabels[application.status] || application.status}
                  </strong>

                  <p>
                    {application.status === "received"
                      ? "We have received your application. It is awaiting the next stage of processing."
                      : application.status === "under-review"
                      ? "Your application is currently under review."
                      : application.status === "awaiting-payment"
                      ? "Your application is awaiting payment."
                      : application.status === "payment-pending"
                      ? "Your payment is pending confirmation."
                      : application.status === "processing"
                      ? "Your application is being processed."
                      : "Your application has been completed."}
                  </p>
                </div>
              </div>
            </>
          )}
        </section>

        <PaymentCheckout
          applicationId={application._id}
          applicationStatus={application.status}
          payments={payments}
          onPaymentUpdated={handlePaymentUpdated}
        />

        {/* Payment history */}
        <section className="details-section payment-details-section">
          <div className="details-section-heading">
            <h2>Payment Information</h2>
            <p>
              Transaction records and payment status for this application.
            </p>
          </div>

          {isPaymentsLoading ? (
            <div className="payment-empty-state">
              <div className="details-loading-spinner"></div>
              <p>Loading payment history...</p>
            </div>
          ) : paymentError ? (
            <div className="payment-error-state">
              <strong>Unable to load payment history</strong>
              <p>{paymentError}</p>
            </div>
          ) : payments.length === 0 ? (
            <div className="payment-empty-state">
              <div className="payment-icon">₦</div>
              <div>
                <strong>No payment records yet</strong>
                <p>
                  Payment transactions associated with this application will
                  appear here once a payment has been initiated.
                </p>
              </div>
            </div>
          ) : (
            <div className="payment-history-list">
              {payments.map((payment) => (
                <article
                  className="payment-record"
                  key={payment.paymentId}
                >
                  <div className="payment-record-header">
                    <div className="payment-record-title">
                      <div className="payment-icon">₦</div>

                      <div>
                        <strong>
                          {formatMoney(
                            payment.totalAmount,
                            payment.currency
                          )}
                        </strong>

                        <span>
                          {getGatewayLabel(payment.gateway)}
                        </span>
                      </div>
                    </div>

                    <div className="payment-record-actions">
                      <span className={getPaymentStatusClass(payment.status)}>
                        {getPaymentStatusLabel(payment.status)}
                      </span>

                      {payment.status === "successful" && (
                        <button
                          type="button"
                          className="payment-receipt-button"
                          onClick={() => setSelectedReceipt(payment)}>
                          View Receipt
                        </button>
                      )}
                    </div>
                  </div>

                  {payment.gateway === "demo" && (
                    <div className="payment-demo-notice">
                      <strong>DEMO PAYMENT</strong>
                      <span>
                        This is a simulated transaction. No real money was
                        transferred.
                      </span>
                    </div>
                  )}

                  <div className="payment-record-reference">
                    <span>Transaction Reference</span>
                    <strong>{payment.transactionReference}</strong>
                  </div>

                  <div className="payment-breakdown">
                    <div>
                      <span>Passport Fee</span>
                      <strong>
                        {formatMoney(
                          payment.passportFee,
                          payment.currency
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>HomeDreams Service Charge</span>
                      <strong>
                        {formatMoney(
                          payment.serviceCharge,
                          payment.currency
                        )}
                      </strong>
                    </div>

                    <div className="payment-total">
                      <span>Total Amount</span>
                      <strong>
                        {formatMoney(
                          payment.totalAmount,
                          payment.currency
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="payment-record-footer">
                    <div>
                      <span>Payment Method</span>
                      <strong>
                        {getPaymentMethodLabel(payment.paymentMethod)}
                      </strong>
                    </div>

                    <div>
                      <span>Transaction Date</span>
                      <strong>{formatDateTime(payment.createdAt)}</strong>
                    </div>

                    <div>
                      <span>Payment Date</span>
                      <strong>{formatDateTime(payment.paidAt)}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {selectedReceipt && (
          <PaymentReceipt
            payment={selectedReceipt}
            application={application}
            onClose={() => setSelectedReceipt(null)}
          />
        )}
      </div>
    </div>
  );
};

export default ApplicationDetails;