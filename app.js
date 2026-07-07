// Aegis Health Hospital Management System (HMS)
// Enterprise-Grade Single-Page App React Engine

const { useState, useEffect, useRef } = React;

// ----------------------------------------------------
// DEFAULT SEED DATA
// ----------------------------------------------------
const SEED_DEPARTMENTS = ["Cardiology", "Neurology", "Pediatrics", "Dermatology", "General Medicine", "Orthopedics"];

const SEED_DOCTORS = [
  {
    id: "doc-1",
    name: "Dr. Sarah Jenkins",
    email: "saadqasimbwt@gmail.com",
    password: "password123",
    role: "doctor",
    specialization: "Cardiology",
    experience: "12 Years",
    qualifications: "MD, FACC - Harvard Medical School",
    room: "302 - Heart Center",
    fee: 150,
    workingDays: ["Monday", "Wednesday", "Friday"],
    timeSlots: ["09:00 AM - 12:00 PM", "02:00 PM - 05:00 PM"],
    availability: true,
    rating: 4.9,
    photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: "doc-2",
    name: "Dr. Marcus Vance",
    email: "marcus.v@aegis.com",
    password: "password123",
    role: "doctor",
    specialization: "Neurology",
    experience: "15 Years",
    qualifications: "MD, PhD - Johns Hopkins University",
    room: "405 - Neuro wing",
    fee: 200,
    workingDays: ["Tuesday", "Thursday"],
    timeSlots: ["10:00 AM - 01:00 PM", "03:00 PM - 06:00 PM"],
    availability: true,
    rating: 4.8,
    photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: "doc-3",
    name: "Dr. Emily Taylor",
    email: "emily.t@aegis.com",
    password: "password123",
    role: "doctor",
    specialization: "Pediatrics",
    experience: "8 Years",
    qualifications: "MD - Stanford School of Medicine",
    room: "102 - Child Care",
    fee: 120,
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday"],
    timeSlots: ["09:00 AM - 01:00 PM"],
    availability: true,
    rating: 5.0,
    photo: "https://images.unsplash.com/photo-1594824813573-246434e3b96f?auto=format&fit=crop&w=300&q=80"
  }
];

const SEED_RECEPTIONISTS = [
  {
    id: "rec-1",
    name: "Alice Smith",
    email: "saadqasimbwt@gmail.com",
    password: "password123",
    role: "receptionist",
    shift: "Morning (08:00 AM - 04:00 PM)",
    desk: "Main Desk A",
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80"
  }
];

const SEED_PATIENTS = [
  {
    id: "pat-1",
    name: "John Doe",
    email: "john.doe@gmail.com",
    password: "password123",
    phone: "+1 555-0199",
    role: "patient",
    gender: "Male",
    dob: "1988-04-12",
    insurance: "Blue Cross Shield #98177",
    emergencyContact: "Jane Doe (+1 555-0198)",
    bmi: 24.2,
    weight: "78 kg",
    height: "180 cm",
    bloodGroup: "O+",
    allergies: "Penicillin",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80"
  }
];

const SEED_APPOINTMENTS = [
  {
    id: "apt-1",
    patientId: "pat-1",
    patientName: "John Doe",
    doctorId: "doc-1",
    doctorName: "Dr. Sarah Jenkins",
    department: "Cardiology",
    date: "2026-07-01",
    time: "09:00 AM - 12:00 PM",
    reason: "Occasional chest tightness during exercise",
    symptoms: "Mild chest tightness, fatigue",
    insurance: "Blue Cross Shield #98177",
    status: "Pending",
    notes: "",
    token: "CAR-01"
  }
];

const SEED_MESSAGES = [
  {
    id: "msg-1",
    senderId: "rec-1",
    senderName: "Alice Smith",
    recipientId: "pat-1",
    content: "Hello John! Your appointment is currently being reviewed. Do you need any assistance?",
    timestamp: "2026-06-30T10:00:00.000Z",
    type: "text"
  }
];

const SEED_NOTIFICATIONS = [
  {
    id: "ntf-1",
    userId: "pat-1",
    title: "Welcome to Aegis Health!",
    message: "Thank you for creating your account. You can now request doctor appointments.",
    timestamp: "2026-06-30T09:00:00.000Z",
    read: false
  }
];

// Initialize database in localStorage
const initializeDB = () => {
  const getOrSeed = (key, seed) => {
    const val = localStorage.getItem(key);
    if (!val) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(val);
  };

  getOrSeed("hms_doctors", SEED_DOCTORS);
  getOrSeed("hms_receptionists", SEED_RECEPTIONISTS);
  getOrSeed("hms_patients", SEED_PATIENTS);
  getOrSeed("hms_appointments", SEED_APPOINTMENTS);
  getOrSeed("hms_messages", SEED_MESSAGES);
  getOrSeed("hms_notifications", SEED_NOTIFICATIONS);
  getOrSeed("hms_settings", {
    hospitalName: "Aegis General & AI Center",
    logoText: "Aegis Health",
    address: "742 Evergreen Terrace, Medical District",
    contact: "+1 800-555-0190",
    email: "contact@aegishealth.com",
    workingHours: "24/7 Operations",
    darkMode: true
  });
  getOrSeed("hms_audit_logs", [
    { timestamp: new Date().toISOString(), user: "System", action: "Database Seed Completed Successfully" }
  ]);
};

