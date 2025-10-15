import React, { useEffect, useState } from 'react';
import './DoctorProfile.css';
import { getMyDoctorProfile, updateMyDoctorProfile, changeMyPassword } from '../../../../api/doctorService';
import Loader from '../../../loader/Loader';
import ErrorMessage from '../../../Error/ErrorMessage';
import type { DoctorProfile } from '../../../../api/types';

const DoctorProfileCard: React.FC = () => {
  const [doc, setDoc] = useState<DoctorProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [showChangePassword, setShowChangePassword] = useState<boolean>(false);
  const [formData, setFormData] = useState<Partial<DoctorProfile>>({});
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [updateLoading, setUpdateLoading] = useState<boolean>(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateSuccess, setUpdateSuccess] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<boolean>(false);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const data: DoctorProfile = await getMyDoctorProfile();
        console.log(data)
        setDoc(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Failed to fetch doctor profile');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, []);

  const handleEditClick = () => {
    if (doc) {
      setFormData({
        name: doc.name,
        specialization: doc.specialization,
        qualification: doc.qualification,
        exp: doc.exp,
      });
      setEditMode(true);
      setShowChangePassword(false);
    }
  };

  const handleChangePasswordClick = () => {
    setShowChangePassword(true);
    setEditMode(false);
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'exp' ? parseInt(value) || 0 : value 
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateLoading(true);
    setUpdateError(null);
    setUpdateSuccess(false);
    try {
      const updatedDoctor = await updateMyDoctorProfile(formData);
      setDoc(updatedDoctor);
      setUpdateSuccess(true);
      setEditMode(false);
    } catch (err: any) {
      setUpdateError(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      console.log(passwordData)
      await changeMyPassword({
        currentPassword: passwordData.currentPassword,
        confirmPassword:passwordData.confirmPassword,
        newPassword: passwordData.newPassword
      });

      setPasswordSuccess(true);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setTimeout(() => {
        setShowChangePassword(false);
      }, 2000);
    } catch (err: any) {
      setPasswordError(err?.response?.data?.message || 'Failed to change password');
    }
  };

  if (loading) {
    return (
      <div className="profile-card__loading">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorMessage 
        type="error" 
        message={error} 
        onDismiss={() => setError(null)}
      />
    );
  }

  if (!doc) {
    return (
      <ErrorMessage 
        type="error" 
        message="Doctor profile not found" 
      />
    );
  }

  return (
    <div className="profile-card">
      <div className="profile-card__content">
        {editMode ? (
          <form onSubmit={handleSubmit} className="profile-card__form">
            <h3 className="profile-card__form-title">Edit Profile</h3>
            <div className="profile-card__form-group">
              <label className="profile-card__form-label">Name:</label>
              <input
                className="profile-card__form-input"
                name="name"
                value={formData.name || ''}
                onChange={handleFormChange}
                required
              />
            </div>
            <div className="profile-card__form-group">
              <label className="profile-card__form-label">Specialization:</label>
              <input
                className="profile-card__form-input"
                name="specialization"
                value={formData.specialization || ''}
                onChange={handleFormChange}
                required
              />
            </div>
            <div className="profile-card__form-group">
              <label className="profile-card__form-label">Qualification:</label>
              <input
                className="profile-card__form-input"
                name="qualification"
                value={formData.qualification || ''}
                onChange={handleFormChange}
                required
              />
            </div>
            <div className="profile-card__form-group">
              <label className="profile-card__form-label">Experience (years):</label>
              <input
                className="profile-card__form-input"
                name="exp"
                type="number"
                min="0"
                value={formData.exp || 0}
                onChange={handleFormChange}
                required
              />
            </div>
            <div className="profile-card__form-actions">
              <button
                type="submit"
                className="profile-card__update-button"
                disabled={updateLoading}
              >
                {updateLoading ? 'Updating...' : 'Save Changes'}
              </button>
              <button
                type="button"
                className="profile-card__cancel-button"
                onClick={() => setEditMode(false)}
              >
                Cancel
              </button>
            </div>
            
            {updateError && (
              <ErrorMessage 
                type="error" 
                message={updateError} 
                onDismiss={() => setUpdateError(null)}
              />
            )}
            
            {updateSuccess && (
              <ErrorMessage 
                type="success" 
                message="Profile updated successfully!" 
                onDismiss={() => setUpdateSuccess(false)}
              />
            )}
          </form>
        ) : showChangePassword ? (
          <form onSubmit={handlePasswordSubmit} className="profile-card__form">
            <h3 className="profile-card__form-title">Change Password</h3>
            <div className="profile-card__form-group">
              <label className="profile-card__form-label">Current Password:</label>
              <input
                className="profile-card__form-input"
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>
            <div className="profile-card__form-group">
              <label className="profile-card__form-label">New Password:</label>
              <input
                className="profile-card__form-input"
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
              />
            </div>
            <div className="profile-card__form-group">
              <label className="profile-card__form-label">Confirm New Password:</label>
              <input
                className="profile-card__form-input"
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
              />
            </div>
            <div className="profile-card__form-actions">
              <button
                type="submit"
                className="profile-card__update-button"
              >
                Change Password
              </button>
              <button
                type="button"
                className="profile-card__cancel-button"
                onClick={() => setShowChangePassword(false)}
              >
                Cancel
              </button>
            </div>
            
            {passwordError && (
              <ErrorMessage 
                type="error" 
                message={passwordError} 
                onDismiss={() => setPasswordError(null)}
              />
            )}
            
            {passwordSuccess && (
              <ErrorMessage 
                type="success" 
                message="Password changed successfully!" 
                onDismiss={() => setPasswordSuccess(false)}
              />
            )}
          </form>
        ) : (
          <>
            <div className="profile-card__header">
              <h2 className="profile-card__name">{doc.name}</h2>
              <p className="profile-card__email">{doc.email}</p>
            </div>
            
            <div className="profile-card__details">
              <div className="profile-card__detail">
                <span className="profile-card__detail-label">Specialization:</span>
                <span className="profile-card__detail-value">{doc.specialization}</span>
              </div>
              <div className="profile-card__detail">
                <span className="profile-card__detail-label">Experience:</span>
                <span className="profile-card__detail-value">{doc.exp} years</span>
              </div>
              <div className="profile-card__detail">
                <span className="profile-card__detail-label">Qualification:</span>
                <span className="profile-card__detail-value">{doc.qualification}</span>
              </div>
              {/* <div className="profile-card__detail">
                <span className="profile-card__detail-label">Rating:</span>
                <span className="profile-card__detail-value profile-card__rating">
                  {doc.rating} ★
                </span>
              </div> */}
            </div>
            
            <div className="profile-card__actions">
              <button
                onClick={handleEditClick}
                className="profile-card__update-button"
              >
                Update Profile
              </button>
              <button
                onClick={handleChangePasswordClick}
                className="profile-card__password-button"
              >
                Change Password
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DoctorProfileCard;