import React, { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { login as apiLogin } from "../../../api/authService.ts";
import { useAuth } from "../../../Context/AuthContext";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Stethoscope,
  UserPlus,
  ArrowLeft,
} from 'lucide-react';
import './Login.css';
 
const LoginAuth: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const { login: updateAuthContext } = useAuth();
 
 
  const [isScroll, setIsScroll] = useState(false);
 
  useEffect(() => {
    const handleScroll = () => {
      setIsScroll(window.scrollY > 0);
    };
 
    window.addEventListener("scroll", handleScroll);
    handleScroll(); // initialize on mount
 
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
 
 
  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };
 
  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };
 
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
 
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
 
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      setIsLoading(false);
      return;
    }
 
    try {
      const authData = await apiLogin({ email, password });
      console.log("Login api response", authData);
 
      if(!authData.status) {
        toast.error("Login failed. Please try again.");
        setIsLoading(false);
        throw new Error("Invalid login response");
      } else if(authData?.user?.role == 'ROLE_DOCTOR' && authData.status) {
        toast.success('Login successful! Welcome Doctor');
        navigate('/dashboard');
      } else if(authData?.user?.role == 'ROLE_PATIENT' && authData.status) {
        toast.success('Login successful! Welcome back');
        navigate('/dashboard');
      }
 
      updateAuthContext(authData);
     
    } catch (error: any) {
      console.error("Error at Login Auth", error);
      let errorMessage = "Invalid credentials. Please try again.";
      if (error.response?.data?.error) {
        const err = error.response.data.error;
        errorMessage = `Login failed (${err.status}): ${err.message}`;
        if (err.path) {
          errorMessage += ` [${err.path}]`;
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
 
  return (
    <div className="login-container">
      {/* Full Background Image */}
      <div className="login-background"></div>
     
      {/* Back Button */}
      <div className={isScroll ? "scroll-log login-back-button" : " login-back-button"} onClick={() => navigate("/")}>
        <ArrowLeft size={20} />
        <span >Back to Home</span>
      </div>
 
      {/* Main Content with 50/50 Split */}
      <div className="login-main">
        {/* Left Section - 50% (Welcome Content) */}
        <div className="login-left">
          <div className="login-left-content">
            {/* <div className="login-logo">
              <Heart size={32} />
              <span>HealthConnect</span>
            </div> */}
           
            <div className="login-welcome">
              <h1>Welcome Back to <span className="login__welcome-logo-name"  onClick={() => navigate("/")} >Health Care.</span></h1>
              <p>Your trusted partner in healthcare journey. Access your medical records, connect with doctors, and manage your health seamlessly.</p>
            </div>
 
            {/* <div className="login-features">
              <div className="login-feature">
                <Shield size={20} />
                <div>
                  <h4>Secure & Private</h4>
                  <p>Bank-level security for your medical data</p>
                </div>
              </div>
              <div className="login-feature">
                <Clock size={20} />
                <div>
                  <h4>24/7 Access</h4>
                  <p>Your health information available anytime</p>
                </div>
              </div>
              <div className="login-feature">
                <Star size={20} />
                <div>
                  <h4>Expert Care</h4>
                  <p>Connect with certified professionals</p>
                </div>
              </div>
            </div> */}
 
            <div className="login-stats">
              <div className="login-stat">
                <strong>12K+</strong>
                <span>Patients</span>
              </div>
              <div className="login-stat">
                <strong>100+</strong>
                <span>Doctors</span>
              </div>
              <div className="login-stat">
                <strong>99%</strong>
                <span>Satisfaction</span>
              </div>
            </div>
          </div>
        </div>
 
        {/* 13 Degree Divider Line */}
        <div className="login-divider-line"></div>
 
        {/* Right Section - 50% (Login Form) */}
        <div className="login-right">
          <div className="login-form-container">
            <div className="login-header">
              <div className="login-icon">
                <Stethoscope size={32} />
              </div>
              <h2>Sign In</h2>
              <p>Access your HealthConnect account</p>
            </div>
 
            <form className="login-form" onSubmit={handleSubmit}>
              <div className="login-input-group">
                <label htmlFor="email" className="login-label">
                  <Mail size={18} className="login-input-icon" />
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={handleEmailChange}
                  required
                  className="login-input"
                />
              </div>
 
              <div className="login-input-group">
                <label htmlFor="password" className="login-label">
                  <Lock size={18} className="login-input-icon" />
                  Password
                </label>
                <div className="login-password-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={handlePasswordChange}
                    required
                    className="login-input"
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={togglePasswordVisibility}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
 
              <div className="login-links">
                <Link to="/auth/forgot-password" className="login-link">
                  Forgot password?
                </Link>
              </div>
 
              <button
                type="submit"
                className="login-submit-btn"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="login-spinner"></div>
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
 
            <div className="login-register-section">
              <p className="login-register-text">Don't have an account?</p>
              <div className="login-register-options">
                <Link to="/auth/register" className="login-register-btn">
                  <UserPlus size={18} />
                  <span>Register as Patient</span>
                </Link>
               
                <Link to="/doctor/register" className="login-register-btn login-register-btn--doctor">
                  <Stethoscope size={18} />
                  <span>Register as Doctor</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
 
export default LoginAuth;
 