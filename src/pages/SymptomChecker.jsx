import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import ChatBot from "../components/ChatBot"; // New: Interactive Followup
import "./Symptoms.css";

const SymptomChecker = () => {

  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Input, 2: Loading, 3: Result
  const [symptoms, setSymptoms] = useState([{ name: "", severity: "mild", duration: { value: 1, unit: "days" } }]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const addSymptom = () => {
    setSymptoms([...symptoms, { name: "", severity: "mild", duration: { value: 1, unit: "days" } }]);
  };

  const removeSymptom = (index) => {
    if (symptoms.length > 1) {
      setSymptoms(symptoms.filter((_, i) => i !== index));
    }
  };

  const updateSymptom = (index, field, value) => {
    const newSymptoms = [...symptoms];
    if (field.includes(".")) {
      const [parent, child] = field.split(".");
      newSymptoms[index][parent][child] = value;
    } else {
      newSymptoms[index][field] = value;
    }
    setSymptoms(newSymptoms);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (symptoms.some(s => !s.name.trim())) {
      setError("Please fill in all symptom names.");
      return;
    }
    
    setError("");
    setStep(2); // Show artificial loading

    try {
      const { data } = await API.post("/symptoms/analyze", { symptoms });
      setResult(data.data);
      // Wait a bit to make the AI analysis feel "real"
      setTimeout(() => {
        setStep(3);
      }, 2000);
    } catch {
      setError("Analysis failed. Please try again.");
      setStep(1);
    }
  };

  const handleFindSpecialist = () => {
    const params = new URLSearchParams({
      specialization: result.recommendedSpecialist,
    });

    if (result._id) {
      params.set("symptomHistoryId", result._id);
    }

    navigate(`/doctors?${params.toString()}`);
  };

  return (
    <div className="symptom-page">
      <div className="symptom-container">
        {step === 1 && (
          <div className="symptom-card animate-fade-in">
            <header className="symptom-header">
              <button className="back-btn" onClick={() => navigate("/dashboard")}>← Back</button>
              <h1>AI Symptom Checker</h1>
              <p>Describe what you&apos;re feeling, and our AI will assist you.</p>
            </header>

            <form onSubmit={handleAnalyze} className="symptom-form">
              {error && <div className="error-msg">{error}</div>}
              
              <div className="symptom-list">
                {symptoms.map((s, index) => (
                  <div key={index} className="symptom-item">
                    <div className="field-group">
                      <label>Symptom Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Headache, Dry cough" 
                        value={s.name}
                        onChange={(e) => updateSymptom(index, "name", e.target.value)}
                        required
                      />
                    </div>

                    <div className="field-row">
                      <div className="field-group">
                        <label>Severity</label>
                        <select 
                          value={s.severity}
                          onChange={(e) => updateSymptom(index, "severity", e.target.value)}
                        >
                          <option value="mild">Mild</option>
                          <option value="moderate">Moderate</option>
                          <option value="severe">Severe</option>
                        </select>
                      </div>

                      <div className="field-group">
                        <label>Duration</label>
                        <div className="duration-input">
                          <input 
                            type="number" 
                            min="1" 
                            value={s.duration.value}
                            onChange={(e) => updateSymptom(index, "duration.value", parseInt(e.target.value))}
                          />
                          <select 
                            value={s.duration.unit}
                            onChange={(e) => updateSymptom(index, "duration.unit", e.target.value)}
                          >
                            <option value="hours">Hrs</option>
                            <option value="days">Days</option>
                            <option value="weeks">Weeks</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {symptoms.length > 1 && (
                      <button type="button" className="remove-btn" onClick={() => removeSymptom(index)}>Remove</button>
                    )}
                  </div>
                ))}
              </div>

              <button type="button" className="add-btn" onClick={addSymptom}>+ Add Another Symptom</button>
              
              <button type="submit" className="analyze-btn">
                Run AI Analysis
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="analysis-loading animate-fade-in">
            <div className="ai-brain-icon">🧠</div>
            <div className="loading-bar-container">
              <div className="loading-bar"></div>
            </div>
            <h2>Analyzing your symptoms...</h2>
            <p>Comparing your symptoms with 10,000+ medical scenarios.</p>
          </div>
        )}

        {step === 3 && result && (
          <div className="result-card animate-fade-in">
            <header className="result-header">
              <h1>Analysis Results</h1>
              <div className={`urgency-badge ${result.urgencyLevel.toLowerCase()}`}>
                {result.urgencyLevel.toUpperCase()} URGENCY
              </div>
            </header>

            {result.isFallback && (
              <div className="fallback-notice">
                ⚠️ <strong>AI service is temporarily unavailable.</strong> This assessment was generated using our rule-based system and may be less detailed than usual. Please consult a doctor for a full evaluation.
              </div>
            )}

            <div className="result-content">
              <section className="main-condition">
                <h3>Analysis Results</h3>
                <div className="result-grid">
                  <div className="condition-card highlight">
                    <span className="label">Possible Condition</span>
                    <h4>{result.possibleCondition}</h4>
                    <p>Based on symptoms reported</p>
                  </div>
                  <div className="condition-card specialist">
                    <span className="label">Recommended Specialist</span>
                    <h4>{result.recommendedSpecialist}</h4>
                    <p>Choose a doctor, review their fee, and book a consultation.</p>
                    <button className="book-btn" onClick={handleFindSpecialist}>
                      Book {result.recommendedSpecialist} Consultation
                    </button>
                  </div>
                </div>
              </section>

              <section className="advice-section">
                <h3>Guidance & Advice</h3>
                <div className="advice-box font-medium italic">
                  <p>{result.advice}</p>
                </div>
              </section>

              <div className="ai-disclaimer">
                <strong>Disclaimer:</strong> {result.isFallback ? "This is a rule-based assessment, not an AI or medical diagnosis." : "This is an AI-generated assessment."} If symptoms are severe, please seek immediate medical attention.
              </div>

              {/* Follow-up ChatBot */}
              <ChatBot symptomHistoryId={result._id} />

              <button className="done-btn" onClick={() => navigate("/dashboard")}>Back to Dashboard</button>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SymptomChecker;
