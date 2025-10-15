import React, { useEffect } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import "aos/dist/aos.css";
// @ts-ignore: No type definitions for 'aos'
import AOS from "aos";

import ProtectedRoute from "./Components/Protect/ProtectRoute";
import { useAuth } from "./Context/AuthContext";
import Home from "./Page/Home/Home";
import NotFound from "./Page/404/NotFound";
import LoginAuth from "./Components/Auth/Login/LoginAuth";
import PatientRegistration from "./Components/Auth/Register/Patient/PatientRegistration";
import DoctorRegister from "./Components/Auth/Register/Doctor/DoctorRegister";
import Loader from "./Components/loader/Loader";

import AddNewRecord from "./Components/ConsultationPage/AddNewRecord";
import DashboardLayoutCommon from "./Page/Dashboard/DoctorDashboard/DashboardLayoutCommon";


const App: React.FC = () => {
  const { isLoggedIn, user, loading } = useAuth();

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);
  
  if (loading) {
    return <Loader />;
  }

  return (
    <div className="app__container">
      <Routes>
        <Route path="/" element={<Home />} />
        
        {/* Auth pages */}
        <Route 
          path="/auth/login" 
          element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <LoginAuth />} 
        />
        <Route 
          path="/auth/register" 
          element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <PatientRegistration />} 
        />
        <Route 
          path="/doctor/register" 
          element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <DoctorRegister />} 
        />

        {/* Consultation Page */}
        <Route
          path="/consultation/:appointmentId"
          element={<AddNewRecord />}
        />

        {/* Common Dashboard Layout with role passed as prop */}
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute allowedRole={user?.role}>
              <DashboardLayoutCommon />
            </ProtectedRoute>
          }
        />

        {/* Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
};

export default App;
