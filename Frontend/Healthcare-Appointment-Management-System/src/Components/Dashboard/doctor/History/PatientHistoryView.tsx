import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { User, Calendar, Stethoscope, ArrowLeft, Clock, MapPin, Phone, Mail, Droplets } from 'lucide-react';
import type { Consultation, PatientHistory } from '../../../../api/types';
import { getPatientHistory } from '../../../../api/doctorService';

interface PatientHistoryViewProps {
  patientId: number;
  onBack: () => void;
}

const PatientHistoryView: React.FC<PatientHistoryViewProps> = ({ patientId, onBack }) => {
  const [history, setHistory] = useState<PatientHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'timeline' | 'appointments' | 'consultations'>('timeline');

  useEffect(() => {
    const fetchHistory = async () => {
      if (!patientId) return;
      setLoading(true);
      try {
        const data = await getPatientHistory(patientId);
        setHistory(data);
      } catch (error) {
        toast.error("Failed to fetch patient history.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [patientId]);

  if (loading) {
    return (
      <div className="history-view-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading patient history...</p>
        </div>
      </div>
    );
  }

  if (!history) {
    return (
      <div className="history-view-container">
        <div className="empty-state">
          <User size={48} />
          <h3>No history found</h3>
          <p>No medical history available for this patient.</p>
          <button className="back-button" onClick={onBack}>
            <ArrowLeft size={16} /> Back to Patient List
          </button>
        </div>
      </div>
    );
  }

  const { patientProfile, appointments, consultations } = history;

  // Combine and sort all events by date (newest first)
  const timelineEvents = [
    ...appointments.map(a => ({ ...a, type: 'appointment', id: `appointment-${a.appointmentId}` })),
    ...consultations.map(c => ({ ...c, type: 'consultation', id: `consultation-${c.consultationId}` }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return '#10b981';
      case 'waiting': return '#f59e0b';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const formatTimeSlot = (timeSlot: string) => {
    return timeSlot.replace('-', ' - ');
  };

  return (
    <div className="history-view-container">
      {/* Header with Back Button */}
      <div className="history-header">
        <button className="back-button" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Patient List
        </button>
        <h1>Patient Medical History</h1>
      </div>

      {/* Patient Profile Card */}
      <div className="patient-profile-card">
        <div className="profile-header">
          <div className="avatar">
            <User size={32} />
          </div>
          <div className="profile-info">
            <h2>{patientProfile.name}</h2>
            <div className="profile-details">
              <span className="detail-item">
                <User size={14} />
                {patientProfile.age} years • {patientProfile.gender}
              </span>
              <span className="detail-item">
                <Droplets size={14} />
                Blood Group: {patientProfile.bloodGroup}
              </span>
              <span className="detail-item">
                <Phone size={14} />
                {patientProfile.phoneNumber}
              </span>
              <span className="detail-item">
                <Mail size={14} />
                {patientProfile.email}
              </span>
              <span className="detail-item">
                <MapPin size={14} />
                {patientProfile.address}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-value">{appointments.length}</div>
          <div className="stat-label">Total Appointments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {appointments.filter(a => a.status === 'Completed').length}
          </div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{consultations.length}</div>
          <div className="stat-label">Consultations</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {new Set([...appointments.map(a => a.date), ...consultations.map(c => c.date)]).size}
          </div>
          <div className="stat-label">Visits</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="history-tabs">
        <button 
          className={`tab-button ${activeTab === 'timeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('timeline')}
        >
          Timeline View
        </button>
        <button 
          className={`tab-button ${activeTab === 'appointments' ? 'active' : ''}`}
          onClick={() => setActiveTab('appointments')}
        >
          Appointments ({appointments.length})
        </button>
        <button 
          className={`tab-button ${activeTab === 'consultations' ? 'active' : ''}`}
          onClick={() => setActiveTab('consultations')}
        >
          Consultations ({consultations.length})
        </button>
      </div>

      {/* Content Area */}
      <div className="history-content">
        {activeTab === 'timeline' && (
          <div className="timeline-view">
            <h3 className='time-line__heading'>Medical Timeline</h3>
            <div className="timeline">
              {timelineEvents.map((event, index) => (
                <div key={event.id} className="timeline-item">
                  <div className="timeline-marker">
                    <div className="timeline-icon">
                      {event.type === 'appointment' ? <Calendar size={16} /> : <Stethoscope size={16} />}
                    </div>
                    {index !== timelineEvents.length - 1 && <div className="timeline-line"></div>}
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <span className="timeline-date">
                        {new Date(event.date).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </span>
                      <span 
                        className="event-type-badge"
                        style={{ 
                          backgroundColor: event.type === 'appointment' ? '#3b82f6' : '#10b981' 
                        }}
                      >
                        {event.type === 'appointment' ? 'Appointment' : 'Consultation'}
                      </span>
                    </div>
                    
                    {event.type === 'appointment' && (
                      <div className="appointment-event">
                        <div className="event-header">
                          <h4>
                            Appointment with {
                              // Safely access doctorName for appointment events
                              'doctorName' in event
                                ? event.doctorName
                                : event.doctor && event.doctor.name
                                  ? event.doctor.name
                                  : 'Doctor'
                            }
                          </h4>
                          <span 
                            className="status-badge"
                            style={{ backgroundColor: getStatusColor(event.status) }}
                          >
                            {event.status}
                          </span>
                        </div>
                        <div className="event-details">
                          <p><Clock size={14} /> {formatTimeSlot(event.timeSlot)}</p>
                          <p><strong>Reason:</strong> {event.reason}</p>
                        </div>
                      </div>
                    )}
                    
                    {event.type === 'consultation' && (
                      <div className="consultation-event">
                        <div className="event-header">
                          <h4>Medical Consultation</h4>
                          <span className="status-badge" style={{ backgroundColor: '#10b981' }}>
                            Completed
                          </span>
                        </div>
                        <div className="consultation-details">
                          <div className="vitals">
                            <span>BP: {event.bloodPressure}</span>
                            <span>Height: {event.height}cm</span>
                            <span>Weight: {event.weight}kg</span>
                          </div>
                          <p><strong>Symptoms:</strong> {event.symptoms}</p>
                          <p><strong>Diagnosis:</strong> {event.description}</p>
                          {event.notes && <p><strong>Notes:</strong> {event.notes}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="appointments-view">
            <h3>Appointment History</h3>
            <div className="appointments-list">
              {appointments.map(appointment => (
                <div key={appointment.appointmentId} className="appointment-card">
                  <div className="appointment-header">
                    <div>
                      <h4>{appointment.doctorName}</h4>
                      <p>{new Date(appointment.date).toLocaleDateString()} • {formatTimeSlot(appointment.timeSlot)}</p>
                    </div>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(appointment.status) }}
                    >
                      {appointment.status}
                    </span>
                  </div>
                  <p className="appointment-reason">{appointment.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'consultations' && (
          <div className="consultations-view">
            <h3>Consultation Records</h3>
            <div className="consultations-list">
              {consultations.map(consultation => (
                <div key={consultation.consultationId} className="consultation-card">
                  <div className="consultation-header">
                    <h4>Consultation on {new Date(consultation.date).toLocaleDateString()}</h4>
                    <span className="status-badge" style={{ backgroundColor: '#10b981' }}>
                      Completed
                    </span>
                  </div>
                  <div className="consultation-content">
                    <div className="vitals-section">
                      <h5>Vital Signs</h5>
                      <div className="vitals-grid">
                        <span>Blood Pressure: {consultation.bloodPressure}</span>
                        <span>Height: {consultation.height}cm</span>
                        <span>Weight: {consultation.weight}kg</span>
                      </div>
                    </div>
                    <div className="symptoms-section">
                      <h5>Symptoms</h5>
                      <p>{consultation.symptoms}</p>
                    </div>
                    <div className="diagnosis-section">
                      <h5>Diagnosis</h5>
                      <p>{consultation.description}</p>
                    </div>
                    {consultation.notes && (
                      <div className="notes-section">
                        <h5>Doctor's Notes</h5>
                        <p>{consultation.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientHistoryView;