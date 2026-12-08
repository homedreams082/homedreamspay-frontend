import { useState } from "react";
import { apiRequest } from "../../services/api";
import PaymentReceipt from "../ApplicationDetails/PaymentReceipt";
import "./MerchantPaymentPanel.css";

export interface MerchantPayment {
  paymentId: string;
  transactionReference: string;
  checkoutUrl?: string | null;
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

interface MerchantPaymentResponse {
  success: boolean;
  demoMode: boolean;
  message: string;
  payment: MerchantPayment;
  applicationStatus?: string;
}

interface MerchantPaymentPanelProps {
  applicationId: string;
  applicationReference: string;
  applicationStatus: string;
  payments: MerchantPayment[];
  applicant: {
    fullName: string;
    email: string;
  };
  onPaymentUpdated: (
    payment: MerchantPayment,
    applicationStatus: string
  ) => void;
}

const MerchantPaymentPanel = ({
  applicationId,
  applicationReference,
  applicationStatus,
  payments,
  applicant,
  onPaymentUpdated,
}: MerchantPaymentPanelProps) => {
  const initialPayment =
    payments.find((payment) =>
      ["initiated", "pending", "successful"].includes(payment.status)
    ) ||
    payments[0] ||
    null;

  const [currentPayment, setCurrentPayment] =
    useState<MerchantPayment | null>(initialPayment);

  const [paymentMethod, setPaymentMethod] = useState("transfer");
  const [outcome, setOutcome] = useState("successful");
  const [isInitializing, setIsInitializing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showReceipt, setShowReceipt] = useState(false);

  const formatMoney = (amountInKobo: number, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountInKobo / 100);

  const canInitializePayment = [
    "received",
    "under-review",
    "awaiting-payment",
  ].includes(applicationStatus);

  const isSuccessful = currentPayment?.status === "successful";

  const isDemoPending =
    currentPayment?.gateway === "demo" &&
    ["pending", "initiated"].includes(currentPayment.status);

  const isLivePending =
    currentPayment?.gateway === "flutterwave" &&
    ["pending", "initiated"].includes(currentPayment.status);

  const handleInitializePayment = async () => {
    setError("");
    setMessage("");
    setIsInitializing(true);

    try {
      const response =
        await apiRequest<MerchantPaymentResponse>(
          "/merchant/payments/initialize",
          {
            method: "POST",
            body: JSON.stringify({ applicationId }),
          }
        );

      if (!response.payment) {
        throw new Error("The server did not return payment information.");
      }

      const payment = response.payment;

      if (!response.demoMode) {
        if (!payment.checkoutUrl) {
          throw new Error("The payment checkout link was not returned.");
        }

        window.location.assign(payment.checkoutUrl);
        return;
      }

      setCurrentPayment(payment);
      onPaymentUpdated(payment, "payment-pending");
      setMessage(
        "Demo payment initialized. Review the payment breakdown and select the demo outcome."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to initialize payment. Please try again."
      );
    } finally {
      setIsInitializing(false);
    }
  };

  const handleSimulatePayment = async () => {
    if (!currentPayment) return;

    setError("");
    setMessage("");
    setIsSimulating(true);

    try {
      const response =
        await apiRequest<MerchantPaymentResponse>(
          `/merchant/payments/${currentPayment.paymentId}/simulate`,
          {
            method: "POST",
            body: JSON.stringify({
              outcome,
              paymentMethod,
            }),
          }
        );

      if (!response.payment) {
        throw new Error("The server did not return updated payment information.");
      }

      const updatedPayment = response.payment;

      const updatedApplicationStatus =
        response.applicationStatus ||
        (updatedPayment.status === "successful"
          ? "processing"
          : updatedPayment.status === "pending"
            ? "payment-pending"
            : "awaiting-payment");

      setCurrentPayment(updatedPayment);

      onPaymentUpdated(
        updatedPayment,
        updatedApplicationStatus
      );

      setMessage(response.message);

      if (updatedPayment.status === "successful") {
        setShowReceipt(true);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete the demo payment."
      );
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <>
      <section className="hd-merchant-payment">
        <div className="hd-merchant-payment-heading">
          <div>
            <h3>Passport Payment</h3>
            <p>
              Initialize and manage the payment for this applicant's
              passport application.
            </p>
          </div>

          {currentPayment && (
            <span
              className={`hd-payment-status hd-payment-status-${currentPayment.status}`}
            >
              {currentPayment.status.replaceAll("-", " ")}
            </span>
          )}
        </div>

        <div className="hd-payment-applicant">
          <div>
            <span>Applicant</span>
            <strong>{applicant.fullName}</strong>
          </div>

          <div>
            <span>Application Reference</span>
            <strong>{applicationReference}</strong>
          </div>
        </div>

        {isSuccessful && currentPayment ? (
          <div className="hd-payment-success">
            <strong>Payment Successful</strong>
            <p>
              This passport application payment has been recorded
              successfully.
            </p>

            <div className="hd-payment-success-reference">
              Transaction Reference:
              <strong>{currentPayment.transactionReference}</strong>
            </div>

            <button
              type="button"
              className="hd-payment-primary-button"
              onClick={() => setShowReceipt(true)}
            >
              View Payment Receipt
            </button>
          </div>
        ) : isDemoPending && currentPayment ? (
          <div className="hd-payment-active">
            <div className="hd-payment-demo-notice">
              <strong>DEMONSTRATION MODE</strong>
              <span>
                This is a simulated payment. No real money will be
                transferred.
              </span>
            </div>

            <div className="hd-payment-reference">
              <span>Transaction Reference</span>
              <strong>{currentPayment.transactionReference}</strong>
            </div>

            <div className="hd-payment-breakdown">
              <div>
                <span>Passport Fee</span>
                <strong>
                  {formatMoney(
                    currentPayment.passportFee,
                    currentPayment.currency
                  )}
                </strong>
              </div>

              <div>
                <span>HomeDreams Service Charge</span>
                <strong>
                  {formatMoney(
                    currentPayment.serviceCharge,
                    currentPayment.currency
                  )}
                </strong>
              </div>

              <div className="hd-payment-total">
                <span>Total Amount</span>
                <strong>
                  {formatMoney(
                    currentPayment.totalAmount,
                    currentPayment.currency
                  )}
                </strong>
              </div>
            </div>

            <div className="hd-payment-controls">
              <div>
                <label htmlFor="merchant-payment-method">
                  Payment Method
                </label>
                <select
                  id="merchant-payment-method"
                  value={paymentMethod}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value)
                  }
                  disabled={isSimulating}
                >
                  <option value="transfer">Bank Transfer</option>
                  <option value="card">Card</option>
                  <option value="ussd">USSD</option>
                  <option value="wallet">Wallet</option>
                </select>
              </div>

              <div>
                <label htmlFor="merchant-payment-outcome">
                  Demo Outcome
                </label>
                <select
                  id="merchant-payment-outcome"
                  value={outcome}
                  onChange={(event) => setOutcome(event.target.value)}
                  disabled={isSimulating}
                >
                  <option value="successful">Successful</option>
                  <option value="failed">Failed</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              <button
                type="button"
                className="hd-payment-primary-button"
                onClick={handleSimulatePayment}
                disabled={isSimulating}
              >
                {isSimulating
                  ? "Processing Payment..."
                  : "Simulate Payment"}
              </button>
            </div>

            <p className="hd-payment-pending-note">
              A pending transaction can be simulated again to record
              its final outcome.
            </p>
          </div>
        ) : isLivePending && currentPayment ? (
          <div className="hd-payment-active">
            <strong>Payment Awaiting Completion</strong>

            <p>
              A payment session has already been initialized for this
              application.
            </p>

            <div className="hd-payment-total-live">
              Amount:
              <strong>
                {formatMoney(
                  currentPayment.totalAmount,
                  currentPayment.currency
                )}
              </strong>
            </div>

            {currentPayment.checkoutUrl && (
              <a
                href={currentPayment.checkoutUrl}
                className="hd-payment-primary-button"
              >
                Continue to Secure Payment
              </a>
            )}
          </div>
        ) : currentPayment?.status === "failed" ? (
          <div className="hd-payment-failed">
            <strong>Previous Payment Failed</strong>
            <p>
              The previous transaction was unsuccessful. You can
              initialize a new payment attempt for this application.
            </p>

            <div className="hd-payment-reference">
              <span>Previous Transaction Reference</span>
              <strong>{currentPayment.transactionReference}</strong>
            </div>

            {canInitializePayment && (
              <button
                type="button"
                className="hd-payment-primary-button"
                onClick={handleInitializePayment}
                disabled={isInitializing}
              >
                {isInitializing
                  ? "Initializing Payment..."
                  : "Retry Payment"}
              </button>
            )}
          </div>
        ) : canInitializePayment ? (
          <div className="hd-payment-start">
            <p>
              This application is eligible for payment. Initialize
              the payment to retrieve the current passport fee and
              service charge.
            </p>

            <button
              type="button"
              className="hd-payment-primary-button"
              onClick={handleInitializePayment}
              disabled={isInitializing}
            >
              {isInitializing
                ? "Initializing Payment..."
                : "Initialize Passport Payment"}
            </button>
          </div>
        ) : (
          <div className="hd-payment-unavailable">
            Payment is not currently available for an application
            with this status.
          </div>
        )}

        {error && (
          <div className="hd-payment-error" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className="hd-payment-message" role="status">
            {message}
          </div>
        )}

        <div className="hd-payment-security-note">
          <strong>Applicant Payment Security</strong>
          <p>
            The applicant must personally authorize payment using
            their own payment credentials. Never request, collect,
            or enter the applicant's PIN, password, or OTP.
          </p>
        </div>
      </section>

      {showReceipt && currentPayment?.status === "successful" && (
        <PaymentReceipt
          payment={currentPayment}
          application={{
            applicationReference,
            personalDetails: {
              fullName: applicant.fullName,
              email: applicant.email,
            },
          }}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </>
  );
};

export default MerchantPaymentPanel;
