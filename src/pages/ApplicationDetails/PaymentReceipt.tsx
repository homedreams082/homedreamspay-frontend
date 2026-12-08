
import { createPortal } from "react-dom";
import "./PaymentReceipt.css";

interface ReceiptPayment {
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
}

interface ReceiptApplication {
  applicationReference: string;
  personalDetails: {
    fullName: string;
    email: string;
  };
}

interface PaymentReceiptProps {
  payment: ReceiptPayment;
  application: ReceiptApplication;
  onClose: () => void;
}

const PaymentReceipt = ({
  payment,
  application,
  onClose,
}: PaymentReceiptProps) => {
  const formatMoney = (amountInKobo: number, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountInKobo / 100);

  const formatDateTime = (date?: string | null) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getPaymentMethod = (method: string | null) => {
    if (!method) return "Not available";

    const labels: Record<string, string> = {
      transfer: "Bank Transfer",
      card: "Card",
      ussd: "USSD",
      wallet: "Wallet",
    };

    return labels[method] || method;
  };

  const isDemoPayment = payment.gateway === "demo";

  return createPortal( (
    <div
      className="payment-receipt-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-receipt-title"
    >
      <div className="payment-receipt-modal">
        <div className="payment-receipt-toolbar">
          <div>
            <h2>Payment Receipt</h2>
            <p>Transaction confirmation</p>
          </div>

          <button
            type="button"
            className="receipt-close-button"
            onClick={onClose}
            aria-label="Close receipt"
          >
            ×
          </button>
        </div>

        <div className="payment-receipt-paper">
          <div className="receipt-brand">
            <h1>HomeDreams Pay</h1>
            <p>Simple, Secure & Convenient Payments</p>
          </div>

          <div className="receipt-title">
            <h2 id="payment-receipt-title">PAYMENT RECEIPT</h2>
            <span className="receipt-success-label">
              PAYMENT SUCCESSFUL
            </span>
          </div>

          {isDemoPayment && (
            <div className="receipt-demo-warning">
              DEMONSTRATION RECEIPT
              <p>
                This receipt represents a simulated transaction. No real
                money was transferred.
              </p>
            </div>
          )}

          <div className="receipt-amount">
            <span>Amount Paid</span>
            <strong>
              {formatMoney(payment.totalAmount, payment.currency)}
            </strong>
          </div>

          <div className="receipt-details">
            <div className="receipt-detail-row">
              <span>Applicant Name</span>
              <strong>{application.personalDetails.fullName}</strong>
            </div>

            <div className="receipt-detail-row">
              <span>Applicant Email</span>
              <strong>{application.personalDetails.email}</strong>
            </div>

            <div className="receipt-detail-row">
              <span>Application Reference</span>
              <strong>{application.applicationReference}</strong>
            </div>

            <div className="receipt-detail-row">
              <span>Transaction Reference</span>
              <strong>{payment.transactionReference}</strong>
            </div>

            <div className="receipt-detail-row">
              <span>Payment Method</span>
              <strong>{getPaymentMethod(payment.paymentMethod)}</strong>
            </div>

            <div className="receipt-detail-row">
              <span>Payment Date</span>
              <strong>{formatDateTime(payment.paidAt)}</strong>
            </div>

            <div className="receipt-detail-row">
              <span>Payment Gateway</span>
              <strong>
                {isDemoPayment ? "Demo Environment" : "Flutterwave"}
              </strong>
            </div>

            <div className="receipt-detail-row">
              <span>Payment Status</span>
              <strong className="receipt-status-success">
                Successful
              </strong>
            </div>
          </div>

          <div className="receipt-breakdown">
            <h3>Payment Breakdown</h3>

            <div className="receipt-detail-row">
              <span>Passport Fee</span>
              <strong>
                {formatMoney(payment.passportFee, payment.currency)}
              </strong>
            </div>

            <div className="receipt-detail-row">
              <span>HomeDreams Service Charge</span>
              <strong>
                {formatMoney(payment.serviceCharge, payment.currency)}
              </strong>
            </div>

            <div className="receipt-detail-row receipt-grand-total">
              <span>Total Amount</span>
              <strong>
                {formatMoney(payment.totalAmount, payment.currency)}
              </strong>
            </div>
          </div>

          <div className="receipt-footer">
            <strong>Thank you for using HomeDreams Pay.</strong>
            <p>
              Please retain this receipt for your records and future
              reference.
            </p>
            <span>Transaction Reference: {payment.transactionReference}</span>
          </div>
        </div>

        <div className="payment-receipt-actions">
          <button
            type="button"
            className="receipt-print-button"
            onClick={() => window.print()}
          >
            Print / Save as PDF
          </button>

          <button
            type="button"
            className="receipt-secondary-button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  ),
  document.body
  );
};

export default PaymentReceipt;
