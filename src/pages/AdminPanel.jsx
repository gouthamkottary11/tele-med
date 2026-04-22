import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./AdminPanel.css";

const AdminPanel = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("doctors");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Doctor form state
  const [newDoctor, setNewDoctor] = useState({
    name: "", email: "", password: "", specialization: "", experienceYears: "", consultationFee: "", licenseNumber: ""
  });
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let endpoint = "/admin/users";
      if (activeTab === "doctors") endpoint = "/doctors"; // public list but we'll add delete
      if (activeTab === "consultations") endpoint = "/admin/consultations";
      
      const { data } = await API.get(endpoint);
      setData(data.data || []);
    } catch (err) {
      console.error("Fetch failed", err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");
    try {
      await API.post("/admin/doctors", newDoctor);
      setSuccessMsg("Doctor added successfully!");
      setNewDoctor({ name: "", email: "", password: "", specialization: "", experienceYears: "", consultationFee: "", licenseNumber: "" });
      fetchData(); // refresh list
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to add doctor");
    }
  };

  const handleDeleteDoctor = async (id) => {
    if (!window.confirm("Are you sure you want to delete this doctor?")) return;
    try {
      await API.delete(`/admin/doctors/${id}`);
      fetchData();
    } catch {
      alert("Delete failed");
    }
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-logo">AdminPanel</div>
        <nav className="admin-nav">
          <button className={activeTab === "doctors" ? "active" : ""} onClick={() => setActiveTab("doctors")}>Doctors</button>
          <button className={activeTab === "users" ? "active" : ""} onClick={() => setActiveTab("users")}>Users</button>
          <button className={activeTab === "consultations" ? "active" : ""} onClick={() => setActiveTab("consultations")}>Consultations</button>
        </nav>
        <button className="back-to-dash" onClick={() => navigate("/dashboard")}>← Dashboard</button>
      </aside>

      <main className="admin-content">
        <header className="admin-header">
          <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Management</h1>
        </header>

        {activeTab === "doctors" && (
          <section className="add-doctor-section card">
            <h3>Add New Doctor</h3>
            <form onSubmit={handleAddDoctor} className="admin-form">
              <div className="form-grid">
                <input type="text" placeholder="Full Name" value={newDoctor.name} onChange={(e) => setNewDoctor({...newDoctor, name: e.target.value})} required />
                <input type="email" placeholder="Email" value={newDoctor.email} onChange={(e) => setNewDoctor({...newDoctor, email: e.target.value})} required />
                <input type="password" placeholder="Password" value={newDoctor.password} onChange={(e) => setNewDoctor({...newDoctor, password: e.target.value})} required />
                <input type="text" placeholder="Specialization" value={newDoctor.specialization} onChange={(e) => setNewDoctor({...newDoctor, specialization: e.target.value})} required />
                <input type="number" placeholder="Exp Years" value={newDoctor.experienceYears} onChange={(e) => setNewDoctor({...newDoctor, experienceYears: e.target.value})} required />
                <input type="number" placeholder="Fee (INR)" value={newDoctor.consultationFee} onChange={(e) => setNewDoctor({...newDoctor, consultationFee: e.target.value})} required />
                <input type="text" placeholder="License No" value={newDoctor.licenseNumber} onChange={(e) => setNewDoctor({...newDoctor, licenseNumber: e.target.value})} required />
              </div>
              <button type="submit" className="admin-btn">Create Doctor Account</button>
              {formError && <p className="error-text">{formError}</p>}
              {successMsg && <p className="success-text">{successMsg}</p>}
            </form>
          </section>
        )}

        <div className="admin-table-container card">
          {loading ? <p>Loading data...</p> : (
            <table className="admin-table">
              <thead>
                <tr>
                  {activeTab === "doctors" && <><th>Name</th><th>Specialization</th><th>Fee</th><th>Actions</th></>}
                  {activeTab === "users" && <><th>Name</th><th>Email</th><th>Joined</th></>}
                  {activeTab === "consultations" && <><th>Patient</th><th>Doctor</th><th>Date</th></>}
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item._id}>
                    {activeTab === "doctors" && (
                      <>
                        <td>{item.name}</td>
                        <td>{item.specialization}</td>
                        <td>INR {Number(item.consultationFee || 0).toLocaleString("en-IN")}</td>
                        <td><button className="del-btn" onClick={() => handleDeleteDoctor(item._id)}>Delete</button></td>
                      </>
                    )}
                    {activeTab === "users" && (
                      <>
                        <td>{item.name}</td>
                        <td>{item.email}</td>
                        <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                      </>
                    )}
                    {activeTab === "consultations" && (
                      <>
                        <td>{item.user?.name}</td>
                        <td>{item.doctor?.name}</td>
                        <td>{new Date(item.scheduledAt).toLocaleString()}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminPanel;
