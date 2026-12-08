
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";

import "./ChangePassword.css";

interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

const ChangePassword = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Your new password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("Your new password must be different from your current password.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await apiRequest<ChangePasswordResponse>(
        "/auth/change-password",
        {
          method: "POST",
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        }
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to change your password.");
      }

      setSuccess("Your password has been changed successfully.");

      // The backend has revoked all sessions. Clear the local auth state.
      await logout();

      navigate("/login", {
        replace: true,
        state: {
          message: "Your password has been changed successfully. Please log in with your new password.",
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change your password. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="change-password-section">
      <div className="container">
        <div className="change-password-heading">
          <div>
            <span className="change-password-label">ACCOUNT SECURITY</span>
            <h1>Change Password</h1>
            <p>Update your password to keep your account secure.</p>
          </div>

          <Link to="/profile" className="change-password-back">
            <ArrowLeft size={16} />
            Back to profile
          </Link>
        </div>

        <div className="change-password-layout">
          <div className="change-password-card">
            <div className="change-password-card-heading">
              <div className="change-password-icon">
                <LockKeyhole size={25} />
              </div>

              <div>
                <h2>Update your password</h2>
                <p>Enter your current password and choose a new one.</p>
              </div>
            </div>

            {error && (
              <div className="change-password-message error">
                <AlertCircle size={19} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="change-password-message success">
                <CheckCircle2 size={19} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="change-password-field">
                <label htmlFor="currentPassword">Current password</label>

                <div className="change-password-input">
                  <LockKeyhole size={18} />

                  <input
                    id="currentPassword"
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    required
                    disabled={isSaving}
                  />

                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    aria-label={showCurrent ? "Hide current password" : "Show current password"}
                  >
                    {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="change-password-field">
                <label htmlFor="newPassword">New password</label>

                <div className="change-password-input">
                  <LockKeyhole size={18} />

                  <input
                    id="newPassword"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Enter your new password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    disabled={isSaving}
                  />

                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    aria-label={showNew ? "Hide new password" : "Show new password"}
                  >
                    {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <span className="change-password-hint">
                  Your password must contain at least 8 characters.
                </span>
              </div>

              <div className="change-password-field">
                <label htmlFor="confirmPassword">Confirm new password</label>

                <div className="change-password-input">
                  <LockKeyhole size={18} />

                  <input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Confirm your new password"
                    autoComplete="new-password"
                    required
                    disabled={isSaving}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={showConfirm ? "Hide confirmation" : "Show confirmation"}
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="change-password-submit"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <span className="spinner-border spinner-border-sm" />
                    Updating password...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    Change password
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="change-password-security">
            <ShieldCheck size={27} />

            <h3>Your account security matters</h3>

            <p>
              After changing your password, all existing sessions will be
              signed out. You will need to log in again using your new password.
            </p>

            <div className="change-password-security-divider" />

            <ul>
              <li>Never share your password with anyone.</li>
              <li>Choose a password that is difficult to guess.</li>
              <li>Never share your payment PIN or OTP.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChangePassword;
