
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/api";
import "./AdminDashboard.css";

interface CreatedMerchant {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  accountStatus: string;
}

interface MerchantCreationResponse {
  success: boolean;
  message: string;
  merchant: CreatedMerchant;
  invitation: {
    activationUrl: string;
    expiresAt: string;
    expiresInHours: number;
  };
}

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [createdMerchant, setCreatedMerchant] =
    useState<CreatedMerchant | null>(null);

  const [activationUrl, setActivationUrl] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCreateMerchant = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");
    setCreatedMerchant(null);
    setActivationUrl("");
    setExpiresAt("");
    setCopied(false);

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError("Please complete all merchant details.");
      return;
    }

    try {
      setLoading(true);

      const response =
        await apiRequest<MerchantCreationResponse>("/admin/merchants", {
          method: "POST",
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
          }),
        });

      setCreatedMerchant(response.merchant);
      setActivationUrl(response.invitation.activationUrl);
      setExpiresAt(response.invitation.expiresAt);
      setSuccessMessage(response.message);

      setFullName("");
      setEmail("");
      setPhone("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create merchant account."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyActivationLink = async () => {
    if (!activationUrl) return;

    try {
      await navigator.clipboard.writeText(activationUrl);
      setCopied(true);
    } catch {
      setError(
        "Unable to copy automatically. Please select and copy the activation link manually."
      );
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <section className="container admin-dashboard">
      <div className="mb-4">
        <span className="badge bg-primary mb-2">
          PLATFORM ADMINISTRATOR
        </span>

        <h2 className="fw-bold">Administrator Dashboard</h2>

        <p className="text-muted">
          Manage HomeDreams Pay and oversee platform operations.
        </p>
      </div>

      {/* Administrator Account */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-semibold mb-3">
            Administrator Account
          </h5>

          <p className="mb-2">
            <strong>Name:</strong> {user?.fullName}
          </p>

          <p className="mb-2">
            <strong>Email:</strong> {user?.email}
          </p>

          <p className="mb-0">
            <strong>Role:</strong> {user?.role}
          </p>
        </div>
      </div>

      {/* Merchant Management */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4 p-md-5">
          <div className="mb-4">
            <h4 className="fw-bold">Merchant Management</h4>

            <p className="text-muted mb-0">
              Register authorized merchants and create their account
              activation invitations.
            </p>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="alert alert-success" role="alert">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleCreateMerchant}>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="merchantFullName" className="form-label">
                  Merchant Full Name
                </label>

                <input
                  id="merchantFullName"
                  type="text"
                  className="form-control"
                  placeholder="Enter merchant's full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                  disabled={loading}
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="merchantEmail" className="form-label">
                  Email Address
                </label>

                <input
                  id="merchantEmail"
                  type="email"
                  className="form-control"
                  placeholder="merchant@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="merchantPhone" className="form-label">
                  Phone Number
                </label>

                <input
                  id="merchantPhone"
                  type="tel"
                  className="form-control"
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  minLength={7}
                  maxLength={25}
                  required
                  disabled={loading}
                />
              </div>

              <div className="col-12">
                <button
                  type="submit"
                  className="btn btn-primary px-4"
                  disabled={loading}
                >
                  {loading ? "Creating Merchant..." : "Create Merchant Account"}
                </button>
              </div>
            </div>
          </form>

          {/* Created Merchant Details */}
          {createdMerchant && activationUrl && (
            <div className="mt-5 border rounded p-3 p-md-4">
              <h5 className="fw-bold mb-3">
                Merchant Account Created
              </h5>

              <p className="mb-2">
                <strong>Name:</strong> {createdMerchant.fullName}
              </p>

              <p className="mb-2">
                <strong>Email:</strong> {createdMerchant.email}
              </p>

              <p className="mb-2">
                <strong>Phone:</strong> {createdMerchant.phone}
              </p>

              <p className="mb-3">
                <strong>Account Status:</strong>{" "}
                <span className="badge bg-warning text-dark">
                  {createdMerchant.accountStatus}
                </span>
              </p>

              <div className="alert alert-warning">
                <strong>Important:</strong> This activation link is shown
                only once. Copy it and share it securely with the merchant.
                Do not publish it or share it publicly.
              </div>

              <label className="form-label fw-semibold">
                Merchant Activation Link
              </label>

              <textarea
                className="form-control mb-3"
                rows={3}
                value={activationUrl}
                readOnly
              />

              <button
                type="button"
                className="btn btn-success"
                onClick={handleCopyActivationLink}
              >
                {copied ? "Link Copied" : "Copy Activation Link"}
              </button>

              <p className="text-muted small mt-3 mb-0">
                Invitation expires:{" "}
                {new Date(expiresAt).toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Other Management Sections */}
      <div className="row g-4">
        <div className="col-md-6 col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h5>Institution Management</h5>

              <p className="text-muted">
                Manage institutions and their payment services.
              </p>

              <span className="badge bg-secondary">
                Coming soon
              </span>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h5>Platform Overview</h5>

              <p className="text-muted">
                Monitor platform activity and operations.
              </p>

              <span className="badge bg-secondary">
                Coming soon
              </span>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-outline-danger mt-4"
        onClick={handleLogout}
      >
        Sign Out
      </button>
    </section>
  );
};

export default AdminDashboard;
