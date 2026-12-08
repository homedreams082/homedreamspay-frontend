
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const { login, isLoading, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (user?.role === "platform_admin") {
        navigate("/admin/dashboard");
      } else if (user?.role === "merchant") {
        navigate("/merchant/dashboard");
      } else if (user?.role === "institution_admin") {
        navigate("/institution/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please check your details and try again."
      );
    }
  };

  return (
    <section className="login-section">
      <div className="container">
        <div className="login-container">
          <div className="login-intro">
            <span className="login-label">WELCOME BACK</span>

            <h1>
              Your services, payments and applications.{" "}
              <span>All in one place.</span>
            </h1>

            <p>
              Sign in to your HomeDreams Pay account to continue
              managing your services conveniently and securely.
            </p>

            <div className="login-benefits">
              <div>
                <span className="login-benefit-check">✓</span>
                Access your account anytime
              </div>

              <div>
                <span className="login-benefit-check">✓</span>
                Track your applications
              </div>

              <div>
                <span className="login-benefit-check">✓</span>
                Manage your payments
              </div>
            </div>
          </div>

          <div className="login-card">
            <div className="login-card-heading">
              <h2>Sign in to your account</h2>
              <p>Enter your account details below.</p>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="login-form-group">
                <label htmlFor="login-email">Email address</label>

                <input
                  type="email"
                  id="login-email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="login-form-group">
                <label htmlFor="login-password">Password</label>

                <div className="login-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="login-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="login-form-options">
                <span>Secure customer login</span>
                <Link to="/forgot-password">Forgot password?</Link>
              </div>

              <button
                type="submit"
                className="login-submit-btn"
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Sign in"}
                {!isLoading && <span>→</span>}
              </button>
            </form>

            <p className="login-switch">
              Don't have an account?{" "}
              <Link to="/register">Create an account</Link>
            </p>

            <p className="login-security-note">
              Your account information is protected.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Login;