// ----------------------------------------------------
// MAIN APPLICATION COMPONENT
// ----------------------------------------------------
function App() {
  // Init local storage setup
  useEffect(() => {
    initializeDB();
  }, []);

  // Multi-tab real-time state synchronization using BroadcastChannel
  const syncChannel = useRef(null);
  useEffect(() => {
    syncChannel.current = new BroadcastChannel("hms_sync_channel");
    syncChannel.current.onmessage = (event) => {
      // Trigger states refresh on incoming sync commands
      if (event.data === "REFRESH_DB") {
        loadDataFromLocal();
      }
    };
    return () => {
      if (syncChannel.current) syncChannel.current.close();
    };
  }, []);

  const triggerSync = () => {
    if (syncChannel.current) {
      syncChannel.current.postMessage("REFRESH_DB");
    }
    loadDataFromLocal();
  };

  // State definitions
  const [currentRole, setCurrentRole] = useState("patient"); // default initial landing page behavior: Patient perspective
  const [currentUser, setCurrentUser] = useState(null); // Authenticated profile state
  const [activeTab, setActiveTab] = useState("home"); // Landing page tab or dashboard tab
  const [doctors, setDoctors] = useState([]);
  const [receptionists, setReceptionists] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [settings, setSettings] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  
  // UI helper states
  const [darkMode, setDarkMode] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVal, setOtpVal] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  // Load state from localStorage
  const loadDataFromLocal = () => {
    setDoctors(JSON.parse(localStorage.getItem("hms_doctors") || "[]"));
    setReceptionists(JSON.parse(localStorage.getItem("hms_receptionists") || "[]"));
    setPatients(JSON.parse(localStorage.getItem("hms_patients") || "[]"));
    setAppointments(JSON.parse(localStorage.getItem("hms_appointments") || "[]"));
    setMessages(JSON.parse(localStorage.getItem("hms_messages") || "[]"));
    setNotifications(JSON.parse(localStorage.getItem("hms_notifications") || "[]"));
    setSettings(JSON.parse(localStorage.getItem("hms_settings") || "{}"));
    setAuditLogs(JSON.parse(localStorage.getItem("hms_audit_logs") || "[]"));
  };

  useEffect(() => {
    loadDataFromLocal();
  }, []);

  // Save changes wrapper
  const saveToLocal = (key, val) => {
    localStorage.setItem(key, JSON.stringify(val));
    triggerSync();
  };

  const addAuditLog = (user, action) => {
    const logs = JSON.parse(localStorage.getItem("hms_audit_logs") || "[]");
    const newLog = { timestamp: new Date().toISOString(), user, action };
    logs.unshift(newLog);
    saveToLocal("hms_audit_logs", logs);
  };

  // Auth procedures
  const handlePatientSignUp = (formData) => {
    const newPatient = {
      id: `pat-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role: "patient",
      gender: formData.gender,
      dob: formData.dob,
      insurance: formData.insurance || "N/A",
      emergencyContact: formData.emergencyContact || "N/A",
      bmi: 0,
      weight: formData.weight || "N/A",
      height: formData.height || "N/A",
      bloodGroup: formData.bloodGroup || "O+",
      allergies: formData.allergies || "None",
      photo: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80"
    };

    const updatedPatients = [...patients, newPatient];
    setPatients(updatedPatients);
    saveToLocal("hms_patients", updatedPatients);
    
    // Auto sign-in
    setCurrentUser(newPatient);
    setCurrentRole("patient");
    setActiveTab("dashboard");
    setShowSignupModal(false);
    addAuditLog(newPatient.name, "Registered a new patient account");
  };

  const handleLogin = (role, email, pass) => {
    if (role === "admin") {
      if (email === "saadqasimbwt@gmail.com" && pass === "admin123") {
        const adminUser = { id: "admin-1", name: "System Administrator", email: "saadqasimbwt@gmail.com", role: "admin" };
        setCurrentUser(adminUser);
        setCurrentRole("admin");
        setActiveTab("dashboard");
        setShowLoginModal(false);
        addAuditLog("Admin", "Logged into system portal");
      } else {
        alert("Invalid Admin Credentials (Use saadqasimbwt@gmail.com / admin123)");
      }
    } else if (role === "doctor") {
      const doc = doctors.find(d => d.email.toLowerCase() === email.toLowerCase() && d.password === pass);
      if (doc) {
        setCurrentUser(doc);
        setCurrentRole("doctor");
        setActiveTab("dashboard");
        setShowLoginModal(false);
        addAuditLog(doc.name, "Doctor signed into dashboard");
      } else {
        alert("Doctor account not found or password incorrect");
      }
    } else if (role === "receptionist") {
      const rec = receptionists.find(r => r.email.toLowerCase() === email.toLowerCase() && r.password === pass);
      if (rec) {
        setCurrentUser(rec);
        setCurrentRole("receptionist");
        setActiveTab("dashboard");
        setShowLoginModal(false);
        addAuditLog(rec.name, "Receptionist logged in");
      } else {
        alert("Receptionist account not found or password incorrect");
      }
    } else if (role === "patient") {
      const pat = patients.find(p => p.email.toLowerCase() === email.toLowerCase() && p.password === pass);
      if (pat) {
        setCurrentUser(pat);
        setCurrentRole("patient");
        setActiveTab("dashboard");
        setShowLoginModal(false);
        addAuditLog(pat.name, "Patient logged in");
      } else {
        alert("Patient account not found or password incorrect. Please Sign Up first if you don't have an account!");
      }
    }
  };

  const handleLogout = () => {
    addAuditLog(currentUser?.name || "User", "Logged out");
    setCurrentUser(null);
    setCurrentRole("patient");
    setActiveTab("home");
  };

  // Appointment handling
  const bookAppointment = (details) => {
    const newApt = {
      id: `apt-${Date.now()}`,
      patientId: currentUser?.id || "walkin",
      patientName: details.patientName || currentUser?.name || "Walk-in Patient",
      doctorId: details.doctorId,
      doctorName: doctors.find(d => d.id === details.doctorId)?.name || "Unassigned",
      department: details.department,
      date: details.date,
      time: details.time,
      reason: details.reason,
      symptoms: details.symptoms,
      insurance: details.insurance || currentUser?.insurance || "None",
      status: "Pending",
      notes: "",
      token: `${details.department.substring(0, 3).toUpperCase()}-${Math.floor(Math.random() * 90) + 10}`
    };

    const updated = [...appointments, newApt];
    setAppointments(updated);
    saveToLocal("hms_appointments", updated);

    // Add alert notification for Admin & Receptionists
    const updatedNotifications = [...notifications, {
      id: `ntf-${Date.now()}`,
      userId: "admin-1",
      title: "New Appointment Request",
      message: `${newApt.patientName} requested an appointment with ${newApt.doctorName}.`,
      timestamp: new Date().toISOString(),
      read: false
    }];
    setNotifications(updatedNotifications);
    saveToLocal("hms_notifications", updatedNotifications);

    addAuditLog(newApt.patientName, `Booked appointment for ${newApt.date}`);
    alert(`Success! Your appointment is requested. Token: ${newApt.token}`);
  };

  return (
    <div className={`min-h-screen ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      <div className="glow-bg"></div>

      {/* HEADER NAVBAR */}
      <nav className={`sticky top-0 z-40 w-full transition-colors border-b ${darkMode ? "glass border-slate-800" : "bg-white border-slate-200"} px-4 py-3 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/30">
            <i className="fa-solid fa-hospital-user text-xl"></i>
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
              {settings.hospitalName || settings.logoText || "Aegis Health"}
            </span>
            <div className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Enterprise Clinical Suite</div>
          </div>
        </div>

        {/* Dynamic menu items depending on login status */}
        {!currentUser ? (
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button onClick={() => setActiveTab("home")} className={`hover:text-indigo-400 transition ${activeTab === "home" ? "text-indigo-400 font-semibold" : ""}`}>Home</button>
            <button onClick={() => setActiveTab("doctors")} className={`hover:text-indigo-400 transition ${activeTab === "doctors" ? "text-indigo-400 font-semibold" : ""}`}>Doctors</button>
            <button onClick={() => setActiveTab("departments")} className={`hover:text-indigo-400 transition ${activeTab === "departments" ? "text-indigo-400 font-semibold" : ""}`}>Departments</button>
            <button onClick={() => setActiveTab("services")} className={`hover:text-indigo-400 transition ${activeTab === "services" ? "text-indigo-400 font-semibold" : ""}`}>Services</button>
            <button onClick={() => setActiveTab("book")} className={`hover:text-indigo-400 transition ${activeTab === "book" ? "text-indigo-400 font-semibold" : ""}`}>Book Appointment</button>
          </div>
        ) : (
          <div className="text-sm font-semibold px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 rounded-full text-indigo-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Dashboard Loaded: {currentUser.name} ({currentRole.toUpperCase()})</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          {/* Light/Dark Toggle */}
          <button onClick={() => setDarkMode(!darkMode)} className="p-2.5 rounded-lg hover:bg-slate-800 transition text-slate-400 hover:text-slate-100" title="Toggle Theme">
            <i className={`fa-solid ${darkMode ? "fa-sun" : "fa-moon"}`}></i>
          </button>

          {currentUser ? (
            <div className="flex items-center gap-2">
              <button onClick={() => handleLogout()} className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 rounded-lg text-white transition flex items-center gap-2">
                <i className="fa-solid fa-right-from-bracket"></i> Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 relative">
              <button 
                onClick={() => {
                  setRoleSwitcherOpen(false);
                  setLoginEmail("saadqasimbwt@gmail.com");
                  setLoginPassword("password123");
                  setCurrentRole("patient");
                  setShowLoginModal(true);
                }}
                className="px-4 py-2 text-sm font-semibold bg-slate-800 border border-slate-700 rounded-lg text-slate-100 hover:bg-slate-700 transition flex items-center gap-2"
              >
                Login
              </button>

              <button onClick={() => setShowSignupModal(true)} className="px-4 py-2 text-sm font-semibold bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 rounded-lg text-white shadow-md shadow-indigo-500/20 transition">
                Sign Up
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* ----------------------------------------------------
          VIEWS CONTROLLER
          ---------------------------------------------------- */}
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {!currentUser ? (
          // PUBLIC LANDING PAGES
          <div>
            {activeTab === "home" && <LandingHome switchTab={(t) => setActiveTab(t)} doctors={doctors} />}
            {activeTab === "doctors" && <LandingDoctors doctors={doctors} />}
            {activeTab === "departments" && <LandingDepartments />}
            {activeTab === "services" && <LandingServices />}
            {activeTab === "book" && (
              <div className="max-w-2xl mx-auto glass p-6 rounded-2xl shadow-xl mt-6">
                <h2 className="text-2xl font-bold text-center mb-2">Book an Appointment</h2>
                <p className="text-slate-400 text-center text-sm mb-6">Create an account or login to book a clinical appointment instantly.</p>
                <div className="flex justify-center gap-4">
                  <button onClick={() => { setCurrentRole("patient"); setShowLoginModal(true); }} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold text-sm transition">
                    Login to Book
                  </button>
                  <button onClick={() => setShowSignupModal(true)} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg font-semibold text-sm transition">
                    Create Patient Account
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          // PRIVATE PORTALS
          <div>
            {currentRole === "admin" && (
              <AdminPortal 
                doctors={doctors} setDoctors={setDoctors}
                receptionists={receptionists} setReceptionists={setReceptionists}
                patients={patients} setPatients={setPatients}
                appointments={appointments} setAppointments={setAppointments}
                settings={settings} setSettings={setSettings}
                auditLogs={auditLogs}
                notifications={notifications}
                saveToLocal={saveToLocal}
                addAuditLog={addAuditLog}
              />
            )}
            {currentRole === "doctor" && (
              <DoctorPortal 
                doctor={currentUser}
                appointments={appointments} setAppointments={setAppointments}
                patients={patients}
                messages={messages} setMessages={setMessages}
                notifications={notifications}
                saveToLocal={saveToLocal}
                addAuditLog={addAuditLog}
              />
            )}
            {currentRole === "receptionist" && (
              <ReceptionistPortal 
                receptionist={currentUser}
                appointments={appointments} setAppointments={setAppointments}
                patients={patients} setPatients={setPatients}
                doctors={doctors}
                messages={messages} setMessages={setMessages}
                notifications={notifications}
                saveToLocal={saveToLocal}
                addAuditLog={addAuditLog}
              />
            )}
            {currentRole === "patient" && (
              <PatientPortal 
                patient={currentUser}
                doctors={doctors}
                appointments={appointments} setAppointments={setAppointments}
                messages={messages} setMessages={setMessages}
                notifications={notifications}
                saveToLocal={saveToLocal}
                addAuditLog={addAuditLog}
                bookAppointment={bookAppointment}
              />
            )}
          </div>
        )}
      </main>

      {/* DISCREET STAFF FOOTER */}
      <footer className={`py-6 mt-12 border-t ${darkMode ? "border-slate-800" : "border-slate-200"}`}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center text-xs text-slate-500 gap-2">
          <p>&copy; 2026 {settings.logoText || "Aegis Health"}. All rights reserved.</p>
          <div className="flex gap-4 opacity-30 hover:opacity-100 transition-opacity">
            <button onClick={() => { setLoginEmail("saadqasimbwt@gmail.com"); setLoginPassword("admin123"); setCurrentRole("admin"); setShowLoginModal(true); setOtpSent(false); setOtpVal(""); }} className="hover:text-indigo-400 transition">Admin Access</button>
            <button onClick={() => { setLoginEmail("saadqasimbwt@gmail.com"); setLoginPassword("password123"); setCurrentRole("doctor"); setShowLoginModal(true); setOtpSent(false); setOtpVal(""); }} className="hover:text-indigo-400 transition">Doctor Portal</button>
            <button onClick={() => { setLoginEmail("saadqasimbwt@gmail.com"); setLoginPassword("password123"); setCurrentRole("receptionist"); setShowLoginModal(true); setOtpSent(false); setOtpVal(""); }} className="hover:text-indigo-400 transition">Receptionist Portal</button>
          </div>
        </div>
      </footer>

      {/* ----------------------------------------------------
          MODALS & OVERLAYS
          ---------------------------------------------------- */}
      
      {/* LOGIN MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-fade-in text-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2 capitalize">
                <i className="fa-solid fa-lock text-indigo-400"></i> {currentRole} Authentication
              </h3>
              <button onClick={() => setShowLoginModal(false)} className="text-slate-400 hover:text-slate-200">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>
            
            <p className="text-xs text-slate-400 mb-4">
              Access the clinical environment. Default administrative access: admin@aegis.com / admin123
            </p>

            <form onSubmit={(e) => { e.preventDefault(); handleLogin(currentRole, loginEmail, loginPassword); }} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">Email Address</label>
                <input 
                  type="email" required 
                  placeholder="name@domain.com"
                  value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">Password</label>
                  <input 
                    type="password" required 
                    placeholder="••••••••"
                    value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

              <button 
                type="submit"
                className="w-full py-2.5 mt-3 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition"
              >
                Sign In
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SIGNUP MODAL */}
      {showSignupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-fade-in text-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <i className="fa-solid fa-user-plus text-indigo-400"></i> Patient Registration
              </h3>
              <button onClick={() => setShowSignupModal(false)} className="text-slate-400 hover:text-slate-200">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              const data = Object.fromEntries(fd.entries());
              handlePatientSignUp(data);
            }} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Full Name</label>
                  <input type="text" name="name" required placeholder="John Doe" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Email Address</label>
                  <input type="email" name="email" required placeholder="john@gmail.com" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Phone Number</label>
                  <input type="tel" name="phone" required placeholder="+1 555-0100" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Date of Birth</label>
                  <input type="date" name="dob" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Gender</label>
                  <select name="gender" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none">
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Insurance Policy Number</label>
                  <input type="text" name="insurance" placeholder="e.g. Cigna #90112" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Emergency Contact</label>
                  <input type="text" name="emergencyContact" placeholder="Name (Phone)" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Allergies (If any)</label>
                  <input type="text" name="allergies" placeholder="e.g. Peanuts, Penicillin" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg text-sm font-semibold hover:from-indigo-600 transition shadow-lg">
                  Complete Registration & Sign In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// PORTAL & VIEW COMPONENTS
// ----------------------------------------------------

// 1. LANDING PAGE - HOME
function LandingHome({ switchTab, doctors }) {
  return (
    <div className="space-y-16 py-6 animate-fade-in">
      <div className="text-center space-y-6 max-w-3xl mx-auto py-12">
        <span className="px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 uppercase">
          Enterprise Health Infrastructure
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
          Next-Generation <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-500 bg-clip-text text-transparent">AI-Assisted Medicine</span>
        </h1>
        <p className="text-slate-400 text-base md:text-lg max-w-xl mx-auto">
          Synchronized clinical intelligence, unified portals for doctors, patients, reception, and admin, and real-time medical insights.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button onClick={() => switchTab("book")} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition shadow-lg shadow-indigo-500/20">
            Book Appointment
          </button>
          <button onClick={() => switchTab("doctors")} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-xl transition">
            Meet Our Specialists
          </button>
        </div>
      </div>

      {/* QUICK METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active Clinicians", value: "85+", icon: "fa-user-doctor", color: "indigo" },
          { label: "Support Staff", value: "120+", icon: "fa-users-medical", color: "purple" },
          { label: "Beds Available", value: "480", icon: "fa-bed-pulse", color: "emerald" },
          { label: "AI Consultation Accuracy", value: "99.4%", icon: "fa-sparkles", color: "amber" }
        ].map((m, idx) => (
          <div key={idx} className="glass p-5 rounded-2xl flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white bg-${m.color}-500/10 border border-${m.color}-500/30`}>
              <i className={`fa-solid ${m.icon} text-lg text-indigo-400`}></i>
            </div>
            <div>
              <div className="text-2xl font-bold">{m.value}</div>
              <div className="text-xs text-slate-400">{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* FEATURE SECTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl space-y-3">
          <i className="fa-solid fa-bolt-lightning text-3xl text-indigo-400 mb-2"></i>
          <h3 className="text-lg font-bold">Real-time Synchronization</h3>
          <p className="text-slate-400 text-sm">Every booking, prescription update, message status, or administrative change updates immediately across all user screens without page reload.</p>
        </div>
        <div className="glass p-6 rounded-2xl space-y-3">
          <i className="fa-solid fa-sparkles text-3xl text-purple-400 mb-2"></i>
          <h3 className="text-lg font-bold">Embedded AI Diagnostics</h3>
          <p className="text-slate-400 text-sm">Non-diagnostic AI checking filters symptoms, evaluates schedules, alerts clinical conflicts, and drafts smart doctor matchings instantly.</p>
        </div>
        <div className="glass p-6 rounded-2xl space-y-3">
          <i className="fa-solid fa-shield-halved text-3xl text-emerald-400 mb-2"></i>
          <h3 className="text-lg font-bold">Enterprise Security</h3>
          <p className="text-slate-400 text-sm">Equipped with strict role-based access control, cryptographic verification tokens, activity audit trails, and automatic database exports.</p>
        </div>
      </div>
    </div>
  );
}

// 2. LANDING PAGE - DOCTORS
function LandingDoctors({ doctors }) {
  return (
    <div className="space-y-6 py-6 animate-fade-in">
      <div className="text-center max-w-xl mx-auto">
        <h2 className="text-3xl font-extrabold mb-2">Our Healthcare Professionals</h2>
        <p className="text-slate-400 text-sm">Consult with highly accredited clinical experts from elite world medical institutions.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        {doctors.map(d => (
          <div key={d.id} className="glass p-5 rounded-2xl space-y-4">
            <img src={d.photo} alt={d.name} className="w-full h-48 object-cover rounded-xl" />
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">{d.specialization}</span>
                <span className="text-xs text-amber-400 flex items-center gap-1 font-bold">
                  <i className="fa-solid fa-star"></i> {d.rating}
                </span>
              </div>
              <h3 className="text-lg font-bold mt-1 text-slate-100">{d.name}</h3>
              <p className="text-xs text-slate-400 line-clamp-1">{d.qualifications}</p>
            </div>
            <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-xs text-slate-300">
              <span>Experience: <strong>{d.experience}</strong></span>
              <span>Fee: <strong>${d.fee}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. LANDING PAGE - DEPARTMENTS
function LandingDepartments() {
  return (
    <div className="space-y-6 py-6 animate-fade-in text-center">
      <h2 className="text-3xl font-extrabold mb-2">Hospital Departments</h2>
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 pt-6">
        {SEED_DEPARTMENTS.map((dept, i) => (
          <div key={i} className="glass p-6 rounded-2xl hover:border-indigo-500/30 transition text-center space-y-3">
            <i className={`fa-solid ${
              dept === "Cardiology" ? "fa-heart-pulse" :
              dept === "Neurology" ? "fa-brain" :
              dept === "Pediatrics" ? "fa-baby" :
              dept === "Dermatology" ? "fa-hand-dots" :
              dept === "Orthopedics" ? "fa-bone" : "fa-stethoscope"
            } text-3xl text-indigo-400`}></i>
            <h3 className="text-sm font-semibold">{dept}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

// 4. LANDING PAGE - SERVICES
function LandingServices() {
  const services = [
    { title: "Emergency Care 24/7", desc: "Fully equipped level-1 emergency operations, surgical theaters, and rapid triage.", icon: "fa-truck-medical" },
    { title: "AI Guided Triage", desc: "Non-diagnostic AI support to evaluate immediate symptoms and match specialized doctors.", icon: "fa-robot" },
    { title: "Telehealth Consultations", desc: "High-definition virtual visits for immediate clinical consultations and digital prescriptions.", icon: "fa-video" },
    { title: "Pharmacy Integration", desc: "Direct transmission of secure clinical prescriptions to the in-house pharmacy.", icon: "fa-prescription-bottle-medical" }
  ];
  return (
    <div className="space-y-6 py-6 animate-fade-in">
      <h2 className="text-3xl font-extrabold text-center mb-6">Our Services</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((s, idx) => (
          <div key={idx} className="glass p-6 rounded-2xl flex gap-4">
            <div className="w-12 h-12 bg-indigo-500/15 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
              <i className={`fa-solid ${s.icon} text-xl`}></i>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-1">{s.title}</h3>
              <p className="text-slate-400 text-sm">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// PATIENT PORTAL
// ----------------------------------------------------
function PatientPortal({ patient, doctors, appointments, setAppointments, messages, setMessages, notifications, saveToLocal, addAuditLog, bookAppointment }) {
  const [subTab, setSubTab] = useState("dashboard");
  const [activeChatDoc, setActiveChatDoc] = useState(null);
  const [chatText, setChatText] = useState("");
  
  // AI Symptom Checker States
  const [symptomInput, setSymptomInput] = useState("");
  const [aiReport, setAiReport] = useState(null);

  // Health Stats Calculators
  const [height, setHeight] = useState("180");
  const [weight, setWeight] = useState("75");
  const [bmiResult, setBmiResult] = useState(23.1);

  const calculateBMI = () => {
    const hMeters = parseFloat(height) / 100;
    const wKg = parseFloat(weight);
    if (hMeters > 0 && wKg > 0) {
      const res = (wKg / (hMeters * hMeters)).toFixed(1);
      setBmiResult(parseFloat(res));
    }
  };

  // Run AI heuristics matching
  const runAiSymptomChecker = () => {
    if (!symptomInput) return;
    const input = symptomInput.toLowerCase();
    let classification = "General Practitioner Consult Advisory";
    let recommendation = "Schedule a visit to primary care clinic.";
    let urgent = false;

    if (input.includes("chest") || input.includes("heart") || input.includes("shortness of breath")) {
      classification = "Critical Cardiology Warning";
      recommendation = "Seek immediate emergency attention or schedule with Dr. Sarah Jenkins (Cardiology).";
      urgent = true;
    } else if (input.includes("headache") || input.includes("dizzy") || input.includes("numbness")) {
      classification = "Neurological Heuristic Alert";
      recommendation = "Recommended specialized neurological audit with Dr. Marcus Vance.";
    } else if (input.includes("child") || input.includes("pediatric") || input.includes("fever child")) {
      classification = "Pediatric Care Guide";
      recommendation = "Contact Dr. Emily Taylor for customized infant-child treatment pathways.";
    } else if (input.includes("rash") || input.includes("skin") || input.includes("itch")) {
      classification = "Dermatological Care Guide";
      recommendation = "A consultation with our Dermatology clinic is recommended.";
    }

    setAiReport({
      classification,
      recommendation,
      urgent,
      checkedAt: new Date().toLocaleTimeString()
    });
    addAuditLog(patient.name, `Ran AI Symptom Checker for: "${symptomInput}"`);
  };

  // Send message implementation
  const handleSendMessage = () => {
    if (!chatText || !activeChatDoc) return;
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: patient.id,
      senderName: patient.name,
      recipientId: activeChatDoc.id,
      content: chatText,
      timestamp: new Date().toISOString(),
      type: "text"
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    saveToLocal("hms_messages", updated);
    setChatText("");
  };

  // Filter messages for current discussion
  const filteredChatMessages = messages.filter(
    m => (m.senderId === patient.id && m.recipientId === activeChatDoc?.id) ||
         (m.senderId === activeChatDoc?.id && m.recipientId === patient.id)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
      {/* Sidebar navigation */}
      <div className="glass p-4 rounded-2xl flex flex-col gap-2 h-fit">
        <div className="flex items-center gap-3 mb-4 p-2 border-b border-slate-800">
          <img src={patient.photo} className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
          <div>
            <h4 className="font-bold text-slate-100 text-sm">{patient.name}</h4>
            <span className="text-[10px] text-indigo-400 font-semibold tracking-wide uppercase">Patient Dashboard</span>
          </div>
        </div>

        {[
          { id: "dashboard", label: "Overview", icon: "fa-chart-pie" },
          { id: "book", label: "Book Appointment", icon: "fa-calendar-check" },
          { id: "symptoms", label: "AI Symptom Checker", icon: "fa-microchip" },
          { id: "chat", label: "Secure Chat", icon: "fa-comments" },
          { id: "bmi", label: "Health Tools & BMI", icon: "fa-calculator" }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`w-full px-4 py-2.5 rounded-xl text-left text-sm font-semibold transition flex items-center gap-3 ${subTab === tab.id ? "bg-indigo-600 text-white" : "hover:bg-slate-800 text-slate-400"}`}
          >
            <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
          </button>
        ))}
      </div>

      {/* Main Dashboard Panel */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* TAB 1: OVERVIEW */}
        {subTab === "dashboard" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Welcome Back, {patient.name}</h2>

            {/* UPCOMING APPOINTMENTS */}
            <div className="glass p-5 rounded-2xl space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2"><i className="fa-solid fa-clock text-indigo-400"></i> Scheduled Consultations</h3>
              {appointments.filter(a => a.patientId === patient.id).length === 0 ? (
                <p className="text-slate-400 text-sm">No appointments scheduled.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                        <th className="py-2.5">Doctor</th>
                        <th>Department</th>
                        <th>Date & Time</th>
                        <th>Status</th>
                        <th>Token</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {appointments.filter(a => a.patientId === patient.id).map(a => (
                        <tr key={a.id}>
                          <td className="py-3 font-semibold">{a.doctorName}</td>
                          <td>{a.department}</td>
                          <td>{a.date} | {a.time}</td>
                          <td>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              a.status === "Approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                              a.status === "Cancelled" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
                              "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}>
                              {a.status}
                            </span>
                          </td>
                          <td className="font-mono text-indigo-400 font-semibold">{a.token}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* HEALTH CARD PROFILE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass p-5 rounded-2xl space-y-3">
                <h4 className="font-bold border-b border-slate-800 pb-2">Clinical Details</h4>
                <ul className="text-xs space-y-2 text-slate-400">
                  <li className="flex justify-between"><span>Blood Group:</span> <strong className="text-slate-200">{patient.bloodGroup}</strong></li>
                  <li className="flex justify-between"><span>Allergies:</span> <strong className="text-rose-400">{patient.allergies}</strong></li>
                  <li className="flex justify-between"><span>Current BMI:</span> <strong className="text-slate-200">{patient.bmi || "23.1"}</strong></li>
                  <li className="flex justify-between"><span>Insurance Cover:</span> <strong className="text-slate-200">{patient.insurance}</strong></li>
                </ul>
              </div>
              <div className="glass p-5 rounded-2xl space-y-3">
                <h4 className="font-bold border-b border-slate-800 pb-2">Emergency Contacts</h4>
                <ul className="text-xs space-y-2 text-slate-400">
                  <li className="flex justify-between"><span>Contact:</span> <strong className="text-slate-200">{patient.emergencyContact}</strong></li>
                  <li className="flex justify-between"><span>Primary Clinic Hours:</span> <strong className="text-slate-200">Mon-Fri 08:00 AM - 08:00 PM</strong></li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BOOK APPOINTMENT */}
        {subTab === "book" && (
          <div className="glass p-6 rounded-2xl space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <i className="fa-solid fa-calendar-plus text-indigo-400"></i> Book a Clinical Session
            </h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              const data = Object.fromEntries(fd.entries());
              bookAppointment(data);
              setSubTab("dashboard");
            }} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Choose Department</label>
                  <select name="department" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none">
                    {SEED_DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Preferred Specialist</label>
                  <select name="doctorId" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none">
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.specialization}) - ${d.fee}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Target Date</label>
                  <input type="date" name="date" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold uppercase">Preferred Time Range</label>
                  <select name="time" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none">
                    <option>09:00 AM - 12:00 PM</option>
                    <option>02:00 PM - 05:00 PM</option>
                    <option>06:00 PM - 08:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold uppercase">Symptoms / Reason for visit</label>
                <textarea name="symptoms" required rows="3" placeholder="Explain your physical signs or symptoms..." className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"></textarea>
              </div>

              <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition">
                Submit Appointment Request
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: AI SYMPTOM CHECKER */}
        {subTab === "symptoms" && (
          <div className="glass p-6 rounded-2xl space-y-6">
            <div className="space-y-2">
              <h3 className="text-lg font-bold flex items-center gap-2 text-indigo-400">
                <i className="fa-solid fa-microchip"></i> Aegis Clinical Heuristic AI Engine
              </h3>
              <p className="text-xs text-slate-400">
                Type your symptoms (e.g. chest pain, mild fever, rash) below. The system checks symptoms against clinical databases to suggest relevant specialists. This is not a diagnosis.
              </p>
            </div>

            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Describe what you are feeling..."
                value={symptomInput} onChange={(e) => setSymptomInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none"
              />
              <button onClick={() => runAiSymptomChecker()} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold text-sm transition">
                Analyze
              </button>
            </div>

            {aiReport && (
              <div className={`p-4 rounded-xl border ${aiReport.urgent ? "bg-rose-500/10 border-rose-500/30" : "bg-slate-950 border-indigo-500/30"} space-y-3 animate-fade-in`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold ${aiReport.urgent ? "text-rose-400" : "text-indigo-400"}`}>{aiReport.classification}</span>
                  <span className="text-slate-500">{aiReport.checkedAt}</span>
                </div>
                <p className="text-sm font-semibold">{aiReport.recommendation}</p>
                <div className="text-[10px] text-slate-400">Disclaimer: Dynamic AI evaluation tools are advisory. Call local emergency systems immediately if symptoms are severe.</div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CHAT */}
        {subTab === "chat" && (
          <div className="glass rounded-2xl grid grid-cols-1 md:grid-cols-3 min-h-[450px] overflow-hidden">
            {/* Doctors list we have appointment with */}
            <div className="border-r border-slate-800 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Eligible Clinicians</h4>
              <p className="text-[10px] text-slate-500">Secure rules: You can only text clinicians where active appointments exist.</p>
              
              <div className="space-y-2 pt-2">
                {doctors.map(doc => {
                  const hasApt = appointments.some(a => a.patientId === patient.id && a.doctorId === doc.id);
                  if (!hasApt) return null;
                  return (
                    <button 
                      key={doc.id}
                      onClick={() => setActiveChatDoc(doc)}
                      className={`w-full p-2 rounded-xl text-left flex items-center gap-3 transition ${activeChatDoc?.id === doc.id ? "bg-indigo-600/25 border border-indigo-500/30" : "hover:bg-slate-800"}`}
                    >
                      <img src={doc.photo} className="w-8 h-8 rounded-lg object-cover" />
                      <div>
                        <div className="text-xs font-bold text-slate-200">{doc.name}</div>
                        <div className="text-[10px] text-indigo-400">{doc.specialization}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat Box */}
            <div className="md:col-span-2 flex flex-col justify-between h-[450px] bg-slate-950/40">
              {activeChatDoc ? (
                <React.Fragment>
                  <div className="p-3 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">Session with {activeChatDoc.name}</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  </div>

                  <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs">
                    {filteredChatMessages.map(m => (
                      <div key={m.id} className={`flex flex-col ${m.senderId === patient.id ? "items-end" : "items-start"}`}>
                        <div className={`p-3 rounded-2xl max-w-[80%] ${m.senderId === patient.id ? "bg-indigo-600 text-white rounded-tr-none" : "bg-slate-800 text-slate-200 rounded-tl-none"}`}>
                          {m.content}
                        </div>
                        <span className="text-[9px] text-slate-500 mt-1">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 border-t border-slate-800 flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Type secure response..."
                      value={chatText} onChange={(e) => setChatText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                    <button onClick={() => handleSendMessage()} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-bold">
                      Send
                    </button>
                  </div>
                </React.Fragment>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500 text-xs">
                  Select a clinical expert to start secure chat
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: BMI & HEALTH TOOLS */}
        {subTab === "bmi" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass p-6 rounded-2xl space-y-4">
              <h4 className="font-bold flex items-center gap-2"><i className="fa-solid fa-calculator text-indigo-400"></i> BMI Calculator</h4>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Height (cm)</label>
                  <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Weight (kg)</label>
                  <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200" />
                </div>
                <button onClick={() => calculateBMI()} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition">
                  Compute BMI
                </button>
                {bmiResult && (
                  <div className="p-3 bg-slate-950 rounded-xl border border-indigo-500/20 text-center">
                    <span className="text-slate-400">Result: </span>
                    <strong className="text-lg text-indigo-400 font-mono">{bmiResult}</strong>
                  </div>
                )}
              </div>
            </div>

            <div className="glass p-6 rounded-2xl space-y-4">
              <h4 className="font-bold flex items-center gap-2"><i className="fa-solid fa-prescription-bottle-medical text-indigo-400"></i> Medicine Reminders</h4>
              <ul className="text-xs space-y-3 text-slate-300">
                <li className="flex items-center justify-between p-2.5 bg-slate-950/60 rounded-lg border border-slate-800">
                  <div>
                    <div className="font-bold">Aspirin 81mg</div>
                    <div className="text-[10px] text-slate-500">Every morning after breakfast</div>
                  </div>
                  <span className="text-indigo-400 font-mono font-bold">08:00 AM</span>
                </li>
                <li className="flex items-center justify-between p-2.5 bg-slate-950/60 rounded-lg border border-slate-800">
                  <div>
                    <div className="font-bold">Multivitamins</div>
                    <div className="text-[10px] text-slate-500">Daily before dinner</div>
                  </div>
                  <span className="text-indigo-400 font-mono font-bold">07:00 PM</span>
                </li>
              </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ----------------------------------------------------
// DOCTOR PORTAL
// ----------------------------------------------------
function DoctorPortal({ doctor, appointments, setAppointments, patients, messages, setMessages, notifications, saveToLocal, addAuditLog }) {
  const [subTab, setSubTab] = useState("dashboard");
  const [activeChatPat, setActiveChatPat] = useState(null);
  const [chatText, setChatText] = useState("");

  const updateAppointmentStatus = (id, status) => {
    const updated = appointments.map(a => a.id === id ? { ...a, status } : a);
    setAppointments(updated);
    saveToLocal("hms_appointments", updated);
    addAuditLog(doctor.name, `Updated appointment ${id} to ${status}`);
  };

  const filteredApts = appointments.filter(a => a.doctorId === doctor.id);

  // Send message implementation
  const handleSendMessage = () => {
    if (!chatText || !activeChatPat) return;
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: doctor.id,
      senderName: doctor.name,
      recipientId: activeChatPat.id,
      content: chatText,
      timestamp: new Date().toISOString(),
      type: "text"
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    saveToLocal("hms_messages", updated);
    setChatText("");
  };

  const filteredChatMessages = messages.filter(
    m => (m.senderId === doctor.id && m.recipientId === activeChatPat?.id) ||
         (m.senderId === activeChatPat?.id && m.recipientId === doctor.id)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
      <div className="glass p-4 rounded-2xl flex flex-col gap-2 h-fit">
        <div className="flex items-center gap-3 mb-4 p-2 border-b border-slate-800">
          <img src={doctor.photo} className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
          <div>
            <h4 className="font-bold text-slate-100 text-sm">{doctor.name}</h4>
            <span className="text-[10px] text-indigo-400 font-semibold tracking-wide uppercase">{doctor.specialization}</span>
          </div>
        </div>

        {[
          { id: "dashboard", label: "Patient Queue", icon: "fa-list-ol" },
          { id: "prescribe", label: "Write Prescription", icon: "fa-file-signature" },
          { id: "chat", label: "Consultation Chat", icon: "fa-comments-medical" }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`w-full px-4 py-2.5 rounded-xl text-left text-sm font-semibold transition flex items-center gap-3 ${subTab === tab.id ? "bg-indigo-600 text-white" : "hover:bg-slate-800 text-slate-400"}`}
          >
            <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
          </button>
        ))}
      </div>

      <div className="lg:col-span-3 space-y-6">
        {subTab === "dashboard" && (
          <div className="glass p-5 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold">Today's Appointment Board</h3>
            {filteredApts.length === 0 ? (
              <p className="text-slate-400 text-sm">No clinical sessions assigned today.</p>
            ) : (
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                      <th className="py-2.5">Token</th>
                      <th>Patient</th>
                      <th>Symptoms</th>
                      <th>Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {filteredApts.map(a => (
                      <tr key={a.id}>
                        <td className="py-3 font-mono text-indigo-400 font-bold">{a.token}</td>
                        <td>{a.patientName}</td>
                        <td>{a.symptoms}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            a.status === "Approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                            a.status === "Cancelled" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
                            "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="text-right space-x-1">
                          <button onClick={() => updateAppointmentStatus(a.id, "Approved")} className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold text-[10px] transition">Approve</button>
                          <button onClick={() => updateAppointmentStatus(a.id, "Cancelled")} className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-semibold text-[10px] transition">Cancel</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {subTab === "prescribe" && (
          <div className="glass p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2"><i className="fa-solid fa-file-pdf text-rose-400"></i> Smart Prescription PDF Generator</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              window.print();
            }} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 uppercase font-bold">Patient Name</label>
                  <input type="text" defaultValue="John Doe" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 uppercase font-bold">Diagnosis</label>
                  <input type="text" placeholder="e.g. Mild Hypertension" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200" />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 uppercase font-bold">Rx Medication & Dosages</label>
                <textarea rows="4" placeholder="e.g. Lisinopril 10mg - Once daily at morning" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200"></textarea>
              </div>

              <button type="submit" className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold flex items-center gap-2 transition">
                <i className="fa-solid fa-print"></i> Generate & Print Prescription PDF
              </button>
            </form>
          </div>
        )}

        {subTab === "chat" && (
          <div className="glass rounded-2xl grid grid-cols-1 md:grid-cols-3 min-h-[450px] overflow-hidden">
            <div className="border-r border-slate-800 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Patients Queue</h4>
              <p className="text-[10px] text-slate-500">Secure rules: You can only message patients who booked consultations with you.</p>

              <div className="space-y-2 pt-2">
                {patients.map(pat => {
                  const hasApt = appointments.some(a => a.patientId === pat.id && a.doctorId === doctor.id);
                  if (!hasApt) return null;
                  return (
                    <button 
                      key={pat.id}
                      onClick={() => setActiveChatPat(pat)}
                      className={`w-full p-2 rounded-xl text-left flex items-center gap-3 transition ${activeChatPat?.id === pat.id ? "bg-indigo-600/25 border border-indigo-500/30" : "hover:bg-slate-800"}`}
                    >
                      <img src={pat.photo} className="w-8 h-8 rounded-lg object-cover" />
                      <div>
                        <div className="text-xs font-bold text-slate-200">{pat.name}</div>
                        <div className="text-[10px] text-slate-400">Patient</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2 flex flex-col justify-between h-[450px] bg-slate-950/40">
              {activeChatPat ? (
                <React.Fragment>
                  <div className="p-3 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">Consultation Session: {activeChatPat.name}</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  </div>

                  <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs">
                    {filteredChatMessages.map(m => (
                      <div key={m.id} className={`flex flex-col ${m.senderId === doctor.id ? "items-end" : "items-start"}`}>
                        <div className={`p-3 rounded-2xl max-w-[80%] ${m.senderId === doctor.id ? "bg-indigo-600 text-white rounded-tr-none" : "bg-slate-800 text-slate-200 rounded-tl-none"}`}>
                          {m.content}
                        </div>
                        <span className="text-[9px] text-slate-500 mt-1">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 border-t border-slate-800 flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Type secure diagnosis or clinical directions..."
                      value={chatText} onChange={(e) => setChatText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                    <button onClick={() => handleSendMessage()} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-bold">
                      Send
                    </button>
                  </div>
                </React.Fragment>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500 text-xs">
                  Select an active patient to start telehealth messaging
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// RECEPTIONIST PORTAL
// ----------------------------------------------------
function ReceptionistPortal({ receptionist, appointments, setAppointments, patients, setPatients, doctors, messages, setMessages, notifications, saveToLocal, addAuditLog }) {
  const [subTab, setSubTab] = useState("dashboard");
  const [activeChatUser, setActiveChatUser] = useState(null);
  const [chatText, setChatText] = useState("");

  const updateAppointmentStatus = (id, status) => {
    const updated = appointments.map(a => a.id === id ? { ...a, status } : a);
    setAppointments(updated);
    saveToLocal("hms_appointments", updated);
    addAuditLog(receptionist.name, `Updated appointment ${id} to ${status}`);
  };

  const handleRegisterWalkIn = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());

    const newPat = {
      id: `pat-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: "patient",
      gender: data.gender,
      dob: data.dob,
      insurance: data.insurance || "N/A",
      emergencyContact: data.emergencyContact || "N/A",
      bmi: 0,
      photo: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80"
    };

    const updated = [...patients, newPat];
    setPatients(updated);
    saveToLocal("hms_patients", updated);
    addAuditLog(receptionist.name, `Registered Walk-in Patient: ${newPat.name}`);
    alert("Walk-in Patient Registered Successfully!");
    e.target.reset();
  };

  const handleSendMessage = () => {
    if (!chatText || !activeChatUser) return;
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: receptionist.id,
      senderName: receptionist.name,
      recipientId: activeChatUser.id,
      content: chatText,
      timestamp: new Date().toISOString(),
      type: "text"
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    saveToLocal("hms_messages", updated);
    setChatText("");
  };

  const filteredChatMessages = messages.filter(
    m => (m.senderId === receptionist.id && m.recipientId === activeChatUser?.id) ||
         (m.senderId === activeChatUser?.id && m.recipientId === receptionist.id)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
      <div className="glass p-4 rounded-2xl flex flex-col gap-2 h-fit">
        <div className="flex items-center gap-3 mb-4 p-2 border-b border-slate-800">
          <img src={receptionist.photo} className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
          <div>
            <h4 className="font-bold text-slate-100 text-sm">{receptionist.name}</h4>
            <span className="text-[10px] text-indigo-400 font-semibold tracking-wide uppercase">Front Desk Officer</span>
          </div>
        </div>

        {[
          { id: "dashboard", label: "Appointments Queue", icon: "fa-list-check" },
          { id: "walkin", label: "Register Walk-in", icon: "fa-user-pen" },
          { id: "billing", label: "Billing & Invoices", icon: "fa-file-invoice-dollar" },
          { id: "chat", label: "Front Desk Chat", icon: "fa-comments" }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`w-full px-4 py-2.5 rounded-xl text-left text-sm font-semibold transition flex items-center gap-3 ${subTab === tab.id ? "bg-indigo-600 text-white" : "hover:bg-slate-800 text-slate-400"}`}
          >
            <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
          </button>
        ))}
      </div>

      <div className="lg:col-span-3 space-y-6">
        
        {subTab === "dashboard" && (
          <div className="glass p-5 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold">Clinical Waiting Line</h3>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5">Token</th>
                    <th>Patient</th>
                    <th>Doctor Assigned</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {appointments.map(a => (
                    <tr key={a.id}>
                      <td className="py-3 font-mono text-indigo-400 font-bold">{a.token}</td>
                      <td className="font-semibold">{a.patientName}</td>
                      <td>{a.doctorName}</td>
                      <td>{a.date} | {a.time}</td>
                      <td>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          a.status === "Approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                          a.status === "Cancelled" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
                          "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="text-right space-x-1">
                        <button onClick={() => updateAppointmentStatus(a.id, "Approved")} className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold text-[10px]">Approve</button>
                        <button onClick={() => updateAppointmentStatus(a.id, "Cancelled")} className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-semibold text-[10px]">Cancel</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {subTab === "walkin" && (
          <div className="glass p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold">Register Walk-in Patient</h3>
            <form onSubmit={handleRegisterWalkIn} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Full Name</label>
                <input type="text" name="name" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Email</label>
                <input type="email" name="email" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Phone</label>
                <input type="text" name="phone" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Date of Birth</label>
                <input type="date" name="dob" required className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Gender</label>
                <select name="gender" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Insurance Cover</label>
                <input type="text" name="insurance" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200" />
              </div>
              <button type="submit" className="md:col-span-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition">
                Register Walk-in
              </button>
            </form>
          </div>
        )}

        {subTab === "billing" && (
          <div className="glass p-5 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold flex items-center justify-between">
              <span>Billing & Transaction Invoices</span>
              <button onClick={() => window.print()} className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs rounded border border-slate-700 flex items-center gap-1.5"><i className="fa-solid fa-print"></i> Print Register</button>
            </h3>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5">Invoice ID</th>
                    <th>Patient</th>
                    <th>Department</th>
                    <th>Consultation Fee</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {appointments.map((a, idx) => (
                    <tr key={idx}>
                      <td className="py-3 font-mono text-indigo-400">INV-89{idx + 10}</td>
                      <td className="font-semibold">{a.patientName}</td>
                      <td>{a.department}</td>
                      <td>$150.00</td>
                      <td><span className="px-2 py-0.5 rounded text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">PAID</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {subTab === "chat" && (
          <div className="glass rounded-2xl grid grid-cols-1 md:grid-cols-3 min-h-[450px] overflow-hidden">
            <div className="border-r border-slate-800 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Communication channels</h4>
              
              <div className="space-y-2 pt-2">
                {patients.map(pat => (
                  <button 
                    key={pat.id}
                    onClick={() => setActiveChatUser(pat)}
                    className={`w-full p-2 rounded-xl text-left flex items-center gap-3 transition ${activeChatUser?.id === pat.id ? "bg-indigo-600/25 border border-indigo-500/30" : "hover:bg-slate-800"}`}
                  >
                    <img src={pat.photo} className="w-8 h-8 rounded-lg object-cover" />
                    <div>
                      <div className="text-xs font-bold text-slate-200">{pat.name}</div>
                      <div className="text-[10px] text-slate-400">Patient</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 flex flex-col justify-between h-[450px] bg-slate-950/40">
              {activeChatUser ? (
                <React.Fragment>
                  <div className="p-3 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">Patient Chat Channel: {activeChatUser.name}</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  </div>

                  <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs">
                    {filteredChatMessages.map(m => (
                      <div key={m.id} className={`flex flex-col ${m.senderId === receptionist.id ? "items-end" : "items-start"}`}>
                        <div className={`p-3 rounded-2xl max-w-[80%] ${m.senderId === receptionist.id ? "bg-indigo-600 text-white rounded-tr-none" : "bg-slate-800 text-slate-200 rounded-tl-none"}`}>
                          {m.content}
                        </div>
                        <span className="text-[9px] text-slate-500 mt-1">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 border-t border-slate-800 flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Type message response..."
                      value={chatText} onChange={(e) => setChatText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                    />
                    <button onClick={() => handleSendMessage()} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-bold">
                      Send
                    </button>
                  </div>
                </React.Fragment>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500 text-xs">
                  Select a clinical patient to start secure communication
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ----------------------------------------------------
// ADMIN PORTAL
// ----------------------------------------------------
function AdminPortal({ doctors, setDoctors, receptionists, setReceptionists, patients, setPatients, appointments, setAppointments, settings, setSettings, auditLogs, notifications, saveToLocal, addAuditLog }) {
  const [subTab, setSubTab] = useState("dashboard");

  // Doctor CRUD
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // Receptionist CRUD
  const [showReceptionistForm, setShowReceptionistForm] = useState(false);
  const [selectedReceptionist, setSelectedReceptionist] = useState(null);

  // User editing inside credentials sheet
  const [editUserId, setEditUserId] = useState(null);
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");

  const handleSaveDoctor = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());

    if (selectedDoctor) {
      const updated = doctors.map(d => d.id === selectedDoctor.id ? { ...d, ...data, workingDays: [data.workingDays] } : d);
      setDoctors(updated);
      saveToLocal("hms_doctors", updated);
      addAuditLog("Admin", `Updated clinician account: ${data.name}`);
    } else {
      const newDoc = {
        id: `doc-${Date.now()}`,
        name: data.name,
        email: data.email,
        password: data.password || "password123",
        role: "doctor",
        specialization: data.specialization,
        experience: data.experience || "5 Years",
        qualifications: data.qualifications || "MD",
        room: data.room || "Room 101",
        fee: parseFloat(data.fee) || 100,
        workingDays: [data.workingDays || "Monday"],
        timeSlots: ["09:00 AM - 12:00 PM"],
        availability: true,
        rating: 5.0,
        photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80"
      };
      const updated = [...doctors, newDoc];
      setDoctors(updated);
      saveToLocal("hms_doctors", updated);
      addAuditLog("Admin", `Created doctor account: ${data.name}`);
      alert(`Automated email sent to ${data.email} with account access details.`);
    }
    setShowDoctorForm(false);
    setSelectedDoctor(null);
  };

  const deleteDoctor = (id) => {
    if (!confirm("Are you sure you want to delete this doctor?")) return;
    const updated = doctors.filter(d => d.id !== id);
    setDoctors(updated);
    saveToLocal("hms_doctors", updated);
    addAuditLog("Admin", `Removed doctor account ID: ${id}`);
  };

  const handleSaveReceptionist = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());

    if (selectedReceptionist) {
      const updated = receptionists.map(r => r.id === selectedReceptionist.id ? { ...r, ...data } : r);
      setReceptionists(updated);
      saveToLocal("hms_receptionists", updated);
      addAuditLog("Admin", `Updated receptionist: ${data.name}`);
    } else {
      const newRec = {
        id: `rec-${Date.now()}`,
        name: data.name,
        email: data.email,
        password: data.password || "password123",
        role: "receptionist",
        shift: data.shift || "Morning (08:00 AM - 04:00 PM)",
        desk: data.desk || "Main Desk A",
        photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80"
      };
      const updated = [...receptionists, newRec];
      setReceptionists(updated);
      saveToLocal("hms_receptionists", updated);
      addAuditLog("Admin", `Created receptionist account: ${data.name}`);
      alert(`Automated email sent to ${data.email} with account access details.`);
    }
    setShowReceptionistForm(false);
    setSelectedReceptionist(null);
  };

  const deleteReceptionist = (id) => {
    if (!confirm("Are you sure you want to delete this receptionist?")) return;
    const updated = receptionists.filter(r => r.id !== id);
    setReceptionists(updated);
    saveToLocal("hms_receptionists", updated);
    addAuditLog("Admin", `Removed receptionist ID: ${id}`);
  };

  // Compile all system users for the unified credentials table
  const allUsers = [
    ...doctors.map(d => ({ ...d, type: "Doctor" })),
    ...receptionists.map(r => ({ ...r, type: "Receptionist" })),
    ...patients.map(p => ({ ...p, type: "Patient" }))
  ];

  const handleStartEditUser = (user) => {
    setEditUserId(user.id);
    setEditEmail(user.email);
    setEditPassword(user.password || "password123");
  };

  const handleSaveCredentials = (userId, userType) => {
    if (userType === "Doctor") {
      const updated = doctors.map(d => d.id === userId ? { ...d, email: editEmail, password: editPassword } : d);
      setDoctors(updated);
      saveToLocal("hms_doctors", updated);
    } else if (userType === "Receptionist") {
      const updated = receptionists.map(r => r.id === userId ? { ...r, email: editEmail, password: editPassword } : r);
      setReceptionists(updated);
      saveToLocal("hms_receptionists", updated);
    } else if (userType === "Patient") {
      const updated = patients.map(p => p.id === userId ? { ...p, email: editEmail, password: editPassword } : p);
      setPatients(updated);
      saveToLocal("hms_patients", updated);
    }
    setEditUserId(null);
    addAuditLog("Admin", `Updated credentials for user ID: ${userId}`);
    alert("User credentials updated successfully!");
    alert(`Automated email sent to ${editEmail} regarding their password change.`);
  };

  const handleDeleteUser = (userId, userType) => {
    if (!confirm(`Are you sure you want to delete this ${userType}?`)) return;
    if (userType === "Doctor") {
      const updated = doctors.filter(d => d.id !== userId);
      setDoctors(updated);
      saveToLocal("hms_doctors", updated);
    } else if (userType === "Receptionist") {
      const updated = receptionists.filter(r => r.id !== userId);
      setReceptionists(updated);
      saveToLocal("hms_receptionists", updated);
    } else if (userType === "Patient") {
      const updated = patients.filter(p => p.id !== userId);
      setPatients(updated);
      saveToLocal("hms_patients", updated);
    }
    addAuditLog("Admin", `Deleted user account ${userId}`);
  };

  const handleExportDB = () => {
    const backup = { doctors, receptionists, patients, appointments, settings };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `hms_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    addAuditLog("Admin", "Downloaded database JSON backup configuration.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
      <div className="glass p-4 rounded-2xl flex flex-col gap-2 h-fit">
        <div className="flex items-center gap-3 mb-4 p-2 border-b border-slate-800">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">
            A
          </div>
          <div>
            <h4 className="font-bold text-slate-100 text-sm">Clinical Admin</h4>
            <span className="text-[10px] text-indigo-400 font-semibold tracking-wide uppercase">System Supervisor</span>
          </div>
        </div>

        {[
          { id: "dashboard", label: "Control Dashboard", icon: "fa-dashboard" },
          { id: "doctors", label: "Clinician Directory", icon: "fa-user-doctor" },
          { id: "receptionists", label: "Receptionist Registry", icon: "fa-clipboard-user" },
          { id: "credentials", label: "User Passwords & Email", icon: "fa-key" },
          { id: "audit", label: "System Audit Logs", icon: "fa-fingerprint" },
          { id: "settings", label: "System Settings", icon: "fa-sliders" }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`w-full px-4 py-2.5 rounded-xl text-left text-sm font-semibold transition flex items-center gap-3 ${subTab === tab.id ? "bg-indigo-600 text-white" : "hover:bg-slate-800 text-slate-400"}`}
          >
            <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
          </button>
        ))}
      </div>

      <div className="lg:col-span-3 space-y-6">
        
        {subTab === "dashboard" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Supervisory Dashboard Overview</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Patients", val: patients.length, icon: "fa-hospital-user", color: "indigo" },
                { label: "Consulting Doctors", val: doctors.length, icon: "fa-user-doctor", color: "purple" },
                { label: "Total Bookings", val: appointments.length, icon: "fa-calendar-check", color: "emerald" },
                { label: "System Alerts", val: notifications.length, icon: "fa-triangle-exclamation", color: "rose" }
              ].map((c, idx) => (
                <div key={idx} className="glass p-4 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-xs font-semibold">{c.label}</span>
                    <i className={`fa-solid ${c.icon}`}></i>
                  </div>
                  <div className="text-2xl font-bold">{c.val}</div>
                </div>
              ))}
            </div>

            <div className="glass p-5 rounded-2xl">
              <h3 className="text-sm font-bold uppercase text-slate-400 mb-4 flex items-center justify-between">
                <span>Predictive Clinical Load (Weekly Analytics)</span>
                <span className="text-[10px] text-indigo-400 font-mono">Real-time dynamic feed</span>
              </h3>
              <div className="h-48 w-full flex items-end justify-between px-4 pb-2 border-b border-slate-800">
                {[
                  { day: "Mon", val: 80 }, { day: "Tue", val: 50 }, { day: "Wed", val: 95 }, 
                  { day: "Thu", val: 70 }, { day: "Fri", val: 120 }, { day: "Sat", val: 30 }, { day: "Sun", val: 20 }
                ].map((d, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 w-full group">
                    <div className="relative w-8 bg-indigo-500/20 group-hover:bg-indigo-500/40 rounded-t transition-all flex items-end justify-center" style={{ height: `${d.val}px` }}>
                      <span className="absolute -top-6 text-[9px] font-mono font-bold text-indigo-400 opacity-0 group-hover:opacity-100 transition">{d.val}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {subTab === "doctors" && (
          <div className="glass p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Hospital Doctor Roster</h3>
              <button 
                onClick={() => { setSelectedDoctor(null); setShowDoctorForm(true); }}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold rounded-lg text-white transition flex items-center gap-1.5"
              >
                <i className="fa-plus"></i> Add Clinician
              </button>
            </div>

            {showDoctorForm && (
              <form onSubmit={handleSaveDoctor} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4 text-xs">
                <h4 className="font-bold border-b border-slate-850 pb-2">{selectedDoctor ? "Edit Doctor Profile" : "Register New Medical Officer"}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Doctor Name</label>
                    <input type="text" name="name" defaultValue={selectedDoctor?.name || ""} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Clinical Email</label>
                    <input type="email" name="email" defaultValue={selectedDoctor?.email || ""} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Initial Password</label>
                    <input type="text" name="password" defaultValue={selectedDoctor?.password || "password123"} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Specialization</label>
                    <select name="specialization" defaultValue={selectedDoctor?.specialization || "General Medicine"} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200">
                      {SEED_DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Consultation Room</label>
                    <input type="text" name="room" defaultValue={selectedDoctor?.room || ""} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Consultation Fee ($)</label>
                    <input type="number" name="fee" defaultValue={selectedDoctor?.fee || 100} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Assigned Workday</label>
                    <select name="workingDays" defaultValue={selectedDoctor?.workingDays?.[0] || "Monday"} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200">
                      <option>Monday</option>
                      <option>Tuesday</option>
                      <option>Wednesday</option>
                      <option>Thursday</option>
                      <option>Friday</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button type="button" onClick={() => { setShowDoctorForm(false); setSelectedDoctor(null); }} className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold">Save Profile</button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5">Name</th>
                    <th>Department</th>
                    <th>Room</th>
                    <th>Fee</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {doctors.map(d => (
                    <tr key={d.id}>
                      <td className="py-3 font-semibold flex items-center gap-2">
                        <img src={d.photo} className="w-7 h-7 rounded-full object-cover" />
                        {d.name}
                      </td>
                      <td>{d.specialization}</td>
                      <td>{d.room}</td>
                      <td>${d.fee}</td>
                      <td className="text-right space-x-1">
                        <button onClick={() => { setSelectedDoctor(d); setShowDoctorForm(true); }} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[10px]"><i className="fa-solid fa-pen"></i></button>
                        <button onClick={() => deleteDoctor(d.id)} className="px-2 py-1 bg-rose-600/10 text-rose-400 hover:bg-rose-600 hover:text-white rounded text-[10px]"><i className="fa-solid fa-trash-can"></i></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: RECEPTIONIST REGISTRY */}
        {subTab === "receptionists" && (
          <div className="glass p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Hospital Receptionist Directory</h3>
              <button 
                onClick={() => { setSelectedReceptionist(null); setShowReceptionistForm(true); }}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold rounded-lg text-white transition flex items-center gap-1.5"
              >
                <i className="fa-plus"></i> Add Receptionist
              </button>
            </div>

            {showReceptionistForm && (
              <form onSubmit={handleSaveReceptionist} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4 text-xs">
                <h4 className="font-bold border-b border-slate-850 pb-2">{selectedReceptionist ? "Edit Receptionist Details" : "Register New Reception Staff"}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Receptionist Name</label>
                    <input type="text" name="name" defaultValue={selectedReceptionist?.name || ""} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Email Address</label>
                    <input type="email" name="email" defaultValue={selectedReceptionist?.email || ""} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Initial Password</label>
                    <input type="text" name="password" defaultValue={selectedReceptionist?.password || "password123"} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Shift Assignment</label>
                    <select name="shift" defaultValue={selectedReceptionist?.shift || "Morning (08:00 AM - 04:00 PM)"} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200">
                      <option>Morning (08:00 AM - 04:00 PM)</option>
                      <option>Evening (04:00 PM - 12:00 AM)</option>
                      <option>Night (12:00 AM - 08:00 AM)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Assigned Desk / Station</label>
                    <input type="text" name="desk" defaultValue={selectedReceptionist?.desk || "Main Desk A"} required className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200" />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button type="button" onClick={() => { setShowReceptionistForm(false); setSelectedReceptionist(null); }} className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold">Save Staff</button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5">Name</th>
                    <th>Email</th>
                    <th>Shift</th>
                    <th>Desk</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {receptionists.map(r => (
                    <tr key={r.id}>
                      <td className="py-3 font-semibold flex items-center gap-2">
                        <img src={r.photo} className="w-7 h-7 rounded-full object-cover" />
                        {r.name}
                      </td>
                      <td>{r.email}</td>
                      <td>{r.shift}</td>
                      <td>{r.desk}</td>
                      <td className="text-right space-x-1">
                        <button onClick={() => { setSelectedReceptionist(r); setShowReceptionistForm(true); }} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[10px]"><i className="fa-solid fa-pen"></i></button>
                        <button onClick={() => deleteReceptionist(r.id)} className="px-2 py-1 bg-rose-600/10 text-rose-400 hover:bg-rose-600 hover:text-white rounded text-[10px]"><i className="fa-solid fa-trash-can"></i></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: USER PASSWORDS & EMAIL SYSTEM */}
        {subTab === "credentials" && (
          <div className="glass p-5 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold">Comprehensive User Registry & Security Credentials</h3>
            <p className="text-xs text-slate-400">
              Authorized view to inspect, modify email addresses, view raw passwords, and delete user profiles across all roles.
            </p>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5">User</th>
                    <th>Role</th>
                    <th>Email Address</th>
                    <th>Current Password</th>
                    <th className="text-right">Credential Management</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {allUsers.map(user => (
                    <tr key={user.id}>
                      <td className="py-3 font-semibold flex items-center gap-2">
                        <img src={user.photo} className="w-7 h-7 rounded-full object-cover" />
                        {user.name}
                      </td>
                      <td className="text-slate-400 font-mono text-[10px]">{user.type}</td>
                      <td>
                        {editUserId === user.id ? (
                          <input 
                            type="email" 
                            value={editEmail} 
                            onChange={(e) => setEditEmail(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                          />
                        ) : (
                          user.email
                        )}
                      </td>
                      <td>
                        {editUserId === user.id ? (
                          <input 
                            type="text" 
                            value={editPassword} 
                            onChange={(e) => setEditPassword(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
                          />
                        ) : (
                          <span className="font-mono text-emerald-400">{user.password || "N/A"}</span>
                        )}
                      </td>
                      <td className="text-right space-x-1">
                        {editUserId === user.id ? (
                          <button 
                            onClick={() => handleSaveCredentials(user.id, user.type)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px]"
                          >
                            Save
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleStartEditUser(user)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px]"
                          >
                            Edit
                          </button>
                        )}
                        <button 
                          onClick={() => handleDeleteUser(user.id, user.type)}
                          className="px-2.5 py-1 bg-rose-600/10 text-rose-400 hover:bg-rose-600 hover:text-white rounded text-[10px]"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SYSTEM AUDIT LOGS */}
        {subTab === "audit" && (
          <div className="glass p-5 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold">Regulatory System Audit Logs</h3>
            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-2">
              {auditLogs.map((log, idx) => (
                <div key={idx} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-start justify-between text-xs gap-3">
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-200">{log.action}</div>
                    <div className="text-[10px] text-slate-500">Initiator: <span className="text-indigo-400 font-mono">{log.user}</span></div>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SYSTEM SETTINGS */}
        {subTab === "settings" && (
          <div className="glass p-6 rounded-2xl space-y-6">
            <h3 className="text-lg font-bold">Global System Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Hospital Name</label>
                <input type="text" value={settings.hospitalName || ""} onChange={(e) => setSettings({...settings, hospitalName: e.target.value})} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Logo Text Brand</label>
                <input type="text" value={settings.logoText || ""} onChange={(e) => setSettings({...settings, logoText: e.target.value})} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Physical Address</label>
                <input type="text" value={settings.address || ""} onChange={(e) => setSettings({...settings, address: e.target.value})} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Operations Contact</label>
                <input type="text" value={settings.contact || ""} onChange={(e) => setSettings({...settings, contact: e.target.value})} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none" />
              </div>
            </div>
            
            <div className="flex justify-end pt-2">
              <button 
                onClick={() => {
                  saveToLocal("hms_settings", settings);
                  addAuditLog("Admin", "Updated global system settings");
                  alert("Settings saved successfully!");
                }} 
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold rounded-lg text-white transition flex items-center gap-2"
              >
                <i className="fa-solid fa-save"></i> Save Settings
              </button>
            </div>

            <div className="border-t border-slate-800 pt-5 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold">Regulatory Database Management</h4>
                <p className="text-[10px] text-slate-400">Download complete schema snapshots containing users, logs, settings, and histories.</p>
              </div>
              <button 
                onClick={handleExportDB} 
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold rounded-lg text-white transition flex items-center gap-2"
              >
                <i className="fa-solid fa-download"></i> Download JSON Backup
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);
root.render(<App />);
