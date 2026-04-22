import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./BookingConfirmation.css";

const BookingConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    // Get booking from location state
    if (location.state?.booking) {
      setBooking(location.state.booking);
    } else {
      // Redirect if no booking data
      navigate("/consultations");
    }
  }, [location.state, navigate]);

  if (!booking) {
    return null;
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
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

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Meeting link copied to clipboard!");
  };

  return (
    <div className="confirmation-page">
      <div className="confirmation-container">
        {/* Success Header */}
        <div className="confirmation-header">
          <div className="success-icon">✅</div>
          <h1>Booking Confirmed!</h1>
          <p>Your consultation has been successfully scheduled</p>
        </div>

        {/* Booking Details Card */}
        <div className="confirmation-card">
          <h2>Booking Details</h2>

          <div className="detail-group">
            <div className="detail-row">
              <span className="label">Booking ID</span>
              <span className="value">{booking.bookingId}</span>
            </div>
            <div className="detail-row">
              <span className="label">Doctor</span>
              <span className="value">{booking.doctorName}</span>
            </div>
            <div className="detail-row">
              <span className="label">Specialization</span>
              <span className="value">{booking.specialist}</span>
            </div>
            <div className="detail-row">
              <span className="label">Location</span>
              <span className="value">{booking.place}</span>
            </div>
          </div>

          <hr className="divider" />

          <div className="detail-group">
            <div className="detail-row">
              <span className="label">Appointment Date</span>
              <span className="value">{formatDate(booking.scheduledAt)}</span>
            </div>
            <div className="detail-row">
              <span className="label">Appointment Time</span>
              <span className="value">{formatTime(booking.scheduledAt)}</span>
            </div>
            <div className="detail-row">
              <span className="label">Session Type</span>
              <span className="value">Video Consultation (Jitsi)</span>
            </div>
            <div className="detail-row">
              <span className="label">Duration</span>
              <span className="value">30 Minutes</span>
            </div>
          </div>

          <hr className="divider" />

          <div className="detail-group">
            <div className="detail-row">
              <span className="label">Consultation Fee</span>
              <span className="value fee">{formatFee(booking.fee)}</span>
            </div>
            <div className="detail-row">
              <span className="label">Status</span>
              <span className="value status-confirmed">CONFIRMED</span>
            </div>
          </div>
        </div>

        {/* Meeting Link Section */}
        <div className="meet-section">
          <h2>Join Your Consultation</h2>
          <p>Click the button below to join your video consultation at the scheduled time</p>

          <div className="meet-link-box">
            <input
              type="text"
              readOnly
              value={booking.meetingLink}
              className="meet-input"
            />
            <button
              className="copy-btn"
              onClick={() => copyToClipboard(booking.meetingLink)}
            >
              📋 Copy Link
            </button>
          </div>

          <a
            href={booking.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="join-meeting-btn"
          >
            📹 Join Meeting Now
          </a>
        </div>

        {/* Important Info */}
        <div className="info-section">
          <h3>📌 Important Information</h3>
          <ul>
            <li>✓ Please join 5 minutes before your appointment time</li>
            <li>✓ Ensure your device has camera and microphone working</li>
            <li>✓ Use a stable internet connection</li>
            <li>✓ Keep your medical records ready</li>
            <li>✓ A confirmation email has been sent to your registered email</li>
            <li>✓ You can reschedule or cancel up to 24 hours before the appointment</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button
            className="view-consultations-btn"
            onClick={() => navigate("/consultations")}
          >
            View All Consultations
          </button>
          <button className="back-dashboard-btn" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
