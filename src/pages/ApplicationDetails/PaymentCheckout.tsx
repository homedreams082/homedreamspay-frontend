
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";

interface Payment {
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

interface ApplicationPaymentResponse {
  success: boolean;
  demoMode: boolean;
  message: string;
  payment: Payment;
}

interface PaymentCheckoutProps {
  applicationId: string;
  applicationStatus: string;
  payments: Payment[];
  onPaymentUpdated: (payment: Payment, applicationStatus: string) => void;
}

const PaymentCheckout = ({
  applicationId,
  applicationStatus,
  payments,
  onPaymentUpdated,
}: PaymentCheckoutProps) => {
  const [currentPayment, setCurrentPayment] = useState<Payment | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("transfer");
  const [outcome, setOutcome] = useState("successful");
  const [isInitializing, setIsInitializing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const activePayment = payments.find((payment) =>
    ["initiated", "pending", "successful"].includes(payment.status)
  ) || null;

  useEffect(() => {
    setCurrentPayment(activePayment);
  }, [activePayment]);

  const formatMoney = (amountInKobo: number, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amountInKobo / 100);

  const handleInitializePayment = async () => {
    setError("");
    setMessage("");
    setIsInitializing(true);

    try {
      const response = await apiRequest<ApplicationPaymentResponse>(
        "/payments/initialize",
        {
          method: "POST",
          body: JSON.stringify({ applicationId }),
        }
      );

      const payment = response.payment;

      if (!payment) {
        throw new Error("The server did not return payment information.");
      }

      if (!response.demoMode) {
        if (!payment.checkoutUrl) {
          throw new Error("The payment checkout link was not returned.");
        }

        window.location.assign(payment.checkoutUrl);
        return;
      }

      setCurrentPayment(payment);
      onPaymentUpdated(payment, "payment-pending");
      setMessage("Demo payment initialized. Review the payment details below.");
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
      const response = await apiRequest<ApplicationPaymentResponse>(
        `/payments/${currentPayment.paymentId}/simulate`,
        {
          method: "POST",
          body: JSON.stringify({
            outcome,
            paymentMethod,
          }),
        }
      );

      setCurrentPayment(response.payment);

      onPaymentUpdated(
        response.payment,
        response.payment.status === "successful"
          ? "processing"
          : response.payment.status === "pending"
            ? "payment-pending"
            : "awaiting-payment"
      );

      setMessage(response.message);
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

  const canInitializePayment = [
    "received",
    "under-review",
    "awaiting-payment",
  ].includes(applicationStatus);

  const isPaymentSuccessful = currentPayment?.status === "successful";
  const isDemoPending =
    currentPayment?.gateway === "demo" &&
    ["pending", "initiated"].includes(currentPayment.status);

  const isLivePending =
    currentPayment?.gateway === "flutterwave" &&
    ["pending", "initiated"].includes(currentPayment.status);

  return (
    <section className="details-section checkout-section">
      <div className="details-section-heading">
        <h2>Passport Payment</h2>
        <p>
          Review and complete the payment associated with this passport
          application.
        </p>
      </div>

      {isPaymentSuccessful ? (
        <div className="checkout-success">
          <strong>Payment Successful</strong>
          <p>
            Your payment has been recorded. Your application is now being
            processed.
          </p>
        </div>
      ) : currentPayment && isLivePending ? (
        <div className="checkout-active">
          <strong>Payment Awaiting Completion</strong>
          <p>
            Your payment has already been initialized. Continue to the
            payment provider to complete it.
          </p>

          {currentPayment.checkoutUrl && (
            <a
              href={currentPayment.checkoutUrl}
              className="checkout-primary-button"
            >
              Continue to Payment
            </a>
          )}

          <div className="checkout-amount">
            Amount:{" "}
            <strong>
              {formatMoney(
                currentPayment.totalAmount,
                currentPayment.currency
              )}
            </strong>
          </div>
        </div>
      ) : isDemoPending && currentPayment ? (
        <div className="checkout-active">
          <div className="payment-demo-notice">
            <strong>DEMO MODE</strong>
            <span>
              This is a simulated payment environment. No real money will be
              transferred.
            </span>
          </div>

          <div className="checkout-amount">
            Total to simulate:{" "}
            <strong>
              {formatMoney(
                currentPayment.totalAmount,
                currentPayment.currency
              )}
            </strong>
          </div>

          <div className="payment-breakdown checkout-breakdown">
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

            <div className="payment-total">
              <span>Total Amount</span>
              <strong>
                {formatMoney(
                  currentPayment.totalAmount,
                  currentPayment.currency
                )}
              </strong>
            </div>
          </div>

          <div className="checkout-controls">
            <label htmlFor="demo-payment-method">Payment Method</label>
            <select
              id="demo-payment-method"
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value)}
              disabled={isSimulating}
            >
              <option value="transfer">Bank Transfer</option>
              <option value="card">Card</option>
              <option value="ussd">USSD</option>
              <option value="wallet">Wallet</option>
            </select>

            <label htmlFor="demo-payment-outcome">Demo Outcome</label>
            <select
              id="demo-payment-outcome"
              value={outcome}
              onChange={(event) => setOutcome(event.target.value)}
              disabled={isSimulating}
            >
              <option value="successful">Successful</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
            </select>

            <button
              type="button"
              className="checkout-primary-button"
              onClick={handleSimulatePayment}
              disabled={isSimulating}
            >
              {isSimulating ? "Processing..." : "Simulate Payment"}
            </button>
          </div>
        </div>
      ) : canInitializePayment ? (
        <div className="checkout-start">
          <p>
            Your application is eligible for payment. Select the button below
            to initialize your passport payment and retrieve the current
            official fee and service charge.
          </p>

          <button
            type="button"
            className="checkout-primary-button"
            onClick={handleInitializePayment}
            disabled={isInitializing}
          >
            {isInitializing ? "Initializing Payment..." : "Proceed to Payment"}
          </button>
        </div>
      ) : (
        <div className="checkout-unavailable">
          Payment is not currently available for an application with this
          status.
        </div>
      )}

      {error && (
        <div className="checkout-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="checkout-message" role="status">
          {message}
        </div>
      )}
    </section>
  );
};

export default PaymentCheckout;
