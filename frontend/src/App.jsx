import React, { useEffect, useState, createContext, useContext } from "react";
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  Link,
  useNavigate,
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
} from "lucide-react";
import api from "./api";

const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

function Shell({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("motointerop-theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("motointerop-theme", theme);
  }, [theme]);

  const isSuperAdmin = Boolean(user?.is_superuser || user?.role === "SUPER_ADMIN" || user?.role === "super_admin");
  const roleLabel = isSuperAdmin ? "Super Administrator" : (user?.role_display || user?.role || "Workspace member");
  const role = String(user?.role || "ENGINEER").toUpperCase();
  const customerLinks = [
    ["/customer", "Book a ride", Bike], ["/customer", "Track booking", MapPin],
    ["/customer", "My trips", History], ["/wallet", "Wallet & payments", Wallet],
    ["/marketplace", "Marketplace", Store], ["/finance", "Finance options", Wallet],
    ["/batteries", "Battery passport", BatteryCharging], ["/services", "Maintenance", Wrench],
    ["/notifications", "Notifications", Bell], ["/support", "Help & safety", Bell],
  ];
  const driverLinks = [
    ["/driver", "Driver home", LayoutDashboard], ["/driver", "Ride requests", Bike],
    ["/driver", "Active trip", Navigation], ["/wallet", "Earnings & payments", Wallet],
    ["/batteries", "Battery passport", BatteryCharging], ["/services", "Maintenance", Wrench],
    ["/notifications", "Notifications", Bell], ["/support", "Help & safety", Bell],
  ];
  const engineeringLinks = [
    ["/", "Overview", LayoutDashboard], ["/profiles", "Component catalogue", Boxes],
    ["/lab", "Compatibility Lab", Zap], ["/analyses", "Analysis history", Activity],
    ["/contracts", "Interface contracts", ClipboardCheck], ["/datasets", "Dataset centre", Database],
    ["/simulator", "BMS / CAN simulator", Radio], ["/compliance", "Compliance evidence", ShieldCheck],
    ["/team", "Workspace team", Users],
  ];
  const businessLinks = {
    FLEET_OPERATOR: [["/fleet-manager","Fleet overview",LayoutDashboard],["/driver","Driver operations",Bike],["/customer","Bookings",CalendarClock],["/wallet","Payments",Wallet]],
    STATION_OPERATOR: [["/station-operator","Station overview",LayoutDashboard],["/stations","My stations",MapPin],["/wallet","Transactions",Wallet]],
    BATTERY_SUPPLIER: [["/manufacturer","Supplier overview",LayoutDashboard],["/batteries","Battery passports",BatteryCharging],["/profiles","Specifications",Boxes]],
    DELIVERY_COMPANY: [["/fleet-manager","Delivery fleet",LayoutDashboard],["/driver","Driver operations",Bike],["/wallet","Payments",Wallet]],
    FINANCIER: [["/finance","Finance offers",Wallet],["/finance","Applications",ClipboardCheck]],
    INSURER: [["/finance","Commercial services",Wallet],["/support","Claims support",Bell]],
    MANUFACTURER: [["/manufacturer","Manufacturer overview",LayoutDashboard],["/profiles","Technical profiles",Boxes],["/lab","Compatibility",Zap]],
    DEALER: [["/dealer","Dealer overview",Store],["/profiles","Products",Boxes],["/support","Enquiries",Bell]],
    MECHANIC: [["/mechanic","Service centre",Wrench],["/support","Service requests",Bell]],
    RESEARCHER: [["/researcher","Research workspace",Microscope],["/datasets","Datasets",Database]],
    REGULATOR: [["/regulator","Regulatory workspace",ShieldCheck],["/compliance","Evidence register",FileText]],
  };
  const roleLinks = role === "CUSTOMER" ? customerLinks : role === "DRIVER" ? driverLinks : (businessLinks[role] || engineeringLinks);
  const links = [...roleLinks, ["/copilot", "AI Copilot", Bot]];

  return (
    <div className="app-shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brandmark">M</div>
          <div><b>MOTO<span>INTEROP</span></b><small>ENGINEERING INTELLIGENCE</small></div>
        </div>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink end={to === "/"} to={to} key={to} onClick={() => setOpen(false)}>
              <Icon size={20} strokeWidth={1.8} />{label}
            </NavLink>
          ))}
          {isSuperAdmin && (
  <>
    <div className="admin-nav-note">
      <AdminShield size={17}/> SUPER ADMIN ACCESS
    </div>
    <NavLink to="/admin" onClick={() => setOpen(false)}>
      <AdminShield size={20} />
      Control Centre
    </NavLink>
  </>
)}
        </nav>
        <div className="side-bottom">
          <div className="user-chip">
            <div className="avatar">{user?.username?.[0]?.toUpperCase() || "U"}</div>
            <div className="user-chip-copy"><b>{user?.username || "Account"}</b><small>{roleLabel}</small></div>
          </div>
          <button className="nav-button" onClick={logout}><LogOut size={18}/> Sign out</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
          <div className="topbar-heading">
            <span className="eyebrow">MOTOINTEROP · MOBILITY INTELLIGENCE</span>
            <h1>Engineering intelligence platform</h1>
          </div>
          <div className="topbar-actions">
            <span className="top-status"><i/> Workspace active</span>
            <button className="theme-toggle" type="button" onClick={() => setTheme(t => t === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
              {theme === "dark" ? <Sun size={18}/> : <Moon size={18}/>}
              <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            <div className="top-avatar" title={roleLabel}>{user?.username?.[0]?.toUpperCase() || "U"}</div>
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

  function requestPasswordReset(e) {
    e.preventDefault();
    setError("");
    setNotice("The password-reset screen is ready. The secure email reset service still needs to be connected to the Django backend.");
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
              <button className="primary full" type="submit">Request password reset</button>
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
    if (form.password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    setBusy(true);
    try {
      // Preserve the existing Django registration contract.
      // Profile selections will be persisted when backend profile APIs are added.
      const registrationData = {
        username: form.username.trim(),
        email: form.email.trim(),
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
              <label className="registration-field">Password
                <input type="password" name="password" value={form.password} onChange={update} autoComplete="new-password" minLength="8" required />
              </label>
              <label className="registration-field">Confirm password
                <input type="password" name="password_confirm" value={form.password_confirm} onChange={update} autoComplete="new-password" minLength="8" required />
              </label>
            </div>

            <div className="registration-summary">
              <strong>Account type</strong>
              <span>{accountType === "individual" ? "Individual" : "Organisation"}</span>
              <strong>Selected categories</strong>
              <span>{categories.map((item) => item === "Other" ? otherCategory : item).join(", ")}</span>
            </div>

            {renderCategoryProfiles()}

            <div className="registration-services">
              <h3>What services interest you?</h3>
              <p>Select the services you expect to use. Your selections are saved to your MotoInterop account and help configure your workspace.</p>
              {serviceOptions.map((service) => (
                <label key={service} className="registration-service-option">
                  <input type="checkbox" checked={services.includes(service)} onChange={() => toggleSelection(service, services, setServices)} />
                  {service}
                </label>
              ))}
            </div>

            {error && <div className="auth-error" role="alert">{error}</div>}
            <button className="primary full" type="submit" disabled={busy}>
              {busy ? "Creating account…" : "Create MotoInterop account"} <span> →</span>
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





function NotificationsDashboard(){const [items,I]=useState([]),[prefs,P]=useState({sms_opt_in:false,email_opt_in:false,whatsapp_opt_in:false}),[notice,N]=useState("");async function load(){try{const [n,p]=await Promise.all([api.get("/mobility/notifications/"),api.get("/mobility/notifications/preferences/")]);I(n.data);P(p.data);}catch{}}useEffect(()=>{load();},[]);async function save(field,value){const next={...prefs,[field]:value};P(next);try{await api.patch("/mobility/notifications/preferences/",{[field]:value});N("Communication preferences updated.");}catch{N("Could not save preferences.");}}return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">MOTOINTEROP CONNECT</span><h1>Notifications & preferences.</h1><p>Review account notifications and control optional communication channels.</p></div></div><section className="mobility-card"><h2>Communication preferences</h2>{[["sms_opt_in","SMS notifications"],["email_opt_in","Email notifications"],["whatsapp_opt_in","WhatsApp notifications"]].map(([k,label])=><label className="mobility-check" key={k}><input type="checkbox" checked={Boolean(prefs[k])} onChange={e=>save(k,e.target.checked)}/>{label}</label>) }<p className="mobility-muted">Essential account verification and service messages may still be required to complete a requested action. Marketing messages require separate consent.</p></section><section className="mobility-card"><h2>Recent notifications</h2>{items.length?items.map(n=><article className="mobility-request" key={n.id}><div><b>{n.subject||n.channel}</b><span>{n.body}</span><small>{new Date(n.created_at).toLocaleString()} · {n.channel}</small></div><em>{n.status}</em></article>):<p className="mobility-muted">No notifications yet.</p>}</section>{notice&&<div className="mobility-notice">{notice}</div>}</div>}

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
 return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">MOTOINTEROP CONNECT & INTELLIGENCE</span><h1>AI Copilot.</h1><p>Role-aware assistance across mobility, engineering, finance and operations.</p></div></div><section className="mobility-card copilot-card"><div className="copilot-mark"><Bot size={28}/><div><b>MotoInterop Copilot</b><span>{user?.role_display||user?.role||"Workspace"} context</span></div></div><form className="mobility-form" onSubmit={ask}><label>What do you need help with?<textarea rows="4" value={question} onChange={e=>Q(e.target.value)} placeholder="Ask about a booking, compatibility result, battery specification, finance offer or platform workflow…" required/></label><button className="mobility-primary" disabled={busy}>{busy?"Preparing guidance…":"Ask Copilot"}</button></form>{answer&&<div className="copilot-answer"><b>Guidance</b><p>{answer}</p></div>}<p className="mobility-muted">AI provider integration is not yet activated. This preview provides fixed, role-aware guidance and does not claim to be a generative AI assistant.</p></section></div>;
}

function MarketplaceDashboard(){
 const [items,I]=useState([]),[notice,N]=useState("");
 useEffect(()=>{api.get("/mobility/marketplace/").then(r=>I(r.data)).catch(()=>N("Marketplace service unavailable."));},[]);
 return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">ELECTRIC MOBILITY MARKETPLACE</span><h1>Discover electric mobility products.</h1><p>Motorcycles, battery packs, parts and services listed by ecosystem participants.</p></div></div><section className="mobility-card"><h2>Available listings</h2>{items.length?items.map(x=><article className="mobility-request" key={x.id}><div><b>{x.title}</b><span>{x.listing_type} · {x.description}</span><small>Seller: {x.owner} · {x.is_verified?"Verified listing":"Verification pending"}</small></div><strong>{x.price_kes?`KES ${x.price_kes}`:"Contact seller"}</strong></article>):<p className="mobility-muted">No verified listings are available yet. This directory will populate as approved sellers publish products.</p>}{notice&&<p>{notice}</p>}</section></div>;
}
function FinanceDashboard(){
 const [offers,O]=useState([]),[apps,A]=useState([]),[selected,S]=useState(""),[asset,V]=useState(""),[amount,M]=useState(""),[deposit,D]=useState(""),[consent,C]=useState(false),[notice,N]=useState("");
 async function load(){try{const [o,a]=await Promise.all([api.get("/mobility/finance/offers/"),api.get("/mobility/finance/applications/")]);O(o.data);A(a.data);if(o.data.length&&!selected)S(String(o.data[0].id));}catch{}}
 useEffect(()=>{load();},[]);
 async function apply(e){e.preventDefault();try{const r=await api.post("/mobility/finance/applications/",{offer_id:selected,asset_description:asset,requested_amount_kes:amount,deposit_kes:deposit||0,applicant_type:applicantType,consent_to_contact:consent});N(r.data.message);load();}catch(x){N(x.response?.data?.detail||"Application could not be submitted.");}}
 return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">FINANCIAL & COMMERCIAL SERVICES</span><h1>Finance your electric mobility.</h1><p>Explore individual and fleet financing, hire purchase, asset loans and leasing.</p></div></div><div className="mobility-layout"><section className="mobility-card"><h2>Financing offers</h2>{offers.length?offers.map(o=><article className="mobility-request" key={o.id}><div><b>{o.title}</b><span>{o.product_type} · {o.target_market}</span><small>Deposit: {o.deposit_percent??"Provider to confirm"}% · Rate: {o.annual_interest_percent??"Provider to confirm"}% · {o.term_months??"Flexible"} months</small><p>{o.description}</p></div><button className="mobility-secondary" onClick={()=>S(String(o.id))}>Select</button></article>):<p className="mobility-muted">No finance partners have published offers yet.</p>}</section><form className="mobility-card mobility-form" onSubmit={apply}><h2>Start a finance enquiry</h2><label>Selected offer<select value={selected} onChange={e=>S(e.target.value)} required>{offers.map(o=><option key={o.id} value={o.id}>{o.title}</option>)}</select></label><label>Motorcycle / asset<input value={asset} onChange={e=>V(e.target.value)} required/></label><label>Amount requested (KES)<input type="number" min="1" value={amount} onChange={e=>M(e.target.value)} required/></label><label>Deposit (KES)<input type="number" min="0" value={deposit} onChange={e=>D(e.target.value)}/></label><label>Applicant type<select value={applicantType} onChange={e=>AT(e.target.value)}><option value="INDIVIDUAL">Individual</option><option value="BUSINESS">Business / fleet</option></select></label><label className="mobility-check"><input type="checkbox" checked={consent} onChange={e=>C(e.target.checked)}/> I consent to share this enquiry with the selected provider.</label><button className="mobility-primary" disabled={!offers.length}>Submit enquiry</button><small className="mobility-muted">MotoInterop facilitates the enquiry. The finance provider independently assesses applications, makes credit decisions and sets contract terms.</small></form></div><section className="mobility-card"><h2>My finance enquiries</h2>{apps.map(x=><article className="mobility-request" key={x.id}><div><b>{x.offer}</b><span>{x.asset_description} · KES {x.requested_amount_kes}</span></div><em>{x.status}</em></article>)}</section>{notice&&<div className="mobility-notice">{notice}</div>}</div>;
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
  const [profile,P]=useState(null),[bookings,B]=useState([]),[notice,N]=useState(""),[phone,H]=useState(""),[name,G]=useState(""),[registration,R]=useState(""),[model,M]=useState(""),[otp,O]=useState(""),[active,A]=useState(null);
  async function load(){try{const [p,b]=await Promise.all([api.get("/mobility/driver-profile/"),api.get("/mobility/bookings/")]);P(p.data);B(b.data);A(b.data.find(x=>x.driver_name&&["ACCEPTED","ARRIVED","IN_PROGRESS"].includes(x.status))||null);}catch(e){if(e.response?.status!==404)N("Could not load driver data.");}}
  useEffect(()=>{load();const t=setInterval(load,8000);return()=>clearInterval(t);},[]);
  useEffect(()=>{if(!profile?.is_online||!active||!navigator.geolocation)return;const id=navigator.geolocation.watchPosition(async pos=>{try{await api.post(`/mobility/bookings/${active.id}/location-ping/`,{latitude:pos.coords.latitude,longitude:pos.coords.longitude,heading:pos.coords.heading,speed_kph:pos.coords.speed?pos.coords.speed*3.6:null});}catch{}},{enableHighAccuracy:true,maximumAge:3000,timeout:10000});return()=>navigator.geolocation.clearWatch(id);},[profile?.is_online,active?.id]);
  async function create(e){e.preventDefault();try{const r=await api.post("/mobility/driver-profile/",{phone_number:phone,display_name:name,motorcycle_registration:registration,motorcycle_model:model});P(r.data);N("Driver profile submitted. It must be verified by platform operations before accepting trips.");}catch(e){N(e.response?.data?.detail||"Could not create driver profile.");}}
  async function toggle(){try{const r=await api.patch("/mobility/driver-profile/",{is_online:!profile.is_online,is_available:!profile.is_online});P(r.data);}catch(e){N(e.response?.data?.detail||"Update failed.");}}
  async function act(id,path,data={}){try{await api.post(`/mobility/bookings/${id}/${path}/`,data);await load();N("Trip updated.");}catch(e){N(e.response?.data?.detail||"Trip action failed.");}}
  if(!profile)return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">DRIVER ONBOARDING</span><h1>Join the MotoInterop driver network.</h1><p>Submit your driver and motorcycle details for verification.</p></div></div><form className="mobility-card mobility-form driver-onboard" onSubmit={create}><label>Display name<input value={name} onChange={e=>G(e.target.value)} required/></label><label>Phone number<input value={phone} onChange={e=>H(e.target.value)} placeholder="+2547…" required/></label><label>Motorcycle registration<input value={registration} onChange={e=>R(e.target.value)}/></label><label>Motorcycle model<input value={model} onChange={e=>M(e.target.value)}/></label><button className="mobility-primary">Submit driver profile</button>{notice&&<p>{notice}</p>}</form></div>;
  return <div className="mobility-page"><div className="mobility-heading"><div><span className="eyebrow">DRIVER OPERATIONS</span><h1>Manage your trips.</h1><p>Go online to receive requests. Share GPS only while assigned to an active booking.</p></div><button className={profile.is_online?"mobility-secondary":"mobility-primary"} onClick={toggle}>{profile.is_online?"Go offline":"Go online"}</button></div>
    <div className="mobility-driver-banner"><div><span>VERIFICATION</span><b>{profile.verification_status}</b></div><div><span>AVAILABILITY</span><b>{profile.is_online?"Online":"Offline"}</b></div><div><span>MOTORCYCLE</span><b>{profile.motorcycle_model||"Not specified"}</b></div></div>
    {active&&<section className="mobility-card"><span className="mobility-overline">ACTIVE ASSIGNMENT</span><h2>{active.reference}</h2><p>{active.pickup_label} → {active.destination_label}</p>{active.customer_phone&&<div className="mobility-trip-meta"><a href={`tel:${active.customer_phone}`}>Call customer</a><a href={`sms:${active.customer_phone}`}>Text customer</a><a href={`https://wa.me/${active.customer_phone.replace(/\D/g,"")}`} target="_blank" rel="noreferrer">WhatsApp customer</a></div>}{active.status==="ACCEPTED"&&<button className="mobility-primary" onClick={()=>act(active.id,"arrived")}>I've arrived at pickup</button>}{active.status==="IN_PROGRESS"&&<><label>Customer completion OTP<input value={otp} onChange={e=>O(e.target.value)}/></label><button className="mobility-primary" onClick={()=>act(active.id,"complete",{otp})}>Complete trip</button></>}</section>}
    <section className="mobility-card"><span className="mobility-overline">AVAILABLE REQUESTS</span><h2>Ride and delivery requests</h2>{bookings.filter(b=>b.status==="REQUESTED"&&!b.driver).map(b=><article className="mobility-request" key={b.id}><div><b>{b.booking_type} · {b.reference}</b><span>{b.pickup_label} → {b.destination_label}</span></div><button className="mobility-primary" disabled={profile.verification_status!=="APPROVED"||!profile.is_online} onClick={()=>act(b.id,"accept")}>Accept request</button></article>)}</section>
    {notice&&<div className="mobility-notice">{notice}</div>}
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

function PublicHome() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const go = (path) => { setMenuOpen(false); navigate(path); };
  const pillars = [
    { n: "01", title: "Everyday mobility", text: "Ride and delivery journeys, vehicle discovery, ownership tools and support in one connected experience.", image: "/images/assets/Electric Mobility Charging Ecosystem.png", alt: "Illustrative electric motorcycle and charging ecosystem" },
    { n: "02", title: "Engineering interoperability", text: "Structured component profiles, interface contracts, compatibility analysis and traceable technical evidence.", image: "/images/assets/Lime-Accented Electric Motorcycle Exploded View.png", alt: "Illustrative electric motorcycle component and battery systems" },
    { n: "03", title: "Battery and energy", text: "Battery passports, charging and swap infrastructure, service history and lifecycle intelligence.", image: "/images/assets/Electric Motorcycle Battery Swap System.png", alt: "Illustrative electric motorcycle battery swap system" },
    { n: "04", title: "Business and enterprise", text: "Tools for manufacturers, dealers, suppliers, fleet operators, service centres and station partners.", image: "/images/assets/Futuristic Electric Mobility Hub.png", alt: "Illustrative electric mobility hub" },
  ];
  const audiences = ["Riders and owners", "Drivers and delivery teams", "Manufacturers and suppliers", "Fleet and station operators", "Technicians and engineers", "Researchers and institutions"];
  return (
    <div className="public-site">
      <header className="public-nav">
        <a className="public-brand" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="MotoInterop home">
          <span className="public-brand-mark">M</span><span className="public-brand-copy"><b>MOTO<span>INTEROP</span></b><small>CONNECTED MOBILITY ECOSYSTEM</small></span>
        </a>
        <button className="public-menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X/> : <Menu/>}</button>
        <nav className={menuOpen ? "public-nav-links is-open" : "public-nav-links"} aria-label="Main navigation">
          <a href="#ecosystem" onClick={() => setMenuOpen(false)}>The ecosystem</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#for-everyone" onClick={() => setMenuOpen(false)}>Who it serves</a>
          <button className="public-nav-login" onClick={() => go("/login")}>Sign in</button>
          <button className="public-nav-join" onClick={() => go("/register")}>Join MotoInterop <ArrowUpRight size={16}/></button>
        </nav>
      </header>

      <main id="top">
        <section className="public-hero">
          <div className="public-hero-backdrop" aria-hidden="true" />
          <div className="public-hero-inner">
            <div className="public-hero-copy">
              <div className="public-kicker"><i/> A CONNECTED ELECTRIC-MOBILITY ECOSYSTEM</div>
              <h1>Move freely.<br/><em>Connect everything.</em></h1>
              <p>One platform bringing people, electric motorcycles, batteries, businesses and engineering together — from everyday journeys to the technology behind them.</p>
              <div className="public-hero-actions">
                <button className="public-button-primary" onClick={() => go("/register")}>Explore MotoInterop <ArrowUpRight size={18}/></button>
                <a className="public-text-link" href="#ecosystem">Discover the ecosystem <span>↓</span></a>
              </div>
              <div className="public-audience-strip"><span>FOR EVERYDAY RIDERS</span><span>FOR MOBILITY BUSINESSES</span><span>FOR ENGINEERS & INNOVATORS</span></div>
            </div>
            <div className="public-hero-visual">
              <img src="/images/assets/Electric Mobility Charging Ecosystem.png" alt="Illustrative electric motorcycle, battery and charging ecosystem" />
              <div className="public-visual-tag"><span className="public-live-dot"/> ONE CONNECTED NETWORK</div>
              <div className="public-visual-caption">Illustrative ecosystem visual</div>
            </div>
          </div>
          <div className="public-hero-bottom"><span>KENYA-FIRST · BUILT FOR GLOBAL CONNECTION</span><span>PEOPLE · MACHINES · ENERGY · INTELLIGENCE</span></div>
        </section>

        <section className="public-intro" id="how-it-works">
          <div className="public-section-label">01 / THE BIGGER PICTURE</div>
          <div className="public-intro-grid"><h2>Electric mobility is more than the vehicle.</h2><div><p>It is the rider, the battery, the charging network, the technician, the manufacturer and the systems that make them work together.</p><p>MotoInterop is being built to connect those parts through accessible mobility services and evidence-led engineering infrastructure.</p></div></div>
        </section>

        <section className="public-ecosystem" id="ecosystem">
          <div className="public-section-heading"><div><div className="public-section-label">02 / ONE CONNECTED ECOSYSTEM</div><h2>Everything connected.<br/><em>Nothing isolated.</em></h2></div><p>Explore the ecosystem through the people, services and technology that move electric mobility forward.</p></div>
          <div className="public-pillar-grid">{pillars.map((item) => <article className="public-pillar-card" key={item.n}><div className="public-pillar-image"><img src={item.image} alt={item.alt} loading="lazy"/><span>{item.n}</span></div><div className="public-pillar-copy"><h3>{item.title}</h3><p>{item.text}</p><button onClick={() => go("/register")}>Explore this area <ArrowUpRight size={15}/></button></div></article>)}</div>
        </section>

        <section className="public-interop-band">
          <div className="public-interop-image"><img src="/images/assets/MotoInterop Lab Test Bench.png" alt="Illustrative MotoInterop engineering and battery testing workspace" loading="lazy"/><span>ENGINEERING · TESTING · EVIDENCE</span></div>
          <div className="public-interop-copy"><div className="public-section-label">03 / THE INTEROPERABILITY LAYER</div><h2>Compatibility should be understood — not guessed.</h2><p>Bring component specifications, interface requirements, versioned contracts and supporting evidence into a structured engineering workflow.</p><ul><li><ShieldCheck size={17}/> Evidence-led compatibility assessments</li><li><Boxes size={17}/> Structured component and interface profiles</li><li><Activity size={17}/> Traceable analysis and test history</li></ul><button className="public-button-primary" onClick={() => go("/login")}>Enter the engineering lab <ArrowUpRight size={17}/></button></div>
        </section>

        <section className="public-audience" id="for-everyone"><div className="public-section-label">04 / BUILT FOR THE WHOLE NETWORK</div><div className="public-audience-heading"><h2>Advanced underneath.<br/><em>Simple on the surface.</em></h2><p>Different people. Different needs. One connected mobility ecosystem.</p></div><div className="public-audience-list">{audiences.map((x,i)=><div key={x}><span>0{i+1}</span><b>{x}</b><ArrowUpRight size={17}/></div>)}</div></section>

        <section className="public-cta"><div className="public-section-label">05 / YOUR PLACE IN THE ECOSYSTEM</div><h2>Be part of what moves<br/><em>electric mobility forward.</em></h2><p>Start with the experience that fits your role. The ecosystem grows through connected people, trusted information and practical collaboration.</p><div className="public-hero-actions"><button className="public-button-primary" onClick={() => go("/register")}>Create your account <ArrowUpRight size={18}/></button><button className="public-cta-login" onClick={() => go("/login")}>Already have an account? Sign in</button></div></section>
      </main>
      <footer className="public-footer"><a className="public-brand" href="#top"><span className="public-brand-mark">M</span><span className="public-brand-copy"><b>MOTO<span>INTEROP</span></b><small>CONNECTED MOBILITY ECOSYSTEM</small></span></a><span>One ecosystem. Connected mobility. Intelligent engineering.</span><span>© {new Date().getFullYear()} MotoInterop</span></footer>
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
    await login(values.username, values.password);
    await api.post("/mobility/otp/request/", { phone_number: values.phone_number, purpose: "PHONE_VERIFY" });
    nav("/verify-phone");
  }

  function logout() {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    U(null);
    nav("/login", { replace: true });
  }

  if (!ready) {
    return <div className="loading">Starting MotoInterop Lab…</div>;
  }

  return (
    <Auth.Provider value={{ user, login, register, logout }}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
        <Route path="/" element={user ? <Shell><AppRoutes /></Shell> : <PublicHome />} />
        <Route path="*" element={user ? <Shell><AppRoutes /></Shell> : <Navigate to="/login" replace />} />
      </Routes>
    </Auth.Provider>
  );
}

function AppRoutes() {
  const { user } = useAuth();
  const role = String(user?.role || "ENGINEER").toUpperCase();
  return (
    <Routes>
      <Route path="/" element={role === "CUSTOMER" ? <Navigate to="/customer" replace /> : role === "DRIVER" ? <Navigate to="/driver" replace /> : <Dashboard />} />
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

  const isSuperAdmin = Boolean(
    user?.is_superuser ||
    user?.role === "SUPER_ADMIN" ||
    user?.role === "super_admin"
  );

  useEffect(() => {
    Promise.all([
      api.get("/dashboard/").then((response) => setDashboard(response.data)).catch(() => setError("Engineering dashboard statistics are not available yet.")),
      api.get("/mobility/admin/overview/").then((response) => setMobilityOps(response.data)).catch(() => setMobilityOps(null)),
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
        <>
          <div className="section-head">
            <div>
              <h3>Platform overview</h3>
              <p>Statistics currently exposed by the existing dashboard API.</p>
            </div>
          </div>
          {loading ? (
            <div className="panel">Loading platform statistics…</div>
          ) : (
            <div className="admin-stat-grid">
              {statItems.map(([label, value]) => (
                <div className="admin-stat-card" key={label}>
                  <span>{label}</span><strong>{value}</strong>
                </div>
              ))}
            </div>
          )}
          {error && <div className="auth-error">{error}</div>}
          <div className="section-head">
            <div><h3>Engineering modules</h3><p>Open a module for platform-wide inspection.</p></div>
          </div>
          <div className="admin-module-grid">
            {modules.map(([name, description, path, Icon]) => (
              <Link to={path} className="admin-module-card" key={path}>
                <div className="admin-module-icon"><Icon size={23} /></div>
                <h3>{name}</h3><p>{description}</p><strong>Inspect module →</strong>
              </Link>
            ))}
          </div>
        </>
      )}

      {activeSection === "users" && (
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
            {[["OTP / SMS","Africa's Talking adapter; sandbox credentials required"],["Email","SMTP delivery configuration required"],["WhatsApp","Meta Cloud API template and opt-in required"],["In-app","Notification records and user inbox API available"],["AI Copilot","Role-aware fixed-guidance preview; AI provider not connected"]].map(([name,detail])=><div className="admin-role-card" key={name}><b>{name}</b><span>{detail}</span></div>)}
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
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedVehicle, setSelectedVehicle] = useState("MotoInterop demo motorcycle");
  const [notice, setNotice] = useState("");

  const demoStations = [
    { name: "Karen Mobility Hub", distance: "2.4 km", availability: "Demo availability: 3 battery packs", type: "Swap station" },
    { name: "Ngong Road Charge Point", distance: "4.1 km", availability: "Demo availability: 2 charging bays", type: "Charging station" },
    { name: "Westlands Energy Point", distance: "8.7 km", availability: "Demo availability: 5 battery packs", type: "Swap station" },
  ];

  const demoTrips = [
    { date: "Demo · 03 Dec 2026", route: "Karen → Ngong Road", distance: "12.8 km", energy: "18%" },
    { date: "Demo · 02 Dec 2026", route: "Karen → Kilimani", distance: "9.4 km", energy: "14%" },
    { date: "Demo · 01 Dec 2026", route: "Karen → CBD", distance: "21.6 km", energy: "29%" },
  ];

  const tabs = [
    ["overview", "Overview"],
    ["stations", "Find energy"],
    ["history", "Swap & trip history"],
    ["maintenance", "Maintenance"],
  ];

  const showPending = (feature) => setNotice(`${feature} will become available after the relevant backend and service integration is completed.`);

  return (
    <div className="rider-dashboard">
      <PageTitle
        kicker="RIDER EXPERIENCE"
        title="Your electric ride, connected."
        desc="A single place to monitor your motorcycle, plan energy stops and keep your ride road-ready."
        action={<button className="secondary rider-notification-button" onClick={() => showPending("Notifications")}><Bell size={17} /> Notifications</button>}
      />

      {notice && (
        <div className="rider-inline-notice" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17} /></button>
        </div>
      )}

      <section className="rider-welcome">
        <div className="rider-welcome-copy">
          <span className="rider-demo-label">RIDER WORKSPACE · DEMO MODE</span>
          <h2>Good to see you on the road.</h2>
          <p>Check your vehicle, understand your energy status and find your next charging or battery-swap stop.</p>
          <button className="rider-primary-action" onClick={() => setActiveTab("stations")}><MapPin size={17} /> Find a nearby station</button>
        </div>
        <div className="rider-welcome-art" aria-hidden="true">
          <Bike size={112} strokeWidth={1.15} />
          <span>EV</span>
        </div>
      </section>

      <nav className="rider-tabs" aria-label="Rider dashboard sections">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={activeTab === key ? "active" : ""} onClick={() => setActiveTab(key)}>{label}</button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <>
          <section className="rider-vehicle-panel">
            <div className="rider-section-heading">
              <div><span className="rider-overline">MY VEHICLE</span><h2>Vehicle overview</h2></div>
              <span className="rider-demo-chip">Illustrative demo data</span>
            </div>
            <div className="rider-vehicle-layout">
              <div className="rider-vehicle-visual"><Bike size={104} strokeWidth={1.1} /><span>Electric motorcycle</span></div>
              <div className="rider-vehicle-details">
                <label htmlFor="rider-vehicle-select">Selected vehicle</label>
                <select id="rider-vehicle-select" value={selectedVehicle} onChange={(e) => setSelectedVehicle(e.target.value)}>
                  <option>MotoInterop demo motorcycle</option>
                  <option>Additional vehicle (demo)</option>
                </select>
                <div className="rider-metric-grid">
                  <div className="rider-metric"><BatteryCharging size={20} /><span>Battery level</span><strong>78%</strong><small>Illustrative value</small></div>
                  <div className="rider-metric"><Gauge size={20} /><span>Odometer</span><strong>4,820 km</strong><small>Illustrative value</small></div>
                  <div className="rider-metric"><Navigation size={20} /><span>Estimated range</span><strong>62 km</strong><small>Illustrative value</small></div>
                </div>
              </div>
            </div>
          </section>

          <div className="rider-overview-grid">
            <section className="rider-card">
              <div className="rider-card-heading"><BatteryCharging size={20}/><h3>Energy status</h3></div>
              <div className="rider-battery-number">78<span>%</span></div>
              <div className="rider-progress"><span style={{ width: "78%" }} /></div>
              <p>Demo battery reading. Live BMS telemetry is not connected.</p>
              <button className="rider-text-action" onClick={() => setActiveTab("stations")}>Find a swap or charge point <ArrowUpRight size={15}/></button>
            </section>
            <section className="rider-card">
              <div className="rider-card-heading"><Wallet size={20}/><h3>Points wallet</h3></div>
              <div className="rider-wallet-number">240 <span>pts</span></div>
              <p>Illustrative rewards balance. No real points or monetary value are held.</p>
              <button className="rider-text-action" onClick={() => showPending("Points wallet")}>View wallet activity <ArrowUpRight size={15}/></button>
            </section>
            <section className="rider-card">
              <div className="rider-card-heading"><Wrench size={20}/><h3>Next maintenance</h3></div>
              <div className="rider-maintenance-date">5,000 km</div>
              <p>Illustrative service reminder based on the demo odometer.</p>
              <button className="rider-text-action" onClick={() => setActiveTab("maintenance")}>View maintenance plan <ArrowUpRight size={15}/></button>
            </section>
          </div>

          <section className="rider-card rider-recent-trips">
            <div className="rider-section-heading"><div><span className="rider-overline">RECENT ACTIVITY</span><h2>Recent trips</h2></div><button className="rider-text-action" onClick={() => setActiveTab("history")}>View history <ArrowUpRight size={15}/></button></div>
            {demoTrips.slice(0, 2).map((trip) => <div className="rider-trip-row" key={trip.date}><div><b>{trip.route}</b><small>{trip.date}</small></div><strong>{trip.distance}</strong><span>{trip.energy} energy used</span></div>)}
          </section>
        </>
      )}

      {activeTab === "stations" && (
        <section className="rider-card rider-stations-panel">
          <div className="rider-section-heading"><div><span className="rider-overline">ENERGY NETWORK</span><h2>Find a swap or charging station</h2><p>Example locations for layout demonstration only. No live station search or GPS connection is active.</p></div></div>
          <div className="rider-location-placeholder"><MapPin size={25}/><div><b>Location services not connected</b><span>When GPS and station data are integrated, this area will show nearby compatible energy points.</span></div><button className="secondary" onClick={() => showPending("GPS and nearby station search")}>Enable location (planned)</button></div>
          <div className="rider-station-list">
            {demoStations.map((station) => <article className="rider-station-row" key={station.name}><div className="rider-station-icon"><MapPin size={21}/></div><div className="rider-station-info"><b>{station.name}</b><span>{station.type} · {station.distance}</span><small>{station.availability}</small></div><button className="rider-text-action" onClick={() => showPending("Station directions")}>Directions <ArrowUpRight size={15}/></button></article>)}
          </div>
        </section>
      )}

      {activeTab === "history" && (
        <section className="rider-card">
          <div className="rider-section-heading"><div><span className="rider-overline">YOUR ACTIVITY</span><h2>Swap & trip history</h2><p>Illustrative entries only. Actual records will load from your rider account after backend integration.</p></div><History size={25}/></div>
          <div className="rider-history-table">
            <div className="rider-history-header"><span>Date</span><span>Route</span><span>Distance</span><span>Energy used</span></div>
            {demoTrips.map((trip) => <div className="rider-history-row" key={trip.date}><span>{trip.date}</span><b>{trip.route}</b><span>{trip.distance}</span><span>{trip.energy}</span></div>)}
          </div>
          <div className="rider-empty-note">Battery swap transactions and receipts will appear here when station and payment services are connected.</div>
        </section>
      )}

      {activeTab === "maintenance" && (
        <section className="rider-card">
          <div className="rider-section-heading"><div><span className="rider-overline">VEHICLE CARE</span><h2>Maintenance planner</h2><p>Keep track of routine checks and service intervals.</p></div><CalendarClock size={26}/></div>
          <div className="rider-maintenance-list">
            <div><Wrench size={21}/><section><b>Routine service inspection</b><span>Suggested at 5,000 km · Demo reminder</span></section><span className="rider-status-pill">Upcoming</span></div>
            <div><BatteryCharging size={21}/><section><b>Battery health assessment</b><span>Interval to be configured by vehicle manufacturer</span></section><span className="rider-status-pill">Planned</span></div>
            <div><Bike size={21}/><section><b>Tyres, brakes and safety check</b><span>Inspection schedule not yet configured</span></section><span className="rider-status-pill">Planned</span></div>
          </div>
          <div className="rider-empty-note">Automated odometer-based reminders, service-centre booking and maintenance records are planned integrations.</div>
        </section>
      )}
      <p className="rider-disclaimer">Demo interface: vehicle readings, distances, points, station availability and activity shown here are illustrative. Live data, payments, GPS and notifications are not connected.</p>
    </div>
  );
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
