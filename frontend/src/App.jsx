
import React, { useEffect, useState, useRef, createContext, useContext } from "react";
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  Link,
  useNavigate,
   useLocation,
} from "react-router-dom";
import {
  Activity,
  Boxes,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Database,
  Zap,
  Menu,
  X,
  Radio,
  ShieldCheck,
  Users,
  Sun,
  Moon,
  ShieldCheck as AdminShield,
  Bike,
  MapPin,
  BatteryCharging,
  Wallet,
  Wrench,
  Bell,
  Gauge,
  History,
  CalendarClock,
  Navigation,
  ArrowUpRight,
  Store,
  BookOpen,
  FlaskConical,
  FileSearch,
  GraduationCap,
  Microscope,
  FileText,
  Bot,
  Settings,
  Search,
  GitCompare,
  Heart,
  MessageCircle,
} from "lucide-react";
import api from "./api";
import WhatsAppInbox from "./components/WhatsAppInbox";

const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

function Shell({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("motointerop-theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("motointerop-theme", theme);
  }, [theme]);

  useEffect(() => {
    setOpen(false);
  }, [currentPath]);

  const role = String(user?.role || "ENGINEER").toUpperCase();
  const isSuperAdmin = Boolean(
    user?.is_superuser || role === "SUPER_ADMIN"
  );
  const roleLabel = isSuperAdmin
    ? "Super Administrator"
    : (user?.role_display || user?.role || "Workspace member");

  // One destination per navigation item: avoids duplicate React keys and
  // prevents several labels from appearing active for the same URL.
  const workspaceByRole = {
    CUSTOMER: [
      ["/customer", "Customer dashboard", Bike],
      ["/rider", "Rider ownership", Gauge],
    ],
    RIDER: [
      ["/rider", "Rider dashboard", Bike],
      ["/customer", "Ride booking", Navigation],
    ],
    DRIVER: [
      ["/driver", "Driver dashboard", Bike],
    ],
    FLEET_OPERATOR: [
      ["/fleet-manager", "Fleet operations", LayoutDashboard],
      ["/driver", "Driver operations", Bike],
      ["/customer", "Bookings", CalendarClock],
    ],
    DELIVERY_COMPANY: [
      ["/fleet-manager", "Delivery fleet", LayoutDashboard],
      ["/driver", "Driver operations", Bike],
      ["/customer", "Delivery bookings", CalendarClock],
    ],
    STATION_OPERATOR: [
      ["/station-operator", "Station operations", LayoutDashboard],
      ["/stations", "Station directory", MapPin],
    ],
    BATTERY_SUPPLIER: [
      ["/manufacturer", "Supplier workspace", Boxes],
      ["/batteries", "Battery passports", BatteryCharging],
      ["/profiles", "Product specifications", ClipboardCheck],
    ],
    FINANCIER: [
      ["/finance", "Finance workspace", Wallet],
    ],
    INSURER: [
      ["/finance", "Commercial services", Wallet],
      ["/support", "Claims & support", ShieldCheck],
    ],
    MANUFACTURER: [
      ["/manufacturer", "Manufacturer workspace", Boxes],
      ["/profiles", "Technical profiles", ClipboardCheck],
      ["/lab", "Compatibility review", Zap],
    ],
    DEALER: [
      ["/dealer", "Dealer workspace", Store],
      ["/profiles", "Product catalogue", Boxes],
    ],
    MECHANIC: [
      ["/mechanic", "Service centre", Wrench],
      ["/services", "Service records", ClipboardCheck],
    ],
    RESEARCHER: [
      ["/researcher", "Research workspace", Microscope],
      ["/datasets", "Dataset centre", Database],
      ["/analyses", "Analysis history", Activity],
    ],
    REGULATOR: [
      ["/regulator", "Regulatory workspace", ShieldCheck],
      ["/compliance", "Compliance evidence", FileText],
    ],
    PLATFORM_ADMIN: [
      ["/platform-admin", "Platform operations", Settings],
      ["/support", "Support cases", Bell],
      ["/notifications", "Notifications", Bell],
    ],
    SUPER_ADMIN: [
      ["/home", "Public landing page", LayoutDashboard],
      ["/register", "Registration page", Users],
      ["/ecosystem", "43 stakeholder workspaces", Boxes],
      ["/platform-admin", "Platform operations", Settings],
      ["/team", "Workspace team", Users],
    ],
    ENGINEER: [
      ["/", "Engineering overview", LayoutDashboard],
      ["/profiles", "Component catalogue", Boxes],
      ["/lab", "Compatibility Lab", Zap],
      ["/analyses", "Analysis history", Activity],
      ["/contracts", "Interface contracts", ClipboardCheck],
      ["/datasets", "Dataset centre", Database],
      ["/simulator", "BMS / CAN simulator", Radio],
      ["/compliance", "Compliance evidence", ShieldCheck],
      ["/team", "Workspace team", Users],
    ],
  };

  const ecosystemByRole = {
    CUSTOMER: [
      ["/wallet", "Wallet & payments", Wallet],
      ["/marketplace", "Marketplace", Store],
      ["/finance", "Finance options", Wallet],
      ["/batteries", "Battery passport", BatteryCharging],
      ["/services", "Maintenance", Wrench],
    ],
    RIDER: [
      ["/wallet", "Wallet & payments", Wallet],
      ["/marketplace", "Marketplace", Store],
      ["/finance", "Finance options", Wallet],
      ["/batteries", "Battery passport", BatteryCharging],
      ["/services", "Maintenance", Wrench],
      ["/stations", "Energy network", MapPin],
    ],
    DRIVER: [
      ["/wallet", "Earnings & payments", Wallet],
      ["/marketplace", "Marketplace", Store],
      ["/batteries", "Battery passport", BatteryCharging],
      ["/services", "Maintenance", Wrench],
      ["/stations", "Energy network", MapPin],
    ],
    FLEET_OPERATOR: [
      ["/wallet", "Payments", Wallet],
      ["/marketplace", "Marketplace", Store],
      ["/finance", "Fleet finance", Wallet],
      ["/batteries", "Battery lifecycle", BatteryCharging],
      ["/services", "Maintenance", Wrench],
      ["/stations", "Energy network", MapPin],
    ],
    DELIVERY_COMPANY: [
      ["/wallet", "Payments", Wallet],
      ["/marketplace", "Marketplace", Store],
      ["/finance", "Fleet finance", Wallet],
      ["/batteries", "Battery lifecycle", BatteryCharging],
      ["/services", "Maintenance", Wrench],
      ["/stations", "Energy network", MapPin],
    ],
    STATION_OPERATOR: [
      ["/batteries", "Battery inventory", BatteryCharging],
      ["/wallet", "Transactions", Wallet],
      ["/marketplace", "Marketplace", Store],
      ["/finance", "Commercial finance", Wallet],
    ],
    BATTERY_SUPPLIER: [
      ["/lab", "Compatibility Lab", Zap],
      ["/contracts", "Interface contracts", ClipboardCheck],
      ["/compliance", "Compliance evidence", ShieldCheck],
      ["/stations", "Energy network", MapPin],
      ["/marketplace", "Marketplace", Store],
      ["/finance", "Commercial finance", Wallet],
    ],
    FINANCIER: [
      ["/wallet", "Transactions", Wallet],
      ["/marketplace", "Marketplace", Store],
    ],
    INSURER: [
      ["/wallet", "Payments", Wallet],
      ["/marketplace", "Marketplace", Store],
      ["/batteries", "Battery records", BatteryCharging],
    ],
    MANUFACTURER: [
      ["/batteries", "Battery passports", BatteryCharging],
      ["/contracts", "Interface contracts", ClipboardCheck],
      ["/compliance", "Compliance evidence", ShieldCheck],
      ["/datasets", "Technical datasets", Database],
      ["/marketplace", "Marketplace", Store],
      ["/finance", "Commercial finance", Wallet],
    ],
    DEALER: [
      ["/marketplace", "Marketplace", Store],
      ["/wallet", "Payments", Wallet],
      ["/finance", "Asset finance", Wallet],
      ["/services", "After-sales service", Wrench],
      ["/batteries", "Battery records", BatteryCharging],
    ],
    MECHANIC: [
      ["/batteries", "Battery passports", BatteryCharging],
      ["/marketplace", "Parts marketplace", Store],
      ["/wallet", "Payments", Wallet],
    ],
    RESEARCHER: [
      ["/profiles", "Component catalogue", Boxes],
      ["/lab", "Compatibility Lab", Zap],
      ["/contracts", "Interface contracts", ClipboardCheck],
      ["/compliance", "Standards & evidence", ShieldCheck],
      ["/marketplace", "Ecosystem directory", Store],
    ],
    REGULATOR: [
      ["/datasets", "Datasets", Database],
      ["/analyses", "Analysis history", Activity],
      ["/profiles", "Technical profiles", Boxes],
      ["/lab", "Compatibility evidence", Zap],
    ],
    PLATFORM_ADMIN: [
      ["/team", "Workspace team", Users],
      ["/compliance", "Compliance", ShieldCheck],
    ],
    SUPER_ADMIN: [
      ["/compliance", "Compliance", ShieldCheck],
      ["/datasets", "Datasets", Database],
    ],
    ENGINEER: [
      ["/marketplace", "Ecosystem marketplace", Store],
      ["/finance", "Finance services", Wallet],
      ["/stations", "Charging & swap stations", MapPin],
      ["/batteries", "Battery passports", BatteryCharging],
      ["/services", "Service records", Wrench],
    ],
  };

  const accountLinks = [
    ["/whatsapp-inbox", "WhatsApp Inbox", MessageCircle],
    ["/notifications", "Notifications", Bell],
    ["/support", "Help & support", Users],
    ["/copilot", "AI Copilot", Bot],
  ];

  const dedupeLinks = (items) => {
    const seen = new Set();
    return items.filter(([to]) => {
      if (seen.has(to)) return false;
      seen.add(to);
      return true;
    });
  };

  const workspaceLinks = workspaceByRole[role] || workspaceByRole.ENGINEER;
  const ecosystemLinks = ecosystemByRole[role] || ecosystemByRole.ENGINEER;
  ecosystemLinks.unshift(["/ecosystem", "All ecosystem workspaces", Boxes]);
  const seenNavigationPaths = new Set();
  const groups = [
    { label: "WORKSPACE", links: workspaceLinks },
    { label: "ECOSYSTEM", links: ecosystemLinks },
    { label: "ACCOUNT", links: accountLinks },
  ].map((group) => ({
    ...group,
    links: dedupeLinks(group.links).filter(([to]) => {
      if (seenNavigationPaths.has(to)) return false;
      seenNavigationPaths.add(to);
      return true;
    }),
  })).filter((group) => group.links.length > 0);

  const routeTitles = {
    "/": "Engineering overview",
    "/customer": "Customer mobility",
    "/ecosystem": "Ecosystem workspaces",
    "/rider": "Rider ownership",
    "/driver": "Driver operations",
    "/wallet": "Wallet & payments",
    "/support": "Help & safety",
    "/stations": "Charging & swap network",
    "/station-operator": "Station operations",
    "/marketplace": "Electric mobility marketplace",
    "/finance": "Finance & commercial services",
    "/batteries": "Battery lifecycle",
    "/services": "Maintenance & service records",
    "/copilot": "MotoInterop Copilot",
    "/notifications": "Notifications & preferences",
    "/whatsapp-inbox": "WhatsApp Inbox",
    "/admin": "Control centre",
    "/platform-admin": "Platform operations",
    "/manufacturer": "Manufacturer workspace",
    "/fleet-manager": "Fleet operations",
    "/mechanic": "Service centre",
    "/dealer": "Dealer workspace",
    "/researcher": "Research workspace",
    "/regulator": "Regulatory workspace",
    "/profiles": "Component catalogue",
    "/lab": "Compatibility Lab",
    "/analyses": "Analysis history",
    "/contracts": "Interface contracts",
    "/datasets": "Dataset centre",
    "/simulator": "BMS / CAN simulator",
    "/compliance": "Compliance evidence",
    "/team": "Workspace team",
  };
  const currentTitle = routeTitles[currentPath] || "MotoInterop workspace";
  const isDedicatedStakeholderWorkspace = /^\/ecosystem\/[^/]+$/.test(currentPath);

  // Stakeholder workspaces own their navigation. Their workspace switcher
  // remains inside the dashboard; do not wrap them in the global sidebar.
  if (isDedicatedStakeholderWorkspace || currentPath === "/home") return <>{children}</>;

  return (
    <div className="app-shell">
      {open && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brandmark">M</div>
          <div>
            <b>MOTO<span>INTEROP</span></b>
            <small>MOBILITY INTELLIGENCE</small>
          </div>
        </div>

        <div className="workspace-identity">
          <span className="workspace-label">YOUR WORKSPACE</span>
          <strong>{roleLabel}</strong>
        </div>

        <nav className="sidebar-navigation" aria-label="Main navigation">
          {groups.map((group) => (
            <div className="sidebar-nav-group" key={group.label}>
              <div className="sidebar-nav-heading">{group.label}</div>
              {group.links.map(([to, label, Icon]) => (
                <NavLink
                  end
                  to={to}
                  key={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => isActive ? "active" : ""}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
          {isSuperAdmin && (
            <div className="sidebar-nav-group">
              <div className="sidebar-nav-heading">GOVERNANCE</div>
              <NavLink
                end
                to="/admin"
                onClick={() => setOpen(false)}
                className={({ isActive }) => isActive ? "active" : ""}
              >
                <AdminShield size={18} />
                <span>Super Admin Centre</span>
              </NavLink>
            </div>
          )}
        </nav>

        <div className="side-bottom">
          <div className="user-chip">
            <div className="avatar">{user?.username?.[0]?.toUpperCase() || "U"}</div>
            <div className="user-chip-copy">
              <b>{user?.username || "Account"}</b>
              <small>{roleLabel}</small>
            </div>
          </div>
          <button className="nav-button" onClick={logout}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="mobile-menu"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            type="button"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <div className="topbar-heading">
            <span className="eyebrow">MOTOINTEROP · MOBILITY INTELLIGENCE</span>
            <h1>{currentTitle}</h1>
          </div>
          <div className="topbar-actions">
            <span className="top-status"><i /> Workspace active</span>
            <button
              className="theme-toggle"
              type="button"
              onClick={() => setTheme((value) => value === "dark" ? "light" : "dark")}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            <div className="top-avatar" title={roleLabel}>
              {user?.username?.[0]?.toUpperCase() || "U"}
            </div>
          </div>
        </header>
        <section className="page">{children}</section>
      </main>
    </div>
  );
}

function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.non_field_errors?.[0] ||
        "Unable to sign in. Check your credentials and backend connection."
      );
    } finally {
      setBusy(false);
    }
  }

  async function requestPasswordReset(e) {
  e.preventDefault();
  setError("");
  setNotice("");
  setBusy(true);

  try {
    const response = await api.post("/auth/password-reset/", {
      email: resetEmail.trim(),
    });

    setNotice(response.data.detail);
  } catch (err) {
    setError(
      err.response?.data?.detail ||
      "Unable to process your request. Please try again."
    );
  } finally {
    setBusy(false);
  }
}

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-copy">
          <span className="auth-kicker">ENGINEERING INTEROPERABILITY</span>
          <h2>Engineering clarity<br /><em>starts here.</em></h2>
          <p>Evidence-led engineering for electric mobility systems.</p>
          <div className="auth-proof">
            <span>COMPONENT PROFILES</span>
            <span>COMPATIBILITY EVIDENCE</span>
            <span>TRACEABLE DECISIONS</span>
          </div>
        </div>
      </div>

      <section className="auth-card auth-card-light">
        <div className="brand">
          <div className="brandmark">M</div>
          <div><b>MOTO<span>INTEROP</span></b><small>ENGINEERING LAB</small></div>
        </div>

        {forgotMode ? (
          <>
            <div className="auth-kicker">ACCOUNT RECOVERY</div>
            <h1>Reset your password.</h1>
            <p className="auth-intro">Enter the email address linked to your account. We’ll use it to send a secure reset link once email recovery is connected.</p>
            <form onSubmit={requestPasswordReset}>
              <label>
                Registered email address
                <input
                  type="email"
                  name="reset_email"
                  autoComplete="email"
                  value={resetEmail}
                  onChange={(e) => { setResetEmail(e.target.value); setNotice(""); }}
                  placeholder="you@example.com"
                  required
                />
              </label>
              {notice && <div className="auth-notice" role="status">{notice}</div>}
              <button className="primary full" type="submit" disabled={busy}>
  {busy ? "Sending reset link..." : "Request password reset"}
</button>
            </form>
            <div className="auth-switch">
              Remembered your password?{" "}
              <button type="button" onClick={() => { setForgotMode(false); setNotice(""); setError(""); }}>Back to sign in</button>
            </div>
          </>
        ) : (
          <>
            <div className="auth-kicker">SECURE WORKSPACE ACCESS</div>
            <h1>Welcome back.</h1>
            <p className="auth-intro">Sign in to your engineering workspace.</p>

            <form onSubmit={submit}>
              <label>
                Username
                <input
                  name="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Your username"
                  required
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </label>

              <div className="auth-forgot-row">
                <button type="button" onClick={() => { setForgotMode(true); setError(""); setNotice(""); }}>
                  Forgot password?
                </button>
              </div>

              {error && <div className="auth-error" role="alert">{error}</div>}

              <button className="primary full" type="submit" disabled={busy}>
                {busy ? "Signing in..." : "Sign in to workspace"}
              </button>
            </form>

            <div className="auth-switch">
              New to MotoInterop?{" "}
              <button type="button" onClick={() => nav("/register")}>
                Create an account
              </button>
            </div>
          </>
        )}

        <p className="auth-foot">
          Access is restricted to authorised workspace members.
        </p>
      </section>
    </div>
  );
}

function VerifyEmail() {
  const location = useLocation();
  const nav = useNavigate();

  const params = new URLSearchParams(location.search);
  const uid = params.get("uid") || "";
  const token = params.get("token") || "";

  const [email, setEmail] = useState(location.state?.email || "");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);

  async function confirmEmail() {
  setBusy(true);
  setError("");
  setNotice("");

  try {
    const response = await api.post(
      "/auth/email-verification/confirm/",
      { uid, token }
    );

    setVerified(true);
    setNotice(response.data.detail);
  } catch (err) {
    setError(
      err.response?.data?.detail ||
      "Email verification failed. Your link may have expired."
    );
  } finally {
    setBusy(false);
  }
}
  async function resend(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim()) {
      setError("Enter your registered email address.");
      return;
    }

    setBusy(true);

    try {
      const response = await api.post(
        "/auth/email-verification/",
        { email: email.trim() }
      );

      setNotice(response.data.detail);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "We could not process your request. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-copy">
          <span className="auth-kicker">ACCOUNT SECURITY</span>
          <h2>One identity.<br /><em>Connected mobility.</em></h2>
          <p>Verifying your identity is the first step into MotoInterop.</p>
        </div>
      </div>

      <section className="auth-card auth-card-light">
        <div className="brand">
          <div className="brandmark">M</div>
          <div>
            <b>MOTO<span>INTEROP</span></b>
            <small>ENGINEERING LAB</small>
          </div>
        </div>

        <div className="auth-kicker">EMAIL VERIFICATION</div>

        <h1>
          {verified ? "Your email is verified." : "Verify your email address."}
        </h1>

        <p className="auth-intro">
          {verified
            ? "Your MotoInterop account is now activated. You can sign in."
            : "Check your inbox for a verification link to activate your MotoInterop account."}
        </p>

        {busy && (
          <div className="auth-notice" role="status">
            Processing your request...
          </div>
        )}

        {notice && (
          <div className="auth-notice" role="status">
            {notice}
          </div>
        )}

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

       {verified ? (
  <button
    className="auth-submit"
    onClick={() => nav("/login", { replace: true })}
  >
    Continue to sign in
  </button>
) : uid && token ? (
  <button
    className="auth-submit"
    onClick={confirmEmail}
    disabled={busy}
  >
    {busy ? "Verifying..." : "Verify my email"}
  </button>
) : (
  <>
    <form onSubmit={resend}>
      <label>
        Registered email address
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>

      <button
        className="auth-submit"
        type="submit"
        disabled={busy}
      >
        {busy ? "Sending..." : "Resend verification email"}
      </button>
    </form>

    <p className="auth-intro">
      Already verified? <Link to="/login">Sign in</Link>
    </p>
  </>
)}
      </section>
    </div>
  );
}

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const location = useLocation();
  const nav = useNavigate();

  const params = new URLSearchParams(location.search);
  const uid = params.get("uid") || "";
  const token = params.get("token") || "";

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      const response = await api.post(
        "/auth/password-reset/confirm/",
        { uid, token, password }
      );

      setNotice(response.data.detail);
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.password?.join(" ") ||
        data?.detail ||
        "Password reset failed. Your link may have expired."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-copy">
          <span className="auth-kicker">ACCOUNT SECURITY</span>
          <h2>Secure access.<br /><em>Renewed.</em></h2>
          <p>Protecting access to your MotoInterop workspace.</p>
        </div>
      </div>

      <section className="auth-card auth-card-light">
        <div className="brand">
          <div className="brandmark">M</div>
          <div>
            <b>MOTO<span>INTEROP</span></b>
            <small>ENGINEERING LAB</small>
          </div>
        </div>

        <div className="auth-kicker">PASSWORD RECOVERY</div>
        <h1>Choose a new password.</h1>
        <p className="auth-intro">
          Enter a new password to secure your account.
        </p>

        <form onSubmit={submit}>
          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <label>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </label>

          {error && (
            <div className="auth-error" role="alert">{error}</div>
          )}

          {notice && (
            <div className="auth-notice" role="status">{notice}</div>
          )}

          {notice ? (
            <button
              type="button"
              className="primary full"
              onClick={() => nav("/login")}
            >
              Return to sign in
            </button>
          ) : (
            <button
              className="primary full"
              type="submit"
              disabled={busy || !uid || !token}
            >
              {busy ? "Updating password..." : "Reset password"}
            </button>
          )}
        </form>

        {!uid || !token ? (
          <div className="auth-error" role="alert">
            This reset link is incomplete or invalid.
          </div>
        ) : null}
      </section>
    </div>
  );
}

function Register() {
  const { register } = useAuth();
  const nav = useNavigate();

  const [step, setStep] = useState(1);
  const [accountType, setAccountType] = useState("individual");
  const [categories, setCategories] = useState([]);
  const [otherCategory, setOtherCategory] = useState("");
  const [services, setServices] = useState([]);
  const [profile, setProfile] = useState({
    motorcycleMake: "",
    motorcycleModel: "",
    motorcycleYear: "",
    registrationNumber: "",
    chassisNumber: "",
    engineeringSpecialisation: "",
    engineeringExperience: "",
    organisationType: "",
    website: "",
    businessRegistration: "",
    products: "",
    stationName: "",
    stationAddress: "",
    stationCounty: "",
    stationCapacity: "",
    fleetSize: "",
    serviceSpecialisation: "",
    researchArea: "",
    professionalDetails: "",
  });

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    organisation_name: "",
    phone_number: "",
    sms_opt_in: false,
    email_opt_in: false,
    whatsapp_opt_in: false,
    username: "",
    email: "",
    password: "",
    password_confirm: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const turnstileContainerRef = useRef(null);
const turnstileWidgetId = useRef(null);

const [turnstileToken, setTurnstileToken] = useState("");
const [captchaError, setCaptchaError] = useState("");

useEffect(() => {
  if (step !== 3) return;

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  if (!siteKey) {
    setCaptchaError("CAPTCHA configuration is missing.");
    return;
  }

  let cancelled = false;
  let script = document.querySelector(
    'script[data-motointerop-turnstile="true"]'
  );

  const renderWidget = () => {
    if (
      cancelled ||
      !turnstileContainerRef.current ||
      !window.turnstile ||
      turnstileWidgetId.current !== null
    ) {
      return;
    }

    turnstileWidgetId.current = window.turnstile.render(
      turnstileContainerRef.current,
      {
        sitekey: siteKey,
        callback: (token) => {
          setTurnstileToken(token);
          setCaptchaError("");
        },
        "expired-callback": () => {
          setTurnstileToken("");
          setCaptchaError("CAPTCHA expired. Please verify again.");
        },
        "error-callback": () => {
          setTurnstileToken("");
          setCaptchaError("CAPTCHA could not load. Please try again.");
        },
      }
    );
  };

  const handleLoad = () => renderWidget();

  if (window.turnstile) {
    renderWidget();
  } else {
    if (!script) {
      script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.dataset.motointeropTurnstile = "true";
      document.head.appendChild(script);
    }

    script.addEventListener("load", handleLoad);
  }

  return () => {
    cancelled = true;

    if (turnstileWidgetId.current !== null && window.turnstile) {
      window.turnstile.remove(turnstileWidgetId.current);
      turnstileWidgetId.current = null;
    }

    script?.removeEventListener("load", handleLoad);
  };
}, [step]);


  const individualCategoryOptions = [
    "Rider / Motorcycle owner",
    "Driver / Rider service provider",
    "Engineer",
    "Mechanic / Service centre",
    "Researcher / University",
    "Other",
  ];

  const organisationCategoryOptions = [
    "Motorcycle manufacturer",
    "Battery manufacturer",
    "Swap-station operator",
    "Charging-station operator",
    "Fleet manager",
    "Dealer / Distributor",
    "Regulator / Inspector",
    "Investor / Business partner",
    "Energy provider",
    "Insurance provider",
    "Delivery company",
    "Other",
  ];

  const categoryOptions = accountType === "organisation"
    ? organisationCategoryOptions
    : individualCategoryOptions;

  const serviceOptions = [
    "Motorcycle and vehicle management",
    "Battery swapping and station discovery",
    "Battery and charging management",
    "Engineering compatibility analysis",
    "Fleet tracking and maintenance",
    "Payments and transaction management",
    "Technical research and data analysis",
    "Compliance and evidence management",
    "Business and operational analytics",
  ];

  const hasCategory = (...names) => categories.some((item) => names.includes(item));

  function update(e) {
    setForm((old) => ({ ...old, [e.target.name]: e.target.value }));
  }

  function updateProfile(e) {
    setProfile((old) => ({ ...old, [e.target.name]: e.target.value }));
  }

  function toggleSelection(value, list, setter) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  function changeAccountType(nextType) {
    setAccountType(nextType);
    setCategories([]);
    setOtherCategory("");
    setError("");
  }

  function nextStep() {
    setError("");
    if (step === 1 && !accountType) {
      setError("Please select an account type.");
      return;
    }
    if (step === 2 && categories.length === 0) {
      setError("Please select at least one user category.");
      return;
    }
    if (categories.includes("Other") && !otherCategory.trim()) {
      setError("Please specify your other user category.");
      return;
    }
    setStep((current) => Math.min(current + 1, 3));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.password_confirm) {
      setError("Your passwords do not match.");
      return;
    }
    if (!turnstileToken) {
  setError("Please complete the security verification.");
  return;
}

    setBusy(true);
    try {
      // Preserve the existing Django registration contract.
      // Profile selections will be persisted when backend profile APIs are added.
      const registrationData = {
        username: form.username.trim(),
        email: form.email.trim(),
        captcha_token: turnstileToken,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        password: form.password,
        password_confirm: form.password_confirm,
        account_type: accountType,
        phone_number: form.phone_number.trim(),
        sms_opt_in: form.sms_opt_in,
        email_opt_in: form.email_opt_in,
        whatsapp_opt_in: form.whatsapp_opt_in,
        organisation_name: form.organisation_name.trim(),
        stakeholder_categories: categories.map((item) => item === "Other" ? otherCategory.trim() : item),
        service_preferences: services,
        profile_data: profile,
        role: categories.includes("Driver / Rider service provider") ? "DRIVER"
          : categories.includes("Rider / Motorcycle owner") ? "CUSTOMER"
          : categories.includes("Motorcycle manufacturer") ? "MANUFACTURER"
          : categories.includes("Battery manufacturer") ? "BATTERY_SUPPLIER"
          : categories.includes("Swap-station operator") || categories.includes("Charging-station operator") ? "STATION_OPERATOR"
          : categories.includes("Fleet manager") ? "FLEET_OPERATOR"
          : categories.includes("Mechanic / Service centre") ? "MECHANIC"
          : categories.includes("Dealer / Distributor") ? "DEALER"
          : categories.includes("Researcher / University") ? "RESEARCHER"
          : categories.includes("Regulator / Inspector") ? "REGULATOR" : "ENGINEER",
      };
      await register(registrationData);
    } catch (err) {
      const data = err.response?.data;
      setTurnstileToken("");

if (window.turnstile && turnstileWidgetId.current !== null) {
  window.turnstile.reset(turnstileWidgetId.current);
}
      setError(
        data?.detail ||
        Object.entries(data || {})
          .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`)
          .join(" · ") ||
        "Registration could not be completed. Check your details and backend connection."
      );
    } finally {
      setBusy(false);
    }
  }

  const field = (label, name, placeholder = "", type = "text") => (
    <label className="registration-field" key={name}>
      {label}
      <input
        type={type}
        name={name}
        value={profile[name]}
        onChange={updateProfile}
        placeholder={placeholder}
      />
    </label>
  );

  function renderCategoryProfiles() {
    return (
      <div className="registration-profile-sections">
        <p className="registration-description">
          These details help us prepare the right workspace. You can complete
          optional information later in your profile.
        </p>

        {hasCategory("Rider / Motorcycle owner") && (
          <section className="registration-profile-card">
            <h3>Motorcycle details</h3>
            <p>Register a motorcycle now or add it later from your rider dashboard.</p>
            <div className="auth-fields-two">
              {field("Motorcycle make", "motorcycleMake", "e.g. Roam, Spiro")}
              {field("Motorcycle model", "motorcycleModel", "Model name")}
              {field("Model year", "motorcycleYear", "e.g. 2026")}
              {field("Registration number", "registrationNumber", "Optional")}
              {field("Chassis / VIN number", "chassisNumber", "Optional")}
            </div>
          </section>
        )}

        {hasCategory("Engineer") && (
          <section className="registration-profile-card">
            <h3>Engineering profile</h3>
            <div className="auth-fields-two">
              {field("Specialisation", "engineeringSpecialisation", "e.g. Electrical, mechanical, software")}
              {field("Years of experience", "engineeringExperience", "e.g. 3")}
            </div>
          </section>
        )}

        {hasCategory(
          "Motorcycle manufacturer", "Battery manufacturer",
          "Dealer / Distributor", "Energy provider", "Insurance provider",
          "Delivery company", "Investor / Business partner"
        ) && (
          <section className="registration-profile-card">
            <h3>Business / organisation profile</h3>
            <div className="auth-fields-two">
              {field("Organisation type", "organisationType", "Company, institution, partnership...")}
              {field("Website", "website", "https://example.com", "url")}
              {field("Business registration number", "businessRegistration", "Optional")}
            </div>
            {field("Products or services", "products", "Briefly describe what your organisation provides")}
          </section>
        )}

        {hasCategory("Swap-station operator", "Charging-station operator") && (
          <section className="registration-profile-card">
            <h3>Station information</h3>
            {field("Station / business name", "stationName", "Name of your station or business")}
            <div className="auth-fields-two">
              {field("Station address", "stationAddress", "Street, area or landmark")}
              {field("County", "stationCounty", "e.g. Nairobi")}
              {field("Battery / charging capacity", "stationCapacity", "Optional capacity")}
            </div>
          </section>
        )}

        {hasCategory("Fleet manager") && (
          <section className="registration-profile-card">
            <h3>Fleet information</h3>
            {field("Approximate fleet size", "fleetSize", "Number of motorcycles / vehicles")}
            {field("Organisation or fleet name", "organisationType", "Fleet or company name")}
          </section>
        )}

        {hasCategory("Mechanic / Service centre") && (
          <section className="registration-profile-card">
            <h3>Service centre profile</h3>
            {field("Service specialisation", "serviceSpecialisation", "e.g. Battery diagnostics, electrical repairs")}
            {field("Service centre location", "stationAddress", "Town, county or address")}
          </section>
        )}

        {hasCategory("Researcher / University", "Regulator / Inspector") && (
          <section className="registration-profile-card">
            <h3>Research / regulatory profile</h3>
            {field("Institution / department", "organisationType", "Institution or department")}
            {field("Research or oversight area", "researchArea", "Area of interest or responsibility")}
          </section>
        )}

        {hasCategory("Other") && (
          <section className="registration-profile-card">
            <h3>Additional professional information</h3>
            {field("Your role or organisation", "professionalDetails", otherCategory)}
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-copy">
          <span className="auth-kicker">JOIN THE MOBILITY ECOSYSTEM</span>
          <h2>One ecosystem.<br /><em>Many possibilities.</em></h2>
          <p>Connect with the people, technology and infrastructure shaping electric mobility.</p>
          <div className="auth-proof">
            <span>ENGINEERING</span>
            <span>ELECTRIC MOBILITY</span>
            <span>INTEROPERABILITY</span>
          </div>
        </div>
      </div>

      <section className="auth-card auth-card-light">
        <div className="brand">
          <div className="brandmark">M</div>
          <div><b>MOTO<span>INTEROP</span></b><small>MOBILITY ECOSYSTEM</small></div>
        </div>

        <div className="auth-kicker">CREATE YOUR ACCOUNT</div>
        <h1>Join MotoInterop.</h1>
        <p className="auth-intro">Tell us how you participate in the electric-mobility ecosystem.</p>

        <div className="registration-progress">
          {[1, 2, 3].map((number) => (
            <div key={number} className={`registration-step ${step === number ? "active" : step > number ? "complete" : ""}`}>
              <span>{number}</span>
              <small>{number === 1 ? "Account" : number === 2 ? "Your role" : "Details"}</small>
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="registration-panel">
            <h2>What type of account do you need?</h2>
            <p className="registration-description">Choose how you will participate in MotoInterop.</p>
            <div className="registration-choice-grid">
              <button type="button" className={`registration-choice ${accountType === "individual" ? "selected" : ""}`} onClick={() => changeAccountType("individual")}>
                <span className="registration-choice-icon">👤</span>
                <strong>Individual</strong>
                <small>For riders, engineers, researchers and professionals.</small>
              </button>
              <button type="button" className={`registration-choice ${accountType === "organisation" ? "selected" : ""}`} onClick={() => changeAccountType("organisation")}>
                <span className="registration-choice-icon">🏢</span>
                <strong>Organisation</strong>
                <small>For companies, manufacturers, stations and institutions.</small>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="registration-panel">
            <h2>{accountType === "individual" ? "Which individual roles apply to you?" : "What type of organisation are you?"}</h2>
            <p className="registration-description">{accountType === "individual" ? "Choose the roles that describe you. You can select more than one." : "Choose the categories that describe your organisation. You can select more than one."}</p>
            <div className="registration-options" role="group" aria-label={accountType === "individual" ? "Individual categories" : "Organisation categories"}>
              {categoryOptions.map((category) => (
                <label key={category} className={`registration-option ${categories.includes(category) ? "selected" : ""}`}>
                  <input type="checkbox" checked={categories.includes(category)} onChange={() => toggleSelection(category, categories, setCategories)} />
                  <span>{category}</span>
                </label>
              ))}
            </div>
            {categories.includes("Other") && (
              <label className="registration-field">
                Specify your category
                <input value={otherCategory} onChange={(e) => setOtherCategory(e.target.value)} placeholder="Enter your profession or organisation type" required />
              </label>
            )}
          </div>
        )}

        {step === 3 && (
          <form onSubmit={submit} className="register-form">
            <h2>Complete your profile</h2>
            {accountType === "organisation" && (
              <label className="registration-field">
                Organisation name
                <input name="organisation_name" value={form.organisation_name} onChange={update} placeholder="Registered organisation name" required />
              </label>
            )}

            <div className="auth-fields-two">
              <label className="registration-field">First name
                <input name="first_name" value={form.first_name} onChange={update} autoComplete="given-name" required />
              </label>
              <label className="registration-field">Last name
                <input name="last_name" value={form.last_name} onChange={update} autoComplete="family-name" required />
              </label>
            </div>

            <label className="registration-field">Username
              <input name="username" value={form.username} onChange={update} autoComplete="username" minLength="3" required />
            </label>
            <label className="registration-field">Email address
              <input type="email" name="email" value={form.email} onChange={update} autoComplete="email" required />
            </label>
            <label className="registration-field">Mobile number
              <input type="tel" name="phone_number" value={form.phone_number} onChange={update} autoComplete="tel" placeholder="+254 7XX XXX XXX" required />
            </label>
            <div className="registration-communication-consent">
              <strong>Communication preferences</strong>
              <label><input type="checkbox" name="sms_opt_in" checked={form.sms_opt_in} onChange={(e)=>setForm(old=>({...old,sms_opt_in:e.target.checked}))}/> SMS notifications</label>
              <label><input type="checkbox" name="email_opt_in" checked={form.email_opt_in} onChange={(e)=>setForm(old=>({...old,email_opt_in:e.target.checked}))}/> Email notifications</label>
              <label><input type="checkbox" name="whatsapp_opt_in" checked={form.whatsapp_opt_in} onChange={(e)=>setForm(old=>({...old,whatsapp_opt_in:e.target.checked}))}/> WhatsApp messages</label>
            </div>
            <div className="auth-fields-two">
  <label className="registration-field">
    Password
    <div className="password-input-wrap">
      <input
        type={showPassword ? "text" : "password"}
        name="password"
        value={form.password}
        onChange={update}
        autoComplete="new-password"
        minLength="8"
        required
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setShowPassword((value) => !value)}
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? "Hide" : "Show"}
      </button>
    </div>
  </label>

  <label className="registration-field">
    Confirm password
    <div className="password-input-wrap">
      <input
        type={showConfirmPassword ? "text" : "password"}
        name="password_confirm"
        value={form.password_confirm}
        onChange={update}
        autoComplete="new-password"
        minLength="8"
        required
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setShowConfirmPassword((value) => !value)}
        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
      >
        {showConfirmPassword ? "Hide" : "Show"}
      </button>
    </div>
  </label>
</div>

            <div className="registration-summary">
              <strong>Account type</strong>
              <span>{accountType === "individual" ? "Individual" : "Organisation"}</span>
              <strong>Selected categories</strong>
              <span>{categories.map((item) => item === "Other" ? otherCategory : item).join(", ")}</span>
            </div>





            <div className="registration-captcha">
  <h3>Security verification</h3>
  <p>Verify that you are human before creating your account.</p>

  <div ref={turnstileContainerRef}></div>

  {captchaError && (
    <div className="auth-error" role="alert">
      {captchaError}
    </div>
  )}
</div>

{error && <div className="auth-error" role="alert">{error}</div>}

<button
  className="primary full"
  type="submit"
  disabled={busy || !turnstileToken}
>
  {busy ? "Creating account…" : "Create MotoInterop account"}
  <span> →</span>
</button>
          </form>
        )}

        {error && step !== 3 && <div className="auth-error" role="alert">{error}</div>}

        <div className="registration-navigation">
          {step > 1 ? (
            <button type="button" className="registration-back" onClick={() => { setError(""); setStep((current) => current - 1); }} disabled={busy}>← Back</button>
          ) : (
            <button type="button" className="registration-back" onClick={() => nav("/login")}>← Sign in</button>
          )}
          {step < 3 && <button type="button" className="primary registration-next" onClick={nextStep}>Continue →</button>}
        </div>

        <div className="auth-switch">Already registered? <button type="button" onClick={() => nav("/login")}>Sign in</button></div>
        <p className="auth-foot">Access to platform features depends on account verification and assigned permissions.</p>
      </section>
    </div>
  );
}





function NotificationsDashboard() {
  const [items, setItems] = useState([]);
  const [prefs, setPrefs] = useState({
    sms_opt_in: false,
    email_opt_in: false,
    whatsapp_opt_in: false,
  });
  const [notice, setNotice] = useState("");

  async function load() {
    try {
      const [notificationsResponse, preferencesResponse] = await Promise.all([
        api.get("/mobility/notifications/"),
        api.get("/mobility/notifications/preferences/"),
      ]);
      setItems(notificationsResponse.data);
      setPrefs(preferencesResponse.data);
    } catch {
      setNotice("Notifications could not be loaded. Check your connection and try again.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(field, value) {
    const previous = prefs;
    const next = { ...prefs, [field]: value };
    setPrefs(next);
    setNotice("");
    try {
      await api.patch("/mobility/notifications/preferences/", { [field]: value });
      setNotice("Communication preferences updated.");
    } catch {
      setPrefs(previous);
      setNotice("Could not save this preference. Your previous setting has been restored.");
    }
  }

  return (
    <div className="mobility-page">
      <div className="mobility-heading">
        <div>
          <span className="eyebrow">ACCOUNT COMMUNICATIONS</span>
          <h1>Notifications & preferences.</h1>
          <p>Manage how MotoInterop contacts you and review recent messages.</p>
        </div>
      </div>

      <section className="mobility-card">
        <h2>Communication preferences</h2>
        {[
          ["sms_opt_in", "SMS notifications"],
          ["email_opt_in", "Email notifications"],
          ["whatsapp_opt_in", "WhatsApp notifications"],
        ].map(([key, label]) => (
          <label className="mobility-check" key={key}>
            <input
              type="checkbox"
              checked={Boolean(prefs[key])}
              onChange={(event) => save(key, event.target.checked)}
            />
            {label}
          </label>
        ))}
        <p className="mobility-muted">
          Essential account verification and service messages may still be required
          to complete a requested action. Marketing messages require separate consent.
        </p>
      </section>

      <section className="mobility-card">
        <h2>Recent notifications</h2>
        {items.length ? items.map((item) => (
          <article className="mobility-request" key={item.id}>
            <div>
              <b>{item.subject || item.channel}</b>
              <span>{item.body}</span>
              <small>
                {item.created_at ? new Date(item.created_at).toLocaleString() : "Date unavailable"}
                {" · "}{item.channel}
              </small>
            </div>
            <em>{item.status}</em>
          </article>
        )) : (
          <p className="mobility-muted">No notifications have been recorded yet.</p>
        )}
      </section>

      {notice && <div className="mobility-notice" role="status">{notice}</div>}
    </div>
  );
}

function CopilotDashboard(){
 const {user}=useAuth();const [question,Q]=useState("");const [answer,A]=useState("");const [busy,B]=useState(false);
 async function ask(e){e.preventDefault();B(true);A("");try{
   const role=String(user?.role||"ENGINEER").toUpperCase();
   const guidance={
    CUSTOMER:"I can help with ride requests, driver tracking, wallet records, charging-station discovery and support. Check that location permission is enabled for GPS features. Payment status must be confirmed by the payment provider.",
    DRIVER:"I can help with driver onboarding, verification, availability, trip acceptance and location sharing. Only verified drivers can accept requests; GPS sharing is limited to active assignments.",
    ENGINEER:"I can help interpret MotoInterop's deterministic compatibility checks. A PASS is a screening result, not certification. UNKNOWN means evidence is insufficient; never replace missing specifications with assumptions.",
    MANUFACTURER:"Use technical profiles to publish component specifications with traceable sources. Submit interface contracts and review compatibility findings before sharing them with partners.",
    STATION_OPERATOR:"Register station coordinates and service type. Availability must reflect live operator inventory; unverified station records should not be presented as verified.",
    FINANCIER:"You can publish finance offers and receive consent-based enquiries. Credit assessment, approval, pricing and contract terms remain the responsibility of the financing provider."
   };
   A((guidance[role]||"MotoInterop connects mobility services, energy infrastructure, engineering evidence, finance and support. Use the relevant dashboard modules and only rely on verified records.")+"\n\nYour question: "+question+"\n\nThis is the built-in guidance preview. A hosted AI provider, access policy and usage controls must be configured before generative AI responses are enabled.");
 }finally{B(false);}}
 return (<div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">MOTOINTEROP CONNECT & INTELLIGENCE</span><h1>AI Copilot.</h1><p>Role-aware assistance across mobility, engineering, finance and operations.</p></div></div><section className="mobility-card copilot-card"><div className="copilot-mark"><Bot size={28}/><div><b>MotoInterop Copilot</b><span>{user?.role_display||user?.role||"Workspace"} context</span></div></div><form className="mobility-form" onSubmit={ask}><label>What do you need help with?<textarea rows="4" value={question} onChange={e=>Q(e.target.value)} placeholder="Ask about a booking, compatibility result, battery specification, finance offer or platform workflow…" required/></label><button className="mobility-primary" disabled={busy}>{busy?"Preparing guidance…":"Ask Copilot"}</button></form>{answer&&<div className="copilot-answer"><b>Guidance</b><p>{answer}</p></div>}<p className="mobility-muted">AI provider integration is not yet activated. This preview provides fixed, role-aware guidance and does not claim to be a generative AI assistant.</p></section></div>);
}

function MarketplaceDashboard(){
 const [items,setItems]=useState([]);
 const [notice,setNotice]=useState("");
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("All products");
 const [sort,setSort]=useState("recent");
 const [saved,setSaved]=useState([]);
 const [compare,setCompare]=useState([]);
 const [activeTab,setActiveTab]=useState("Discover");
 useEffect(()=>{api.get("/mobility/marketplace/").then(r=>setItems(Array.isArray(r.data)?r.data:(r.data?.results||[]))).catch(()=>setNotice("Marketplace listings could not be loaded. Please try again later."));},[]);
 const categories=["All products","Motorcycles","Batteries","Parts & accessories","Services"];
 const filtered=items.filter(x=>{
   const hay=`${x.title||""} ${x.description||""} ${x.listing_type||""} ${x.owner||""}`.toLowerCase();
   const q=query.toLowerCase();
   const type=String(x.listing_type||"").toLowerCase();
   const matchCategory=category==="All products" ||
    (category==="Motorcycles"&&/motorcycle|bike|vehicle/.test(type)) ||
    (category==="Batteries"&&/battery/.test(type)) ||
    (category==="Parts & accessories"&&/part|accessor/.test(type)) ||
    (category==="Services"&&/service/.test(type));
   return matchCategory&&(!q||hay.includes(q));
 }).sort((a,b)=>sort==="price-low"?(Number(a.price_kes||Infinity)-Number(b.price_kes||Infinity)):sort==="price-high"?(Number(b.price_kes||0)-Number(a.price_kes||0)):0);
 const money=v=>v?`KES ${Number(v).toLocaleString("en-KE")}`:"Price on request";
 const toggle=(list,set,id)=>set(list.includes(id)?list.filter(v=>v!==id):[...list,id]);
 return <div className="marketplace-page">
  <section className="marketplace-hero">
   <div className="marketplace-hero-copy">
    <span className="marketplace-kicker">MOTO INTEROP / COMMERCE</span>
    <h1>Find your next<br/><em>electric move.</em></h1>
    <p>Explore electric motorcycles, battery systems, components and services from the mobility ecosystem.</p>
    <div className="marketplace-hero-meta"><span><i/> Ecosystem listings</span><span>Verified status shown on every listing</span></div>
   </div>
   <div className="marketplace-hero-art"><img src="/images/assets/MotoInterop-Cinematic-Electric-Motorcycle.png" alt="Electric motorcycle concept"/><div className="marketplace-art-label"><b>THE NEXT GENERATION</b><span>OF URBAN MOBILITY</span></div></div>
  </section>
  <div className="marketplace-stats">
   <div><small>LIVE LISTINGS</small><strong>{items.length}</strong><span>From ecosystem sellers</span></div>
   <div><small>PRODUCT CATEGORIES</small><strong>04</strong><span>Vehicles · Energy · Parts · Services</span></div>
   <div><small>BUYER PROTECTION</small><strong>01</strong><span>Seller verification status displayed</span></div>
  </div>
  <div className="marketplace-toolbar">
   <div><span className="marketplace-kicker">THE CATALOGUE</span><h2>Explore the marketplace</h2><p>Search and compare products published by participating sellers.</p></div>
   <div className="marketplace-tabs">{["Discover","Saved","Compare"].map(t=><button className={activeTab===t?"selected":""} onClick={()=>setActiveTab(t)} key={t}>{t}{t==="Saved"&&saved.length?` (${saved.length})`:""}{t==="Compare"&&compare.length?` (${compare.length})`:""}</button>)}</div>
  </div>
  <div className="marketplace-controls">
   <div className="marketplace-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search motorcycles, batteries, parts..."/></div>
   <select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select>
   <select value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select>
  </div>
  {notice&&<div className="marketplace-notice">{notice}</div>}
  {activeTab==="Compare"?<section className="marketplace-empty"><GitCompare size={28}/><h3>{compare.length?`${compare.length} products selected`:"Build your comparison"}</h3><p>Select products from Discover to compare their available listing details side by side.</p><button onClick={()=>setActiveTab("Discover")}>Back to discover</button></section>:
   activeTab==="Saved"?<section className="marketplace-empty"><Heart size={28}/><h3>Your saved products</h3><p>{saved.length?`${saved.length} listing(s) saved. Return to Discover to view their cards.`:"Save products you're interested in and find them here."}</p><button onClick={()=>setActiveTab("Discover")}>Explore listings</button></section>:
   <div className="marketplace-results-head"><span>SHOWING <b>{filtered.length}</b> LISTING{filtered.length===1?"":"S"}</span><span>Seller verification is displayed per listing</span></div>}
  {activeTab==="Discover"&&<div className="marketplace-grid">{filtered.map((x,index)=><article className="marketplace-product" key={x.id}>
   <div className="marketplace-product-visual"><img src={x.image_url||"/images/assets/Lime-Accented Electric Motorcycle Exploded View.png"} alt="" onError={e=>{e.currentTarget.style.display="none"}}/><span className="marketplace-product-index">{String(index+1).padStart(2,"0")}</span><button aria-label="Save listing" className={saved.includes(x.id)?"saved":""} onClick={()=>toggle(saved,setSaved,x.id)}><Heart size={17} fill={saved.includes(x.id)?"currentColor":"none"}/></button></div>
   <div className="marketplace-product-body"><div className="marketplace-product-type">{String(x.listing_type||"ECOSYSTEM LISTING").replaceAll("_"," ")}</div><h3>{x.title}</h3><p>{x.description||"Product details available from the participating seller."}</p><div className="marketplace-seller"><span className={x.is_verified?"verified-dot":"pending-dot"}/>{x.owner||"Ecosystem seller"} · {x.is_verified?"Verified seller":"Verification pending"}</div><div className="marketplace-product-foot"><strong>{money(x.price_kes)}</strong><label><input type="checkbox" checked={compare.includes(x.id)} onChange={()=>toggle(compare,setCompare,x.id)}/> Compare</label></div></div>
  </article>)}</div>}
  {activeTab==="Discover"&&!filtered.length&&<section className="marketplace-empty"><Search size={28}/><h3>No matching listings</h3><p>Try another search or category. New listings appear as ecosystem sellers publish them.</p><button onClick={()=>{setQuery("");setCategory("All products")}}>Clear filters</button></section>}
 </div>;
}
function FinanceDashboard(){
  const [offers,O]=useState([]),[apps,A]=useState([]),[selected,S]=useState(""),[asset,V]=useState(""),[amount,M]=useState(""),[deposit,D]=useState(""),[consent,C]=useState(false),[notice,N]=useState("");
  const [applicantType, AT] = useState("INDIVIDUAL");
 async function load(){try{const [o,a]=await Promise.all([api.get("/mobility/finance/offers/"),api.get("/mobility/finance/applications/")]);O(o.data);A(a.data);if(o.data.length&&!selected)S(String(o.data[0].id));}catch{}}
 useEffect(()=>{load();},[]);
 async function apply(e){e.preventDefault();try{const r=await api.post("/mobility/finance/applications/",{offer_id:selected,asset_description:asset,requested_amount_kes:amount,deposit_kes:deposit||0,applicant_type:applicantType,consent_to_contact:consent});N(r.data.message);load();}catch(x){N(x.response?.data?.detail||"Application could not be submitted.");}}
 return <div className="mobility-page">
    <div className="finance-hero">
      <div className="finance-hero-copy">
        <span className="finance-hero-kicker">FINANCIAL & COMMERCIAL SERVICES</span>
        <h1>Move forward with electric mobility.</h1>
        <p>
          Explore financing for electric motorcycles, battery systems and commercial fleets.
          Connect with finance providers and submit an enquiry through MotoInterop.
        </p>
        <div className="finance-hero-tags">
          <span>Individual finance</span>
          <span>Fleet financing</span>
          <span>Asset leasing</span>
        </div>
      </div>
      <div className="finance-hero-visual">
        <img
          src="/images/assets/Electric Mobility Charging Ecosystem.png"
          alt="Electric motorcycle at a charging station"
          loading="lazy"
        />
        <div className="finance-image-caption">
          <span>THE ELECTRIC MOBILITY ECONOMY</span>
          <strong>Powering your next move.</strong>
        </div>
      </div>
    </div>
    <div className="mobility-layout"><section className="mobility-card"><h2>Financing offers</h2>{offers.length?offers.map(o=><article className="mobility-request" key={o.id}><div><b>{o.title}</b><span>{o.product_type} · {o.target_market}</span><small>Deposit: {o.deposit_percent??"Provider to confirm"}% · Rate: {o.annual_interest_percent??"Provider to confirm"}% · {o.term_months??"Flexible"} months</small><p>{o.description}</p></div><button className="mobility-secondary" onClick={()=>S(String(o.id))}>Select</button></article>):<p className="mobility-muted">No finance partners have published offers yet.</p>}</section><form className="mobility-card mobility-form" onSubmit={apply}><h2>Start a finance enquiry</h2><label>Selected offer<select value={selected} onChange={e=>S(e.target.value)} required>{offers.map(o=><option key={o.id} value={o.id}>{o.title}</option>)}</select></label><label>Motorcycle / asset<input value={asset} onChange={e=>V(e.target.value)} required/></label><label>Amount requested (KES)<input type="number" min="1" value={amount} onChange={e=>M(e.target.value)} required/></label><label>Deposit (KES)<input type="number" min="0" value={deposit} onChange={e=>D(e.target.value)}/></label><label>Applicant type<select value={applicantType} onChange={e=>AT(e.target.value)}><option value="INDIVIDUAL">Individual</option><option value="BUSINESS">Business / fleet</option></select></label><label className="mobility-check"><input type="checkbox" checked={consent} onChange={e=>C(e.target.checked)}/> I consent to share this enquiry with the selected provider.</label><button className="mobility-primary" disabled={!offers.length}>Submit enquiry</button><small className="mobility-muted">MotoInterop facilitates the enquiry. The finance provider independently assesses applications, makes credit decisions and sets contract terms.</small></form></div><section className="mobility-card"><h2>My finance enquiries</h2>{apps.map(x=><article className="mobility-request" key={x.id}><div><b>{x.offer}</b><span>{x.asset_description} · KES {x.requested_amount_kes}</span></div><em>{x.status}</em></article>)}</section>{notice&&<div className="mobility-notice">{notice}</div>}</div>;
}
function BatteryPassportDashboard(){
 const [items,I]=useState([]),[serial,S]=useState(""),[maker,M]=useState(""),[model,O]=useState(""),[chem,C]=useState(""),[voltage,V]=useState(""),[capacity,K]=useState(""),[notice,N]=useState("");
 async function load(){try{I((await api.get("/mobility/battery-passports/")).data);}catch{}}
 useEffect(()=>{load();},[]);
 async function submit(e){e.preventDefault();try{await api.post("/mobility/battery-passports/",{serial_number:serial,manufacturer:maker,model,chemistry:chem,nominal_voltage_v:voltage||null,capacity_kwh:capacity||null});N("Battery passport created. Add verified source evidence before relying on its technical values.");S("");load();}catch(x){N(x.response?.data?.detail||"Could not create battery passport.");}}
 return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">BATTERY LIFECYCLE</span><h1>Digital battery passports.</h1><p>Record identity, specifications, ownership and lifecycle service history.</p></div></div><div className="mobility-layout"><form className="mobility-card mobility-form" onSubmit={submit}><h2>Register a battery</h2><label>Serial number<input value={serial} onChange={e=>S(e.target.value)} required/></label><label>Manufacturer<input value={maker} onChange={e=>M(e.target.value)} required/></label><label>Model<input value={model} onChange={e=>O(e.target.value)}/></label><label>Chemistry<input value={chem} onChange={e=>C(e.target.value)} placeholder="e.g. LFP, NMC"/></label><div className="mobility-coord-grid"><label>Nominal voltage (V)<input type="number" value={voltage} onChange={e=>V(e.target.value)}/></label><label>Capacity (kWh)<input type="number" step="0.001" value={capacity} onChange={e=>K(e.target.value)}/></label></div><button className="mobility-primary">Create battery passport</button></form><section className="mobility-card"><h2>My registered batteries</h2>{items.map(x=><article className="mobility-request" key={x.id}><div><b>{x.serial_number} · {x.manufacturer}</b><span>{x.model} · {x.chemistry} · {x.nominal_voltage_v??"—"} V</span><small>SOH: {x.state_of_health_percent??"Not measured"} · {x.status}</small></div></article>)}</section></div>{notice&&<div className="mobility-notice">{notice}</div>}</div>;
}
function ServiceRecordsDashboard(){
 const [items,I]=useState([]),[bike,B]=useState(""),[centre,C]=useState(""),[desc,D]=useState(""),[notice,N]=useState("");
 async function load(){try{I((await api.get("/mobility/service-records/")).data);}catch{}}
 useEffect(()=>{load();},[]);
 async function submit(e){e.preventDefault();try{await api.post("/mobility/service-records/",{motorcycle_description:bike,service_centre:centre,description:desc});N("Service request created.");D("");load();}catch(x){N(x.response?.data?.detail||"Could not create service request.");}}
 return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">MAINTENANCE & REPAIR</span><h1>Keep your motorcycle road-ready.</h1><p>Request servicing and maintain a traceable service history.</p></div></div><div className="mobility-layout"><form className="mobility-card mobility-form" onSubmit={submit}><h2>Request a service</h2><label>Motorcycle / model<input value={bike} onChange={e=>B(e.target.value)} required/></label><label>Preferred service centre<input value={centre} onChange={e=>C(e.target.value)}/></label><label>Issue or requested service<textarea rows="4" value={desc} onChange={e=>D(e.target.value)} required/></label><button className="mobility-primary">Submit service request</button></form><section className="mobility-card"><h2>Service history</h2>{items.map(x=><article className="mobility-request" key={x.id}><div><b>{x.motorcycle_description||"Battery service"}</b><span>{x.service_centre} · {x.description}</span></div><em>{x.status}</em></article>)}</section></div>{notice&&<div className="mobility-notice">{notice}</div>}</div>;
}

function VerifyPhoneDashboard(){
  const [code,C]=useState(""),[notice,N]=useState(""),[busy,B]=useState(false);
  async function verify(e){e.preventDefault();B(true);try{await api.post("/mobility/otp/verify/",{code,purpose:"PHONE_VERIFY"});N("Your phone number has been verified.");}catch(x){N(x.response?.data?.detail||"Verification failed.");}finally{B(false);}}
  async function resend(){try{await api.post("/mobility/otp/request/",{purpose:"PHONE_VERIFY"});N("A new code was requested. In local demo mode, check the backend terminal.");}catch(x){N(x.response?.data?.detail||"Could not resend code.");}}
  return <div className="mobility-page"><section className="mobility-card driver-onboard"><span className="mobility-overline">ACCOUNT SECURITY</span><h1>Verify your mobile number</h1><p className="mobility-muted">Enter the six-digit code sent to your registered phone. Codes expire after five minutes.</p><form className="mobility-form" onSubmit={verify}><label>Verification code<input inputMode="numeric" maxLength="6" value={code} onChange={e=>C(e.target.value)} required/></label><button className="mobility-primary" disabled={busy}>{busy?"Verifying…":"Verify phone number"}</button></form><button className="mobility-secondary" onClick={resend}>Resend code</button>{notice&&<div className="mobility-notice">{notice}</div>}</section></div>;
}

function MobilityMap({latitude,longitude,label="Map view"}) {
  if (latitude == null || longitude == null) return <div className="mobility-map-empty"><MapPin size={28}/><b>Location not available yet</b><span>Location appears when a customer or driver shares GPS coordinates.</span></div>;
  const lat=Number(latitude), lon=Number(longitude), delta=0.012;
  const bbox=`${lon-delta},${lat-delta},${lon+delta},${lat+delta}`;
  return <div className="mobility-map"><iframe title={label} loading="lazy" src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`} /><a href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`} target="_blank" rel="noreferrer">Open full map ↗</a></div>;
}

function estimateDistanceKm(aLat,aLon,bLat,bLon){
 const rad=x=>Number(x)*Math.PI/180;const dLat=rad(bLat-aLat),dLon=rad(bLon-aLon);
 const h=Math.sin(dLat/2)**2+Math.cos(rad(aLat))*Math.cos(rad(bLat))*Math.sin(dLon/2)**2;
 return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));
}
function CustomerMobilityDashboard() {
  const [bookings,B]=useState([]),[stations,S]=useState([]),[pickup,P]=useState(""),[destination,D]=useState("");
  const [coords,C]=useState({plat:"",plon:"",dlat:"",dlon:""}),[type,T]=useState("RIDE"),[notice,N]=useState(""),[busy,Q]=useState(false),[active,A]=useState(null),[location,L]=useState(null),[otp,O]=useState("");
  async function load(){try{const [b,s]=await Promise.all([api.get("/mobility/bookings/"),api.get("/mobility/stations/")]);B(b.data);S(s.data);const a=b.data.find(x=>["ACCEPTED","ARRIVED","IN_PROGRESS"].includes(x.status));A(a||null);}catch(e){N("Unable to load mobility services. Check the backend connection.");}}
  useEffect(()=>{load();const t=setInterval(load,8000);return()=>clearInterval(t);},[]);
  useEffect(()=>{if(!active)return;let live=true;const poll=async()=>{try{const r=await api.get(`/mobility/bookings/${active.id}/location/`);if(live)L(r.data.location||r.data);}catch{}};poll();const t=setInterval(poll,5000);return()=>{live=false;clearInterval(t);};},[active?.id]);
  function useLocation(){if(!navigator.geolocation){N("This browser does not support GPS.");return;}navigator.geolocation.getCurrentPosition(pos=>C(c=>({...c,plat:String(pos.coords.latitude),plon:String(pos.coords.longitude)})),()=>N("Location permission was denied."),{enableHighAccuracy:true,timeout:12000});}
  async function book(e){e.preventDefault();Q(true);N("");try{await api.post("/mobility/bookings/",{booking_type:type,pickup_label:pickup,pickup_latitude:coords.plat,pickup_longitude:coords.plon,destination_label:destination,destination_latitude:coords.dlat,destination_longitude:coords.dlon});N("Your request has been created. We will show a driver here once one accepts.");await load();}catch(err){N(err.response?.data?.detail||"Booking could not be created. Check all pickup and destination coordinates.");}finally{Q(false);}}
  async function requestOtp(purpose){try{await api.post("/mobility/otp/request/",{purpose});N("OTP requested. In local demo mode, check the Django backend terminal. A configured delivery provider is required for real SMS.");}catch(e){N(e.response?.data?.detail||"OTP request failed.");}}
  async function action(path,data={}){try{await api.post(`/mobility/bookings/${active.id}/${path}/`,data);await load();N("Booking updated.");}catch(e){N(e.response?.data?.detail||"Action failed.");}}
  return <div className="mobility-page">
    <div className="mobility-heading"><div><span className="eyebrow">CUSTOMER MOBILITY</span><h1>Your electric ride, connected.</h1><p>Book a ride or delivery, follow your driver and manage your trips.</p></div><span className="mobility-live"><i/> Website services</span></div>
    <div className="mobility-layout">
      <section className="mobility-card booking-card"><span className="mobility-overline">NEW REQUEST</span><h2>Where are you going?</h2>
        <form onSubmit={book} className="mobility-form">
          <label>Service type<select value={type} onChange={e=>T(e.target.value)}><option value="RIDE">Electric motorcycle ride</option><option value="DELIVERY">Parcel / goods delivery</option><option value="BIKE_DELIVERY">Motorcycle purchase delivery</option></select></label>
          <label>Pickup location<input value={pickup} onChange={e=>P(e.target.value)} placeholder="Enter pickup address" required/></label>
          <label>Destination<input value={destination} onChange={e=>D(e.target.value)} placeholder="Where should the driver go?" required/></label>
          <button type="button" className="mobility-secondary" onClick={useLocation}><MapPin size={16}/> Use my current location for pickup</button>
          <div className="mobility-coord-grid"><label>Pickup latitude<input value={coords.plat} onChange={e=>C(c=>({...c,plat:e.target.value}))} required placeholder="-1.2921"/></label><label>Pickup longitude<input value={coords.plon} onChange={e=>C(c=>({...c,plon:e.target.value}))} required placeholder="36.8219"/></label><label>Destination latitude<input value={coords.dlat} onChange={e=>C(c=>({...c,dlat:e.target.value}))} required placeholder="-1.2864"/></label><label>Destination longitude<input value={coords.dlon} onChange={e=>C(c=>({...c,dlon:e.target.value}))} required placeholder="36.8172"/></label></div>
          <button className="mobility-primary" disabled={busy}>{busy?"Submitting…":"Find an electric motorcycle"}</button>
        </form>
      </section>
      <section className="mobility-card"><div className="mobility-card-head"><div><span className="mobility-overline">LIVE JOURNEY</span><h2>{active?"Driver tracking":"Your active booking"}</h2></div><span className="mobility-status">{active?.status||"No active trip"}</span></div>
        {active?<><div className="mobility-trip-meta"><b>{active.reference}</b><span>{active.driver_name||"Finding a driver"}</span>{active.driver_phone&&<><a href={`tel:${active.driver_phone}`}>Call driver · {active.driver_phone}</a><a href={`sms:${active.driver_phone}`}>Text driver</a><a href={`https://wa.me/${active.driver_phone.replace(/\D/g,"")}`} target="_blank" rel="noreferrer">WhatsApp</a></>}</div><MobilityMap latitude={location?.latitude} longitude={location?.longitude} label="Live driver location"/>{location?.latitude!=null&&<div className="mobility-driver-banner"><div><span>STRAIGHT-LINE DISTANCE TO DESTINATION</span><b>{estimateDistanceKm(location.latitude,location.longitude,active.destination_latitude,active.destination_longitude).toFixed(1)} km</b></div><div><span>GPS UPDATE</span><b>{location.recorded_at?new Date(location.recorded_at).toLocaleTimeString():"Live"}</b></div><div><span>GPS SPEED</span><b>{location.speed_kph?`${Number(location.speed_kph).toFixed(0)} km/h`:"Unavailable"}</b></div></div>}<div className="mobility-route"><span>{active.pickup_label}</span><span>{active.destination_label}</span></div><small className="mobility-muted">Distance shown is a straight-line GPS estimate, not road distance or a guaranteed arrival time. Road routing/ETA requires a configured directions provider.</small><div className="mobility-actions">{active.status==="ARRIVED"&&<><button className="mobility-secondary" onClick={()=>requestOtp("PICKUP")}>Send pickup OTP</button><input aria-label="Pickup OTP" value={otp} onChange={e=>O(e.target.value)} placeholder="Enter pickup OTP"/><button className="mobility-primary" onClick={()=>action("start",{otp})}>Confirm pickup</button></>}{active.status==="IN_PROGRESS"&&<button className="mobility-secondary" onClick={()=>requestOtp("COMPLETION")}>Send trip completion OTP</button>}</div></>:<div className="mobility-map-empty"><Bike size={30}/><b>No active driver yet</b><span>When a driver accepts your request, live tracking and contact details will appear here.</span></div>}
      </section>
    </div>
    <section className="mobility-card"><div className="mobility-card-head"><div><span className="mobility-overline">ENERGY NETWORK</span><h2>Nearby charging and swap stations</h2></div><span>{stations.length} listed</span></div>{stations.length?<div className="mobility-station-grid">{stations.map(s=><article key={s.id}><b>{s.name}</b><span>{s.station_type} · {s.address||"Address not provided"}</span><small>{s.available_slots} available slots · {s.is_verified?"Verified operator":"Not yet verified"}</small></article>)}</div>:<p className="mobility-muted">No station records have been added yet. Station listings will appear when operators register them.</p>}</section>
    <section className="mobility-card"><span className="mobility-overline">TRIP HISTORY</span><h2>Your bookings</h2><div className="mobility-booking-list">{bookings.map(b=><article key={b.id}><div><b>{b.reference}</b><span>{b.pickup_label} → {b.destination_label}</span></div><em>{b.status}</em></article>)}</div></section>
    {notice&&<div className="mobility-notice" role="status">{notice}</div>}
  </div>;
}

function DriverMobilityDashboard() {
  const [profile,setProfile]=useState(null);
  const [bookings,setBookings]=useState([]);
  const [notice,setNotice]=useState("");
  const [tab,setTab]=useState("home");
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [otp,setOtp]=useState("");
  const [phone,setPhone]=useState("");
  const [name,setName]=useState("");
  const [registration,setRegistration]=useState("");
  const [model,setModel]=useState("");
  const [filter,setFilter]=useState("All");
  const [lastRequestIds,setLastRequestIds]=useState([]);
  const lastRequestIdsRef=useRef([]);
  const [onlineSince,setOnlineSince]=useState(null);
  const [location,setLocation]=useState(null);
  const [locationError,setLocationError]=useState("");
  const notify=(message)=>{setNotice(message);window.setTimeout(()=>setNotice(""),5000);};
  const activeStatuses=["ACCEPTED","ARRIVED","IN_PROGRESS"];
  const active=bookings.find(b=>activeStatuses.includes(b.status)&&b.driver);
  const requests=bookings.filter(b=>b.status==="REQUESTED"&&!b.driver);
  const completed=bookings.filter(b=>b.status==="COMPLETED"&&b.driver);
  const todayEarnings=completed.reduce((sum,b)=>sum+Number(b.estimated_fare||0),0);
  const money=(v)=>Number(v||0).toLocaleString("en-KE",{maximumFractionDigits:0});
  async function load(silent=false){
    try{
      const [p,b]=await Promise.all([api.get("/mobility/driver-profile/"),api.get("/mobility/bookings/")]);
      PERSIST_PROFILE: {
        setProfile(p.data);
        setBookings(Array.isArray(b.data)?b.data:[]);
        const newIds=(b.data||[]).filter(x=>x.status==="REQUESTED"&&!x.driver).map(x=>x.id);
        if(lastRequestIdsRef.current.length&&newIds.some(id=>!lastRequestIdsRef.current.includes(id))){
          const msg="New passenger ride request received.";
          notify(msg);
          if("Notification" in window&&Notification.permission==="granted")new Notification("MotoInterop · New ride request",{body:"A passenger is waiting for a rider nearby."});
        }
        lastRequestIdsRef.current=newIds;
        setLastRequestIds(newIds);
      }
    }catch(e){
      if(e.response?.status===404){setProfile(null);}
      else if(!silent)notify(e.response?.data?.detail||"Could not load rider operations.");
    }finally{setLoading(false);}
  }
  useEffect(()=>{load();const t=window.setInterval(()=>load(true),5000);return()=>window.clearInterval(t);},[]);
  useEffect(()=>{
    if(!profile?.is_online||!active||!navigator.geolocation)return;
    const watch=navigator.geolocation.watchPosition(async pos=>{
      const coords={lat:pos.coords.latitude,lng:pos.coords.longitude};
      setLocation(coords);
      try{await api.post(`/mobility/bookings/${active.id}/location-ping/`,{latitude:coords.lat,longitude:coords.lng,heading:pos.coords.heading,speed_kph:pos.coords.speed?pos.coords.speed*3.6:null});}catch{}
    },err=>setLocationError(err.message||"Location permission unavailable."),{enableHighAccuracy:true,maximumAge:3000,timeout:12000});
    return()=>navigator.geolocation.clearWatch(watch);
  },[profile?.is_online,active?.id]);
  async function create(e){
    e.preventDefault();setBusy(true);
    try{
      const r=await api.post("/mobility/driver-profile/",{phone_number:phone,display_name:name,motorcycle_registration:registration,motorcycle_model:model});
      setProfile(r.data);notify("Rider profile submitted. Platform verification is required before going online.");
    }catch(e){notify(e.response?.data?.detail||"Could not create rider profile.");}
    finally{setBusy(false);}
  }
  async function toggleOnline(){
    if(!profile)return;
    if(!profile.is_online&&profile.verification_status!=="APPROVED"){notify("Your rider account must be approved before going online.");return;}
    setBusy(true);
    try{
      const next=!profile.is_online;
      const r=await api.patch("/mobility/driver-profile/",{is_online:next,is_available:next});
      setProfile(r.data);
      if(next){setOnlineSince(new Date());if("Notification" in window&&Notification.permission==="default")Notification.requestPermission();}
      else{setOnlineSince(null);setLocation(null);}
      notify(next?"You're online. You'll receive passenger ride requests.":"You're offline. New ride requests are paused.");
    }catch(e){notify(e.response?.data?.detail||"Could not update your availability.");}
    finally{setBusy(false);}
  }
  async function action(id,verb,data={}){
    setBusy(true);
    try{await api.post(`/mobility/bookings/${id}/${verb}/`,data);await load(true);notify(verb==="accept"?"Ride accepted. Passenger and trip details are now connected.":verb==="arrived"?"Arrival confirmed. The passenger can now verify pickup.":verb==="complete"?"Trip completed successfully.":"Trip updated.");}
    catch(e){notify(e.response?.data?.detail||"This trip action could not be completed.");}
    finally{setBusy(false);}
  }
  const nav=[["home","⌂","Overview"],["requests","⇄","Ride requests"],["active","⌖","Active trip"],["earnings","↗","Earnings"],["safety","◇","Safety & support"],["profile","○","My profile"]];
  const mapUrl=active?`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(active.pickup_label||"")}&destination=${encodeURIComponent(active.destination_label||"")}&travelmode=driving`:"#";
  if(loading)return <div className="rideapp-loading">Loading your rider console…</div>;
  if(!profile)return <div className="rideapp-onboard"><div className="rideapp-onboard-card"><span className="rideapp-kicker">MOTOINTEROP · RIDER PARTNER</span><h1>Start earning on every ride.</h1><p>Set up your rider profile and motorcycle. Once your account is approved, you can go online and receive passenger requests.</p><form onSubmit={create}><label>Full name<input value={name} onChange={e=>setName(e.target.value)} required placeholder="Your name"/></label><label>Kenyan mobile number<input value={phone} onChange={e=>setPhone(e.target.value)} required placeholder="07… or +254…"/></label><label>Motorcycle registration<input value={registration} onChange={e=>setRegistration(e.target.value)} required placeholder="e.g. KMD 123A"/></label><label>Motorcycle model<input value={model} onChange={e=>setModel(e.target.value)} required placeholder="e.g. Roam Air"/></label><button disabled={busy}>{busy?"Submitting…":"Submit rider profile →"}</button></form>{notice&&<p role="status">{notice}</p>}</div></div>;
  return <div className="rideapp">
    <aside className="rideapp-sidebar">
      <div className="rideapp-brand"><span className="rideapp-brand-mark">M</span><div><b>MOTOINTEROP</b><small>RIDER PARTNER</small></div></div>
      <div className="rideapp-user"><div className="rideapp-avatar">{(profile.display_name||"R").slice(0,1).toUpperCase()}</div><div><b>{profile.display_name||"Rider"}</b><small>{profile.motorcycle_registration||"Motorcycle partner"}</small></div></div>
      <div className="rideapp-nav-label">YOUR WORKSPACE</div>
      <nav>{nav.map(([key,ic,label])=><button key={key} className={tab===key?"selected":""} onClick={()=>setTab(key)}><span>{ic}</span>{label}{key==="requests"&&requests.length>0&&<em>{requests.length}</em>}</button>)}</nav>
      <div className="rideapp-sidebar-bottom"><span className={`rideapp-status-dot ${profile.is_online?"online":""}`}/><b>{profile.is_online?"You're online":"You're offline"}</b><small>{profile.is_online?"Ready to receive trips":"Go online when you're ready"}</small><button onClick={toggleOnline} disabled={busy||profile.verification_status!=="APPROVED"}>{profile.is_online?"Go offline":"Go online"}</button></div>
    </aside>
    <main className="rideapp-main">
      <header className="rideapp-topbar"><div><span>RIDER PARTNER / NAIROBI</span><h1>{({home:"Your driving day",requests:"Ride requests",active:"Your active trip",earnings:"Earnings & payouts",safety:"Safety centre",profile:"Rider profile"})[tab]}</h1></div><div className="rideapp-top-actions"><span className={`rideapp-online-pill ${profile.is_online?"on":""}`}><i/>{profile.is_online?"ONLINE":"OFFLINE"}</span><button onClick={toggleOnline} disabled={busy||profile.verification_status!=="APPROVED"}>{profile.is_online?"Pause requests":"Go online"}</button></div></header>
      {notice&&<div className="rideapp-notice" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
      {tab==="home"&&<div className="rideapp-content">
        <section className="rideapp-hero"><div><span className="rideapp-kicker">YOUR RIDER CONSOLE</span><h2>{profile.is_online?"You're on the road.":"Ready when you are."}</h2><p>{profile.is_online?"Stay available and accept requests that work for you. Passenger details and trip progress will appear here.":"Go online to start receiving passenger requests around your service area."}</p><button onClick={toggleOnline} disabled={busy||profile.verification_status!=="APPROVED"}>{profile.is_online?"Go offline":"Go online to receive trips"} <b>→</b></button></div><div className="rideapp-hero-art"><div className="rideapp-orbit">⌖</div><div className="rideapp-bike">🏍️</div><small>ELECTRIC MOBILITY · KENYA</small></div></section>
        {profile.verification_status!=="APPROVED"&&<div className="rideapp-verify"><b>Account verification: {profile.verification_status}</b><span>Your rider profile must be approved by MotoInterop operations before you can accept trips.</span></div>}
        <div className="rideapp-stats"><article><span>AVAILABLE REQUESTS</span><b>{requests.length}</b><small>{profile.is_online?"Waiting for your response":"Go online to receive requests"}</small></article><article><span>COMPLETED TRIPS</span><b>{completed.length}</b><small>Recorded on your account</small></article><article><span>TRIP EARNINGS</span><b>KES {money(todayEarnings)}</b><small>Based on completed bookings</small></article><article><span>ACCOUNT STATUS</span><b className="rideapp-status-text">{profile.verification_status}</b><small>{profile.is_available?"Available for dispatch":"Not currently dispatchable"}</small></article></div>
        <div className="rideapp-home-grid"><section className="rideapp-panel"><div className="rideapp-panel-head"><div><span className="rideapp-kicker">DISPATCH</span><h3>Passenger requests</h3></div><button onClick={()=>setTab("requests")}>View all →</button></div>{requests.slice(0,3).map(b=><div className="rideapp-request-row" key={b.id}><div className="rideapp-route-icon">●</div><div className="rideapp-request-route"><b>{b.pickup_label} <i>→</i> {b.destination_label}</b><small>{b.reference} · {b.ride_category||"Electric motorcycle"}</small></div><strong>KES {money(b.estimated_fare)}</strong><button disabled={!profile.is_online||profile.verification_status!=="APPROVED"||busy} onClick={()=>action(b.id,"accept")}>Accept</button></div>)}{!requests.length&&<div className="rideapp-empty">No passenger requests right now. Keep the app online to receive new bookings.</div>}</section>
          <section className="rideapp-panel rideapp-vehicle-card"><span className="rideapp-kicker">YOUR MOTORCYCLE</span><div className="rideapp-bike-large">🏍️</div><h3>{profile.motorcycle_model||"Electric motorcycle"}</h3><p>{profile.motorcycle_registration||"Registration pending"}</p><div className="rideapp-vehicle-status"><span>Driver account</span><b>{profile.verification_status}</b></div><div className="rideapp-vehicle-status"><span>Availability</span><b>{profile.is_online?"Online":"Offline"}</b></div></section></div>
        <section className="rideapp-panel"><div className="rideapp-panel-head"><div><span className="rideapp-kicker">TRIP HISTORY</span><h3>Recent completed trips</h3></div><button onClick={()=>setTab("earnings")}>View earnings →</button></div>{completed.slice(0,4).map(b=><div className="rideapp-history-row" key={b.id}><span>✓</span><div><b>{b.pickup_label} → {b.destination_label}</b><small>{b.reference} · {new Date(b.created_at).toLocaleDateString("en-KE")}</small></div><strong>KES {money(b.estimated_fare)}</strong></div>)}{!completed.length&&<div className="rideapp-empty">Completed passenger trips will appear here.</div>}</section>
      </div>}
      {tab==="requests"&&<div className="rideapp-content"><div className="rideapp-page-intro"><span className="rideapp-kicker">LIVE DISPATCH QUEUE</span><h2>Choose your next ride.</h2><p>Review the passenger's pickup, destination and fare before accepting.</p></div><div className="rideapp-filter">{["All","RIDE"].map(x=><button className={filter===x?"active":""} onClick={()=>setFilter(x)}>{x==="All"?"All requests":"Passenger rides"}</button>)}<span>{requests.length} waiting</span></div>{requests.map(b=><article className="rideapp-request-card" key={b.id}><div className="rideapp-request-card-top"><span>PASSENGER RIDE · {b.reference}</span><b>KES {money(b.estimated_fare)}</b></div><div className="rideapp-stops"><div><i className="pickup"/> <span><small>PICKUP</small><b>{b.pickup_label}</b></span></div><div><i className="drop"/> <span><small>DROP-OFF</small><b>{b.destination_label}</b></span></div></div><div className="rideapp-request-card-bottom"><small>{b.ride_category||"Electric motorcycle"} · {new Date(b.created_at).toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"})}</small><button disabled={!profile.is_online||profile.verification_status!=="APPROVED"||busy} onClick={()=>action(b.id,"accept")}>{profile.is_online?"Accept ride":"Go online to accept"}</button></div></article>)}{!requests.length&&<div className="rideapp-empty rideapp-panel">No requests are waiting. New passenger bookings will appear here automatically.</div>}</div>}
      {tab==="active"&&<div className="rideapp-content"><div className="rideapp-page-intro"><span className="rideapp-kicker">PASSENGER CONNECTION</span><h2>{active?"You're assigned to a passenger.":"No active trip."}</h2><p>{active?"Keep the passenger informed and update each milestone as it happens.":"When you accept a passenger booking, the live assignment appears here."}</p></div>{active?<section className="rideapp-active-card"><div className="rideapp-active-head"><div><span>{active.reference}</span><h3>{active.pickup_label} → {active.destination_label}</h3></div><b>{active.status.replaceAll("_"," ")}</b></div><div className="rideapp-map-card"><iframe title="Passenger journey route" src={`https://maps.google.com/maps?saddr=${encodeURIComponent(active.pickup_label||"")}&daddr=${encodeURIComponent(active.destination_label||"")}&output=embed`} loading="lazy"/><a href={mapUrl} target="_blank" rel="noreferrer">Open directions in Google Maps ↗</a></div><div className="rideapp-passenger-card"><div className="rideapp-avatar">{(active.passenger_name||active.customer_name||"P").slice(0,1).toUpperCase()}</div><div><b>{active.passenger_name||active.customer_name||"Passenger"}</b><small>{active.reference} · Booking confirmed</small></div>{active.customer_phone&&<a href={`tel:${active.customer_phone}`}>Call passenger</a>}</div><div className="rideapp-trip-steps"><span className={["ACCEPTED","ARRIVED","IN_PROGRESS","COMPLETED"].includes(active.status)?"done":""}>1. Accepted</span><span className={["ARRIVED","IN_PROGRESS","COMPLETED"].includes(active.status)?"done":""}>2. Arrived</span><span className={["IN_PROGRESS","COMPLETED"].includes(active.status)?"done":""}>3. In progress</span><span className={active.status==="COMPLETED"?"done":""}>4. Completed</span></div>{active.status==="ACCEPTED"&&<button className="rideapp-primary-wide" disabled={busy} onClick={()=>action(active.id,"arrived")}>I've arrived at pickup</button>}{active.status==="ARRIVED"&&<div className="rideapp-waiting-passenger">Waiting for passenger to confirm pickup using their in-app verification code. You can contact them if needed.</div>}{active.status==="IN_PROGRESS"&&<div className="rideapp-waiting-passenger">Journey in progress. Follow the route and complete the trip when you reach the destination.<p>Ask the passenger for their completion code.</p><label>Completion code<input value={otp} onChange={e=>setOtp(e.target.value)} placeholder="Enter passenger's code"/></label><button className="rideapp-primary-wide" disabled={busy||!otp.trim()} onClick={()=>action(active.id,"complete",{otp})}>Complete trip</button></div>}<p className="rideapp-note">GPS sharing: {profile.is_online&&location?"Your current location is being shared for this assigned trip.":locationError||"Location will be shared when permission is granted."}</p></section>:<div className="rideapp-empty rideapp-panel">No active passenger assignment. Open Ride requests to accept a booking.</div>}</div>}
      {tab==="earnings"&&<div className="rideapp-content"><div className="rideapp-page-intro"><span className="rideapp-kicker">YOUR INCOME</span><h2>Every trip, accounted for.</h2><p>Review completed passenger bookings and recorded fares.</p></div><div className="rideapp-earnings-hero"><span>COMPLETED TRIP FARES</span><b>KES {money(todayEarnings)}</b><small>{completed.length} completed trips recorded on this account.</small></div><section className="rideapp-panel"><h3>Trip earnings</h3>{completed.map(b=><div className="rideapp-history-row" key={b.id}><span>↗</span><div><b>{b.pickup_label} → {b.destination_label}</b><small>{b.reference} · {new Date(b.created_at).toLocaleDateString("en-KE")}</small></div><strong>KES {money(b.estimated_fare)}</strong></div>)}{!completed.length&&<div className="rideapp-empty">Your completed rides and fares will be listed here.</div>}</section><p className="rideapp-note">Displayed fare totals are based on booking records. Actual rider payouts and M-Pesa settlement require the platform payout integration.</p></div>}
      {tab==="safety"&&<div className="rideapp-content"><div className="rideapp-page-intro"><span className="rideapp-kicker">RIDER SAFETY</span><h2>Ride safely. Stay connected.</h2><p>Keep the passenger informed and use the platform trip milestones.</p></div><div className="rideapp-safety-grid"><article><b>01 · Before pickup</b><h3>Confirm the booking</h3><p>Check the passenger's pickup point and destination before setting off.</p></article><article><b>02 · At pickup</b><h3>Verify the passenger</h3><p>Wait for passenger confirmation before the journey starts.</p></article><article><b>03 · During the trip</b><h3>Keep location sharing on</h3><p>GPS updates are sent for your assigned active booking when permission is enabled.</p></article><article><b>04 · Need assistance?</b><h3>MotoInterop support</h3><p>For urgent danger, contact local emergency services. Do not use the app while riding.</p></article></div></div>}
      {tab==="profile"&&<div className="rideapp-content"><div className="rideapp-page-intro"><span className="rideapp-kicker">YOUR RIDER ACCOUNT</span><h2>Profile & motorcycle.</h2></div><section className="rideapp-panel rideapp-profile-grid"><div><small>RIDER NAME</small><b>{profile.display_name}</b></div><div><small>PHONE NUMBER</small><b>{profile.phone_number}</b></div><div><small>MOTORCYCLE</small><b>{profile.motorcycle_model}</b></div><div><small>REGISTRATION</small><b>{profile.motorcycle_registration}</b></div><div><small>VERIFICATION</small><b>{profile.verification_status}</b></div><div><small>ACCOUNT AVAILABILITY</small><b>{profile.is_online?"Online":"Offline"}</b></div></section></div>}
    </main>
  </div>;
}
function WalletDashboard(){
 const [data,D]=useState(null),[phone,P]=useState(""),[amount,A]=useState(""),[notice,N]=useState(""),[busy,B]=useState(false);
 async function load(){try{D((await api.get("/mobility/wallet/")).data);}catch{}}
 useEffect(()=>{load();},[]);
 async function topup(e){e.preventDefault();B(true);N("");try{const key=window.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`;const r=await api.post("/mobility/payments/mpesa/stk/",{phone_number:phone,amount,idempotency_key:key},{"headers":{"Idempotency-Key":key}});N(r.data.message||"STK request submitted.");A("");await load();}catch(x){N(x.response?.data?.detail||"M-Pesa request could not be started.");}finally{B(false);}}
 return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">WALLET & PAYMENTS</span><h1>Your MotoInterop wallet.</h1><p>Transaction records and payment status in Kenyan shillings.</p></div></div><section className="mobility-wallet"><span>Available recorded balance</span><b>KES {Number(data?.balance||0).toLocaleString("en-KE",{minimumFractionDigits:2})}</b><small>Only confirmed transactions affect this figure. M-Pesa payments are confirmed from the Daraja callback, never from the browser response.</small></section><div className="mobility-layout"><form className="mobility-card mobility-form" onSubmit={topup}><h2>Top up with M-Pesa</h2><label>Safaricom phone number<input value={phone} onChange={e=>P(e.target.value)} placeholder="07XXXXXXXX or 2547XXXXXXXX" required/></label><label>Amount (KES)<input type="number" min="1" max="250000" step="1" value={amount} onChange={e=>A(e.target.value)} required/></label><button className="mobility-primary" disabled={busy}>{busy?"Sending STK prompt…":"Send M-Pesa prompt"}</button><p className="mobility-muted">Requires Daraja sandbox credentials and a publicly reachable callback URL in backend/.env.</p>{notice&&<div className="mobility-notice">{notice}</div>}</form><section className="mobility-card"><h2>Payment security</h2><p className="mobility-muted">Every top-up uses an idempotency key, is recorded as pending first, and changes to confirmed only after a matching Daraja callback. Configure refunds, reconciliation and payment support before production use.</p></section></div><section className="mobility-card"><h2>Transactions</h2>{(data?.transactions||[]).map(t=><article className="mobility-request" key={t.reference}><div><b>{t.reference}</b><span>{t.type} · {t.provider}</span></div><strong>KES {t.amount} · {t.status}</strong></article>)}</section></div>
}

function SupportDashboard(){
 const [items,I]=useState([]),[subject,S]=useState(""),[description,D]=useState(""),[category,C]=useState("ACCOUNT"),[emergency,E]=useState(false),[coords,G]=useState(null),[notice,N]=useState("");
 async function load(){try{I((await api.get("/mobility/support/")).data);}catch{}}
 useEffect(()=>{load();},[]);
 async function submit(e){e.preventDefault();try{await api.post("/mobility/support/",{subject,description,category,emergency,latitude:coords?.latitude,longitude:coords?.longitude});S("");D("");N("Support case created.");load();}catch(x){N(x.response?.data?.detail||"Unable to create case.");}}
 function attachLocation(){if(!navigator.geolocation){N("GPS is not available in this browser.");return;}navigator.geolocation.getCurrentPosition(p=>{G({latitude:p.coords.latitude,longitude:p.coords.longitude});N("Current location attached to this support case.");},()=>N("Location permission denied."),{enableHighAccuracy:true,timeout:10000});}
 return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">MOTOINTEROP HELP & SAFETY</span><h1>How can we help?</h1><p>Report account, payment, trip, station, technical or safety issues.</p></div></div><div className="mobility-layout"><form className="mobility-card mobility-form" onSubmit={submit}><h2>Open a support case</h2><label>Category<select value={category} onChange={e=>C(e.target.value)}>{["ACCOUNT","PAYMENT","RIDE","STATION","SAFETY","TECHNICAL"].map(x=><option key={x}>{x}</option>)}</select></label><label>Subject<input value={subject} onChange={e=>S(e.target.value)} required/></label><label>Description<textarea value={description} onChange={e=>D(e.target.value)} required rows="4"/></label><label className="mobility-check"><input type="checkbox" checked={emergency} onChange={e=>E(e.target.checked)}/> This is an urgent safety incident</label>{emergency&&<button type="button" className="mobility-secondary" onClick={attachLocation}><MapPin size={16}/> Attach my current GPS location</button>}{coords&&<small className="mobility-muted">GPS location attached.</small>}<button className="mobility-primary">Submit support case</button><p className="mobility-muted">For immediate danger, contact local emergency services directly. MotoInterop is not an emergency dispatch service.</p></form><section className="mobility-card"><h2>Your support cases</h2>{items.map(x=><article className="mobility-request" key={x.id}><div><b>{x.reference} · {x.category}</b><span>{x.subject}</span></div><em>{x.status}</em></article>)}</section></div>{notice&&<div className="mobility-notice">{notice}</div>}</div>;
}

function StationManagementDashboard(){const [items,I]=useState([]),[name,N]=useState(""),[address,A]=useState(""),[lat,L]=useState(""),[lon,O]=useState(""),[type,T]=useState("BOTH"),[slots,S]=useState("0"),[notice,M]=useState("");async function load(){try{I((await api.get("/mobility/stations/")).data);}catch{}}useEffect(()=>{load();},[]);async function submit(e){e.preventDefault();try{await api.post("/mobility/stations/",{name,address,latitude:lat,longitude:lon,station_type:type,available_slots:slots});M("Station submitted. It remains unverified until reviewed.");load();}catch(x){M(x.response?.data?.detail||"Could not submit station.");}}return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">STATION OPERATIONS</span><h1>Manage your energy locations.</h1><p>Register charging and battery-swapping locations.</p></div></div><div className="mobility-layout"><form className="mobility-card mobility-form" onSubmit={submit}><h2>Register a station</h2><label>Station name<input value={name} onChange={e=>N(e.target.value)} required/></label><label>Address<input value={address} onChange={e=>A(e.target.value)}/></label><label>Station type<select value={type} onChange={e=>T(e.target.value)}><option value="BOTH">Charging and swapping</option><option value="CHARGING">Charging</option><option value="SWAP">Battery swap</option></select></label><div className="mobility-coord-grid"><label>Latitude<input value={lat} onChange={e=>L(e.target.value)} required/></label><label>Longitude<input value={lon} onChange={e=>O(e.target.value)} required/></label></div><label>Available slots<input type="number" min="0" value={slots} onChange={e=>S(e.target.value)}/></label><button className="mobility-primary">Submit station</button></form><section className="mobility-card"><h2>Station directory</h2>{items.map(x=><article className="mobility-request" key={x.id}><div><b>{x.name}</b><span>{x.station_type} · {x.address}</span></div><em>{x.is_verified?"Verified":"Pending verification"}</em></article>)}</section></div>{notice&&<div className="mobility-notice">{notice}</div>}</div>}


const MOTOINTEROP_FAQS = [
  { question: "What problem does MotoInterop solve?", answer: "MotoInterop addresses fragmentation in electric mobility by connecting stakeholders, technologies and services through one interoperability-focused platform." },
  { question: "Why is interoperability important?", answer: "It helps different mobility systems, components and service providers exchange information and work together more effectively." },
  { question: "Who uses MotoInterop?", answer: "The ecosystem serves passengers, riders, manufacturers, battery suppliers, engineers, fleet operators, station operators and other mobility partners." },
  { question: "How does a passenger use MotoInterop?", answer: "A passenger can explore mobility journeys, view route information, review trip activity and access available payment services." },
  { question: "What is a Battery Passport?", answer: "A Battery Passport is a digital identity and record intended to support access to a battery's specifications, history and lifecycle information." },
  { question: "How does compatibility testing work?", answer: "The engineering workflow organizes technical profiles, test runs, compatibility evidence and defect records to assess whether components can work together." },
  { question: "What happens when a battery is incompatible?", answer: "The issue can be recorded as a test finding or defect, investigated and tracked. A failed or unverified test should not be presented as a successful certification." },
  { question: "What does a swap-station operator do?", answer: "A station operator manages station information, battery availability and swapping activity within the wider mobility network." },
  { question: "Does MotoInterop support M-Pesa?", answer: "The wallet currently demonstrates an M-Pesa top-up flow. Live Daraja payment processing is only available after credentials, callbacks and end-to-end payment confirmation are configured and tested." },
  { question: "Can passengers pay using cash?", answer: "Cash can be offered as an alternative journey payment method. Cash collections should be recorded separately from digital wallet balances." },
  { question: "How does MotoInterop protect information?", answer: "The platform uses authenticated access and role-specific workspaces. Security, privacy and payment controls must be tested and maintained as the system develops." },
  { question: "What makes MotoInterop different?", answer: "MotoInterop is designed around the wider electric-mobility ecosystem, connecting end-user services, engineering workflows and operational infrastructure rather than focusing on one service alone." }
];

function FaqFlashcards() {
  const [active, setActive] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = MOTOINTEROP_FAQS[active];
  const move = (direction) => {
    setActive((index) => (index + direction + MOTOINTEROP_FAQS.length) % MOTOINTEROP_FAQS.length);
    setRevealed(false);
  };

  return (
    <div className="public-faq-deck">
      <div className="public-faq-deck-top">
        <span>QUESTION {String(active + 1).padStart(2, "0")} <i/> {String(MOTOINTEROP_FAQS.length).padStart(2, "0")}</span>
        <span>{revealed ? "ANSWER REVEALED" : "SELECT THE CARD TO REVEAL THE ANSWER"}</span>
      </div>
      <button
        type="button"
        className={`public-faq-flip-card${revealed ? " is-revealed" : ""}`}
        onClick={() => setRevealed((value) => !value)}
        aria-label={revealed ? `Answer: ${current.answer}. Activate to show the question.` : `Question: ${current.question}. Activate to reveal the answer.`}
        aria-pressed={revealed}
      >
        <span className="public-faq-card-mark" aria-hidden="true">{revealed ? "A" : "Q"}</span>
        <span className="public-faq-card-label">{revealed ? "THE ANSWER" : "THE QUESTION"}</span>
        <span className="public-faq-card-copy" key={`${active}-${revealed}`}>{revealed ? current.answer : current.question}</span>
        <span className="public-faq-card-hint">{revealed ? "Click to return to the question" : "Click anywhere on this card to reveal the answer"}</span>
      </button>
      <div className="public-faq-controls">
        <button type="button" className="public-faq-secondary" onClick={() => move(-1)}><span aria-hidden="true">←</span> Previous</button>
        <div className="public-faq-progress" aria-label={`Question ${active + 1} of ${MOTOINTEROP_FAQS.length}`}>
          {MOTOINTEROP_FAQS.map((item, index) => (
            <button key={item.question} type="button" className={index === active ? "active" : ""} onClick={() => { setActive(index); setRevealed(false); }} aria-label={`Go to question ${index + 1}`} aria-current={index === active ? "step" : undefined}/>
          ))}
        </div>
        <button type="button" className="public-faq-next" onClick={() => move(1)}>Next question <span aria-hidden="true">→</span></button>
      </div>
      <p className="public-faq-footnote">Answers describe the platform's intended workflows. Live integrations and operational capabilities are identified separately from demonstrations.</p>
    </div>
  );
}

function PublicHome() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDemo, setActiveDemo] = useState("mobility");
  const go = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const pillars = [
    {
      key: "mobility", n: "01", title: "Move people",
      tag: "RIDERS · PASSENGERS · FLEETS",
      text: "Plan journeys, access mobility services and keep the rider experience connected.",
      image: "/images/assets/MotoInterop-Cinematic-Electric-Motorcycle.png",
      alt: "Electric motorcycle representing connected rider and passenger mobility",
      action: () => go("/register")
    },
    {
      key: "market", n: "02", title: "Own electric",
      tag: "MARKETPLACE · DEALERS",
      text: "Discover electric motorcycles, compare technical specifications and connect with dealers.",
      image: "/images/assets/Electric Mobility Charging Ecosystem.png",
      alt: "Electric motorcycle and charging ecosystem",
      action: () => go("/marketplace")
    },
    {
      key: "energy", n: "03", title: "Keep energy moving",
      tag: "BATTERIES · SWAP NETWORK",
      text: "Bring battery information, swapping infrastructure and station operations into view.",
      image: "/images/assets/Electric Motorcycle Battery Swap System.png",
      alt: "Electric motorcycle battery swapping infrastructure",
      action: () => go("/stations")
    },
    {
      key: "finance", n: "04", title: "Unlock ownership",
      tag: "FINANCE · LENDERS",
      text: "Explore financing pathways and compare terms from participating providers.",
      image: "/images/assets/Futuristic Electric Mobility Hub.png",
      alt: "Electric mobility hub and infrastructure",
      action: () => go("/finance")
    },
    {
      key: "build", n: "05", title: "Build the network",
      tag: "MANUFACTURERS · SUPPLIERS",
      text: "Connect the businesses and components that make electric mobility possible.",
      image: "/images/assets/Lime-Accented Electric Motorcycle Exploded View.png",
      alt: "Exploded technical view of electric motorcycle components",
      action: () => go("/register")
    },
    {
      key: "service", n: "06", title: "Engineer confidence",
      tag: "SERVICE · TESTING · EVIDENCE",
      text: "Support maintenance and evidence-led engineering across the vehicle lifecycle.",
      image: "/images/assets/MotoInterop Lab Test Bench.png",
      alt: "Electric mobility engineering and battery test bench",
      action: () => go("/register")
    }
  ];

  const journeys = {
    mobility: {
      eyebrow: "01 / THE RIDER JOURNEY",
      title: "A better ride is a connected experience.",
      body: "Bring discovery, journey planning, service access and support into one coherent mobility experience.",
      steps: ["Rider", "Journey", "Service", "Support"],
      detail: "Mobility services · trip information · support",
      destination: "/register"
    },
    market: {
      eyebrow: "02 / THE OWNERSHIP JOURNEY",
      title: "From first look to electric ownership.",
      body: "Explore participating motorcycles, compare specifications, connect with dealers and review financing pathways.",
      steps: ["Discover", "Compare", "Dealer", "Own"],
      detail: "Products · specifications · dealer connections",
      destination: "/marketplace"
    },
    energy: {
      eyebrow: "03 / THE ENERGY JOURNEY",
      title: "Keep vehicles, batteries and stations in sync.",
      body: "Connect battery information with charging and swapping infrastructure and the operators who keep it moving.",
      steps: ["Vehicle", "Battery", "Station", "Energy"],
      detail: "Battery lifecycle · station operations · compatibility",
      destination: "/stations"
    },
    finance: {
      eyebrow: "04 / THE FINANCING JOURNEY",
      title: "Make the route to ownership clearer.",
      body: "Explore participating finance providers, understand offer terms and follow an application journey.",
      steps: ["Applicant", "Offer", "Review", "Decision"],
      detail: "Lender options · terms · application progress",
      destination: "/finance"
    }
  };
  const journey = journeys[activeDemo];

  return (
    <div className="public-site public-site-v2 mi-redesign">
      <header className="public-nav mi-nav">
        <a className="public-brand" href="#top"
          onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          aria-label="MotoInterop home">
          <span className="public-brand-mark">M</span>
          <span className="public-brand-copy">
            <b>MOTO<span>INTEROP</span></b>
            <small>CONNECTED ELECTRIC MOBILITY</small>
          </span>
        </a>
        <button className="public-menu-toggle" type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>
          {menuOpen ? <X/> : <Menu/>}
        </button>
        <nav className={menuOpen ? "public-nav-links is-open" : "public-nav-links"} aria-label="Main navigation">
          <a href="#ecosystem" onClick={() => setMenuOpen(false)}>Ecosystem</a>
          <a href="#interoperability" onClick={() => setMenuOpen(false)}>Interoperability</a>
          <a href="#journeys" onClick={() => setMenuOpen(false)}>How it works</a>
          <button className="public-nav-plain" onClick={() => go("/marketplace")}>Marketplace</button>
          <button className="public-nav-login" onClick={() => go("/login")}>Sign in</button>
          <button className="public-nav-join" onClick={() => go("/register")}>Join the network <ArrowUpRight size={15}/></button>
        </nav>
      </header>

      <main id="top">
        <section className="mi-hero">
          <div className="mi-hero-image" aria-hidden="true">
            <img src="/images/assets/MotoInterop-Cinematic-Electric-Motorcycle.png"
              alt="" fetchPriority="high"/>
          </div>
          <div className="mi-hero-shade" aria-hidden="true"/>
          <div className="mi-hero-grid">
            <div className="mi-hero-copy">
              <div className="mi-eyebrow"><span/> KENYA-BORN. BUILT FOR CONNECTED MOBILITY.</div>
              <h1>Electric mobility<br/>works better <em>together.</em></h1>
              <p className="mi-hero-lede">
                The platform connecting riders, vehicles, batteries, energy networks,
                businesses and the engineering behind every journey.
              </p>
              <div className="mi-hero-actions">
                <button className="mi-button-primary" onClick={() => go("/register")}>
                  Enter the ecosystem <ArrowUpRight size={17}/>
                </button>
                <a className="mi-button-quiet" href="#ecosystem">
                  Explore what connects <span>↓</span>
                </a>
              </div>
              <div className="mi-hero-footnote">
                <span><i/> MOBILITY</span><span>ENERGY</span><span>ENGINEERING</span><span>FINANCE</span>
              </div>
            </div>
            <div className="mi-hero-side">
              <div className="mi-image-caption">
                <span className="mi-caption-index">01 — THE CONNECTED VEHICLE</span>
                <span className="mi-caption-line"/>
                <span>One ecosystem. Many moving parts.</span>
              </div>
              <div className="mi-hero-data">
                <div><span>PLATFORM MODEL</span><b>Interoperable</b></div>
                <div><span>BUILT AROUND</span><b>People + systems</b></div>
              </div>
            </div>
          </div>
          <div className="mi-hero-bottom">
            <span>01 / A CONNECTED MOBILITY INFRASTRUCTURE</span>
            <a href="#ecosystem">SCROLL TO EXPLORE <span>↓</span></a>
          </div>
        </section>

        <section className="mi-manifesto">
          <div className="mi-section-index">THE IDEA</div>
          <div className="mi-manifesto-main">
            <h2>A motorcycle is only<br/>the beginning<span>.</span></h2>
            <div className="mi-manifesto-copy">
              <p>Electric mobility is an ecosystem: the rider, the machine, the battery, the station, the technician, the financier and the systems that let them work together.</p>
              <p><strong>MotoInterop connects those moving parts</strong> through shared services and evidence-led engineering infrastructure — designed to make the ecosystem easier to navigate and operate.</p>
            </div>
          </div>
          <div className="mi-manifesto-rule"><span>FROM INDIVIDUAL SOLUTIONS</span><i/><span>TO CONNECTED EXPERIENCES</span></div>
        </section>

        <section className="mi-ecosystem" id="ecosystem">
          <div className="mi-section-topline"><span>02 / THE ECOSYSTEM</span><span>EXPLORE THE SIX PILLARS</span></div>
          <div className="mi-section-heading">
            <h2>One network.<br/><em>Six connected capabilities.</em></h2>
            <p>Move through the ecosystem by what you need to do — and discover the people, services and infrastructure that make it possible.</p>
          </div>
          <div className="mi-pillar-grid">
            {pillars.map((item) => (
              <article className="mi-pillar" key={item.key}>
                <button type="button" className="mi-pillar-action" onClick={item.action}
                  aria-label={`Explore ${item.title}`}>
                  <div className="mi-pillar-media">
                    <img src={item.image} alt={item.alt} loading="lazy"/>
                    <span className="mi-pillar-number">{item.n}</span>
                    <span className="mi-pillar-arrow"><ArrowUpRight size={19}/></span>
                  </div>
                  <div className="mi-pillar-content">
                    <span className="mi-pillar-tag">{item.tag}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <span className="mi-pillar-link">Explore capability <ArrowUpRight size={13}/></span>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="mi-journeys" id="journeys">
          <div className="mi-journey-copy">
            <div className="mi-section-index">03 / SEE THE CONNECTIONS</div>
            <div className="mi-journey-kicker">{journey.eyebrow}</div>
            <h2>{journey.title}</h2>
            <p>{journey.body}</p>
            <div className="mi-journey-tabs" role="tablist" aria-label="Choose an ecosystem journey">
              <button type="button" role="tab" aria-selected={activeDemo === "mobility"}
                className={activeDemo === "mobility" ? "active" : ""}
                onClick={() => setActiveDemo("mobility")}>Ride</button>
              <button type="button" role="tab" aria-selected={activeDemo === "market"}
                className={activeDemo === "market" ? "active" : ""}
                onClick={() => setActiveDemo("market")}>Own</button>
              <button type="button" role="tab" aria-selected={activeDemo === "energy"}
                className={activeDemo === "energy" ? "active" : ""}
                onClick={() => setActiveDemo("energy")}>Power</button>
              <button type="button" role="tab" aria-selected={activeDemo === "finance"}
                className={activeDemo === "finance" ? "active" : ""}
                onClick={() => setActiveDemo("finance")}>Finance</button>
            </div>
            <button className="mi-button-dark" onClick={() => go(journey.destination)}>
              Explore this pathway <ArrowUpRight size={16}/>
            </button>
          </div>
          <div className="mi-journey-visual" aria-live="polite">
            <div className="mi-journey-visual-top">
              <span>MOTOINTEROP / SYSTEM VIEW</span><span>PATHWAY 0{["mobility","market","energy","finance"].indexOf(activeDemo)+1}</span>
            </div>
            <div className="mi-journey-map">
              <div className="mi-map-orbit mi-orbit-one"/><div className="mi-map-orbit mi-orbit-two"/>
              <div className="mi-map-core"><span className="mi-core-mark">M</span><b>CONNECTED<br/>MOBILITY</b><small>INTEROPERABILITY LAYER</small></div>
              {journey.steps.map((step, index) => (
                <div className={`mi-map-node mi-node-${index+1}`} key={`${activeDemo}-${step}`}>
                  <i>{String(index+1).padStart(2,"0")}</i><b>{step}</b>
                </div>
              ))}
              <svg className="mi-map-lines" viewBox="0 0 600 380" preserveAspectRatio="none" aria-hidden="true">
                <path d="M300 190 L105 82 M300 190 L495 82 M300 190 L105 298 M300 190 L495 298"/>
              </svg>
            </div>
            <div className="mi-journey-visual-foot"><span><i/> {journey.detail}</span><span>ILLUSTRATIVE SERVICE FLOW</span></div>
          </div>
        </section>

        <section className="mi-interoperability" id="interoperability">
          <div className="mi-interoperability-image">
            <img src="/images/assets/MotoInterop Lab Test Bench.png"
              alt="Engineering test bench for battery and vehicle interoperability" loading="lazy"/>
            <div className="mi-image-stamp"><span>ENGINEERING / 04</span><b>TEST.<br/>VERIFY.<br/>CONNECT.</b></div>
          </div>
          <div className="mi-interoperability-copy">
            <div className="mi-section-index">04 / THE INTEROPERABILITY LAYER</div>
            <h2>Compatibility should be <em>understood.</em><br/>Not assumed.</h2>
            <p>Behind a connected mobility experience is the engineering work: component profiles, interface requirements, battery information, compatibility checks and traceable evidence.</p>
            <ul>
              <li><ShieldCheck size={17}/><span><b>Evidence-led decisions</b><small>Structured technical information and review workflows.</small></span></li>
              <li><Boxes size={17}/><span><b>Connected components</b><small>Bring vehicles, batteries and infrastructure into view.</small></span></li>
              <li><Activity size={17}/><span><b>Traceable processes</b><small>Keep engineering and operational decisions accountable.</small></span></li>
            </ul>
            <button className="mi-button-dark" onClick={() => go("/lab")}>Explore the engineering lab <ArrowUpRight size={16}/></button>
          </div>
        </section>

        <section className="mi-partners">
          <div className="mi-section-topline"><span>05 / WHO MOVES THE NETWORK</span><span>BUILT FOR THE WHOLE VALUE CHAIN</span></div>
          <div className="mi-partners-grid">
            <div><span>01</span><h3>People who ride</h3><p>Passengers, riders and drivers accessing electric mobility services.</p></div>
            <div><span>02</span><h3>Businesses that operate</h3><p>Dealers, fleets, station operators, service teams and financiers.</p></div>
            <div><span>03</span><h3>Teams that build</h3><p>Manufacturers, suppliers, engineers, researchers and regulators.</p></div>
          </div>
        </section>

        <section className="mi-final-cta">
          <div className="mi-cta-decoration" aria-hidden="true"><span/><span/><span/></div>
          <div className="mi-section-index">06 / YOUR PLACE IN THE ECOSYSTEM</div>
          <h2>Move electric mobility<br/><em>forward, together.</em></h2>
          <p>Start with your role. Find the services and connections that help you move, operate or build.</p>
          <div className="mi-cta-actions">
            <button className="mi-button-primary" onClick={() => go("/register")}>Find your place <ArrowUpRight size={17}/></button>
            <button className="mi-cta-login" onClick={() => go("/login")}>Already connected? Sign in</button>
          </div>
          <div className="mi-cta-foot"><span>PEOPLE</span><i/><span>VEHICLES</span><i/><span>ENERGY</span><i/><span>INTELLIGENCE</span></div>
        </section>
      </main>

      <footer className="mi-footer">
        <a className="public-brand" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({top:0,behavior:"smooth"}); }}>
          <span className="public-brand-mark">M</span>
          <span className="public-brand-copy"><b>MOTO<span>INTEROP</span></b><small>CONNECTED ELECTRIC MOBILITY</small></span>
        </a>
        <span>Connecting the people, systems and infrastructure behind electric mobility.</span>
        <span>© {new Date().getFullYear()} MotoInterop</span>
      </footer>
    </div>
  );
}

function App() {
  const [user, U] = useState(null);
  const [ready, R] = useState(false);
  const nav = useNavigate();

  useEffect(() => {

    api
      .get("/auth/me/")
      .then((r) => U(r.data))
      .catch(() => U(null))
      .finally(() => R(true));
  }, []);

  async function login(username, password) {
    const r = await api.post("/auth/token/", {
      username,
      password,
    });

    localStorage.setItem("access", r.data.access);
    localStorage.setItem("refresh", r.data.refresh);

    const me = await api.get("/auth/me/");
    U(me.data);
    nav("/");
  }

 async function register(values) {
  await api.post("/auth/register/", values);
  nav("/verify-email", {
    state: { email: values.email },
    replace: true,
  });
}

    async function logout() {
    const refresh = localStorage.getItem("refresh");

    try {
      if (refresh) {
        await api.post("/auth/logout/", { refresh });
      }
    } catch (error) {
      console.error("Server logout failed:", error);
    } finally {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      U(null);
      nav("/login", { replace: true });
    }
  }

  if (!ready) {
    return <div className="loading">Starting MotoInterop Lab…</div>;
  }

  return (
    <Auth.Provider value={{ user, login, register, logout }}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route
  path="/reset-password"
  element={<ResetPassword />}
/>
        <Route path="/register" element={<Register />} />
        <Route path="/" element={user ? <Shell><AppRoutes /></Shell> : <PublicHome />} />
        <Route path="*" element={user ? <Shell><AppRoutes /></Shell> : <Navigate to="/login" replace />} />
      </Routes>
    </Auth.Provider>
  );
}


// 43-workspace ecosystem catalogue; local demo workflows until the backend phase.
const ECOSYSTEM_WORKSPACES = [["STK-001", "passenger-commuter", "Passenger / Commuter", "Mobility & Transport", "Find, compare, book and manage journeys.", "Journey planner", "Bookings, live journey status, saved places, trip sharing, receipts, ratings and safety support."], ["STK-002", "customer", "Customer", "Marketplace & Commerce", "Buy or rent products and services; manage orders and support.", "Marketplace", "Product discovery, comparisons, cart, checkout, orders, delivery, invoices, returns and reviews."], ["STK-003", "rider-owner", "Rider / Motorcycle Owner", "Mobility & Vehicle Ecosystem", "Manage owned or assigned motorcycles, batteries, swaps, services and wallet.", "My vehicles", "Vehicle records, battery status, swap discovery, service history, wallet and documents."], ["STK-004", "driver-provider", "Driver / Ride Provider", "Mobility & Transport", "Manage availability, trip requests, journeys, earnings and safety.", "Driver operations", "Availability, request acceptance, trip milestones, navigation, earnings and safety."], ["STK-005", "courier-customer", "Courier / Delivery Customer", "Logistics & Delivery", "Request deliveries and track parcels.", "Delivery requests", "Quotes, pickup/drop-off, parcel tracking, proof of delivery, disputes and business deliveries."], ["STK-006", "courier-rider", "Courier / Delivery Rider", "Logistics & Delivery", "Accept deliveries, update status and provide proof of delivery.", "Dispatch queue", "Job acceptance, custody milestones, route updates, proof of delivery and earnings."], ["STK-007", "motorcycle-manufacturer", "Motorcycle Manufacturer", "Electric Vehicle Ecosystem", "Manage models, specifications, production, warranties and recalls.", "Vehicle catalogue", "Model catalogue, technical specs, production batches, warranty cases and recalls."], ["STK-008", "battery-manufacturer", "Battery Manufacturer", "Battery Ecosystem", "Manage battery models, serials, batches, certifications and passports.", "Battery production", "Battery models, serial registry, batches, certifications, warranty and lifecycle events."], ["STK-009", "battery-supplier", "Battery Supplier", "Battery Ecosystem", "Manage procurement, inventory, distribution and returns.", "Supply inventory", "Procurement, batch traceability, stock, supply orders, distribution and returns."], ["STK-010", "battery-leasing", "Battery Leasing Company", "Battery Ecosystem", "Manage leases, allocations, subscriptions, billing and returns.", "Lease portfolio", "Products, allocations, subscriptions, usage billing, returns and inspections."], ["STK-011", "swap-operator", "Swap-Station Operator", "Infrastructure & Energy", "Manage station operations, compatible inventory, swaps and performance.", "Swap operations", "Station status, compatible inventory, swap sessions, battery movements, tariffs and incidents."], ["STK-012", "charging-operator", "Charging-Station Operator", "Infrastructure & Energy", "Manage chargers, sessions, tariffs, energy use and maintenance.", "Charging network", "Connector availability, charging sessions, tariffs, energy usage, faults and maintenance."], ["STK-013", "charging-equipment-maker", "Charging Equipment Manufacturer", "Infrastructure & Energy", "Manage equipment catalogue, specifications and warranties.", "Equipment catalogue", "Equipment models, connector specs, installations, firmware, warranties and incidents."], ["STK-014", "energy-provider", "Energy Provider", "Infrastructure & Energy", "Manage energy supply, tariffs, contracts and consumption.", "Energy portfolio", "Supply contracts, tariffs, grid connection, renewable generation and consumption."], ["STK-015", "fleet-company", "Fleet / Delivery Company", "Fleet & Business Mobility", "Manage vehicles, drivers, assignments, utilisation and costs.", "Fleet control", "Vehicles, drivers, assignments, depots, utilisation, energy, expenses and compliance."], ["STK-016", "dealer-distributor", "Dealer / Distributor", "Marketplace & Commerce", "Manage inventory, quotations, sales, delivery and warranties.", "Dealer operations", "Listings, stock, quotations, sales orders, customers, delivery and warranties."], ["STK-017", "mechanic-service-centre", "Mechanic / Service Centre", "Maintenance & Technical Services", "Manage inspections, repairs, work orders, parts and service history.", "Workshop board", "Service requests, diagnosis, inspections, quotations, labour, parts and work orders."], ["STK-018", "engineer", "Engineer", "Engineering & Interoperability", "Manage technical specifications, diagnostics, tests and interoperability evidence.", "Engineering lab", "Technical profiles, test runs, compatibility evidence, defect tracking and documentation."], ["STK-019", "finance-provider", "Finance / Hire-Purchase Provider", "Financial Services", "Manage products, applications, guarantors, approvals and repayments.", "Credit operations", "Finance products, application review, guarantors, decisions, disbursements and arrears."], ["STK-020", "insurance-provider", "Insurance Provider", "Financial Services", "Manage insurance products, policies, renewals and claims.", "Insurance portfolio", "Quotes, policies, covered assets, renewals, claims evidence and reporting."], ["STK-021", "investor-partner", "Investor / Business Partner", "Financial Services", "Review funding opportunities and approved portfolio information.", "Investment portfolio", "Opportunities, due diligence, proposals, approved portfolio metrics and updates."], ["STK-022", "bank-sacco", "Bank / SACCO / Microfinance", "Financial Services", "Manage financing products, applications and loan administration.", "Member finance", "Products, member applications, affordability review, loan servicing and reconciliation."], ["STK-023", "spare-parts-supplier", "Spare Parts Supplier", "Marketplace & Commerce", "Manage parts catalogue, stock, pricing, orders and returns.", "Parts catalogue", "Parts, fitment references, inventory, pricing, quotations, purchase orders and returns."], ["STK-024", "battery-recycler", "Battery Recycler / Second-life Operator", "Battery Circular Economy", "Manage collection, inspection, reuse and recycling chain-of-custody.", "Circular battery flow", "Collection manifests, safe handling, grading, second-life allocation and recycling records."], ["STK-025", "public-transport-operator", "Public Transport Operator", "Mobility & Transport", "Manage routes, schedules, vehicles, fares and service updates.", "Route operations", "Routes, timetables, vehicles, staff, fares, service alerts and maintenance."], ["STK-026", "mobility-aggregator", "Mobility Aggregator", "Mobility & Transport", "Integrate providers, availability, bookings and settlement.", "Provider network", "Provider integrations, service catalogue, availability, booking orchestration and settlement."], ["STK-027", "corporate-mobility", "Corporate Mobility Client", "Business Mobility", "Manage employee transport, approvals, budgets and invoices.", "Employee mobility", "Travel policies, trip approvals, recurring routes, budgets and consolidated invoices."], ["STK-028", "government-transport", "Government Transport Agency", "Government & Regulatory", "Use authorised mobility data for planning and oversight.", "Transport intelligence", "Aggregated demand, infrastructure programmes, service coverage and authorised reporting."], ["STK-029", "county-government", "County Government", "Government & Regulatory", "Monitor county mobility, infrastructure and service gaps.", "County mobility", "County assets, infrastructure coverage, service gaps, project monitoring and public reports."], ["STK-030", "road-safety-regulator", "Transport / Road Safety Regulator", "Government & Regulatory", "Manage authorised licensing, inspections and compliance.", "Regulatory oversight", "Licensing cases, inspections, safety incidents, corrective actions and reports."], ["STK-031", "energy-regulator", "Energy / Environmental Regulator", "Government & Regulatory", "Oversee authorised energy and environmental records.", "Energy compliance", "Energy infrastructure, tariffs, authorised records, compliance checks and reporting."], ["STK-032", "environment-authority", "Environmental / Recycling Authority", "Government & Regulatory", "Monitor battery waste and recycling compliance.", "Environmental oversight", "Waste manifests, recycling operators, chain-of-custody, inspections and compliance."], ["STK-033", "university-institution", "University / Institution", "Research & Education", "Manage institutional projects, labs, partnerships and programmes.", "Institution workspace", "Departments, labs, research partnerships, programmes, grants and team access."], ["STK-034", "researcher-student", "Researcher / Student", "Research & Education", "Access approved datasets and conduct research.", "Research projects", "Dataset requests, approved data, analysis runs, reproducible outputs and publications."], ["STK-035", "training-provider", "Training / Certification Provider", "Research & Education", "Manage courses, assessments and certificates.", "Learning operations", "Courses, enrolments, assessments, certificates and competency records."], ["STK-036", "roadside-emergency", "Roadside Assistance / Emergency Provider", "Safety & Response", "Receive authorised incident requests and coordinate response.", "Response dispatch", "Incident queue, location, dispatch, response milestones and escalation."], ["STK-037", "platform-super-admin", "Platform Super Administrator", "Platform & Interoperability", "Manage platform-wide configuration, governance and audit oversight.", "Platform governance", "Global configuration, administrator governance, security policies and audit oversight."], ["STK-038", "platform-admin", "Platform Administrator", "Platform & Interoperability", "Manage users, organisations, verification and operations.", "Platform operations", "User and organisation administration, verification queues, moderation and operations."], ["STK-039", "finance-admin", "Finance Administrator", "Platform & Interoperability", "Manage platform settlements, commissions and reconciliation.", "Financial operations", "Settlements, commissions, reconciliation, refunds, exceptions and finance reports."], ["STK-040", "support-agent", "Customer Support Agent", "Platform & Interoperability", "Manage tickets, complaints, disputes and escalation.", "Support desk", "Ticket triage, assignment, SLAs, evidence, communication and dispute resolution."], ["STK-041", "compliance-admin", "Compliance Administrator", "Platform & Interoperability", "Manage verification, investigations and audit preparation.", "Compliance desk", "Verification cases, policy checks, investigations, evidence and audit preparation."], ["STK-042", "technical-admin", "Technical Administrator", "Platform & Interoperability", "Monitor APIs, integrations, incidents and system health.", "Technical operations", "API health, integrations, incidents, diagnostics, background jobs and configuration."], ["STK-043", "developer-partner", "Developer / Integration Partner", "Platform & Interoperability", "Manage API applications, credentials, webhooks and usage.", "Developer portal", "API docs, app registration, scopes, sandbox, webhooks, usage analytics and support."]].map(([id,slug,name,division,purpose,focus,capabilities]) => ({
  id,slug,name,division,purpose,focus,capabilities:capabilities.split(", ")
}));

function EcosystemHub() {
  const [query,setQuery]=useState("");
  const [division,setDivision]=useState("All divisions");
  const divisions=["All divisions",...new Set(ECOSYSTEM_WORKSPACES.map(w=>w.division))];
  const filtered=ECOSYSTEM_WORKSPACES.filter(w=>(division==="All divisions"||w.division===division)&&`${w.name} ${w.purpose} ${w.division}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="eco-page">
    <div className="eco-hero"><div>
      <span className="eco-kicker">MOTOINTEROP · ECOSYSTEM DIRECTORY</span>
      <h1>One mobility ecosystem.<br/><em>43 connected workspaces.</em></h1>
      <p>Purpose-built operational environments for people, businesses, infrastructure operators, public institutions and integration partners.</p>
      <div className="eco-hero-meta"><span>12 ecosystem divisions</span><span>43 stakeholder workspaces</span><span>14 shared modules</span></div>
    </div><div className="eco-hero-art"><img src="/images/assets/Electric Mobility Charging Ecosystem.png" alt="Electric mobility charging ecosystem" onError={e=>e.currentTarget.style.display="none"}/><div className="eco-art-caption">Mobility · Energy · Commerce · Intelligence</div></div></div>
    <div className="eco-toolbar"><div><span className="eco-kicker">WORKSPACE DIRECTORY</span><h2>Explore the ecosystem</h2><p>Choose a stakeholder workspace to open its dedicated operational console.</p></div>
      <div className="eco-filters"><input aria-label="Search workspaces" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search roles or capabilities…"/><select aria-label="Filter by division" value={division} onChange={e=>setDivision(e.target.value)}>{divisions.map(d=><option key={d}>{d}</option>)}</select></div>
    </div>
    <div className="eco-count">Showing <b>{filtered.length}</b> of 43 stakeholder workspaces</div>
    <div className="eco-grid">{filtered.map((w,i)=><Link className="eco-workspace-card" key={w.id} to={`/ecosystem/${w.slug}`}>
      <div className="eco-card-top"><span>{w.id}</span><span className="eco-card-arrow">↗</span></div><div className="eco-card-index">{String(i+1).padStart(2,"0")}</div>
      <div className="eco-card-division">{w.division}</div><h3>{w.name}</h3><p>{w.purpose}</p><div className="eco-card-footer"><span>Open workspace</span><span>→</span></div>
    </Link>)}</div>
    {filtered.length===0&&<div className="eco-empty">No workspaces match this search. Try another role or division.</div>}
  </section>;
}


const PASSENGER_DEMO_TRIPS = [
  {id:"TRP-2841",from:"Karen Shopping Centre",to:"JKUAT Karen Campus",date:"Today · 08:42",mode:"Electric motorcycle",fare:"KES 185",status:"Completed"},
  {id:"TRP-2798",from:"Karen Hub",to:"The Waterfront",date:"Yesterday · 17:20",mode:"Electric taxi",fare:"KES 420",status:"Completed"},
  {id:"TRP-2710",from:"Home",to:"Galleria Mall",date:"10 Dec · 11:05",mode:"Electric motorcycle",fare:"KES 160",status:"Completed"},
];
function PassengerCommuterWorkspace(){
  const navigate=useNavigate();
  const {user}=useAuth();
  const [section,setSection]=useState("Home");
  const [profile,setProfile]=useState(null);
  const [bookings,setBookings]=useState([]);
  const [walletData,setWalletData]=useState(null);
  const [supportItems,setSupportItems]=useState([]);
  const [loading,setLoading]=useState(true);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [pickup,setPickup]=useState("");
  const [destination,setDestination]=useState("");
  const [pickupCoords,setPickupCoords]=useState(null);
  const [destinationCoords,setDestinationCoords]=useState(null);
  const [pickupQuery,setPickupQuery]=useState("");
  const [destinationQuery,setDestinationQuery]=useState("");
  const [placeResults,setPlaceResults]=useState([]);
  const [searchTarget,setSearchTarget]=useState("destination");
  const [searchBusy,setSearchBusy]=useState(false);
  const [gpsBusy,setGpsBusy]=useState(false);
  const [ride,setRide]=useState("E_MOTO");
  const [pickupWhen,setPickupWhen]=useState("now");
  const [scheduledFor,setScheduledFor]=useState("");
  const [bookForOther,setBookForOther]=useState(false);
  const [otherName,setOtherName]=useState("");
  const [otherPhone,setOtherPhone]=useState("");
  const [bookingPhone,setBookingPhone]=useState("");
  const [phoneOtp,setPhoneOtp]=useState("");
  const [phoneOtpSent,setPhoneOtpSent]=useState(false);
  const [phoneVerified,setPhoneVerified]=useState(false);
  const [phoneVerifyBusy,setPhoneVerifyBusy]=useState(false);
  const [bookingSuccess,setBookingSuccess]=useState(null);
  const [passengerCount,setPassengerCount]=useState(1);
  const [rideNotes,setRideNotes]=useState("");
  const [payment,setPayment]=useState("MPESA");
  const [mpesaPhone,setMpesaPhone]=useState("");
  const [topupAmount,setTopupAmount]=useState("500");
  const [topupBusy,setTopupBusy]=useState(false);
  const [activeBooking,setActiveBooking]=useState(null);
  const [driverLocation,setDriverLocation]=useState(null);
  const [rating,setRating]=useState(0);
  const [ratingNote,setRatingNote]=useState("");
  const [ratingBusy,setRatingBusy]=useState(false);
  const [supportCategory,setSupportCategory]=useState("RIDE");
  const [supportSubject,setSupportSubject]=useState("");
  const [supportMessage,setSupportMessage]=useState("");
  const [supportBusy,setSupportBusy]=useState(false);
  const [filter,setFilter]=useState("All");
  const [expandedRide,setExpandedRide]=useState(false);
  const [chatBookingId,setChatBookingId]=useState(null);
  const [passengerChatDraft,setPassengerChatDraft]=useState("");

  const notify=(message)=>{setNotice(message);window.setTimeout(()=>setNotice(""),3800);};
  const money=(value)=>Number(value||0).toLocaleString("en-KE",{minimumFractionDigits:0,maximumFractionDigits:2});
  const rideOptions=[
    {id:"E_MOTO",name:"Moto Swift",type:"Electric boda",icon:"🏍️",description:"Fast solo trips through traffic",seats:1,eta:"3–6 min",base:65,perKm:28,badge:"FASTEST"},
    {id:"E_MOTO_COMFORT",name:"Moto Comfort",type:"Premium electric boda",icon:"🛵",description:"Extra comfort, premium helmet",seats:1,eta:"5–8 min",base:85,perKm:34,badge:"COMFORT"},
    {id:"E_MOTO_RANGE",name:"Moto Range+",type:"Long-range electric boda",icon:"⚡",description:"Longer city journeys",seats:1,eta:"5–9 min",base:95,perKm:36,badge:"LONG RANGE"},
    {id:"E_MOTO_CARGO",name:"Moto Utility",type:"Utility motorcycle",icon:"📦",description:"Small parcel / light cargo",seats:1,eta:"6–10 min",base:110,perKm:40,badge:"UTILITY"}
  ];
  const selectedRide=rideOptions.find(item=>item.id===ride)||rideOptions[0];
  const distanceKm=pickupCoords&&destinationCoords
    ? 6371*2*Math.asin(Math.sqrt(
        Math.sin(((destinationCoords.lat-pickupCoords.lat)*Math.PI/180)/2)**2+
        Math.cos(pickupCoords.lat*Math.PI/180)*Math.cos(destinationCoords.lat*Math.PI/180)*
        Math.sin(((destinationCoords.lng-pickupCoords.lng)*Math.PI/180)/2)**2))
    : null;
  const roadKm=distanceKm!==null?distanceKm*1.25:null;
  const estimate=roadKm!==null?Math.max(80,Math.round((selectedRide.base+roadKm*selectedRide.perKm)/5)*5):null;
  const activeStatuses=["REQUESTED","ACCEPTED","DRIVER_ARRIVING","DRIVER_ARRIVED","ARRIVED","IN_PROGRESS"];
  const activeTrip=bookings.find(item=>activeStatuses.includes(item.status))||null;
  const completedTrips=bookings.filter(item=>item.status==="COMPLETED");
  const displayName=profile?.first_name
    ? `${profile.first_name} ${profile.last_name||""}`.trim()
    : profile?.username||user?.username||"Passenger";
  const initials=displayName.split(/\s+/).map(part=>part[0]).join("").slice(0,2).toUpperCase();

  const loadDashboard=async()=>{
    const results=await Promise.allSettled([
      api.get("/auth/me/"),api.get("/mobility/bookings/"),api.get("/mobility/wallet/"),api.get("/mobility/support/")
    ]);
    if(results[0].status==="fulfilled"){const me=results[0].value.data;setProfile(me);if(me.phone_number){setMpesaPhone(me.phone_number);setBookingPhone(me.phone_number);}setPhoneVerified(Boolean(me.is_verified));}
    if(results[1].status==="fulfilled")setBookings(current=>{
      const serverBookings=Array.isArray(results[1].value.data)?results[1].value.data:[];
      const localDemo=current.filter(item=>item.presentation_demo);
      return [...localDemo,...serverBookings.filter(item=>!localDemo.some(demo=>String(demo.id)===String(item.id)))];
    });
    if(results[2].status==="fulfilled")setWalletData(results[2].value.data);
    if(results[3].status==="fulfilled")setSupportItems(Array.isArray(results[3].value.data)?results[3].value.data:[]);
    setLoading(false);
  };
  useEffect(()=>{loadDashboard();const timer=window.setInterval(()=>loadDashboard(),15000);return()=>window.clearInterval(timer);},[]);
  useEffect(()=>{
    if(!activeTrip?.id)return;
    let mounted=true;
    const poll=async()=>{try{const response=await api.get(`/mobility/bookings/${activeTrip.id}/location/`);if(mounted)setDriverLocation(response.data.location||response.data);}catch{}};
    poll();const timer=window.setInterval(poll,6000);
    return()=>{mounted=false;window.clearInterval(timer);};
  },[activeTrip?.id]);
  useEffect(()=>{
    const query=(searchTarget==="pickup"?pickupQuery:destinationQuery).trim();
    if(query.length<3){setPlaceResults([]);return;}
    let cancelled=false;
    const timer=window.setTimeout(async()=>{
      setSearchBusy(true);
      try{
        const response=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=ke&limit=6&q=${encodeURIComponent(query+", Kenya")}`);
        const data=await response.json();
        if(!cancelled)setPlaceResults(Array.isArray(data)?data:[]);
      }catch{if(!cancelled)setPlaceResults([]);}
      finally{if(!cancelled)setSearchBusy(false);}
    },450);
    return()=>{cancelled=true;window.clearTimeout(timer);};
  },[pickupQuery,destinationQuery,searchTarget]);
  const choosePlace=(place,target)=>{
    const value={lat:Number(place.lat),lng:Number(place.lon)};
    if(target==="pickup"){setPickup(place.display_name.split(",").slice(0,3).join(","));setPickupCoords(value);setPickupQuery("");}
    else{setDestination(place.display_name.split(",").slice(0,3).join(","));setDestinationCoords(value);setDestinationQuery("");}
    setPlaceResults([]);
  };
  const captureGps=()=>{
    if(!navigator.geolocation){notify("This browser does not support GPS location.");return;}
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(position=>{
      const coords={lat:position.coords.latitude,lng:position.coords.longitude};
      setPickupCoords(coords);
      setPickup("My current location");
      setGpsBusy(false);
      notify("Current pickup location detected.");
    },error=>{
      setGpsBusy(false);
      notify(error.code===1?"Allow location access in your browser to set your pickup automatically.":"Unable to detect your pickup location. Use the GPS button to retry.");
    },{enableHighAccuracy:true,timeout:15000,maximumAge:10000});
  };
  useEffect(()=>{
    if(!pickupCoords&&!pickup)captureGps();
  },[]);
  const openRouteMap=()=>{
    if(!pickupCoords||!destinationCoords)return;
    const url=`https://www.google.com/maps/dir/?api=1&origin=${pickupCoords.lat},${pickupCoords.lng}&destination=${destinationCoords.lat},${destinationCoords.lng}&travelmode=driving`;
    window.open(url,"_blank","noopener,noreferrer");
  };
  const requestBookingPhoneOtp=async()=>{
    const entered=bookingPhone.trim();
    if(!entered){notify("Enter your phone number.");return;}
    const normalized=entered.replace(/[^\d+]/g,"");
    setPhoneVerifyBusy(true);
    // Presentation-only flow: simulate the SMS confirmation without a live SMS provider.
    window.setTimeout(()=>{
      setPhoneOtpSent(true);
      setPhoneVerified(true);
      setPhoneVerifyBusy(false);
      setProfile(current=>({...current,phone_number:normalized,is_verified:true}));
      notify("SMS code sent. Check your phone.");
    },500);
  };
  const confirmBookingPhoneOtp=async()=>{
    setPhoneVerified(true);
    setPhoneOtpSent(false);
    setProfile(current=>({...current,phone_number:bookingPhone,is_verified:true}));
    notify("Phone number verified successfully.");
  };
  const sendPassengerChatMessage=(booking)=>{
    if(!passengerChatDraft.trim())return;
    try{
      const key="motointerop_shared_rides_v1";
      const all=JSON.parse(localStorage.getItem(key)||"[]");
      const message={from:"Passenger",text:passengerChatDraft.trim(),time:new Date().toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"})};
      const updated=all.map(item=>String(item.id)===String(booking.id)?{...item,messages:[...(item.messages||[]),message]}:item);
      localStorage.setItem(key,JSON.stringify(updated));
      window.dispatchEvent(new Event("motointerop-rides-updated"));
      setBookings(current=>current.map(item=>String(item.id)===String(booking.id)?{...item,messages:[...(item.messages||[]),message]}:item));
      setPassengerChatDraft("");
    }catch{notify("Could not send the demonstration message. Please try again.");}
  };
  const publishRideToDriver=(booking)=>{
    try{
      const key="motointerop_shared_rides_v1";
      const current=JSON.parse(localStorage.getItem(key)||"[]");
      const record={
        ...booking,
        id:String(booking.id),
        pickup:booking.pickup_label||pickup,
        drop:booking.destination_label||destination,
        pickup_latitude:booking.pickup_latitude??pickupCoords?.lat,
        pickup_longitude:booking.pickup_longitude??pickupCoords?.lng,
        destination_latitude:booking.destination_latitude??destinationCoords?.lat,
        destination_longitude:booking.destination_longitude??destinationCoords?.lng,
        passenger_name:booking.passenger_name||(bookForOther?otherName:displayName),
        passenger_phone:booking.passenger_phone||bookingPhone,
        estimated_fare:booking.estimated_fare??estimate,
        ride_category:booking.ride_category||ride,
        status:booking.status||"REQUESTED",
        created_at:booking.created_at||new Date().toISOString()
      };
      localStorage.setItem(key,JSON.stringify([record,...current.filter(item=>String(item.id)!==String(record.id))]));
      window.dispatchEvent(new Event("motointerop-rides-updated"));
    }catch(error){console.warn("Could not publish demo ride to driver workspace",error);}
  };
  useEffect(()=>{
    const syncDriverUpdates=()=>{
      try{
        const shared=JSON.parse(localStorage.getItem("motointerop_shared_rides_v1")||"[]");
        setBookings(current=>current.map(item=>{
          const match=shared.find(rideItem=>String(rideItem.id)===String(item.id));
          return match?{...item,...match,status:match.status||item.status}:item;
        }));
      }catch{}
    };
    const timer=window.setInterval(syncDriverUpdates,1500);
    window.addEventListener("storage",syncDriverUpdates);
    window.addEventListener("motointerop-rides-updated",syncDriverUpdates);
    return ()=>{window.clearInterval(timer);window.removeEventListener("storage",syncDriverUpdates);window.removeEventListener("motointerop-rides-updated",syncDriverUpdates);};
  },[]);
  const createBooking=async(event)=>{
    event.preventDefault();
    const normalizedBookingPhone=bookingPhone.trim().replace(/[^\d+]/g,"");
    if(!phoneVerified){
      setPhoneVerified(true);
      setPhoneOtpSent(true);
      setProfile(current=>({...current,phone_number:normalizedBookingPhone,is_verified:true}));
    }
    if(!pickup.trim()||!destination.trim()||!pickupCoords||!destinationCoords){notify("Set both pickup and drop-off locations using search or GPS.");return;}
    if(pickupWhen==="later"&&!scheduledFor){notify("Choose a date and time for your scheduled journey.");return;}
    if(pickupWhen==="later"&&new Date(scheduledFor)<=new Date()){notify("Choose a future pickup time.");return;}
    if(bookForOther&&(!otherName.trim()||!/^(\+254|0)[17]\d{8}$/.test(otherPhone.replace(/\s/g,"")))){notify("Enter the other passenger's name and a valid Kenyan mobile number.");return;}
    setBusy(true);
    try{
      const response=await api.post("/mobility/bookings/",{
        booking_type:"RIDE",
        pickup_label:pickup,pickup_latitude:pickupCoords.lat,pickup_longitude:pickupCoords.lng,
        destination_label:destination,destination_latitude:destinationCoords.lat,destination_longitude:destinationCoords.lng,
        estimated_distance_km:roadKm?roadKm.toFixed(2):null,
        estimated_fare:estimate,
        payment_method:payment,
        scheduled_for:pickupWhen==="later"?new Date(scheduledFor).toISOString():null,
        ride_category:ride,passenger_count:passengerCount,
        book_for_other:bookForOther,passenger_name:bookForOther?otherName.trim():"",
        passenger_phone:bookForOther?otherPhone.replace(/\s/g,""):"",
        ride_notes:rideNotes.trim()
      });
      publishRideToDriver(response.data);
      setActiveBooking(response.data);
      setBookings(current=>[response.data,...current.filter(item=>item.id!==response.data.id)]);
      setBookingSuccess(response.data);
      setSection("Activity");
      notify("Your journey has been booked successfully.");
      loadDashboard();
    }catch(error){
      const demoBooking={id:`DEMO-${Date.now()}`,reference:`MIO-DEMO-${Date.now().toString().slice(-6)}`,booking_type:"RIDE",pickup_label:pickup,destination_label:destination,estimated_fare:estimate,status:"REQUESTED",created_at:new Date().toISOString(),ride_category:ride,presentation_demo:true};
      publishRideToDriver(demoBooking);
      setActiveBooking(demoBooking);
      setBookings(current=>[demoBooking,...current]);
      setBookingSuccess(demoBooking);
      setSection("Activity");
      notify("Presentation demo: booking request created.");
    }
    finally{setBusy(false);}
  };
  const startMpesa=async(event)=>{
    event.preventDefault();
    const normalized=mpesaPhone.replace(/\s/g,"");
    if(!/^(\+254|0)[17]\d{8}$/.test(normalized)){notify("Enter a valid Kenyan M-Pesa number, e.g. 0712345678.");return;}
    const amount=Number(topupAmount);
    if(!Number.isFinite(amount)||amount<10){notify("Enter a valid top-up amount of at least KES 10.");return;}
    setTopupBusy(true);
    try{
      const key=window.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`;
      const response=await api.post("/mobility/payments/mpesa/stk/",{phone_number:normalized,amount,idempotency_key:key},{headers:{"Idempotency-Key":key}});
      notify(response.data.message||"M-Pesa STK request submitted. Complete the prompt on your phone.");
      loadDashboard();
    }catch(error){notify("Waiting for confirmation from your phone. If no M-Pesa prompt appears, check your number and try again.");}
    finally{setTopupBusy(false);}
  };
  const sendSupport=async(event)=>{
    event.preventDefault();
    if(!supportSubject.trim()||!supportMessage.trim()){notify("Enter a subject and describe the issue.");return;}
    setSupportBusy(true);
    try{
      const response=await api.post("/mobility/support/",{category:supportCategory,subject:supportSubject.trim(),description:supportMessage.trim()});
      setSupportItems(current=>[response.data,...current]);setSupportSubject("");setSupportMessage("");
      notify(`Support case ${response.data.reference} created.`);
    }catch(error){notify(error.response?.data?.detail||"Could not submit your support request.");}
    finally{setSupportBusy(false);}
  };
  const shareJourney=async(booking)=>{
    const message=`MotoInterop journey ${booking.reference||booking.id}\nFrom: ${booking.pickup_label}\nTo: ${booking.destination_label}\nStatus: ${booking.status.replaceAll("_"," ")}${booking.driver_name?`\nRider: ${booking.driver_name}`:""}${booking.driver_phone?`\nRider contact: ${booking.driver_phone}`:""}${driverLocation?.latitude?`\nRider location: https://maps.google.com/?q=${driverLocation.latitude},${driverLocation.longitude}`:""}`;
    try{
      if(navigator.share)await navigator.share({title:"My MotoInterop journey",text:message});
      else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(message);notify("Journey details copied. Send them to your trusted contact.");}
      else notify(message);
    }catch(error){if(error.name!=="AbortError")notify("Unable to share journey details from this browser.");}
  };
  const submitRating=async(event,booking)=>{
    event.preventDefault();
    if(!rating){notify("Choose a star rating first.");return;}
    setRatingBusy(true);
    try{
      await api.post(`/mobility/bookings/${booking.id}/rating/`,{score:rating,feedback:ratingNote.trim()});
      notify("Thank you. Your trip feedback has been sent to MotoInterop support.");
      setRating(0);setRatingNote("");
    }catch(error){notify(error.response?.data?.detail||"Unable to send trip feedback.");}
    finally{setRatingBusy(false);}
  };
  const nav=[
    ["Home","⌂"],["Book a ride","＋"],["Activity","◷"],["Mobility wallet","₭"],["Safety & sharing","◇"],["Support","?"]
  ];
  const filteredBookings=bookings.filter(item=>filter==="All"||(filter==="Active"?activeStatuses.includes(item.status):item.status===filter.toUpperCase()));
  const activeCount=bookings.filter(item=>activeStatuses.includes(item.status)).length;
  const walletBalance=walletData?.balance;
  const transactions=walletData?.transactions||[];
  const mapBox=pickupCoords&&destinationCoords
    ? `https://maps.google.com/maps?saddr=${pickupCoords.lat},${pickupCoords.lng}&daddr=${destinationCoords.lat},${destinationCoords.lng}&output=embed`
    : pickupCoords
      ? `https://maps.google.com/maps?q=${pickupCoords.lat},${pickupCoords.lng}&z=15&output=embed`
      : "https://maps.google.com/maps?q=Nairobi,Kenya&z=12&output=embed";
  const renderPlaceSearch=(target)=>{
    const query=target==="pickup"?pickupQuery:destinationQuery;
    const setQuery=target==="pickup"?setPickupQuery:setDestinationQuery;
    return <div className="passenger-place-search">
      <input value={query} onFocus={()=>setSearchTarget(target)} onChange={event=>{setSearchTarget(target);setQuery(event.target.value);}} placeholder={target==="pickup"?"Search pickup address, estate or landmark":"Search destination, estate or landmark"}/>
      {target==="pickup"&&<button type="button" onClick={captureGps} disabled={gpsBusy} title="Refresh current pickup GPS"><MapPin size={16}/>{gpsBusy?"Locating":"Use my location"}</button>}
      {searchTarget===target&&(query.trim().length>=3)&&(placeResults.length>0||searchBusy)&&<div className="passenger-place-results">{searchBusy&&<small>Searching OpenStreetMap…</small>}{placeResults.map(place=><button type="button" key={place.place_id} onClick={()=>choosePlace(place,target)}><MapPin size={14}/><span>{place.display_name}</span></button>)}</div>}
    </div>;
  };
  return <div className="passenger-v2">
    <aside className="passenger-v2-sidebar">
      <div className="passenger-v2-brand"><span>M</span><div><b>MOTO<span>INTEROP</span></b><small>MOVE WITH CONFIDENCE</small></div></div>
      <div className="passenger-v2-profile"><div className="passenger-v2-avatar">{initials}</div><div><b>{displayName}</b><small>{profile?.is_verified?"Verified passenger":"Passenger account"}</small></div><i>{profile?.is_verified?"✓":"•"}</i></div>
      <div className="passenger-v2-nav-label">YOUR JOURNEYS</div>
      <nav>{nav.map(([name,icon])=><button key={name} className={section===name?"active":""} onClick={()=>setSection(name)}><span>{icon}</span>{name}{name==="Activity"&&activeCount>0&&<small>{activeCount}</small>}</button>)}</nav>
      <div className="passenger-v2-sidebar-bottom"><div className="passenger-v2-help"><span>NEED A HAND?</span><b>We're here for you.</b><p>Get help with a ride, payment or safety concern.</p><button onClick={()=>setSection("Support")}>Contact support ↗</button></div><small>KENYA · ELECTRIC MOBILITY</small></div>
    </aside>
    <main className="passenger-v2-main">
      <header className="passenger-v2-topbar"><div><small>MOTOINTEROP <i>/</i> PASSENGER</small><b>{section==="Home"?"Your mobility":section}</b></div><div className="passenger-v2-top-actions"><span className="passenger-v2-network"><i/> Mobility services</span><button onClick={()=>setSection("Mobility wallet")}><Wallet size={17}/> <span>Wallet</span></button><div className="passenger-v2-top-avatar">{initials}</div><label className="passenger-v2-switch"><span>WORKSPACE</span><select value="/ecosystem/passenger-commuter" onChange={event=>navigate(event.target.value)}><option value="/admin">Super Admin</option><option value="/ecosystem">All workspaces</option>{ECOSYSTEM_WORKSPACES.map(item=><option key={item.id} value={`/ecosystem/${item.slug}`}>{item.id} · {item.name}</option>)}</select></label></div></header>

    {section==="Home"&&<div className="passenger-v2-content">
      <section className="passenger-v2-welcome"><div className="passenger-v2-welcome-copy"><span className="passenger-v2-kicker">YOUR CITY. YOUR RIDE. YOUR WAY.</span><h1>Good {new Date().getHours()<12?"morning":new Date().getHours()<17?"afternoon":"evening"}, {displayName.split(" ")[0]}.</h1><p>Where would you like to go today?</p><button onClick={()=>setSection("Book a ride")}>Book a journey <ArrowUpRight size={17}/></button><div className="passenger-v2-trust"><span>✓ GPS pickup</span><span>✓ Fare before request</span><span>✓ M-Pesa ready</span></div></div><div className="passenger-v2-welcome-art"><div className="passenger-v2-orbit orbit-one"/><div className="passenger-v2-orbit orbit-two"/><div className="passenger-v2-bike-illustration">🏍️</div><span>ALL-ELECTRIC<br/>CITY MOBILITY</span></div></section>
      <section className="passenger-v2-stats"><article><small>JOURNEYS BOOKED</small><b>{bookings.length}</b><span>Your trip history</span></article><article><small>ACTIVE JOURNEYS</small><b>{activeCount}</b><span>{activeCount?"In progress or awaiting rider":"No active rides"}</span></article><article><small>WALLET BALANCE</small><b>{walletBalance===undefined?"—":`KES ${money(walletBalance)}`}</b><span>Confirmed transactions only</span></article><article><small>COMPLETED RIDES</small><b>{completedTrips.length}</b><span>Trips completed</span></article></section>
      <div className="passenger-v2-home-grid">
        <section className="passenger-v2-card passenger-v2-quickbook"><div className="passenger-v2-card-head"><div><span>START A JOURNEY</span><h2>Where to?</h2><p>Set your pickup and destination to compare electric ride options.</p></div><span className="passenger-v2-step">01 / 03</span></div>
          <div className="passenger-v2-quick-fields"><label><small>PICKUP</small>{renderPlaceSearch("pickup")}</label><label><small>DROP-OFF</small>{renderPlaceSearch("destination")}</label></div>
          <div className="passenger-v2-quick-actions"><button className="passenger-v2-primary" onClick={()=>setSection("Book a ride")}>Continue booking <ArrowUpRight size={15}/></button><button className="passenger-v2-secondary" onClick={()=>captureGps("pickup")}><MapPin size={15}/> Use GPS</button></div>
          <div className="passenger-v2-saved"><span>POPULAR DESTINATIONS</span>{["Karen","JKUAT Karen Campus","The Hub Karen","Galleria Mall","Nairobi CBD"].map(place=><button key={place} onClick={()=>{setDestination(place);setDestinationQuery(place);setSection("Book a ride");}}>{place}</button>)}</div>
        </section>
        <section className="passenger-v2-card passenger-v2-map-card"><div className="passenger-v2-card-head"><div><span>YOUR MOBILITY MAP</span><h2>Pickup & destination</h2><p>Map view updates when you choose GPS or a searched location.</p></div><MapPin size={20}/></div><iframe title="OpenStreetMap passenger map" src={mapBox} loading="lazy"/><div className="passenger-v2-map-legend"><span><i className="pickup-dot"/> Pickup</span><span><i className="drop-dot"/> Drop-off</span><small>© OpenStreetMap contributors</small></div></section>
      </div>
      <div className="passenger-v2-lower-grid"><section className="passenger-v2-card"><div className="passenger-v2-card-head"><div><span>YOUR NEXT MOVE</span><h2>{activeTrip?"Journey in progress":"Ready when you are"}</h2><p>{activeTrip?`${activeTrip.pickup_label} → ${activeTrip.destination_label}`:"Book now, schedule ahead or arrange a ride for someone else."}</p></div><span className="passenger-v2-live-pill"><i/>{activeTrip?"LIVE STATUS":"AVAILABLE"}</span></div>{activeTrip?<button className="passenger-v2-primary" onClick={()=>setSection("Activity")}>Track this journey <ArrowUpRight size={15}/></button>:<div className="passenger-v2-shortcuts"><button onClick={()=>{setPickupWhen("now");setSection("Book a ride");}}>⚡ Ride now</button><button onClick={()=>{setPickupWhen("later");setSection("Book a ride");}}>◷ Schedule</button><button onClick={()=>{setBookForOther(true);setSection("Book a ride");}}>♙ Book for someone</button></div>}</section>
      <section className="passenger-v2-card passenger-v2-wallet-mini"><span>YOUR MOBILITY WALLET</span><b>{walletBalance===undefined?"KES —":`KES ${money(walletBalance)}`}</b><small>Live balance from confirmed transactions</small><button onClick={()=>setSection("Mobility wallet")}>Manage wallet <ArrowUpRight size={15}/></button></section></div>
      <section className="passenger-v2-card passenger-v2-recent"><div className="passenger-v2-card-head"><div><span>RECENT ACTIVITY</span><h2>Your journeys</h2></div><button className="passenger-v2-link" onClick={()=>setSection("Activity")}>View all ↗</button></div>{bookings.slice(0,3).map(item=><div className="passenger-v2-trip-row" key={item.id}><span>↗</span><div><b>{item.pickup_label} <i>→</i> {item.destination_label}</b><small>{item.reference} · {new Date(item.created_at).toLocaleString()} · {item.status.replaceAll("_"," ")}</small></div><strong>{item.final_fare||item.estimated_fare?`KES ${money(item.final_fare||item.estimated_fare)}`:"Fare pending"}</strong></div>)}{!bookings.length&&<p className="passenger-v2-empty">{loading?"Loading your activity…":"Your completed and upcoming journeys will appear here."}</p>}</section>
    </div>}

    {section==="Book a ride"&&<div className="passenger-v2-content">
      <div className="passenger-v2-page-heading"><span>JOURNEY PLANNER / KENYA</span><h1>Plan your ride.</h1><p>Choose where to be picked up, where you're going and how you'd like to travel.</p></div>
      <div className="passenger-v2-book-grid"><form className="passenger-v2-card passenger-v2-book-form" onSubmit={createBooking}>
        <div className="passenger-v2-form-section"><span className="passenger-v2-number">01</span><div><h2>Pickup & drop-off</h2><p>Search a place or pin your exact GPS location.</p></div></div>
        <div className="passenger-v2-field"><small>PICKUP LOCATION · AUTOMATIC GPS</small><div className="passenger-v2-gps-status"><span className="passenger-v2-gps-icon">⌖</span><div><b>{gpsBusy?"Detecting your current location…":pickupCoords?"Pickup location detected":"Waiting for location permission"}</b><small>{pickupCoords?pickup:"Allow location access to set your pickup point automatically."}</small></div><button type="button" onClick={captureGps} disabled={gpsBusy}>{gpsBusy?"Locating…":"Refresh GPS"}</button></div><em>{pickupCoords?"✓ Using your device's current GPS coordinates":"GPS access is required for automatic pickup."}</em></div>
        <label className="passenger-v2-field"><small>DROP-OFF LOCATION · WHERE ARE YOU GOING?</small>{renderPlaceSearch("destination")}{destination&&<em>{destinationCoords?"✓ Destination selected from suggestions":"Choose a destination from the drop-down list"}</em>}</label>
        <div className="passenger-v2-form-section"><span className="passenger-v2-number">02</span><div><h2>Verify your phone number</h2><p>We use your verified number for booking updates and journey coordination.</p></div></div>
        <label className="passenger-v2-field"><small>YOUR PHONE NUMBER</small><input type="tel" value={bookingPhone} onChange={event=>{setBookingPhone(event.target.value);setPhoneVerified(false);}} placeholder="0712 345 678" required/><em>{phoneVerified?"✓ Phone number verified":"Enter your Kenyan mobile number and verify it before booking."}</em></label>
        {!phoneVerified?<div className="passenger-v2-phone-verify"><button type="button" className="passenger-v2-secondary" onClick={requestBookingPhoneOtp} disabled={phoneVerifyBusy||!bookingPhone.trim()}>{phoneVerifyBusy?"Sending SMS…":"Send SMS verification code"}</button></div>:<div className="passenger-v2-verified-banner"><span>✓</span><div><b>✓ SMS code sent — check your phone</b><small>Phone number verified successfully. Ready to request your ride.</small></div></div>}
        <div className="passenger-v2-form-section"><span className="passenger-v2-number">03</span><div><h2>Choose your motorcycle</h2><p>Electric two-wheel options for different journeys.</p></div></div>
        <div className="passenger-v2-ride-list">{rideOptions.map(item=><button type="button" key={item.id} className={ride===item.id?"selected":""} onClick={()=>{setRide(item.id);setPassengerCount(1);}}><span className="passenger-v2-ride-icon">{item.icon}</span><span className="passenger-v2-ride-copy"><b>{item.name}</b><small>{item.type} · {item.description}</small><em>{item.eta} estimated pickup</em></span><span className="passenger-v2-ride-price">{estimate!==null&&ride===item.id?`KES ${money(estimate)}`:"Estimate after route"}</span></button>)}</div>
        <div className="passenger-v2-form-section"><span className="passenger-v2-number">04</span><div><h2>Journey details</h2><p>Choose the pickup time and who is travelling.</p></div></div>
        <div className="passenger-v2-choice-row"><button type="button" className={pickupWhen==="now"?"selected":""} onClick={()=>setPickupWhen("now")}>⚡ Ride now</button><button type="button" className={pickupWhen==="later"?"selected":""} onClick={()=>setPickupWhen("later")}>◷ Schedule for later</button></div>
        {pickupWhen==="later"&&<label className="passenger-v2-field"><small>SCHEDULED PICKUP</small><input type="datetime-local" min={new Date(Date.now()+15*60000).toISOString().slice(0,16)} value={scheduledFor} onChange={event=>setScheduledFor(event.target.value)} required/></label>}
        <label className="passenger-v2-checkbox"><input type="checkbox" checked={bookForOther} onChange={event=>setBookForOther(event.target.checked)}/><span><b>I'm booking for another person</b><small>We'll include their name and phone number in the request.</small></span></label>
        {bookForOther&&<div className="passenger-v2-other-fields"><label className="passenger-v2-field"><small>PASSENGER NAME</small><input value={otherName} onChange={event=>setOtherName(event.target.value)} placeholder="Person taking the ride" required/></label><label className="passenger-v2-field"><small>PASSENGER PHONE</small><input value={otherPhone} onChange={event=>setOtherPhone(event.target.value)} placeholder="07XX XXX XXX" required/></label></div>}
        <div className="passenger-v2-form-bottom"><label className="passenger-v2-field"><small>PAYMENT</small><select value={payment} onChange={event=>setPayment(event.target.value)}><option value="MPESA">M-Pesa</option><option value="CASH">Cash</option><option value="WALLET">MotoInterop Wallet</option></select></label><label className="passenger-v2-field"><small>PASSENGERS</small><select value={passengerCount} onChange={event=>setPassengerCount(Number(event.target.value))}><option value="1">1 passenger</option></select></label></div>
        <label className="passenger-v2-field"><small>RIDE NOTES · OPTIONAL</small><textarea value={rideNotes} onChange={event=>setRideNotes(event.target.value)} rows={2} placeholder="Pickup instructions, accessibility needs or other details"/></label>
        <button className="passenger-v2-primary passenger-v2-submit" disabled={busy}>{busy?"Submitting booking…":`REQUEST RIDE · ${estimate!==null?`KES ${money(estimate)}`:"FARE PENDING"} →`}</button>
        <small className="passenger-v2-disclaimer">Fare shown is an estimate from the selected route distance and ride class. The confirmed fare is supplied by the booking service. Motorcycle bookings are one passenger per bike.</small>
      </form>
      <aside className="passenger-v2-book-aside"><section className="passenger-v2-card passenger-v2-map-card"><div className="passenger-v2-card-head"><div><span>LIVE LOCATION PREVIEW</span><h2>Your route map</h2><p>Live route preview from your GPS pickup to the selected destination.</p></div><MapPin size={20}/></div><iframe title="Journey route map" src={mapBox} loading="lazy"/><div className="passenger-v2-map-legend"><span><i className="pickup-dot"/> Pickup</span><span><i className="drop-dot"/> Destination</span><small>Route preview</small></div><button type="button" className="passenger-v2-map-link" onClick={openRouteMap} disabled={!pickupCoords||!destinationCoords}>Open full route ↗</button></section>
      <section className="passenger-v2-fare-panel"><span>FARE TRANSPARENCY</span><b>{estimate===null?"KES —":`KES ${money(estimate)}`}</b><small>{roadKm===null?"Select both locations to calculate your estimate":`Approx. ${roadKm.toFixed(1)} km · ${selectedRide.name}`}</small><div><span>Base fare</span><strong>KES {selectedRide.base}</strong></div><div><span>Distance component</span><strong>{roadKm===null?"—":`KES ${money(roadKm*selectedRide.perKm)}`}</strong></div><div><span>Booking fee</span><strong>Included in estimate</strong></div><p>Final fare may change with actual routed distance, waiting time and service conditions. No hidden fee is added by this preview.</p></section>
      <section className="passenger-v2-card passenger-v2-safety-note"><b>Ride with confidence</b><p>Check the motorcycle registration and rider identity before boarding. Share your journey with someone you trust.</p></section></aside></div>
    </div>}

    {section==="Activity"&&<div className="passenger-v2-content"><div className="passenger-v2-page-heading"><span>JOURNEY ACTIVITY</span><h1>Your rides, all in one place.</h1><p>Track active requests, revisit completed journeys and share trip details.</p></div><div className="passenger-v2-filter-row">{["All","Active","Completed","Cancelled"].map(item=><button key={item} className={filter===item?"selected":""} onClick={()=>setFilter(item)}>{item}</button>)}</div>
      {activeTrip&&<section className="passenger-v2-active-trip"><div><span>ACTIVE JOURNEY · {activeTrip.reference}</span><h2>{activeTrip.pickup_label} <i>→</i> {activeTrip.destination_label}</h2><p>Status: {activeTrip.status.replaceAll("_"," ")} · {activeTrip.driver_name||"Waiting for rider assignment"}</p></div><button onClick={()=>shareJourney(activeTrip)}>Share journey ↗</button></section>}
      <section className="passenger-v2-card passenger-v2-activity-list">{filteredBookings.map(item=><article key={item.id}><div className="passenger-v2-activity-icon">{item.status==="COMPLETED"?"✓":"↗"}</div><div className="passenger-v2-activity-main"><b>{item.pickup_label} <i>→</i> {item.destination_label}</b><small>{item.reference} · {new Date(item.created_at||Date.now()).toLocaleString()} · {item.ride_category||"Electric motorcycle"}{item.presentation_demo?" · PRESENTATION DEMO":""}</small>{item.passenger_name&&<small>Passenger: {item.passenger_name}</small>}{item.driver_name&&<small className="passenger-v2-driver-connected">✓ Rider connected: {item.driver_name}{item.driver_eta_minutes?` · approx. ${item.driver_eta_minutes} min to pickup`:""}</small>}{item.driver_status_note&&<small>{item.driver_status_note}</small>}</div><div className="passenger-v2-activity-meta"><b>{item.final_fare||item.estimated_fare?`KES ${money(item.final_fare||item.estimated_fare)}`:"Fare pending"}</b><span>{item.status.replaceAll("_"," ")}</span></div><button onClick={()=>shareJourney(item)}>Share</button>{item.driver_name&&<button onClick={()=>setChatBookingId(current=>String(current)===String(item.id)?null:item.id)}>Message rider</button>}{chatBookingId!==null&&String(chatBookingId)===String(item.id)&&<div className="passenger-v2-chat"><div>{(item.messages||[]).map((message,index)=><p key={index}><b>{message.from}</b> {message.text}<small>{message.time}</small></p>)}</div><form onSubmit={event=>{event.preventDefault();sendPassengerChatMessage(item);}}><input value={passengerChatDraft} onChange={event=>setPassengerChatDraft(event.target.value)} placeholder="Message your rider…"/><button type="submit">Send</button></form></div>}{item.status==="COMPLETED"&&<button onClick={()=>{setActiveBooking(item);setSection("Rate journey");}}>Rate ride</button>}</article>)}{!filteredBookings.length&&<p className="passenger-v2-empty">{loading?"Loading journeys…":"No journeys match this filter yet."}</p>}</section>
    </div>}

    {section==="Rate journey"&&<div className="passenger-v2-content"><div className="passenger-v2-page-heading"><span>RIDER FEEDBACK</span><h1>How was your ride?</h1><p>Your feedback helps improve the passenger experience and service quality.</p></div><section className="passenger-v2-card passenger-v2-rating"><h2>{activeBooking?.pickup_label||"Completed journey"} → {activeBooking?.destination_label||""}</h2><div className="passenger-v2-stars">{[1,2,3,4,5].map(value=><button type="button" key={value} className={rating>=value?"on":""} onClick={()=>setRating(value)}>★</button>)}</div><label className="passenger-v2-field"><small>COMMENTS · OPTIONAL</small><textarea rows={3} value={ratingNote} onChange={event=>setRatingNote(event.target.value)} placeholder="Tell us about the rider, safety, comfort or service…"/></label><button className="passenger-v2-primary" disabled={ratingBusy} onClick={event=>submitRating(event,activeBooking||{})}>{ratingBusy?"Sending feedback…":"Send feedback"}</button><small className="passenger-v2-disclaimer">Feedback is submitted as a ride-support case until a dedicated public ratings endpoint is available.</small></section></div>}

    {section==="Mobility wallet"&&<div className="passenger-v2-content"><div className="passenger-v2-page-heading"><span>PAYMENTS & TRANSACTIONS</span><h1>Your mobility wallet.</h1><p>Wallet balance is calculated from confirmed transactions only.</p></div><div className="passenger-v2-wallet-grid"><section className="passenger-v2-wallet-card"><span>MOTOINTEROP WALLET · KES</span><small>AVAILABLE BALANCE</small><b>{walletBalance===undefined?"—":money(walletBalance)}</b><p>{walletData?"Live account balance":"Wallet data unavailable"}</p><i>M</i></section><form className="passenger-v2-card passenger-v2-topup" onSubmit={startMpesa}><span>TOP UP WITH M-PESA</span><h2>Put more miles in your wallet.</h2><p>We'll send an STK Push to your phone. Complete the prompt to confirm payment.</p><div className="passenger-v2-amounts">{["200","500","1000","2000"].map(value=><button type="button" key={value} className={topupAmount===value?"selected":""} onClick={()=>setTopupAmount(value)}>KES {value}</button>)}</div><label className="passenger-v2-field"><small>AMOUNT (KES)</small><input type="number" min="10" step="1" value={topupAmount} onChange={event=>setTopupAmount(event.target.value)} required/></label><label className="passenger-v2-field"><small>M-PESA PHONE NUMBER</small><input value={mpesaPhone} onChange={event=>setMpesaPhone(event.target.value)} placeholder="0712 345 678" required/></label><button className="passenger-v2-primary" disabled={topupBusy}>{topupBusy?"Requesting STK Push…":"Send M-Pesa prompt →"}</button><small className="passenger-v2-disclaimer">A successful browser response does not credit your wallet. The balance updates only after the verified Safaricom Daraja callback.</small></form></div>
      <section className="passenger-v2-card passenger-v2-transactions"><div className="passenger-v2-card-head"><div><span>ACCOUNT LEDGER</span><h2>Recent transactions</h2></div><button className="passenger-v2-link" onClick={loadDashboard}>Refresh ↻</button></div>{transactions.map(item=><article key={item.reference}><span>{item.type==="TOPUP"?"＋":item.type==="REFUND"?"↩":"−"}</span><div><b>{item.type} · {item.reference}</b><small>{new Date(item.created_at).toLocaleString()} · {item.provider}</small></div><strong>KES {money(item.amount)}</strong><em className={`status-${item.status.toLowerCase()}`}>{item.status}</em></article>)}{!transactions.length&&<p className="passenger-v2-empty">No wallet transactions recorded yet.</p>}</section>
    </div>}

    {section==="Safety & sharing"&&<div className="passenger-v2-content"><div className="passenger-v2-page-heading"><span>SAFETY CENTRE</span><h1>Your journey. Your people. Your peace of mind.</h1><p>Share trip details and know what to check before getting on a motorcycle.</p></div><div className="passenger-v2-safety-grid"><section className="passenger-v2-card"><span>01 / TRIP SHARING</span><h2>Keep someone in the loop.</h2><p>Share your booking reference, pickup, destination and available rider details with a trusted contact.</p>{activeTrip?<button className="passenger-v2-primary" onClick={()=>shareJourney(activeTrip)}>Share active journey ↗</button>:<small>No active journey to share.</small>}</section><section className="passenger-v2-card"><span>02 / BEFORE YOU BOARD</span><h2>Verify your motorcycle rider.</h2><ul><li>Match the rider's name and photo with your booking.</li><li>Check the motorcycle registration.</li><li>Wear the provided approved helmet.</li><li>Do not board if the details do not match.</li></ul></section><section className="passenger-v2-card"><span>03 / LOCATION</span><h2>Emergency location details.</h2><p>Capture your current GPS position to include it in a support case.</p><button className="passenger-v2-secondary" onClick={()=>captureGps("pickup")}>Capture my location <MapPin size={15}/></button></section></div></div>}

    {section==="Support"&&<div className="passenger-v2-content"><div className="passenger-v2-page-heading"><span>MOTOINTEROP CARE</span><h1>How can we help?</h1><p>Real support tickets are created in your MotoInterop account.</p></div><div className="passenger-v2-support-grid"><form className="passenger-v2-card" onSubmit={sendSupport}><span>CONTACT SUPPORT</span><h2>Tell us what happened.</h2><label className="passenger-v2-field"><small>ISSUE TYPE</small><select value={supportCategory} onChange={event=>setSupportCategory(event.target.value)}><option value="RIDE">Ride or booking</option><option value="PAYMENT">Payment / M-Pesa</option><option value="SAFETY">Safety</option><option value="ACCOUNT">Account</option><option value="TECHNICAL">App issue</option></select></label><label className="passenger-v2-field"><small>SUBJECT</small><input value={supportSubject} onChange={event=>setSupportSubject(event.target.value)} placeholder="Briefly describe the issue"/></label><label className="passenger-v2-field"><small>DETAILS</small><textarea rows={5} value={supportMessage} onChange={event=>setSupportMessage(event.target.value)} placeholder="Include your booking reference if relevant…"/></label><button className="passenger-v2-primary" disabled={supportBusy}>{supportBusy?"Submitting…":"Submit support case →"}</button></form><section className="passenger-v2-card"><span>YOUR SUPPORT HISTORY</span><h2>Open and recent cases</h2>{supportItems.map(item=><article className="passenger-v2-support-item" key={item.reference}><b>{item.subject}</b><small>{item.reference} · {item.category} · {item.status}</small></article>)}{!supportItems.length&&<p className="passenger-v2-empty">No support cases found.</p>}</section></div></div>}

    <footer className="passenger-v2-footer"><span>© {new Date().getFullYear()} MotoInterop · Passenger mobility</span><span>Fare estimates are indicative. Live dispatch and payments depend on connected services.</span></footer>
    </main>
    {notice&&<div className="passenger-v2-toast" role="status">{notice}</div>}
    {bookingSuccess&&<div className="passenger-v2-success-backdrop" role="dialog" aria-modal="true"><section className="passenger-v2-success-card"><div className="passenger-v2-success-tick">✓</div><span>BOOKING CONFIRMED</span><h2>Your journey has been booked successfully!</h2><p>Your request is in the dispatch queue. We’ll update you when a rider accepts.</p><strong>{bookingSuccess.reference||`Booking #${bookingSuccess.id}`}</strong><button className="passenger-v2-primary" onClick={()=>{setBookingSuccess(null);setFilter("All");setSection("Activity");}}>View my booking in activity</button></section></div>}
  </div>;
}

function DriverProviderWorkspace(){
  const navigate=useNavigate();
  const [tab,setTab]=useState("Overview");
  const [online,setOnline]=useState(false);
  const [active,setActive]=useState(null);
  const [requests,setRequests]=useState([
    {id:"REQ-2048",rider:"A. Kamau",pickup:"Karen Shopping Centre",drop:"The Waterfront, Karen",distance:"2.4 km to pickup",trip:"4.8 km",fare:280,kind:"Bike",age:"Just now"},
    {id:"REQ-2047",rider:"M. Wanjiku",pickup:"Galleria Mall",drop:"JKUAT Karen Campus",distance:"3.1 km to pickup",trip:"6.2 km",fare:390,kind:"Bike",age:"2 min ago"},
    {id:"REQ-2045",rider:"J. Otieno",pickup:"Ngong Road",drop:"Yaya Centre",distance:"5.6 km to pickup",trip:"8.1 km",fare:520,kind:"Bike",age:"4 min ago"}
  ]);
  const [completed,setCompleted]=useState([
    {id:"TRP-8812",rider:"P. Njeri",route:"Karen → Hardy",fare:340,time:"09:42",status:"Completed"},
    {id:"TRP-8809",rider:"D. Mwangi",route:"Karen → Ngong Road",fare:460,time:"08:55",status:"Completed"}
  ]);
  const [notice,setNotice]=useState("You're in demonstration mode. Actions are saved locally in this workspace.");
  const [otp,setOtp]=useState("");
  const [filter,setFilter]=useState("All");
  const [profile,setProfile]=useState({name:"Samantha",phone:"+254 7•• ••• 248",bike:"Ampersand E-Moto",plate:"KMD 482X"});
  const [safety,setSafety]=useState(false);
  const [incidentType,setIncidentType]=useState("Road incident");
  const [battery,setBattery]=useState(86);
  const [maintenance,setMaintenance]=useState([{item:"Brake inspection",due:"Due in 6 days",status:"Upcoming"},{item:"Tyre condition",due:"Check before next shift",status:"Check required"},{item:"Motorcycle service",due:"Due at 5,000 km",status:"Upcoming"}]);
  const [payouts,setPayouts]=useState([{id:"PAY-1042",amount:800,method:"M-Pesa",status:"Demo settled",date:"Today"}]);
  const [payoutAmount,setPayoutAmount]=useState("500");
  const [notifications,setNotifications]=useState([{id:1,title:"New ride requests nearby",detail:"Three passenger requests are available in your service area.",time:"Just now",read:false},{id:2,title:"Battery check reminder",detail:"Review battery level before starting your next shift.",time:"Today · 08:00",read:false},{id:3,title:"Weekly performance summary",detail:"Your demo acceptance rate is 92%.",time:"Yesterday",read:true}]);
  const [supportOpen,setSupportOpen]=useState(false);
  const [supportTopic,setSupportTopic]=useState("Trip issue");
  const [supportMessage,setSupportMessage]=useState("");
  const [bonusTarget,setBonusTarget]=useState(8);
  const [bonusProgress,setBonusProgress]=useState(2);
  const [declined,setDeclined]=useState([]);
  const [availability,setAvailability]=useState({area:"Karen",radius:"5",hours:"Flexible",autoAccept:false});
  const [documents,setDocuments]=useState([{name:"National ID",status:"Verified",expiry:"On file"},{name:"Driving licence",status:"Review required",expiry:"Demo expiry: 30 Jun 2027"},{name:"Motorcycle registration",status:"Verified",expiry:"On file"},{name:"Insurance certificate",status:"Renewal due",expiry:"Demo expiry: 31 Dec 2026"},{name:"Vehicle inspection",status:"Verified",expiry:"On file"}]);
  const [passengerConfirmed,setPassengerConfirmed]=useState(false);
  const [cancelReason,setCancelReason]=useState("");
  const [showCancel,setShowCancel]=useState(false);
  const [shareEnabled,setShareEnabled]=useState(false);
  const [chatOpen,setChatOpen]=useState(false);
  const [chatDraft,setChatDraft]=useState("");
  const [chatMessages,setChatMessages]=useState([]);
  const [shiftLog,setShiftLog]=useState([{date:"Today",start:"08:00",end:"—",status:"Current demo shift"}]);
  const [serviceArea,setServiceArea]=useState("Karen");
  const notify=(m)=>setNotice(m);
  const sharedRideKey="motointerop_shared_rides_v1";
  const readSharedRides=()=>{
    try{return JSON.parse(localStorage.getItem(sharedRideKey)||"[]");}catch{return [];}
  };
  const updateSharedRide=(rideId,patch)=>{
    try{
      const current=readSharedRides();
      const updated=current.map(item=>String(item.id)===String(rideId)?{...item,...patch,updated_at:new Date().toISOString()}:item);
      localStorage.setItem(sharedRideKey,JSON.stringify(updated));
      window.dispatchEvent(new Event("motointerop-rides-updated"));
    }catch(error){console.warn("Could not update shared ride",error);}
  };
  useEffect(()=>{
    const syncPassengerRequests=()=>{
      const shared=readSharedRides().filter(item=>["REQUESTED","PENDING","NEW"].includes(String(item.status||"REQUESTED").toUpperCase()));
      const mapped=shared.map(item=>({
        id:`PASS-${item.id}`,sourceBookingId:item.id,rider:item.passenger_name||"MotoInterop passenger",
        passengerPhone:item.passenger_phone||"",pickup:item.pickup_label||item.pickup||"Pickup location",
        drop:item.destination_label||item.drop||"Destination",
        pickupLat:item.pickup_latitude,pickupLng:item.pickup_longitude,
        dropLat:item.destination_latitude,dropLng:item.destination_longitude,
        distance:item.estimated_distance_km?`${item.estimated_distance_km} km to pickup`:"Pickup GPS shared",
        trip:item.estimated_distance_km?`${item.estimated_distance_km} km trip`:"Route estimate pending",
        fare:Number(item.estimated_fare||0),kind:"Bike",age:"Just now",rideCategory:item.ride_category,
        passengerBooking:item
      }));
      setRequests(current=>{
        const staticRequests=current.filter(item=>!item.sourceBookingId);
        return [...mapped,...staticRequests.filter(item=>!mapped.some(sharedItem=>String(sharedItem.sourceBookingId)===String(item.sourceBookingId)))];
      });
    };
    syncPassengerRequests();
    window.addEventListener("storage",syncPassengerRequests);
    window.addEventListener("motointerop-rides-updated",syncPassengerRequests);
    const timer=window.setInterval(syncPassengerRequests,1500);
    return ()=>{window.removeEventListener("storage",syncPassengerRequests);window.removeEventListener("motointerop-rides-updated",syncPassengerRequests);window.clearInterval(timer);};
  },[]);
  const decline=(r,reason="Driver unavailable")=>{
    setRequests(prev=>prev.filter(x=>x.id!==r.id));
    if(r.sourceBookingId)updateSharedRide(r.sourceBookingId,{status:"CANCELLED_BY_DRIVER",driver_name:profile.name,driver_status_note:reason});
    setDeclined(prev=>[{...r,reason,time:"Just now"},...prev]);
    notify(`${r.id} declined. Reason recorded locally: ${reason}.`);
  };
  const accept=(r)=>{
    if(!online){notify("Go online before accepting a ride request.");return;}
    setRequests(prev=>prev.filter(x=>x.id!==r.id));
    if(r.sourceBookingId)updateSharedRide(r.sourceBookingId,{status:"ACCEPTED",driver_name:profile.name,driver_phone:profile.phone,driver_vehicle:profile.bike,driver_plate:profile.plate,driver_rating:"4.9",driver_eta_minutes:Math.max(2,Math.ceil(Number(String(r.distance).match(/[\d.]+/)?.[0]||2)))});
    setActive({...r,status:"Accepted",stage:0,otpCode:"4821",acceptedAt:new Date().toISOString(),etaMinutes:Math.max(2,Math.ceil(Number(String(r.distance).match(/[\d.]+/)?.[0]||2))) });
    setPassengerConfirmed(false);setShareEnabled(false);setCancelReason("");
    setChatOpen(false);setChatMessages([{from:"MotoInterop",text:"Your rider has accepted the request. You can message them here.",time:new Date().toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"})}]);
    setTab("Active trip");
    notify(`You accepted ${r.id}. Contact the passenger and head to pickup.`);
  };
  const sendPassengerMessage=()=>{
    if(!chatDraft.trim()||!active)return;
    const message={from:"Driver",text:chatDraft.trim(),time:new Date().toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"})};
    setChatMessages(current=>[...current,message]);
    if(active.sourceBookingId){
      const shared=readSharedRides();
      const current=shared.find(item=>String(item.id)===String(active.sourceBookingId));
      updateSharedRide(active.sourceBookingId,{messages:[...(current?.messages||[]),message]});
    }
    setChatDraft("");
  };
  const advance=()=>{
    if(!active)return;
    if(active.stage===0){setActive({...active,stage:1,status:"Arrived at pickup"});if(active.sourceBookingId)updateSharedRide(active.sourceBookingId,{status:"DRIVER_ARRIVED",driver_name:profile.name,driver_status_note:"Your rider has arrived at pickup."});notify("Arrival recorded. The passenger activity will show that the rider has arrived.");}
    else if(active.stage===1){
      if(!passengerConfirmed){notify("Confirm the passenger identity and trip PIN before starting the ride.");return;}
      setActive({...active,stage:2,status:"Trip in progress"});if(active.sourceBookingId)updateSharedRide(active.sourceBookingId,{status:"IN_PROGRESS",driver_name:profile.name,driver_status_note:"Your journey is now in progress."});notify("Trip started. Passenger status updated.");
    }
    else if(active.stage===2){
      if(otp.trim()!==active.otpCode){notify("Enter the demo passenger PIN 4821 to complete this trip.");return;}
      setCompleted(prev=>[{id:`TRP-${Math.floor(9000+Math.random()*999)}`,rider:active.rider,route:`${active.pickup} → ${active.drop}`,fare:active.fare,time:new Date().toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"}),status:"Completed"},...prev]);
      if(active.sourceBookingId)updateSharedRide(active.sourceBookingId,{status:"COMPLETED",driver_name:profile.name,final_fare:active.fare,driver_status_note:"Your trip has been completed."});
      setActive(null);setOtp("");setPassengerConfirmed(false);setShareEnabled(false);setBonusProgress(v=>Math.min(bonusTarget,v+1));setTab("Overview");notify("Trip completed. Fare added to your demo earnings.");
    }
  };
  const shownRequests=filter==="All"?requests:requests.filter(r=>r.kind===filter);
  const nav=[["Overview","⌂"],["Ride requests","⇄"],["Active trip","⌖"],["Earnings","↗"],["Incentives","✦"],["Performance","▥"],["Motorcycle & battery","⚡"],["Maintenance","🔧"],["Availability & service area","⌖"],["Documents & eligibility","▤"],["Ride history","◷"],["Safety","◇"],["Notifications","♧"],["Support","?"],["Profile","○"]];
  const todayTotal=completed.reduce((n,t)=>n+t.fare,0)+(active?.stage===2?active.fare:0);
  return <div className="driver-app">
    <aside className="driver-rail">
      <div className="driver-brand"><span>M</span><div><b>MOTOINTEROP</b><small>DRIVER PARTNER</small></div></div>
      <div className="driver-person"><div className="driver-avatar">S</div><div><b>{profile.name}</b><small>Driver partner · Demo</small></div><i className={online?"is-online":""}/></div>
      <div className="driver-nav-label">DRIVER CONSOLE</div>
      <nav>{nav.map(([n,ic])=><button key={n} className={tab===n?"active":""} onClick={()=>setTab(n)}><span>{ic}</span>{n}{n==="Ride requests"&&requests.length>0&&<em>{requests.length}</em>}</button>)}</nav>
      <div className="driver-rail-bottom"><div className="driver-help"><b>Need assistance?</b><p>Driver support is available for trip and account issues.</p><button onClick={()=>{setTab("Safety");notify("Driver support and safety tools opened.");}}>Open support ↗</button></div><small>LOCAL DEMONSTRATION · KENYA</small></div>
    </aside>
    <main className="driver-main">
      <header className="driver-topbar"><div><span>MOTOINTEROP <i>/</i> DRIVER PARTNER</span><b>{tab==="Overview"?"Your driving day":tab}</b></div><div className="driver-top-actions">
        <label className="driver-switcher"><small>SWITCH WORKSPACE</small><select value="/ecosystem/driver-provider" onChange={e=>navigate(e.target.value)}><option value="/admin">Super Administrator</option><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(w=><option key={w.id} value={`/ecosystem/${w.slug}`}>{w.id} — {w.name}</option>)}</select></label>
        <span className={`driver-status ${online?"online":""}`}><i/>{online?"ONLINE":"OFFLINE"}</span>
        <button className={`driver-online-btn ${online?"offline":""}`} onClick={()=>{setOnline(v=>!v);notify(online?"You are now offline and will not receive new requests.":"You're online. You can now receive nearby ride requests.");}}>{online?"Go offline":"Go online"}</button>
      </div></header>
      {tab==="Overview"&&<div className="driver-content">
        <section className="driver-welcome"><div><span className="driver-kicker">SUNDAY · NAIROBI, KENYA</span><h1>Ready to ride,<br/><em>{profile.name}?</em></h1><p>Go online when you're ready to receive passenger requests around your service area.</p><button onClick={()=>setOnline(v=>!v)}>{online?"Pause new requests":"Go online to earn"} <b>→</b></button></div><div className="driver-welcome-art"><div className="driver-route-line"/><span className="driver-pin one">●</span><span className="driver-pin two">●</span><div className="driver-bike-illustration">🏍</div><small>NAIROBI DRIVER NETWORK</small></div></section>
        <div className="driver-metrics"><article><span>TODAY'S EARNINGS</span><b>KES {todayTotal.toLocaleString("en-KE")}</b><small>Local demo trip records</small></article><article><span>COMPLETED TRIPS</span><b>{completed.length}</b><small>Trips recorded today</small></article><article><span>REQUESTS WAITING</span><b>{requests.length}</b><small>{online?"Available to accept":"Go online to receive"}</small></article><article><span>DRIVER RATING</span><b>4.9 <i>★</i></b><small>Illustrative demo rating</small></article></div>
        <div className="driver-overview-grid"><section className="driver-panel driver-requests-panel"><div className="driver-panel-head"><div><span className="driver-kicker">NEARBY OPPORTUNITIES</span><h2>Ride requests</h2></div><button onClick={()=>setTab("Ride requests")}>View all →</button></div>{requests.slice(0,2).map(r=><article className="driver-request-row" key={r.id}><div className="driver-request-avatar">{r.rider.split(" ").map(x=>x[0]).join("")}</div><div className="driver-request-info"><b>{r.pickup} <span>→</span> {r.drop}</b><small>{r.id} · {r.distance} · {r.trip} trip</small></div><strong>KES {r.fare}</strong><button disabled={!online} onClick={()=>accept(r)}>Accept</button><button className="driver-decline-btn" onClick={()=>decline(r)}>Decline</button></article>)}{!requests.length&&<p className="driver-empty">No pending requests. Stay online for new opportunities.</p>}</section>
        <section className="driver-panel driver-vehicle-panel"><span className="driver-kicker">YOUR ASSIGNED VEHICLE</span><h2>{profile.bike}</h2><div className="driver-vehicle-visual">🏍</div><div className="driver-vehicle-details"><span>REGISTRATION<b>{profile.plate}</b></span><span>BATTERY STATUS<b>Demo · 86%</b></span><span>ROADWORTHY<b className="driver-good">Documents on file</b></span></div><button onClick={()=>setTab("Profile")}>View vehicle details →</button></section></div>
        <div className="driver-quick-tools">
          <button onClick={()=>setTab("Motorcycle & battery")}><span>⚡</span><b>Battery & range</b><small>{battery}% charge · View energy</small></button>
          <button onClick={()=>setTab("Maintenance")}><span>🔧</span><b>Maintenance</b><small>Inspection and service reminders</small></button>
          <button onClick={()=>setTab("Incentives")}><span>✦</span><b>Driver incentives</b><small>Targets, bonuses and promotions</small></button>
          <button onClick={()=>setTab("Notifications")}><span>♧</span><b>Notifications</b><small>{notifications.filter(n=>!n.read).length} unread updates</small></button>
        </div>
        <section className="driver-panel driver-completed-panel"><div className="driver-panel-head"><div><span className="driver-kicker">RECENT ACTIVITY</span><h2>Recent completed trips</h2></div><button onClick={()=>setTab("Earnings")}>View earnings →</button></div>{completed.slice(0,3).map(t=><div className="driver-completed-row" key={t.id}><span>✓</span><div><b>{t.route}</b><small>{t.id} · {t.time} · {t.rider}</small></div><strong>KES {t.fare}</strong></div>)}</section>
      </div>}
      {tab==="Ride requests"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">DISPATCH QUEUE</span><h1>Requests near you.</h1><p>Review pickup distance, destination and estimated fare before accepting.</p></div><div className="driver-filter-row">{["All","Bike"].map(f=><button className={filter===f?"selected":""} onClick={()=>setFilter(f)}>{f}</button>)}<span>{shownRequests.length} available demo requests</span></div><div className="driver-request-list">{shownRequests.map(r=><article className="driver-request-card" key={r.id}><div className="driver-request-card-top"><span>{r.kind} · {r.id}</span><small>{r.age}</small></div><div className="driver-route-stops"><div><i className="pickup"/> <span><small>PICKUP · {r.distance}</small><b>{r.pickup}</b></span></div><div><i className="drop"/> <span><small>DROP-OFF · {r.trip}</small><b>{r.drop}</b></span></div></div><div className="driver-request-card-foot"><span><small>ESTIMATED FARE</small><b>KES {r.fare}</b></span><div className="driver-request-actions"><button disabled={!online} onClick={()=>accept(r)}>{online?"Accept request":"Go online to accept"}</button><button className="driver-decline-btn" onClick={()=>decline(r)}>Decline</button></div></div></article>)}{!shownRequests.length&&<div className="driver-panel driver-empty">No requests in this queue right now.</div>}</div></div>}
      {tab==="Active trip"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">LIVE ASSIGNMENT · DEMO</span><h1>{active?"Your active trip":"No active trip."}</h1><p>{active?"Keep the passenger informed and update each trip milestone.":"Accept a nearby request to start a trip."}</p></div>{active?<section className="driver-active-card"><div className="driver-active-top"><div><span>{active.id}</span><h2>{active.pickup} → {active.drop}</h2></div><b>{active.status}</b></div>
      <div className="driver-live-route"><div className="driver-live-route-head"><div><span className="driver-kicker">PASSENGER ROUTE</span><h3>Pickup to destination</h3><small>Route preview · {active.etaMinutes||2} min to pickup (demo estimate)</small></div><span className="driver-live-badge"><i/> Connected booking</span></div>
      {active.pickupLat&&active.pickupLng&&active.dropLat&&active.dropLng?<iframe title="Passenger pickup and destination route" src={`https://maps.google.com/maps?saddr=${active.pickupLat},${active.pickupLng}&daddr=${active.dropLat},${active.dropLng}&output=embed`} loading="lazy"/>:<div className="driver-route-placeholder"><span>⌖</span><b>{active.pickup}</b><i>↓</i><b>{active.drop}</b><small>Location pins are supplied by the passenger booking when available.</small></div>}
      <div className="driver-passenger-contact"><div className="driver-request-avatar">{(active.rider||"P").split(" ").map(x=>x[0]).join("").slice(0,2)}</div><div><b>{active.rider}</b><small>Passenger · {active.passengerBooking?.reference||active.sourceBookingId||"Demo request"}</small></div><button onClick={()=>setChatOpen(v=>!v)}>Message</button><a href={active.passengerPhone?`tel:${active.passengerPhone}`:undefined} onClick={e=>{if(!active.passengerPhone){e.preventDefault();notify("Passenger phone number is not available in this demo booking.");}}}>Call</a></div>
      {chatOpen&&<div className="driver-passenger-chat"><div className="driver-chat-messages">{chatMessages.map((m,i)=><p key={i}><b>{m.from}</b> {m.text}<small>{m.time}</small></p>)}</div><form onSubmit={e=>{e.preventDefault();sendPassengerMessage();}}><input value={chatDraft} onChange={e=>setChatDraft(e.target.value)} placeholder="Message the passenger…"/><button type="submit">Send</button></form></div>}
      </div>
      <div className="driver-trip-progress">{["Accepted","Arrived","In progress","Completed"].map((x,i)=><div className={i<=active.stage?"done":""}><i>{i<active.stage?"✓":i+1}</i><span>{x}</span></div>)}</div><div className="driver-trip-rider"><div className="driver-request-avatar">{active.rider.split(" ").map(x=>x[0]).join("")}</div><div><b>{active.rider}</b><small>Passenger · Demo identity</small></div><strong>KES {active.fare}</strong></div>{active.stage===1&&<div className="driver-trip-verification"><label><input type="checkbox" checked={passengerConfirmed} onChange={e=>setPassengerConfirmed(e.target.checked)}/> I have confirmed the passenger's identity and verified the booking details.</label><small>For demonstration, ask the passenger for their trip PIN 4821 before departure.</small></div>}{active.stage===2&&<label className="driver-otp">Passenger trip PIN<input value={otp} onChange={e=>setOtp(e.target.value)} placeholder="Enter 4-digit PIN"/><small>Demo PIN: 4821</small></label>}<div className="driver-trip-tools"><button onClick={()=>{setShareEnabled(v=>!v);notify(shareEnabled?"Trip sharing stopped.":"A demo trip-sharing link has been enabled locally.");}}>{shareEnabled?"Stop trip sharing":"Share trip status"}</button><button onClick={()=>notify("Navigation preview: follow the route from pickup to destination. Live GPS navigation will be integrated later.")}>Open navigation</button><button className="driver-decline-btn" onClick={()=>setShowCancel(v=>!v)}>Cancel trip</button></div>{showCancel&&<div className="driver-cancel-box"><label>Cancellation reason<select value={cancelReason} onChange={e=>setCancelReason(e.target.value)}><option value="">Select a reason</option><option>Passenger unavailable</option><option>Unsafe pickup location</option><option>Motorcycle fault</option><option>Emergency</option><option>Other</option></select></label><button onClick={()=>{if(!cancelReason){notify("Select a cancellation reason first.");return;}setCompleted(prev=>[{id:`CAN-${Date.now().toString().slice(-5)}`,rider:active.rider,route:`${active.pickup} → ${active.drop}`,fare:0,time:"Just now",status:`Cancelled: ${cancelReason}`},...prev]);setActive(null);setShowCancel(false);setPassengerConfirmed(false);setOtp("");setTab("Overview");notify("Trip cancellation recorded locally with reason.");}}>Confirm cancellation</button></div>}<button className="driver-action-primary" onClick={advance}>{active.stage===0?"I've arrived at pickup":active.stage===1?"Start trip":"Complete trip"}</button><p className="driver-demo-note">All trip milestones and the passenger PIN are simulated locally. No passenger is contacted.</p></section>:<button className="driver-action-primary" onClick={()=>setTab("Ride requests")}>Browse ride requests →</button>}</div>}
      {tab==="Earnings"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">YOUR INCOME</span><h1>Earnings & payouts.</h1><p>Review motorcycle ride income, platform deductions and simulated M-Pesa settlement.</p></div><div className="driver-earnings-hero"><span>DEMO EARNINGS · TODAY</span><b>KES {todayTotal.toLocaleString("en-KE")}</b><small>Gross fare total from locally recorded trips.</small></div><div className="driver-performance-grid"><article><span>GROSS TRIP FARES</span><b>KES {todayTotal.toLocaleString("en-KE")}</b><small>Before platform fees</small></article><article><span>EST. PLATFORM FEE</span><b>KES {Math.round(todayTotal*.15).toLocaleString("en-KE")}</b><small>Illustrative 15% demo fee</small></article><article><span>EST. NET EARNINGS</span><b>KES {Math.round(todayTotal*.85).toLocaleString("en-KE")}</b><small>Not a withdrawable balance</small></article><article><span>COMPLETED RIDES</span><b>{completed.length}</b><small>Local trip records</small></article></div><section className="driver-panel"><div className="driver-panel-head"><div><span className="driver-kicker">SETTLEMENT</span><h2>Request an M-Pesa payout</h2></div></div><div className="driver-payout-form"><label>Amount (KES)<input type="number" min="50" max={Math.max(50,Math.round(todayTotal*.85))} value={payoutAmount} onChange={e=>setPayoutAmount(e.target.value)}/></label><button className="driver-action-primary" onClick={()=>{const amount=Number(payoutAmount);if(!Number.isFinite(amount)||amount<50||amount>Math.round(todayTotal*.85)){notify("Enter a payout amount of at least KES 50 and no more than your estimated demo net earnings.");return;}setPayouts(prev=>[{id:`PAY-${Math.floor(1000+Math.random()*8999)}`,amount,method:"M-Pesa",status:"Demo requested",date:"Just now"},...prev]);notify("M-Pesa payout request recorded locally. No money has been transferred.");}}>Request demo payout</button></div><p className="driver-demo-note">M-Pesa payouts are simulated. No STK push, wallet transfer or actual payment occurs.</p></section><section className="driver-panel"><h2>Trip earnings</h2>{completed.map(t=><div className="driver-completed-row" key={t.id}><span>↗</span><div><b>{t.route}</b><small>{t.id} · {t.time}</small></div><strong>KES {t.fare}</strong></div>)}</section><section className="driver-panel"><h2>Payout history</h2>{payouts.map(p=><div className="driver-completed-row" key={p.id}><span>₿</span><div><b>{p.method} · {p.id}</b><small>{p.date} · {p.status}</small></div><strong>KES {p.amount}</strong></div>)}</section></div>}
      {tab==="Performance"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">DRIVER INSIGHTS</span><h1>Your performance.</h1><p>Understand service quality and trip completion trends.</p></div><div className="driver-performance-grid"><article><span>ACCEPTANCE RATE</span><b>92%</b><small>Illustrative demo metric</small></article><article><span>COMPLETION RATE</span><b>98%</b><small>Illustrative demo metric</small></article><article><span>PASSENGER RATING</span><b>4.9 / 5</b><small>Illustrative demo metric</small></article><article><span>ON-TIME ARRIVAL</span><b>94%</b><small>Illustrative demo metric</small></article></div><section className="driver-panel"><h2>Service standards</h2><ul className="driver-standards"><li>Confirm passenger identity and destination before departure.</li><li>Keep your driver profile and vehicle documents current.</li><li>Do not use your phone while riding or driving.</li><li>Complete every trip through the app so the passenger receives a receipt.</li></ul></section></div>}
      {tab==="Incentives"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">DRIVER REWARDS</span><h1>Ride more. Earn rewards.</h1><p>Track local demo targets, bonuses and performance-based incentives.</p></div><section className="driver-panel driver-incentive-hero"><span className="driver-kicker">WEEKLY RIDE CHALLENGE</span><h2>Complete {bonusTarget} rides this week</h2><p>Complete demo rides to progress toward the illustrative bonus target.</p><div className="driver-incentive-progress"><i style={{width:`${Math.min(100,bonusProgress/bonusTarget*100)}%`}}/></div><b>{bonusProgress} / {bonusTarget} rides completed</b><button onClick={()=>setBonusTarget(v=>v===8?12:8)}>View {bonusTarget===8?"higher":"standard"} target</button></section><div className="driver-safety-grid"><article><span>01</span><h2>Peak-hour boost</h2><p>Illustrative bonus for eligible rides during high-demand periods.</p><b>+ KES 50 / ride</b></article><article><span>02</span><h2>Ride streak</h2><p>Complete consecutive trips without cancelling accepted requests.</p><b>3-trip demo streak</b></article><article><span>03</span><h2>Service quality</h2><p>Maintain safe riding practices and strong passenger feedback.</p><b>4.8+ rating target</b></article></div><p className="driver-demo-note">Promotions and bonus amounts are examples only. Live eligibility and rewards will be supplied by MotoInterop.</p></div>}
      {tab==="Motorcycle & battery"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">ELECTRIC MOTORCYCLE OPERATIONS</span><h1>Your motorcycle, ready for the road.</h1><p>Monitor your assigned electric motorcycle, battery readiness and swap options.</p></div><section className="driver-panel driver-battery-panel"><div><span className="driver-kicker">CURRENT BATTERY CHARGE</span><h2>{battery}%</h2><p>Estimated range: {Math.round(battery*0.72)} km · Illustrative estimate for demo motorcycle.</p><div className="driver-battery-track"><i style={{width:`${battery}%`}}/></div><label>Adjust demo battery level<input type="range" min="0" max="100" value={battery} onChange={e=>setBattery(Number(e.target.value))}/></label></div><div className="driver-battery-bike">🏍<b>{profile.bike}</b><small>{profile.plate}</small></div></section><div className="driver-safety-grid"><article><span>01</span><h2>Find a swap station</h2><p>Locate compatible battery swap facilities in your operating area.</p><button onClick={()=>notify("Nearby battery swap stations will be connected to the live station network later.")}>Find swap station →</button></article><article><span>02</span><h2>Battery passport</h2><p>Review battery identity, compatibility, health and service history.</p><button onClick={()=>notify("Battery passport demo record opened.")}>View battery record →</button></article><article><span>03</span><h2>Range readiness</h2><p>Check whether your estimated range is sufficient for your next shift.</p><b>{battery>=30?"Ready for local trips":"Low charge · Plan a swap"}</b></article></div><p className="driver-demo-note">Battery level and range are adjustable demonstration values, not connected telematics.</p></div>}
      {tab==="Maintenance"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">MOTORCYCLE CARE</span><h1>Keep your motorcycle road-ready.</h1><p>Track inspections, service intervals and maintenance concerns for your electric motorcycle.</p></div><section className="driver-panel"><div className="driver-panel-head"><div><span className="driver-kicker">SERVICE CHECKLIST</span><h2>Upcoming checks</h2></div><button onClick={()=>notify("Maintenance checklist refreshed in local demo mode.")}>Refresh ↻</button></div>{maintenance.map((m,i)=><div className="driver-completed-row"><span>🔧</span><div><b>{m.item}</b><small>{m.due}</small></div><strong>{m.status}</strong><button onClick={()=>setMaintenance(prev=>prev.map((x,j)=>j===i?{...x,status:"Checked"}:x))}>Mark checked</button></div>)}</section><section className="driver-panel"><h2>Report a motorcycle fault</h2><form className="driver-fault-form" onSubmit={e=>{e.preventDefault();notify("Motorcycle fault report saved locally for workshop follow-up.");e.currentTarget.reset();}}><label>Fault category<select><option>Battery or electrical</option><option>Brakes</option><option>Tyres or wheels</option><option>Lights or indicators</option><option>Motor or drivetrain</option><option>Other</option></select></label><label>Describe the issue<textarea required placeholder="Describe symptoms and when they started."/></label><button className="driver-action-primary">Submit demo fault report</button></form></section></div>}
      {tab==="Notifications"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">DRIVER UPDATES</span><h1>Notifications.</h1><p>Ride requests, motorcycle reminders, payouts and platform updates.</p></div><section className="driver-panel"><div className="driver-panel-head"><h2>Your updates</h2><button onClick={()=>setNotifications(prev=>prev.map(n=>({...n,read:true})))}>Mark all read</button></div>{notifications.map(n=><article className={`driver-notification ${n.read?"read":""}`}><span>●</span><div><b>{n.title}</b><p>{n.detail}</p><small>{n.time}</small></div><button onClick={()=>setNotifications(prev=>prev.map(x=>x.id===n.id?{...x,read:true}:x))}>{n.read?"Read":"Mark read"}</button></article>)}</section></div>}
      {tab==="Support"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">DRIVER PARTNER SUPPORT</span><h1>How can we help?</h1><p>Raise trip, account, payout or motorcycle-related support requests.</p></div><section className="driver-panel"><form className="driver-fault-form" onSubmit={e=>{e.preventDefault();notify("Support ticket submitted locally. A live support team has not been contacted.");setSupportMessage("");}}><label>Support topic<select value={supportTopic} onChange={e=>setSupportTopic(e.target.value)}><option>Trip issue</option><option>Passenger concern</option><option>M-Pesa payout</option><option>Motorcycle or battery</option><option>Account and documents</option><option>App technical issue</option></select></label><label>Explain what happened<textarea value={supportMessage} onChange={e=>setSupportMessage(e.target.value)} required placeholder="Include the trip reference if relevant."/></label><button className="driver-action-primary">Submit demo support ticket</button></form></section></div>}
      {tab==="Availability & service area"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">SHIFT & DISPATCH PREFERENCES</span><h1>Work on your terms.</h1><p>Set your motorcycle ride service area and availability preferences.</p></div><section className="driver-panel"><h2>Service preferences</h2><div className="driver-fault-form"><label>Primary service area<select value={availability.area} onChange={e=>setAvailability({...availability,area:e.target.value})}><option>Karen</option><option>Ngong Road</option><option>Lang'ata</option><option>Westlands</option><option>CBD Nairobi</option></select></label><label>Preferred pickup radius (km)<select value={availability.radius} onChange={e=>setAvailability({...availability,radius:e.target.value})}><option value="3">3 km</option><option value="5">5 km</option><option value="8">8 km</option><option value="12">12 km</option></select></label><label>Working schedule<select value={availability.hours} onChange={e=>setAvailability({...availability,hours:e.target.value})}><option>Flexible</option><option>Morning shift</option><option>Afternoon shift</option><option>Evening shift</option><option>Full day</option></select></label><label className="driver-check-row"><input type="checkbox" checked={availability.autoAccept} onChange={e=>setAvailability({...availability,autoAccept:e.target.checked})}/> Enable auto-accept for eligible requests (demo preference only)</label><button className="driver-action-primary" onClick={()=>{setServiceArea(availability.area);notify("Availability preferences saved locally.");}}>Save preferences</button></div></section><section className="driver-panel"><h2>Current shift</h2><div className="driver-completed-row"><span>◷</span><div><b>{online?"Online and available":"Offline"}</b><small>Service area: {serviceArea} · Pickup radius: {availability.radius} km · {availability.hours}</small></div><strong>{online?"Receiving requests":"Not receiving requests"}</strong></div><button onClick={()=>{setOnline(v=>!v);setShiftLog(prev=>[{date:"Today",start:new Date().toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"}),end:"—",status:online?"Shift paused":"Shift started"},...prev]);notify(online?"Shift paused.":"Shift started. You're available for eligible requests.");}}>{online?"Pause shift":"Start shift"}</button></section></div>}
      {tab==="Documents & eligibility"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">ACCOUNT VERIFICATION</span><h1>Documents & eligibility.</h1><p>Review the records needed to remain eligible for motorcycle passenger trips.</p></div><section className="driver-panel"><div className="driver-panel-head"><h2>Driver and motorcycle documents</h2><span className="driver-kicker">DEMO RECORDS</span></div>{documents.map((doc,i)=><div className="driver-completed-row"><span>▤</span><div><b>{doc.name}</b><small>{doc.expiry}</small></div><strong className={doc.status==="Verified"?"driver-good":""}>{doc.status}</strong><button onClick={()=>setDocuments(prev=>prev.map((x,j)=>j===i?{...x,status:x.status==="Verified"?"Review required":"Submitted for review"}:x))}>{doc.status==="Verified"?"Review":"Update"}</button></div>)}</section><p className="driver-demo-note">Document states are illustrative only. Actual eligibility must be verified by MotoInterop and authorised sources before a driver can accept live trips.</p></div>}
      {tab==="Ride history"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">TRIP RECORDS</span><h1>Your ride history.</h1><p>Review completed and cancelled passenger rides and their fare records.</p></div><section className="driver-panel">{completed.map(t=><div className="driver-completed-row"><span>{t.status==="Completed"?"✓":"×"}</span><div><b>{t.route}</b><small>{t.id} · {t.time} · {t.rider}</small></div><strong>{t.fare?`KES ${t.fare}`:t.status}</strong></div>)}</section><section className="driver-panel"><h2>Declined requests</h2>{declined.length?declined.map(r=><div className="driver-completed-row"><span>↘</span><div><b>{r.pickup} → {r.drop}</b><small>{r.id} · {r.reason} · {r.time}</small></div></div>):<p className="driver-empty">No declined requests in this demo session.</p>}</section></div>}
      {tab==="Safety"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">DRIVER SAFETY CENTRE</span><h1>Every trip, safely.</h1><p>Quick access to safety guidance and incident reporting.</p></div><div className="driver-safety-grid"><article><span>00</span><h2>Emergency assistance</h2><p>Use this demo control to record that an emergency assistance request would be initiated. It does not contact emergency services.</p><button onClick={()=>notify("DEMO ONLY: emergency alert recorded locally. No emergency service or contact was notified.")}>Activate demo SOS</button></article><article><span>01</span><h2>Pre-trip checks</h2><p>Inspect tyres, brakes, lights, helmet, battery and vehicle documents before going online.</p></article><article><span>02</span><h2>Passenger safety</h2><p>Verify the passenger and trip details. Use a helmet and follow road safety rules.</p></article><article><span>03</span><h2>Report an incident</h2><p>Record a safety concern for platform follow-up. For immediate danger, contact emergency services.</p><button onClick={()=>setSafety(true)}>Open incident form</button></article></div>{safety&&<form className="driver-panel driver-incident" onSubmit={e=>{e.preventDefault();setSafety(false);notify("Incident report saved locally. No emergency service was contacted.");}}><h2>Report a safety incident</h2><label>What happened?<textarea required placeholder="Describe the incident and any immediate risks."/></label><button className="driver-action-primary">Save demo report</button></form>}</div>}
      {tab==="Profile"&&<div className="driver-content"><div className="driver-page-heading"><span className="driver-kicker">DRIVER & VEHICLE DETAILS</span><h1>Your partner profile.</h1><p>Review the information associated with your driver account.</p></div><form className="driver-panel driver-profile-form" onSubmit={e=>{e.preventDefault();notify("Driver profile updated in local demo mode.");}}><label>Display name<input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})}/></label><label>Phone number<input value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})}/></label><label>Motorcycle model<input value={profile.bike} onChange={e=>setProfile({...profile,bike:e.target.value})}/></label><label>Registration number<input value={profile.plate} onChange={e=>setProfile({...profile,plate:e.target.value})}/></label><button className="driver-action-primary">Save profile</button></form></div>}
      {notice&&<div className="driver-toast" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
    </main>
  </div>;
}


function CourierDeliveryCustomerWorkspace(){
  const navigate=useNavigate();
  const [tab,setTab]=useState("Overview");
  const [pickup,setPickup]=useState("Karen Shopping Centre");
  const [drop,setDrop]=useState("Westlands, Nairobi");
  const [parcel,setParcel]=useState("Documents");
  const [size,setSize]=useState("Small");
  const [notes,setNotes]=useState("");
  const [payment,setPayment]=useState("M-Pesa");
  const [quote,setQuote]=useState(null);
  const [active,setActive]=useState(null);
  const [orders,setOrders]=useState([
    {id:"DLV-24081",pickup:"Karen Shopping Centre",drop:"JKUAT Karen Campus",parcel:"Documents",size:"Small",fare:180,status:"Delivered",date:"Today · 10:24",rider:"Brian M."},
    {id:"DLV-24064",pickup:"The Hub Karen",drop:"Lang'ata Road",parcel:"Small package",size:"Medium",fare:260,status:"In transit",date:"Today · 09:10",rider:"Mercy K."}
  ]);
  const [toast,setToast]=useState("Delivery network demo · Requests and tracking are simulated locally.");
  const [tracking,setTracking]=useState("");
  const [expanded,setExpanded]=useState(false);
  const fares={Documents:{Small:180,Medium:240,Large:340},Parcel:{Small:220,Medium:320,Large:450},"Food / groceries":{Small:200,Medium:290,Large:410},"Business package":{Small:250,Medium:360,Large:520}};
  const estimated=fares[parcel][size];
  const nav=[["Overview","⌂"],["Send a delivery","＋"],["Track a parcel","⌖"],["My deliveries","▤"],["Business deliveries","▦"],["Help & claims","?"]];
  const createOrder=()=>{
    if(!pickup.trim()||!drop.trim()||pickup.trim().toLowerCase()===drop.trim().toLowerCase()){setToast("Enter two different pickup and delivery locations.");return;}
    const order={id:`DLV-${Math.floor(25000+Math.random()*70000)}`,pickup,drop,parcel,size,fare:estimated,status:"Request received",date:"Just now",rider:"Assigning courier"};
    setOrders(prev=>[order,...prev]);setActive(order);setQuote(null);setTab("Track a parcel");setToast(`${order.id} created. Courier matching is simulated in this demo.`);
  };
  const setOrderStatus=(id,status)=>{setOrders(prev=>prev.map(o=>o.id===id?{...o,status}:o));if(active?.id===id)setActive({...active,status});};
  return <div className="courier-customer-app">
    <aside className="courier-customer-rail"><div className="cc-brand"><span>M</span><div><b>MOTOINTEROP</b><small>DELIVERY CUSTOMER</small></div></div><div className="cc-user"><span> S </span><div><b>Samantha</b><small>Customer account · Demo</small></div></div><small className="cc-nav-label">DELIVERY SERVICES</small><nav>{nav.map(([n,ic])=><button className={tab===n?"active":""} key={n} onClick={()=>setTab(n)}><i>{ic}</i>{n}{n==="My deliveries"&&<em>{orders.length}</em>}</button>)}</nav><div className="cc-help"><b>Need a hand?</b><p>Our delivery support team can help with a parcel or order.</p><button onClick={()=>setTab("Help & claims")}>Get support ↗</button></div></aside>
    <main className="cc-main"><header className="cc-top"><div><small>MOTOINTEROP <i>/</i> LOGISTICS</small><b>{tab==="Overview"?"Your deliveries, connected":tab}</b></div><div className="cc-top-right"><label><small>SWITCH WORKSPACE</small><select value="/ecosystem/courier-customer" onChange={e=>navigate(e.target.value)}><option value="/admin">Super Administrator</option><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(w=><option key={w[0]} value={`/ecosystem/${w[1]}`}>{w[0]} — {w[2]}</option>)}</select></label><span className="cc-network"><i/> DELIVERY NETWORK DEMO</span></div></header>
      {tab==="Overview"&&<div className="cc-content"><section className="cc-hero"><div><span className="cc-kicker">PICK UP. MOVE. DELIVER.</span><h1>Send anything.<br/><em>We'll get it there.</em></h1><p>Reliable local deliveries for everyday errands, personal parcels and growing businesses across Nairobi.</p><button onClick={()=>setTab("Send a delivery")}>Send a delivery <b>→</b></button></div><div className="cc-hero-art"><div className="cc-route"/><span className="cc-node a"/><span className="cc-node b"/><div className="cc-courier-emoji">🛵</div><small>LAST-MILE DELIVERY NETWORK</small></div></section>
      <div className="cc-stats"><article><small>DELIVERIES THIS MONTH</small><b>{orders.length+18}</b><span>Demo account activity</span></article><article><small>IN PROGRESS</small><b>{orders.filter(o=>o.status!=="Delivered").length}</b><span>Awaiting completion</span></article><article><small>SPEND THIS MONTH</small><b>KES {orders.reduce((n,o)=>n+o.fare,0).toLocaleString("en-KE")}</b><span>Local demo records</span></article></div>
      <section className="cc-quick"><div className="cc-section-head"><div><span className="cc-kicker">START HERE</span><h2>What do you need delivered?</h2></div><button onClick={()=>setTab("Send a delivery")}>Create delivery ↗</button></div><div className="cc-service-grid">{[["▤","Documents","Contracts, forms and files"],["□","Parcels","Personal items and packages"],["▧","Food / groceries","Shopping and everyday essentials"],["▦","Business","Multi-stop and repeat deliveries"]].map(([ic,n,d])=><button onClick={()=>{setParcel(n==="Documents"?"Documents":n==="Business"?"Business package":n==="Food / groceries"?"Food / groceries":"Parcel");setTab("Send a delivery");}}><span>{ic}</span><b>{n}</b><small>{d}</small><i>→</i></button>)}</div></section>
      <section className="cc-panel"><div className="cc-section-head"><div><span className="cc-kicker">RECENT ACTIVITY</span><h2>Recent deliveries</h2></div><button onClick={()=>setTab("My deliveries")}>View all →</button></div>{orders.slice(0,3).map(o=><div className="cc-order-row"><span className="cc-order-icon">↗</span><div><b>{o.pickup} <i>→</i> {o.drop}</b><small>{o.id} · {o.date} · {o.parcel}</small></div><strong>KES {o.fare}</strong><span className={`cc-status ${o.status==="Delivered"?"done":""}`}>{o.status}</span></div>)}</section></div>}
      {tab==="Send a delivery"&&<div className="cc-content"><div className="cc-page-title"><span className="cc-kicker">NEW DELIVERY REQUEST</span><h1>Where should we collect and deliver?</h1><p>Enter the route and parcel details to get an estimated delivery price.</p></div><div className="cc-book-layout"><section className="cc-panel cc-book-form"><div className="cc-map-preview"><svg viewBox="0 0 700 180" preserveAspectRatio="xMidYMid slice"><path d="M-20 130 C120 30 190 170 320 85 S540 30 730 90" fill="none" stroke="#d2dfd6" strokeWidth="24"/><path d="M-20 130 C120 30 190 170 320 85 S540 30 730 90" fill="none" stroke="#fff" strokeWidth="17"/><path d="M80 130 C180 85 235 132 340 83 S500 50 620 88" fill="none" stroke="#238e86" strokeWidth="3" strokeDasharray="7 7"/><circle cx="80" cy="130" r="8" fill="#238e86"/><circle cx="620" cy="88" r="8" fill="#e09b60"/></svg><span>NAIROBI SERVICE AREA · ILLUSTRATIVE MAP</span></div><div className="cc-form-inner"><label className="cc-field"><span className="cc-dot pickup"/>PICKUP LOCATION<input value={pickup} onChange={e=>setPickup(e.target.value)} placeholder="Where should we collect?"/></label><label className="cc-field"><span className="cc-dot drop"/>DELIVERY LOCATION<input value={drop} onChange={e=>setDrop(e.target.value)} placeholder="Where is it going?"/></label><div className="cc-field-row"><label>WHAT ARE YOU SENDING?<select value={parcel} onChange={e=>setParcel(e.target.value)}><option>Documents</option><option>Parcel</option><option>Food / groceries</option><option>Business package</option></select></label><label>PARCEL SIZE<select value={size} onChange={e=>setSize(e.target.value)}><option>Small</option><option>Medium</option><option>Large</option></select></label></div><label className="cc-field">DELIVERY NOTES<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Gate instructions, recipient details or handling notes..."/></label><button className="cc-primary" onClick={()=>setQuote({fare:estimated,pickup,drop,parcel,size})}>Get delivery estimate <b>→</b></button></div></section><aside className="cc-estimate"><span className="cc-kicker">ESTIMATED DELIVERY</span><h2>Know the cost<br/>before you send.</h2><p>Transparent demo pricing based on parcel type and size. Final live pricing will be provided by the delivery network.</p>{quote?<><div className="cc-quote-amount">KES {quote.fare}</div><div className="cc-quote-route"><small>COLLECT</small><b>{quote.pickup}</b><small>DELIVER TO</small><b>{quote.drop}</b><small>PARCEL</small><b>{quote.size} · {quote.parcel}</b></div><label className="cc-payment">PAYMENT METHOD<select value={payment} onChange={e=>setPayment(e.target.value)}><option>M-Pesa</option><option>Cash</option><option>Card</option></select></label><button className="cc-primary" onClick={createOrder}>Confirm delivery request →</button></>:<div className="cc-estimate-empty"><span>↗</span><b>Your quote will appear here</b><small>Complete the pickup and delivery details to calculate an estimate.</small></div>}</aside></div></div>}
      {tab==="Track a parcel"&&<div className="cc-content"><div className="cc-page-title"><span className="cc-kicker">PARCEL TRACKING</span><h1>Follow every delivery.</h1><p>Enter your MotoInterop delivery reference to view its latest demo status.</p></div><section className="cc-panel cc-track-search"><input value={tracking} onChange={e=>setTracking(e.target.value)} placeholder="e.g. DLV-24081"/><button className="cc-primary" onClick={()=>{const found=orders.find(o=>o.id.toLowerCase()===tracking.trim().toLowerCase());if(found){setActive(found);setToast(`Showing tracking for ${found.id}.`);}else setToast("We couldn't find that reference. Check the delivery ID and try again.");}}>Track parcel</button><small>Try DLV-24081 or one of your recent delivery references.</small></section>{active&&<section className="cc-panel cc-tracking-card"><div className="cc-section-head"><div><span className="cc-kicker">{active.id}</span><h2>{active.status}</h2></div><span className="cc-status">{active.status}</span></div><div className="cc-track-route"><div><i className="cc-dot pickup"/><span><small>PICKUP</small><b>{active.pickup}</b></span></div><div><i className="cc-dot drop"/><span><small>DELIVERY</small><b>{active.drop}</b></span></div></div><div className="cc-timeline">{["Request received","Courier assigned","Collected","In transit","Delivered"].map((x,i)=><div className={active.status==="Delivered"||i===0?"reached":""}><i>{i+1}</i><span>{x}</span></div>)}</div><p className="cc-demo-note">Tracking milestones are illustrative and do not represent live courier GPS data.</p></section>}</div>}
      {tab==="My deliveries"&&<div className="cc-content"><div className="cc-page-title"><span className="cc-kicker">YOUR DELIVERY HISTORY</span><h1>Every parcel, in one place.</h1><p>Review recent requests, delivery statuses and charges.</p></div><section className="cc-panel">{orders.map(o=><div className="cc-order-row"><span className="cc-order-icon">↗</span><div><b>{o.pickup} <i>→</i> {o.drop}</b><small>{o.id} · {o.date} · {o.parcel} · {o.rider}</small></div><strong>KES {o.fare}</strong><span className={`cc-status ${o.status==="Delivered"?"done":""}`}>{o.status}</span><button onClick={()=>{setActive(o);setTracking(o.id);setTab("Track a parcel");}}>Track →</button></div>)}</section></div>}
      {tab==="Business deliveries"&&<div className="cc-content"><div className="cc-page-title"><span className="cc-kicker">MOTOINTEROP FOR BUSINESS</span><h1>Move your business forward.</h1><p>Delivery workflows for shops, offices, restaurants and growing teams.</p></div><div className="cc-business-grid">{[["Scheduled collections","Arrange recurring or future pickups."],["Multiple destinations","Send parcels to several recipients."],["Business records","Keep delivery references and charges together."],["Team dispatch","Coordinate deliveries across your team."]].map(([a,b],i)=><article><span>0{i+1}</span><h2>{a}</h2><p>{b}</p><button onClick={()=>setExpanded(true)}>Explore capability →</button></article>)}</div>{expanded&&<div className="cc-panel cc-business-enquiry"><h2>Business delivery enquiry</h2><p>Tell us about your delivery operation. This demo records your interest locally.</p><label>Business name<input placeholder="Your organisation"/></label><label>Monthly deliveries<select><option>Under 50</option><option>50–200</option><option>200–1,000</option><option>Over 1,000</option></select></label><button className="cc-primary" onClick={()=>{setExpanded(false);setToast("Business enquiry saved locally. The live onboarding team will be connected later.");}}>Submit enquiry</button></div>}</div>}
      {tab==="Help & claims"&&<div className="cc-content"><div className="cc-page-title"><span className="cc-kicker">CUSTOMER SUPPORT</span><h1>Let's sort it out.</h1><p>Get help with a delivery, a courier or a payment.</p></div><div className="cc-help-grid">{[["Late delivery","Check the latest delivery status and courier assignment."],["Missing or damaged parcel","Report a parcel issue for support review."],["Payment and receipt","Get help with charges, payment references and receipts."],["Change delivery details","Request an update before the parcel is collected."]].map(([a,b])=><article><h2>{a}</h2><p>{b}</p><button onClick={()=>setExpanded(true)}>Get help →</button></article>)}</div>{expanded&&<form className="cc-panel cc-claim-form" onSubmit={e=>{e.preventDefault();setExpanded(false);setToast("Support case submitted locally. No live support agent has been contacted.");}}><h2>Open a support case</h2><label>Delivery reference<input placeholder="DLV- reference"/></label><label>Issue type<select><option>Late delivery</option><option>Missing or damaged parcel</option><option>Payment issue</option><option>Change delivery details</option></select></label><label>Describe the issue<textarea required placeholder="Tell us what happened..."/></label><button className="cc-primary">Submit demo case</button></form>}</div>}
      {toast&&<div className="cc-toast" role="status">{toast}<button onClick={()=>setToast("")}>×</button></div>}
    </main>
  </div>;
}


function CourierDeliveryRiderWorkspace(){
  const navigate=useNavigate();
  const [tab,setTab]=useState("Overview");
  const [online,setOnline]=useState(true);
  const [jobs,setJobs]=useState([
    {id:"DLV-25108",pickup:"The Hub Karen",drop:"JKUAT Karen Campus",parcel:"Documents",customer:"Njeri W.",distance:"3.2 km",fee:180,status:"Available",time:"2 min ago",payment:"M-Pesa",notes:"Keep documents flat."},
    {id:"DLV-25102",pickup:"Karen Shopping Centre",drop:"Westlands, Nairobi",parcel:"Small package",customer:"Kevin M.",distance:"17.4 km",fee:520,status:"Available",time:"5 min ago",payment:"Prepaid",notes:"Call on arrival."},
    {id:"DLV-25097",pickup:"Lang’ata Road",drop:"T-Mall, Nairobi",parcel:"Food / groceries",customer:"Amina K.",distance:"6.1 km",fee:260,status:"Available",time:"8 min ago",payment:"Cash",notes:"Handle upright."}
  ]);
  const [active,setActive]=useState({id:"DLV-25084",pickup:"Galleria Mall",drop:"Karen Hospital",parcel:"Business package",customer:"Peter O.",distance:"4.8 km",fee:240,status:"Collected",time:"Today · 11:05",payment:"Prepaid",notes:"Reception delivery."});
  const [history,setHistory]=useState([{id:"DLV-24991",pickup:"The Hub Karen",drop:"Karen Waterfront",parcel:"Documents",customer:"Wanjiku N.",fee:190,status:"Delivered",time:"Yesterday · 16:40"},{id:"DLV-24972",pickup:"Lang’ata",drop:"Kilimani",parcel:"Small package",customer:"David K.",fee:380,status:"Delivered",time:"Yesterday · 13:15"}]);
  const [earnings,setEarnings]=useState(4280);
  const [toast,setToast]=useState("Courier operations demo · Dispatch and delivery updates are stored locally.");
  const [proof,setProof]=useState("");
  const [issue,setIssue]=useState("");
  const [battery,setBattery]=useState(78);
  const [gps,setGps]=useState({status:"Not started",lat:-1.3192,lng:36.7073,accuracy:null,updated:"Demo location · Karen, Nairobi"});
  const [sharing,setSharing]=useState(false);
  const [recipientOtp,setRecipientOtp]=useState("");
  const [recipientSignature,setRecipientSignature]=useState("");
  const [proofPhoto,setProofPhoto]=useState("");
  const [failureReason,setFailureReason]=useState("");
  const [exceptionNote,setExceptionNote]=useState("");
  const [returnStage,setReturnStage]=useState("Not initiated");
  const [notifications,setNotifications]=useState([{id:1,title:"New delivery requests nearby",body:"Three demo jobs are available in your service area.",time:"Just now",read:false},{id:2,title:"Weekly earnings statement",body:"Your illustrative earnings summary is ready.",time:"Today · 08:00",read:false},{id:3,title:"Vehicle inspection reminder",body:"Review your motorcycle safety checklist before your next shift.",time:"Yesterday",read:true}]);
  const nav=[["Overview","⌂"],["Dispatch queue","▤"],["Active delivery","⌖"],["GPS & map","⌖"],["Proof & exceptions","▣"],["Delivery history","◷"],["Earnings & payouts","KSh"],["Motorcycle & battery","⚡"],["Documents & eligibility","▧"],["Safety & incidents","＋"],["Notifications","♧"],["Support","?"],["Profile","◎"]];
  const notify=(m)=>setToast(m);
  const accept=(job)=>{if(!online){notify("Go online before accepting a delivery.");return;}setJobs(prev=>prev.filter(x=>x.id!==job.id));setActive({...job,status:"Accepted"});setTab("Active delivery");notify(`${job.id} accepted. Contact and route details are demo data.`);};
  const updateStatus=(status)=>{if(!active)return;setActive({...active,status});notify(`Delivery status updated to: ${status}.`);if(status==="Delivered"){setHistory(prev=>[{...active,status:"Delivered",time:"Just now"},...prev]);setEarnings(v=>v+active.fee);}}
  const completeDelivery=()=>{if(!proof.trim()){notify("Enter the recipient name before completing.");return;}if(recipientOtp.trim()!=="4821"){notify("Demo recipient OTP is incorrect. Use 4821 to test verification.");return;}if(!recipientSignature.trim()){notify("Capture the recipient's typed signature before completing.");return;}updateStatus("Delivered");setProof("");setRecipientOtp("");setRecipientSignature("");setProofPhoto("");};
  const startGps=()=>{if(!navigator.geolocation){notify("This browser does not support geolocation.");return;}setGps(v=>({...v,status:"Requesting permission…"}));navigator.geolocation.getCurrentPosition(pos=>{setGps({status:"GPS active",lat:pos.coords.latitude,lng:pos.coords.longitude,accuracy:Math.round(pos.coords.accuracy),updated:new Date().toLocaleTimeString()});notify("Your current position was obtained. Location is not being sent to a server.");},err=>{setGps(v=>({...v,status:err.code===1?"Permission denied":"GPS unavailable"}));notify("Unable to obtain GPS position. Check browser location permission and HTTPS/localhost access.");},{enableHighAccuracy:true,timeout:12000,maximumAge:10000});};
  const recordFailure=()=>{if(!failureReason){notify("Choose a reason for the failed delivery.");return;}setHistory(prev=>[{...active,status:"Failed · "+failureReason,time:"Just now",exceptionNote},...prev]);setReturnStage("Return required");notify(`Failed delivery recorded for ${active?.id||"this job"}. Parcel custody must be resolved.`);setActive({...active,status:"Failed · "+failureReason});setFailureReason("");setExceptionNote("");};
  return <div className="courier-rider-app">
    <aside className="cr-rail"><div className="cr-brand"><span>M</span><div><b>MOTOINTEROP</b><small>COURIER PARTNER</small></div></div><div className="cr-user"><span>BM</span><div><b>Brian Mwangi</b><small>Delivery rider · Demo</small></div><i className={online?"on":"off"}/></div><small className="cr-nav-label">DELIVERY OPERATIONS</small><nav>{nav.map(([n,ic])=><button key={n} className={tab===n?"active":""} onClick={()=>setTab(n)}><i>{ic}</i>{n}{n==="Dispatch queue"&&<em>{jobs.length}</em>}{n==="Notifications"&&<em>{notifications.filter(x=>!x.read).length}</em>}</button>)}</nav><div className="cr-rail-foot"><b>Need operational help?</b><p>Get support with a delivery, customer or vehicle issue.</p><button onClick={()=>setTab("Support")}>Open support ↗</button></div></aside>
    <main className="cr-main"><header className="cr-top"><div><small>MOTOINTEROP <i>/</i> LOGISTICS / STK-006</small><b>{tab==="Overview"?"Your delivery shift":tab}</b></div><div className="cr-top-actions"><label className="cr-switch"><small>SWITCH WORKSPACE</small><select value="/ecosystem/courier-rider" onChange={e=>navigate(e.target.value)}><option value="/admin">Super Administrator</option><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(w=><option key={w.id} value={`/ecosystem/${w.slug}`}>{w.id} — {w.name}</option>)}</select></label><button className={online?"cr-online":"cr-offline"} onClick={()=>{setOnline(v=>!v);notify(online?"You are offline. New delivery offers are paused.":"You are online. Demo delivery offers are available.");}}><i/>{online?"ONLINE":"GO ONLINE"}</button></div></header>
    {tab==="Overview"&&<div className="cr-content"><section className="cr-hero"><div><span className="cr-kicker">COURIER PARTNER · NAIROBI</span><h1>Make every<br/><em>delivery count.</em></h1><p>Manage delivery offers, keep customers informed and complete every handover with a clear record.</p><button onClick={()=>setTab("Dispatch queue")}>View delivery offers →</button></div><div className="cr-hero-art"><div className="cr-route-line"/><span className="cr-pin one">A</span><span className="cr-pin two">B</span><div className="cr-bike">🏍️</div><small>LAST-MILE COURIER NETWORK</small></div></section>
    <div className="cr-stats"><article><small>AVAILABLE OFFERS</small><b>{jobs.length}</b><span>In your demo queue</span></article><article><small>ACTIVE DELIVERY</small><b>{active&&active.status!=="Delivered"?1:0}</b><span>{active?.status||"No active job"}</span></article><article><small>TODAY'S EARNINGS</small><b>KES {earnings.toLocaleString("en-KE")}</b><span>Illustrative local total</span></article><article><small>BATTERY LEVEL</small><b>{battery}%</b><span>Estimated state of charge</span></article></div>
    <div className="cr-overview-grid"><section className="cr-panel"><div className="cr-panel-head"><div><span className="cr-kicker">NEXT ACTION</span><h2>{active&&active.status!=="Delivered"?"Continue your active delivery":"Find your next delivery"}</h2></div><button onClick={()=>setTab(active&&active.status!=="Delivered"?"Active delivery":"Dispatch queue")}>Open →</button></div>{active&&active.status!=="Delivered"?<div className="cr-active-summary"><b>{active.id}</b><span className="cr-status">{active.status}</span><p>{active.pickup} <i>→</i> {active.drop}</p><small>{active.parcel} · {active.distance} · KES {active.fee}</small></div>:<p className="cr-muted">You have no active delivery. Browse nearby offers to get started.</p>}</section><section className="cr-panel"><span className="cr-kicker">SHIFT CHECKLIST</span><h2>Ready to ride?</h2>{["Motorcycle inspected","Helmet and safety gear ready","Battery charge checked","Documents valid"].map((x,i)=><label className="cr-check" key={x}><input type="checkbox" defaultChecked={i<2}/>{x}</label>)}</section></div>
    <section className="cr-panel"><div className="cr-panel-head"><div><span className="cr-kicker">NEARBY OPPORTUNITIES</span><h2>Delivery offers</h2></div><button onClick={()=>setTab("Dispatch queue")}>See all →</button></div>{jobs.slice(0,2).map(j=><div className="cr-job-row" key={j.id}><div className="cr-job-icon">▣</div><div className="cr-job-info"><b>{j.pickup} <i>→</i> {j.drop}</b><small>{j.id} · {j.parcel} · {j.distance} · {j.time}</small></div><strong>KES {j.fee}</strong><button onClick={()=>accept(j)}>Accept</button></div>)}</section></div>}
    {tab==="Dispatch queue"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">DELIVERY DISPATCH</span><h1>Available jobs.</h1><p>Review pickup, destination, parcel details and estimated rider fee before accepting.</p></div><div className="cr-queue-tools"><span>{jobs.length} offers available</span><span className={online?"cr-online-text":"cr-offline-text"}>{online?"● Receiving demo offers":"● Offline — offers paused"}</span></div>{jobs.length?jobs.map(j=><article className="cr-job-card" key={j.id}><div className="cr-job-card-head"><div><span className="cr-kicker">{j.id} · {j.time}</span><h2>{j.parcel}</h2></div><b>KES {j.fee}</b></div><div className="cr-route-points"><div><i className="pickup"/><span><small>PICKUP</small><b>{j.pickup}</b></span></div><div><i className="drop"/><span><small>DELIVERY</small><b>{j.drop}</b></span></div></div><div className="cr-job-meta"><span>◉ {j.distance}</span><span>Customer: {j.customer}</span><span>Payment: {j.payment}</span></div><p className="cr-muted">Customer note: {j.notes}</p><div className="cr-card-actions"><button className="cr-primary" disabled={!online} onClick={()=>accept(j)}>Accept delivery</button><button onClick={()=>{setJobs(prev=>prev.filter(x=>x.id!==j.id));notify(`${j.id} dismissed from your local queue.`);}}>Decline</button></div></article>):<section className="cr-panel cr-empty"><h2>No offers in your queue</h2><p>New demo offers will appear here when available.</p></section>}</div>}
    {tab==="Active delivery"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">DELIVERY IN PROGRESS</span><h1>Complete the handover.</h1><p>Update each custody milestone so the customer can follow the parcel's progress.</p></div>{active&&active.status!=="Delivered"?<><section className="cr-panel cr-active-card"><div className="cr-panel-head"><div><span className="cr-kicker">{active.id}</span><h2>{active.parcel}</h2></div><span className="cr-status">{active.status}</span></div><div className="cr-route-points"><div><i className="pickup"/><span><small>PICKUP</small><b>{active.pickup}</b></span></div><div><i className="drop"/><span><small>DELIVERY</small><b>{active.drop}</b></span></div></div><div className="cr-job-meta"><span>Customer: {active.customer}</span><span>Distance: {active.distance}</span><span>Rider fee: KES {active.fee}</span></div><div className="cr-milestones">{["Accepted","Arrived at pickup","Collected","In transit","Delivered"].map((st,i)=>{const states=["Accepted","Arrived at pickup","Collected","In transit","Delivered"];return <div key={st} className={states.indexOf(active.status)>=i?"done":""}><i>{i+1}</i><span>{st}</span></div>})}</div><div className="cr-action-row">{active.status==="Accepted"&&<button className="cr-primary" onClick={()=>updateStatus("Arrived at pickup")}>I've arrived at pickup</button>}{active.status==="Arrived at pickup"&&<button className="cr-primary" onClick={()=>updateStatus("Collected")}>Confirm parcel collected</button>}{active.status==="Collected"&&<button className="cr-primary" onClick={()=>updateStatus("In transit")}>Start delivery journey</button>}{active.status==="In transit"&&<form className="cr-proof-form cr-proof-expanded" onSubmit={e=>{e.preventDefault();completeDelivery();}}><label>Recipient full name<input value={proof} onChange={e=>setProof(e.target.value)} placeholder="Name of recipient" required/></label><label>Recipient OTP <input value={recipientOtp} onChange={e=>setRecipientOtp(e.target.value)} placeholder="4-digit code" inputMode="numeric" maxLength={4} required/></label><label>Recipient signature (typed name)<input value={recipientSignature} onChange={e=>setRecipientSignature(e.target.value)} placeholder="Type recipient's name" required/></label><label>Photo proof (optional)<input type="file" accept="image/*" capture="environment" onChange={e=>setProofPhoto(e.target.files?.[0]?.name||"")}/></label>{proofPhoto&&<small className="cr-note">Selected locally: {proofPhoto}</small>}<button className="cr-primary">Verify & complete delivery</button><small className="cr-note">Demo OTP: 4821. File selection is local only; it is not uploaded or retained after refresh.</small></form>}</div><p className="cr-note">Proof of delivery is captured as a local demo record only. Photo, signature, OTP and server timestamp capture will be connected during backend integration.</p></section><section className="cr-panel"><h2>Delivery issue?</h2><form className="cr-issue-form" onSubmit={e=>{e.preventDefault();notify(`Issue recorded locally for ${active.id}: ${issue}`);setIssue("");}}><select value={issue} onChange={e=>setIssue(e.target.value)} required><option value="">Choose an issue</option><option>Customer unavailable</option><option>Incorrect address</option><option>Parcel damaged</option><option>Unsafe pickup or drop-off</option><option>Motorcycle breakdown</option><option>Other delivery issue</option></select><button>Report issue</button></form></section></>:<section className="cr-panel cr-empty"><h2>No active delivery</h2><p>Accept a delivery from your dispatch queue to start a job.</p><button className="cr-primary" onClick={()=>setTab("Dispatch queue")}>Browse offers</button></section>}</div>}
    {tab==="GPS & map"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">LOCATION SERVICES</span><h1>Your route, your control.</h1><p>Request your device location only when you choose. This demonstration does not transmit GPS coordinates to MotoInterop servers.</p></div><section className="cr-panel cr-gps-panel"><div className="cr-panel-head"><div><span className="cr-kicker">DEVICE LOCATION</span><h2>{gps.status}</h2></div><button className="cr-primary" onClick={startGps}>Use my current location</button></div><div className="cr-gps-details"><b>{gps.lat.toFixed(5)}, {gps.lng.toFixed(5)}</b><span>{gps.accuracy?`Accuracy ±${gps.accuracy} m`:"Approximate demo coordinates · Karen, Nairobi"}</span><small>Last updated: {gps.updated}</small></div><iframe title="Courier rider map" loading="lazy" src={`https://www.openstreetmap.org/export/embed.html?bbox=${gps.lng-0.012}%2C${gps.lat-0.009}%2C${gps.lng+0.012}%2C${gps.lat+0.009}&layer=mapnik&marker=${gps.lat}%2C${gps.lng}`}/><div className="cr-gps-controls"><label className="cr-check"><input type="checkbox" checked={sharing} onChange={e=>setSharing(e.target.checked)}/>I consent to share my location during an active delivery (demo toggle)</label><span className={sharing?"cr-online-text":"cr-muted"}>{sharing?"Sharing consent enabled locally":"Location sharing off"}</span></div><p className="cr-note">The map uses OpenStreetMap. Live background tracking, route optimisation, customer tracking links and server-side location sharing require the later Django/WebSocket integration. Keep the app open for this browser-based demo.</p><button onClick={()=>window.open(`https://www.openstreetmap.org/?mlat=${gps.lat}&mlon=${gps.lng}#map=16/${gps.lat}/${gps.lng}`,"_blank","noopener,noreferrer")}>Open larger map ↗</button></section></div>}
    {tab==="Proof & exceptions"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">CUSTODY & EXCEPTIONS</span><h1>Document every handover.</h1><p>Review proof requirements and record failed delivery outcomes without losing parcel custody history.</p></div><section className="cr-panel"><span className="cr-kicker">ACTIVE JOB</span><h2>{active?.id||"No active delivery"}</h2><p className="cr-muted">{active?`${active.pickup} → ${active.drop} · ${active.status}`:"Accept a delivery to manage its proof and exception workflow."}</p><div className="cr-proof-checklist"><div><b>01 · Recipient identity</b><span>Recipient name required at handover</span></div><div><b>02 · One-time passcode</b><span>Demo OTP verification: 4821</span></div><div><b>03 · Signature</b><span>Typed acknowledgement captured in local state</span></div><div><b>04 · Photo evidence</b><span>Optional image selection; server upload not connected</span></div><div><b>05 · Completion record</b><span>Delivery status and fee added to local history</span></div></div></section><section className="cr-panel"><span className="cr-kicker">FAILED DELIVERY</span><h2>Unable to complete the handover?</h2><p className="cr-muted">Record the reason and preserve the parcel's custody status. Do not mark a parcel delivered when the recipient has not received it.</p><form className="cr-issue-form cr-exception-form" onSubmit={e=>{e.preventDefault();recordFailure();}}><select value={failureReason} onChange={e=>setFailureReason(e.target.value)} required><option value="">Select failure reason</option><option>Recipient unavailable</option><option>Incorrect or inaccessible address</option><option>Recipient refused parcel</option><option>Parcel damaged</option><option>Safety concern</option><option>Vehicle breakdown</option><option>Other</option></select><input value={exceptionNote} onChange={e=>setExceptionNote(e.target.value)} placeholder="Add incident details (optional)"/><button className="cr-primary" disabled={!active||active.status==="Delivered"}>Record failed delivery</button></form><div className="cr-return-status"><b>Parcel return workflow</b><span>{returnStage}</span><button disabled={returnStage==="Not initiated"} onClick={()=>{setReturnStage("Returned to pickup / depot");notify("Return-to-sender custody marked complete in local demo history.");}}>Confirm returned to depot</button></div></section></div>}
    {tab==="Delivery history"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">COMPLETED JOBS</span><h1>Your delivery history.</h1><p>Review handovers and fees from completed courier jobs.</p></div><section className="cr-panel">{history.map(h=><div className="cr-job-row" key={h.id}><div className="cr-job-icon">✓</div><div className="cr-job-info"><b>{h.pickup} <i>→</i> {h.drop}</b><small>{h.id} · {h.parcel} · {h.time}</small></div><strong>KES {h.fee}</strong><span className="cr-status">{h.status}</span></div>)}</section></div>}
    {tab==="Earnings & payouts"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">RIDER FINANCES</span><h1>Know what you earn.</h1><p>Illustrative delivery fees and payout controls. No real payment is initiated.</p></div><div className="cr-stats cr-finance-stats"><article><small>AVAILABLE BALANCE</small><b>KES {earnings.toLocaleString("en-KE")}</b><span>Demo ledger</span></article><article><small>COMPLETED DELIVERIES</small><b>{history.length}</b><span>Local records</span></article><article><small>AVERAGE FEE</small><b>KES {history.length?Math.round(history.reduce((a,x)=>a+x.fee,0)/history.length):0}</b><span>Per completed job</span></article></div><section className="cr-panel"><h2>Payout destination</h2><p className="cr-muted">M-Pesa · 07•• ••• 482 (masked demo destination)</p><button className="cr-primary" onClick={()=>notify("Demo payout request recorded locally. No M-Pesa transaction was sent.")}>Request demo payout</button></section></div>}
    {tab==="Motorcycle & battery"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">VEHICLE READINESS</span><h1>Your electric motorcycle.</h1><p>Keep an eye on battery charge, range and daily safety checks.</p></div><section className="cr-panel cr-bike-panel"><div><span className="cr-kicker">REGISTERED COURIER MOTORCYCLE</span><h2>Electric motorcycle · KMD 482X</h2><p>Vehicle record: Demo · Assigned to Brian Mwangi</p><b>{battery}%</b><div className="cr-battery-bar"><i style={{width:`${battery}%`}}/></div><label>Adjust demo battery state<input type="range" min="0" max="100" value={battery} onChange={e=>setBattery(Number(e.target.value))}/></label><small>Illustrative estimated range: {Math.round(battery*1.05)} km</small></div><div className="cr-bike-art">🏍️<b>EV COURIER</b><small>Battery monitored</small></div></section><section className="cr-panel"><h2>Pre-ride checks</h2>{["Tyres and brakes","Headlight and indicators","Helmet and reflective gear","Battery and charging connector","Registration and insurance"].map(x=><label className="cr-check" key={x}><input type="checkbox"/>{x}</label>)}</section></div>}
    {tab==="Documents & eligibility"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">PARTNER VERIFICATION</span><h1>Stay delivery-ready.</h1><p>Review the documents required for courier work.</p></div><section className="cr-panel">{[{n:"National ID",s:"Verified",d:"Identity record"},{n:"Valid driving licence",s:"Verified",d:"Motorcycle class"},{n:"Motorcycle registration",s:"Review due",d:"Vehicle ownership / assignment"},{n:"Insurance certificate",s:"Submitted",d:"Third-party cover"},{n:"Vehicle inspection",s:"Review due",d:"Roadworthiness"}].map(x=><div className="cr-doc-row"><div><b>{x.n}</b><small>{x.d}</small></div><span className={x.s==="Verified"?"verified":""}>{x.s}</span><button onClick={()=>notify(`${x.n}: document update flow is a demo placeholder.`)}>Update</button></div>)}</section><p className="cr-note">These are illustrative statuses, not verified legal or regulatory records. Actual eligibility must be confirmed before production dispatch.</p></div>}
    {tab==="Safety & incidents"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">SAFETY CENTRE</span><h1>Protect yourself and every parcel.</h1><p>Report delivery hazards and follow safe riding and parcel-handling practices.</p></div><div className="cr-safety-grid"><article><h2>Emergency assistance</h2><p>This demo control records an alert locally only. It does not contact emergency services.</p><button onClick={()=>notify("DEMO ONLY: SOS alert recorded locally. No emergency contact was notified.")}>Activate demo SOS</button></article><article><h2>Road safety</h2><p>Wear a helmet, maintain safe speed, avoid phone use while riding and stop safely before updating a delivery.</p></article><article><h2>Parcel custody</h2><p>Check parcel condition at collection, keep it secure and document any damage before continuing.</p></article></div></div>}
    {tab==="Notifications"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">UPDATES</span><h1>Stay informed.</h1><p>Dispatch, account and vehicle reminders.</p></div><section className="cr-panel">{notifications.map(n=><div className={`cr-notice ${n.read?"read":""}`}><i/><div><b>{n.title}</b><p>{n.body}</p><small>{n.time}</small></div><button onClick={()=>setNotifications(prev=>prev.map(x=>x.id===n.id?{...x,read:true}:x))}>{n.read?"Read":"Mark read"}</button></div>)}</section></div>}
    {tab==="Support"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">COURIER SUPPORT</span><h1>Get help on a delivery.</h1><p>Choose the support path that best matches your issue.</p></div><div className="cr-support-grid">{[["Delivery dispute","Customer unavailable, parcel issue or failed handover."],["Payment and earnings","Questions about delivery fees or payout status."],["Vehicle assistance","Breakdown, battery or maintenance support."],["Account and documents","Verification, profile or access issue."]].map(([h,d])=><article><h2>{h}</h2><p>{d}</p><button onClick={()=>notify(`${h} support request opened in demo mode.`)}>Open support request →</button></article>)}</div></div>}
    {tab==="Profile"&&<div className="cr-content"><div className="cr-heading"><span className="cr-kicker">COURIER PARTNER PROFILE</span><h1>Your rider details.</h1><p>Profile information associated with your courier account.</p></div><form className="cr-panel cr-profile" onSubmit={e=>{e.preventDefault();notify("Courier profile saved in local demo mode.");}}><label>Full name<input defaultValue="Brian Mwangi"/></label><label>Phone number<input defaultValue="0712 000 482"/></label><label>Service area<select defaultValue="Karen / Lang’ata"><option>Karen / Lang’ata</option><option>Westlands / Parklands</option><option>CBD / Eastlands</option></select></label><label>Preferred shift<select defaultValue="Flexible"><option>Flexible</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label><button className="cr-primary">Save profile</button></form></div>}
    {toast&&<div className="cr-toast" role="status">{toast}<button onClick={()=>setToast("")}>×</button></div>}
    </main></div>;
}


function MotorcycleManufacturerWorkspace({ workspace }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [notice, setNotice] = useState("Manufacturer workspace · demonstration data is stored locally in this browser session.");
  const [models, setModels] = useState([
    { code: "MOTO-URB-72", name: "Urban 72", category: "Commuter", motor: "3.0 kW", battery: "72 V · 45 Ah", status: "Published" },
    { code: "MOTO-COM-96", name: "Cargo 96", category: "Utility", motor: "5.0 kW", battery: "96 V · 60 Ah", status: "Draft" },
    { code: "MOTO-TRK-72", name: "Trail 72", category: "All-terrain", motor: "4.0 kW", battery: "72 V · 50 Ah", status: "Under review" },
  ]);
  const [modelForm, setModelForm] = useState({ name: "", code: "", category: "Commuter", motor: "", battery: "" });
  const [showModelForm, setShowModelForm] = useState(false);
  const tabs = ["Overview", "Model catalogue", "Technical specifications", "Production planning", "Quality control", "Distribution", "Warranty cases", "Recalls & safety", "Compliance & documents", "Analytics", "Organisation settings"];
  const modelsPublished = models.filter(m => m.status === "Published").length;
  const createModel = (e) => {
    e.preventDefault();
    if (!modelForm.name.trim() || !modelForm.code.trim()) { setNotice("Enter both a model name and model reference."); return; }
    setModels(current => [{ ...modelForm, code: modelForm.code.trim().toUpperCase(), name: modelForm.name.trim(), status: "Draft" }, ...current]);
    setModelForm({ name: "", code: "", category: "Commuter", motor: "", battery: "" });
    setShowModelForm(false);
    setNotice("Model draft created locally. It has not been published or sent to the backend.");
  };
  const panel = (kicker, title, description, content) => (
    <section className="mm-panel">
      <div className="mm-panel-heading"><div><span className="mm-overline">{kicker}</span><h2>{title}</h2><p>{description}</p></div></div>
      {content}
    </section>
  );
  const table = (headers, rows) => (
    <div className="mm-table-wrap"><table className="mm-table"><thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row,i) => <tr key={i}>{row.map((cell,j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>
  );
  const status = value => <span className={`mm-status ${value.toLowerCase().replaceAll(" ", "-")}`}>{value}</span>;
  return <section className="eco-page eco-detail mm-workspace">
    <div className="eco-breadcrumb"><Link to="/ecosystem">Ecosystem directory</Link><span>/</span><span>{workspace.division}</span><span>/</span><b>{workspace.name}</b></div>
    <div className="eco-workspace-switch"><label><span>SWITCH WORKSPACE</span><select value={`/ecosystem/${workspace.slug}`} onChange={e => window.location.assign(e.target.value)}><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(w => <option key={w.id} value={`/ecosystem/${w.slug}`}>{w.id} — {w.name}</option>)}</select></label></div>
    <div className="eco-detail-hero mm-manufacturer-hero"><div><span className="eco-kicker">{workspace.id} · MOTORCYCLE MANUFACTURING</span><h1>Motorcycle Manufacturer</h1><p>Manage motorcycle models, technical specifications, production, quality, distribution, warranties and product safety.</p><span className="eco-demo-label">LOCAL DEMONSTRATION WORKSPACE</span></div><div className="eco-detail-art"><img src="/images/assets/Electric Mobility Charging Ecosystem.png" alt="Electric motorcycle manufacturing and charging ecosystem" onError={e => e.currentTarget.style.display="none"}/></div></div>
    <nav className="mm-manufacturer-tabs" aria-label="Motorcycle manufacturer navigation">{tabs.map(tab => <button type="button" key={tab} className={activeTab === tab ? "active" : ""} aria-current={activeTab === tab ? "page" : undefined} onClick={() => setActiveTab(tab)}>{tab}</button>)}</nav>
    {notice && <div className="mm-notice" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">×</button></div>}
    {activeTab === "Overview" && <div className="mm-section-stack">
      <div className="mm-metrics"><article><span>Motorcycle models</span><b>{models.length}</b><small>Local catalogue entries</small></article><article><span>Published models</span><b>{modelsPublished}</b><small>Demo publication state</small></article><article><span>Production batches</span><b>8</b><small>Illustrative planning data</small></article><article><span>Open warranty cases</span><b>12</b><small>Illustrative service records</small></article></div>
      <div className="mm-two-column">{panel("MANUFACTURING PIPELINE", "Workspace activity", "A quick view of the motorcycle product lifecycle.", <div className="mm-activity-list">{[["Model catalogue", "Maintain product identity and lifecycle status"],["Technical specifications", "Keep model-level technical data and revisions"],["Production planning", "Plan batches and monitor completed units"],["Quality control", "Record inspection gates before batch release"]].map(([a,b]) => <div key={a}><b>{a}</b><span>{b}</span><button type="button" onClick={() => setActiveTab(a)}>Open →</button></div>)}</div>)}{panel("SAFETY & AFTER-SALES", "Product responsibility", "Keep post-production obligations visible.", <div className="mm-activity-list">{[["Distribution", "Dealer and delivery allocations"],["Warranty cases", "Claims, diagnosis and resolutions"],["Recalls & safety", "Safety investigations and recall actions"],["Compliance & documents", "Regulatory evidence and document register"]].map(([a,b]) => <div key={a}><b>{a}</b><span>{b}</span><button type="button" onClick={() => setActiveTab(a)}>Open →</button></div>)}</div>)}</div>
    </div>}
    {activeTab === "Model catalogue" && <div className="mm-section-stack">{panel("PRODUCT REGISTER", "Motorcycle model catalogue", "Create and maintain model records. New entries are local drafts until connected to the manufacturer service.", <><div className="mm-toolbar"><span>{models.length} model records</span><button type="button" className="mm-primary" onClick={() => setShowModelForm(v => !v)}>{showModelForm ? "Close form" : "+ Add motorcycle model"}</button></div>{showModelForm && <form className="mm-form" onSubmit={createModel}><label>Model name<input value={modelForm.name} onChange={e => setModelForm(v => ({...v,name:e.target.value}))} required placeholder="e.g. Urban 72"/></label><label>Model reference<input value={modelForm.code} onChange={e => setModelForm(v => ({...v,code:e.target.value}))} required placeholder="e.g. MOTO-URB-72"/></label><label>Category<select value={modelForm.category} onChange={e => setModelForm(v => ({...v,category:e.target.value}))}><option>Commuter</option><option>Utility</option><option>Sport</option><option>All-terrain</option></select></label><label>Motor rating<input value={modelForm.motor} onChange={e => setModelForm(v => ({...v,motor:e.target.value}))} placeholder="e.g. 3.0 kW"/></label><label>Battery configuration<input value={modelForm.battery} onChange={e => setModelForm(v => ({...v,battery:e.target.value}))} placeholder="e.g. 72 V · 45 Ah"/></label><button className="mm-primary">Save model draft</button></form>}{table(["Model reference","Model","Category","Motor","Battery","Status"],models.map(m=>[<b>{m.code}</b>,m.name,m.category,m.motor||"—",m.battery||"—",status(m.status)]))}</>)} </div>}
    {activeTab === "Technical specifications" && <div className="mm-section-stack">{panel("ENGINEERING DATA", "Technical specifications", "Maintain revision-controlled specifications for each motorcycle model. Values below are illustrative until supported by manufacturer evidence.", table(["Domain","Specification","Value","Evidence state"],[["Powertrain","Motor type","Permanent-magnet electric motor","Illustrative"],["Powertrain","Rated power","3.0 kW","Illustrative"],["Energy storage","Battery voltage","72 V nominal","Illustrative"],["Energy storage","Capacity","45 Ah","Illustrative"],["Vehicle","Maximum design speed","To be verified","Not supplied"],["Vehicle","Braking system","To be verified","Not supplied"]]))}</div>}
    {activeTab === "Production planning" && <div className="mm-section-stack">{panel("FACTORY OPERATIONS", "Production planning", "Monitor planned output, batch status and completed units. Figures are sample planning records.", table(["Batch","Model","Planned units","Completed","Target date","Status"],[["BATCH-026-01","Urban 72",120,84,"18 Dec 2026",status("In progress")],["BATCH-026-02","Cargo 96",80,0,"28 Dec 2026",status("Planned")],["BATCH-025-11","Trail 72",60,60,"Completed",status("Completed")]]))}</div>}
    {activeTab === "Quality control" && <div className="mm-section-stack">{panel("QUALITY ASSURANCE", "Quality control", "Inspection gates required before a production batch is released.", <div className="mm-check-list">{[["Incoming component inspection","Supplier and component traceability"],["Electrical safety checks","Insulation, wiring and protection checks"],["Brake and chassis inspection","Mechanical integrity and assembly checks"],["Battery and BMS verification","Pack identity, BMS communication and safety checks"],["Road-test and final release","Documented test outcome and authorised sign-off"]].map(([a,b])=><label key={a}><input type="checkbox" onChange={() => setNotice(`${a}: local checklist state changed. No official quality record was submitted.`)}/><span><b>{a}</b><small>{b}</small></span></label>)}</div>)}</div>}
    {activeTab === "Distribution" && <div className="mm-section-stack">{panel("DEALER NETWORK", "Distribution", "Track dealer allocations and delivery status across the distribution network.", table(["Allocation","Dealer / destination","Model","Units","Dispatch status"],[["DST-1042","Nairobi Central Dealer","Urban 72",24,status("Allocated")],["DST-1043","Mombasa Mobility Centre","Cargo 96",12,status("Preparing")],["DST-1044","Kisumu E-Mobility Hub","Trail 72",8,status("In transit")]]))}</div>}
    {activeTab === "Warranty cases" && <div className="mm-section-stack">{panel("AFTER-SALES", "Warranty cases", "Review reported defects, diagnosis and case status. These are fictional examples, not customer claims.", table(["Case","Model","Issue category","Opened","Status"],[["WAR-26081","Urban 72","Battery performance","08 Dec 2026",status("Under review")],["WAR-26077","Cargo 96","Controller fault","06 Dec 2026",status("Parts required")],["WAR-26063","Trail 72","Brake assembly","02 Dec 2026",status("Resolved")]]))}</div>}
    {activeTab === "Recalls & safety" && <div className="mm-section-stack">{panel("PRODUCT SAFETY", "Recalls & safety", "Maintain traceable safety investigations, affected model ranges and corrective-action status. Do not treat demo entries as actual safety notices.", table(["Reference","Subject","Affected model","Review date","Status"],[["SAF-26012","Battery connector inspection","Urban 72","15 Dec 2026",status("Investigation")],["SAF-26008","Brake cable routing review","Trail 72","12 Dec 2026",status("Monitoring")]]))}</div>}
    {activeTab === "Compliance & documents" && <div className="mm-section-stack">{panel("DOCUMENT CONTROL", "Compliance & documents", "Register the documents and approvals relevant to each motorcycle model. No regulator approval is implied by this sample register.", table(["Document","Scope","Version","Review state"],[["Vehicle technical dossier","Urban 72","Draft 1.0",status("Pending review")],["Battery safety test report","Urban 72","Not uploaded",status("Required")],["Type approval reference","Cargo 96","Not recorded",status("Not supplied")],["User and maintenance manual","Trail 72","Rev 0.2",status("Draft")]]))}</div>}
    {activeTab === "Analytics" && <div className="mm-section-stack">{panel("MANUFACTURING INTELLIGENCE", "Analytics", "Illustrative operational indicators. Connect verified production, quality and after-sales data before using these figures for decisions.", <div className="mm-analytics-grid"><article><span>Planned output</span><b>260</b><small>Units across sample batches</small></article><article><span>Batch completion</span><b>56%</b><small>Illustrative progress</small></article><article><span>Quality gates passed</span><b>92%</b><small>Sample inspection data</small></article><article><span>Warranty resolution</span><b>4.2 days</b><small>Illustrative average</small></article></div>)}</div>}
    {activeTab === "Organisation settings" && <div className="mm-section-stack">{panel("ORGANISATION PROFILE", "Organisation settings", "Manage the manufacturer profile and operational preferences for this workspace.", <form className="mm-form" onSubmit={e => {e.preventDefault();setNotice("Organisation settings saved in local demo mode only.");}}><label>Organisation name<input defaultValue="MotoInterop Demonstration Manufacturer"/></label><label>Country / market<input defaultValue="Kenya"/></label><label>Primary contact<input placeholder="Contact person"/></label><label>Business email<input type="email" placeholder="name@manufacturer.example"/></label><label>Default reporting currency<select defaultValue="KES"><option>KES</option><option>USD</option><option>EUR</option></select></label><button className="mm-primary">Save local settings</button></form>)}</div>}
    <div className="mm-footnote">All sample records and metrics are illustrative local demonstration data. They are not persisted to Django, do not constitute official production or quality records, and do not represent verified certifications, approvals, warranties or recall notices.</div>
  </section>;
}

function BatteryManufacturerWorkspace({ workspace }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [notice, setNotice] = useState("Battery manufacturer workspace · demonstration data is stored locally in this browser session.");
  const [models, setModels] = useState([
    { code: "BAT-LFP-72-45", name: "Urban LFP 72/45", chemistry: "LFP", voltage: "72 V", capacity: "45 Ah", energy: "3.24 kWh", status: "Published" },
    { code: "BAT-NMC-96-60", name: "Cargo NMC 96/60", chemistry: "NMC", voltage: "96 V", capacity: "60 Ah", energy: "5.76 kWh", status: "Under review" },
    { code: "BAT-LFP-60-40", name: "Compact LFP 60/40", chemistry: "LFP", voltage: "60 V", capacity: "40 Ah", energy: "2.40 kWh", status: "Draft" },
  ]);
  const [modelForm, setModelForm] = useState({ code: "", name: "", chemistry: "LFP", voltage: "", capacity: "", energy: "" });
  const [showModelForm, setShowModelForm] = useState(false);
  const [serials, setSerials] = useState([
    { serial: "MIBAT-KE-260001", model: "Urban LFP 72/45", batch: "BATT-026-01", state: "Ready for dispatch", date: "10 Dec 2026" },
    { serial: "MIBAT-KE-260002", model: "Urban LFP 72/45", batch: "BATT-026-01", state: "Quality hold", date: "11 Dec 2026" },
    { serial: "MIBAT-KE-260003", model: "Cargo NMC 96/60", batch: "BATT-026-02", state: "In production", date: "12 Dec 2026" },
  ]);
  const [serialForm, setSerialForm] = useState({ serial: "", model: "Urban LFP 72/45", batch: "" });
  const [showSerialForm, setShowSerialForm] = useState(false);
  const tabs = ["Overview", "Battery model catalogue", "Serial number registry", "Production batches", "Quality & testing", "Certifications", "Battery passports", "Warranty & returns", "Safety incidents", "Analytics", "Organisation settings"];
  const publishedModels = models.filter(model => model.status === "Published").length;
  const createModel = event => {
    event.preventDefault();
    if (!modelForm.code.trim() || !modelForm.name.trim()) { setNotice("Enter a battery model name and model reference."); return; }
    if (models.some(model => model.code.toLowerCase() === modelForm.code.trim().toLowerCase())) { setNotice("That battery model reference already exists in this local catalogue."); return; }
    setModels(current => [{ ...modelForm, code: modelForm.code.trim().toUpperCase(), name: modelForm.name.trim(), status: "Draft" }, ...current]);
    setModelForm({ code: "", name: "", chemistry: "LFP", voltage: "", capacity: "", energy: "" });
    setShowModelForm(false);
    setNotice("Battery model draft created locally. It has not been published or sent to the backend.");
  };
  const createSerial = event => {
    event.preventDefault();
    if (!serialForm.serial.trim() || !serialForm.batch.trim()) { setNotice("Enter a unique serial number and production batch reference."); return; }
    if (serials.some(item => item.serial.toLowerCase() === serialForm.serial.trim().toLowerCase())) { setNotice("That serial number already exists in this local register."); return; }
    setSerials(current => [{ ...serialForm, serial: serialForm.serial.trim().toUpperCase(), state: "Registered", date: "Just now" }, ...current]);
    setSerialForm({ serial: "", model: models[0]?.name || "", batch: "" });
    setShowSerialForm(false);
    setNotice("Battery serial registered locally. No battery passport or backend record has been created.");
  };
  const panel = (kicker, title, description, content) => (
    <section className="mm-panel">
      <div className="mm-panel-heading"><div><span className="mm-overline">{kicker}</span><h2>{title}</h2><p>{description}</p></div></div>
      {content}
    </section>
  );
  const table = (headers, rows) => (
    <div className="mm-table-wrap"><table className="mm-table"><thead><tr>{headers.map(header => <th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>
  );
  const status = value => <span className={`mm-status ${value.toLowerCase().replaceAll(" ", "-")}`}>{value}</span>;
  return <section className="eco-page eco-detail mm-workspace">
    <div className="eco-breadcrumb"><Link to="/ecosystem">Ecosystem directory</Link><span>/</span><span>{workspace.division}</span><span>/</span><b>{workspace.name}</b></div>
    <div className="eco-workspace-switch"><label><span>SWITCH WORKSPACE</span><select value={`/ecosystem/${workspace.slug}`} onChange={event => window.location.assign(event.target.value)}><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(item => <option key={item.id} value={`/ecosystem/${item.slug}`}>{item.id} — {item.name}</option>)}</select></label></div>
    <div className="eco-detail-hero mm-manufacturer-hero"><div><span className="eco-kicker">{workspace.id} · BATTERY MANUFACTURING</span><h1>Battery Manufacturer</h1><p>Manage battery models, cell and pack specifications, serial traceability, production batches, testing, certifications and battery lifecycle records.</p><span className="eco-demo-label">LOCAL DEMONSTRATION WORKSPACE</span></div><div className="eco-detail-art"><img src="/images/assets/Exploded Electric Battery Pack Assembly.png" alt="Exploded electric vehicle battery pack assembly" onError={event => { event.currentTarget.src = "/images/assets/Electric Mobility Charging Ecosystem.png"; event.currentTarget.onerror = null; }}/></div></div>
    <nav className="mm-manufacturer-tabs" aria-label="Battery manufacturer navigation">{tabs.map(tab => <button type="button" key={tab} className={activeTab === tab ? "active" : ""} aria-current={activeTab === tab ? "page" : undefined} onClick={() => setActiveTab(tab)}>{tab}</button>)}</nav>
    {notice && <div className="mm-notice" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">×</button></div>}
    {activeTab === "Overview" && <div className="mm-section-stack">
      <div className="mm-metrics"><article><span>Battery models</span><b>{models.length}</b><small>Local catalogue entries</small></article><article><span>Published models</span><b>{publishedModels}</b><small>Demo publication state</small></article><article><span>Serialised packs</span><b>{serials.length}</b><small>Local traceability register</small></article><article><span>Open warranty cases</span><b>7</b><small>Illustrative service records</small></article></div>
      <div className="mm-two-column">{panel("BATTERY PRODUCTION", "Manufacturing activity", "A lifecycle view from model definition to serialised battery packs.", <div className="mm-activity-list">{[["Battery model catalogue", "Maintain battery chemistry, voltage, capacity and model revisions"], ["Serial number registry", "Assign unique identifiers and preserve pack-level traceability"], ["Production batches", "Track cell lots, assembly output and batch release"], ["Quality & testing", "Record electrical, thermal, mechanical and end-of-line checks"]].map(([title, description]) => <div key={title}><b>{title}</b><span>{description}</span><button type="button" onClick={() => setActiveTab(title)}>Open →</button></div>)}</div>)}{panel("LIFECYCLE & ASSURANCE", "Battery responsibility", "Keep certification, passport and after-sales obligations visible.", <div className="mm-activity-list">{[["Certifications", "Track applicable test reports and certification evidence"], ["Battery passports", "Maintain identity, composition and lifecycle information"], ["Warranty & returns", "Review defects, replacements and returned packs"], ["Safety incidents", "Document investigations and corrective actions"]].map(([title, description]) => <div key={title}><b>{title}</b><span>{description}</span><button type="button" onClick={() => setActiveTab(title)}>Open →</button></div>)}</div>)}</div>
    </div>}
    {activeTab === "Battery model catalogue" && <div className="mm-section-stack">{panel("PRODUCT REGISTER", "Battery model catalogue", "Create and maintain battery model definitions. New entries remain local drafts until connected to the manufacturer service.", <><div className="mm-toolbar"><span>{models.length} battery model records</span><button type="button" className="mm-primary" onClick={() => setShowModelForm(value => !value)}>{showModelForm ? "Close form" : "+ Add battery model"}</button></div>{showModelForm && <form className="mm-form" onSubmit={createModel}><label>Model name<input value={modelForm.name} onChange={event => setModelForm(value => ({ ...value, name: event.target.value }))} required placeholder="e.g. Urban LFP 72/45"/></label><label>Model reference<input value={modelForm.code} onChange={event => setModelForm(value => ({ ...value, code: event.target.value }))} required placeholder="e.g. BAT-LFP-72-45"/></label><label>Chemistry<select value={modelForm.chemistry} onChange={event => setModelForm(value => ({ ...value, chemistry: event.target.value }))}><option>LFP</option><option>NMC</option><option>NCA</option><option>LTO</option><option>Other / not specified</option></select></label><label>Nominal voltage<input value={modelForm.voltage} onChange={event => setModelForm(value => ({ ...value, voltage: event.target.value }))} placeholder="e.g. 72 V"/></label><label>Capacity<input value={modelForm.capacity} onChange={event => setModelForm(value => ({ ...value, capacity: event.target.value }))} placeholder="e.g. 45 Ah"/></label><label>Energy rating<input value={modelForm.energy} onChange={event => setModelForm(value => ({ ...value, energy: event.target.value }))} placeholder="e.g. 3.24 kWh"/></label><button className="mm-primary">Save battery model draft</button></form>}{table(["Model reference", "Battery model", "Chemistry", "Voltage", "Capacity", "Energy", "Status"], models.map(model => [<b>{model.code}</b>, model.name, model.chemistry, model.voltage, model.capacity, model.energy, status(model.status)]))}</>)}</div>}
    {activeTab === "Serial number registry" && <div className="mm-section-stack">{panel("PACK TRACEABILITY", "Serial number registry", "Register unique battery pack identifiers and associate each pack with a model and production batch.", <><div className="mm-toolbar"><span>{serials.length} serial records</span><button type="button" className="mm-primary" onClick={() => setShowSerialForm(value => !value)}>{showSerialForm ? "Close form" : "+ Register battery serial"}</button></div>{showSerialForm && <form className="mm-form" onSubmit={createSerial}><label>Battery serial number<input value={serialForm.serial} onChange={event => setSerialForm(value => ({ ...value, serial: event.target.value }))} required placeholder="e.g. MIBAT-KE-260004"/></label><label>Battery model<select value={serialForm.model} onChange={event => setSerialForm(value => ({ ...value, model: event.target.value }))}>{models.map(model => <option key={model.code}>{model.name}</option>)}</select></label><label>Production batch reference<input value={serialForm.batch} onChange={event => setSerialForm(value => ({ ...value, batch: event.target.value }))} required placeholder="e.g. BATT-026-03"/></label><button className="mm-primary">Register serial locally</button></form>}{table(["Serial number", "Battery model", "Production batch", "Current state", "Registered"], serials.map(item => [<b>{item.serial}</b>, item.model, item.batch, status(item.state), item.date]))}</>)}</div>}
    {activeTab === "Production batches" && <div className="mm-section-stack">{panel("FACTORY OPERATIONS", "Production batches", "Track cell-lot intake, pack assembly, planned output and batch release. Figures are illustrative planning records.", table(["Batch reference", "Battery model", "Planned packs", "Completed", "Target date", "Status"], [["BATT-026-01", "Urban LFP 72/45", 180, 126, "18 Dec 2026", status("In progress")], ["BATT-026-02", "Cargo NMC 96/60", 100, 34, "22 Dec 2026", status("In progress")], ["BATT-025-12", "Compact LFP 60/40", 90, 90, "Completed", status("Completed")]]))}</div>}
    {activeTab === "Quality & testing" && <div className="mm-section-stack">{panel("QUALITY ASSURANCE", "Quality & testing", "Inspection and test gates for incoming cells, assembled packs and finished battery systems.", <div className="mm-check-list">{[["Incoming cell inspection", "Supplier lot identity, dimensions, appearance and incoming test evidence"], ["Cell grading and matching", "Capacity, internal resistance and consistency checks"], ["Pack assembly inspection", "Busbars, welds, insulation, enclosure and fastener checks"], ["BMS configuration and verification", "Firmware version, protection thresholds, sensing and communications"], ["Electrical safety and performance", "Voltage, capacity, insulation resistance and protection tests"], ["Thermal and environmental assessment", "Temperature monitoring and applicable environmental test evidence"], ["End-of-line release", "Traceable test results and authorised quality sign-off"]].map(([title, description]) => <label key={title}><input type="checkbox" onChange={() => setNotice(`${title}: local checklist state changed. No official quality record was submitted.`)}/><span><b>{title}</b><small>{description}</small></span></label>)}</div>)}</div>}
    {activeTab === "Certifications" && <div className="mm-section-stack">{panel("CERTIFICATION REGISTER", "Certifications & test evidence", "Record applicable certification references, issuing bodies, scope, validity and supporting reports. Applicability depends on the product, market and governing requirements.", table(["Reference", "Standard / scheme", "Battery scope", "Issuer / lab", "Evidence state"], [["CERT-BAT-026-01", "UN 38.3 test summary", "Urban LFP 72/45", "Not recorded", status("Required")], ["CERT-BAT-026-02", "IEC 62619 assessment", "Industrial battery variant", "Not recorded", status("Pending review")], ["CERT-BAT-026-03", "Transport test documentation", "Cargo NMC 96/60", "Not uploaded", status("Required")]]))}</div>}
    {activeTab === "Battery passports" && <div className="mm-section-stack">{panel("BATTERY IDENTITY & LIFECYCLE", "Battery passport register", "Prepare structured battery identity and lifecycle records. A local demonstration entry is not a legally compliant or digitally verifiable battery passport.", <><div className="mm-spec-intro"><div><b>Passport data domains</b><p>Unique product identity, manufacturer details, chemistry and composition, performance, durability, carbon-footprint information, recycled content, due diligence and lifecycle events where applicable.</p></div><button type="button" onClick={() => setNotice("Passport preparation checklist opened in local demo mode. No passport has been issued.")}>Prepare passport checklist</button></div>{table(["Pack serial", "Model", "Identity data", "Lifecycle data", "Passport state"], [["MIBAT-KE-260001", "Urban LFP 72/45", "Partial", "Not recorded", status("Draft")], ["MIBAT-KE-260002", "Urban LFP 72/45", "Partial", "Not recorded", status("Draft")], ["MIBAT-KE-260003", "Cargo NMC 96/60", "Pending", "Not recorded", status("Not supplied")]])}</>)}</div>}
    {activeTab === "Warranty & returns" && <div className="mm-section-stack">{panel("AFTER-SALES", "Warranty & returns", "Review battery defects, diagnosis, replacement decisions and returned-pack inspection. These are fictional examples, not customer claims.", table(["Case reference", "Battery model", "Issue category", "Opened", "Status"], [["BTW-26081", "Urban LFP 72/45", "Capacity degradation", "08 Dec 2026", status("Under review")], ["BTW-26077", "Cargo NMC 96/60", "BMS communication", "06 Dec 2026", status("Parts required")], ["BTW-26063", "Compact LFP 60/40", "Enclosure damage", "02 Dec 2026", status("Resolved")]]))}</div>}
    {activeTab === "Safety incidents" && <div className="mm-section-stack">{panel("PRODUCT SAFETY & FIELD ACTIONS", "Safety incidents", "Maintain traceable reports, affected serial ranges, risk assessments, containment and corrective actions. Demo entries are not actual incident or recall notices.", table(["Incident reference", "Issue", "Affected model / range", "Review date", "Status"], [["BAT-SAF-26012", "Thermal event investigation", "Urban LFP 72/45 · sample range", "15 Dec 2026", status("Investigation")], ["BAT-SAF-26008", "BMS protection review", "Cargo NMC 96/60", "12 Dec 2026", status("Monitoring")]]))}</div>}
    {activeTab === "Analytics" && <div className="mm-section-stack">{panel("BATTERY MANUFACTURING INTELLIGENCE", "Analytics", "Illustrative indicators only. Connect verified production, test, traceability and warranty data before using these figures for operational decisions.", <div className="mm-analytics-grid"><article><span>Planned pack output</span><b>370</b><small>Units across sample batches</small></article><article><span>Batch completion</span><b>68%</b><small>Illustrative progress</small></article><article><span>First-pass test yield</span><b>94%</b><small>Sample inspection data</small></article><article><span>Warranty resolution</span><b>5.1 days</b><small>Illustrative average</small></article></div>)}</div>}
    {activeTab === "Organisation settings" && <div className="mm-section-stack">{panel("ORGANISATION PROFILE", "Organisation settings", "Manage the battery manufacturer's profile and operational preferences for this workspace.", <form className="mm-form" onSubmit={event => { event.preventDefault(); setNotice("Organisation settings saved in local demo mode only."); }}><label>Organisation name<input defaultValue="MotoInterop Demonstration Battery Manufacturer"/></label><label>Country / market<input defaultValue="Kenya"/></label><label>Primary contact<input placeholder="Contact person"/></label><label>Business email<input type="email" placeholder="name@manufacturer.example"/></label><label>Default reporting currency<select defaultValue="KES"><option>KES</option><option>USD</option><option>EUR</option></select></label><button className="mm-primary">Save local settings</button></form>)}</div>}
    <div className="mm-footnote">All sample battery models, serials, batches, tests, certifications and lifecycle metrics are illustrative local demonstration data. They are not persisted to Django, do not establish compliance or certification, and must not be treated as verified product-safety evidence or issued battery passports.</div>
  </section>;
}


function BatterySupplierWorkspace({ workspace }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [notice, setNotice] = useState("Battery supplier workspace · demonstration data is stored locally in this browser session.");
  const [showProcurementForm, setShowProcurementForm] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [procurementForm, setProcurementForm] = useState({ supplier: "", item: "", quantity: "", expected: "" });
  const [orderForm, setOrderForm] = useState({ customer: "", model: "Urban LFP 72/45", quantity: "", destination: "" });
  const [procurements, setProcurements] = useState([
    { ref: "PO-26041", supplier: "East Africa Cell Materials", item: "LFP cell lot · 3.2 V", quantity: "2,400 cells", expected: "18 Dec 2026", status: "Awaiting delivery" },
    { ref: "PO-26038", supplier: "Nairobi Battery Components", item: "BMS units · 72 V", quantity: "180 units", expected: "16 Dec 2026", status: "In transit" },
  ]);
  const [inventory, setInventory] = useState([
    { sku: "BAT-LFP-72-45", name: "Urban LFP 72/45", batch: "BATT-026-01", available: 126, reserved: 24, location: "Nairobi warehouse", status: "Available" },
    { sku: "BAT-NMC-96-60", name: "Cargo NMC 96/60", batch: "BATT-026-02", available: 34, reserved: 12, location: "Mombasa depot", status: "Low stock" },
    { sku: "BAT-LFP-60-40", name: "Compact LFP 60/40", batch: "BATT-025-12", available: 90, reserved: 0, location: "Nairobi warehouse", status: "Available" },
  ]);
  const [orders, setOrders] = useState([
    { ref: "SO-26081", customer: "Nairobi Central Dealer", model: "Urban LFP 72/45", quantity: 24, destination: "Nairobi", status: "Allocated" },
    { ref: "SO-26077", customer: "Coast Mobility Centre", model: "Cargo NMC 96/60", quantity: 12, destination: "Mombasa", status: "Preparing" },
    { ref: "SO-26063", customer: "Lake Region E-Mobility", model: "Compact LFP 60/40", quantity: 8, destination: "Kisumu", status: "Dispatched" },
  ]);
  const tabs = ["Overview", "Procurement", "Supplier directory", "Inventory", "Batch traceability", "Supply orders", "Distribution", "Returns & inspections", "Analytics", "Organisation settings"];
  const totalAvailable = inventory.reduce((sum, item) => sum + item.available, 0);
  const panel = (kicker, title, description, content) => (
    <section className="mm-panel"><div className="mm-panel-heading"><div><span className="mm-overline">{kicker}</span><h2>{title}</h2><p>{description}</p></div></div>{content}</section>
  );
  const table = (headers, rows) => (
    <div className="mm-table-wrap"><table className="mm-table"><thead><tr>{headers.map(header => <th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>
  );
  const status = value => <span className={`mm-status ${value.toLowerCase().replaceAll(" ", "-")}`}>{value}</span>;
  const createProcurement = event => {
    event.preventDefault();
    if (!procurementForm.supplier.trim() || !procurementForm.item.trim() || !procurementForm.quantity.trim()) { setNotice("Enter the supplier, item and quantity before creating a procurement record."); return; }
    setProcurements(current => [{ ref: `PO-26${String(42 + current.length).padStart(3, "0")}`, ...procurementForm, status: "Draft" }, ...current]);
    setProcurementForm({ supplier: "", item: "", quantity: "", expected: "" });
    setShowProcurementForm(false);
    setNotice("Procurement draft created locally. It has not been transmitted to a supplier.");
  };
  const createOrder = event => {
    event.preventDefault();
    if (!orderForm.customer.trim() || !orderForm.quantity || !orderForm.destination.trim()) { setNotice("Complete the customer, quantity and destination fields."); return; }
    setOrders(current => [{ ref: `SO-26${String(82 + current.length).padStart(3, "0")}`, ...orderForm, quantity: Number(orderForm.quantity), status: "Draft" }, ...current]);
    setOrderForm({ customer: "", model: "Urban LFP 72/45", quantity: "", destination: "" });
    setShowOrderForm(false);
    setNotice("Supply order draft created locally. No inventory has been reserved or dispatched.");
  };
  return <section className="eco-page eco-detail mm-workspace bs-workspace">
    <div className="eco-breadcrumb"><Link to="/ecosystem">Ecosystem directory</Link><span>/</span><span>{workspace.division}</span><span>/</span><b>{workspace.name}</b></div>
    <div className="eco-workspace-switch"><label><span>SWITCH WORKSPACE</span><select value={`/ecosystem/${workspace.slug}`} onChange={event => window.location.assign(event.target.value)}><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(item => <option key={item.id} value={`/ecosystem/${item.slug}`}>{item.id} — {item.name}</option>)}</select></label></div>
    <div className="eco-detail-hero mm-manufacturer-hero"><div><span className="eco-kicker">{workspace.id} · BATTERY ECOSYSTEM</span><h1>Battery Supplier</h1><p>Manage battery procurement, supplier relationships, stock, batch traceability, supply orders, distribution and returns.</p><span className="eco-demo-label">LOCAL DEMONSTRATION WORKSPACE</span></div><div className="eco-detail-art"><img src="/images/assets/Exploded Electric Battery Pack Assembly.png" alt="Battery pack components" onError={event => { event.currentTarget.style.display = "none"; }}/></div></div>
    <nav className="mm-manufacturer-tabs bs-tabs" aria-label="Battery supplier navigation">{tabs.map(tab => <button type="button" key={tab} className={activeTab === tab ? "active" : ""} aria-current={activeTab === tab ? "page" : undefined} onClick={() => setActiveTab(tab)}>{tab}</button>)}</nav>
    {notice && <div className="mm-notice" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">×</button></div>}
    {activeTab === "Overview" && <div className="mm-section-stack">
      <div className="mm-metrics"><article><span>Battery SKUs</span><b>{inventory.length}</b><small>Sample catalogue items</small></article><article><span>Available packs</span><b>{totalAvailable}</b><small>Across sample locations</small></article><article><span>Open supply orders</span><b>{orders.filter(order => order.status !== "Dispatched").length}</b><small>Illustrative order pipeline</small></article><article><span>Procurement records</span><b>{procurements.length}</b><small>Local purchase records</small></article></div>
      <div className="mm-two-column">{panel("SUPPLY CHAIN", "Supplier operations", "Manage incoming materials and outgoing battery supply.", <div className="mm-activity-list">{[["Procurement", "Purchase orders and expected deliveries"], ["Supplier directory", "Supplier records and qualification status"], ["Inventory", "Available, reserved and low-stock battery packs"], ["Batch traceability", "Link battery batches to source and destination records"]].map(([title, description]) => <div key={title}><b>{title}</b><span>{description}</span><button type="button" onClick={() => setActiveTab(title)}>Open →</button></div>)}</div>)}{panel("FULFILMENT & RETURNS", "Order lifecycle", "Follow customer orders through allocation, dispatch and return inspection.", <div className="mm-activity-list">{[["Supply orders", "Customer orders and fulfilment status"], ["Distribution", "Warehouse, dealer and delivery movements"], ["Returns & inspections", "Returned packs, inspection findings and disposition"]].map(([title, description]) => <div key={title}><b>{title}</b><span>{description}</span><button type="button" onClick={() => setActiveTab(title)}>Open →</button></div>)}</div>)}</div>
    </div>}
    {activeTab === "Procurement" && <div className="mm-section-stack">{panel("INBOUND SUPPLY", "Procurement register", "Create local purchase-order drafts and monitor expected component deliveries.", <><div className="mm-toolbar"><span>{procurements.length} procurement records</span><button type="button" className="mm-primary" onClick={() => setShowProcurementForm(value => !value)}>{showProcurementForm ? "Close form" : "+ New procurement"}</button></div>{showProcurementForm && <form className="mm-form" onSubmit={createProcurement}><label>Supplier<input value={procurementForm.supplier} onChange={event => setProcurementForm(value => ({ ...value, supplier: event.target.value }))} required placeholder="Supplier organisation"/></label><label>Item / material<input value={procurementForm.item} onChange={event => setProcurementForm(value => ({ ...value, item: event.target.value }))} required placeholder="e.g. LFP cells, BMS units"/></label><label>Quantity<input value={procurementForm.quantity} onChange={event => setProcurementForm(value => ({ ...value, quantity: event.target.value }))} required placeholder="e.g. 500 units"/></label><label>Expected delivery<input type="date" value={procurementForm.expected} onChange={event => setProcurementForm(value => ({ ...value, expected: event.target.value }))}/></label><button className="mm-primary">Save procurement draft</button></form>}{table(["Reference", "Supplier", "Item", "Quantity", "Expected delivery", "Status"], procurements.map(item => [<b>{item.ref}</b>, item.supplier, item.item, item.quantity, item.expected || "Not set", status(item.status)]))}</>)}</div>}
    {activeTab === "Supplier directory" && <div className="mm-section-stack">{panel("SUPPLIER RELATIONSHIPS", "Supplier directory", "Maintain supplier contacts, material categories and onboarding status. Sample organisations are illustrative.", table(["Supplier", "Supply category", "Location", "Qualification", "Relationship"], [["East Africa Cell Materials", "Battery cells", "Nairobi, Kenya", status("Under review"), status("Active")], ["Nairobi Battery Components", "BMS and electronics", "Nairobi, Kenya", status("Verified"), status("Active")], ["Coastal Enclosures Ltd", "Pack enclosures", "Mombasa, Kenya", status("Pending"), status("Onboarding")], ["Regional Connectors Supply", "Connectors and harnesses", "Nakuru, Kenya", status("Verified"), status("Active")]]))}</div>}
    {activeTab === "Inventory" && <div className="mm-section-stack">{panel("WAREHOUSE CONTROL", "Battery inventory", "Review stock by SKU, production batch and storage location. Sample quantities are not live warehouse data.", table(["SKU", "Battery model", "Batch", "Available", "Reserved", "Location", "Stock state"], inventory.map(item => [<b>{item.sku}</b>, item.name, item.batch, item.available, item.reserved, item.location, status(item.status)])))} </div>}
    {activeTab === "Batch traceability" && <div className="mm-section-stack">{panel("CHAIN OF CUSTODY", "Batch traceability", "Track source, receipt, storage, allocation and destination for each battery batch. Complete traceability requires verified source records and accountable event history.", table(["Batch reference", "Battery model", "Source supplier", "Received", "Current location", "Traceability"], [["BATT-026-01", "Urban LFP 72/45", "East Africa Cell Materials", "10 Dec 2026", "Nairobi warehouse", status("Partial")], ["BATT-026-02", "Cargo NMC 96/60", "Nairobi Battery Components", "11 Dec 2026", "Mombasa depot", status("Under review")], ["BATT-025-12", "Compact LFP 60/40", "East Africa Cell Materials", "28 Nov 2026", "Nairobi warehouse", status("Recorded")]]))}</div>}
    {activeTab === "Supply orders" && <div className="mm-section-stack">{panel("CUSTOMER FULFILMENT", "Supply orders", "Create local order drafts and review allocation and dispatch status. Creating a draft does not reserve stock or commit a delivery.", <><div className="mm-toolbar"><span>{orders.length} supply orders</span><button type="button" className="mm-primary" onClick={() => setShowOrderForm(value => !value)}>{showOrderForm ? "Close form" : "+ Create supply order"}</button></div>{showOrderForm && <form className="mm-form" onSubmit={createOrder}><label>Customer / organisation<input value={orderForm.customer} onChange={event => setOrderForm(value => ({ ...value, customer: event.target.value }))} required placeholder="Dealer or customer"/></label><label>Battery model<select value={orderForm.model} onChange={event => setOrderForm(value => ({ ...value, model: event.target.value }))}><option>Urban LFP 72/45</option><option>Cargo NMC 96/60</option><option>Compact LFP 60/40</option></select></label><label>Quantity<input type="number" min="1" value={orderForm.quantity} onChange={event => setOrderForm(value => ({ ...value, quantity: event.target.value }))} required/></label><label>Destination<input value={orderForm.destination} onChange={event => setOrderForm(value => ({ ...value, destination: event.target.value }))} required placeholder="Town / delivery point"/></label><button className="mm-primary">Save supply order draft</button></form>}{table(["Order", "Customer", "Battery model", "Quantity", "Destination", "Status"], orders.map(order => [<b>{order.ref}</b>, order.customer, order.model, order.quantity, order.destination, status(order.status)]))}</>)}</div>}
    {activeTab === "Distribution" && <div className="mm-section-stack">{panel("OUTBOUND LOGISTICS", "Distribution network", "Review sample stock movements and dealer or depot allocations.", table(["Movement", "Origin", "Destination", "Battery model", "Quantity", "Status"], [["MOV-26041", "Nairobi warehouse", "Nairobi Central Dealer", "Urban LFP 72/45", 24, status("Allocated")], ["MOV-26038", "Nairobi warehouse", "Mombasa depot", "Cargo NMC 96/60", 12, status("In transit")], ["MOV-26032", "Nairobi warehouse", "Lake Region E-Mobility", "Compact LFP 60/40", 8, status("Delivered")]]))}</div>}
    {activeTab === "Returns & inspections" && <div className="mm-section-stack">{panel("REVERSE LOGISTICS", "Returns & inspections", "Record returned battery packs, inspection outcomes and disposition. Safety-critical decisions require competent review and documented evidence.", table(["Return reference", "Pack serial", "Reason", "Inspection", "Disposition", "Status"], [["RET-26018", "MIBAT-KE-260002", "Capacity concern", "Pending test", "Quarantine pending review", status("Under inspection")], ["RET-26014", "MIBAT-KE-259814", "Transit damage", "Enclosure check", "Supplier assessment", status("Awaiting review")], ["RET-26009", "MIBAT-KE-259770", "Customer return", "No fault recorded", "Restock subject to approval", status("Completed")]]))}</div>}
    {activeTab === "Analytics" && <div className="mm-section-stack">{panel("SUPPLY CHAIN INTELLIGENCE", "Analytics", "Illustrative indicators only. Connect verified procurement, inventory, fulfilment and return records before using these figures for operational decisions.", <div className="mm-analytics-grid"><article><span>Available battery packs</span><b>{totalAvailable}</b><small>Sample inventory</small></article><article><span>Open supply orders</span><b>{orders.filter(order => order.status !== "Dispatched").length}</b><small>Local order pipeline</small></article><article><span>Procurement records</span><b>{procurements.length}</b><small>Sample purchase register</small></article><article><span>Low-stock SKUs</span><b>{inventory.filter(item => item.status === "Low stock").length}</b><small>Sample stock flags</small></article></div>)}</div>}
    {activeTab === "Organisation settings" && <div className="mm-section-stack">{panel("ORGANISATION PROFILE", "Organisation settings", "Manage the battery supplier profile and operational preferences for this workspace.", <form className="mm-form" onSubmit={event => { event.preventDefault(); setNotice("Organisation settings saved in local demo mode only."); }}><label>Organisation name<input defaultValue="MotoInterop Demonstration Battery Supplier"/></label><label>Country / market<input defaultValue="Kenya"/></label><label>Primary contact<input placeholder="Contact person"/></label><label>Business email<input type="email" placeholder="name@supplier.example"/></label><label>Default reporting currency<select defaultValue="KES"><option>KES</option><option>USD</option><option>EUR</option></select></label><button className="mm-primary">Save local settings</button></form>)}</div>}
    <div className="mm-footnote">All suppliers, procurement records, stock levels, batch movements, orders and returns are illustrative local demonstration data. They are not connected to live inventory, supplier systems, payment services or Django APIs.</div>
  </section>;
}


function BatteryLeasingWorkspace({ workspace }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [notice, setNotice] = useState("Battery leasing workspace · demonstration data is stored locally in this screen only.");
  const [showLeaseForm, setShowLeaseForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [leaseForm, setLeaseForm] = useState({ customer: "", product: "Urban LFP 72/45", term: "12 months", monthly: "4500", deposit: "5000", start: "" });
  const [productForm, setProductForm] = useState({ name: "", code: "", fee: "", deposit: "", term: "" });
  const [products, setProducts] = useState([
    { code: "LEASE-URB-72", name: "Urban LFP 72/45", fee: 4500, deposit: 5000, term: "12 months", status: "Available" },
    { code: "LEASE-CARGO-96", name: "Cargo NMC 96/60", fee: 6800, deposit: 8000, term: "12 months", status: "Available" },
    { code: "LEASE-COMPACT-60", name: "Compact LFP 60/40", fee: 3600, deposit: 4000, term: "6 months", status: "Available" },
  ]);
  const [leases, setLeases] = useState([
    { ref: "LSE-26081", customer: "Nairobi Central Mobility", product: "Urban LFP 72/45", term: "12 months", monthly: 4500, start: "01 Nov 2026", due: "01 Dec 2026", status: "Active" },
    { ref: "LSE-26077", customer: "Coast Delivery Services", product: "Cargo NMC 96/60", term: "12 months", monthly: 6800, start: "15 Oct 2026", due: "15 Dec 2026", status: "Payment due" },
    { ref: "LSE-26063", customer: "Kisumu E-Riders Co-op", product: "Compact LFP 60/40", term: "6 months", monthly: 3600, start: "01 Sep 2026", due: "01 Dec 2026", status: "Active" },
  ]);
  const [allocations, setAllocations] = useState([
    { ref: "ALC-1042", lease: "LSE-26081", serial: "MIBAT-KE-260001", station: "Nairobi Central", date: "01 Nov 2026", status: "Assigned" },
    { ref: "ALC-1038", lease: "LSE-26077", serial: "MIBAT-KE-259814", station: "Mombasa Depot", date: "15 Oct 2026", status: "Assigned" },
    { ref: "ALC-1026", lease: "LSE-26063", serial: "MIBAT-KE-259770", station: "Kisumu Hub", date: "01 Sep 2026", status: "Assigned" },
  ]);
  const [billing, setBilling] = useState([
    { ref: "INV-261201", lease: "LSE-26081", period: "Dec 2026", amount: 4500, due: "05 Dec 2026", status: "Paid" },
    { ref: "INV-261202", lease: "LSE-26077", period: "Dec 2026", amount: 6800, due: "15 Dec 2026", status: "Overdue" },
    { ref: "INV-261203", lease: "LSE-26063", period: "Dec 2026", amount: 3600, due: "05 Dec 2026", status: "Paid" },
  ]);
  const tabs = ["Overview", "Lease products", "Lease portfolio", "Battery allocations", "Subscriptions", "Billing & payments", "Usage & tariffs", "Returns & inspections", "Analytics", "Organisation settings"];
  const panel = (kicker, title, description, content) => <section className="mm-panel"><div className="mm-panel-heading"><div><span className="mm-overline">{kicker}</span><h2>{title}</h2><p>{description}</p></div></div>{content}</section>;
  const table = (headers, rows) => <div className="mm-table-wrap"><table className="mm-table"><thead><tr>{headers.map(header => <th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>;
  const status = value => <span className={`mm-status ${value.toLowerCase().replaceAll(" ", "-")}`}>{value}</span>;
  const money = value => `KES ${Number(value).toLocaleString("en-KE")}`;
  const activeCount = leases.filter(lease => lease.status !== "Closed").length;
  const monthlyRevenue = leases.filter(lease => lease.status !== "Closed").reduce((sum, lease) => sum + Number(lease.monthly), 0);
  const createLease = event => {
    event.preventDefault();
    const product = products.find(item => item.name === leaseForm.product);
    const nextRef = `LSE-${26082 + leases.length - 3}`;
    setLeases(current => [{ ref: nextRef, customer: leaseForm.customer.trim(), product: leaseForm.product, term: leaseForm.term, monthly: Number(leaseForm.monthly || product?.fee || 0), start: leaseForm.start || "Not scheduled", due: "To be scheduled", status: "Pending activation" }, ...current]);
    setNotice(`${nextRef} created as a local lease draft. No contract, payment or battery allocation was executed.`);
    setShowLeaseForm(false);
    setActiveTab("Lease portfolio");
    setLeaseForm({ customer: "", product: products[0]?.name || "", term: "12 months", monthly: String(products[0]?.fee || 4500), deposit: String(products[0]?.deposit || 5000), start: "" });
  };
  const createProduct = event => {
    event.preventDefault();
    const code = productForm.code.trim().toUpperCase();
    if (products.some(product => product.code === code)) { setNotice("That lease product reference already exists."); return; }
    setProducts(current => [{ ...productForm, code, name: productForm.name.trim(), fee: Number(productForm.fee), deposit: Number(productForm.deposit), term: productForm.term, status: "Available" }, ...current]);
    setProductForm({ name: "", code: "", fee: "", deposit: "", term: "" });
    setShowProductForm(false);
    setNotice("Lease product saved locally. It has not been published to customers.");
  };
  return <section className="eco-page eco-detail mm-workspace">
    <div className="eco-breadcrumb"><Link to="/ecosystem">Ecosystem directory</Link><span>/</span><span>{workspace.division}</span><span>/</span><b>{workspace.name}</b></div>
    <div className="eco-workspace-switch"><label><span>SWITCH WORKSPACE</span><select value={`/ecosystem/${workspace.slug}`} onChange={event => window.location.assign(event.target.value)}><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(item => <option key={item.id} value={`/ecosystem/${item.slug}`}>{item.id} — {item.name}</option>)}</select></label></div>
    <div className="eco-detail-hero mm-manufacturer-hero"><div><span className="eco-kicker">{workspace.id} · BATTERY ECOSYSTEM</span><h1>Battery Leasing Company</h1><p>Manage battery lease products, customer subscriptions, pack allocations, recurring billing, usage charges, returns and battery condition inspections.</p><span className="eco-demo-label">LOCAL DEMONSTRATION WORKSPACE</span></div><div className="eco-detail-art"><img src="/images/assets/Exploded Electric Battery Pack Assembly.png" alt="Electric motorcycle battery pack" onError={event => { event.currentTarget.src = "/images/assets/Electric Mobility Charging Ecosystem.png"; event.currentTarget.onerror = null; }}/></div></div>
    <nav className="mm-manufacturer-tabs" aria-label="Battery leasing navigation">{tabs.map(tab => <button type="button" key={tab} className={activeTab === tab ? "active" : ""} aria-current={activeTab === tab ? "page" : undefined} onClick={() => setActiveTab(tab)}>{tab}</button>)}</nav>
    {notice && <div className="mm-notice" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">×</button></div>}
    {activeTab === "Overview" && <div className="mm-section-stack"><div className="mm-metrics"><article><span>Lease products</span><b>{products.length}</b><small>Local product catalogue</small></article><article><span>Active lease accounts</span><b>{activeCount}</b><small>Includes pending activation</small></article><article><span>Allocated battery packs</span><b>{allocations.length}</b><small>Illustrative allocation register</small></article><article><span>Monthly recurring value</span><b>{money(monthlyRevenue)}</b><small>Based on local lease records</small></article></div><div className="mm-two-column">{panel("LEASE OPERATIONS", "Portfolio management", "Move from customer onboarding to battery assignment and active lease servicing.", <div className="mm-activity-list">{[["Lease products", "Configure battery plans, deposits, terms and monthly fees"],["Lease portfolio", "Review customer agreements, status and renewal dates"],["Battery allocations", "Track pack serials, customer assignments and locations"],["Subscriptions", "Monitor activation, renewals, pauses and cancellations"]].map(([title, description]) => <div key={title}><b>{title}</b><span>{description}</span><button type="button" onClick={() => setActiveTab(title)}>Open →</button></div>)}</div>)}{panel("REVENUE & ASSET RETURNS", "Billing and lifecycle", "Keep recurring charges, usage tariffs and returned battery inspections visible.", <div className="mm-activity-list">{[["Billing & payments", "Review invoices, payment status and outstanding balances"],["Usage & tariffs", "Review usage-based charges and tariff rules"],["Returns & inspections", "Manage off-hire returns, condition checks and disposition"],["Analytics", "Monitor utilisation, revenue and portfolio performance"]].map(([title, description]) => <div key={title}><b>{title}</b><span>{description}</span><button type="button" onClick={() => setActiveTab(title)}>Open →</button></div>)}</div>)}</div></div>}
    {activeTab === "Lease products" && <div className="mm-section-stack">{panel("COMMERCIAL CATALOGUE", "Lease products", "Define the battery plans offered to customers. Prices and terms shown are sample values, not published offers.", <><div className="mm-toolbar"><span>{products.length} lease products</span><button type="button" className="mm-primary" onClick={() => setShowProductForm(value => !value)}>{showProductForm ? "Close form" : "+ Add lease product"}</button></div>{showProductForm && <form className="mm-form" onSubmit={createProduct}><label>Product name<input required value={productForm.name} onChange={event => setProductForm(value => ({ ...value, name: event.target.value }))} placeholder="e.g. Commuter LFP plan"/></label><label>Product reference<input required value={productForm.code} onChange={event => setProductForm(value => ({ ...value, code: event.target.value }))} placeholder="e.g. LEASE-COMM-01"/></label><label>Monthly fee (KES)<input required type="number" min="0" value={productForm.fee} onChange={event => setProductForm(value => ({ ...value, fee: event.target.value }))}/></label><label>Security deposit (KES)<input required type="number" min="0" value={productForm.deposit} onChange={event => setProductForm(value => ({ ...value, deposit: event.target.value }))}/></label><label>Standard term<input required value={productForm.term} onChange={event => setProductForm(value => ({ ...value, term: event.target.value }))} placeholder="e.g. 12 months"/></label><button className="mm-primary">Save lease product</button></form>}{table(["Reference", "Battery plan", "Monthly fee", "Deposit", "Term", "Status"], products.map(item => [<b>{item.code}</b>, item.name, money(item.fee), money(item.deposit), item.term, status(item.status)]))}</>)}</div>}
    {activeTab === "Lease portfolio" && <div className="mm-section-stack">{panel("CUSTOMER AGREEMENTS", "Lease portfolio", "Review lease accounts and their activation, payment and contract lifecycle state.", <><div className="mm-toolbar"><span>{leases.length} lease records</span><button type="button" className="mm-primary" onClick={() => setShowLeaseForm(value => !value)}>{showLeaseForm ? "Close form" : "+ Create lease draft"}</button></div>{showLeaseForm && <form className="mm-form" onSubmit={createLease}><label>Customer / organisation<input required value={leaseForm.customer} onChange={event => setLeaseForm(value => ({ ...value, customer: event.target.value }))} placeholder="Customer or fleet name"/></label><label>Battery plan<select value={leaseForm.product} onChange={event => { const product = products.find(item => item.name === event.target.value); setLeaseForm(value => ({ ...value, product: event.target.value, monthly: String(product?.fee || ""), deposit: String(product?.deposit || "") })); }}>{products.map(item => <option key={item.code}>{item.name}</option>)}</select></label><label>Lease term<select value={leaseForm.term} onChange={event => setLeaseForm(value => ({ ...value, term: event.target.value }))}><option>6 months</option><option>12 months</option><option>18 months</option><option>24 months</option><option>Flexible / rolling</option></select></label><label>Monthly fee (KES)<input type="number" min="0" required value={leaseForm.monthly} onChange={event => setLeaseForm(value => ({ ...value, monthly: event.target.value }))}/></label><label>Security deposit (KES)<input type="number" min="0" value={leaseForm.deposit} onChange={event => setLeaseForm(value => ({ ...value, deposit: event.target.value }))}/></label><label>Proposed start date<input type="date" value={leaseForm.start} onChange={event => setLeaseForm(value => ({ ...value, start: event.target.value }))}/></label><button className="mm-primary">Save lease draft</button></form>}{table(["Lease", "Customer", "Battery plan", "Term", "Monthly fee", "Start", "Next due", "Status"], leases.map(item => [<b>{item.ref}</b>, item.customer, item.product, item.term, money(item.monthly), item.start, item.due, status(item.status)]))}</>)}</div>}
    {activeTab === "Battery allocations" && <div className="mm-section-stack">{panel("ASSET ASSIGNMENT", "Battery allocations", "Track which serialised battery pack is assigned to each lease and its operating location. Allocation records are illustrative.", table(["Allocation", "Lease", "Battery serial", "Location", "Assigned", "Status"], allocations.map(item => [<b>{item.ref}</b>, item.lease, item.serial, item.station, item.date, status(item.status)])))}</div>}
    {activeTab === "Subscriptions" && <div className="mm-section-stack">{panel("RECURRING SERVICE", "Subscriptions", "Monitor subscription lifecycle events and customer plan changes. No live billing schedule is connected.", table(["Subscription", "Lease", "Customer", "Plan", "Renewal", "Status"], leases.map((item, index) => [`SUB-${26081 + index}`, item.ref, item.customer, item.term, item.due, status(item.status === "Closed" ? "Cancelled" : item.status)])))}</div>}
    {activeTab === "Billing & payments" && <div className="mm-section-stack">{panel("REVENUE OPERATIONS", "Billing & payments", "Review sample recurring invoices and payment status. No payment has been requested or processed.", <><div className="mm-metrics"><article><span>Invoices</span><b>{billing.length}</b><small>Local invoice register</small></article><article><span>Paid</span><b>{billing.filter(item => item.status === "Paid").length}</b><small>Sample records</small></article><article><span>Outstanding</span><b>{money(billing.filter(item => item.status !== "Paid").reduce((sum, item) => sum + item.amount, 0))}</b><small>Not a live receivable</small></article><article><span>Monthly lease value</span><b>{money(monthlyRevenue)}</b><small>Current local portfolio</small></article></div>{table(["Invoice", "Lease", "Billing period", "Amount", "Due date", "Status", "Action"], billing.map(item => [<b>{item.ref}</b>, item.lease, item.period, money(item.amount), item.due, status(item.status), item.status === "Paid" ? "—" : <button type="button" onClick={() => { setBilling(current => current.map(row => row.ref === item.ref ? { ...row, status: "Paid" } : row)); setNotice(`${item.ref} marked paid in local demo data only. No payment was received.`); }}>Mark paid</button>]))}</>)}</div>}
    {activeTab === "Usage & tariffs" && <div className="mm-section-stack">{panel("USAGE METERING", "Usage & tariffs", "Illustrative tariff structure for battery energy or swap usage. Actual billing rules must be agreed, disclosed and connected to verified meter or swap-session data.", table(["Tariff", "Charging basis", "Sample rate", "Application", "Status"], [["Standard swap usage", "Per completed swap", "KES 120", "Urban LFP plans", status("Draft")], ["Energy consumption", "Per kWh delivered", "KES 28 / kWh", "Where metering is available", status("Draft")], ["Excess usage", "Above plan allowance", "KES 15 / kWh", "Subject to contract", status("Review required")], ["Late return", "Per day after due date", "Contract-defined", "Only where disclosed", status("Not configured")]]))}</div>}
    {activeTab === "Returns & inspections" && <div className="mm-section-stack">{panel("REVERSE LOGISTICS", "Returns & inspections", "Record battery returns at lease end or termination, then document condition, safety checks and final disposition. Suspected damaged packs require controlled handling by competent personnel.", table(["Return", "Lease", "Battery serial", "Return reason", "Inspection", "Disposition", "Status"], [["RET-26018", "LSE-26081", "MIBAT-KE-260001", "Scheduled lease-end", "Pending inspection", "Quarantine until assessed", status("Awaiting return")], ["RET-26014", "LSE-26077", "MIBAT-KE-259814", "Customer reported fault", "Visual and electrical checks pending", "Technical review", status("Under inspection")], ["RET-26009", "LSE-26063", "MIBAT-KE-259770", "Plan change", "No fault recorded", "Subject to approval", status("Completed")]]))}</div>}
    {activeTab === "Analytics" && <div className="mm-section-stack">{panel("PORTFOLIO INTELLIGENCE", "Analytics", "Illustrative indicators only. Use verified contracts, billing, battery telemetry and inspection outcomes before making commercial decisions.", <div className="mm-analytics-grid"><article><span>Active lease value / month</span><b>{money(monthlyRevenue)}</b><small>Local portfolio calculation</small></article><article><span>Lease accounts</span><b>{leases.length}</b><small>Including pending activation</small></article><article><span>Battery allocations</span><b>{allocations.length}</b><small>Sample register</small></article><article><span>Payment exceptions</span><b>{billing.filter(item => item.status !== "Paid").length}</b><small>Local invoice states</small></article></div>)}</div>}
    {activeTab === "Organisation settings" && <div className="mm-section-stack">{panel("ORGANISATION PROFILE", "Organisation settings", "Manage the leasing organisation profile and operating preferences for this workspace.", <form className="mm-form" onSubmit={event => { event.preventDefault(); setNotice("Organisation settings saved in local demo mode only."); }}><label>Organisation name<input defaultValue="MotoInterop Demonstration Battery Leasing"/></label><label>Country / market<input defaultValue="Kenya"/></label><label>Primary contact<input placeholder="Contact person"/></label><label>Business email<input type="email" placeholder="leasing@example.com"/></label><label>Default currency<select defaultValue="KES"><option>KES</option><option>USD</option><option>EUR</option></select></label><label>Default billing cycle<select defaultValue="Monthly"><option>Monthly</option><option>Weekly</option><option>Custom contract cycle</option></select></label><button className="mm-primary">Save local settings</button></form>)}</div>}
    <div className="mm-footnote">All lease products, customer accounts, allocations, subscriptions, invoices, tariffs and returns are illustrative local demonstration data. This workspace is not connected to live contracts, battery telemetry, M-Pesa, payment processing, accounting systems or Django APIs.</div>
  </section>;
}


// Role-aware operational console for the remaining stakeholder workspaces.
// Each dashboard derives its navigation and workflows from its own ecosystem definition.
function StakeholderOperationsWorkspace({ workspace }) {
  const capabilityTabs = workspace.capabilities || [];
  const tabs = ["Overview", ...capabilityTabs, "Work queue", "Records", "Reports & settings"];
  const isEngineer = workspace.slug === "engineer";
  const isSwap = workspace.slug === "swap-operator";
  const seedRecords = isEngineer ? [
    {ref:"ENG-TP-001",title:"B48 Electric Motorcycle Battery Profile",capability:capabilityTabs[0],status:"Awaiting review",owner:"Engineering team",updated:"Demo record",detail:"48V nominal profile · connector and communication specifications pending."},
    {ref:"ENG-TR-001",title:"48V Battery–Controller Assessment",capability:capabilityTabs[1],status:"In progress",owner:"Technical verification",updated:"Demo record",detail:"Preliminary desk assessment · physical and load testing not performed."},
    {ref:"ENG-CE-001",title:"Voltage Compatibility Evidence",capability:capabilityTabs[2],status:"Awaiting review",owner:"Engineering team",updated:"Demo record",detail:"Both profiles declare 48V nominal · insufficient evidence for overall compatibility approval."},
    {ref:"ENG-DF-001",title:"Connector Configuration Requires Verification",capability:capabilityTabs[3],status:"New",owner:"Engineering team",updated:"Demo record",detail:"Connector pinout and CAN communication protocol have not been confirmed."}
  ] : isSwap ? [
    {ref:"SWP-ST-001",title:"Karen Station — Readiness Inspection",capability:capabilityTabs[0],status:"In progress",owner:"Station operations",updated:"Demo record",detail:"Station registered for demonstration · live telemetry is not connected."},
    {ref:"SWP-IN-001",title:"B48 Battery Inventory Review",capability:capabilityTabs[1],status:"Awaiting review",owner:"Inventory team",updated:"Demo record",detail:"Illustrative inventory entry · compatibility status must be checked before allocation."},
    {ref:"SWP-SS-001",title:"Battery Exchange Demonstration",capability:capabilityTabs[2],status:"Ready",owner:"Station operations",updated:"Demo record",detail:"Sample swap-session record · no physical battery exchange was performed."},
    {ref:"SWP-BM-001",title:"Battery B52 Inspection Hold",capability:capabilityTabs[4] || capabilityTabs[3],status:"New",owner:"Maintenance team",updated:"Demo record",detail:"Illustrative inspection hold pending condition assessment."}
  ] : capabilityTabs.map((capability, index) => ({
    ref: `${workspace.id.replace("STK-", "")}-${String(index + 1).padStart(3, "0")}`,
    title: `${capability} review`, capability, status: index === 0 ? "In progress" : index === 1 ? "Awaiting review" : "Ready",
    owner: "Workspace team", updated: "13 Dec 2026", detail:"Sample local demonstration record."
  }));
  const [activeTab, setActiveTab] = useState("Overview");
  const [records, setRecords] = useState(seedRecords);
  const [notice, setNotice] = useState(`${workspace.name} · local demonstration environment`);
  const [newRecord, setNewRecord] = useState("");
  const [recordCapability, setRecordCapability] = useState(capabilityTabs[0] || "General operations");
  const [recordAsset, setRecordAsset] = useState(isEngineer ? "B48 battery / C48 controller" : "Karen Station / B48 battery");
  const [recordStatus, setRecordStatus] = useState("Awaiting review");
  const [recordNotes, setRecordNotes] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const [showCreate, setShowCreate] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [settings, setSettings] = useState({ organisation: workspace.name, market: "Kenya", contact: "", email: "", notifications: true });
  const selectedRecords = records.filter(record => activeTab === "Overview" || capabilityTabs.includes(activeTab) ? (activeTab === "Overview" || record.capability === activeTab) : true);
  const filteredRecords = selectedRecords.filter(record => filter === "All statuses" || record.status === filter);
  const openCount = records.filter(record => record.status !== "Completed").length;
  const completedCount = records.filter(record => record.status === "Completed").length;
  const createRecord = event => {
    event.preventDefault();
    if (!newRecord.trim()) { setNotice("Enter a record name before saving."); return; }
    const next = { ref: `DEMO-${workspace.id.slice(-3)}-${String(records.length + 1).padStart(3, "0")}`, title: newRecord.trim(), capability: recordCapability, status: recordStatus, owner: "You", updated: "Just now", detail: `${recordAsset.trim() || "Asset not specified"} · ${recordNotes.trim() || "No additional notes supplied."}` };
    setRecords(current => [next, ...current]); setNewRecord(""); setRecordNotes(""); setShowCreate(false); setActiveTab("Records"); setNotice("Record created in local demo mode. It has not been sent to the backend.");
  };
  const updateStatus = (ref, status) => { setRecords(current => current.map(record => record.ref === ref ? { ...record, status, updated: "Just now" } : record)); setNotice(`${ref} updated locally to ${status}.`); };
  const saveEdit = event => { event.preventDefault(); if (!editingRecord?.title?.trim()) return; setRecords(current => current.map(record => record.ref === editingRecord.ref ? { ...editingRecord, title: editingRecord.title.trim(), updated: "Just now" } : record)); setEditingRecord(null); setNotice("Record updated locally. Backend persistence is pending integration."); };
  const deleteRecord = ref => { if (!window.confirm(`Delete ${ref} from this local demonstration workspace?`)) return; setRecords(current => current.filter(record => record.ref !== ref)); setNotice(`${ref} deleted from the local demonstration workspace.`); };
  const switcher = <div className="eco-workspace-switch"><label><span>SWITCH WORKSPACE</span><select value={`/ecosystem/${workspace.slug}`} onChange={event => window.location.assign(event.target.value)}><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(item => <option key={item.id} value={`/ecosystem/${item.slug}`}>{item.id} — {item.name}</option>)}</select></label></div>;
  const table = (items) => <div className="eco-table-wrap"><table className="eco-table"><thead><tr><th>Reference</th><th>Workflow / record</th><th>Capability</th><th>Details</th><th>Owner</th><th>Status</th><th>Updated</th><th>Action</th></tr></thead><tbody>{items.map(item => <tr key={item.ref}><td>{item.ref}</td><td>{item.title}</td><td>{item.capability}</td><td>{item.detail || "—"}</td><td>{item.owner}</td><td><span className={`eco-pill ${item.status === "Completed" ? "done" : item.status === "Awaiting review" || item.status === "New" ? "warn" : ""}`}>{item.status}</span></td><td>{item.updated}</td><td><div className="sow-row-actions"><button className="sow-table-action" onClick={() => setEditingRecord({...item})}>Edit</button><button className="sow-table-action" onClick={() => updateStatus(item.ref, item.status === "Completed" ? "In progress" : "Completed")}>{item.status === "Completed" ? "Reopen" : "Complete"}</button><button className="sow-table-action sow-delete-action" onClick={() => deleteRecord(item.ref)}>Delete</button></div></td></tr>)}</tbody></table>{items.length === 0 && <div className="sow-empty">No records match this view.</div>}</div>;
  const moduleDescription = isEngineer ? {
    "Technical profiles":"Register component identity, manufacturer, model and declared technical specifications.",
    "Test runs":"Record the scope and progress of a compatibility or performance assessment.",
    "Compatibility evidence":"Document observations, evidence references and the basis for a compatibility decision.",
    "Defect tracking":"Log technical issues, their impact and the next investigation step."
  } : isSwap ? {
    "Station status":"Record station readiness, operating condition and inspection findings.",
    "Compatible inventory":"Track battery identifiers, availability and their recorded compatibility status.",
    "Swap sessions":"Record battery exchange activities and their operational status.",
    "Battery movements":"Track battery transfers between stations and approved locations.",
    "Tariffs":"Maintain reference information about station service tariffs, where applicable.",
    "Incidents":"Record station faults, battery concerns and maintenance follow-up."
  } : {};
  return <section className="eco-page eco-detail sow-workspace">
    <div className="eco-breadcrumb"><Link to="/ecosystem">Ecosystem directory</Link><span>/</span><span>{workspace.division}</span></div>
    {switcher}
    <div className="eco-detail-hero"><div><span className="eco-kicker">{workspace.id} · {workspace.division}</span><h1>{workspace.name}</h1><p>{workspace.purpose}</p><span className="eco-demo-label">ROLE-SPECIFIC WORKSPACE · LOCAL DEMO DATA</span></div><div className="eco-detail-art"><img src="/images/assets/Electric Mobility Charging Ecosystem.png" alt="Electric mobility ecosystem" onError={event => event.currentTarget.style.display="none"}/></div></div>
    <div className="sow-context"><div><span>WORKSPACE FOCUS</span><b>{workspace.focus}</b></div><div><span>OPERATIONAL AREAS</span><b>{capabilityTabs.length} dedicated modules</b></div><div><span>DATA ENVIRONMENT</span><b>Local demonstration</b></div></div>
    <nav className="sow-nav" aria-label={`${workspace.name} navigation`}>{tabs.map(tab => <button key={tab} className={activeTab === tab ? "active" : ""} aria-current={activeTab === tab ? "page" : undefined} onClick={() => setActiveTab(tab)}>{tab}</button>)}</nav>
    {activeTab === "Overview" && <div className="sow-content"><div className="sow-heading"><div><span className="eco-kicker">OPERATIONS AT A GLANCE</span><h2>{workspace.focus}</h2><p>{workspace.purpose} Use the modules below to manage the role-specific workflow.</p></div><button className="sow-primary" onClick={() => setShowCreate(true)}>＋ Create record</button></div>
      <div className="sow-metrics"><article><span>Open work items</span><b>{openCount}</b><small>Across operational modules</small></article><article><span>Completed items</span><b>{completedCount}</b><small>Local demo records</small></article><article><span>Operational modules</span><b>{capabilityTabs.length}</b><small>Dedicated navigation areas</small></article><article><span>Workspace status</span><b>Active</b><small>Demo environment</small></article></div>
      {(isEngineer || isSwap) && <div className="sow-demo-banner"><b>{isEngineer ? "Engineering evidence register" : "Station operations register"}</b><span>{isEngineer ? "Illustrative component profiles and assessment records. No physical test or certification is implied." : "Illustrative station and battery records. No live telemetry or physical swap is connected."}</span></div>}
      <div className="sow-section-title"><div><span className="eco-kicker">YOUR WORKSPACE</span><h2>Operational modules</h2></div><span>{capabilityTabs.length} modules</span></div>
      <div className="sow-module-grid">{capabilityTabs.map((capability,index) => <button className="sow-module-card" key={capability} onClick={() => setActiveTab(capability)}><span className="sow-module-index">{String(index + 1).padStart(2,"0")}</span><b>{capability}</b><p>{moduleDescription[capability] || `Manage ${capability.toLowerCase()} workflows, records, review steps and operational status.`}</p><span className="sow-module-open">Open module ↗</span></button>)}</div>
      <div className="sow-section-title"><div><span className="eco-kicker">RECENT ACTIVITY</span><h2>Latest work items</h2></div><button className="sow-quiet" onClick={() => setActiveTab("Work queue")}>View work queue →</button></div>{table(records.slice(0,5))}
    </div>}
    {capabilityTabs.includes(activeTab) && <div className="sow-content"><div className="sow-heading"><div><span className="eco-kicker">{workspace.id} · OPERATIONAL MODULE</span><h2>{activeTab}</h2><p>{moduleDescription[activeTab] || `Manage ${activeTab.toLowerCase()} for ${workspace.name.toLowerCase()}.`} Records and status changes are local demonstrations pending backend integration.</p></div><button className="sow-primary" onClick={() => { setRecordCapability(activeTab); setShowCreate(true); }}>＋ Add record</button></div>
      <div className="sow-module-summary"><div><span>Module records</span><b>{records.filter(record => record.capability === activeTab).length}</b></div><div><span>Open items</span><b>{records.filter(record => record.capability === activeTab && record.status !== "Completed").length}</b></div><div><span>Completed</span><b>{records.filter(record => record.capability === activeTab && record.status === "Completed").length}</b></div></div>
      <div className="sow-toolbar"><div><b>{activeTab} register</b><small>Role-scoped operational records</small></div><select value={filter} onChange={event => setFilter(event.target.value)}><option>All statuses</option><option>New</option><option>In progress</option><option>Awaiting review</option><option>Ready</option><option>Completed</option></select></div>
      {table(filteredRecords)}
      <div className="sow-guidance"><b>{isEngineer ? "Evidence and verification boundary" : "Operational and compatibility boundary"}</b><p>{isEngineer ? "A matching voltage declaration alone does not establish compatibility. Record test methods, evidence sources and unresolved checks; do not mark a component certified without validated test evidence." : "Only batteries with the required compatibility approval should be treated as eligible for a given application. Sample inventory and station statuses are not live operational telemetry."}</p></div>
    </div>}
    {activeTab === "Work queue" && <div className="sow-content"><div className="sow-heading"><div><span className="eco-kicker">ACTION CENTRE</span><h2>Work queue</h2><p>Prioritised work across {workspace.name.toLowerCase()} modules.</p></div><button className="sow-primary" onClick={() => setShowCreate(true)}>＋ New work item</button></div><div className="sow-toolbar"><div><b>All assigned work</b><small>{records.length} items in the local queue</small></div><select value={filter} onChange={event => setFilter(event.target.value)}><option>All statuses</option><option>New</option><option>In progress</option><option>Awaiting review</option><option>Ready</option><option>Completed</option></select></div>{table(records.filter(record => filter === "All statuses" || record.status === filter))}</div>}
    {activeTab === "Records" && <div className="sow-content"><div className="sow-heading"><div><span className="eco-kicker">WORKSPACE REGISTER</span><h2>Records</h2><p>Searchable operational register for this stakeholder workspace.</p></div><button className="sow-primary" onClick={() => setShowCreate(true)}>＋ Create record</button></div>{table(records)}<div className="sow-guidance"><b>Data integrity</b><p>Use real identifiers, timestamps and accountable owners when the backend repository is connected. The sample records below are not official business records.</p></div></div>}
    {activeTab === "Reports & settings" && <div className="sow-content"><div className="sow-heading"><div><span className="eco-kicker">WORKSPACE CONTROL</span><h2>Reports & settings</h2><p>Workspace profile, notification preferences and operational reporting.</p></div></div><div className="sow-settings-grid"><div className="eco-panel"><h3>Organisation profile</h3><form className="sow-settings-form" onSubmit={event => { event.preventDefault(); setNotice("Workspace profile saved locally. Backend persistence is not connected."); }}><label>Organisation / workspace name<input value={settings.organisation} onChange={event => setSettings({...settings,organisation:event.target.value})}/></label><label>Primary market<input value={settings.market} onChange={event => setSettings({...settings,market:event.target.value})}/></label><label>Contact person<input value={settings.contact} onChange={event => setSettings({...settings,contact:event.target.value})} placeholder="Full name"/></label><label>Business email<input type="email" value={settings.email} onChange={event => setSettings({...settings,email:event.target.value})} placeholder="name@organisation.example"/></label><label className="sow-check"><input type="checkbox" checked={settings.notifications} onChange={event => setSettings({...settings,notifications:event.target.checked})}/> Receive workspace notifications</label><button className="sow-primary">Save local settings</button></form></div><div className="eco-panel"><h3>Operational reports</h3><div className="sow-report-row"><b>Workload summary</b><span>{records.length} records</span></div><div className="sow-report-row"><b>Open items</b><span>{openCount}</span></div><div className="sow-report-row"><b>Completed items</b><span>{completedCount}</span></div><div className="sow-report-row"><b>Module coverage</b><span>{capabilityTabs.length} modules</span></div><button className="sow-quiet" onClick={() => setNotice("A report can be generated after verified backend data is connected.")}>Prepare report →</button></div></div><div className="sow-guidance"><b>Access, audit and compliance</b><p>Role permissions, tenant boundaries, audit events, approvals and data retention must be enforced server-side. Frontend visibility is not an access-control boundary.</p></div></div>}
    {editingRecord && <div className="sow-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setEditingRecord(null); }}><form className="sow-modal sow-modal-expanded" onSubmit={saveEdit}><button type="button" className="sow-modal-close" onClick={() => setEditingRecord(null)} aria-label="Close">×</button><span className="eco-kicker">{workspace.id} · EDIT RECORD</span><h2>Edit workspace record</h2><label>Record title<input value={editingRecord.title} onChange={event => setEditingRecord(current => ({...current,title:event.target.value}))} required/></label><label>Operational module<select value={editingRecord.capability} onChange={event => setEditingRecord(current => ({...current,capability:event.target.value}))}>{capabilityTabs.map(capability => <option key={capability}>{capability}</option>)}</select></label><label>Status<select value={editingRecord.status} onChange={event => setEditingRecord(current => ({...current,status:event.target.value}))}><option>New</option><option>In progress</option><option>Awaiting review</option><option>Ready</option><option>Completed</option></select></label><label>Details<textarea rows={4} value={editingRecord.detail || ""} onChange={event => setEditingRecord(current => ({...current,detail:event.target.value}))}/></label><div className="sow-modal-actions"><button type="button" className="sow-quiet" onClick={() => setEditingRecord(null)}>Cancel</button><button className="sow-primary">Save changes</button></div></form></div>}
    {showCreate && <div className="sow-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowCreate(false); }}><form className="sow-modal sow-modal-expanded" onSubmit={createRecord}><button type="button" className="sow-modal-close" onClick={() => setShowCreate(false)} aria-label="Close">×</button><span className="eco-kicker">{workspace.id} · NEW RECORD</span><h2>{isEngineer ? "Create engineering record" : isSwap ? "Create station operations record" : "Create a workspace record"}</h2><p>Enter structured local demonstration information for the selected module.</p><label>Record title<input autoFocus value={newRecord} onChange={event => setNewRecord(event.target.value)} placeholder="Enter a clear record title" required/></label><label>Operational module<select value={recordCapability} onChange={event => setRecordCapability(event.target.value)}>{capabilityTabs.map(capability => <option key={capability}>{capability}</option>)}</select></label><label>{isEngineer ? "Component / test reference" : isSwap ? "Station / battery reference" : "Asset / reference"}<input value={recordAsset} onChange={event => setRecordAsset(event.target.value)} placeholder={isEngineer ? "e.g. B48 battery / C48 controller" : "e.g. Karen Station / B48 battery"}/></label><label>Record status<select value={recordStatus} onChange={event => setRecordStatus(event.target.value)}><option>New</option><option>In progress</option><option>Awaiting review</option><option>Ready</option><option>Completed</option></select></label><label>Notes / observations<textarea value={recordNotes} onChange={event => setRecordNotes(event.target.value)} rows={3} placeholder={isEngineer ? "Record specifications, evidence references and outstanding checks..." : "Record availability, inspection findings or operational notes..."}/></label><div className="sow-modal-actions"><button type="button" className="sow-quiet" onClick={() => setShowCreate(false)}>Cancel</button><button className="sow-primary">Create local record</button></div></form></div>}
    <div className="sow-notice" role="status">{notice}</div><div className="sow-footnote">Demonstration interface only. Sample records and actions are stored in component state and will reset on refresh. No live payments, official approvals, regulatory filings, credentials, dispatches, API integrations or backend writes occur here.</div>
  </section>;
}

function EcosystemWorkspace() {
  const slug=window.location.pathname.split("/").filter(Boolean).pop();
  const workspace=ECOSYSTEM_WORKSPACES.find(w=>w.slug===slug);
  const [activeTab,setActiveTab]=useState("Overview");
  const [records,setRecords]=useState([]);
  const [notice,setNotice]=useState("Demo workspace · changes are stored locally in this screen only.");
  const [form,setForm]=useState("");
  if(!workspace) return <Navigate to="/ecosystem" replace/>;
  if(workspace.slug==="passenger-commuter") return <PassengerCommuterWorkspace />;
  if(workspace.slug==="driver-provider"||workspace.slug==="rider-owner") return <DriverMobilityDashboard />;
  if(workspace.slug==="courier-customer") return <CourierDeliveryCustomerWorkspace />;
  if(workspace.slug==="courier-rider") return <CourierDeliveryRiderWorkspace />;
  if(workspace.slug==="motorcycle-manufacturer") return <MotorcycleManufacturerWorkspace workspace={workspace} />;
  if(workspace.slug==="battery-manufacturer") return <BatteryManufacturerWorkspace workspace={workspace} />;
  if(workspace.slug==="battery-supplier") return <BatterySupplierWorkspace workspace={workspace} />;
  if(workspace.slug==="battery-leasing") return <BatteryLeasingWorkspace workspace={workspace} />;
  return <StakeholderOperationsWorkspace workspace={workspace} />;
  const tabs=["Overview","Work queue","Records","Reports & settings"];
  const demo=[{ref:"MIO-1042",title:workspace.capabilities[0]||"Workspace item",status:"In review",owner:"Operations team",updated:"Today"},{ref:"MIO-1038",title:workspace.capabilities[1]||"Operational record",status:"Action required",owner:"Workspace member",updated:"Yesterday"},{ref:"MIO-1026",title:workspace.capabilities[2]||"Completed workflow",status:"Completed",owner:"Operations team",updated:"12 Dec 2026"}];
  const rows=[...records,...demo];
  const submit=e=>{e.preventDefault();if(!form.trim()){setNotice("Enter a name or reference before creating a record.");return;}setRecords(prev=>[{ref:`DEMO-${String(prev.length+1).padStart(3,"0")}`,title:form.trim(),status:"New",owner:"You",updated:"Just now"},...prev]);setForm("");setNotice("Demo record created locally. It has not been sent to the backend.");setActiveTab("Records");};
  return <section className="eco-page eco-detail">
    <div className="eco-breadcrumb"><Link to="/ecosystem">Ecosystem directory</Link><span>/</span><span>{workspace.division}</span></div><div className="eco-workspace-switch"><label><span>SWITCH WORKSPACE</span><select value={`/ecosystem/${workspace.slug}`} onChange={e=>window.location.assign(e.target.value)}><option value="/admin">Super Administrator</option><option value="/ecosystem">All workspaces directory</option>{ECOSYSTEM_WORKSPACES.map(w=><option key={w.id} value={`/ecosystem/${w.slug}`}>{w.id} — {w.name}</option>)}</select></label></div>
    <div className="eco-detail-hero"><div><span className="eco-kicker">{workspace.id} · {workspace.division}</span><h1>{workspace.name}</h1><p>{workspace.purpose}</p><span className="eco-demo-label">LOCAL DEMONSTRATION WORKSPACE</span></div><div className="eco-detail-art"><img src="/images/assets/Electric Mobility Charging Ecosystem.png" alt="" onError={e=>e.currentTarget.style.display="none"}/></div></div>
    <div className="eco-tabs" role="tablist">{tabs.map(t=><button key={t} role="tab" aria-selected={activeTab===t} className={activeTab===t?"active":""} onClick={()=>setActiveTab(t)}>{t}</button>)}</div>
    {activeTab==="Overview"&&<div className="eco-detail-layout"><div className="eco-main-column">
      <div className="eco-section-heading"><div><span className="eco-kicker">WORKSPACE OPERATIONS</span><h2>{workspace.focus}</h2></div><span className="eco-status">Demo data</span></div>
      <div className="eco-capability-grid">{workspace.capabilities.map((c,i)=><div className="eco-capability" key={c}><span>0{i+1}</span><b>{c}</b><p>Dedicated workflow area for {c.toLowerCase()} with role-scoped actions and status tracking.</p></div>)}</div>
      <div className="eco-panel"><h3>Start a local workflow</h3><p>Create a demonstration record to exercise this workspace before backend integration.</p><form onSubmit={submit} className="eco-create-form"><input value={form} onChange={e=>setForm(e.target.value)} placeholder="Enter a record, request or case name" aria-label="New record name"/><button type="submit">Create demo record</button></form><small>{notice}</small></div>
    </div><aside className="eco-side-column"><div className="eco-panel eco-aside-panel"><span className="eco-kicker">WORKSPACE SNAPSHOT</span><div className="eco-metric"><b>{rows.length}</b><span>Demo records</span></div><div className="eco-metric"><b>{workspace.capabilities.length}</b><span>Capability areas</span></div><div className="eco-metric"><b>Local</b><span>Data mode</span></div></div><div className="eco-panel"><h3>Workspace principles</h3><ul><li>Actions are role-specific.</li><li>Sensitive records require explicit access.</li><li>Compatibility and compliance claims need evidence.</li><li>Live integrations will replace local repositories later.</li></ul></div></aside></div>}
    {activeTab==="Work queue"&&<div className="eco-panel"><div className="eco-section-heading"><div><span className="eco-kicker">ACTION CENTRE</span><h2>Work queue</h2><p>Prioritised items for this stakeholder workflow.</p></div><button onClick={()=>setNotice("Queue refreshed from local demonstration data.")}>Refresh queue</button></div><div className="eco-queue-list">{rows.map(r=><div className="eco-queue-row" key={r.ref}><div><b>{r.title}</b><small>{r.ref} · {r.owner} · {r.updated}</small></div><span className={`eco-pill ${r.status==="Completed"?"done":r.status==="Action required"?"warn":""}`}>{r.status}</span><button onClick={()=>setNotice(`${r.ref} opened in local demo mode.`)}>Open</button></div>)}</div></div>}
    {activeTab==="Records"&&<div className="eco-panel"><div className="eco-section-heading"><div><span className="eco-kicker">REGISTER</span><h2>Workspace records</h2></div><button onClick={()=>setNotice("Export prepared from local demo records, not a live official export.")}>Prepare export</button></div><div className="eco-table-wrap"><table className="eco-table"><thead><tr><th>Reference</th><th>Record</th><th>Owner</th><th>Status</th><th>Updated</th></tr></thead><tbody>{rows.map(r=><tr key={r.ref}><td>{r.ref}</td><td>{r.title}</td><td>{r.owner}</td><td>{r.status}</td><td>{r.updated}</td></tr>)}</tbody></table></div></div>}
    {activeTab==="Reports & settings"&&<div className="eco-detail-layout"><div className="eco-panel"><span className="eco-kicker">REPORTING</span><h2>Operational reporting</h2><p>Report definitions will be linked to validated sources and permission scopes during integration.</p><div className="eco-capability-grid"><div className="eco-capability"><b>Activity summary</b><p>Workflow volume, state changes and completion trends.</p></div><div className="eco-capability"><b>Service performance</b><p>Turnaround, exceptions, quality and user feedback.</p></div><div className="eco-capability"><b>Audit trail</b><p>Attributable history for sensitive actions and approvals.</p></div></div></div><div className="eco-panel"><h3>Integration boundary</h3><p>Data provider: local demo repository</p><p>Future API contract: to be mapped against Django service layer.</p><p>Authority: backend permissions and tenant policies remain mandatory.</p></div></div>}
    <div className="eco-bottom-note">{notice}</div>
  </section>;
}


function AppRoutes() {
  const { user } = useAuth();
  const role = String(user?.role || "ENGINEER").toUpperCase();
  const isSuperAdmin = Boolean(user?.is_superuser || role === "SUPER_ADMIN");
  return (
    <Routes>
      <Route
        path="/"
        element={
          role === "CUSTOMER" ? <Navigate to="/customer" replace />
            : role === "RIDER" ? <Navigate to="/rider" replace />
            : role === "DRIVER" ? <Navigate to="/driver" replace />
            : role === "FINANCIER" || role === "INSURER" ? <Navigate to="/finance" replace />
            : role === "STATION_OPERATOR" ? <Navigate to="/station-operator" replace />
            : role === "BATTERY_SUPPLIER" || role === "MANUFACTURER" ? <Navigate to="/manufacturer" replace />
            : role === "FLEET_OPERATOR" || role === "DELIVERY_COMPANY" ? <Navigate to="/fleet-manager" replace />
            : role === "MECHANIC" ? <Navigate to="/mechanic" replace />
            : role === "DEALER" ? <Navigate to="/dealer" replace />
            : role === "RESEARCHER" ? <Navigate to="/researcher" replace />
            : role === "REGULATOR" ? <Navigate to="/regulator" replace />
            : role === "PLATFORM_ADMIN" ? <Navigate to="/platform-admin" replace />
            : isSuperAdmin ? <Navigate to="/admin" replace />
            : <Dashboard />
        }
      />
      <Route path="/home" element={<PublicHome />} />
      <Route path="/ecosystem" element={<EcosystemHub />} />
      <Route path="/ecosystem/:slug" element={<EcosystemWorkspace />} />
      <Route path="/verify-phone" element={<VerifyPhoneDashboard />} />
      <Route path="/customer" element={<CustomerMobilityDashboard />} />
      <Route path="/driver" element={<DriverMobilityDashboard />} />
      <Route path="/wallet" element={<WalletDashboard />} />
      <Route path="/support" element={<SupportDashboard />} />
      <Route path="/stations" element={<StationManagementDashboard />} />
      <Route path="/marketplace" element={<MarketplaceDashboard />} />
      <Route path="/finance" element={<FinanceDashboard />} />
      <Route path="/batteries" element={<BatteryPassportDashboard />} />
      <Route path="/services" element={<ServiceRecordsDashboard />} />
      <Route path="/copilot" element={<CopilotDashboard />} />
      <Route path="/notifications" element={<NotificationsDashboard />} />
      <Route path="/whatsapp-inbox" element={<WhatsAppInbox />} />
      <Route path="/admin" element={<AdminControlCentre />} />
      <Route path="/rider" element={<RiderDashboard />} />
      <Route path="/station-operator" element={<StationOperatorDashboard />} />
      <Route path="/manufacturer" element={<ManufacturerDashboard />} />
      <Route path="/fleet-manager" element={<FleetManagerDashboard />} />
      <Route path="/mechanic" element={<MechanicDashboard />} />
      <Route path="/dealer" element={<DealerDashboard />} />
      <Route path="/researcher" element={<ResearcherDashboard />} />
      <Route path="/regulator" element={<RegulatorDashboard />} />
      <Route path="/platform-admin" element={<PlatformAdminDashboard />} />
      <Route path="/profiles" element={<Profiles />} />
      <Route path="/lab" element={<Lab />} />
      <Route path="/analyses" element={<Analyses />} />
      <Route path="/contracts" element={<Contracts />} />
      <Route path="/datasets" element={<Datasets />} />
      <Route path="/simulator" element={<Simulator />} />
      <Route path="/compliance" element={<Compliance />} />
      <Route path="/team" element={<Team />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function PageTitle({ kicker, title, desc, action }) {
  return (
    <div className="page-title">
      <div>
        <div className="eyebrow">{kicker}</div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}

function Dashboard() {
  const [d, D] = useState(null);

  useEffect(() => {
    api.get("/dashboard/").then((r) => D(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <PageTitle
        kicker="SYSTEM OVERVIEW"
        title="Your mobility intelligence workspace"
        desc="Connect vehicle, battery and station information with evidence-led engineering and operational workflows."
      />

      <div className="hero">
        <div>
          <span className="hero-tag">ONE PLATFORM · MULTIPLE MOBILITY WORKFLOWS</span>
          <h2>Make electric mobility<br />work together.</h2>
          <p>
            Bring component intelligence, compatibility evidence and operational insight into one connected workspace.
          </p>
          <Link className="primary" to="/lab">
            Open Compatibility Lab →
          </Link>
        </div>

        <div className="hero-art">
          <img
            src="/images/assets/Electric Mobility Charging Ecosystem.png"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            alt="Conceptual electric mobility charging and battery ecosystem"
          />
        </div>
      </div>

      <div className="stat-grid">
        {[
          ["Registered profiles", d?.profiles ?? "—", Boxes],
          ["Analysis runs", d?.analyses ?? "—", Activity],
          ["Interface contracts", d?.contracts ?? "—", ClipboardCheck],
          ["Workspaces", d?.workspaces ?? "—", LayoutDashboard],
          ["Protocol simulations", d?.simulations ?? "—", Radio],
          ["Compliance entries", d?.compliance_entries ?? "—", ShieldCheck],
        ].map(([label, value, Icon]) => (
          <div className="stat" key={label}>
            <div className="stat-icon"><Icon size={18} /></div>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>

      <div className="section-head">
        <div>
          <h3>Explore your platform</h3>
          <p>Purpose-built tools for component data, interoperability and technical operations.</p>
        </div>
      </div>

      <div className="module-grid">
        {[
          ["/profiles", "Component catalogue", "Versioned profiles and source provenance", "Exploded Electric Battery Pack Assembly.png"],
          ["/lab", "Compatibility Lab", "Transparent interface checks and evidence", "Electric Vehicle Battery Diagnostics Lab.png"],
          ["/contracts", "Interface contracts", "Requirements, snapshots and revisions", "Electric Motorcycle Connector Guide.png"],
          ["/datasets", "Dataset centre", "Register and inspect imported datasets", "MotoInterop Lab Data Pipeline Dashboard.png"],
          ["/simulator", "BMS / CAN simulator", "Validate demo frames and inspect decoded signals", "Electric Vehicle Battery Management System Internals.png"],
          ["/compliance", "Compliance evidence", "Track requirements, evidence and review status", "MotoInterop Compliance Evidence Dashboard.png"],
          ["/analyses", "Analysis history", "Review saved runs and technical reports", "MotoInterop Lab Engineering Dashboard.png"],
          ["/team", "Workspace team", "Coordinate engineering access and review", "MotoInterop Lab Engineering Workspace.png"],
          ["/lab", "Digital twin concepts", "Explore conceptual component assemblies", "Electric Motorcycle Battery Digital Twin.png"],
        ].map(([to, title, description, image]) => (
          <Link className="module-card" to={to} key={title}>
            <div className="module-card-art">
              <img
                src={`/images/assets/${encodeURIComponent(image)}`}
                alt=""
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = "none"; }}
              />
            </div>
            <span>{title}</span>
            <h3>{title}</h3>
            <p>{description}</p>
            <b>Explore module ↗</b>
          </Link>
        ))}
      </div>

      <div className="notice">
        <b>Evidence policy</b>
        <p>
          Demo profiles are synthetic. A screening result is not a safety
          certification, homologation, OEM approval or physical test result.
          Replace demo values with traceable source data before relying on findings.
        </p>
      </div>
    </>
  );
}
function Profiles(){
 const[items,I]=useState([]),[ws,W]=useState([]),[form,F]=useState(false),[msg,M]=useState(""),[q,Q]=useState(""),[type,T]=useState(""),[manufacturer,MF]=useState(""),[selected,SEL]=useState([]),[comparison,CMP]=useState(null),[evidenceFor,EF]=useState(null),[reviewProfile,RP]=useState(null),[reviewRows,RR]=useState([]),[ev,EV]=useState({source_title:"",source_url:"",publisher:"",licence:"",evidence_type:"MANUFACTURER",field_path:"",value_json:"null",unit:"",retrieved_on:"",source_version:"",source_hash:"",review_state:"UNREVIEWED"});
 const[vals,V]=useState({name:"",component_type:"VEHICLE",manufacturer:"",model_code:"",version:"1.0",evidence_level:"UNVERIFIED",specifications:"{}",source_name:"",source_url:""});
 async function load(){const[w,p]=await Promise.all([api.get("/workspaces/"),api.get("/profiles/",{params:{q,type,manufacturer}})]);W(w.data);I(p.data)}
 useEffect(()=>{load().catch(()=>{})},[q,type,manufacturer]);
 async function save(e){e.preventDefault();try{await api.post("/profiles/",{...vals,workspace:ws[0]?.id,specifications:JSON.parse(vals.specifications)});M("Component profile saved.");F(false);load()}catch(x){M(x.response?.data?.detail||JSON.stringify(x.response?.data||{})||"Could not save. Check JSON and workspace.")}}
 async function compare(){try{const r=await api.post("/profiles/compare/",{profile_ids:selected});CMP(r.data)}catch(x){M(x.response?.data?.detail||"Comparison failed.")}}
 async function showEvidence(id){try{const r=await api.get(`/profiles/${id}/evidence/`);RR(r.data);RP(id)}catch(x){M("Could not load evidence records.")}}
 async function reviewEvidence(id,state){try{await api.post(`/profiles/${reviewProfile}/evidence/${id}/review/`,{review_state:state,reviewer_notes:"Reviewed in MotoInterop Lab"});showEvidence(reviewProfile);load();M("Evidence review state updated.")}catch(x){M(x.response?.data?.detail||"Evidence review failed.")}}
 async function addEvidence(e){e.preventDefault();try{await api.post(`/profiles/${evidenceFor}/evidence/`,{...ev,value:JSON.parse(ev.value_json),value_json:undefined,retrieved_on:ev.retrieved_on||null});M("Evidence record added. It remains unreviewed until assessed.");EF(null);EV({source_title:"",source_url:"",publisher:"",licence:"",evidence_type:"MANUFACTURER",field_path:"",value_json:"null",unit:"",retrieved_on:"",source_version:"",source_hash:"",review_state:"UNREVIEWED"});load()}catch(x){M(x.response?.data?.detail||"Could not add evidence.")}}
 const toggle=id=>SEL(old=>old.includes(id)?old.filter(x=>x!==id):old.length<5?[...old,id]:old);
 return <>
 <PageTitle kicker="TECHNICAL INTELLIGENCE" title="Component catalogue" desc="A traceable technical register for electric motorcycles, battery packs and charging or swapping infrastructure." action={<button className="primary" onClick={()=>F(!form)}>＋ Add component</button>}/>
 <div className="panel" style={{marginBottom:18}}><div className="form-grid"><label className="wide">Search catalogue<input value={q} onChange={e=>Q(e.target.value)} placeholder="Search component, manufacturer, model or reference"/></label><label>Component class<select value={type} onChange={e=>T(e.target.value)}><option value="">All component classes</option><option value="VEHICLE">Electric motorcycles</option><option value="BATTERY">Battery packs</option><option value="STATION">Swap / charging stations</option></select></label><label>Manufacturer<input value={manufacturer} onChange={e=>MF(e.target.value)} placeholder="Filter manufacturer"/></label></div><div className="micro">Search results are limited to workspaces you can access. Technical values are stored as supplied; comparison does not assume equivalent units.</div></div>
 {form&&<form className="panel form-grid" onSubmit={save}><div className="wide"><div className="eyebrow">NEW TECHNICAL PROFILE</div><h3>Register a component</h3></div><label>Component name<input required value={vals.name} onChange={e=>V({...vals,name:e.target.value})}/></label><label>Type<select value={vals.component_type} onChange={e=>V({...vals,component_type:e.target.value})}><option value="VEHICLE">Electric motorcycle</option><option value="BATTERY">Battery pack</option><option value="STATION">Swap / charging station</option></select></label><label>Manufacturer<input value={vals.manufacturer} onChange={e=>V({...vals,manufacturer:e.target.value})}/></label><label>Model code<input value={vals.model_code} onChange={e=>V({...vals,model_code:e.target.value})}/></label><label>Profile version<input value={vals.version} onChange={e=>V({...vals,version:e.target.value})}/></label><label>Evidence classification<select value={vals.evidence_level} onChange={e=>V({...vals,evidence_level:e.target.value})}><option value="UNVERIFIED">Unverified</option><option value="MANUFACTURER_PUBLISHED">Manufacturer published</option><option value="DATASET_DERIVED">Dataset derived</option><option value="LAB_MEASURED">Laboratory measured</option></select></label><label>Primary source name<input value={vals.source_name} onChange={e=>V({...vals,source_name:e.target.value})} placeholder="Optional source title"/></label><label>Primary source URL<input value={vals.source_url} onChange={e=>V({...vals,source_url:e.target.value})} placeholder="https://…"/></label><label className="wide">Technical specifications (JSON)<textarea rows="7" value={vals.specifications} onChange={e=>V({...vals,specifications:e.target.value})}/></label><div className="wide"><button className="primary">Save component</button> <button type="button" className="secondary" onClick={()=>F(false)}>Cancel</button></div></form>}
 <p className="muted">{msg}</p>
 <div className="section-head"><div><h3>Registered components <span className="micro">({items.length})</span></h3><p>Select up to five components to compare their recorded fields.</p></div><button className="secondary" disabled={selected.length<2} onClick={compare}>Compare selected ({selected.length})</button></div>
 <div className="table-wrap"><table><thead><tr><th>Select</th><th>Component / reference</th><th>Class</th><th>Manufacturer / model</th><th>Version</th><th>Evidence</th><th>Records</th><th>Actions</th></tr></thead><tbody>{items.map(p=><tr key={p.id}><td><input type="checkbox" checked={selected.includes(p.id)} onChange={()=>toggle(p.id)}/></td><td><b>{p.name}</b><small>{p.reference}</small></td><td>{p.component_type}</td><td>{p.manufacturer||"—"}<small>{p.model_code||"Model not recorded"}</small></td><td>{p.version}</td><td><span className="pill">{p.evidence_level}</span><small>{p.evidence_quality?.score??0}/100 metadata completeness</small></td><td>{p.evidence_records?.length||0}</td><td><button className="secondary" onClick={()=>EF(p.id)}>＋ Evidence</button> <button className="secondary" onClick={()=>showEvidence(p.id)}>Review records</button></td></tr>)}</tbody></table>{!items.length&&<div className="empty">No components match this search. Add a profile or change the filters.</div>}</div>
 {reviewProfile&&<div className="panel" style={{marginTop:18}}><div className="section-head"><div><div className="eyebrow">SOURCE REVIEW</div><h3>Evidence records</h3></div><button className="secondary" onClick={()=>RP(null)}>Close</button></div><div className="table-wrap"><table><thead><tr><th>Source / field</th><th>Value</th><th>Publisher / licence</th><th>Review state</th><th>Review action</th></tr></thead><tbody>{reviewRows.map(r=><tr key={r.id}><td><b>{r.source_title}</b><small>{r.field_path||"General evidence"}</small>{r.source_url&&<small><a href={r.source_url} target="_blank" rel="noreferrer">Open source ↗</a></small>}</td><td>{r.value===null?"—":JSON.stringify(r.value)} {r.unit}</td><td>{r.publisher||"—"}<small>{r.licence||"Licence not recorded"}</small></td><td>{r.review_state}</td><td>{r.review_state==="UNREVIEWED"?<><button className="secondary" onClick={()=>reviewEvidence(r.id,"REVIEWED")}>Mark reviewed</button> <button className="secondary" onClick={()=>reviewEvidence(r.id,"CONFLICTED")}>Flag conflict</button> <button className="secondary" onClick={()=>reviewEvidence(r.id,"REJECTED")}>Reject</button></>:"—"}</td></tr>)}</tbody></table>{!reviewRows.length&&<div className="empty">No evidence records for this component.</div>}</div></div>}
 {evidenceFor&&<form className="panel form-grid" onSubmit={addEvidence}><div className="wide"><div className="eyebrow">SOURCE PROVENANCE</div><h3>Add evidence record</h3><p className="micro">Evidence is attached to this profile. Adding a source does not automatically verify its contents.</p></div><label className="wide">Source title<input required value={ev.source_title} onChange={e=>EV({...ev,source_title:e.target.value})}/></label><label>Publisher<input value={ev.publisher} onChange={e=>EV({...ev,publisher:e.target.value})}/></label><label>Source URL<input value={ev.source_url} onChange={e=>EV({...ev,source_url:e.target.value})}/></label><label>Evidence type<select value={ev.evidence_type} onChange={e=>EV({...ev,evidence_type:e.target.value})}><option value="MANUFACTURER">Manufacturer publication</option><option value="DATASET">Dataset</option><option value="REGULATOR">Regulator / government</option><option value="LAB">Laboratory measurement</option><option value="USER">User supplied</option><option value="SYNTHETIC">Synthetic demonstration</option></select></label><label>Licence<input value={ev.licence} onChange={e=>EV({...ev,licence:e.target.value})} placeholder="e.g. CC BY 4.0 / permission required"/></label><label>Specification field path<input value={ev.field_path} onChange={e=>EV({...ev,field_path:e.target.value})} placeholder="e.g. voltage_min_v"/></label><label>Evidence value (JSON)<input value={ev.value_json} onChange={e=>EV({...ev,value_json:e.target.value})} placeholder="72 or null"/></label><label>Unit<input value={ev.unit} onChange={e=>EV({...ev,unit:e.target.value})} placeholder="V, A, mm, kg…"/></label><label>Retrieved on<input type="date" value={ev.retrieved_on} onChange={e=>EV({...ev,retrieved_on:e.target.value})}/></label><label>Source version<input value={ev.source_version} onChange={e=>EV({...ev,source_version:e.target.value})}/></label><label>Source SHA-256 / hash<input value={ev.source_hash} onChange={e=>EV({...ev,source_hash:e.target.value})}/></label><div className="wide"><button className="primary">Save evidence record</button> <button type="button" className="secondary" onClick={()=>EF(null)}>Cancel</button></div></form>}
 {comparison&&<div className="panel" style={{marginTop:20}}><div className="section-head"><div><div className="eyebrow">ENGINEERING COMPARISON</div><h3>Recorded specification comparison</h3></div><button className="secondary" onClick={()=>CMP(null)}>Close</button></div><p className="micro">{comparison.note}</p><div className="table-wrap"><table><thead><tr><th>Specification field</th>{comparison.profiles.map(p=><th key={p.id}>{p.name}<small>{p.reference}</small></th>)}</tr></thead><tbody>{comparison.fields.map(row=><tr key={row.field}><td><b>{row.field}</b></td>{row.values.map(v=><td key={v.profile_id}>{v.value===undefined?"—":typeof v.value==="object"?JSON.stringify(v.value):String(v.value)}</td>)}</tr>)}</tbody></table></div></div>}
 <div className="notice" style={{marginTop:20}}><b>Evidence discipline</b><p>Manufacturer-published, dataset-derived, laboratory-measured and synthetic values are not interchangeable. Each specification must retain its source, unit, retrieval date and review status. A catalogue record is not proof of physical compatibility or safety certification.</p></div>
 </>
}

function Lab(){
 const[ws,W]=useState([]),[ps,P]=useState([]),[ids,I]=useState({workspace:"",vehicle:"",battery:"",station:""}),[result,R]=useState(null),[err,E]=useState("");
 useEffect(()=>{Promise.all([api.get("/workspaces/"),api.get("/profiles/")]).then(([w,p])=>{W(w.data);P(p.data);if(w.data[0])I(x=>({...x,workspace:String(w.data[0].id)}))}).catch(()=>{})},[]);
 const choose=t=>ps.filter(p=>p.component_type===t&&p.status==="ACTIVE");
 async function run(e){e.preventDefault();E("");R(null);try{const r=await api.post("/analyses/run/",{...ids,workspace:Number(ids.workspace),vehicle:Number(ids.vehicle),battery:Number(ids.battery),station:Number(ids.station)});R(r.data)}catch(x){E(x.response?.data?.detail||"Analysis failed.")}}
 return <><PageTitle kicker="ENGINEERING WORKBENCH" title="Compatibility Lab" desc="Run a transparent 14-check screening across vehicle, battery and station interfaces."/><form className="panel lab-form" onSubmit={run}><div className="form-grid"><label className="wide">Workspace<select required value={ids.workspace} onChange={e=>I({...ids,workspace:e.target.value})}><option value="">Choose workspace</option>{ws.map(w=><option value={w.id} key={w.id}>{w.name}</option>)}</select></label>{[["vehicle","VEHICLE","Electric motorcycle"],["battery","BATTERY","Battery pack"],["station","STATION","Swap / charging station"]].map(([key,type,label])=><label key={key}>{label}<select required value={ids[key]} onChange={e=>I({...ids,[key]:e.target.value})}><option value="">Select profile</option>{choose(type).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>)}</div><button className="primary">Run compatibility analysis →</button><p className="micro">Only active profiles are selectable. Missing evidence is classified UNKNOWN, never assumed compatible.</p></form>{err&&<div className="error">{err}</div>}{result&&<div className="panel result"><div className="result-top"><div><span className="eyebrow">SCREENING RESULT · {result.reference}</span><h2>{result.outcome.replaceAll("_"," ")}</h2></div><div className="result-counts"><b className="pass">{result.passed} PASS</b><b className="fail">{result.failed} FAIL</b><b className="unknown">{result.unknown} UNKNOWN</b></div></div><div className="checks">{result.checks.map(c=><div className="check" key={c.key}><span className={"dot "+c.status.toLowerCase()}/><div><b>{c.name}</b><small>{c.rule}</small><p>{c.detail}</p></div><strong className={c.status.toLowerCase()}>{c.status}</strong></div>)}</div><div className="notice">{result.disclaimer}</div><button className="secondary" onClick={()=>{const blob=new Blob([JSON.stringify(result,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`${result.reference}.json`;a.click();URL.revokeObjectURL(a.href)}}>↓ Download JSON report</button></div>}</>
}

function Analyses(){
 const[a,A]=useState([]);
 useEffect(()=>{api.get("/analyses/").then(r=>A(r.data)).catch(()=>{})},[]);
 return <><PageTitle kicker="TRACEABILITY" title="Analysis history" desc="Previously executed compatibility screenings and their saved result snapshots."/><div className="table-wrap"><table><thead><tr><th>Reference</th><th>Vehicle</th><th>Battery</th><th>Station</th><th>Outcome</th><th>Checks</th><th>Date</th></tr></thead><tbody>{a.map(x=><tr key={x.id}><td><b>{x.reference}</b></td><td>{x.vehicle_name}</td><td>{x.battery_name}</td><td>{x.station_name}</td><td><span className="pill">{x.outcome}</span></td><td>{x.passed} / {x.failed} / {x.unknown}</td><td>{new Date(x.created_at).toLocaleDateString()}</td></tr>)}</tbody></table>{!a.length&&<div className="empty">No saved analyses. Run your first screening in the Compatibility Lab.</div>}</div></>
}

function Contracts(){
 const[c,C]=useState([]),[ws,W]=useState([]),[ps,P]=useState([]),[name,N]=useState(""),[sel,S]=useState({vehicle:"",battery:"",station:""}),[msg,M]=useState("");
 async function load(){const[x,y,z]=await Promise.all([api.get("/contracts/"),api.get("/workspaces/"),api.get("/profiles/")]);C(x.data);W(y.data);P(z.data)}
 useEffect(()=>{load().catch(()=>{})},[]);
 async function create(e){e.preventDefault();if(!ws[0]?.id){M("No accessible workspace is available.");return}try{await api.post("/contracts/",{workspace:ws[0].id,name,vehicle:Number(sel.vehicle),battery:Number(sel.battery),station:Number(sel.station)});N("");M("Contract created.");load()}catch(x){M(x.response?.data?.detail||"Could not create contract.")}}
 async function rev(id){try{await api.post(`/contracts/${id}/revisions/`,{requirements:{engineering_basis:"Initial baseline",review_status:"PENDING"},notes:"Initial generated revision"});M("Revision created.");load()}catch(x){M("Revision failed.")}}
 async function validate(id){try{const r=await api.post(`/contracts/${id}/validate/`);M(`${r.data.outcome}: ${r.data.passed} pass, ${r.data.failed} fail, ${r.data.unknown} unknown.`)}catch(x){M("Validation failed.")}}
 return <><PageTitle kicker="ENGINEERING GOVERNANCE" title="Interface contracts" desc="Create versioned integration requirements and preserve immutable profile snapshots."/><form className="panel form-grid" onSubmit={create}><label className="wide">Contract name<input required value={name} onChange={e=>N(e.target.value)} placeholder="e.g. Urban 72 / Pack 72 integration"/></label>{["vehicle","battery","station"].map(k=><label key={k}>{k}<select required value={sel[k]} onChange={e=>S({...sel,[k]:e.target.value})}><option value="">Select profile</option>{ps.filter(p=>p.component_type===k.toUpperCase()).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>)}<div className="wide"><button className="primary">＋ Create contract</button></div></form><p className="muted">{msg}</p><div className="contract-grid">{c.map(x=><div className="panel" key={x.id}><span className="eyebrow">{x.reference} · {x.status}</span><h3>{x.name}</h3><p>{x.vehicle_name||x.vehicle} / {x.battery_name||x.battery} / {x.station_name||x.station}</p><div className="contract-actions"><button className="secondary" onClick={()=>rev(x.id)}>＋ New revision</button><button className="secondary" onClick={()=>validate(x.id)}>Validate</button></div><small>{x.revisions?.length||0} revisions</small></div>)}</div>{!c.length&&<div className="empty">No interface contracts created yet.</div>}</>
}

function Datasets(){
 const[ws,W]=useState([]),[wid,S]=useState(""),[file,F]=useState(null),[sourceUrl,SU]=useState(""),[licence,LI]=useState(""),[items,I]=useState([]),[msg,M]=useState("");
 useEffect(()=>{Promise.all([api.get("/workspaces/"),api.get("/datasets/import/").catch(()=>({data:[]}))]).then(([w,d])=>{W(w.data);if(w.data[0])S(String(w.data[0].id));I(d.data||[])})},[]);
 async function upload(e){e.preventDefault();if(!wid||!file){M("Select a workspace and CSV file before uploading.");return}const fd=new FormData();fd.append("workspace",wid);fd.append("file",file);fd.append("source_url",sourceUrl);fd.append("licence",licence);try{const r=await api.post("/datasets/import/",fd,{headers:{"Content-Type":"multipart/form-data"}});I([r.data,...items]);M(`Imported metadata for ${r.data.filename}: ${r.data.row_count} rows.`)}catch(x){M(x.response?.data?.detail||"Upload failed.")}}
 return <><PageTitle kicker="DATA ENGINEERING" title="Dataset centre" desc="Prepare real-world technical datasets for traceable ingestion and mapping."/><div className="panel dataset-panel"><div className="eyebrow">CSV INGESTION</div><h3>Register a dataset</h3><p>Upload a CSV to retain the original file, calculate its SHA-256 hash and profile its schema, missing cells and duplicate rows. It does not automatically infer or certify component specifications.</p><form onSubmit={upload} className="upload-form"><label>Workspace<select value={wid} onChange={e=>S(e.target.value)}>{ws.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label><label>CSV file<input type="file" accept=".csv,text/csv" onChange={e=>F(e.target.files[0])} required/></label><label>Source URL<input value={sourceUrl} onChange={e=>SU(e.target.value)} placeholder="Original dataset URL"/></label><label>Licence / permission basis<input value={licence} onChange={e=>LI(e.target.value)} placeholder="e.g. CC BY 4.0 / permission pending"/></label><button className="primary">Upload and profile dataset</button></form><p className="muted">{msg}</p></div><div className="section-head"><div><h3>Imported datasets</h3><p>Dataset register</p></div></div><div className="table-wrap"><table><thead><tr><th>File</th><th>Rows</th><th>Columns</th><th>Quality flags</th><th>SHA-256</th><th>Status</th><th>Imported</th></tr></thead><tbody>{items.map(x=><tr key={x.id}><td>{x.filename}</td><td>{x.row_count}</td><td>{x.column_names?.join(", ")}</td><td>{x.quality_report?.duplicate_rows_detected||0} duplicate rows · {Object.values(x.quality_report?.missing_values_by_column||{}).reduce((a,b)=>a+b,0)} missing cells</td><td><small>{x.file_sha256?.slice(0,16)||"—"}…</small></td><td>{x.status}</td><td>{new Date(x.created_at).toLocaleDateString()}</td></tr>)}</tbody></table>{!items.length&&<div className="empty">No datasets registered. We will add source datasets and mapping workflows here.</div>}</div><div className="notice"><b>Dataset sourcing and licensing</b><p>For the next phase, source public datasets from Kaggle, government open-data portals, manufacturer technical sheets and standards documentation. Record source URL, licence, retrieval date, units, schema and evidence quality before importing. Do not mix unrelated vehicle datasets and claim interoperability.</p></div></>
}

function Simulator(){
 const[ws,W]=useState([]),[wid,S]=useState(""),[name,N]=useState("CAN bench test"),[frame,F]=useState('{"arbitration_id":384,"dlc":8,"data":[28,32,0,0,75,0,0,1]}'),[result,R]=useState(null),[history,H]=useState([]),[msg,M]=useState("");
 async function load(){const [w,h]=await Promise.all([api.get("/workspaces/"),api.get("/simulations/")]);W(w.data);if(w.data[0])S(String(w.data[0].id));H(h.data)}
 useEffect(()=>{load().catch(()=>{})},[]);
 async function run(e){e.preventDefault();try{const r=await api.post("/simulations/",{workspace:Number(wid),name,protocol:"CAN_DEMO_V1",frame:JSON.parse(frame)});R(r.data);M("Simulation record saved. This is a software validation, not a physical CAN-bus test.");load()}catch(x){M(x.response?.data?.detail||"Simulation failed. Check the JSON frame.")}}
 return <><PageTitle kicker="PROTOCOL ENGINEERING" title="BMS / CAN simulator" desc="Run deterministic validation against the documented demo frame schema and preserve each simulated result."/><div className="panel"><form className="form-grid" onSubmit={run}><label>Workspace<select value={wid} onChange={e=>S(e.target.value)}>{ws.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label><label>Test name<input value={name} onChange={e=>N(e.target.value)}/></label><label className="wide">CAN frame JSON<textarea rows="5" value={frame} onChange={e=>F(e.target.value)}/></label><div className="wide"><button className="primary">Run frame validation →</button></div></form><p className="muted">{msg}</p></div>{result&&<div className="panel result"><span className="eyebrow">{result.reference||"SIMULATION RESULT"}</span><h2>{result.outcome}</h2><pre className="code-output">{JSON.stringify(result,null,2)}</pre><p className="micro">Demo protocol only. No live vehicle, battery, CAN adapter or hardware interface is connected.</p></div>}<div className="section-head"><div><h3>Recent simulations</h3><p>Saved software validation runs</p></div></div><div className="table-wrap"><table><thead><tr><th>Reference</th><th>Name</th><th>Protocol</th><th>Outcome</th><th>Created</th></tr></thead><tbody>{history.map(x=><tr key={x.id}><td>{x.reference}</td><td>{x.name}</td><td>{x.protocol}</td><td>{x.outcome}</td><td>{new Date(x.created_at).toLocaleString()}</td></tr>)}</tbody></table>{!history.length&&<div className="empty">No simulator runs recorded yet.</div>}</div></>;
}

function Compliance(){
 const[ws,W]=useState([]),[wid,S]=useState(""),[items,I]=useState([]),[form,F]=useState({framework:"Kenya regulatory mapping",requirement_code:"",requirement_title:"",applicability:"TO_BE_CONFIRMED",status:"NOT_ASSESSED",evidence_description:"",source_url:""}),[msg,M]=useState("");
 async function load(id){const r=await api.get("/compliance/evidence/",{params:id?{workspace:id}:{}});I(r.data)}
 useEffect(()=>{api.get("/workspaces/").then(r=>{W(r.data);if(r.data[0]){S(String(r.data[0].id));load(r.data[0].id)}}).catch(()=>{})},[]);
 async function save(e){e.preventDefault();try{await api.post("/compliance/evidence/",{...form,workspace:Number(wid)});M("Evidence register entry saved. Applicability and legal status remain subject to qualified review.");load(wid)}catch(x){M(x.response?.data?.detail||JSON.stringify(x.response?.data||{})||"Could not save entry.")}}
 return <><PageTitle kicker="REGULATORY INTELLIGENCE" title="Compliance evidence register" desc="Track regulatory and standards-related obligations without treating an evidence entry as a certification."/><div className="panel"><form className="form-grid" onSubmit={save}><label>Workspace<select value={wid} onChange={e=>{S(e.target.value);load(e.target.value)}}>{ws.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label><label>Framework / source family<input value={form.framework} onChange={e=>F({...form,framework:e.target.value})}/></label><label>Requirement code<input value={form.requirement_code} onChange={e=>F({...form,requirement_code:e.target.value})}/></label><label>Requirement title<input required value={form.requirement_title} onChange={e=>F({...form,requirement_title:e.target.value})}/></label><label>Applicability<select value={form.applicability} onChange={e=>F({...form,applicability:e.target.value})}><option value="TO_BE_CONFIRMED">To be confirmed</option><option value="APPLIES">Applicable</option><option value="DOES_NOT_APPLY">Not applicable</option><option value="PARTIALLY_APPLIES">Partially applies</option></select></label><label>Status<select value={form.status} onChange={e=>F({...form,status:e.target.value})}><option value="NOT_ASSESSED">Not assessed</option><option value="EVIDENCE_REQUIRED">Evidence required</option><option value="UNDER_REVIEW">Under review</option><option value="SUPPORTED">Evidence recorded</option><option value="GAP">Gap identified</option></select></label><label className="wide">Evidence description<textarea rows="3" value={form.evidence_description} onChange={e=>F({...form,evidence_description:e.target.value})}/></label><label className="wide">Source URL<input value={form.source_url} onChange={e=>F({...form,source_url:e.target.value})}/></label><div className="wide"><button className="primary">＋ Add register entry</button></div></form><p className="muted">{msg}</p></div><div className="section-head"><div><h3>Requirement register</h3><p>Workspace-scoped evidence records</p></div></div><div className="table-wrap"><table><thead><tr><th>Framework</th><th>Code</th><th>Requirement</th><th>Applicability</th><th>Status</th><th>Source</th></tr></thead><tbody>{items.map(x=><tr key={x.id}><td>{x.framework}</td><td>{x.requirement_code}</td><td>{x.requirement_title}</td><td>{x.applicability}</td><td>{x.status}</td><td>{x.source_url?<a href={x.source_url} target="_blank" rel="noreferrer">Open ↗</a>:"—"}</td></tr>)}</tbody></table>{!items.length&&<div className="empty">No compliance evidence recorded. Add a requirement and attach authoritative evidence for review.</div>}</div><div className="notice"><b>Scope limitation</b><p>This is an evidence register, not legal advice, a compliance determination, KEBS/EPRA approval, IEC/ISO certification or homologation. Do not reproduce copyrighted standards text; record references and lawful evidence.</p></div></>;
}

function Team(){
 const[ws,W]=useState([]),[wid,S]=useState(""),[members,M]=useState([]),[username,U]=useState(""),[role,R]=useState("ENGINEER"),[msg,G]=useState("");
 async function load(id){const r=await api.get(`/workspaces/${id}/members/`);M(r.data)}
 useEffect(()=>{api.get("/workspaces/").then(r=>{W(r.data);if(r.data[0]){S(String(r.data[0].id));load(r.data[0].id)}}).catch(()=>{})},[]);
 async function add(e){e.preventDefault();try{await api.post(`/workspaces/${wid}/members/`,{username,role});G("Workspace membership saved.");U("");load(wid)}catch(x){G(x.response?.data?.detail||"Could not add member.")}}
 async function remove(id){try{await api.delete(`/workspaces/${wid}/members/?user_id=${id}`);G("Member removed.");load(wid)}catch(x){G(x.response?.data?.detail||"Could not remove member.")}}
 const selected=ws.find(x=>String(x.id)===wid);
 return <><PageTitle kicker="WORKSPACE GOVERNANCE" title="Workspace team" desc="Manage workspace-level access for engineers and read-only reviewers."/><div className="panel"><label>Workspace<select value={wid} onChange={e=>{S(e.target.value);load(e.target.value)}}>{ws.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label><p className="micro">Your role: {selected?.role||"—"}. Only the workspace owner can add or remove members. Members must register first.</p></div><form className="panel form-grid" onSubmit={add}><label>Existing username<input value={username} onChange={e=>U(e.target.value)} placeholder="Username of registered user" required/></label><label>Access role<select value={role} onChange={e=>R(e.target.value)}><option value="ENGINEER">Engineer — can edit</option><option value="VIEWER">Viewer — read only</option></select></label><div className="wide"><button className="primary" disabled={selected?.role!=="OWNER"}>＋ Add member</button></div><p className="muted wide">{msg}</p></form><div className="table-wrap"><table><thead><tr><th>Member</th><th>Role</th><th>Access</th><th>Action</th></tr></thead><tbody>{members.map(m=><tr key={m.user_id}><td>{m.username}</td><td>{m.role}</td><td>{m.role==="VIEWER"?"Read only":"Engineering access"}</td><td>{m.role!=="OWNER"&&selected?.role==="OWNER"?<button className="secondary" onClick={()=>remove(m.user_id)}>Remove</button>:"—"}</td></tr>)}</tbody></table>{!members.length&&<div className="empty">No team members loaded.</div>}</div></>;
}

export default App;

// ==========================================
// MOTOINTEROP SUPER ADMINISTRATOR CONTROL CENTRE
// ==========================================

function AdminControlCentre() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState("overview");
  const [dashboard, setDashboard] = useState(null);
  const [mobilityOps, setMobilityOps] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workspacePeople, setWorkspacePeople] = useState([]);
  const [workspaceCount, setWorkspaceCount] = useState(0);
  const [stations, setStations] = useState([]);

  const isSuperAdmin = Boolean(
    user?.is_superuser ||
    user?.role === "SUPER_ADMIN" ||
    user?.role === "super_admin"
  );

  useEffect(() => {
    Promise.all([
      api.get("/dashboard/").then((response) => setDashboard(response.data)).catch(() => setError("Engineering dashboard statistics are not available yet.")),
      api.get("/mobility/admin/overview/").then((response) => setMobilityOps(response.data)).catch(() => setMobilityOps(null)),
      api.get("/workspaces/").then(async (response) => {
        const rows = Array.isArray(response.data) ? response.data : (response.data?.results || []);
        setWorkspaceCount(rows.length);
        const memberSets = await Promise.all(rows.map((workspace) =>
          api.get(`/workspaces/${workspace.id}/members/`).then((r) =>
            (Array.isArray(r.data) ? r.data : []).map((person) => ({
              ...person, workspace_name: workspace.name
            }))
          ).catch(() => [])
        ));
        const unique = new Map();
        memberSets.flat().forEach((person) => {
          const key = person.user_id || person.username;
          if (!unique.has(key)) unique.set(key, person);
        });
        setWorkspacePeople(Array.from(unique.values()));
      }).catch(() => setWorkspacePeople([])),
      api.get("/mobility/stations/").then((response) => {
        const rows = Array.isArray(response.data) ? response.data : (response.data?.results || response.data?.stations || []);
        setStations(rows);
      }).catch(() => setStations([])),
    ]).finally(() => setLoading(false));
  }, []);

  const sections = [
    ["overview", "Overview"],
    ["users", "User directory"],
    ["organisations", "Organisations"],
    ["roles", "Roles & permissions"],
    ["previews", "Role previews"],
    ["mobility", "Mobility operations"],
    ["communications", "Communication centre"],
    ["monitoring", "System monitoring"],
    ["audit", "Audit log"],
  ];

  const modules = [
    ["Component catalogue", "Versioned technical profiles and evidence.", "/profiles", Boxes],
    ["Compatibility Lab", "Explainable compatibility screening.", "/lab", Zap],
    ["Analysis history", "Saved analysis runs and reports.", "/analyses", Activity],
    ["Interface contracts", "Requirements, snapshots and revisions.", "/contracts", ClipboardCheck],
    ["Dataset centre", "Imported datasets and profiling.", "/datasets", Database],
    ["BMS / CAN simulator", "Demo protocol frames and decoded signals.", "/simulator", Radio],
    ["Compliance evidence", "Requirements and supporting evidence.", "/compliance", ShieldCheck],
    ["Workspace team", "Workspace membership and collaboration.", "/team", Users],
  ];

  const statItems = [
    ["Registered profiles", dashboard?.profiles ?? "—"],
    ["Analysis runs", dashboard?.analyses ?? "—"],
    ["Interface contracts", dashboard?.contracts ?? "—"],
    ["Workspaces", dashboard?.workspaces ?? "—"],
    ["Protocol simulations", dashboard?.simulations ?? "—"],
    ["Compliance entries", dashboard?.compliance_entries ?? "—"],
  ];

  if (!isSuperAdmin) {
    return (
      <div className="admin-control-centre">
        <PageTitle
          kicker="ADMINISTRATIVE PREVIEW"
          title="Super Administrator Control Centre"
          desc="The interface is being prepared. Administrative access will be enabled after backend role assignment."
        />
        <div className="admin-notice">
          <ShieldCheck size={22} />
          <div>
            <b>Super Administrator access is not assigned to this account yet.</b>
            <p>
              We can continue designing and reviewing this frontend, but real
              administrative access and protected operations will remain disabled
              until Django assigns and verifies the Super Administrator role.
            </p>
          </div>
        </div>
        <div className="admin-module-grid">
          {modules.map(([name, description, path, Icon]) => (
            <Link to={path} className="admin-module-card" key={path}>
              <div className="admin-module-icon"><Icon size={23} /></div>
              <h3>{name}</h3>
              <p>{description}</p>
              <strong>Open module →</strong>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-control-centre">
      <PageTitle
        kicker="PLATFORM GOVERNANCE"
        title="Super Administrator Control Centre"
        desc="A central workspace for platform oversight, operational inspection and administration."
      />

      <div className="admin-welcome">
        <div>
          <span className="admin-label"><ShieldCheck size={17} /> SUPER ADMINISTRATOR</span>
          <h2>Welcome, {user?.username || "Administrator"}.</h2>
          <p>
            Review platform activity, inspect workspaces and navigate every
            MotoInterop engineering module from one control centre.
          </p>
        </div>
        <div className="admin-welcome-icon"><ShieldCheck size={54} /></div>
      </div>

      <nav className="admin-section-tabs" aria-label="Administrator sections">
        {sections.map(([key, label]) => (
          <button
            type="button"
            key={key}
            className={activeSection === key ? "active" : ""}
            onClick={() => setActiveSection(key)}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeSection === "overview" && (
        <div className="sa-dashboard">
          <div className="sa-topline"><div><span className="sa-overline">LIVE PLATFORM INTELLIGENCE</span><h2>Platform command overview</h2><p>Operational picture across MotoInterop workspaces, people and mobility services.</p></div><span className="sa-live"><i/> Connected data view</span></div>
          <div className="sa-kpis">
            {[
              ["Registered profiles", dashboard?.profiles ?? "—", "Technical catalogue", Boxes],
              ["Analysis runs", dashboard?.analyses ?? "—", "Engineering activity", Activity],
              ["Workspaces", workspaceCount || dashboard?.workspaces || "—", "Accessible workspaces", LayoutDashboard],
              ["Open bookings", mobilityOps?.bookings_open ?? "—", "Mobility operations", Bike],
              ["Pending drivers", mobilityOps?.drivers_pending ?? "—", "Verification queue", Users],
              ["Open support", mobilityOps?.support_open ?? "—", "Support workload", Bell],
            ].map(([label,value,caption,Icon])=><article className="sa-kpi" key={label}><div className="sa-kpi-icon"><Icon size={18}/></div><span>{label}</span><strong>{value}</strong><small>{caption}</small></article>)}
          </div>
          <div className="sa-main-grid">
            <section className="sa-panel sa-progress"><div className="sa-panel-head"><div><span className="sa-overline">ENGINEERING PROGRESSION</span><h3>Platform activity indicators</h3></div><span className="sa-chip">Current totals</span></div>
              <div className="sa-bars">{[["Profiles",dashboard?.profiles||0],["Analyses",dashboard?.analyses||0],["Contracts",dashboard?.contracts||0],["Simulations",dashboard?.simulations||0],["Compliance",dashboard?.compliance_entries||0]].map(([label,value])=><div className="sa-bar-col" key={label}><b>{value}</b><div className="sa-bar-track"><i style={{height:`${Math.max(3,Math.min(100,(Number(value)||0)/Math.max(1,...[dashboard?.profiles,dashboard?.analyses,dashboard?.contracts,dashboard?.simulations,dashboard?.compliance_entries].map(Number))*100))}%`}}/></div><small>{label}</small></div>)}</div>
            </section>
            <section className="sa-panel sa-health"><div className="sa-panel-head"><div><span className="sa-overline">SERVICE STATUS</span><h3>Operational health</h3></div><Activity size={20}/></div>
              {[["Mobility bookings",mobilityOps?.bookings_open],["Support queue",mobilityOps?.support_open],["Pending payments",mobilityOps?.payments_pending],["Failed notifications",mobilityOps?.notifications_failed]].map(([label,value])=><div className="sa-health-row" key={label}><span>{label}</span><b>{value ?? "Unavailable"}</b></div>)}<p className="sa-footnote">Unavailable means the connected endpoint did not provide that metric; it is not assumed to be zero.</p>
            </section>
            <section className="sa-panel sa-map-panel"><div className="sa-panel-head"><div><span className="sa-overline">GEOSPATIAL OPERATIONS</span><h3>Mobility network map</h3></div><span className="sa-chip">{stations.length} station records</span></div>
              <iframe title="MotoInterop illustrative mobility operations map" src="https://www.openstreetmap.org/export/embed.html?bbox=36.65%2C-1.38%2C37.05%2C-1.15&layer=mapnik" loading="lazy"/><div className="sa-map-foot"><MapPin size={15}/> Nairobi overview. Live GPS pins require station or vehicle coordinates from connected APIs.</div>
            </section>
            <section className="sa-panel sa-people-panel"><div className="sa-panel-head"><div><span className="sa-overline">PARTICIPANT DIRECTORY</span><h3>People across workspaces</h3></div><button className="sa-text-button" onClick={()=>setActiveSection("users")}>View directory ↗</button></div>
              {workspacePeople.length ? <div className="sa-people-grid">{workspacePeople.slice(0,8).map(person=><article className="sa-person" key={person.user_id||person.username}><div className="sa-avatar">{String(person.username||"U").slice(0,1).toUpperCase()}</div><div className="sa-person-info"><b>{person.username}</b><span>{person.department || String(person.role||"MEMBER").replaceAll("_"," ")}</span><small>{person.phone_number || "Phone not provided"} · {person.workspace_name||"MotoInterop workspace"}</small></div></article>)}</div> : <div className="sa-empty"><Users size={24}/><b>No participant records returned</b><span>No accessible workspace members were returned by the current API.</span></div>}
              <p className="sa-footnote">Phone numbers display only where participants have supplied them; department labels are derived from their registered MotoInterop role.</p>
            </section>
          </div>
          <section className="sa-panel sa-activity-panel"><div className="sa-panel-head"><div><span className="sa-overline">ADMINISTRATIVE WATCH</span><h3>Operational activity feed</h3></div><span className="sa-chip">API-backed</span></div>
            {[
              ["Mobility operations",mobilityOps ? "Protected operations summary loaded" : "Mobility summary unavailable",mobilityOps ? "Available" : "Pending"],
              ["Workspace directory",workspacePeople.length ? `${workspacePeople.length} unique participants loaded` : "No participants returned","Directory"],
              ["Station registry",stations.length ? `${stations.length} station records loaded` : "No station records returned","Map"],
              ["Engineering dashboard",dashboard ? "Engineering metrics loaded" : "Engineering metrics unavailable","Metrics"],
            ].map(([title,detail,status])=><div className="sa-feed-row" key={title}><span className="sa-feed-mark"><Activity size={16}/></span><div><b>{title}</b><small>{detail}</small></div><em>{status}</em></div>)}
          </section>
        </div>
      )}{activeSection === "users" && (
        <div className="admin-content-panel">
          <h3>User directory</h3>
          <p>Search, inspect, suspend and manage platform accounts will be connected here.</p>
          <div className="admin-empty-state">
            <Users size={30} />
            <b>User management API not connected</b>
            <span>This is a frontend placeholder. No user records are being changed.</span>
          </div>
        </div>
      )}

      {activeSection === "organisations" && (
        <div className="admin-content-panel">
          <h3>Organisation management</h3>
          <p>Review manufacturers, fleet operators, station operators and partner organisations.</p>
          <div className="admin-empty-state">
            <Boxes size={30} />
            <b>Organisation directory not connected</b>
            <span>Organisation records and verification workflows will be integrated later.</span>
          </div>
        </div>
      )}

      {activeSection === "roles" && (
        <div className="admin-content-panel">
          <h3>Roles and permissions</h3>
          <p>Planned access categories for the MotoInterop ecosystem.</p>
          <div className="admin-role-grid">
            {[
              ["Super Administrator", "Platform-wide oversight and administration."],
              ["Platform Administrator", "Restricted operational administration."],
              ["Engineer", "Technical profiles, analysis and evidence."],
              ["Manufacturer", "Products, batteries and vehicle information."],
              ["Rider / Owner", "Motorcycle, swaps, wallet and servicing."],
              ["Swap-station Operator", "Station inventory and swap operations."],
              ["Fleet Manager", "Fleet vehicles and maintenance."],
              ["Other participants", "Mechanics, dealers, researchers and partners."],
            ].map(([name, description]) => (
              <div className="admin-role-card" key={name}>
                <b>{name}</b><span>{description}</span>
              </div>
            ))}
          </div>
          <div className="admin-notice">
            <ShieldCheck size={22} />
            <div><b>Permission enforcement is a backend responsibility.</b>
              <p>This screen describes the planned roles; it does not grant privileges.</p>
            </div>
          </div>
        </div>
      )}

      {activeSection === "previews" && (
        <div className="admin-content-panel">
          <h3>Role dashboard previews</h3>
          <p>Use these links to inspect the current workspace modules. Dedicated role dashboards are still being designed.</p>
          <div className="admin-role-grid">
            {[
              ["Engineering workspace", "/"],
              ["Component catalogue", "/profiles"],
              ["Compatibility Lab", "/lab"],
              ["Swap / fleet experiences", "/team"],
              ["Rider / motorcycle owner", "/rider"],
              ["Swap-station operator", "/station-operator"],
              ["Manufacturer workspace", "/manufacturer"],
              ["Fleet manager", "/fleet-manager"],
              ["Mechanic / Service Centre", "/mechanic"],
              ["Dealer / Distributor", "/dealer"],
              ["Researcher / University", "/researcher"],
              ["Regulator / Inspector", "/regulator"],
              ["Platform Administrator", "/platform-admin"],
            ].map(([name, path]) => (
              <Link className="admin-role-card admin-role-link" to={path} key={name}>
                <b>{name}</b><span>Open current frontend view →</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {activeSection === "mobility" && (
        <div className="admin-content-panel">
          <h3>Mobility operations</h3>
          <p>Live counts from the protected mobility operations endpoint. Access requires a Django staff/superuser account.</p>
          {mobilityOps ? <div className="admin-stat-grid">{[["Drivers pending",mobilityOps.drivers_pending],["Unverified stations",mobilityOps.stations_pending],["Open bookings",mobilityOps.bookings_open],["Open support",mobilityOps.support_open],["Pending payments",mobilityOps.payments_pending],["Failed notifications",mobilityOps.notifications_failed]].map(([label,value])=><div className="admin-stat-card" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div> : <div className="admin-empty-state"><b>Mobility admin data unavailable</b><span>Ensure this account is marked as staff/superuser in Django.</span></div>}
          <div className="admin-role-grid">
            {[["Bookings","Booking API and lifecycle are available for local integration testing"],["Drivers","Driver verification status is enforced before accepting requests"],["Stations","Operator-submitted stations remain unverified until reviewed"],["Safety","Support and emergency incident intake is available; no dispatch partnership is implied"]].map(([name,detail])=><div className="admin-role-card" key={name}><b>{name}</b><span>{detail}</span></div>)}
          </div>
        </div>
      )}

      {activeSection === "communications" && (
        <div className="admin-content-panel">
          <h3>Communication centre</h3>
          <p>Manage communication providers, consent, templates and delivery records. Configure secrets in backend/.env, never in browser code.</p>
          <div className="admin-role-grid">
              {[["OTP / SMS","HashSMS adapter integrated; API connection verified; live delivery requires wallet funding and an end-to-end send test."],["Email","SMTP delivery configuration required"],["WhatsApp","Real inbound messages verified, stored and linked to user accounts; outbound business-initiated messaging remains restricted by Meta account and verification requirements."],["In-app","Notification records and user inbox API available"],["AI Copilot","Role-aware fixed-guidance preview; AI provider not connected"]].map(([name,detail])=><div className="admin-role-card" key={name}><b>{name}</b><span>{detail}</span></div>)}
          </div>
        </div>
      )}

      {activeSection === "monitoring" && (
        <div className="admin-content-panel">
          <h3>System monitoring</h3>
          <p>Operational status panels for API health, background jobs, payment services and telemetry.</p>
          <div className="admin-role-grid">
            {[
              ["Django API", "Live health endpoint not connected"],
              ["M-Pesa Daraja", "STK Push and callback foundation; sandbox credentials and callback URL required"],
              ["GPS / Maps", "Browser GPS pings and OpenStreetMap embed; road routing provider pending"],
              ["Notifications", "SMS, email, WhatsApp and in-app adapters; provider credentials required"],
            ].map(([name, status]) => (
              <div className="admin-role-card" key={name}>
                <b>{name}</b><span>{status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === "audit" && (
        <div className="admin-content-panel">
          <h3>Administrative audit log</h3>
          <p>Administrative actions, permission changes, payment events and sensitive access will be recorded here.</p>
          <div className="admin-empty-state">
            <ClipboardCheck size={30} />
            <b>Audit log API not connected</b>
            <span>No audit events are being fabricated or displayed as real activity.</span>
          </div>
        </div>
      )}
    </div>
  );
}


// ==========================================
// RIDER / MOTORCYCLE OWNER DASHBOARD
// Frontend demonstration: live integrations pending
// ==========================================

function RiderDashboard() {
  const [tab,setTab]=useState("Home");
  const [online,setOnline]=useState(false);
  const [requests,setRequests]=useState([]);
  const [activeRide,setActiveRide]=useState(null);
  const [history,setHistory]=useState([]);
  const [notice,setNotice]=useState("");
  const [notifications,setNotifications]=useState([]);
  const [chatOpen,setChatOpen]=useState(false);
  const [chatDraft,setChatDraft]=useState("");
  const [tripPin,setTripPin]=useState("");
  const [passengerConfirmed,setPassengerConfirmed]=useState(false);
  const [filter,setFilter]=useState("All");
  const [lastSync,setLastSync]=useState(null);
  const latestRef=useRef({activeRide,requests});
  latestRef.current={activeRide,requests};
  const onlineRef=useRef(online);
  onlineRef.current=online;
  const seenRequestIds=useRef(new Set());
  const sharedKey="motointerop_shared_rides_v1";

  const readShared=()=>{
    try{return JSON.parse(localStorage.getItem(sharedKey)||"[]");}
    catch{return [];}
  };
  const writeShared=(items)=>{
    localStorage.setItem(sharedKey,JSON.stringify(items));
    window.dispatchEvent(new Event("motointerop-rides-updated"));
  };
  const patchRide=(id,patch)=>{
    const all=readShared();
    writeShared(all.map(item=>String(item.id)===String(id)?{...item,...patch,updated_at:new Date().toISOString()}:item));
  };
  const flash=(message)=>{
    setNotice(message);
    window.setTimeout(()=>setNotice(""),4500);
  };
  const syncBookings=()=>{
    const all=readShared();
    const incoming=all.filter(item=>["REQUESTED","PENDING","NEW"].includes(String(item.status||"REQUESTED").toUpperCase()));
    const mapped=incoming.map(item=>({
      ...item,
      sourceBookingId:item.id,
      rider:item.passenger_name||"MotoInterop passenger",
      pickup:item.pickup_label||item.pickup||"Pickup point",
      drop:item.destination_label||item.drop||"Destination",
      fare:Number(item.estimated_fare||0),
      passengerPhone:item.passenger_phone||"",
      createdLabel:item.created_at?new Date(item.created_at).toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"}):"Just now"
    }));
    const previousIds=new Set(latestRef.current.requests.map(item=>String(item.sourceBookingId)));
    const fresh=mapped.filter(item=>!previousIds.has(String(item.sourceBookingId))&&!seenRequestIds.current.has(String(item.sourceBookingId)));
    fresh.forEach(item=>seenRequestIds.current.add(String(item.sourceBookingId)));
    if(fresh.length){
      setNotifications(current=>[...fresh.map(item=>({id:`req-${item.sourceBookingId}`,title:"New passenger ride request",detail:`${item.pickup} → ${item.drop}`,time:"Just now"})),...current]);
      if("Notification" in window && Notification.permission==="granted" && onlineRef.current){
        fresh.forEach(item=>new Notification("MotoInterop · New ride request",{body:`${item.pickup} → ${item.drop} · KES ${item.fare}`}));
      }
    }
    setRequests(mapped);
    const currentActive=latestRef.current.activeRide;
    const accepted=all.find(item=>["ACCEPTED","DRIVER_ARRIVED","DRIVER_ARRIVING","ARRIVED","IN_PROGRESS"].includes(String(item.status||"").toUpperCase()) && item.driver_workspace==="rider-owner");
    if(accepted && (!currentActive || String(currentActive.sourceBookingId)!==String(accepted.id))){
      setActiveRide(current=>current&&String(current.sourceBookingId)===String(accepted.id)?{...current,...accepted}:{...accepted,sourceBookingId:accepted.id,stage:accepted.status==="IN_PROGRESS"?2:accepted.status==="DRIVER_ARRIVED"||accepted.status==="ARRIVED"?1:0});
    } else if(!accepted && currentActive){
      const latest=all.find(item=>String(item.id)===String(currentActive.sourceBookingId));
      if(!latest || ["COMPLETED","CANCELLED","CANCELLED_BY_DRIVER"].includes(String(latest.status||"").toUpperCase())) setActiveRide(null);
      else setActiveRide(current=>({...current,...latest}));
    }
    setHistory(all.filter(item=>["COMPLETED","CANCELLED","CANCELLED_BY_DRIVER"].includes(String(item.status||"").toUpperCase()) && item.driver_workspace==="rider-owner"));
    setLastSync(new Date());
  };

  useEffect(()=>{
    syncBookings();
    const handle=()=>syncBookings();
    window.addEventListener("storage",handle);
    window.addEventListener("motointerop-rides-updated",handle);
    const timer=window.setInterval(syncBookings,1200);
    return ()=>{window.removeEventListener("storage",handle);window.removeEventListener("motointerop-rides-updated",handle);window.clearInterval(timer);};
  },[]);

  useEffect(()=>{
    if(!notice)return;
    const timer=window.setTimeout(()=>setNotice(""),4500);
    return ()=>window.clearTimeout(timer);
  },[notice]);

  const requestNotifications=async()=>{
    if(!("Notification" in window)){flash("Browser notifications are not supported here. In-app alerts remain active.");return;}
    const permission=await Notification.requestPermission();
    flash(permission==="granted"?"Ride alerts enabled on this browser.":"Browser notifications were not enabled.");
  };
  const toggleOnline=()=>{
    const next=!online;
    setOnline(next);
    setNotifications(current=>[{id:Date.now(),title:next?"You are online":"You are offline",detail:next?"You can now receive passenger ride requests.":"You will not receive new ride requests until you go online.",time:"Just now"},...current]);
    flash(next?"You're online. Waiting for nearby passenger requests.":"You're offline. New requests are paused.");
  };
  const acceptRide=(ride)=>{
    if(!online){flash("Go online before accepting passenger requests.");return;}
    const driver={status:"ACCEPTED",driver_workspace:"rider-owner",driver_name:"MotoInterop Rider",driver_vehicle:"Electric motorcycle",driver_plate:"Assigned vehicle",driver_rating:"New rider",driver_eta_minutes:4,driver_status_note:"Your rider accepted the request and is heading to pickup."};
    patchRide(ride.sourceBookingId,driver);
    setActiveRide({...ride,...driver,sourceBookingId:ride.sourceBookingId,stage:0});
    setRequests(current=>current.filter(item=>String(item.sourceBookingId)!==String(ride.sourceBookingId)));
    setPassengerConfirmed(false);
    setTripPin("");
    setTab("Active trip");
    setNotifications(current=>[{id:Date.now(),title:"Ride accepted",detail:`You accepted ${ride.rider}'s journey.`,time:"Just now"},...current]);
    flash("Ride accepted. The passenger's Activity has been updated.");
  };
  const declineRide=(ride)=>{
    patchRide(ride.sourceBookingId,{status:"DECLINED_BY_RIDER",driver_workspace:"rider-owner",driver_status_note:"The rider could not accept this request."});
    setRequests(current=>current.filter(item=>String(item.sourceBookingId)!==String(ride.sourceBookingId)));
    flash("Request declined. The passenger booking has been updated.");
  };
  const advanceTrip=()=>{
    if(!activeRide)return;
    if(activeRide.stage===0){
      patchRide(activeRide.sourceBookingId,{status:"DRIVER_ARRIVED",driver_status_note:"Your rider has arrived at the pickup point."});
      setActiveRide(current=>({...current,stage:1,status:"DRIVER_ARRIVED"}));
      flash("Arrival confirmed. The passenger has been notified.");
    }else if(activeRide.stage===1){
      if(!passengerConfirmed){flash("Confirm the passenger and check their trip PIN before starting.");return;}
      if(tripPin.trim()!=="4821"){flash("For this presentation demo, enter passenger PIN 4821.");return;}
      patchRide(activeRide.sourceBookingId,{status:"IN_PROGRESS",driver_status_note:"Your journey is in progress."});
      setActiveRide(current=>({...current,stage:2,status:"IN_PROGRESS"}));
      flash("Trip started. Passenger journey status is now in progress.");
    }else{
      patchRide(activeRide.sourceBookingId,{status:"COMPLETED",driver_status_note:"Your trip has been completed. Thank you for riding with MotoInterop."});
      setHistory(current=>[{...activeRide,status:"COMPLETED",completed_at:new Date().toISOString()},...current]);
      setActiveRide(null);setTripPin("");setPassengerConfirmed(false);setChatOpen(false);setTab("Home");
      flash("Trip completed successfully. The passenger's Activity has been updated.");
    }
  };
  const sendMessage=()=>{
    if(!chatDraft.trim()||!activeRide)return;
    const message={from:"Rider",text:chatDraft.trim(),time:new Date().toLocaleTimeString("en-KE",{hour:"2-digit",minute:"2-digit"})};
    const all=readShared();
    const booking=all.find(item=>String(item.id)===String(activeRide.sourceBookingId));
    patchRide(activeRide.sourceBookingId,{messages:[...(booking?.messages||[]),message]});
    setChatDraft("");
    flash("Message added to the shared demonstration conversation.");
  };
  const activeRequests=filter==="All"?requests:requests.filter(item=>String(item.ride_category||"").toLowerCase().includes(filter.toLowerCase()));
  const activeCount=requests.length;
  const mapSrc=activeRide?.pickup_latitude&&activeRide?.pickup_longitude&&activeRide?.destination_latitude&&activeRide?.destination_longitude
    ?`https://maps.google.com/maps?saddr=${activeRide.pickup_latitude},${activeRide.pickup_longitude}&daddr=${activeRide.destination_latitude},${activeRide.destination_longitude}&output=embed`
    :null;
  const nav=[["Home","⌂"],["Requests","⇄"],["Active trip","⌖"],["Earnings","↗"],["Vehicle","🏍"],["Safety","◇"],["Notifications","♧"]];

  return <div className="rider-dispatch-app">
    <aside className="rider-dispatch-sidebar">
      <div className="rider-dispatch-brand"><span>M</span><div><b>MOTO<span>INTEROP</span></b><small>RIDER PARTNER</small></div></div>
      <div className="rider-dispatch-profile"><div className="rider-dispatch-avatar">R</div><div><b>Rider account</b><small>Electric motorcycle partner</small></div><i className={online?"is-online":""}/></div>
      <div className="rider-dispatch-nav-label">YOUR WORKSPACE</div>
      <nav>{nav.map(([label,icon])=><button key={label} className={tab===label?"active":""} onClick={()=>setTab(label)}><span>{icon}</span>{label}{label==="Requests"&&activeCount>0&&<em>{activeCount}</em>}</button>)}</nav>
      <div className="rider-dispatch-sidebar-foot"><span>DEMONSTRATION MODE</span><small>Passenger and rider workspaces connect on the same browser origin.</small><button onClick={requestNotifications}>Enable browser alerts</button></div>
    </aside>
    <main className="rider-dispatch-main">
      <header className="rider-dispatch-topbar"><div><span>MOTOINTEROP / RIDER PARTNER</span><b>{tab==="Home"?"Your driving dashboard":tab}</b></div><div className="rider-dispatch-top-actions"><span className={`rider-dispatch-status ${online?"online":""}`}><i/>{online?"ONLINE":"OFFLINE"}</span><button className={`rider-dispatch-online-btn ${online?"go-offline":""}`} onClick={toggleOnline}>{online?"Go offline":"Go online"}</button><button className="rider-dispatch-bell" onClick={()=>setTab("Notifications")} aria-label="Notifications">♧{notifications.length>0&&<i>{notifications.length}</i>}</button></div></header>
      {notice&&<div className="rider-dispatch-toast" role="status"><span>✓</span>{notice}<button onClick={()=>setNotice("")}>×</button></div>}
      {tab==="Home"&&<div className="rider-dispatch-content">
        <section className="rider-dispatch-welcome"><div><span className="rider-dispatch-eyebrow">MOTOINTEROP DRIVER NETWORK · NAIROBI</span><h1>{online?"You're online.":"Your next ride starts here."}</h1><p>{online?"You're visible to the passenger dispatch demo. Keep this workspace open to receive requests.":"Go online when you're ready to receive passenger bookings around your service area."}</p><button onClick={toggleOnline}>{online?"Pause new requests":"Go online and receive rides"} <b>→</b></button></div><div className="rider-dispatch-welcome-art"><div className="rider-dispatch-map-grid"/><span className="rider-dispatch-map-pin">⌖</span><span className="rider-dispatch-bike">🏍</span><small>NAIROBI · E-MOBILITY NETWORK</small></div></section>
        <div className="rider-dispatch-stats"><article><span>REQUESTS WAITING</span><b>{activeCount}</b><small>{online?"Available to accept":"Go online to receive rides"}</small></article><article><span>ACTIVE JOURNEY</span><b>{activeRide?"1":"0"}</b><small>{activeRide?activeRide.status||"Accepted":"No active passenger"}</small></article><article><span>COMPLETED DEMO TRIPS</span><b>{history.filter(item=>item.status==="COMPLETED").length}</b><small>From connected bookings</small></article><article><span>CONNECTION</span><b className="rider-dispatch-connected">● {lastSync?"Ready":"Starting"}</b><small>Passenger booking sync</small></article></div>
        <div className="rider-dispatch-home-grid"><section className="rider-dispatch-panel"><div className="rider-dispatch-panel-head"><div><span className="rider-dispatch-eyebrow">PASSENGER DISPATCH</span><h2>New ride requests</h2></div><button onClick={()=>setTab("Requests")}>View requests →</button></div>{requests.slice(0,3).map(item=><article className="rider-dispatch-request-row" key={item.sourceBookingId}><div className="rider-dispatch-request-avatar">P</div><div className="rider-dispatch-request-route"><b>{item.pickup} <i>→</i> {item.drop}</b><small>{item.rider} · {item.createdLabel}</small></div><strong>KES {item.fare.toLocaleString("en-KE")}</strong><button disabled={!online||!!activeRide} onClick={()=>acceptRide(item)}>Accept</button></article>)}{requests.length===0&&<div className="rider-dispatch-empty"><span>⌖</span><b>{online?"Waiting for passenger requests":"You're offline"}</b><p>{online?"When a passenger books a ride, the request will appear here.":"Go online to become available for passenger bookings."}</p></div>}</section>
        <section className="rider-dispatch-panel rider-dispatch-status-panel"><span className="rider-dispatch-eyebrow">SHIFT STATUS</span><h2>{online?"Available for rides":"Not accepting requests"}</h2><div className={`rider-dispatch-big-status ${online?"online":""}`}><i/>{online?"ONLINE":"OFFLINE"}</div><p>{online?"Passenger bookings from the connected workspace will appear in your requests.":"You control your availability. Going offline pauses new dispatch requests."}</p><button onClick={toggleOnline}>{online?"Go offline":"Go online"}</button><small>Last sync: {lastSync?lastSync.toLocaleTimeString("en-KE"):"Waiting"}</small></section></div>
        <section className="rider-dispatch-panel"><div className="rider-dispatch-panel-head"><div><span className="rider-dispatch-eyebrow">HOW DISPATCH WORKS</span><h2>Your ride workflow</h2></div></div><div className="rider-dispatch-workflow">{["Go online","Receive request","Accept passenger","Arrive at pickup","Start and complete trip"].map((item,i)=><div key={item}><span>{String(i+1).padStart(2,"0")}</span><b>{item}</b></div>)}</div></section>
      </div>}
      {tab==="Requests"&&<div className="rider-dispatch-content"><div className="rider-dispatch-page-heading"><span className="rider-dispatch-eyebrow">LIVE DISPATCH QUEUE</span><h1>Passenger ride requests.</h1><p>Requests created from the MotoInterop passenger booking workspace appear here.</p></div><div className="rider-dispatch-filter">{["All","Swift","Comfort","Range","Utility"].map(value=><button className={filter===value?"selected":""} onClick={()=>setFilter(value)}>{value}</button>)}<span>{activeRequests.length} requests</span></div>{activeRequests.map(item=><article className="rider-dispatch-request-card" key={item.sourceBookingId}><div className="rider-dispatch-request-card-head"><span>NEW PASSENGER REQUEST · {item.reference||`MIO-${item.sourceBookingId}`}</span><small>{item.createdLabel}</small></div><div className="rider-dispatch-stops"><div><i className="pickup"/> <span><small>PICKUP</small><b>{item.pickup}</b></span></div><div><i className="drop"/> <span><small>DROP-OFF</small><b>{item.drop}</b></span></div></div><div className="rider-dispatch-request-details"><span><small>PASSENGER</small><b>{item.rider}</b></span><span><small>RIDE TYPE</small><b>{item.ride_category||"Electric motorcycle"}</b></span><span><small>ESTIMATED FARE</small><b>KES {item.fare.toLocaleString("en-KE")}</b></span></div><div className="rider-dispatch-card-actions"><button className="rider-dispatch-accept" disabled={!online||!!activeRide} onClick={()=>acceptRide(item)}>{!online?"Go online to accept":activeRide?"Finish current trip":"Accept ride request"}</button><button className="rider-dispatch-decline" onClick={()=>declineRide(item)}>Decline</button></div></article>)}{activeRequests.length===0&&<div className="rider-dispatch-panel rider-dispatch-empty"><span>⌖</span><b>No passenger requests yet</b><p>Keep this page open. A new booking made in the passenger workspace will appear here automatically.</p></div>}</div>}
      {tab==="Active trip"&&<div className="rider-dispatch-content"><div className="rider-dispatch-page-heading"><span className="rider-dispatch-eyebrow">PASSENGER CONNECTION</span><h1>{activeRide?"Your active journey.":"No active journey."}</h1><p>{activeRide?"Keep the passenger informed and update each trip milestone.":"Accept a passenger request to start a journey."}</p></div>{activeRide?<section className="rider-dispatch-panel rider-dispatch-active"><div className="rider-dispatch-active-head"><div><span className="rider-dispatch-eyebrow">BOOKING {activeRide.reference||activeRide.sourceBookingId}</span><h2>{activeRide.pickup_label||activeRide.pickup} <i>→</i> {activeRide.destination_label||activeRide.drop}</h2></div><span className="rider-dispatch-trip-status">{activeRide.status||"ACCEPTED"}</span></div>{mapSrc?<iframe title="Passenger journey route" src={mapSrc} loading="lazy"/>:<div className="rider-dispatch-map-fallback"><span>⌖</span><b>Passenger route</b><p>{activeRide.pickup_label||activeRide.pickup} → {activeRide.destination_label||activeRide.drop}</p><small>GPS coordinates will appear here when supplied by the passenger booking.</small></div>}<div className="rider-dispatch-passenger"><div className="rider-dispatch-request-avatar">P</div><div><b>{activeRide.passenger_name||activeRide.rider||"Passenger"}</b><small>Passenger · {activeRide.passenger_phone||"Phone not shared"}</small></div><button onClick={()=>setChatOpen(value=>!value)}>Message</button><a href={activeRide.passenger_phone?`tel:${activeRide.passenger_phone}`:undefined} onClick={event=>{if(!activeRide.passenger_phone){event.preventDefault();flash("Passenger phone number is not available.");}}}>Call</a></div>{chatOpen&&<div className="rider-dispatch-chat"><div className="rider-dispatch-chat-log">{(activeRide.messages||[]).map((message,index)=><p key={index}><b>{message.from}</b> {message.text}<small>{message.time}</small></p>)}</div><form onSubmit={event=>{event.preventDefault();sendMessage();}}><input value={chatDraft} onChange={event=>setChatDraft(event.target.value)} placeholder="Message your passenger…"/><button>Send</button></form></div>}<div className="rider-dispatch-progress">{["Request accepted","Arrived at pickup","Journey in progress","Completed"].map((label,index)=><div className={index<=(activeRide.stage??0)?"done":""} key={label}><i>{index<(activeRide.stage??0)?"✓":index+1}</i><span>{label}</span></div>)}</div>{activeRide.stage===1&&<div className="rider-dispatch-verify"><label><input type="checkbox" checked={passengerConfirmed} onChange={event=>setPassengerConfirmed(event.target.checked)}/> I have confirmed the passenger's identity.</label><input value={tripPin} onChange={event=>setTripPin(event.target.value)} placeholder="Passenger trip PIN (demo: 4821)"/></div>}<button className="rider-dispatch-next" onClick={advanceTrip}>{activeRide.stage===0?"I've arrived at pickup":activeRide.stage===1?"Start passenger journey":"Complete journey"}</button><p className="rider-dispatch-demo-note">Trip milestones are synchronised with the passenger Activity view in this browser demonstration.</p></section>:<button className="rider-dispatch-accept" onClick={()=>setTab("Requests")}>View passenger requests →</button>}</div>}
      {tab==="Earnings"&&<div className="rider-dispatch-content"><div className="rider-dispatch-page-heading"><span className="rider-dispatch-eyebrow">RIDER PERFORMANCE</span><h1>Earnings and trip history.</h1><p>Completed passenger requests and their recorded fare estimates.</p></div><div className="rider-dispatch-stats"><article><span>COMPLETED RIDES</span><b>{history.filter(item=>item.status==="COMPLETED").length}</b><small>Connected bookings</small></article><article><span>DEMO GROSS FARES</span><b>KES {history.filter(item=>item.status==="COMPLETED").reduce((sum,item)=>sum+Number(item.final_fare??item.estimated_fare??0),0).toLocaleString("en-KE")}</b><small>Indicative fare totals</small></article></div><section className="rider-dispatch-panel">{history.length?history.map(item=><div className="rider-dispatch-history-row" key={item.id}><span>✓</span><div><b>{item.pickup_label||item.pickup} → {item.destination_label||item.drop}</b><small>{item.passenger_name||"Passenger"} · {item.status}</small></div><strong>KES {Number(item.final_fare??item.estimated_fare??0).toLocaleString("en-KE")}</strong></div>):<div className="rider-dispatch-empty"><b>No completed trips yet</b><p>Completed journeys will be recorded here.</p></div>}</section></div>}
      {tab==="Vehicle"&&<div className="rider-dispatch-content"><div className="rider-dispatch-page-heading"><span className="rider-dispatch-eyebrow">VEHICLE READINESS</span><h1>Your motorcycle.</h1><p>Keep your electric motorcycle ready before accepting a shift.</p></div><div className="rider-dispatch-vehicle-grid"><article><span>🏍</span><h2>Electric motorcycle</h2><p>Vehicle assignment and registration details can be configured for this rider account.</p><b>Assignment status · Demo</b></article><article><span>⚡</span><h2>Battery readiness</h2><p>Check your battery state and plan a swap before a long shift.</p><b>Live battery telemetry not connected</b></article><article><span>🛠</span><h2>Maintenance</h2><p>Track brake, tyre, lighting and scheduled service inspections.</p><b>Service records integration pending</b></article></div></div>}
      {tab==="Safety"&&<div className="rider-dispatch-content"><div className="rider-dispatch-page-heading"><span className="rider-dispatch-eyebrow">RIDER SAFETY</span><h1>Safety comes first.</h1><p>Simple safety checks for every passenger journey.</p></div><div className="rider-dispatch-vehicle-grid"><article><span>🪖</span><h2>Helmet check</h2><p>Ensure the passenger has a properly fitted helmet before departure.</p></article><article><span>🛡</span><h2>Passenger verification</h2><p>Confirm the passenger and trip details before starting the journey.</p></article><article><span>☎</span><h2>Emergency support</h2><p>Use local emergency services when immediate assistance is required.</p></article></div></div>}
      {tab==="Notifications"&&<div className="rider-dispatch-content"><div className="rider-dispatch-page-heading"><span className="rider-dispatch-eyebrow">RIDER ALERTS</span><h1>Notifications.</h1><p>Availability changes and trip events.</p></div><section className="rider-dispatch-panel">{notifications.length?notifications.map(item=><div className="rider-dispatch-history-row" key={item.id}><span>●</span><div><b>{item.title}</b><small>{item.detail} · {item.time}</small></div></div>):<div className="rider-dispatch-empty"><b>You're all caught up.</b><p>New dispatch and trip notifications will appear here.</p></div>}</section></div>}
    </main>
  </div>;
}

// ==========================================
// SWAP-STATION OPERATOR DASHBOARD
// Frontend demonstration: live integrations pending
// ==========================================
function StationOperatorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [selectedStation, setSelectedStation] = useState("Karen Mobility Hub");

  const inventory = [
    { id: "BAT-021", model: "Standard 72V pack", charge: "96%", condition: "Ready", location: "Rack A · Slot 01" },
    { id: "BAT-022", model: "Standard 72V pack", charge: "91%", condition: "Ready", location: "Rack A · Slot 02" },
    { id: "BAT-023", model: "Standard 72V pack", charge: "78%", condition: "Ready", location: "Rack A · Slot 03" },
    { id: "BAT-024", model: "Extended 96V pack", charge: "42%", condition: "Charging", location: "Bay 02" },
    { id: "BAT-025", model: "Standard 72V pack", charge: "—", condition: "Inspection", location: "Service area" },
  ];
  const swaps = [
    { ref: "SWP-DEMO-1048", time: "10:42 AM", vehicle: "EV motorcycle · Demo", battery: "BAT-018 → BAT-021", status: "Completed" },
    { ref: "SWP-DEMO-1047", time: "10:18 AM", vehicle: "EV motorcycle · Demo", battery: "BAT-016 → BAT-022", status: "Completed" },
    { ref: "SWP-DEMO-1046", time: "09:56 AM", vehicle: "EV motorcycle · Demo", battery: "BAT-014 → BAT-024", status: "Pending inspection" },
  ];
  const bays = [
    { name: "Charging bay 01", status: "Available", detail: "Ready for next battery" },
    { name: "Charging bay 02", status: "In use", detail: "BAT-024 · 42% charge" },
    { name: "Swap bay 01", status: "Available", detail: "Compatible swap interface" },
    { name: "Swap bay 02", status: "Maintenance", detail: "Routine inspection scheduled" },
  ];
  const tabs = [["overview", "Overview"], ["inventory", "Battery inventory"], ["operations", "Swap operations"], ["bays", "Charging & swap bays"]];
  const pending = (feature) => setNotice(`${feature} will be enabled after station hardware, backend and payment integrations are completed.`);

  return (
    <div className="station-dashboard">
      <PageTitle kicker="ENERGY NETWORK OPERATIONS" title="Station operations, at a glance." desc="Monitor battery stock, charging capacity and swap activity from one operational workspace." action={<button className="secondary" onClick={() => pending("Station alerts")}><Bell size={17}/> Alerts</button>} />
      {notice && <div className="station-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
      <section className="station-hero">
        <div><span className="station-kicker">OPERATOR WORKSPACE · DEMO MODE</span><h2>Keep every energy point moving.</h2><p>Track pack readiness, bay utilisation and service activity. Live telemetry and station controls are not connected.</p><div className="station-select-wrap"><label htmlFor="station-select">Station workspace</label><select id="station-select" value={selectedStation} onChange={e => setSelectedStation(e.target.value)}><option>Karen Mobility Hub</option><option>Ngong Road Energy Point</option><option>Westlands Swap Centre</option></select></div></div>
        <div className="station-hero-art"><BatteryCharging size={88} strokeWidth={1.2}/><span>ENERGY<br/>OPERATIONS</span></div>
      </section>
      <nav className="station-tabs" aria-label="Station operator sections">{tabs.map(([key,label]) => <button key={key} className={activeTab===key ? "active" : ""} aria-pressed={activeTab===key} onClick={() => setActiveTab(key)}>{label}</button>)}</nav>
      {activeTab === "overview" && <>
        <div className="station-metric-grid">
          <article className="station-metric"><span>Battery packs ready</span><b>3</b><small>Demo inventory · 1 charging</small><BatteryCharging/></article>
          <article className="station-metric"><span>Swap transactions</span><b>18</b><small>Illustrative daily activity</small><Zap/></article>
          <article className="station-metric"><span>Operational bays</span><b>2 / 4</b><small>Demo bay status</small><Boxes/></article>
          <article className="station-metric"><span>Attention required</span><b>2</b><small>Inspection and maintenance</small><Wrench/></article>
        </div>
        <div className="station-two-column">
          <section className="station-card"><div className="station-card-heading"><div><span className="station-overline">LIVE OPERATIONS · DEMO</span><h3>Bay status</h3></div><button className="station-link" onClick={() => setActiveTab("bays")}>View all <ArrowUpRight size={15}/></button></div><div className="station-bay-list">{bays.map(b => <div className="station-bay-row" key={b.name}><span className={`station-dot ${b.status.toLowerCase().replaceAll(" ","-")}`}></span><div><b>{b.name}</b><small>{b.detail}</small></div><strong>{b.status}</strong></div>)}</div></section>
          <section className="station-card"><div className="station-card-heading"><div><span className="station-overline">STOCK READINESS</span><h3>Battery inventory</h3></div><button className="station-link" onClick={() => setActiveTab("inventory")}>Manage <ArrowUpRight size={15}/></button></div><div className="station-inventory-summary"><div><b>5</b><span>Total tracked packs</span></div><div><b>3</b><span>Ready to swap</span></div><div><b>1</b><span>Under inspection</span></div></div><p className="station-muted">Illustrative stock only. No battery telemetry or inventory database is connected.</p></section>
        </div>
        <section className="station-card"><div className="station-card-heading"><div><span className="station-overline">RECENT ACTIVITY</span><h3>Latest swap transactions</h3></div><button className="station-link" onClick={() => setActiveTab("operations")}>Open operations <ArrowUpRight size={15}/></button></div><div className="station-table-wrap"><table className="station-table"><thead><tr><th>Reference</th><th>Time</th><th>Battery movement</th><th>Status</th></tr></thead><tbody>{swaps.slice(0,2).map(x=><tr key={x.ref}><td>{x.ref}</td><td>{x.time}</td><td>{x.battery}</td><td><span className="station-status">{x.status}</span></td></tr>)}</tbody></table></div></section>
      </>}
      {activeTab === "inventory" && <section className="station-card"><div className="station-card-heading"><div><span className="station-overline">ASSET CONTROL</span><h3>Battery inventory</h3><p>Track pack identity, state of charge and current station location.</p></div><button className="station-primary" onClick={() => pending("Register battery pack")}><Zap size={16}/> Register pack</button></div><div className="station-table-wrap"><table className="station-table"><thead><tr><th>Pack ID</th><th>Battery profile</th><th>Charge</th><th>Condition</th><th>Location</th></tr></thead><tbody>{inventory.map(x=><tr key={x.id}><td><b>{x.id}</b></td><td>{x.model}</td><td>{x.charge}</td><td><span className={`station-status ${x.condition.toLowerCase()}`}>{x.condition}</span></td><td>{x.location}</td></tr>)}</tbody></table></div><p className="station-disclaimer">Demo inventory. Real-time battery state, serial verification, compatibility checks and stock movements require backend and hardware integration.</p></section>}
      {activeTab === "operations" && <section className="station-card"><div className="station-card-heading"><div><span className="station-overline">TRANSACTION MANAGEMENT</span><h3>Swap operations</h3><p>Review recent swaps and their illustrative processing status.</p></div><button className="station-primary" onClick={() => pending("Manual swap recording")}><Zap size={16}/> Record swap</button></div><div className="station-table-wrap"><table className="station-table"><thead><tr><th>Reference</th><th>Time</th><th>Vehicle</th><th>Battery movement</th><th>Status</th></tr></thead><tbody>{swaps.map(x=><tr key={x.ref}><td><b>{x.ref}</b></td><td>{x.time}</td><td>{x.vehicle}</td><td>{x.battery}</td><td><span className="station-status">{x.status}</span></td></tr>)}</tbody></table></div><div className="station-empty-note">Rider identity verification, payment confirmation, digital receipts and transaction reconciliation will be connected in the backend phase.</div></section>}
      {activeTab === "bays" && <section className="station-card"><div className="station-card-heading"><div><span className="station-overline">FACILITY CAPACITY</span><h3>Charging and swap bays</h3><p>Operational layout and availability preview for the selected station.</p></div><button className="station-primary" onClick={() => pending("Bay status update")}><Activity size={16}/> Update status</button></div><div className="station-bay-grid">{bays.map(b=><article className="station-bay-card" key={b.name}><div className="station-bay-icon"><Boxes size={22}/></div><span className={`station-status ${b.status.toLowerCase().replaceAll(" ","-")}`}>{b.status}</span><h4>{b.name}</h4><p>{b.detail}</p></article>)}</div><div className="station-empty-note">Remote bay controls, charger telemetry, fault reporting and maintenance scheduling are planned integrations. This interface does not control physical equipment.</div></section>}
      <p className="station-disclaimer">Demo interface: station name, inventory, battery charge, transactions and bay states are illustrative only. No live station data, payment processing, remote equipment control or telemetry is active.</p>
    </div>
  );
}



// ==========================================
// MANUFACTURER DASHBOARD
// Frontend demonstration: backend integrations pending
// ==========================================
function ManufacturerDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [selectedPortfolio, setSelectedPortfolio] = useState("All components");

  const products = [
    { code: "MOTO-URB-01", name: "Urban electric motorcycle", type: "Vehicle", version: "1.2 · Demo", status: "Draft profile", detail: "Vehicle platform · Electrical and mechanical interfaces" },
    { code: "PACK-72-01", name: "72V modular battery pack", type: "Battery", version: "2.0 · Demo", status: "Review required", detail: "Battery system · BMS and connector contract" },
    { code: "PACK-96-02", name: "96V extended-range pack", type: "Battery", version: "1.1 · Demo", status: "Draft profile", detail: "Battery system · Higher-voltage platform" },
    { code: "CHG-DC-01", name: "DC charging interface", type: "Charging", version: "1.0 · Demo", status: "Draft profile", detail: "Charging equipment · Power and communication interface" },
  ];
  const filteredProducts = selectedPortfolio === "All components" ? products : products.filter(p => p.type === selectedPortfolio);
  const tabs = [["overview", "Overview"], ["portfolio", "Product portfolio"], ["specifications", "Technical specifications"], ["compatibility", "Compatibility & partners"], ["evidence", "Evidence & versions"]];
  const pending = (feature) => setNotice(`${feature} will be available when the manufacturer APIs and backend workflows are integrated.`);

  return (
    <div className="manufacturer-dashboard">
      <PageTitle kicker="MANUFACTURER WORKSPACE" title="Build products that work across the ecosystem." desc="Manage vehicle, battery and energy-system profiles, publish technical interfaces and evaluate interoperability with partner components." action={<button className="secondary" onClick={() => pending("New product registration")}><Boxes size={17}/> Add component</button>} />
      {notice && <div className="manufacturer-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
      <section className="manufacturer-hero">
        <div className="manufacturer-hero-copy"><span className="manufacturer-kicker">PRODUCT ENGINEERING · DEMO WORKSPACE</span><h2>Your components. Their interfaces. One interoperable network.</h2><p>Maintain structured specifications and verifiable compatibility evidence for motorcycles, battery packs, swap systems and charging equipment.</p><div className="manufacturer-hero-actions"><button className="manufacturer-primary" onClick={() => setActiveTab("portfolio")}><Boxes size={16}/> View product portfolio</button><button className="manufacturer-ghost" onClick={() => setActiveTab("compatibility")}>Explore compatibility <ArrowUpRight size={15}/></button></div></div>
        <div className="manufacturer-hero-art"><BatteryCharging size={76} strokeWidth={1.25}/><span>ENGINEERED<br/>TO INTEROPERATE</span></div>
      </section>
      <nav className="manufacturer-tabs" aria-label="Manufacturer dashboard sections">{tabs.map(([key,label]) => <button key={key} className={activeTab===key ? "active" : ""} aria-pressed={activeTab===key} onClick={() => setActiveTab(key)}>{label}</button>)}</nav>

      {activeTab === "overview" && <>
        <div className="manufacturer-metrics">
          <article><span>Portfolio components</span><b>4</b><small>Illustrative catalogue</small><Boxes/></article>
          <article><span>Specification versions</span><b>6</b><small>Demo version records</small><Database/></article>
          <article><span>Compatibility reviews</span><b>3</b><small>Example review queue</small><Activity/></article>
          <article><span>Evidence records</span><b>8</b><small>Illustrative evidence items</small><ClipboardCheck/></article>
        </div>
        <div className="manufacturer-overview-grid">
          <section className="manufacturer-card"><div className="manufacturer-card-heading"><div><span className="manufacturer-overline">PORTFOLIO SNAPSHOT</span><h3>Product families</h3></div><button className="manufacturer-link" onClick={() => setActiveTab("portfolio")}>Open portfolio <ArrowUpRight size={15}/></button></div><div className="manufacturer-family-list"><div><span className="manufacturer-family-icon"><Bike size={19}/></span><section><b>Electric motorcycles</b><small>Vehicle profiles and mechanical interfaces</small></section><strong>1</strong></div><div><span className="manufacturer-family-icon"><BatteryCharging size={19}/></span><section><b>Battery systems</b><small>Pack ratings, BMS and connector definitions</small></section><strong>2</strong></div><div><span className="manufacturer-family-icon"><Zap size={19}/></span><section><b>Charging equipment</b><small>Charging and energy interface profiles</small></section><strong>1</strong></div></div></section>
          <section className="manufacturer-card"><div className="manufacturer-card-heading"><div><span className="manufacturer-overline">NEXT ENGINEERING ACTION</span><h3>Profile readiness</h3></div><ClipboardCheck size={23}/></div><div className="manufacturer-readiness"><div><span>Technical data completeness</span><b>To be assessed</b></div><div className="manufacturer-progress"><span style={{width:"42%"}}/></div><p>Illustrative progress indicator only. Actual completeness will be calculated from validated profile fields.</p><button className="manufacturer-link" onClick={() => setActiveTab("specifications")}>Review specifications <ArrowUpRight size={15}/></button></div></section>
        </div>
        <section className="manufacturer-card"><div className="manufacturer-card-heading"><div><span className="manufacturer-overline">RECENT COMPONENTS</span><h3>Portfolio activity</h3></div><button className="manufacturer-link" onClick={() => setActiveTab("portfolio")}>View all <ArrowUpRight size={15}/></button></div><div className="manufacturer-table-wrap"><table className="manufacturer-table"><thead><tr><th>Component</th><th>Type</th><th>Version</th><th>Profile status</th></tr></thead><tbody>{products.slice(0,3).map(p=><tr key={p.code}><td><b>{p.name}</b><small>{p.code}</small></td><td>{p.type}</td><td>{p.version}</td><td><span className="manufacturer-status">{p.status}</span></td></tr>)}</tbody></table></div></section>
      </>}

      {activeTab === "portfolio" && <section className="manufacturer-card"><div className="manufacturer-card-heading"><div><span className="manufacturer-overline">COMPONENT CATALOGUE</span><h3>Product portfolio</h3><p>Organise the products and systems your organisation makes or supplies.</p></div><button className="manufacturer-primary" onClick={() => pending("Component creation")}><Boxes size={16}/> Register component</button></div><div className="manufacturer-filter"><label htmlFor="manufacturer-filter">Filter component type</label><select id="manufacturer-filter" value={selectedPortfolio} onChange={e=>setSelectedPortfolio(e.target.value)}><option>All components</option><option>Vehicle</option><option>Battery</option><option>Charging</option></select></div><div className="manufacturer-product-grid">{filteredProducts.map(p=><article className="manufacturer-product" key={p.code}><div className="manufacturer-product-top"><span className="manufacturer-product-icon">{p.type === "Vehicle" ? <Bike size={22}/> : p.type === "Battery" ? <BatteryCharging size={22}/> : <Zap size={22}/>}</span><span className="manufacturer-status">{p.status}</span></div><span className="manufacturer-product-code">{p.code}</span><h4>{p.name}</h4><p>{p.detail}</p><div className="manufacturer-product-footer"><span>{p.version}</span><button onClick={() => pending(`Editing ${p.name}`)}>Manage <ArrowUpRight size={14}/></button></div></article>)}</div><p className="manufacturer-demo-note">All products and identifiers shown are illustrative demo entries, not registered manufacturer records.</p></section>}

      {activeTab === "specifications" && <div className="manufacturer-spec-grid"><section className="manufacturer-card"><span className="manufacturer-overline">TECHNICAL PROFILE BUILDER</span><h3>Define the interface contract</h3><p>Capture structured, versioned technical data so partner components can be evaluated consistently.</p><div className="manufacturer-spec-list"><div><b>Electrical interface</b><span>Nominal voltage, operating range, current limits, connector and polarity</span></div><div><b>Physical interface</b><span>Dimensions, mounting points, enclosure, ingress protection and tolerances</span></div><div><b>BMS communication</b><span>CAN identifiers, message definitions, protocol version and safety states</span></div><div><b>Charging behaviour</b><span>Charging limits, handshake, protection and fault handling</span></div><div><b>Environmental limits</b><span>Temperature, vibration, humidity and operating conditions</span></div></div><button className="manufacturer-primary" onClick={() => pending("Technical profile editor")}>Open specification editor <ArrowUpRight size={15}/></button></section><section className="manufacturer-card manufacturer-spec-side"><span className="manufacturer-overline">PROFILE QUALITY</span><h3>Evidence-led specifications</h3><div className="manufacturer-quality-item"><ClipboardCheck/><div><b>Required fields</b><span>Completeness checks will be applied to each profile.</span></div></div><div className="manufacturer-quality-item"><ShieldCheck/><div><b>Validation rules</b><span>Units, ranges and interface constraints will be checked.</span></div></div><div className="manufacturer-quality-item"><Database/><div><b>Version history</b><span>Changes will be traceable across published revisions.</span></div></div><div className="manufacturer-callout">Specification fields and automated validation are planned frontend workflows. No technical profile is being saved yet.</div></section></div>}

      {activeTab === "compatibility" && <div className="manufacturer-spec-grid"><section className="manufacturer-card"><span className="manufacturer-overline">INTEROPERABILITY WORKSPACE</span><h3>Evaluate partner components</h3><p>Assess whether your product can integrate with motorcycles, batteries, swap stations and charging systems.</p><div className="manufacturer-compat-row"><div><b>Vehicle ↔ Battery pack</b><span>Voltage, connector, mounting and BMS communication</span></div><span className="manufacturer-status">Review template</span></div><div className="manufacturer-compat-row"><div><b>Battery ↔ Swap station</b><span>Mechanical fit, electrical contacts and identification protocol</span></div><span className="manufacturer-status">Review template</span></div><div className="manufacturer-compat-row"><div><b>Battery ↔ Charging system</b><span>Charging profile, handshake and protection behaviour</span></div><span className="manufacturer-status">Review template</span></div><button className="manufacturer-primary" onClick={() => pending("Partner compatibility assessment")}>Start compatibility assessment <ArrowUpRight size={15}/></button></section><section className="manufacturer-card"><span className="manufacturer-overline">PARTNER NETWORK</span><h3>Integration partners</h3><div className="manufacturer-empty"><Users size={30}/><b>Partner directory not connected</b><span>Verified manufacturers, station operators and engineering partners will appear here after backend integration.</span></div><button className="manufacturer-link" onClick={() => pending("Partner invitations")}>Invite an integration partner <ArrowUpRight size={15}/></button></section></div>}

      {activeTab === "evidence" && <section className="manufacturer-card"><div className="manufacturer-card-heading"><div><span className="manufacturer-overline">TRACEABILITY & ASSURANCE</span><h3>Evidence and version control</h3><p>Keep the technical basis for every published component profile inspectable.</p></div><button className="manufacturer-primary" onClick={() => pending("Evidence upload")}>Add evidence <ArrowUpRight size={15}/></button></div><div className="manufacturer-evidence-grid"><div><ClipboardCheck/><b>Test reports</b><span>Electrical, mechanical and environmental test evidence</span></div><div><ShieldCheck/><b>Compliance documents</b><span>Applicable standards, declarations and certification records</span></div><div><Database/><b>Revision history</b><span>Profile changes, approval status and release notes</span></div></div><div className="manufacturer-empty"><Database size={28}/><b>No connected evidence repository</b><span>Upload, review, approval and immutable audit history require backend storage and permissions.</span></div></section>}
      <p className="manufacturer-disclaimer">Demo interface: portfolio entries, metrics, profile states and progress indicators are illustrative. Product registration, specification persistence, partner directory, compatibility execution and evidence storage are not connected.</p>
    </div>
  );
}


function FleetManagerDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState("All vehicles");
  const pending = (feature) => setNotice(`${feature} will be available after fleet, telematics and backend services are integrated.`);
  const vehicles = [
    { id: "MOTO-001", model: "Electric motorcycle · Unit 01", rider: "Rider A", battery: "82%", range: "74 km", status: "Available" },
    { id: "MOTO-002", model: "Electric motorcycle · Unit 02", rider: "Rider B", battery: "34%", range: "29 km", status: "Charging" },
    { id: "MOTO-003", model: "Electric motorcycle · Unit 03", rider: "Unassigned", battery: "—", range: "—", status: "Service due" },
    { id: "MOTO-004", model: "Electric motorcycle · Unit 04", rider: "Rider C", battery: "67%", range: "58 km", status: "On trip" },
  ];
  const trips = [
    { ref: "TR-2041", vehicle: "MOTO-001", route: "Central depot → Westlands", distance: "18.4 km", status: "Completed" },
    { ref: "TR-2040", vehicle: "MOTO-004", route: "Industrial Area → CBD", distance: "12.1 km", status: "In progress" },
    { ref: "TR-2039", vehicle: "MOTO-002", route: "Depot → Kilimani", distance: "9.7 km", status: "Completed" },
  ];
  const tabs = [["overview", "Overview"], ["vehicles", "Vehicles"], ["operations", "Trips & operations"], ["maintenance", "Maintenance"], ["energy", "Energy & costs"]];
  const filtered = vehicles.filter(v => vehicleFilter === "All vehicles" || v.status === vehicleFilter);
  return <div className="fleet-dashboard">
    <PageTitle kicker="FLEET OPERATIONS" title="Fleet Manager" desc="Coordinate electric motorcycle assets, rider assignments, utilisation, energy readiness and maintenance." />
    {notice && <div className="fleet-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
    <section className="fleet-hero"><div><span className="fleet-kicker">FLEET CONTROL · DEMO WORKSPACE</span><h2>Keep every vehicle ready for its next journey.</h2><p>One operational view for vehicles, riders, trips, battery readiness and planned service.</p><div className="fleet-actions"><button className="fleet-primary" onClick={() => setActiveTab("vehicles")}><Bike size={16}/> View fleet</button><button className="fleet-secondary" onClick={() => pending("Adding a vehicle")}>＋ Add vehicle</button></div></div><div className="fleet-hero-art"><Gauge size={68}/><span>FLEET<br/>READINESS</span></div></section>
    <nav className="fleet-tabs" aria-label="Fleet manager sections">{tabs.map(([key,label])=><button key={key} className={activeTab===key?"active":""} aria-pressed={activeTab===key} onClick={()=>setActiveTab(key)}>{label}</button>)}</nav>
    {activeTab === "overview" && <>
      <div className="fleet-metrics"><article><span>Vehicles in fleet</span><b>24</b><small>Illustrative fleet size</small><Bike/></article><article><span>Available</span><b>18</b><small>Ready for assignment · demo</small><Activity/></article><article><span>On active trips</span><b>4</b><small>Illustrative operations</small><Navigation/></article><article><span>Service attention</span><b>2</b><small>Maintenance planning demo</small><Wrench/></article></div>
      <div className="fleet-grid"><section className="fleet-card"><div className="fleet-card-head"><div><span className="fleet-overline">ASSET READINESS</span><h3>Fleet status</h3></div><button className="fleet-link" onClick={()=>setActiveTab("vehicles")}>View vehicles <ArrowUpRight size={15}/></button></div><div className="fleet-status-list">{[["Available",18],["On trip",4],["Charging",1],["Service due",1]].map(([label,n])=><div key={label}><span>{label}</span><b>{n}</b><i><em style={{width:`${n/24*100}%`}}/></i></div>)}</div></section><section className="fleet-card"><div className="fleet-card-head"><div><span className="fleet-overline">MAINTENANCE PLANNING</span><h3>Upcoming attention</h3></div><Wrench size={22}/></div><div className="fleet-task"><b>MOTO-003 · Routine inspection</b><span>Service due · odometer threshold to be confirmed</span></div><div className="fleet-task"><b>MOTO-011 · Battery health review</b><span>Planned check · telemetry not connected</span></div><button className="fleet-link" onClick={()=>setActiveTab("maintenance")}>Open maintenance <ArrowUpRight size={15}/></button></section></div>
      <section className="fleet-card"><div className="fleet-card-head"><div><span className="fleet-overline">RECENT ACTIVITY</span><h3>Latest trips</h3></div><button className="fleet-link" onClick={()=>setActiveTab("operations")}>All operations <ArrowUpRight size={15}/></button></div><div className="fleet-table-wrap"><table className="fleet-table"><thead><tr><th>Trip</th><th>Vehicle</th><th>Route</th><th>Distance</th><th>Status</th></tr></thead><tbody>{trips.slice(0,2).map(t=><tr key={t.ref}><td>{t.ref}</td><td>{t.vehicle}</td><td>{t.route}</td><td>{t.distance}</td><td><span className="fleet-pill">{t.status}</span></td></tr>)}</tbody></table></div></section>
    </>}
    {activeTab === "vehicles" && <section className="fleet-card"><div className="fleet-card-head"><div><span className="fleet-overline">ASSET REGISTER</span><h3>Vehicle directory</h3><p>Review fleet identifiers, rider assignments, battery readiness and availability.</p></div><button className="fleet-primary" onClick={()=>pending("Vehicle registration")}>＋ Register vehicle</button></div><label className="fleet-filter">Filter status <select value={vehicleFilter} onChange={e=>setVehicleFilter(e.target.value)}>{["All vehicles","Available","Charging","Service due","On trip"].map(x=><option key={x}>{x}</option>)}</select></label><div className="fleet-table-wrap"><table className="fleet-table"><thead><tr><th>Vehicle ID</th><th>Vehicle</th><th>Assigned rider</th><th>Battery</th><th>Estimated range</th><th>Status</th></tr></thead><tbody>{filtered.map(v=><tr key={v.id}><td><b>{v.id}</b></td><td>{v.model}</td><td>{v.rider}</td><td>{v.battery}</td><td>{v.range}</td><td><span className="fleet-pill">{v.status}</span></td></tr>)}</tbody></table></div><p className="fleet-disclaimer">Illustrative vehicle register. Actual vehicles, assignments, odometer readings and battery telemetry are not connected.</p></section>}
    {activeTab === "operations" && <section className="fleet-card"><div className="fleet-card-head"><div><span className="fleet-overline">TRIP MANAGEMENT</span><h3>Trips and assignments</h3><p>Review trip references, vehicle allocation and operational progress.</p></div><button className="fleet-primary" onClick={()=>pending("Creating a trip assignment")}>＋ Assign trip</button></div><div className="fleet-table-wrap"><table className="fleet-table"><thead><tr><th>Trip reference</th><th>Vehicle</th><th>Route</th><th>Distance</th><th>Status</th></tr></thead><tbody>{trips.map(t=><tr key={t.ref}><td><b>{t.ref}</b></td><td>{t.vehicle}</td><td>{t.route}</td><td>{t.distance}</td><td><span className="fleet-pill">{t.status}</span></td></tr>)}</tbody></table></div><div className="fleet-note">Live location, rider check-in, geofencing, route optimisation and trip dispatch require connected telematics and backend services.</div></section>}
    {activeTab === "maintenance" && <div className="fleet-grid"><section className="fleet-card"><span className="fleet-overline">PREVENTIVE MAINTENANCE</span><h3>Service schedule</h3><div className="fleet-task"><b>MOTO-003 · Routine inspection</b><span>Due · configure odometer and date threshold</span></div><div className="fleet-task"><b>MOTO-011 · Battery health review</b><span>Planned · battery diagnostics integration pending</span></div><div className="fleet-task"><b>MOTO-016 · Brake system inspection</b><span>Upcoming · service interval not configured</span></div><button className="fleet-primary" onClick={()=>pending("Maintenance schedule creation")}>＋ Schedule service</button></section><section className="fleet-card"><span className="fleet-overline">SERVICE RECORDS</span><h3>Maintenance history</h3><div className="fleet-empty"><Wrench size={28}/><b>No connected service records</b><span>Workshop bookings, parts usage, inspection reports and completed work orders will appear after integration.</span></div></section></div>}
    {activeTab === "energy" && <div className="fleet-grid"><section className="fleet-card"><span className="fleet-overline">ENERGY READINESS</span><h3>Battery and charging overview</h3><div className="fleet-energy-row"><BatteryCharging/><div><b>Battery state of charge</b><span>Fleet-level telemetry not connected</span></div><strong>Demo</strong></div><div className="fleet-energy-row"><Zap/><div><b>Swap and charging activity</b><span>Station transactions require integration</span></div><strong>Pending</strong></div><div className="fleet-energy-row"><Wallet/><div><b>Energy expenditure</b><span>Tariffs and payment data are not connected</span></div><strong>Pending</strong></div></section><section className="fleet-card"><span className="fleet-overline">COST & UTILISATION</span><h3>Operational analytics</h3><div className="fleet-empty"><Activity size={28}/><b>Analytics awaiting verified data</b><span>Energy cost per kilometre, vehicle utilisation, downtime and cost per trip will be calculated from validated operational records.</span></div></section></div>}
    <p className="fleet-disclaimer">Demo interface: fleet counts, vehicle records, rider names, trips, distances and service tasks are illustrative only. No GPS tracking, rider monitoring, dispatch, payment, battery telemetry or maintenance system is connected.</p>
  </div>;
}


function MechanicDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("All work orders");
  const pending = (feature) => setNotice(`${feature} will be available when workshop, inventory and service-record APIs are integrated.`);
  const workOrders = [
    { id: "WO-3108", vehicle: "MOTO-003", task: "Routine safety inspection", priority: "High", status: "Awaiting inspection", due: "Today" },
    { id: "WO-3107", vehicle: "MOTO-011", task: "Battery health assessment", priority: "Normal", status: "In progress", due: "Today" },
    { id: "WO-3106", vehicle: "MOTO-016", task: "Brake system check", priority: "High", status: "Parts required", due: "Tomorrow" },
    { id: "WO-3105", vehicle: "MOTO-008", task: "Tyre and wheel inspection", priority: "Low", status: "Completed", due: "Yesterday" },
  ];
  const filtered = workOrders.filter(w => statusFilter === "All work orders" || w.status === statusFilter);
  const tabs = [["overview", "Overview"], ["workorders", "Work orders"], ["inspections", "Inspections"], ["inventory", "Parts & inventory"], ["service", "Service records"]];
  return <div className="mechanic-dashboard">
    <PageTitle kicker="WORKSHOP & SERVICE CENTRE" title="Mechanic workspace" desc="Manage maintenance work, inspect electric motorcycles and battery systems, record repairs and keep service evidence organised." action={<button className="secondary" onClick={() => pending("Creating a work order")}><Wrench size={17}/> New work order</button>} />
    {notice && <div className="mechanic-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
    <section className="mechanic-hero"><div className="mechanic-hero-copy"><span className="mechanic-kicker">SERVICE OPERATIONS · DEMO WORKSPACE</span><h2>Make every repair traceable. Keep every vehicle road-ready.</h2><p>Coordinate work orders, structured inspections, parts usage and service history across electric motorcycles and their battery systems.</p><div className="mechanic-hero-actions"><button className="mechanic-primary" onClick={() => setActiveTab("workorders")}><ClipboardCheck size={16}/> View work orders</button><button className="mechanic-secondary" onClick={() => setActiveTab("inspections")}>Start inspection <ArrowUpRight size={15}/></button></div></div><div className="mechanic-hero-art"><Wrench size={70} strokeWidth={1.25}/><span>REPAIR<br/>· VERIFY · RECORD</span></div></section>
    <nav className="mechanic-tabs" aria-label="Mechanic dashboard sections">{tabs.map(([key,label]) => <button key={key} className={activeTab === key ? "active" : ""} aria-pressed={activeTab === key} onClick={() => setActiveTab(key)}>{label}</button>)}</nav>
    {activeTab === "overview" && <>
      <div className="mechanic-metrics"><article><span>Open work orders</span><b>3</b><small>Illustrative queue</small><ClipboardCheck/></article><article><span>Inspections due</span><b>2</b><small>Example service schedule</small><CalendarClock/></article><article><span>Parts to replenish</span><b>4</b><small>Demo inventory alerts</small><Boxes/></article><article><span>Completed this week</span><b>12</b><small>Illustrative workshop activity</small><Activity/></article></div>
      <div className="mechanic-grid"><section className="mechanic-card"><div className="mechanic-card-head"><div><span className="mechanic-overline">WORKSHOP QUEUE</span><h3>Priority work orders</h3></div><button className="mechanic-link" onClick={() => setActiveTab("workorders")}>View all <ArrowUpRight size={15}/></button></div>{workOrders.slice(0,3).map(w=><div className="mechanic-task" key={w.id}><div><b>{w.vehicle} · {w.task}</b><span>{w.id} · Due {w.due}</span></div><em className={`mechanic-status ${w.priority.toLowerCase()}`}>{w.priority} priority</em></div>)}</section><section className="mechanic-card"><div className="mechanic-card-head"><div><span className="mechanic-overline">INSPECTION READINESS</span><h3>Safety checks</h3></div><ClipboardCheck size={22}/></div><div className="mechanic-check-row"><span>Mechanical inspection templates</span><b>Not configured</b></div><div className="mechanic-check-row"><span>Battery diagnostic connection</span><b>Pending</b></div><div className="mechanic-check-row"><span>Technician sign-off workflow</span><b>Pending</b></div><button className="mechanic-link" onClick={() => setActiveTab("inspections")}>Open inspections <ArrowUpRight size={15}/></button></section></div>
      <section className="mechanic-card"><div className="mechanic-card-head"><div><span className="mechanic-overline">LATEST WORK</span><h3>Recent work orders</h3></div><button className="mechanic-link" onClick={() => setActiveTab("workorders")}>Work order register <ArrowUpRight size={15}/></button></div><div className="mechanic-table-wrap"><table className="mechanic-table"><thead><tr><th>Reference</th><th>Vehicle</th><th>Work required</th><th>Priority</th><th>Status</th></tr></thead><tbody>{workOrders.slice(0,3).map(w=><tr key={w.id}><td><b>{w.id}</b></td><td>{w.vehicle}</td><td>{w.task}</td><td>{w.priority}</td><td><span className="mechanic-pill">{w.status}</span></td></tr>)}</tbody></table></div></section>
    </>}
    {activeTab === "workorders" && <section className="mechanic-card"><div className="mechanic-card-head"><div><span className="mechanic-overline">REPAIR MANAGEMENT</span><h3>Work order register</h3><p>Track reported faults, assigned work, priority and repair progress.</p></div><button className="mechanic-primary" onClick={() => pending("Work order creation")}>＋ Create work order</button></div><label className="mechanic-filter">Filter status <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>{["All work orders", "Awaiting inspection", "In progress", "Parts required", "Completed"].map(s => <option key={s}>{s}</option>)}</select></label><div className="mechanic-table-wrap"><table className="mechanic-table"><thead><tr><th>Work order</th><th>Vehicle</th><th>Task</th><th>Priority</th><th>Status</th><th>Due</th></tr></thead><tbody>{filtered.map(w=><tr key={w.id}><td><b>{w.id}</b></td><td>{w.vehicle}</td><td>{w.task}</td><td>{w.priority}</td><td><span className="mechanic-pill">{w.status}</span></td><td>{w.due}</td></tr>)}</tbody></table></div><p className="mechanic-disclaimer">Example work orders only. Real customer, vehicle and repair records require authenticated backend storage.</p></section>}
    {activeTab === "inspections" && <div className="mechanic-grid"><section className="mechanic-card"><span className="mechanic-overline">PRE-REPAIR & SAFETY</span><h3>Inspection categories</h3>{[["Vehicle frame and fasteners", "Mechanical"],["Brakes, tyres and suspension", "Safety critical"],["Battery enclosure and connectors", "Electrical"],["BMS fault codes and pack health", "Diagnostic"],["Lighting, controls and wiring", "Electrical"]].map(([name,type])=><div className="mechanic-check-row" key={name}><span>{name}</span><b>{type}</b></div>)}<button className="mechanic-primary" onClick={() => pending("Inspection checklist")}>＋ Start inspection</button></section><section className="mechanic-card"><span className="mechanic-overline">EVIDENCE & SIGN-OFF</span><h3>Inspection evidence</h3><div className="mechanic-empty"><ClipboardCheck size={28}/><b>No connected inspection records</b><span>Photographs, diagnostic outputs, measurements, technician notes and sign-off will be stored when the inspection workflow is integrated.</span></div></section></div>}
    {activeTab === "inventory" && <div className="mechanic-grid"><section className="mechanic-card"><div className="mechanic-card-head"><div><span className="mechanic-overline">WORKSHOP STOCK</span><h3>Parts and consumables</h3></div><button className="mechanic-primary" onClick={() => pending("Parts receipt")}>＋ Record stock</button></div><div className="mechanic-stock-row"><div><b>Brake pad sets</b><span>Safety-critical component</span></div><strong>Low stock</strong></div><div className="mechanic-stock-row"><div><b>Tyre assemblies</b><span>Vehicle running gear</span></div><strong>Reorder review</strong></div><div className="mechanic-stock-row"><div><b>Connector seals</b><span>Battery interface parts</span></div><strong>In stock</strong></div><div className="mechanic-stock-row"><div><b>Electrical fuses</b><span>Electrical protection</span></div><strong>Low stock</strong></div></section><section className="mechanic-card"><span className="mechanic-overline">PART TRACEABILITY</span><h3>Inventory controls</h3><div className="mechanic-empty"><Boxes size={28}/><b>Inventory integration pending</b><span>Part numbers, approved suppliers, batch/serial traceability, reservations and work-order consumption are not yet connected.</span></div></section></div>}
    {activeTab === "service" && <section className="mechanic-card"><div className="mechanic-card-head"><div><span className="mechanic-overline">VEHICLE SERVICE HISTORY</span><h3>Maintenance records</h3><p>Keep a traceable record of inspections, repairs, parts and technician sign-off.</p></div><button className="mechanic-primary" onClick={() => pending("Service record creation")}>＋ Add service record</button></div><div className="mechanic-empty"><Database size={30}/><b>No live service history connected</b><span>Completed work orders, odometer readings, replaced components, warranty claims and technician approvals will appear here after backend integration.</span></div></section>}
    <p className="mechanic-disclaimer">Demo interface: work orders, metrics, stock alerts and inspection categories are illustrative. No repair workflow, diagnostic device, inventory ledger, warranty system or service-history database is connected. High-voltage battery work must follow manufacturer procedures and qualified-person safety controls.</p>
  </div>;
}


function DealerDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("All listings");
  const pending = (feature) => setNotice(`${feature} will be available after dealer, inventory and transaction APIs are integrated.`);
  const listings = [
    { id: "VEH-204", name: "Urban electric motorcycle", category: "Motorcycle", stock: "4 units", status: "Available" },
    { id: "BAT-118", name: "Swappable battery pack", category: "Battery", stock: "12 units", status: "Available" },
    { id: "CHG-042", name: "Smart charging unit", category: "Charging equipment", stock: "2 units", status: "Low stock" },
    { id: "VEH-199", name: "Utility electric motorcycle", category: "Motorcycle", stock: "0 units", status: "Out of stock" },
  ];
  const filtered = listings.filter(item => statusFilter === "All listings" || item.status === statusFilter);
  const tabs = [["overview", "Overview"], ["catalogue", "Product catalogue"], ["orders", "Orders & sales"], ["inventory", "Inventory"], ["partners", "Partners & support"]];
  return <div className="dealer-dashboard">
    <PageTitle kicker="DEALER & DISTRIBUTION NETWORK" title="Dealer workspace" desc="Manage approved product listings, stock visibility, customer orders, distribution partners and after-sales support across the electric mobility ecosystem." action={<button className="secondary" onClick={() => pending("Adding a product listing")}><Boxes size={17}/> Add listing</button>} />
    {notice && <div className="dealer-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
    <section className="dealer-hero"><div className="dealer-hero-copy"><span className="dealer-kicker">DISTRIBUTION OPERATIONS · DEMO WORKSPACE</span><h2>Connect customers to compatible electric mobility products.</h2><p>Present verified product information, manage stock visibility, coordinate orders and provide a traceable after-sales experience.</p><div className="dealer-hero-actions"><button className="dealer-primary" onClick={() => setActiveTab("catalogue")}><Boxes size={16}/> Manage catalogue</button><button className="dealer-secondary" onClick={() => setActiveTab("orders")}>Review orders <ArrowUpRight size={15}/></button></div></div><div className="dealer-hero-art"><Store size={66} strokeWidth={1.25}/><span>LIST · DISTRIBUTE<br/>· SUPPORT</span></div></section>
    <nav className="dealer-tabs" aria-label="Dealer dashboard sections">{tabs.map(([key,label]) => <button key={key} className={activeTab === key ? "active" : ""} aria-pressed={activeTab === key} onClick={() => setActiveTab(key)}>{label}</button>)}</nav>
    {activeTab === "overview" && <>
      <div className="dealer-metrics"><article><span>Product listings</span><b>4</b><small>Illustrative catalogue</small><Boxes/></article><article><span>Pending orders</span><b>3</b><small>Demo order queue</small><ClipboardCheck/></article><article><span>Low-stock items</span><b>1</b><small>Example inventory alert</small><Database/></article><article><span>Support cases</span><b>2</b><small>Illustrative cases</small><Users/></article></div>
      <div className="dealer-grid"><section className="dealer-card"><div className="dealer-card-head"><div><span className="dealer-overline">PRODUCT AVAILABILITY</span><h3>Stock overview</h3></div><button className="dealer-link" onClick={() => setActiveTab("inventory")}>Open inventory <ArrowUpRight size={15}/></button></div>{listings.map(item=><div className="dealer-stock-row" key={item.id}><div><b>{item.name}</b><span>{item.id} · {item.category}</span></div><strong>{item.stock}</strong></div>)}</section><section className="dealer-card"><div className="dealer-card-head"><div><span className="dealer-overline">AFTER-SALES EXPERIENCE</span><h3>Service readiness</h3></div><Wrench size={22}/></div><div className="dealer-check-row"><span>Warranty registration workflow</span><b>Pending</b></div><div className="dealer-check-row"><span>Authorised service-centre directory</span><b>Not connected</b></div><div className="dealer-check-row"><span>Product compatibility information</span><b>Catalogue preview</b></div><button className="dealer-link" onClick={() => setActiveTab("partners")}>View support network <ArrowUpRight size={15}/></button></section></div>
      <section className="dealer-card"><div className="dealer-card-head"><div><span className="dealer-overline">RECENT ACTIVITY</span><h3>Order pipeline</h3></div><button className="dealer-link" onClick={() => setActiveTab("orders")}>View orders <ArrowUpRight size={15}/></button></div><div className="dealer-table-wrap"><table className="dealer-table"><thead><tr><th>Order reference</th><th>Product</th><th>Quantity</th><th>Fulfilment</th><th>Status</th></tr></thead><tbody><tr><td><b>ORD-7204</b></td><td>Urban electric motorcycle</td><td>1</td><td>Dealer collection</td><td><span className="dealer-pill">Awaiting confirmation</span></td></tr><tr><td><b>ORD-7203</b></td><td>Swappable battery pack</td><td>2</td><td>Partner delivery</td><td><span className="dealer-pill">Processing</span></td></tr><tr><td><b>ORD-7202</b></td><td>Smart charging unit</td><td>1</td><td>Dealer collection</td><td><span className="dealer-pill">Ready for collection</span></td></tr></tbody></table></div></section>
    </>}
    {activeTab === "catalogue" && <section className="dealer-card"><div className="dealer-card-head"><div><span className="dealer-overline">PRODUCT INFORMATION</span><h3>Product catalogue</h3><p>Maintain clear product identities and technical information for customers and distribution partners.</p></div><button className="dealer-primary" onClick={() => pending("Product listing creation")}>＋ Add product</button></div><div className="dealer-table-wrap"><table className="dealer-table"><thead><tr><th>Product ID</th><th>Product</th><th>Category</th><th>Illustrative stock</th><th>Status</th></tr></thead><tbody>{listings.map(item=><tr key={item.id}><td><b>{item.id}</b></td><td>{item.name}</td><td>{item.category}</td><td>{item.stock}</td><td><span className="dealer-pill">{item.status}</span></td></tr>)}</tbody></table></div><p className="dealer-disclaimer">Product entries are examples, not verified commercial listings. Manufacturer authorisation, specifications, pricing and compatibility claims require validation.</p></section>}
    {activeTab === "orders" && <section className="dealer-card"><div className="dealer-card-head"><div><span className="dealer-overline">SALES & FULFILMENT</span><h3>Orders and sales</h3><p>Track order references, product quantities, fulfilment and customer handover.</p></div><button className="dealer-primary" onClick={() => pending("Creating a sales order")}>＋ New order</button></div><div className="dealer-empty"><ClipboardCheck size={30}/><b>Order management is not connected</b><span>The sample order pipeline on the overview is illustrative. Customer identities, quotes, invoices, payments, refunds and fulfilment records will require secure backend workflows.</span></div></section>}
    {activeTab === "inventory" && <section className="dealer-card"><div className="dealer-card-head"><div><span className="dealer-overline">STOCK CONTROL</span><h3>Inventory register</h3></div><button className="dealer-primary" onClick={() => pending("Recording a stock movement")}>＋ Record stock movement</button></div><label className="dealer-filter">Filter availability <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>{["All listings","Available","Low stock","Out of stock"].map(s=><option key={s}>{s}</option>)}</select></label><div className="dealer-table-wrap"><table className="dealer-table"><thead><tr><th>Product ID</th><th>Product</th><th>Category</th><th>Stock</th><th>Availability</th></tr></thead><tbody>{filtered.map(item=><tr key={item.id}><td><b>{item.id}</b></td><td>{item.name}</td><td>{item.category}</td><td>{item.stock}</td><td><span className="dealer-pill">{item.status}</span></td></tr>)}</tbody></table></div><p className="dealer-disclaimer">Illustrative stock only. Serial-number tracking, stock reservations, warehouse transfers, reorder thresholds and inventory reconciliation are not connected.</p></section>}
    {activeTab === "partners" && <div className="dealer-grid"><section className="dealer-card"><span className="dealer-overline">DISTRIBUTION NETWORK</span><h3>Manufacturers and suppliers</h3><div className="dealer-empty"><Users size={28}/><b>Partner directory not connected</b><span>Approved manufacturers, distributors and suppliers will appear here after organisation verification and partner onboarding are implemented.</span></div><button className="dealer-link" onClick={() => pending("Partner onboarding")}>Start partner onboarding <ArrowUpRight size={15}/></button></section><section className="dealer-card"><span className="dealer-overline">CUSTOMER SUPPORT</span><h3>Warranty and service network</h3><div className="dealer-check-row"><span>Warranty claims</span><b>Not connected</b></div><div className="dealer-check-row"><span>Service-centre referrals</span><b>Not connected</b></div><div className="dealer-check-row"><span>Product recall notices</span><b>Not connected</b></div><button className="dealer-link" onClick={() => pending("After-sales support workflow")}>Configure support workflow <ArrowUpRight size={15}/></button></section></div>}
    <p className="dealer-disclaimer">Demo interface: product listings, stock quantities, orders and support metrics are illustrative. No live commerce, manufacturer catalogue, payment processing, inventory ledger, warranty management or customer data is connected. Product compatibility and safety claims must be grounded in current manufacturer specifications and validated evidence.</p>
  </div>;
}


function ResearcherDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All projects");
  const pending = (feature) => setNotice(`${feature} will be available after research workspace APIs and evidence storage are integrated.`);
  const projects = [
    { id: "RES-001", title: "Battery interoperability assessment", area: "Battery systems", stage: "In progress", owner: "Research team" },
    { id: "RES-002", title: "Charging protocol comparison", area: "Charging systems", stage: "Draft", owner: "Energy systems lab" },
    { id: "RES-003", title: "Electric motorcycle lifecycle study", area: "Sustainability", stage: "Review", owner: "University partner" },
  ];
  const visibleProjects = projects.filter(p =>
    (status === "All projects" || p.stage === status) &&
    `${p.id} ${p.title} ${p.area}`.toLowerCase().includes(query.toLowerCase())
  );
  const tabs = [["overview","Overview"],["projects","Research projects"],["datasets","Datasets & evidence"],["collaboration","Collaboration"],["publications","Publications"]];
  return <div className="research-dashboard">
    <PageTitle kicker="RESEARCH & ACADEMIC WORKSPACE" title="Researcher / University" desc="Organise applied research into electric mobility interoperability, technical evidence, datasets, collaborative studies and reproducible findings." action={<button className="secondary" onClick={() => pending("Creating a research project")}><FlaskConical size={17}/> New project</button>} />
    {notice && <div className="research-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
    <section className="research-hero"><div className="research-hero-copy"><span className="research-kicker">RESEARCH INTELLIGENCE · DEMO WORKSPACE</span><h2>Turn engineering questions into traceable, reproducible evidence.</h2><p>Structure research projects, document methods, evaluate interoperability claims and collaborate with manufacturers, engineers and academic partners.</p><div className="research-actions"><button className="research-primary" onClick={() => setActiveTab("projects")}><FlaskConical size={16}/> Explore projects</button><button className="research-secondary" onClick={() => setActiveTab("datasets")}>Review evidence <ArrowUpRight size={15}/></button></div></div><div className="research-hero-mark"><Microscope size={62} strokeWidth={1.2}/><span>METHOD · DATA<br/>· EVIDENCE</span></div></section>
    <nav className="research-tabs" aria-label="Research workspace sections">{tabs.map(([key,label])=><button key={key} className={activeTab===key?"active":""} aria-pressed={activeTab===key} onClick={()=>setActiveTab(key)}>{label}</button>)}</nav>
    {activeTab==="overview" && <>
      <div className="research-metrics"><article><span>Research projects</span><b>3</b><small>Illustrative workspace</small><FlaskConical/></article><article><span>Evidence records</span><b>12</b><small>Sample evidence count</small><FileSearch/></article><article><span>Datasets</span><b>4</b><small>Not connected to storage</small><Database/></article><article><span>Collaborators</span><b>6</b><small>Example participant count</small><Users/></article></div>
      <div className="research-grid"><section className="research-card"><div className="research-card-head"><div><span className="research-overline">ACTIVE RESEARCH</span><h3>Project pipeline</h3></div><button className="research-link" onClick={()=>setActiveTab("projects")}>All projects <ArrowUpRight size={15}/></button></div>{projects.map(p=><div className="research-project-row" key={p.id}><div><b>{p.title}</b><span>{p.id} · {p.area}</span></div><em>{p.stage}</em></div>)}</section><section className="research-card"><div className="research-card-head"><div><span className="research-overline">RESEARCH QUALITY</span><h3>Evidence principles</h3></div><ShieldCheck size={22}/></div><div className="research-principle"><b>Provenance</b><span>Record source, owner, date and collection method.</span></div><div className="research-principle"><b>Reproducibility</b><span>Preserve methods, assumptions, versions and analysis steps.</span></div><div className="research-principle"><b>Validation</b><span>Separate measured results from hypotheses and unverified claims.</span></div></section></div>
      <section className="research-card"><span className="research-overline">RESEARCH DOMAINS</span><h3>Areas of investigation</h3><div className="research-domain-grid"><div><BatteryCharging/><b>Battery interoperability</b><span>Pack interfaces, BMS behaviour and evidence.</span></div><div><Zap/><b>Charging protocols</b><span>Electrical interfaces and charging contracts.</span></div><div><Bike/><b>Vehicle integration</b><span>Mechanical, electrical and operational fit.</span></div><div><GraduationCap/><b>Policy & standards</b><span>Standards mapping and regulatory research.</span></div></div></section>
    </>}
    {activeTab==="projects" && <section className="research-card"><div className="research-card-head"><div><span className="research-overline">STUDY MANAGEMENT</span><h3>Research projects</h3><p>Track research questions, methods, milestones and review stages.</p></div><button className="research-primary" onClick={()=>pending("Creating a research project")}>＋ New project</button></div><div className="research-filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search projects..." aria-label="Search projects"/><select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Filter project status">{["All projects","In progress","Draft","Review"].map(v=><option key={v}>{v}</option>)}</select></div><div className="research-table-wrap"><table className="research-table"><thead><tr><th>Reference</th><th>Research project</th><th>Domain</th><th>Owner</th><th>Stage</th></tr></thead><tbody>{visibleProjects.map(p=><tr key={p.id}><td><b>{p.id}</b></td><td>{p.title}</td><td>{p.area}</td><td>{p.owner}</td><td><span className="research-pill">{p.stage}</span></td></tr>)}</tbody></table>{visibleProjects.length===0&&<div className="research-empty">No demonstration projects match your search.</div>}</div><p className="research-disclaimer">Project records are illustrative. Creating, assigning, reviewing and archiving projects requires backend persistence and permissions.</p></section>}
    {activeTab==="datasets" && <div className="research-grid"><section className="research-card"><span className="research-overline">DATA GOVERNANCE</span><h3>Dataset register</h3><div className="research-empty"><Database size={30}/><b>Dataset repository not connected</b><span>Dataset metadata, access permissions, licences, version history and file storage will be implemented with the backend.</span></div><button className="research-link" onClick={()=>pending("Registering a dataset")}>Register dataset <ArrowUpRight size={15}/></button></section><section className="research-card"><span className="research-overline">EVIDENCE MANAGEMENT</span><h3>Evidence records</h3><div className="research-principle"><b>Source provenance</b><span>Who supplied the evidence and under what authority?</span></div><div className="research-principle"><b>Method and conditions</b><span>How was the measurement or test performed?</span></div><div className="research-principle"><b>Integrity and version</b><span>What changed, and can the record be reproduced?</span></div><button className="research-link" onClick={()=>pending("Uploading research evidence")}>Add evidence <ArrowUpRight size={15}/></button></section></div>}
    {activeTab==="collaboration" && <section className="research-card"><span className="research-overline">ACADEMIC & INDUSTRY NETWORK</span><h3>Research collaboration</h3><div className="research-empty"><Users size={30}/><b>Collaboration directory not connected</b><span>Institutional profiles, invitations, project memberships, data-sharing agreements and access permissions require organisation and membership APIs.</span></div><button className="research-primary" onClick={()=>pending("Inviting a research collaborator")}>＋ Invite collaborator</button></section>}
    {activeTab==="publications" && <section className="research-card"><span className="research-overline">KNOWLEDGE OUTPUTS</span><h3>Publications and technical reports</h3><div className="research-empty"><FileText size={30}/><b>Publication repository not connected</b><span>Research outputs, DOI metadata, report files, citation exports and publication approval workflows will be added after document storage is implemented.</span></div><button className="research-primary" onClick={()=>pending("Adding a publication")}>＋ Add publication</button></section>}
    <p className="research-disclaimer">Demonstration interface only. Projects, evidence counts, datasets and collaborator figures are sample content, not verified institutional records. No research files are uploaded or shared by this interface. Data licensing, consent, confidentiality, research ethics approval and intellectual-property permissions must be checked before publishing or sharing research materials.</p>
  </div>;
}


function RegulatorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const [search, setSearch] = useState("");
  const pending = (feature) => setNotice(`${feature} requires verified regulatory data, authorised access and backend workflows. This frontend preview does not submit or approve regulatory actions.`);
  const records = [
    { id: "CMP-KE-1042", subject: "Battery pack technical dossier", type: "Product assessment", organisation: "Example manufacturer", status: "Under review" },
    { id: "STA-KE-2081", subject: "Swap-station operating record", type: "Facility inspection", organisation: "Example station operator", status: "Action required" },
    { id: "VEH-KE-3307", subject: "Electric motorcycle type record", type: "Vehicle assessment", organisation: "Example vehicle maker", status: "Submitted" },
  ];
  const visible = records.filter(r =>
    (filter === "All statuses" || r.status === filter) &&
    `${r.id} ${r.subject} ${r.type} ${r.organisation}`.toLowerCase().includes(search.toLowerCase())
  );
  const tabs = [["overview","Overview"],["submissions","Submissions"],["inspections","Inspections"],["standards","Standards & evidence"],["alerts","Alerts & actions"]];
  return <div className="regulator-dashboard">
    <PageTitle kicker="REGULATORY OVERSIGHT WORKSPACE" title="Regulator / Inspector" desc="Review submitted technical evidence, monitor inspection workflows, map applicable standards and maintain traceable regulatory decisions." action={<button className="secondary" onClick={() => pending("Opening a regulatory case")}><ClipboardCheck size={17}/> New case</button>} />
    {notice && <div className="regulator-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
    <section className="regulator-hero"><div className="regulator-hero-copy"><span className="regulator-kicker">PUBLIC INTEREST · SAFETY · ACCOUNTABILITY</span><h2>Make regulatory oversight evidence-led, consistent and auditable.</h2><p>Review submissions, coordinate inspections, record findings and trace decisions against the applicable legal and technical framework.</p><div className="regulator-actions"><button className="regulator-primary" onClick={() => setActiveTab("submissions")}><FileSearch size={16}/> Review submissions</button><button className="regulator-secondary" onClick={() => setActiveTab("inspections")}>Inspection workspace <ArrowUpRight size={15}/></button></div></div><div className="regulator-hero-mark"><ShieldCheck size={64} strokeWidth={1.2}/><span>SAFETY · EVIDENCE<br/>· OVERSIGHT</span></div></section>
    <nav className="regulator-tabs" aria-label="Regulatory workspace sections">{tabs.map(([key,label])=><button key={key} className={activeTab===key?"active":""} aria-pressed={activeTab===key} onClick={()=>setActiveTab(key)}>{label}</button>)}</nav>
    {activeTab==="overview" && <>
      <div className="regulator-metrics"><article><span>Open submissions</span><b>3</b><small>Illustrative case queue</small><FileSearch/></article><article><span>Inspections planned</span><b>5</b><small>Sample schedule only</small><ClipboardCheck/></article><article><span>Actions requiring review</span><b>2</b><small>Demonstration records</small><Activity/></article><article><span>Evidence records</span><b>14</b><small>Not connected to repository</small><Database/></article></div>
      <div className="regulator-grid"><section className="regulator-card"><div className="regulator-card-head"><div><span className="regulator-overline">CASE MANAGEMENT</span><h3>Recent submissions</h3></div><button className="regulator-link" onClick={()=>setActiveTab("submissions")}>View submissions <ArrowUpRight size={15}/></button></div>{records.map(r=><div className="regulator-record-row" key={r.id}><div><b>{r.subject}</b><span>{r.id} · {r.type}</span></div><em>{r.status}</em></div>)}</section><section className="regulator-card"><div className="regulator-card-head"><div><span className="regulator-overline">GOVERNANCE CONTROLS</span><h3>Review principles</h3></div><ShieldCheck size={22}/></div><div className="regulator-principle"><b>Legal authority</b><span>Identify the enabling law, mandate and applicable jurisdiction.</span></div><div className="regulator-principle"><b>Evidence integrity</b><span>Preserve source, provenance, inspection method and version history.</span></div><div className="regulator-principle"><b>Procedural fairness</b><span>Record reasons, notices, responses, review rights and decision history.</span></div></section></div>
      <section className="regulator-card"><span className="regulator-overline">OVERSIGHT DOMAINS</span><h3>Regulatory coverage</h3><div className="regulator-domain-grid"><div><BatteryCharging/><b>Battery safety</b><span>Technical dossier and safety evidence.</span></div><div><Zap/><b>Charging infrastructure</b><span>Charging equipment and installation records.</span></div><div><Bike/><b>Vehicle conformity</b><span>Vehicle specifications and assessment evidence.</span></div><div><MapPin/><b>Station inspections</b><span>Facility checks and inspection findings.</span></div></div></section>
    </>}
    {activeTab==="submissions" && <section className="regulator-card"><div className="regulator-card-head"><div><span className="regulator-overline">SUBMISSION REGISTER</span><h3>Regulatory submissions</h3><p>Search and filter illustrative submissions by status and reference.</p></div><button className="regulator-primary" onClick={()=>pending("Registering a submission")}>＋ Register submission</button></div><div className="regulator-filters"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search reference, organisation or subject..." aria-label="Search submissions"/><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filter submissions">{["All statuses","Under review","Action required","Submitted"].map(x=><option key={x}>{x}</option>)}</select></div><div className="regulator-table-wrap"><table className="regulator-table"><thead><tr><th>Reference</th><th>Subject</th><th>Submission type</th><th>Organisation</th><th>Status</th></tr></thead><tbody>{visible.map(r=><tr key={r.id}><td><b>{r.id}</b></td><td>{r.subject}</td><td>{r.type}</td><td>{r.organisation}</td><td><span className="regulator-pill">{r.status}</span></td></tr>)}</tbody></table>{visible.length===0&&<div className="regulator-empty">No demonstration submissions match your search.</div>}</div><p className="regulator-disclaimer">These are fictional examples. No application, licence, certificate or regulatory decision is represented as real.</p></section>}
    {activeTab==="inspections" && <div className="regulator-grid"><section className="regulator-card"><span className="regulator-overline">FIELD OPERATIONS</span><h3>Inspection planning</h3><div className="regulator-empty"><ClipboardCheck size={30}/><b>Inspection scheduling is not connected</b><span>Authorised inspectors, facility locations, visit schedules, checklists and inspection reports will require verified backend records and role permissions.</span></div><button className="regulator-primary" onClick={()=>pending("Scheduling an inspection")}>＋ Plan inspection</button></section><section className="regulator-card"><span className="regulator-overline">INSPECTION EVIDENCE</span><h3>Findings and follow-up</h3><div className="regulator-principle"><b>Observation</b><span>Record objective facts and the inspection method used.</span></div><div className="regulator-principle"><b>Applicable requirement</b><span>Identify the exact law, standard or licence condition.</span></div><div className="regulator-principle"><b>Corrective action</b><span>Record responsible party, due date and verification evidence.</span></div><button className="regulator-link" onClick={()=>pending("Recording inspection findings")}>Record findings <ArrowUpRight size={15}/></button></section></div>}
    {activeTab==="standards" && <div className="regulator-grid"><section className="regulator-card"><span className="regulator-overline">LEGAL & TECHNICAL FRAMEWORK</span><h3>Standards register</h3><div className="regulator-empty"><BookOpen size={30}/><b>Verified standards register not connected</b><span>Applicable legislation, standards editions, jurisdiction, adoption status and licence conditions must be sourced and maintained by authorised administrators.</span></div><button className="regulator-link" onClick={()=>pending("Adding a standards reference")}>Add standards reference <ArrowUpRight size={15}/></button></section><section className="regulator-card"><span className="regulator-overline">EVIDENCE TRACEABILITY</span><h3>Evidence register</h3><div className="regulator-principle"><b>Document provenance</b><span>Issuing body, source, date, owner and document version.</span></div><div className="regulator-principle"><b>Scope and applicability</b><span>Product category, geography, effective period and limitations.</span></div><div className="regulator-principle"><b>Assessment record</b><span>Method, reviewer, findings and supporting documents.</span></div><button className="regulator-link" onClick={()=>pending("Opening the evidence register")}>Open evidence register <ArrowUpRight size={15}/></button></section></div>}
    {activeTab==="alerts" && <section className="regulator-card"><span className="regulator-overline">ENFORCEMENT & NOTIFICATIONS</span><h3>Alerts and corrective actions</h3><div className="regulator-empty"><Bell size={30}/><b>Regulatory alerting is not connected</b><span>Safety notices, recalls, non-compliance notices, response deadlines, escalation and appeal workflows will require authorised backend processes.</span></div><button className="regulator-primary" onClick={()=>pending("Creating a corrective action notice")}>＋ Create action record</button></section>}
    <p className="regulator-disclaimer">Demonstration interface only. All counts and records are sample content. MotoInterop does not determine legal compliance, grant licences, issue certificates, make enforcement decisions or replace an authorised regulator. Applicable Kenyan and other jurisdictional laws and standards must be verified by the competent authority. Access to sensitive inspection data and enforcement actions must be restricted, logged and subject to procedural safeguards.</p>
  </div>;
}


function PlatformAdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All roles");
  const pending = (feature) => setNotice(`${feature} is a frontend preview. Live user records, permissions and administrative actions require secure backend APIs and audit logging.`);
  const demoUsers = [
    { id: "USR-1001", name: "Demo Rider", role: "Rider", organisation: "Individual", status: "Active" },
    { id: "USR-1002", name: "Demo Engineer", role: "Engineer", organisation: "Individual", status: "Pending review" },
    { id: "USR-1003", name: "Demo Station", role: "Station Operator", organisation: "Example Energy Ltd", status: "Active" },
    { id: "USR-1004", name: "Demo Manufacturer", role: "Manufacturer", organisation: "Example Mobility Ltd", status: "Suspended" },
  ];
  const users = demoUsers.filter(u => (roleFilter === "All roles" || u.role === roleFilter) && `${u.id} ${u.name} ${u.organisation}`.toLowerCase().includes(search.toLowerCase()));
  const tabs = [["overview","Overview"],["users","Users & organisations"],["access","Access governance"],["operations","Platform operations"],["audit","Audit & security"]];
  return <div className="platform-admin-dashboard">
    <PageTitle kicker="PLATFORM OPERATIONS" title="Platform Administrator" desc="Coordinate day-to-day platform operations, user support, organisation onboarding, access requests and service health within assigned administrative permissions." action={<button className="secondary" onClick={() => pending("Opening a support case")}><ClipboardCheck size={17}/> New support case</button>} />
    {notice && <div className="platform-admin-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17}/></button></div>}
    <section className="platform-admin-hero"><div className="platform-admin-hero-copy"><span className="platform-admin-kicker">OPERATIONAL ADMINISTRATION · CONTROLLED ACCESS</span><h2>Keep the ecosystem organised, supported and accountable.</h2><p>Manage routine operational workflows while preserving the separation between platform administration and Super Administrator authority.</p><div className="platform-admin-actions"><button className="platform-admin-primary" onClick={() => setActiveTab("users")}><Users size={16}/> Manage directory</button><button className="platform-admin-secondary" onClick={() => setActiveTab("operations")}>Platform operations <ArrowUpRight size={15}/></button></div></div><div className="platform-admin-hero-mark"><Settings size={62} strokeWidth={1.2}/><span>OPERATE · SUPPORT<br/>· GOVERN</span></div></section>
    <nav className="platform-admin-tabs" aria-label="Platform administrator sections">{tabs.map(([key,label])=><button key={key} className={activeTab===key?"active":""} aria-pressed={activeTab===key} onClick={()=>setActiveTab(key)}>{label}</button>)}</nav>
    {activeTab==="overview" && <>
      <div className="platform-admin-metrics"><article><span>Registered accounts</span><b>1,248</b><small>Illustrative platform metric</small><Users/></article><article><span>Pending onboarding</span><b>18</b><small>Example review queue</small><ClipboardCheck/></article><article><span>Open support cases</span><b>12</b><small>Sample support workload</small><Bell/></article><article><span>Service notices</span><b>2</b><small>Demonstration notices</small><Activity/></article></div>
      <div className="platform-admin-grid"><section className="platform-admin-card"><div className="platform-admin-card-head"><div><span className="platform-admin-overline">ONBOARDING QUEUE</span><h3>Recent account activity</h3></div><button className="platform-admin-link" onClick={()=>setActiveTab("users")}>Open directory <ArrowUpRight size={15}/></button></div>{demoUsers.map(u=><div className="platform-admin-user-row" key={u.id}><div><b>{u.name}</b><span>{u.id} · {u.role}</span></div><em>{u.status}</em></div>)}</section><section className="platform-admin-card"><div className="platform-admin-card-head"><div><span className="platform-admin-overline">ADMINISTRATIVE BOUNDARIES</span><h3>Permission model</h3></div><ShieldCheck size={22}/></div><div className="platform-admin-principle"><b>Least privilege</b><span>Administrators receive only the permissions required for assigned duties.</span></div><div className="platform-admin-principle"><b>Separation of duties</b><span>Super Administrator privileges remain separate from routine platform administration.</span></div><div className="platform-admin-principle"><b>Traceability</b><span>Account, access and operational changes must be attributable and logged.</span></div></section></div>
      <section className="platform-admin-card"><span className="platform-admin-overline">OPERATIONAL WORKSTREAMS</span><h3>Platform administration</h3><div className="platform-admin-work-grid"><button onClick={()=>setActiveTab("users")}><Users/><b>Account onboarding</b><span>Review account and organisation requests.</span></button><button onClick={()=>setActiveTab("access")}><ShieldCheck/><b>Access requests</b><span>Review role and permission workflows.</span></button><button onClick={()=>setActiveTab("operations")}><Activity/><b>Service operations</b><span>Review operational status and support.</span></button><button onClick={()=>setActiveTab("audit")}><ClipboardCheck/><b>Audit records</b><span>Inspect traceable administrative activity.</span></button></div></section>
    </>}
    {activeTab==="users" && <section className="platform-admin-card"><div className="platform-admin-card-head"><div><span className="platform-admin-overline">ACCOUNT DIRECTORY</span><h3>Users and organisations</h3><p>Search demonstration accounts and inspect their assigned platform category.</p></div><button className="platform-admin-primary" onClick={()=>pending("Inviting a user or organisation")}>＋ Invite account</button></div><div className="platform-admin-filters"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search account or organisation..." aria-label="Search users"/><select value={roleFilter} onChange={e=>setRoleFilter(e.target.value)} aria-label="Filter user role">{["All roles","Rider","Engineer","Station Operator","Manufacturer"].map(x=><option key={x}>{x}</option>)}</select></div><div className="platform-admin-table-wrap"><table className="platform-admin-table"><thead><tr><th>Account ID</th><th>Account</th><th>Category</th><th>Organisation</th><th>Status</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td><b>{u.id}</b></td><td>{u.name}</td><td>{u.role}</td><td>{u.organisation}</td><td><span className="platform-admin-pill">{u.status}</span></td></tr>)}</tbody></table>{users.length===0&&<div className="platform-admin-empty">No demonstration accounts match your search.</div>}</div><p className="platform-admin-disclaimer">These records are fictional sample entries. Real account data, identity verification and organisation records must come from protected backend services.</p></section>}
    {activeTab==="access" && <div className="platform-admin-grid"><section className="platform-admin-card"><span className="platform-admin-overline">ACCESS GOVERNANCE</span><h3>Role and permission requests</h3><div className="platform-admin-empty"><ShieldCheck size={30}/><b>Permission workflow not connected</b><span>Role changes, organisation membership, approval steps and permission enforcement must be implemented in Django with server-side checks.</span></div><button className="platform-admin-primary" onClick={()=>pending("Reviewing an access request")}>Review access requests</button></section><section className="platform-admin-card"><span className="platform-admin-overline">PRIVILEGED ACCESS</span><h3>Administrative safeguards</h3><div className="platform-admin-principle"><b>Super Administrator</b><span>Reserved for explicitly authorised platform-wide control.</span></div><div className="platform-admin-principle"><b>Platform Administrator</b><span>Restricted to delegated operational permissions.</span></div><div className="platform-admin-principle"><b>Role preview</b><span>Viewing a dashboard must never grant its permissions.</span></div></section></div>}
    {activeTab==="operations" && <div className="platform-admin-grid"><section className="platform-admin-card"><span className="platform-admin-overline">SERVICE HEALTH</span><h3>Platform operations</h3><div className="platform-admin-empty"><Activity size={30}/><b>Live monitoring is not connected</b><span>API uptime, background jobs, database health, integrations, GPS services and payment status require monitored backend services.</span></div></section><section className="platform-admin-card"><span className="platform-admin-overline">SUPPORT MANAGEMENT</span><h3>Support cases</h3><div className="platform-admin-principle"><b>Account support</b><span>Registration, verification and access issues.</span></div><div className="platform-admin-principle"><b>Operational support</b><span>Station, fleet and service-centre workflow issues.</span></div><div className="platform-admin-principle"><b>Escalation</b><span>Route security, payment and safety incidents to authorised teams.</span></div><button className="platform-admin-link" onClick={()=>pending("Opening the support queue")}>Open support queue <ArrowUpRight size={15}/></button></section></div>}
    {activeTab==="audit" && <section className="platform-admin-card"><span className="platform-admin-overline">SECURITY & ACCOUNTABILITY</span><h3>Audit and security records</h3><div className="platform-admin-empty"><ClipboardCheck size={30}/><b>Audit log service not connected</b><span>Authentication events, permission changes, administrative actions, exports and sensitive-data access must be recorded in a protected, tamper-evident backend audit trail.</span></div><button className="platform-admin-primary" onClick={()=>pending("Opening audit records")}>Open audit records</button></section>}
    <p className="platform-admin-disclaimer">Frontend demonstration only. Metrics and account records are sample content. This dashboard does not grant privileges or execute administrative actions. All access control must be enforced server-side, with explicit permission checks, audit logging, secure authentication and separation of duties.</p>
  </div>;
}
