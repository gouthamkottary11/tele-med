import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  const [role, setRole] = useState("patient");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password, role);
      navigate(from, { replace: true });
    } catch (err) {
      const response = err.response?.data;
      
      // Handle role mismatch - auto-correct and retry
      if (err.response?.status === 403 && response?.actualRole && response?.message?.includes("registered as a")) {
        setError(`Your account is a ${response.actualRole}. Switching role...`);
        setRole(response.actualRole);
        
        // Retry login with correct role after a brief delay
        setTimeout(async () => {
          try {
            await login(email, password, response.actualRole);
            navigate(from, { replace: true });
          } catch (retryErr) {
            setError(retryErr.response?.data?.message || "Login failed. Please try again.");
            setLoading(false);
          }
        }, 1000);
      } else {
        setError(response?.message || "Login failed. Please check your credentials.");
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#060b14] flex flex-col md:flex-row selection:bg-cyan-500/30 overflow-hidden font-inter">
      {/* ── Left Panel: Branding & Features ── */}
      <div className="hidden md:flex flex-col flex-1 bg-linear-to-br from-[#060b14] via-[#0d1b2e] to-[#0f2040] p-12 relative overflow-hidden justify-between">
        {/* Logo Section */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-linear-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white fill-none stroke-current stroke-[3]">
              <path d="M12 2v20M2 12h20" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-2xl font-black text-white tracking-tight">AI<span className="text-cyan-400">Symp</span></span>
        </div>

        {/* Hero Section */}
        <div className="relative z-10 max-w-lg mb-12">
          <h2 className="text-5xl font-extrabold text-white leading-tight mb-6 tracking-tight">Your Health,<br />Intelligently Understood.</h2>
          <p className="text-slate-400 text-lg leading-relaxed mb-10">Describe your symptoms and let our AI connect you with the right specialist — instantly.</p>
          
          <ul className="space-y-6">
            {[
              { icon: "🧠", text: "AI-powered symptom analysis", color: "bg-cyan-500/10 border-cyan-500/20" },
              { icon: "🩺", text: "Verified specialists on demand", color: "bg-indigo-500/10 border-indigo-500/20" },
              { icon: "🔒", text: "Private & secure consultations", color: "bg-emerald-500/10 border-emerald-500/20" },
            ].map((f) => (
              <li key={f.text} className="flex items-center gap-4 text-slate-300 font-medium group">
                <span className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all group-hover:scale-110 ${f.color}`}>
                  {f.icon}
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>

        {/* Decorative Blobs */}
        <div className="absolute top-[-10%] right-[-10%] w-80 h-80 bg-cyan-500/15 blur-[100px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-5%] left-[-5%] w-60 h-60 bg-indigo-500/10 blur-[100px] rounded-full delay-1000 animate-pulse" />
      </div>

      {/* ── Right Panel: Login Form ── */}
      <div className="w-full md:w-[520px] bg-[#0b1221] flex items-center justify-center p-8 md:p-12 relative z-10">
        <div className="w-full max-w-sm flex flex-col items-center">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
            <p className="text-slate-500 font-medium">Sign in to access your portal</p>
          </div>

          <div className="w-full mb-8 p-1.5 bg-[#111827] rounded-2xl border border-slate-800 flex">
             {["patient", "doctor", "admin"].map((r) => (
               <button
                 key={r}
                 type="button"
                 onClick={() => setRole(r)}
                 className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
                   role === r 
                   ? "bg-linear-to-r from-cyan-600 to-cyan-500 text-white shadow-lg shadow-cyan-500/20" 
                   : "text-slate-500 hover:text-slate-300"
                 }`}
               >
                 {r === "patient" ? "Patient" : r === "doctor" ? "Doctor" : "Admin"}
               </button>
             ))}
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/25 text-red-200 text-[13px] py-4 px-5 rounded-2xl flex items-center gap-3">
                <span className="text-red-400">⚠️</span>
                <p className="font-semibold">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email Address"
                autoComplete="email"
                required
                className="w-full bg-[#111827] border border-slate-800 text-white px-5 py-4 rounded-2xl outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-700"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                required
                className="w-full bg-[#111827] border border-slate-800 text-white px-5 py-4 rounded-2xl outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-700"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-linear-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-cyan-500/25 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? "Authenticating..." : `Sign In as ${role.toUpperCase()} →`}
            </button>
          </form>

          <footer className="mt-12 text-center">
            <p className="text-slate-500 text-sm font-medium">
              Don't have a portal account?{" "}
              <Link to="/register" className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors">
                Create Account
              </Link>
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default Login;
