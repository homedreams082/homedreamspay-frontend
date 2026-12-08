
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle,
  XCircle,
  Clock,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/useAuth";

interface VerifiedPayment {
  paymentId: string;
  transactionReference: string;
  amountInNaira: number;
  currency: string;
  status: string;
  paymentMethod?: string | null;
  paidAt?: string | null;
}

interface VerificationResponse {
  success: boolean;
  verified: boolean;
  paid: boolean;
  message: string;
  payment: VerifiedPayment;
}

type VerificationState =
  | "checking"
  | "successful"
  | "pending"
  | "failed"
  | "unavailable";

const PaymentCallback = () => {
  const [searchParams] = useSearchParams();
  const { user, isLoading } = useAuth();

  const [verificationState, setVerificationState] =
    useState<VerificationState>("checking");

  const [message, setMessage] = useState(
    "Confirming your payment with the payment provider..."
  );

  const [payment, setPayment] =
    useState<VerifiedPayment | null>(null);

  const verificationStarted = useRef(false);

  const transactionId = searchParams.get("transaction_id");
  const transactionReference = searchParams.get("tx_ref");

  useEffect(() => {
    if (isLoading || verificationStarted.current) {
      return;
    }

    verificationStarted.current = true;

    const verifyPayment = async () => {
      if (!transactionId || !transactionReference) {
        setVerificationState("unavailable");
        setMessage(
          "The payment provider did not return all the required transaction details. Payment confirmation may still arrive through our secure server notification."
        );
        return;
      }

      if (!user || !["customer", "merchant"].includes(user.role)) {
        setVerificationState("unavailable");
        setMessage(
          "We could not find an authenticated customer or merchant session to verify this payment. Our secure server notification can still confirm the transaction."
        );
        return;
      }

      try {
        const response =
          await apiRequest<VerificationResponse>(
            "/payments/verify",
            {
              method: "POST",
              body: JSON.stringify({
                transactionId,
                transactionReference,
              }),
            }
          );

        setPayment(response.payment);

        if (response.paid && response.payment?.status === "successful") {
          setVerificationState("successful");
          setMessage(
            "Your payment has been successfully verified."
          );
        } else {
          setVerificationState("pending");
          setMessage(
            response.message ||
              "Your payment has not yet been confirmed. Please allow time for payment confirmation."
          );
        }
      } catch (error) {
        setVerificationState("unavailable");
        setMessage(
          error instanceof Error
            ? error.message
            : "We could not verify your payment at this time. Please check your payment history or contact support."
        );
      }
    };

    verifyPayment();
  }, [
    isLoading,
    user,
    transactionId,
    transactionReference,
  ]);

  if (isLoading || verificationState === "checking") {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-6 text-center">
            <LoaderCircle
              size={52}
              className="text-primary mb-3"
            />

            <h3>Verifying Payment</h3>

            <p className="text-muted">
              {message}
            </p>

            <p className="small text-muted">
              Please do not close this page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const isSuccessful =
    verificationState === "successful";

  const isFailed =
    verificationState === "failed";

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 p-md-5 text-center">

              {isSuccessful ? (
                <CheckCircle
                  size={64}
                  className="text-success mb-3"
                />
              ) : isFailed ? (
                <XCircle
                  size={64}
                  className="text-danger mb-3"
                />
              ) : (
                <Clock
                  size={64}
                  className="text-warning mb-3"
                />
              )}

              <h2 className="mb-3">
                {isSuccessful
                  ? "Payment Successful"
                  : isFailed
                    ? "Payment Failed"
                    : "Payment Confirmation Pending"}
              </h2>

              <p className="text-muted">
                {message}
              </p>

              {payment && (
                <div className="bg-light rounded p-3 my-4 text-start">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">
                      Transaction Reference
                    </span>

                    <strong className="text-break ms-3">
                      {payment.transactionReference}
                    </strong>
                  </div>

                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">
                      Amount
                    </span>

                    <strong>
                      {payment.currency}{" "}
                      {payment.amountInNaira?.toLocaleString()}
                    </strong>
                  </div>

                  <div className="d-flex justify-content-between">
                    <span className="text-muted">
                      Payment Status
                    </span>

                    <strong className="text-capitalize">
                      {payment.status}
                    </strong>
                  </div>
                </div>
              )}

              <div className="alert alert-info text-start small">
                <ShieldCheck
                  size={18}
                  className="me-2"
                />

                Only payment confirmations verified by
                HomeDreams Pay are treated as successful.
                A browser redirect alone is not proof of
                payment.
              </div>

              {user?.role === "merchant" ? (
                <Link
                  to="/merchant/dashboard"
                  className="btn btn-primary w-100 mt-3"
                >
                  Return to Merchant Dashboard
                </Link>
              ) : user?.role === "customer" ? (
                <div className="d-grid gap-2 mt-3">
                  <Link
                    to="/payments"
                    className="btn btn-primary"
                  >
                    View My Payments
                  </Link>

                  <Link
                    to="/dashboard"
                    className="btn btn-outline-secondary"
                  >
                    Return to Dashboard
                  </Link>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="btn btn-primary w-100 mt-3"
                >
                  Login to Continue
                </Link>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentCallback;
