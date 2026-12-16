
import { useEffect, useState, type FormEvent } from "react";
import "./App.css";

interface BusinessProfile {
  id: number;
  businessName: string;
  ownerName: string;
  category: string;
  email: string;
  phone: string;
  location: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: BusinessProfile;
}

interface ApiLog {
  title: string;
  status: number;
  message: string;
  time: string;
  body?: unknown;
}

type Page = "overview" | "profile" | "monitor";

const API_URL =
  "https://growsphere-business-profile-api-production.up.railway.app";

function App() {
  const [page, setPage] = useState<Page>("overview");

  const [profile, setProfile] = useState<BusinessProfile | null>(null);

  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    category: "Clothing",
    email: "",
    phone: "",
    location: "",
  });

  const [apiLogs, setApiLogs] = useState<ApiLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  function addLog(
    title: string,
    status: number,
    message: string,
    body?: unknown
  ) {
    setApiLogs((previous) => [
      {
        title,
        status,
        message,
        time: new Date().toLocaleTimeString(),
        body,
      },
      ...previous,
    ]);
  }

  async function loadProfile() {
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/business-profile`
      );

      const result: ApiResponse = await response.json();

      addLog(
        "GET /api/business-profile",
        response.status,
        result.message ||
          (result.success
            ? "Business profile retrieved successfully"
            : "Request failed"),
        result
      );

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to load business profile"
        );
      }

      setProfile(result.data);

      setForm({
        businessName: result.data.businessName,
        ownerName: result.data.ownerName,
        category: result.data.category,
        email: result.data.email,
        phone: result.data.phone,
        location: result.data.location,
      });
    } catch (error) {
      addLog(
        "GET /api/business-profile",
        0,
        error instanceof Error ? error.message : "Network error"
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/api/business-profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result: ApiResponse = await response.json();

      addLog(
        "PUT /api/business-profile",
        response.status,
        result.message ||
          (result.success ? "Profile updated" : "Update failed"),
        result
      );

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Profile update failed"
        );
      }

      setProfile(result.data);
    } catch (error) {
      addLog(
        "Profile update",
        0,
        error instanceof Error ? error.message : "Network error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function checkHealth() {
    try {
      const response = await fetch(`${API_URL}/health`);
      const result = await response.json();

      addLog(
        "GET /health",
        response.status,
        result.message || "Health check completed",
        result
      );
    } catch (error) {
      addLog(
        "GET /health",
        0,
        error instanceof Error ? error.message : "Network error"
      );
    }
  }

  useEffect(() => {
    void loadProfile();
  }, []);

  const pageTitles: Record<Page, string> = {
    overview: "Business Overview",
    profile: "Business Profile",
    monitor: "API Response Monitor",
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img
            src="/growsphere-logo.jpg"
            alt="GrowSphere Logo"
            className="brand-logo"
          />
          <span>
            Grow<span>Sphere</span>
          </span>
        </div>

        <p className="side-label">WORKSPACE</p>

        <button
          type="button"
          className={`nav-item ${page === "overview" ? "active" : ""}`}
          onClick={() => setPage("overview")}
        >
          ▦ <span>Overview</span>
        </button>

        <button
          type="button"
          className={`nav-item ${page === "profile" ? "active" : ""}`}
          onClick={() => setPage("profile")}
        >
          ♙ <span>Business Profile</span>
        </button>

        <button
          type="button"
          className={`nav-item ${page === "monitor" ? "active" : ""}`}
          onClick={() => setPage("monitor")}
        >
          ⌘ <span>API Monitor</span>
        </button>

        <div className="sidebar-bottom">
          <div className="connection-dot"></div>
          <div>
            <strong>API Workspace</strong>
            <small>GrowSphere Services</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Workspace / {pageTitles[page]}
            </span>
            <h2>{pageTitles[page]}</h2>
          </div>

          <button
            type="button"
            className="refresh-button"
            onClick={() => {
              if (page === "monitor") {
                void checkHealth();
              } else {
                void loadProfile();
              }
            }}
          >
            ↻ Refresh Data
          </button>
        </header>

        {page === "overview" && (
          <>
            <section className="welcome-section">
              <div>
                <span className="eyebrow">
                  BUSINESS MANAGEMENT
                </span>
                <h1>Welcome to GrowSphere</h1>
                <p>
                  Manage your business profile and monitor your API activity.
                </p>
              </div>
              <div className="welcome-symbol">✦</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span>Business Status</span>
                <h3>{profile ? "Active" : "Unavailable"}</h3>
                <small>Profile availability</small>
              </div>

              <div className="stat-card">
                <span>API Requests</span>
                <h3>{apiLogs.length}</h3>
                <small>Requests recorded this session</small>
              </div>

              <div className="stat-card">
                <span>Business Category</span>
                <h3>{profile?.category || "—"}</h3>
                <small>Registered category</small>
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">YOUR BUSINESS</span>
                  <h2>{profile?.businessName || "Business Profile"}</h2>
                  <p>
                    {profile
                      ? `${profile.category} · ${profile.location}`
                      : loading
                        ? "Loading profile..."
                        : "Profile unavailable"}
                  </p>
                </div>
                <button
                  type="button"
                  className="health-button"
                  onClick={() => setPage("profile")}
                >
                  Open Business Profile →
                </button>
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">API ACTIVITY</span>
                  <h2>API Response Monitor</h2>
                  <p>{apiLogs.length} requests recorded this session.</p>
                </div>
                <button
                  type="button"
                  className="health-button"
                  onClick={() => setPage("monitor")}
                >
                  Open API Monitor →
                </button>
              </div>
            </section>
          </>
        )}

        {page === "profile" && (
          <section className="panel profile-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">BUSINESS DETAILS</span>
                <h2>Business Profile</h2>
              </div>
              <span className="live-badge">● Live Data</span>
            </div>

            {loading ? (
              <p className="info-message">
                Loading business profile...
              </p>
            ) : profile ? (
              <>
                <div className="business-banner">
                  <div className="business-avatar">
                    <img
                      src="/growsphere-logo.jpg"
                      alt="GrowSphere"
                    />
                  </div>
                  <div>
                    <h3>{profile.businessName}</h3>
                    <p>{profile.category} Business</p>
                  </div>
                </div>

                <form onSubmit={saveProfile}>
                  <div className="form-grid">
                    <label>
                      Business Name
                      <input
                        required
                        value={form.businessName}
                        onChange={(e) =>
                          setForm({ ...form, businessName: e.target.value })
                        }
                      />
                    </label>

                    <label>
                      Owner Name
                      <input
                        required
                        value={form.ownerName}
                        onChange={(e) =>
                          setForm({ ...form, ownerName: e.target.value })
                        }
                      />
                    </label>

                    <label>
                      Category
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({ ...form, category: e.target.value })
                        }
                      >
                        <option>Clothing</option>
                        <option>Bakery</option>
                        <option>Handmade</option>
                        <option>Grocery</option>
                        <option>Other</option>
                      </select>
                    </label>

                    <label>
                      Email Address
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                      />
                    </label>

                    <label>
                      Phone Number
                      <input
                        required
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                      />
                    </label>

                    <label>
                      Location
                      <input
                        required
                        value={form.location}
                        onChange={(e) =>
                          setForm({ ...form, location: e.target.value })
                        }
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="save-button"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes →"}
                  </button>
                </form>
              </>
            ) : (
              <div>
                <p className="error-message">
                  Business profile could not be loaded.
                </p>
                <button
                  type="button"
                  className="health-button"
                  onClick={() => void loadProfile()}
                >
                  Retry Loading →
                </button>
              </div>
            )}
          </section>
        )}

        {page === "monitor" && (
          <>
            <section className="panel endpoint-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">BACKEND SERVICES</span>
                  <h2>API Information</h2>
                </div>
              </div>

              <div className="endpoint-item">
                <span className="method get">GET</span>
                <div>
                  <strong>/health</strong>
                  <small>Server health check</small>
                </div>
              </div>

              <div className="endpoint-item">
                <span className="method get">GET</span>
                <div>
                  <strong>/api/business-profile</strong>
                  <small>Retrieve profile</small>
                </div>
              </div>

              <div className="endpoint-item">
                <span className="method put">PUT</span>
                <div>
                  <strong>/api/business-profile</strong>
                  <small>Update profile</small>
                </div>
              </div>

              <button
                type="button"
                className="health-button"
                onClick={() => void checkHealth()}
              >
                Check API Health →
              </button>
            </section>

            <section className="panel monitor-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">REAL-TIME ACTIVITY</span>
                  <h2>API Response Monitor</h2>
                  <p>
                    Actual responses received from the GrowSphere backend.
                  </p>
                </div>
                <span className="live-badge">● Session Log</span>
              </div>

              {apiLogs.length === 0 ? (
                <p className="info-message">
                  No API requests recorded yet.
                </p>
              ) : (
                <div className="logs-list">
                  {apiLogs.map((log, index) => (
                    <details
                      className="log-entry"
                      key={`${log.time}-${index}`}
                    >
                      <summary>
                        <span className="log-title">{log.title}</span>
                        <span
                          className={`status-code ${
                            log.status >= 200 && log.status < 300
                              ? "success"
                              : "failure"
                          }`}
                        >
                          {log.status === 0
                            ? "NETWORK ERROR"
                            : `${log.status} ${
                                log.status === 200 ? "OK" : ""
                              }`}
                        </span>
                        <span className="log-message">{log.message}</span>
                        <time>{log.time}</time>
                      </summary>

                      {log.body !== undefined && (
                        <pre>
                          {JSON.stringify(log.body, null, 2)}
                        </pre>
                      )}
                    </details>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <footer>
          © 2026 GrowSphere · Business Profile Management System
        </footer>
      </main>
    </div>
  );
}

export default App;
