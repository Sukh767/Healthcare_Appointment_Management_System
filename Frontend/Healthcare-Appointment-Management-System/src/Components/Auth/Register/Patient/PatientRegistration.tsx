import React, { useState, type ChangeEvent, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../Context/AuthContext';
import { registerPatient } from '../../../../api/authService';
import type { RegisterPatientPayload } from '../../../../api/types';
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  Droplets,
  Phone,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
import './Register.css';

const PatientRegistration: React.FC = () => {
  // --- State Management ---
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    age: '',
    bloodGroup: '',
    phoneNumber: '',
    address: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login: updateAuthContext } = useAuth();

  // Handle input changes
  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // --- Form Submission ---
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      setIsSubmitting(false);
      return;
    }

    try {
      const payload: RegisterPatientPayload = {
        email: formData.email,
        password: formData.password,
        name: formData.name,
        age: Number(formData.age),
        bloodGroup: formData.bloodGroup,
        phoneNumber: Number(formData.phoneNumber),
        address: formData.address,
        gender: formData.gender
      };
      
      const authData = await registerPatient(payload);
      console.log("Registration successful:", authData);
      
      if(authData.status) {
        toast.success(authData.message || "Registration successful!"); 
      }

      updateAuthContext(authData);
      navigate('/dashboard');

    } catch (error: any) {
      console.error("Registration failed", error);
      const errorMessage = error.response?.data?.message || "Registration failed. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  // Blood group options
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="patient-reg-container">
      {/* Full Background Image */}
      <div className="patient-reg-background"></div>
      
      {/* Back Button */}
      <div className="patient-reg-back-button" onClick={() => navigate("/")}>
        <ArrowLeft size={20} />
        <span>Home</span>
      </div>

      {/* Main Content with 40/60 Split */}
      <div className="patient-reg-main">
        {/* Left Section - 40% (Header & Footer Links) */}
        <div className="patient-reg-left">
          <div className="patient-reg-left-content">
            {/* <div className="patient-reg-logo">
              <Heart size={32} />
              <span>HealthConnect</span>
            </div> */}
            
            <div className="patient-reg-welcome">
              <h1>Welcome to Better Healthcare</h1>
              <p>Join thousands of patients managing their health with our platform. Get instant access to medical professionals and personalized care.</p>
            </div>

            {/* <div className="patient-reg-features">
              <div className="patient-reg-feature">
                <Shield size={20} />
                <div>
                  <h4>Secure & Private</h4>
                  <p>Your medical data is protected with enterprise-grade security</p>
                </div>
              </div>
              <div className="patient-reg-feature">
                <Clock size={20} />
                <div>
                  <h4>24/7 Access</h4>
                  <p>Manage your health anytime, anywhere</p>
                </div>
              </div>
              <div className="patient-reg-feature">
                <Star size={20} />
                <div>
                  <h4>Expert Care</h4>
                  <p>Connect with certified healthcare professionals</p>
                </div>
              </div>
            </div> */}
          </div>

          {/* Footer Links in Left Section */}
          <div className="patient-reg-left-footer">
            <p>Already have an account? <Link to="/auth/login" className="patient-reg-login-link">Sign In</Link></p>
            <p className="patient-reg-doctor-redirect">
              Are you a doctor? <Link to="/doctor/register" className="patient-reg-doctor-link">Register as a Doctor</Link>
            </p>
          </div>
        </div>

        {/* Right Section - 60% (Form) */}
        <div className="patient-reg-right">
          <div className="patient-reg-form-container">
            <div className="patient-reg-header">
              <h2>Create Patient Account</h2>
              <p>Fill in your details to get started</p>
            </div>

            <form className="patient-reg-form" onSubmit={handleSubmit}>
              {/* Row 1: Full Name */}
              <div className="patient-reg-input-group">
                <label htmlFor="name" className="patient-reg-label">
                  <User size={16} />
                  Full Name
                </label>
                <input 
                  id="name"
                  name="name"
                  type="text" 
                  placeholder="Enter your full name" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                  required 
                  className="patient-reg-input"
                />
              </div>

              {/* Row 2: Email */}
              <div className="patient-reg-input-group">
                <label htmlFor="email" className="patient-reg-label">
                  <Mail size={16} />
                  Email Address
                </label>
                <input 
                  id="email"
                  name="email"
                  type="email" 
                  placeholder="Enter your email" 
                  value={formData.email} 
                  onChange={handleInputChange} 
                  required 
                  className="patient-reg-input"
                />
              </div>

              {/* Row 3: Age, Gender, Blood Group - Inline */}
              <div className="patient-reg-inline-fields">
                <div className="patient-reg-input-group patient-reg-input-group--third">
                  <label htmlFor="age" className="patient-reg-label">
                    Age
                  </label>
                  <input 
                    id="age"
                    name="age"
                    type="number" 
                    placeholder="Age" 
                    value={formData.age} 
                    onChange={handleInputChange} 
                    required 
                    min="1"
                    max="120"
                    className="patient-reg-input"
                  />
                </div>
                
                <div className="patient-reg-input-group patient-reg-input-group--third">
                  <label htmlFor="gender" className="patient-reg-label">
                    Gender
                  </label>
                  <select 
                    id="gender"
                    name="gender"
                    value={formData.gender} 
                    onChange={handleInputChange} 
                    required
                    className="patient-reg-select"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="patient-reg-input-group patient-reg-input-group--third">
                  <label htmlFor="bloodGroup" className="patient-reg-label">
                    <Droplets size={14} />
                    Blood Group
                  </label>
                  <select 
                    id="bloodGroup"
                    name="bloodGroup"
                    value={formData.bloodGroup} 
                    onChange={handleInputChange} 
                    required 
                    className="patient-reg-select"
                  >
                    <option value="">Select</option>
                    {bloodGroups.map(group => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Address and Phone Number - Inline */}
              <div className="patient-reg-inline-fields">
                <div className="patient-reg-input-group patient-reg-input-group--half">
                  <label htmlFor="address" className="patient-reg-label">
                    <MapPin size={16} />
                    Address
                  </label>
                  <input 
                    id="address"
                    name="address"
                    type="text" 
                    placeholder="Your address" 
                    value={formData.address} 
                    onChange={handleInputChange} 
                    required 
                    className="patient-reg-input"
                  />
                </div>

                <div className="patient-reg-input-group patient-reg-input-group--half">
                  <label htmlFor="phoneNumber" className="patient-reg-label">
                    <Phone size={16} />
                    Phone Number
                  </label>
                  <input 
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel" 
                    placeholder="Phone number" 
                    value={formData.phoneNumber} 
                    onChange={handleInputChange} 
                    required 
                    className="patient-reg-input"
                  />
                </div>
              </div>

              {/* Row 5: Passwords - Inline */}
              <div className="patient-reg-inline-fields">
                <div className="patient-reg-input-group patient-reg-input-group--half">
                  <label htmlFor="password" className="patient-reg-label">
                    <Lock size={16} />
                    Password
                  </label>
                  <div className="patient-reg-password-container">
                    <input 
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"} 
                      placeholder="Create password" 
                      value={formData.password} 
                      onChange={handleInputChange} 
                      required 
                      className="patient-reg-input"
                    />
                    <button 
                      type="button" 
                      className="patient-reg-password-toggle"
                      onClick={togglePasswordVisibility}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="patient-reg-input-group patient-reg-input-group--half">
                  <label htmlFor="confirmPassword" className="patient-reg-label">
                    Confirm Password
                  </label>
                  <div className="patient-reg-password-container">
                    <input 
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"} 
                      placeholder="Confirm password" 
                      value={formData.confirmPassword} 
                      onChange={handleInputChange} 
                      required 
                      className="patient-reg-input"
                    />
                    <button 
                      type="button" 
                      className="patient-reg-password-toggle"
                      onClick={toggleConfirmPasswordVisibility}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                className="patient-reg-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="patient-reg-spinner"></div>
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientRegistration;