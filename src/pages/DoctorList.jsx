import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./DoctorList.css";

const DoctorList = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ city: "", specialization: "" });
  const [error, setError] = useState("");

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.city) params.append("city", filters.city);
      if (filters.specialization) params.append("specialization", filters.specialization);

      const { data } = await API.get(`/doctors?${params.toString()}`);
      setDoctors(data.data);
      setError("");
    } catch {
      setError("Failed to fetch doctors. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <div className="doctors-page">
      <div className="doctors-container">
        <header className="doctors-header">
          <button className="back-btn" onClick={() => navigate("/dashboard")}>← Back</button>
          <h1>Find a Specialist</h1>
          <p>Book a consultation with our verified medical experts.</p>
        </header>

        <section className="filters-section">
          <div className="filter-group">
            <label>Location (City)</label>
            <input
              type="text"
              name="city"
              placeholder="e.g. Mumbai"
              value={filters.city}
              onChange={handleFilterChange}
            />
          </div>
          <div className="filter-group">
            <label>Specialization</label>
            <select
              name="specialization"
              value={filters.specialization}
              onChange={handleFilterChange}
            >
              <option value="">All Specializations</option>
              <option value="General Physician">General Physician</option>
              <option value="Cardiologist">Cardiologist</option>
              <option value="Neurologist">Neurologist</option>
              <option value="Dermatologist">Dermatologist</option>
              <option value="Pediatrician">Pediatrician</option>
            </select>
          </div>
        </section>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Finding doctors...</p>
          </div>
        ) : error ? (
          <div className="error-box">{error}</div>
        ) : doctors.length === 0 ? (
          <div className="no-results">
            <span className="icon">🔍</span>
            <h3>No doctors found</h3>
            <p>Try adjusting your search filters.</p>
          </div>
        ) : (
          <div className="doctor-grid">
            {doctors.map((doctor) => (
              <div key={doctor._id} className="doctor-card animate-fade-in">
                <div className="doctor-card__main">
                  <div className="doctor-avatar">
                    {doctor.profilePicture ? (
                      <img src={doctor.profilePicture} alt={doctor.name} />
                    ) : (
                      <span className="avatar-placeholder">Dr</span>
                    )}
                  </div>
                  <div className="doctor-info">
                    <div className="badge-verified">Verified</div>
                    <h3>Dr. {doctor.name}</h3>
                    <p className="specialization">{doctor.specialization}</p>
                    <div className="rating">
                      <span className="star">⭐</span>
                      <strong>{doctor.rating.average.toFixed(1)}</strong>
                      <span className="count">({doctor.rating.totalReviews} reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="doctor-details">
                  <div className="detail-item">
                    <span className="label">Experience</span>
                    <span className="value">{doctor.experienceYears}+ Years</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Location</span>
                    <span className="value">{doctor.clinicDetails?.address?.city || "N/A"}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Consultation Fee</span>
                    <span className="value">₹{doctor.consultationFee}</span>
                  </div>
                </div>

                <button 
                  className="consult-btn"
                  onClick={() => navigate(`/book-consultation/${doctor._id}`)}
                >
                  Start Consultation
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorList;
