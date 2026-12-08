
import { useEffect, useState, type FormEvent } from "react";
import { UserRound, Mail, Phone, ShieldCheck, BadgeCheck, CalendarDays, Pencil, Save, X, AlertCircle, CheckCircle2, ArrowLeft, } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";
import type { AuthUser } from "../../context/authTypes";

import "./Profile.css";

interface CustomerProfile extends AuthUser {
  id: string;
  isPhoneVerified: boolean;
  createdAt: string;
}

interface ProfileResponse {
  success: boolean;
  message: string;
  user: CustomerProfile;
}

const formatDate = (date: string) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatRole = (role: string) => {
  return role
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const Profile = () => {
  const { refreshUser } = useAuth();

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve the customer's latest profile information.
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const response = await apiRequest<ProfileResponse>(
          "/auth/profile",
          {
            method: "GET",
          }
        );

        if (!isMounted) return;

        if (!response.success || !response.user) {
          throw new Error("Unable to retrieve your profile.");
        }

        setProfile(response.user);
        setFullName(response.user.fullName || "");
        setPhone(response.user.phone || "");
        setError("");
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your profile. Please try again."
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // Enter profile editing mode.
  const handleEdit = () => {
    if (!profile) return;

    setFullName(profile.fullName || "");
    setPhone(profile.phone || "");
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  // Cancel editing and restore the saved information.
  const handleCancel = () => {
    if (profile) {
      setFullName(profile.fullName || "");
      setPhone(profile.phone || "");
    }

    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  // Save the permitted profile fields.
  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setError("Full name must contain between 2 and 100 characters.");
      return;
    }

    if (trimmedPhone.length < 7 || trimmedPhone.length > 20) {
      setError("Please provide a valid phone number.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await apiRequest<ProfileResponse>(
        "/auth/profile",
        {
          method: "PATCH",
          body: JSON.stringify({
            fullName: trimmedName,
            phone: trimmedPhone,
          }),
        }
      );

      if (!response.success || !response.user) {
        throw new Error("Unable to update your profile.");
      }

      setProfile(response.user);
      setFullName(response.user.fullName || "");
      setPhone(response.user.phone || "");
      setIsEditing(false);

      // Synchronize the updated name and phone with the app's auth state.
      try {
        await refreshUser();
        setSuccess("Your profile has been updated successfully.");
      } catch {
        setSuccess(
          "Your profile was saved successfully. Some account details may require a page refresh."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <section className="profile-section">
        <div className="container">
          <div className="profile-loading">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading profile...</span>
            </div>
            <p>Loading your profile...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="profile-section">
        <div className="container">
          <div className="profile-message profile-message-error">
            <AlertCircle size={20} />
            <span>{error || "Your profile could not be loaded."}</span>
          </div>

          <Link to="/dashboard" className="profile-back-link">
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="profile-section">
      <div className="container">

        {/* Page heading */}
        <div className="profile-page-heading">
          <div>
            <span className="profile-label">CUSTOMER ACCOUNT</span>
            <h1>My Profile</h1>
            <p>View and manage your personal account information.</p>
          </div>

          <Link to="/dashboard" className="profile-back-link">
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </div>

        {/* Feedback messages */}
        {error && (
          <div className="profile-message profile-message-error">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="profile-message profile-message-success">
            <CheckCircle2 size={19} />
            <span>{success}</span>
          </div>
        )}

        <div className="row g-4">

          {/* Profile summary */}
          <div className="col-lg-4">
            <div className="profile-summary-card">
              <div className="profile-avatar">
                <UserRound size={38} />
              </div>

              <h2>{profile.fullName}</h2>
              <p className="profile-summary-email">{profile.email}</p>

              <span className="profile-role">
                {formatRole(profile.role)}
              </span>

              <div className="profile-summary-divider" />

              <div className="profile-summary-status">
                <span
                  className={`profile-status-indicator ${
                    profile.accountStatus === "active" ? "active" : "inactive"
                  }`}
                />

                <span>
                  {profile.accountStatus === "active"
                    ? "Active account"
                    : formatRole(profile.accountStatus)}
                </span>
              </div>

              <p className="profile-summary-note">
                Your HomeDreams Pay account information and verification
                status are displayed here.
              </p>
            </div>
          </div>

          {/* Personal information */}
          <div className="col-lg-8">
            <div className="profile-details-card">

              <div className="profile-card-heading">
                <div>
                  <h2>Personal information</h2>
                  <p>Manage the information associated with your account.</p>
                </div>

                {!isEditing && (
                  <button type="button" className="profile-edit-btn" onClick={handleEdit}>
                    <Pencil size={15} />
                    Edit profile
                  </button>
                )}
              </div>

              <form onSubmit={handleSave}>
                <div className="row g-4">
                  {/* Full name */}
                  <div className="col-md-6">
                    <label className="profile-field-label">
                      Full name
                    </label>

                    <div className="profile-input-wrapper">
                      <UserRound size={18} />

                      <input
                        type="text"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        disabled={!isEditing || isSaving}
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder="Enter your full name"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="col-md-6">
                    <label className="profile-field-label">
                      Email address
                    </label>

                    <div className="profile-input-wrapper">
                      <Mail size={18} />
                      <input type="email" value={profile.email} disabled readOnly />
                    </div>

                    <span className="profile-field-hint">
                      Email address cannot be changed here.
                    </span>
                  </div>

                  {/* Phone */}
                  <div className="col-md-6">
                    <label className="profile-field-label">
                      Phone number
                    </label>

                    <div className="profile-input-wrapper">
                      <Phone size={18} />

                      <input type="tel" value={phone} onChange={(event) =>
                          setPhone(event.target.value)
                        }
                        disabled={!isEditing || isSaving}
                        required
                        minLength={7}
                        maxLength={20}
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>

                  {/* Account role */}
                  <div className="col-md-6">
                    <label className="profile-field-label">
                      Account type
                    </label>

                    <div className="profile-input-wrapper">
                      <ShieldCheck size={18} />

                      <input
                        type="text"
                        value={formatRole(profile.role)}
                        disabled
                        readOnly
                      />
                    </div>
                  </div>

                </div>

                {/* Verification information */}
                <div className="profile-verification-section">
                  <h3>Account verification</h3>

                  <div className="row g-3">

                    <div className="col-md-6">
                      <div className="profile-verification-item">
                        <div className="profile-verification-icon">
                          <Mail size={19} />
                        </div>

                        <div>
                          <strong>Email verification</strong>
                          <span
                            className={
                              profile.isEmailVerified
                                ? "verified"
                                : "not-verified"
                            }
                          >
                            {profile.isEmailVerified
                              ? "Verified"
                              : "Not verified"}
                          </span>
                        </div>

                        <BadgeCheck size={19}
                          className={ profile.isEmailVerified ? "profile-verified-icon" : "profile-unverified-icon" }
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="profile-verification-item">
                        <div className="profile-verification-icon">
                          <Phone size={19} />
                        </div>
                        <div>
                          <strong>Phone verification</strong>
                          <span
                            className={
                              profile.isPhoneVerified ? "verified" : "not-verified"
                            }
                          >
                            {profile.isPhoneVerified
                              ? "Verified"
                              : "Not verified"}
                          </span>
                        </div>

                        <BadgeCheck size={19} className={ profile.isPhoneVerified ? "profile-verified-icon" : "profile-unverified-icon" }
                        />
                      </div>
                    </div>

                  </div>
                </div>

                {/* Account creation date */}
                <div className="profile-created-date">
                  <CalendarDays size={18} />
                  <span>
                    Member since{" "}
                    <strong>{formatDate(profile.createdAt)}</strong>
                  </span>
                </div>

                {/* Edit actions */}
                {isEditing && (
                  <div className="profile-form-actions">
                    <button type="button" className="profile-cancel-btn" onClick={handleCancel} disabled={isSaving}>
                      <X size={16} />
                      Cancel
                    </button>
                    <button type="submit" className="profile-save-btn" disabled={isSaving}>
                      {isSaving ? (
                        <>
                          <span className="spinner-border spinner-border-sm" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save changes
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Security notice */}
        <div className="profile-security-notice">
          <ShieldCheck size={22} />
          <div>
            <h3>Keep your account secure</h3>
            <p> Never share your password, payment PIN or one-time verification codes with anyone.
            </p>
            <Link to="/change-password" className="profile-change-password-link">
              Change your password
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
