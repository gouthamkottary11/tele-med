import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import API from "../api/axios";
import "./Dashboard.css";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await API.get("/symptoms/history");
        setHistory(data.data.slice(0, 3)); // show only latest 3
      } catch {
        console.error("Failed to fetch history");
      } finally {
        setLoadingHistory(false);
      }
    };
    if (user?.role === "patient") fetchHistory();
  }, [user]);

  return (
    <div className="dash-page">
      <header className="dash-header">
        <div className="dash-logo">
          <svg viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="12" fill="url(#dlg)" />
            <path d="M20 10v20M10 20h20" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
            <defs>
              <linearGradient id="dlg" x1="0" y1="0" x2="40" y2="40">
                <stop stopColor="#06b6d4" /><stop offset="1" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
          </svg>
          <span>AI<strong>Symp</strong></span>
        </div>

        <div className="dash-user">
          <div className="dash-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="dash-user__info">
            <span className="dash-user__name">{user?.name}</span>
            <span className={`dash-badge dash-badge--${user?.role}`}>{user?.role}</span>
          </div>
          <button className="dash-logout-btn" onClick={logout} title="Sign out">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </header>

      <main className="dash-main">
        <div className="dash-welcome">
          <h1>Welcome back, {user?.name?.split(" ")[0]}! 👋</h1>
          <p>You are signed in as a <strong>{user?.role}</strong>. Your health dashboard is ready.</p>
        </div>

        {user?.role === "admin" && (
          <div className="admin-quick-access card animate-fade-in">
             <div className="admin-status">
               <h3>Administrative Access</h3>
               <p>Manage medical staff, user accounts, and review global consultation history.</p>
             </div>
             <button className="admin-center-btn" onClick={() => navigate("/admin")}>Open Admin Center →</button>
          </div>
        )}

        <div className="dash-cards">
          {[
            { id: "symptoms", icon: "🧠", title: "Check Symptoms", desc: "Describe what you're feeling and get an AI analysis instantly.", color: "#06b6d4" },
            { id: "doctors", icon: "🩺", title: "Find a Doctor", desc: "Browse verified specialists matched to your condition.", color: "#7c3aed" },
            { id: "consults", icon: "📋", title: "Consultations", desc: "View upcoming and past consultation history.", color: "#059669" },
          ].map((card) => (
            <div 
              className="dash-card" 
              key={card.title} 
              style={{ "--card-color": card.color }}
              onClick={() => {
                if (card.id === "symptoms") navigate("/symptoms");
                if (card.id === "doctors") navigate("/doctors");
                if (card.id === "consults") navigate("/consultations");
              }}
            >
              <span className="dash-card__icon">{card.icon}</span>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
              <button className="dash-card__btn">Get started →</button>
            </div>
          ))}
        </div>

        {user?.role === "patient" && (
          <div className="dash-history animate-fade-in-up">
            <header className="dash-history__header">
              <h2>Recent Health Records</h2>
              {history.length > 0 && <button onClick={() => navigate("/symptoms")}>Check New →</button>}
            </header>

            <div className="dash-history__list">
              {loadingHistory ? (
                <div className="dash-history__loading">Loading records...</div>
              ) : history.length === 0 ? (
                <div className="dash-history__empty">
                  <p>No health records found yet. Start by checking your symptoms.</p>
                  <button onClick={() => navigate("/symptoms")}>Run AI Symptom Check</button>
                </div>
              ) : (
                history.map((item) => (
                  <div key={item._id} className="dash-history__item">
                    <div className="item-main">
                      <span className="item-date">
                        {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                      <div className="item-info">
                        <h4>{item.symptoms[0]?.name} {item.symptoms.length > 1 && `+${item.symptoms.length - 1} more`}</h4>
                        <p>AI: {item.aiAnalysis?.possibleConditions[0]?.condition || "Analyzing..."}</p>
                      </div>
                    </div>
                    <span className={`item-urgency urgency-${item.aiAnalysis?.urgencyLevel || "low"}`}>
                      {item.aiAnalysis?.urgencyLevel?.toUpperCase() || "LOW"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
