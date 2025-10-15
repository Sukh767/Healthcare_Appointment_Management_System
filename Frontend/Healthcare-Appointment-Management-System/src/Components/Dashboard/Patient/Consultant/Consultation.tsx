import React, { useState, useEffect, useCallback } from "react";
import {
  ClipboardList,
  Calendar,
  Thermometer,
  Weight,
  Ruler,
  Info,
  ChevronDown,
  ChevronUp,
  Stethoscope,
  FileText,
  AlertCircle,
  Pill,
  RefreshCcw,
} from "lucide-react";
import { useAuth } from "../../../../Context/AuthContext";
import toast from "react-hot-toast";
import { getMyConsultations } from "../../../../api/consultationService";
import "./Consultations.css";
import type { Consultation } from "../../../../api/types";

const Consultations: React.FC = () => {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedConsultations, setExpandedConsultations] = useState<Set<number>>(new Set());

  // --- Data Fetching ---
  const fetchConsultations = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getMyConsultations();
      console.log(data);
      setConsultations(data);
    } catch (err) {
      console.error("Failed to fetch data", err);
      toast.error("Could not load consultation history.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchConsultations();
  }, [fetchConsultations]);

  // --- UI Handlers ---
  const toggleConsultation = (consultationId: number) => {
    setExpandedConsultations(prev => {
      const newSet = new Set(prev);
      if (newSet.has(consultationId)) {
        newSet.delete(consultationId);
      } else {
        newSet.add(consultationId);
      }
      return newSet;
    });
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  const calculateBMI = (weight: number, height: number) => {
    if (height === 0) return "N/A";
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getBMICategory = (bmi: string) => {
    const bmiValue = parseFloat(bmi);
    if (isNaN(bmiValue)) return { category: "Unknown", color: "var(--hc-gray-text)" };
    if (bmiValue < 18.5) return { category: "Underweight", color: "var(--hc-orange)" };
    if (bmiValue < 25) return { category: "Normal", color: "var(--hc-success)" };
    if (bmiValue < 30) return { category: "Overweight", color: "var(--hc-orange)" };
    return { category: "Obese", color: "var(--hc-alert)" };
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return <FileText size={14} />;
      case 'followup_needed':
        return <AlertCircle size={14} />;
      default:
        return <Stethoscope size={14} />;
    }
  };

  if (loading) {
    return (
      <div className="consultations-card">
        <div className="consultations-loading">
          <div className="loading-spinner"></div>
          Loading consultation history...
        </div>
      </div>
    );
  }

  return (
    <div className="consultations-card">
      <div className="consultations-header">
        <div className="consultations-title">
          <ClipboardList size={20} />
          <h3>Consultation History</h3>
        </div>
        
        <div className="consultations-count">
          {consultations.length} consultation{consultations.length !== 1 ? 's' : ''}
        </div>

        <button className="refresh-btn" onClick={fetchConsultations} title="Refresh Availability">
          <RefreshCcw size={16} />
        </button>
      </div>

      <div className="consultations-list">
        {consultations.length === 0 ? (
          <div className="empty-state">
            <FileText size={32} />
            <p>No consultation history found.</p>
            <span>Your consultations will appear here after your visits.</span>
          </div>
        ) : (
          consultations.map((consultation) => {
            const isExpanded = expandedConsultations.has(consultation.consultationId);
            const bmi = calculateBMI(consultation.weight, consultation.height);
            const bmiCategory = getBMICategory(bmi);

            return (
              <div
                key={consultation.consultationId}
                className={`consultation-item ${isExpanded ? 'expanded' : ''}`}
              >
                {/* Consultation Header - Always Visible */}
                <div
                  className="consultation-header"
                  onClick={() => toggleConsultation(consultation.consultationId)}
                >
                  <div className="consultation-main-info">
                    <div className="consultation-date">
                      <Calendar size={16} />
                      {formatDate(consultation.date)}
                    </div>
                    <div className="consultation-summary">
                      <span className="symptoms-preview">
                        {consultation.symptoms.substring(0, 60)}
                        {consultation.symptoms.length > 60 && "..."}
                      </span>
                    </div>
                  </div>
                  
                  <div className="consultation-actions">
                    <div
                      className={`consultation-status ${consultation.status.toLowerCase()}`}
                    >
                      {getStatusIcon(consultation.status)}
                      <span>{consultation.status.replace('_', ' ')}</span>
                    </div>
                    <div className="expand-icon">
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </div>
                </div>

                {/* Expandable Content */}
                {isExpanded && (
                  <div className="consultation-details">
                    {/* Vitals Section */}
                    <div className="details-section">
                      <h4 className="section-title">
                        <Thermometer size={16} />
                        Vital Signs
                      </h4>
                      <div className="vitals-grid">
                        <div className="vital-item">
                          <div className="vital-label">
                            Blood Pressure
                            <div className="tooltip">
                              <Info size={12} />
                              <span className="tooltip-text">
                                Systolic/Diastolic pressure in mmHg
                              </span>
                            </div>
                          </div>
                          <span className="vital-value">
                            {consultation.bloodPressure || 'Not recorded'}
                          </span>
                        </div>
                        
                        <div className="vital-item">
                          <div className="vital-label">
                            Height
                            <div className="tooltip">
                              <Info size={12} />
                              <span className="tooltip-text">
                                Patient height in centimeters
                              </span>
                            </div>
                          </div>
                          <span className="vital-value">
                            {consultation.height} cm
                          </span>
                        </div>
                        
                        <div className="vital-item">
                          <div className="vital-label">
                            Weight
                            <div className="tooltip">
                              <Info size={12} />
                              <span className="tooltip-text">
                                Patient weight in kilograms
                              </span>
                            </div>
                          </div>
                          <span className="vital-value">
                            {consultation.weight} kg
                          </span>
                        </div>
                        
                        <div className="vital-item">
                          <div className="vital-label">
                            BMI
                            <div className="tooltip">
                              <Info size={12} />
                              <span className="tooltip-text">
                                Body Mass Index - {bmiCategory.category}
                              </span>
                            </div>
                          </div>
                          <span 
                            className="vital-value bmi-value"
                            style={{ color: bmiCategory.color }}
                          >
                            {bmi}
                            <span className="bmi-category">({bmiCategory.category})</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Symptoms Section */}
                    <div className="details-section">
                      <h4 className="section-title">
                        <AlertCircle size={16} />
                        Symptoms Reported
                      </h4>
                      <div className="section-content">
                        <p>{consultation.symptoms}</p>
                      </div>
                    </div>

                    {/* Diagnosis Section */}
                    <div className="details-section">
                      <h4 className="section-title">
                        <Stethoscope size={16} />
                        Doctor's Diagnosis
                        {/* Tooltip for diagnosis information */}
                        <div className="tooltip">
                          <Info size={12} />
                          <span className="tooltip-text">
                            Professional assessment and diagnosis based on examination
                          </span>
                        </div>
                      </h4>
                      <div className="section-content">
                        <p>{consultation.description}</p>
                      </div>
                    </div>

                    {/* Additional Notes */}
                    {consultation.notes && (
                      <div className="details-section">
                        <h4 className="section-title">
                          <FileText size={16} />
                          Prescription Notes
                          {/* Tooltip for notes */}
                          <div className="tooltip">
                            <Info size={12} />
                            <span className="tooltip-text">
                              Additional observations and recommendations from the doctor
                            </span>
                          </div>
                        </h4>
                        <div className="section-content">
                          <p>{consultation.notes}</p>
                        </div>
                      </div>
                    )}

                    {/* Prescription Information Comment */}
                    {/* {!consultation.prescription && (
                      <div className="info-note">
                        <Pill size={14} />
                        <span>No prescription was provided for this consultation.</span>
                      </div>
                    )} */}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Consultations;