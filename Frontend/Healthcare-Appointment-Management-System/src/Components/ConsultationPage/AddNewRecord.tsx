import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Consultation, CreateConsultationPayload } from "../../api/types";
import { createConsultation } from "../../api/consultationService";
import styles from "./AddNewRecord.module.css";
import toast from "react-hot-toast";
import { useAuth } from "../../Context/AuthContext";
import { 
  X, 
  Stethoscope, 
  FileText, 
  Activity, 
  Clipboard,
  Pill,
  Calendar,
  Clock,
  AlertCircle,
  Plus,
  Trash2
} from "lucide-react";

export default function AddNewRecord() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const { appointmentId } = useAuth();
  const { activeSection, setActiveSection } = useAuth();

  // Common symptoms options
  const commonSymptoms = [
    "Fever", "Headache", "Cough", "Fatigue", "Nausea", "Dizziness",
    "Chest Pain", "Shortness of Breath", "Abdominal Pain", "Joint Pain",
    "Muscle Aches", "Sore Throat", "Runny Nose", "Sneezing", "Chills",
    "Loss of Appetite", "Weight Loss", "Insomnia", "Anxiety", "Depression",
    "Back Pain", "Neck Pain", "Rash", "Itching", "Swelling",
    "Vision Problems", "Hearing Loss", "Tinnitus", "Palpitations", "Hypertension"
  ];

  const [formData, setFormData] = useState({
    symptoms: "",
    bloodPressure: "",
    height: "",
    weight: "",
    description: "",
    notes: "",
  });

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState("");
  const [prescriptions, setPrescriptions] = useState([{
    medicineName: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: ""
  }]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSymptomToggle = (symptom: string) => {
    setSelectedSymptoms(prev => {
      const isSelected = prev.includes(symptom);
      if (isSelected) {
        return prev.filter(s => s !== symptom);
      } else {
        return [...prev, symptom];
      }
    });
  };

  const addCustomSymptom = () => {
    if (customSymptom.trim() && !selectedSymptoms.includes(customSymptom.trim())) {
      setSelectedSymptoms(prev => [...prev, customSymptom.trim()]);
      setCustomSymptom("");
    }
  };

  const removeSymptom = (symptom: string) => {
    setSelectedSymptoms(prev => prev.filter(s => s !== symptom));
  };

  const handlePrescriptionChange = (index: number, field: string, value: string) => {
    const updatedPrescriptions = [...prescriptions];
    updatedPrescriptions[index] = {
      ...updatedPrescriptions[index],
      [field]: value
    };
    setPrescriptions(updatedPrescriptions);
  };

  const addPrescription = () => {
    setPrescriptions(prev => [...prev, {
      medicineName: "",
      dosage: "",
      frequency: "",
      duration: "",
      instructions: ""
    }]);
  };

  const removePrescription = (index: number) => {
    if (prescriptions.length > 1) {
      setPrescriptions(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleClose = () => {
    setActiveSection(!activeSection);
    navigate("/dashboard/doctor");
  };

  const formatSymptomsForBackend = () => {
    const allSymptoms = [...selectedSymptoms];
    if (formData.symptoms.trim()) {
      allSymptoms.push(formData.symptoms.trim());
    }
    return allSymptoms.join(", ");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appointmentId) {
      toast.error("No appointment ID provided");
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedSymptoms = formatSymptomsForBackend();
      
      // Format prescriptions for notes
      const prescriptionNotes = prescriptions.map(pres => 
        `${pres.medicineName} - ${pres.dosage}, ${pres.frequency}, ${pres.duration}${pres.instructions ? `, ${pres.instructions}` : ''}`
      ).join('; ');

      const payload: CreateConsultationPayload = {
        symptoms: formattedSymptoms,
        bloodPressure: formData.bloodPressure,
        height: formData.height ? parseInt(formData.height) : undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        description: formData.description,
        notes: `${prescriptionNotes ? `\n\n${prescriptionNotes}\nadditional:\n${formData.notes}` : ''}`,
        status: "Completed",
      };

      const res = await createConsultation(appointmentId, payload);
      if (res.status) toast.success("Consultation saved successfully!");
      else toast.error("Failed to save consultation.");

      setActiveSection(!activeSection);
      handleClose();
      navigate("/dashboard/doctor");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to save consultation."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <div className={styles.titleSection}>
            <Stethoscope size={24} className={styles.titleIcon} />
            <h2 className={styles.modalTitle}>Clinical Consultation Notes</h2>
          </div>
          <button
            className={styles.closeButton}
            onClick={handleClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGrid}>
            {/* Symptoms Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <Activity size={18} />
                <h3 className={styles.sectionTitle}>Patient Symptoms</h3>
              </div>
              
              {/* Selected Symptoms Display */}
              {selectedSymptoms.length > 0 && (
                <div className={styles.selectedSymptoms}>
                  <h4 className={styles.selectedSymptomsTitle}>Selected Symptoms:</h4>
                  <div className={styles.symptomsTags}>
                    {selectedSymptoms.map(symptom => (
                      <span key={symptom} className={styles.symptomTag}>
                        {symptom}
                        <button
                          type="button"
                          onClick={() => removeSymptom(symptom)}
                          className={styles.removeTagButton}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Common Symptoms Grid */}
              <div className={styles.symptomsGrid}>
                {commonSymptoms.map(symptom => (
                  <label key={symptom} className={styles.symptomCheckbox}>
                    <input
                      type="checkbox"
                      checked={selectedSymptoms.includes(symptom)}
                      onChange={() => handleSymptomToggle(symptom)}
                      className={styles.checkboxInput}
                    />
                    <span className={styles.checkboxLabel}>{symptom}</span>
                  </label>
                ))}
              </div>

              {/* Custom Symptom Input */}
              <div className={styles.customSymptomSection}>
                <label className={styles.inputLabel}>Add Custom Symptom</label>
                <div className={styles.customInputGroup}>
                  <input
                    type="text"
                    value={customSymptom}
                    onChange={(e) => setCustomSymptom(e.target.value)}
                    placeholder="Enter additional symptoms..."
                    className={styles.input}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomSymptom();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addCustomSymptom}
                    className={styles.addButton}
                    disabled={!customSymptom.trim()}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Additional Symptoms Notes */}
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Additional Symptom Details</label>
                <textarea
                  rows={3}
                  name="symptoms"
                  placeholder="Describe symptom duration, severity, triggers, and other relevant details..."
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  className={styles.textarea}
                />
              </div>
            </div>

            {/* Vital Signs Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <Clipboard size={18} />
                <h3 className={styles.sectionTitle}>Vital Signs</h3>
              </div>
              <div className={styles.vitalsGrid}>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Blood Pressure</label>
                  <input
                    type="text"
                    name="bloodPressure"
                    placeholder="120/80 mmHg"
                    value={formData.bloodPressure}
                    onChange={handleInputChange}
                    className={styles.input}
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Height</label>
                  <div className={styles.inputWithUnit}>
                    <input
                      type="text"
                      name="height"
                      placeholder="175"
                      value={formData.height}
                      onChange={handleInputChange}
                      className={styles.input}
                    />
                    <span className={styles.unit}>cm</span>
                  </div>
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Weight</label>
                  <div className={styles.inputWithUnit}>
                    <input
                      type="text"
                      name="weight"
                      placeholder="70"
                      value={formData.weight}
                      onChange={handleInputChange}
                      className={styles.input}
                    />
                    <span className={styles.unit}>kg</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clinical Assessment */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <FileText size={18} />
                <h3 className={styles.sectionTitle}>Clinical Assessment</h3>
              </div>
              <textarea
                name="description"
                rows={3}
                placeholder="Enter diagnosis, observations, clinical findings, and assessment notes..."
                value={formData.description}
                onChange={handleInputChange}
                className={styles.textarea}
              />
            </div>

            {/* Treatment & Prescription Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <Pill size={18} />
                <h3 className={styles.sectionTitle}>
                  Treatment & Prescription
                </h3>
              </div>

              {/* Prescriptions List */}
              {prescriptions.map((prescription, index) => (
                <div key={index} className={styles.prescriptionCard}>
                  <div className={styles.prescriptionHeader}>
                    <h4 className={styles.prescriptionTitle}>
                      Prescription #{index + 1}
                    </h4>
                    {prescriptions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePrescription(index)}
                        className={styles.removePrescriptionButton}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  
                  <div className={styles.prescriptionGrid}>
                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>
                        <Pill size={14} />
                        Medicine Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Amoxicillin 500mg"
                        value={prescription.medicineName}
                        onChange={(e) => handlePrescriptionChange(index, 'medicineName', e.target.value)}
                        className={styles.input}
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>
                        <AlertCircle size={14} />
                        Dosage
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., 1 tablet"
                        value={prescription.dosage}
                        onChange={(e) => handlePrescriptionChange(index, 'dosage', e.target.value)}
                        className={styles.input}
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>
                        <Clock size={14} />
                        Frequency
                      </label>
                      <select
                        value={prescription.frequency}
                        onChange={(e) => handlePrescriptionChange(index, 'frequency', e.target.value)}
                        className={styles.select}
                      >
                        <option value="">Select frequency</option>
                        <option value="Once daily">Once daily</option>
                        <option value="Twice daily">Twice daily</option>
                        <option value="Three times daily">Three times daily</option>
                        <option value="Four times daily">Four times daily</option>
                        <option value="Every 6 hours">Every 6 hours</option>
                        <option value="Every 8 hours">Every 8 hours</option>
                        <option value="Every 12 hours">Every 12 hours</option>
                        <option value="As needed">As needed</option>
                        <option value="Before meals">Before meals</option>
                        <option value="After meals">After meals</option>
                      </select>
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>
                        <Calendar size={14} />
                        Duration
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., 7 days, 2 weeks, 1 month"
                        value={prescription.duration}
                        onChange={(e) => handlePrescriptionChange(index, 'duration', e.target.value)}
                        className={styles.input}
                      />
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>
                        Special Instructions
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Take with food, Avoid alcohol"
                        value={prescription.instructions}
                        onChange={(e) => handlePrescriptionChange(index, 'instructions', e.target.value)}
                        className={styles.input}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {/* Add Prescription Button */}
              <button
                type="button"
                onClick={addPrescription}
                className={styles.addPrescriptionButton}
              >
                <Plus size={16} />
                Add Another Prescription
              </button>

              {/* General Treatment Notes */}
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>
                  Treatment Plan & Instructions
                </label>
                <textarea
                  rows={4}
                  name="notes"
                  placeholder="Additional treatment recommendations, lifestyle advice, follow-up schedule, referral notes..."
                  value={formData.notes}
                  onChange={handleInputChange}
                  className={styles.textarea}
                />
              </div>
            </div>
          </div>

          <div className={styles.buttonGroup}>
            <button
              type="button"
              onClick={handleClose}
              className={styles.cancelButton}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className={styles.spinner}></div>
                  Saving...
                </>
              ) : (
                "Save Consultation"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}