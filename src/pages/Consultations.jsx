import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";
import { getConsultationStatus } from "../utils/bookingUtils";
import "./Consultations.css";

const Consultations = () => {
  const navigate = useNavigate();
  const search = useLocation().search;
  const successParam = new URLSearchParams(search).get("success");
  
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(!!successParam);
  const [activeTab, setActiveTab] = useState("all"); // all, upcoming, completed

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        // Try to fetch from API
        try {
          const { data } = await API.get("/consultations");
          if (data.data && Array.isArray(data.data)) {
            setSessions(data.data);
          }
        } catch (apiError) {
          console.log("API unavailable, loading from localStorage");
        }

        // Also load from localStorage
        const localBookings = JSON.parse(localStorage.getItem("bookings") || "[]");
        setSessions((prevSessions) => {
          // Merge and deduplicate
          const merged = [...prevSessions];
          localBookings.forEach((booking) => {
            if (!merged.find((s) => s.bookingId === booking.bookingId)) {
              merged.push(booking);
            }
          });
          return merged.sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));
        });
      } catch (error) {
        console.error("Fetch history failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFee = (amount) => {
    const numericAmount = Number(amount) || 0;
    return `INR ${numericAmount.toLocaleString("en-IN")}`;
  };

  const filteredSessions = sessions.filter((session) => {
    const status = session.status || getConsultationStatus(session.scheduledAt);
    if (activeTab === "upcoming") {
      return new Date(session.scheduledAt) > new Date();
    } else if (activeTab === "completed") {
      return new Date(session.scheduledAt) <= new Date();
    }
    return true;
  });

  return (
    <div className="history-page">
      <div className="history-container">
        <header className="history-header">
          <button className="back-btn" onClick={() => navigate("/dashboard")}>← Dashboard</button>
          <h1>My Consultations</h1>
          <p>Manage your upcoming and past virtual sessions with detailed information.</p>
        </header>

        {showSuccess && (
          <div className="success-banner">
            <span className="icon">✅</span>
            <div className="text">
              <h4>Booking Successful!</h4>
              <p>Your session has been scheduled. Join via the meeting link below at the scheduled time.</p>
            </div>
            <button className="close-btn" onClick={() => setShowSuccess(false)}>×</button>
          </div>
        )}

        {/* Filter Tabs */}
        {!loading && sessions.length > 0 && (
          <div className="filter-tabs">
            <button
              className={`tab ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              All ({sessions.length})
            </button>
            <button
              className={`tab ${activeTab === "upcoming" ? "active" : ""}`}
              onClick={() => setActiveTab("upcoming")}
            >
              Upcoming ({sessions.filter((s) => new Date(s.scheduledAt) > new Date()).length})
            </button>
            <button
              className={`tab ${activeTab === "completed" ? "active" : ""}`}
              onClick={() => setActiveTab("completed")}
            >
              Completed ({sessions.filter((s) => new Date(s.scheduledAt) <= new Date()).length})
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your consultations...</p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="empty-state">
            <span className="icon">📅</span>
            <h3>No {activeTab !== "all" ? activeTab : ""} consultations</h3>
            <p>Your scheduled sessions will appear here.</p>
            <button className="find-btn" onClick={() => navigate("/doctors")}>Find a Doctor</button>
          </div>
        ) : (
          <div className="session-list">
            {filteredSessions.map((session, index) => {
              const doctorName = session.doctor?.name || session.doctorName || "Dr. Specialist";
              const specialist = session.doctor?.specialization || session.specialist || "Specialist";
              const place = session.doctor?.clinicDetails?.address?.city || session.place || "Location";
              const fee = session.payment?.amount || session.fee || 0;
              const status = session.status || getConsultationStatus(session.scheduledAt);
              const meetingLink = session.meetingLink;
              const isUpcoming = new Date(session.scheduledAt) > new Date();

              return (
                <div key={`${session._id || session.bookingId}-${index}`} className={`session-card status-${status}`}>
                  <div className="session-main">
                    <div className="doc-avatar">
                      {session.doctor?.profilePicture ? (
                        <img src={session.doctor.profilePicture} alt="" />
                      ) : (
                        <span className="avatar-initials">
                          {doctorName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .substring(0, 2)
                            .toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="session-info">
                      <div className="info-header">
                        <h3>Dr. {doctorName}</h3>
                        <span className={`status-tag ${status}`}>
                          {status === "completed" ? "✓ Completed" : status === "ongoing" ? "● Ongoing" : "● Confirmed"}
                        </span>
                      </div>
                      <p className="spec">{specialist}</p>
                      <p className="location">📍 {place}</p>
                      <div className="time-row">
                        <span>🕒 {formatDate(session.scheduledAt)} at {formatTime(session.scheduledAt)}</span>
                      </div>
                      {fee && <div className="session-fee">{formatFee(fee)}</div>}
                    </div>
                  </div>

                  {/* Meeting Details */}
                  {meetingLink && (
                    <div className="meeting-details">
                      <div className="meeting-label">📹 Meeting Link</div>
                      <div className="meeting-link-display">
                        <input type="text" readOnly value={meetingLink} className="meeting-input" />
                        <button
                          className="copy-link-btn"
                          onClick={() => {
                            navigator.clipboard.writeText(meetingLink);
                            alert("Meeting link copied!");
                          }}
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Booking ID */}
                  {session.bookingId && (
                    <div className="booking-id">
                      Booking ID: <strong>{session.bookingId}</strong>
                    </div>
                  )}

                  <div className="session-actions">
                    {isUpcoming && meetingLink ? (
                      <>
                        <a
                          href={meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="join-btn primary"
                        >
                          📹 Join Meeting
                        </a>
                        <button className="details-btn">View Details</button>
                      </>
                    ) : status === "completed" ? (
                      <button className="details-btn">View Summary</button>
                    ) : (
                      <button className="details-btn">Join Session</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Consultations;
