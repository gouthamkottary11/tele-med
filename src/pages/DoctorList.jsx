import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../api/axios";
import { searchDoctors, getUniquePlaces, getUniqueSpecialists } from "../data/doctorsData";
import "./DoctorList.css";

const DoctorList = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedSpecialist = searchParams.get("specialization") || "";
  const symptomHistoryId = searchParams.get("symptomHistoryId") || "";
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ place: "", specialist: requestedSpecialist });
  const [error, setError] = useState("");
  const [useLocalData, setUseLocalData] = useState(true); // Toggle between local and API data

  // Memoized search results
  const filteredDoctors = useMemo(() => {
    return searchDoctors(filters.place, filters.specialist);
  }, [filters]);

  const fetchDoctors = useCallback(async () => {
    if (useLocalData) {
      // Use local data (instant results)
      setDoctors(filteredDoctors);
      setError("");
      return;
    }

    // Fallback to API if needed
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.place) params.append("city", filters.place);
      if (filters.specialist) params.append("specialization", filters.specialist);

      const { data } = await API.get(`/doctors?${params.toString()}`);
      setDoctors(data.data);
      setError("");
    } catch {
      setError("Failed to fetch doctors. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [filters, useLocalData, filteredDoctors]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const formatFee = (amount) => {
    const numericAmount = Number(amount) || 0;
    return `INR ${numericAmount.toLocaleString("en-IN")}`;
  };

  const handleBookConsultation = (doctor) => {
    const params = new URLSearchParams();
    if (symptomHistoryId) {
      params.set("symptomHistoryId", symptomHistoryId);
    }

    const query = params.toString();
    navigate(`/book-consultation/${doctor.name}${query ? `?${query}` : ""}`, {
      state: { doctor },
    });
  };

  return (
    <div className="doctors-page">
      <div className="doctors-container">
        <header className="doctors-header">
          <button className="back-btn" onClick={() => navigate("/dashboard")}>Back</button>
          <h1>Book a Specialist Consultation</h1>
          <p>Choose a verified doctor and confirm the consultation amount before booking.</p>
        </header>

        {requestedSpecialist && (
          <div className="recommended-specialist-banner">
            <span>Recommended specialist</span>
            <strong>{requestedSpecialist}</strong>
          </div>
        )}

        <section className="filters-section">
          <div className="filter-group">
            <label>Location (Place)</label>
            <select
              name="place"
              value={filters.place}
              onChange={handleFilterChange}
            >
              <option value="">All Places</option>
              {getUniquePlaces().map((place) => (
                <option key={place} value={place}>
                  {place}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Specialization</label>
            <select
              name="specialist"
              value={filters.specialist}
              onChange={handleFilterChange}
            >
              <option value="">All Specialists</option>
              {getUniqueSpecialists().map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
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
            <span className="icon">Search</span>
            <h3>No doctors found</h3>
            <p>Try adjusting your search filters.</p>
          </div>
        ) : (
          <div className="doctor-grid">
            {doctors.map((doctor, index) => (
              <div key={`${doctor.name}-${index}`} className="doctor-card animate-fade-in">
                <div className="doctor-card__main">
                  <div className="doctor-avatar">
                    {doctor.profilePicture ? (
                      <img src={doctor.profilePicture} alt={doctor.name} />
                    ) : (
                      <span className="avatar-placeholder">
                        {doctor.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .substring(0, 2)}
                      </span>
                    )}
                  </div>
                  <div className="doctor-info">
                    <div className="badge-verified">Verified</div>
                    <h3>{doctor.name}</h3>
                    <p className="specialization">{doctor.specialist}</p>
                    <div className="rating">
                      <span className="star">★</span>
                      <strong>4.8</strong>
                      <span className="count">(127 reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="doctor-details">
                  <div className="detail-item">
                    <span className="label">Specialization</span>
                    <span className="value">{doctor.specialist}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Location</span>
                    <span className="value">{doctor.place}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Consultation Fee</span>
                    <span className="value fee-value">{formatFee(doctor.fee)}</span>
                  </div>
                </div>

                <div className="doctor-payment-row">
                  <span>Consultation Fee</span>
                  <strong>{formatFee(doctor.fee)}</strong>
                </div>

                <button
                  className="consult-btn"
                  onClick={() => handleBookConsultation(doctor)}
                >
                  Book Consultation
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
