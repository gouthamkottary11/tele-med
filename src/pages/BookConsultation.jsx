import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./BookConsultation.css";

const BookConsultation = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const { data } = await API.get(`/doctors/${doctorId}`);
        setDoctor(data.data);
      } catch {
        setError("Could not load doctor details.");
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [doctorId]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      setError("Please select both date and time.");
      return;
    }

    setBooking(true);
    try {
      const scheduledAt = new Date(`${selectedDate}T${selectedTime}`);
      await API.post("/consultations", {
        doctorId,
        scheduledAt,
        type: "video"
      });
      navigate("/consultations?success=true");
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div className="booking-page">
      <div className="booking-container">
        <header className="booking-header">
          <button className="back-btn" onClick={() => navigate("/doctors")}>← All Doctors</button>
          <h1>Complete Your Booking</h1>
          <p>You are booking a session with <strong>Dr. {doctor?.name}</strong></p>
        </header>

        <div className="booking-content">
          <div className="doctor-summary-card">
            <div className="doctor-avatar">
              {doctor?.profilePicture ? <img src={doctor.profilePicture} alt={doctor.name} /> : <span>Dr</span>}
            </div>
            <div className="doctor-brief">
              <h3>Dr. {doctor?.name}</h3>
              <p className="spec">{doctor?.specialization}</p>
              <div className="fee">Fee: ₹{doctor?.consultationFee}</div>
            </div>
          </div>

          <form onSubmit={handleBooking} className="booking-form">
            {error && <div className="error-msg">{error}</div>}
            
            <div className="form-group">
              <label>Select Date</label>
              <input 
                type="date" 
                min={new Date().toISOString().split("T")[0]}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Select Time Slot</label>
              <input 
                type="time" 
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                required
              />
            </div>

            <div className="booking-summary">
              <div className="summary-row">
                <span>Session Type</span>
                <span>Video Call (Jitsi)</span>
              </div>
              <div className="summary-row">
                <span>Duration</span>
                <span>30 Minutes</span>
              </div>
              <div className="summary-row total">
                <span>Total Amount</span>
                <span>₹{doctor?.consultationFee}</span>
              </div>
            </div>

            <button type="submit" className="confirm-btn" disabled={booking}>
              {booking ? "Processing..." : "Confirm & Pay (Mock)"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookConsultation;
