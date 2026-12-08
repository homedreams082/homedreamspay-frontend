
import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../../services/api";
import "./MerchantActivation.css";

interface ActivationResponse {
  success: boolean;
  message: string;
}

const MerchantActivation = () => {
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Your activation link is invalid. Please contact the platform administrator.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password.length > 128) {
      setError("Your password cannot exceed 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiRequest<ActivationResponse>(
        "/merchant/activate",
        {
          method: "POST",
          body: JSON.stringify({
            token,
            password,
            confirmPassword,
          }),
        }
      );

      setSuccess(response.message);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to activate your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="merchant-activation-section">
      <div className="container">
        <div className="merchant-activation-container">
          <div className="merchant-activation-intro">
            <span className="merchant-activation-label">
              HOMEDREAMS PAY MERCHANT
            </span>

            <h1>
              Welcome to the <span>HomeDreams Pay</span> merchant network.
            </h1>

            <p>
              Activate your merchant account by creating a secure password.
              Once activated, you can sign in and access your merchant
              workspace.
            </p>

            <div className="merchant-activation-benefits">
              <div>
                <span>✓</span>
                Secure merchant account access
              </div>

              <div>
                <span>✓</span>
                Assisted passport application services
              </div>

              <div>
                <span>✓</span>
                Manage your merchant activities
              </div>
            </div>
          </div>

          <div className="merchant-activation-card">
            <div className="merchant-activation-heading">
              <h2>Activate your account</h2>
              <p>Create a password to complete your merchant registration.</p>
            </div>

            {error && (
              <div className="merchant-activation-error" role="alert">
                {error}
              </div>
            )}

            {success ? (
              <div className="merchant-activation-success" role="status">
                <div className="merchant-activation-success-icon">
                  ✓
                </div>

                <h3>Account activated!</h3>

                <p>{success}</p>

                <Link
                  to="/login"
                  className="merchant-activation-submit"
                >
                  Continue to sign in →
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="merchant-activation-field">
                  <label htmlFor="merchant-password">
                    Create password
                  </label>

                  <div className="merchant-activation-password">
                    <input
                      id="merchant-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  <small>
                    Use at least 8 characters.
                  </small>
                </div>

                <div className="merchant-activation-field">
                  <label htmlFor="merchant-confirm-password">
                    Confirm password
                  </label>

                  <div className="merchant-activation-password">
                    <input
                      id="merchant-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="merchant-activation-submit"
                  disabled={isSubmitting || !token}
                >
                  {isSubmitting
                    ? "Activating account..."
                    : "Activate merchant account"}
                </button>
              </form>
            )}

            {!success && (
              <p className="merchant-activation-footer">
                Already activated your account?{" "}
                <Link to="/login">Sign in</Link>
              </p>
            )}

            <p className="merchant-activation-security">
              Your account credentials are protected. Never share your
              password with anyone.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MerchantActivation;
