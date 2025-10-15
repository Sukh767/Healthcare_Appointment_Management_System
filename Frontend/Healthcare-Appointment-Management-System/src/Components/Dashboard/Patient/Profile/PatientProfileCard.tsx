import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../../Context/AuthContext';
import './Profile.css';
import type { PatientProfile, UpdatePatientProfilePayload } from '../../../../api/types';
import { getMyPatientProfile, updateMyPatientProfile } from '../../../../api/patientService';
import assetsData from '../../../../assets/assetsData';
import { Mail, Phone, MapPin, Edit2, Save, X, Lock, User } from 'lucide-react';

const PatientProfileCard: React.FC = () => {
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [showChangePassword, setShowChangePassword] = useState<boolean>(false);
  const [formData, setFormData] = useState<UpdatePatientProfilePayload | null>(null);
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [updateLoading, setUpdateLoading] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<boolean>(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchPatient = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        const data = await getMyPatientProfile();
        setPatient(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Failed to fetch patient data');
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [user]);

  const handleEditClick = () => {
    if (patient) {
      setFormData({
        name: patient.name,
        age: patient.age,
        bloodGroup: patient.bloodGroup,
        phoneNumber: patient.phoneNumber,
        address: patient.address,
        gender: patient.gender,
      });
      setEditMode(true);
      setShowChangePassword(false);
    }
  };

  const handleChangePasswordClick = () => {
    setShowChangePassword(true);
    setEditMode(false);
    setPasswordData({
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'number' ? parseInt(value, 10) : value;
    
    setFormData(prev => prev ? { ...prev, [name]: finalValue } : null);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdate = async () => {
    if (!formData) return;
    
    setUpdateLoading(true);
    try {
      const updatedPatient = await updateMyPatientProfile(formData);
      setPatient(updatedPatient);
      setEditMode(false);
      toast.success("Profile updated successfully!");
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update profile');
      toast.error("Failed to update profile.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    setPasswordError(null);
    setPasswordSuccess(false);

    // Validation
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords don't match");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long");
      return;
    }

    try {
      console.log("password changes request implement soon...", passwordData)
      setPasswordSuccess(true);
      setPasswordData({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      toast.success("Password changed successfully!");
      setTimeout(() => {
        setShowChangePassword(false);
      }, 2000);
    } catch (err: any) {
      setPasswordError(err?.response?.data?.message || 'Failed to change password');
      toast.error("Failed to change password.");
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading Profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-error">
        <div className="error-icon">⚠️</div>
        <p>{error}</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="profile-error">
        <div className="error-icon">❌</div>
        <p>No patient data found.</p>
      </div>
    );
  }

  return (
    <div className="profile-card">
      {/* Header Section */}
      <div className="profile-header">
        <div className="profile-avatar">
          <img
            src={assetsData.profile}
            alt={`${patient.name}'s profile`}
            className="profile-image"
          />
          {!editMode && !showChangePassword && (
            <button 
              className="edit-profile-btn"
              onClick={handleEditClick}
              title="Edit Profile"
            >
              <Edit2 size={14} />
            </button>
          )}
        </div>
        
        <div className="profile-info">
          {editMode && formData ? (
            <>
              <input
                name="name"
                value={formData.name || ''}
                onChange={handleInputChange}
                className="profile-name-input"
                placeholder="Full Name"
              />
              <div className="profile-meta-edit">
                <input
                  name="age"
                  value={formData.age || ''}
                  onChange={handleInputChange}
                  className="meta-input"
                  type="number"
                  placeholder="Age"
                />
                <select
                  name="gender"
                  value={formData.gender || ''}
                  onChange={handleInputChange}
                  className="meta-input"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  name="bloodGroup"
                  value={formData.bloodGroup || ''}
                  onChange={handleInputChange}
                  className="meta-input"
                  placeholder="Blood Group"
                />
              </div>
            </>
          ) : showChangePassword ? (
            <>
              <h2 className="profile-title">Change Password</h2>
              <p className="profile-subtitle">Update your account password</p>
            </>
          ) : (
            <>
              <h2 className="profile-name">{patient.name}</h2>
              <div className="profile-meta">
                <span className="meta-item">{patient.age} years</span>
                <span className="meta-divider">•</span>
                <span className="meta-item">{patient.gender}</span>
                <span className="meta-divider">•</span>
                <span className="meta-item">{patient.bloodGroup}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Contact Information Section */}
      {showChangePassword ? (
        <div className="password-section">
          <div className="input-group">
            <Lock size={16} className="input-icon" />
            <input
              type="password"
              name="oldPassword"
              value={passwordData.oldPassword}
              onChange={handlePasswordChange}
              className="password-input"
              placeholder="Current Password"
            />
          </div>
          <div className="input-group">
            <Lock size={16} className="input-icon" />
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              className="password-input"
              placeholder="New Password"
            />
          </div>
          <div className="input-group">
            <Lock size={16} className="input-icon" />
            <input
              type="password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              className="password-input"
              placeholder="Confirm New Password"
            />
          </div>
          
          {passwordError && (
            <div className="error-message">
              {passwordError}
            </div>
          )}
          
          {passwordSuccess && (
            <div className="success-message">
              Password changed successfully!
            </div>
          )}
        </div>
      ) : (
        <div className="contact-section">
          {/* Email - Always Read-only */}
          <div className="contact-item">
            <div className="contact-icon">
              <Mail size={16} />
            </div>
            <div className="contact-content">
              <span className="contact-label">Email</span>
              <span className="contact-value email-value">{patient.email}</span>
            </div>
          </div>

          {/* Phone Number */}
          <div className="contact-item">
            <div className="contact-icon">
              <Phone size={16} />
            </div>
            <div className="contact-content">
              <span className="contact-label">Phone</span>
              {editMode && formData ? (
                <input
                  name="phoneNumber"
                  value={formData.phoneNumber || ''}
                  onChange={handleInputChange}
                  className="contact-input"
                  type="tel"
                  pattern="[0-9]{10}"
                  placeholder="Enter 10-digit phone number"
                  required
                />
              ) : (
                <span className="contact-value">{patient.phoneNumber}</span>
              )}
            </div>
          </div>

          {/* Address */}
          <div className="contact-item">
            <div className="contact-icon">
              <MapPin size={16} />
            </div>
            <div className="contact-content">
              <span className="contact-label">Address</span>
              {editMode && formData ? (
                <input
                  name="address"
                  value={formData.address || ''}
                  onChange={handleInputChange}
                  className="contact-input"
                  placeholder="Enter your address"
                />
              ) : (
                <span className="contact-value address-value">{patient.address}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-buttons">
        {showChangePassword ? (
          <>
            <button 
              onClick={handlePasswordSubmit} 
              className="btn-primary"
            >
              Change Password
            </button>
            <button 
              onClick={() => setShowChangePassword(false)} 
              className="btn-secondary"
            >
              Cancel
            </button>
          </>
        ) : editMode ? (
          <>
            <button 
              onClick={handleUpdate} 
              className="btn-primary"
              disabled={updateLoading}
            >
              {updateLoading ? (
                <>
                  <div className="button-spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
            <button 
              onClick={() => setEditMode(false)} 
              className="btn-secondary"
            >
              <X size={16} />
              Cancel
            </button>
          </>
        ) : (
          <>
            <button onClick={handleEditClick} className="btn-primary">
              <Edit2 size={16} />
              Edit Profile
            </button>
            {/* <button onClick={handleChangePasswordClick} className="btn-outline">
              <Lock size={16} />
              Change Password
            </button> */}
          </>
        )}
      </div>
    </div>
  );
};

export default PatientProfileCard;