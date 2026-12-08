import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  FileText,
  RefreshCw,
  Receipt,
  Wallet,
  AlertCircle,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";
import PaymentReceipt from "../ApplicationDetails/PaymentReceipt";

import "./Payments.css";

interface Payment {
  paymentId: string;
  transactionReference: string;
  applicationId: string | null;
  applicationReference: string;
  service: string;
  passportType: string | null;
  applicationType: string | null;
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
}

interface PaymentsResponse {
  success: boolean;
  count: number;
  payments: Payment[];
}

const Payments = () => {
  const { token, user } = useAuth();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<Payment | null>(
    null
  );

  const fetchPayments = useCallback(
    async (refresh = false) => {
      if (!token) {
        setError("Your session could not be verified. Please log in again.");
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const response = await apiRequest<PaymentsResponse>(
          "/payments/my-payments",
          {
            method: "GET",
            token,
          }
        );

        setPayments(response.payments || []);
        setError("");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve your payment history."
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    fetchPayments();

  }, [fetchPayments]);

  const formatMoney = (amountInKobo: number, currency = "NGN") => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountInKobo / 100);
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

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      initiated: "Initiated",
      pending: "Pending",
      successful: "Successful",
      failed: "Failed",
      cancelled: "Cancelled",
    };

    return labels[status] || status;
  };

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      initiated: "payments-status-initiated",
      pending: "payments-status-pending",
      successful: "payments-status-successful",
      failed: "payments-status-failed",
      cancelled: "payments-status-cancelled",
    };

    return classes[status] || "payments-status-initiated";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "successful":
        return <CheckCircle2 size={15} />;

      case "pending":
      case "initiated":
        return <Clock3 size={15} />;

      case "failed":
      case "cancelled":
        return <XCircle size={15} />;

      default:
        return <AlertCircle size={15} />;
    }
  };

  const getGatewayLabel = (gateway: string) => {
    if (gateway === "demo") return "Demo Environment";
    if (gateway === "flutterwave") return "Flutterwave";

    return gateway;
  };

  const getPaymentMethod = (method: string | null) => {
    if (!method) return "Not available";

    const labels: Record<string, string> = {
      transfer: "Bank Transfer",
      card: "Card",
      ussd: "USSD",
      wallet: "Wallet",
      demo: "Demo",
    };

    return labels[method] || method;
  };

  const getApplicationType = (type: string | null) => {
    if (type === "fresh") return "Fresh Application";
    if (type === "change-of-data") return "Change of Data";

    return "Passport Application";
  };

  const getPassportType = (type: string | null) => {
    if (type === "5-year") return "5-Year Passport";
    if (type === "10-year") return "10-Year Passport";

    return "Nigerian Passport";
  };

  const successfulCount = payments.filter(
    (payment) => payment.status === "successful"
  ).length;

  const pendingCount = payments.filter(
    (payment) =>
      payment.status === "pending" || payment.status === "initiated"
  ).length;

  const failedCount = payments.filter(
    (payment) =>
      payment.status === "failed" || payment.status === "cancelled"
  ).length;

  const successfulAmount = payments
    .filter((payment) => payment.status === "successful")
    .reduce((total, payment) => total + payment.totalAmount, 0);

  return (
    <div className="payments-page">
      <section className="payments-header">
        <div className="container">
          <div className="payments-header-content">
            <div>
              <span className="payments-eyebrow">
                CUSTOMER ACCOUNT
              </span>

              <h1>Payment History</h1>

              <p>
                View and manage all your HomeDreams Pay transactions
                in one place.
              </p>
            </div>

            <div className="payments-header-icon">
              <Wallet size={42} />
            </div>
          </div>
        </div>
      </section>

      <section className="payments-content">
        <div className="container">
          <div className="payments-summary-heading">
            <div>
              <h2>Transaction Overview</h2>
              <p>A summary of your payment activities.</p>
            </div>

            <button
              type="button"
              className="payments-refresh"
              onClick={() => fetchPayments(true)}
              disabled={isRefreshing || isLoading}
            >
              <RefreshCw
                size={16}
                className={isRefreshing ? "payments-spin" : ""}
              />
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="payments-summary-grid">
            <article className="payments-summary-card">
              <div className="payments-summary-icon payments-icon-blue">
                <Receipt size={22} />
              </div>

              <div>
                <span>Total Transactions</span>
                <h3>{payments.length}</h3>
              </div>
            </article>

            <article className="payments-summary-card">
              <div className="payments-summary-icon payments-icon-green">
                <CheckCircle2 size={22} />
              </div>

              <div>
                <span>Successful</span>
                <h3>{successfulCount}</h3>
              </div>
            </article>

            <article className="payments-summary-card">
              <div className="payments-summary-icon payments-icon-orange">
                <Clock3 size={22} />
              </div>

              <div>
                <span>Pending</span>
                <h3>{pendingCount}</h3>
              </div>
            </article>

            <article className="payments-summary-card">
              <div className="payments-summary-icon payments-icon-red">
                <XCircle size={22} />
              </div>

              <div>
                <span>Failed / Cancelled</span>
                <h3>{failedCount}</h3>
              </div>
            </article>
          </div>

          <div className="payments-total-card">
            <div className="payments-total-icon">
              <CreditCard size={23} />
            </div>

            <div>
              <span>Total Successfully Paid</span>
              <h2>{formatMoney(successfulAmount)}</h2>
              <p>
                Based on successful transactions recorded on your account.
              </p>
            </div>
          </div>

          <div className="payments-list-heading">
            <div>
              <h2>All Transactions</h2>
              <p>
                Your payment records, arranged from newest to oldest.
              </p>
            </div>

            <span className="payments-record-count">
              {payments.length} {payments.length === 1 ? "record" : "records"}
            </span>
          </div>

          {isLoading ? (
            <div className="payments-state">
              <div className="payments-spinner"></div>
              <h3>Loading payment history</h3>
              <p>Please wait while we retrieve your transactions.</p>
            </div>
          ) : error ? (
            <div className="payments-state payments-error">
              <div className="payments-state-icon">
                <AlertCircle size={30} />
              </div>

              <h3>Unable to load payment history</h3>
              <p>{error}</p>

              <button
                type="button"
                className="payments-retry-button"
                onClick={() => fetchPayments()}
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          ) : payments.length === 0 ? (
            <div className="payments-state">
              <div className="payments-state-icon">
                <FileText size={32} />
              </div>

              <h3>No payment records yet</h3>

              <p>
                Payments you make for your passport applications will
                appear here.
              </p>

              <Link
                to="/applications"
                className="payments-retry-button"
              >
                View My Applications
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="payments-list">
              {payments.map((payment) => (
                <article
                  className="payments-record"
                  key={payment.paymentId}
                >
                  <div className="payments-record-top">
                    <div className="payments-record-amount">
                      <div className="payments-record-icon">
                        <Receipt size={21} />
                      </div>

                      <div>
                        <h3>
                          {formatMoney(
                            payment.totalAmount,
                            payment.currency
                          )}
                        </h3>

                        <span>{getGatewayLabel(payment.gateway)}</span>
                      </div>
                    </div>

                    <div
                      className={`payments-status ${getStatusClass(
                        payment.status
                      )}`}
                    >
                      {getStatusIcon(payment.status)}
                      {getStatusLabel(payment.status)}
                    </div>
                  </div>

                  {payment.gateway === "demo" && (
                    <div className="payments-demo-notice">
                      <strong>DEMO TRANSACTION</strong>
                      <span>
                        This is a simulated payment. No real money was
                        transferred.
                      </span>
                    </div>
                  )}

                  <div className="payments-application">
                    <div>
                      <span>Application Reference</span>
                      <strong>{payment.applicationReference}</strong>
                    </div>

                    <div>
                      <span>Application Type</span>
                      <strong>
                        {getApplicationType(payment.applicationType)}
                      </strong>
                    </div>

                    <div>
                      <span>Passport Type</span>
                      <strong>
                        {getPassportType(payment.passportType)}
                      </strong>
                    </div>
                  </div>

                  <div className="payments-reference">
                    <span>Transaction Reference</span>
                    <strong>{payment.transactionReference}</strong>
                  </div>

                  <div className="payments-breakdown">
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

                    <div className="payments-breakdown-total">
                      <span>Total Amount</span>
                      <strong>
                        {formatMoney(
                          payment.totalAmount,
                          payment.currency
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="payments-record-bottom">
                    <div className="payments-date-info">
                      <div>
                        <CalendarDays size={15} />
                        <span>
                          Transaction: {formatDateTime(payment.createdAt)}
                        </span>
                      </div>

                      <div>
                        <CreditCard size={15} />
                        <span>
                          Method: {getPaymentMethod(payment.paymentMethod)}
                        </span>
                      </div>

                      {payment.paidAt && (
                        <div>
                          <CheckCircle2 size={15} />
                          <span>
                            Paid: {formatDateTime(payment.paidAt)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="payments-record-actions">
                      {payment.applicationId && (
                        <Link
                          to={`/applications/${payment.applicationId}`}
                          className="payments-view-application"
                        >
                          View Application
                          <ArrowRight size={15} />
                        </Link>
                      )}

                      {payment.status === "successful" && (
                        <button
                          type="button"
                          className="payments-receipt-button"
                          onClick={() => setSelectedReceipt(payment)}
                        >
                          <Receipt size={15} />
                          View Receipt
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedReceipt && user && (
        <PaymentReceipt
          payment={selectedReceipt}
          application={{
            applicationReference:
              selectedReceipt.applicationReference,
            personalDetails: {
              fullName: user.fullName,
              email: user.email,
            },
          }}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
};

export default Payments;
