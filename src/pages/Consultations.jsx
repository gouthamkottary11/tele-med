import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";
import "./Consultations.css";

const Consultations = () => {
  const navigate = useNavigate();
  const search = useLocation().search;
  const successParam = new URLSearchParams(search).get("success");
  
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(!!successParam);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await API.get("/consultations");
        setSessions(data.data);
      } catch {
        console.error("Fetch history failed");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="history-page">
      <div className="history-container">
        <header className="history-header">
          <button className="back-btn" onClick={() => navigate("/dashboard")}>← Dashboard</button>
          <h1>My Consultations</h1>
          <p>Manage your upcoming and past virtual sessions.</p>
        </header>

        {showSuccess && (
          <div className="success-banner">
            <span className="icon">✅</span>
            <div className="text">
              <h4>Booking Successful!</h4>
              <p>Your session has been scheduled. Join via the link below at the scheduled time.</p>
            </div>
            <button className="close-btn" onClick={() => setShowSuccess(false)}>×</button>
          </div>
        )}

        {loading ? (
          <div className="loading-state"><div className="spinner"></div></div>
        ) : sessions.length === 0 ? (
          <div className="empty-state">
            <span className="icon">📅</span>
            <h3>No consultations yet</h3>
            <p>Your scheduled sessions will appear here.</p>
            <button className="find-btn" onClick={() => navigate("/doctors")}>Find a Doctor</button>
          </div>
        ) : (
          <div className="session-list">
            {sessions.map((session) => (
              <div key={session._id} className="session-card">
                <div className="session-main">
                  <div className="doc-avatar">
                   {session.doctor?.profilePicture ? <img src={session.doctor.profilePicture} alt="" /> : <span>Dr</span>}
                  </div>
                  <div className="session-info">
                    <span className={`status-tag ${session.status}`}>{session.status.toUpperCase()}</span>
                    <h3>Dr. {session.doctor?.name}</h3>
                    <p className="spec">{session.doctor?.specialization}</p>
                    <div className="time">🕒 {formatDate(session.scheduledAt)}</div>
                  </div>
                </div>

                <div className="session-actions">
                  {session.status === "pending" || session.status === "confirmed" ? (
                    <a 
                      href={session.meetingLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="join-btn"
                    >
                      Join @ Jitsi Video
                    </a>
                  ) : (
                    <button className="view-btn disabled">Session {session.status}</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Consultations;
