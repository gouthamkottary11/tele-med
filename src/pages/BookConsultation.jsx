import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import API from "../api/axios";
import { generateMeetingLink, generateRoomId, generateBookingId, getConsultationStatus } from "../utils/bookingUtils";
import "./BookConsultation.css";

const BookConsultation = () => {
  const { doctorName } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const symptomHistoryId = searchParams.get("symptomHistoryId");
  const [doctor, setDoctor] = useState(location.state?.doctor || null);
  const [loading, setLoading] = useState(!doctor);
  const [booking, setBooking] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // If doctor data is already passed from DoctorList, use it
    if (doctor) {
      setLoading(false);
      return;
    }

    // Otherwise try to fetch from API
    const fetchDoctor = async () => {
      try {
        const { data } = await API.get(`/doctors/${doctorName}`);
        setDoctor(data.data);
      } catch {
        setError("Could not load doctor details.");
      } finally {
        setLoading(false);
      }
    };

    if (!doctor && doctorName) {
      fetchDoctor();
    }
  }, [doctorName, doctor]);

  const formatFee = (amount) => {
    const numericAmount = Number(amount) || 0;
    return `INR ${numericAmount.toLocaleString("en-IN")}`;
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      setError("Please select both date and time.");
      return;
    }

    setBooking(true);
    setError("");
    try {
      const scheduledAt = new Date(`${selectedDate}T${selectedTime}`);
      const roomId = generateRoomId();
      const meetingLink = generateMeetingLink(doctor.name, roomId);
      const bookingId = generateBookingId();
      const status = getConsultationStatus(scheduledAt.toISOString());

      // Create booking object
      const bookingData = {
        bookingId,
        doctorName: doctor.name,
        specialist: doctor.specialist,
        place: doctor.place,
        fee: doctor.fee,
        date: selectedDate,
        time: selectedTime,
        scheduledAt: scheduledAt.toISOString(),
        meetingLink,
        roomId,
        status,
        bookingTime: new Date().toISOString(),
        type: "video",
      };

      // Try to save to API
      try {
        await API.post("/consultations", {
          doctorName: doctor.name,
          symptomHistoryId,
          scheduledAt,
          type: "video",
          meetingLink,
        });
      } catch (apiError) {
        console.log("API unavailable, using local storage");
      }

      // Save to localStorage
      const existingBookings = JSON.parse(localStorage.getItem("bookings") || "[]");
      existingBookings.push(bookingData);
      localStorage.setItem("bookings", JSON.stringify(existingBookings));

      // Redirect to confirmation page with booking data
      navigate("/booking-confirmation", {
        state: { booking: bookingData },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed. Please try again.");
      setBooking(false);
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading doctor details...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="booking-page">
        <div className="booking-container">
          <div className="error-box">
            Could not load doctor details. Please try again.
            <button onClick={() => navigate("/doctors")} className="back-btn">
              Back to Doctors
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-container">
        <header className="booking-header">
          <button className="back-btn" onClick={() => navigate("/doctors")}>← All Doctors</button>
          <h1>Complete Your Consultation Booking</h1>
          <p>You are booking a session with <strong>{doctor?.name}</strong></p>
        </header>

        <div className="booking-content">
          {/* Doctor Summary Card */}
          <div className="doctor-summary-card">
            <div className="doctor-avatar">
              {doctor?.profilePicture ? (
                <img src={doctor.profilePicture} alt={doctor.name} />
              ) : (
                <span className="avatar-placeholder">
                  {doctor?.name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)}
                </span>
              )}
            </div>
            <div className="doctor-brief">
              <h3>{doctor?.name}</h3>
              <p className="spec">{doctor?.specialist}</p>
              <p className="location">📍 {doctor?.place}</p>
              <div className="fee">Consultation Fee: {formatFee(doctor?.fee)}</div>
            </div>
          </div>

          <form onSubmit={handleBooking} className="booking-form">
            {error && <div className="error-msg">❌ {error}</div>}

            <div className="form-section">
              <h3>Select Date & Time</h3>
              
              <div className="form-group">
                <label>Appointment Date *</label>
                <input
                  type="date"
                  min={getMinDate()}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  required
                  className="date-input"
                />
                <small>Select a date from tomorrow onwards</small>
              </div>

              <div className="form-group">
                <label>Appointment Time *</label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  required
                  className="time-input"
                />
                <small>Morning: 9 AM - 12 PM | Afternoon: 2 PM - 6 PM | Evening: 6 PM - 8 PM</small>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="booking-summary">
              <h3>Booking Summary</h3>
              <div className="summary-row">
                <span>Doctor Name</span>
                <span className="value">{doctor?.name}</span>
              </div>
              <div className="summary-row">
                <span>Specialization</span>
                <span className="value">{doctor?.specialist}</span>
              </div>
              <div className="summary-row">
                <span>Location</span>
                <span className="value">{doctor?.place}</span>
              </div>
              <div className="summary-row">
                <span>Session Type</span>
                <span className="value">Video Consultation</span>
              </div>
              <div className="summary-row">
                <span>Duration</span>
                <span className="value">30 Minutes</span>
              </div>
              {selectedDate && selectedTime && (
                <>
                  <div className="summary-row">
                    <span>Date</span>
                    <span className="value">
                      {new Date(`${selectedDate}T${selectedTime}`).toLocaleDateString("en-IN", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="summary-row">
                    <span>Time</span>
                    <span className="value">
                      {new Date(`${selectedDate}T${selectedTime}`).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </>
              )}
              <div className="summary-row total">
                <span>Total Amount</span>
                <span className="total-fee">{formatFee(doctor?.fee)}</span>
              </div>
            </div>

            <button type="submit" className="confirm-btn" disabled={booking || !selectedDate || !selectedTime}>
              {booking ? "Processing Booking..." : `Confirm Booking & Pay ${formatFee(doctor?.fee)}`}
            </button>
          </form>

          {/* Additional Info */}
          <div className="booking-info">
            <h3>Important Information</h3>
            <ul>
              <li>✓ Ensure you have a stable internet connection</li>
              <li>✓ Join 5 minutes before your appointment time</li>
              <li>✓ Keep your medical records ready</li>
              <li>✓ Payment will be processed after confirmation</li>
              <li>✓ You will receive a confirmation link on your email</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookConsultation;
