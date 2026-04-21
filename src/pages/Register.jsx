import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const SPECIALIZATIONS = [
  "General Physician", "Cardiologist", "Neurologist", "Dermatologist",
  "Orthopedist", "Pediatrician", "Psychiatrist", "Gynecologist",
  "Oncologist", "Endocrinologist", "Pulmonologist", "Gastroenterologist",
];

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("patient");
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "",
    specialization: "", licenseNumber: "", experienceYears: "", consultationFee: "",
  });

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validateStep1 = () => {
    if (!form.name.trim()) return "Full name is required";
    if (!form.email.trim()) return "Email is required";
    if (form.password.length < 8) return "Password must be at least 8 characters";
    if (form.password !== form.confirmPassword) return "Passwords do not match";
    return null;
  };

  const handleNext = (e) => {
    e.preventDefault();
    const err = validateStep1();
    if (err) { setError(err); return; }
    setError("");
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (role === "patient") {
      const err = validateStep1();
      if (err) { setError(err); return; }
    } else if (step === 2) {
      if (!form.specialization) { setError("Specialization is required"); return; }
      if (!form.licenseNumber) { setError("License number is required"); return; }
      if (!form.experienceYears) { setError("Years of experience is required"); return; }
      if (!form.consultationFee) { setError("Consultation fee is required"); return; }
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name, email: form.email, password: form.password, role,
        ...(role === "doctor" && {
          specialization: form.specialization,
          licenseNumber: form.licenseNumber,
          experienceYears: Number(form.experienceYears),
          consultationFee: Number(form.consultationFee),
        }),
      };
      await register(payload);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
      if (role === "doctor") setStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060b14] flex flex-col md:flex-row selection:bg-cyan-500/30 overflow-hidden font-inter">
      {/* ── Left Panel ── */}
      <div className="hidden md:flex flex-col flex-1 bg-linear-to-br from-[#060b14] via-[#0d1b2e] to-[#0f2040] p-12 relative overflow-hidden justify-between">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-linear-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white fill-none stroke-current stroke-3">
              <path d="M12 2v20M2 12h20" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-2xl font-black text-white tracking-tight">AI<span className="text-cyan-400">Symp</span></span>
        </div>

        <div className="relative z-10 max-w-lg mb-12">
          <h2 className="text-5xl font-extrabold text-white leading-tight mb-6 tracking-tight">Join thousands getting smarter healthcare.</h2>
          <p className="text-slate-400 text-lg leading-relaxed mb-10">
            Whether you're a patient seeking answers or a doctor expanding your reach — AISymp connects you.
          </p>
          
          <div className="grid grid-cols-2 gap-8">
            {[
              { num: "50K+", label: "Patients helped" },
              { num: "1,200", label: "Verified doctors" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-3xl font-black text-white">{s.num}</div>
                <div className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute top-[-10%] right-[-10%] w-80 h-80 bg-cyan-500/10 blur-[100px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-5%] left-[-5%] w-60 h-60 bg-indigo-500/10 blur-[100px] rounded-full animate-pulse capitalize" />
      </div>

      {/* ── Right Panel ── */}
      <div className="w-full md:w-[600px] bg-[#0b1221] flex items-center justify-center p-8 md:p-12 relative z-10 overflow-y-auto">
        <div className="w-full max-w-md flex flex-col">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Create Portal</h1>
            <p className="text-slate-500 font-medium">Start your intelligent health journey today</p>
          </div>

          <div className="mb-8 p-1.5 bg-[#111827] rounded-2xl border border-slate-800 flex">
             {["patient", "doctor"].map((r) => (
               <button
                 key={r}
                 type="button"
                 disabled={step === 2}
                 onClick={() => setRole(r)}
                 className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
                   role === r 
                   ? "bg-linear-to-r from-cyan-600 to-cyan-500 text-white shadow-lg shadow-cyan-500/20" 
                   : "text-slate-500 hover:text-slate-300 disabled:opacity-20"
                 }`}
               >
                 {r === "patient" ? "👤 Patient" : "🩺 Doctor"}
               </button>
             ))}
          </div>

          <form onSubmit={role === "doctor" && step === 1 ? handleNext : handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/25 text-red-200 text-[13px] py-4 px-5 rounded-2xl flex items-center gap-3">
                <span className="text-red-400">⚠️</span>
                <p className="font-semibold">{error}</p>
              </div>
            )}

            {step === 1 ? (
               <div className="space-y-4">
                  <input type="text" placeholder="Full Name" required className="auth-input" value={form.name} onChange={update("name")} />
                  <input type="email" placeholder="Email Address" required className="auth-input" value={form.email} onChange={update("email")} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="password" placeholder="Password" required className="auth-input" value={form.password} onChange={update("password")} />
                    <input type="password" placeholder="Confirm" required className="auth-input" value={form.confirmPassword} onChange={update("confirmPassword")} />
                  </div>
               </div>
            ) : (
              <div className="space-y-4">
                 <select className="auth-input appearance-none cursor-pointer" value={form.specialization} onChange={update("specialization")} required>
                    <option value="" className="bg-[#0b1221]">Specialization</option>
                    {SPECIALIZATIONS.map(s => <option key={s} value={s} className="bg-[#0b1221]">{s}</option>)}
                 </select>
                 <input type="text" placeholder="Medical License Number" required className="auth-input" value={form.licenseNumber} onChange={update("licenseNumber")} />
                 <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Experience" required className="auth-input" value={form.experienceYears} onChange={update("experienceYears")} />
                    <input type="number" placeholder="Fee (₹)" required className="auth-input" value={form.consultationFee} onChange={update("consultationFee")} />
                 </div>
              </div>
            )}

            <div className="flex gap-4 pt-4">
              {step === 2 && (
                <button type="button" onClick={() => setStep(1)} className="flex-1 bg-slate-800/50 text-slate-300 font-bold py-4 rounded-2xl border border-slate-700 active:scale-[0.98]">
                  Back
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex-2 bg-linear-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-cyan-500/25 transition-all active:scale-[0.98]"
              >
                {loading ? "Processing..." : (role === "doctor" && step === 1 ? "Next Step →" : "Register →")}
              </button>
            </div>
          </form>

          <footer className="mt-10 text-center">
            <p className="text-slate-500 text-sm font-medium">
              Already have an account?{" "}
              <Link to="/login" className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors">Sign In</Link>
            </p>
          </footer>
        </div>
      </div>

      <style>{`
        .auth-input {
          width: 100%;
          background-color: #111827;
          border: 1px solid #1e293b;
          color: white;
          padding: 1rem 1.25rem;
          border-radius: 1rem;
          outline: none;
          transition: all 0.2s;
        }
        .auth-input:focus {
          border-color: rgba(6, 182, 212, 0.5);
          box-shadow: 0 0 0 4px rgba(6, 182, 212, 0.05);
        }
      `}</style>
    </div>
  );
};

export default Register;
