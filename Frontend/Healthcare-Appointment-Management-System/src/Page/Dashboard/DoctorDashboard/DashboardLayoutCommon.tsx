import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import assetsData from "../../../assets/assetsData.ts";
import './Doctor_dashboard.css'

import {
  Home,
  LogOut,
  User,
  Bell,
  Menu,
  X,
} from "lucide-react";


import Appointments from "../../../Components/Dashboard/Patient/Appointment/Appointments.tsx";
import DoctorAvailability from "../../../Components/Dashboard/Patient/Availability/DoctorAvailability.tsx";
import Consultations from "../../../Components/Dashboard/Patient/Consultant/Consultation.tsx";
import PatientProfileCard from "../../../Components/Dashboard/Patient/Profile/PatientProfileCard.tsx";

import { useAuth } from "../../../Context/AuthContext.tsx";

import './Doctor_dashboard.css'

import AddNewRecord from "../../../Components/ConsultationPage/AddNewRecord.tsx";
import { getUnreadNotificationCount } from "../../../api/notificationService.ts";
import DocNotification from "../../../Components/Dashboard/doctor/Notification/DocNotification.tsx";
import NotificationCard from "../../../Components/Dashboard/Patient/Notification/NotificationCard.tsx";
import DocAppointments from "../../../Components/Dashboard/doctor/Appointment/DocAppointments.tsx";
import DocAvailability from "../../../Components/Dashboard/doctor/Avaliability/DocAvailability.tsx";
import DoctorPatientPanel from "../../../Components/Dashboard/doctor/PatientPanel/DoctorPatientPanel.tsx";
import DoctorProfileCard from "../../../Components/Dashboard/doctor/Profile/DoctorProfileCard.tsx";

const DashboardLayoutCommon: React.FC = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();
  const notificationRef = useRef<HTMLDivElement>(null);
  const [notificationsCount, setNotificationsCount] = useState(0);
  const [hasNewNotifications, setHasNewNotifications] = useState(false);

  const { user, logout } = useAuth(); // user.role: "ROLE_DOCTOR" | "ROLE_PATIENT"
  const { activeSection, setActiveSection } = useAuth();

  const logoutHandler = () => {
    logout();
    toast.success("Logout successful");
    navigate("/");
  };

  // Fetch notifications count
  const fetchNotificationsCount = async () => {
    try {
      const response = await getUnreadNotificationCount();
      // console.log(response); 
      setNotificationsCount(response.unreadCount || 0);
      setHasNewNotifications(response.hasNewNotifications || false);
    } catch (error) {
      console.log(error);
    }
  }

  // Close notifications when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    
    // Initial fetch
    fetchNotificationsCount();
    
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-fetch notifications count every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotificationsCount();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Also fetch when notifications dropdown is closed (to get latest count when user might have read some)
  useEffect(() => {
    if (!showNotifications) {
      fetchNotificationsCount();
    }
  }, [showNotifications]);

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard__header">
        <div className="dashboard__header-left">
          <button
            className="dashboard__menu-toggle"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu size={24} />
          </button>
          <h1 className="dashboard__title">Healthcare Dashboard</h1>
        </div>

        <div className="dashboard__header-right">
          <div className="dashboard__notification" ref={notificationRef}>
            <button
              className="dashboard__notification-btn"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={24} />
              {notificationsCount > 0 && (
                <span 
                  className={`dashboard__notification-badge ${
                    hasNewNotifications ? 'dashboard__notification-badge--new' : ''
                  }`}
                >
                  {notificationsCount > 99 ? '99+' : notificationsCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="dashboard__notification-dropdown">
                {user?.role === "ROLE_DOCTOR" ? (
                  <DocNotification />
                ) : (
                  <NotificationCard />
                )}
              </div>
            )}
          </div>
          <div className="dashboard__user-profile">
            <User size={24} />
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`dashboard__sidebar ${isSidebarOpen ? "dashboard__sidebar--open" : ""}`}
      >
        <div className="dashboard__sidebar-header">
          <div className="dashboard__sidebar-logo">
            <Link to="/">
              <img src={assetsData.logo} alt="Healthcare Logo" />
              <span>HealthCare</span>
            </Link>
          </div>
          <button 
            className="dashboard__sidebar-close" 
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <nav className="dashboard__sidebar-nav">
          <ul className="dashboard__sidebar-list">
            <li
              className={`dashboard__sidebar-item ${activeTab === "dashboard" ? "dashboard__sidebar-item--active" : ""}`}
              onClick={() => setActiveTab("dashboard")}
            >
              <Home size={20} />
              <span>Dashboard</span>
            </li>

            <li
              className={`dashboard__sidebar-item ${activeTab === "profile" ? "dashboard__sidebar-item--active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <User size={20} />
              <span>Profile</span>
            </li>

            <li 
              className="dashboard__sidebar-item dashboard__sidebar-item--logout" 
              onClick={logoutHandler}
            >
              <LogOut size={20} />
              <span>Logout</span>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="dashboard__sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <main className="dashboard__main">
        {activeSection ? (
          <div className="dashboard__main--consultpage">
            <AddNewRecord/>
          </div>
        ) : (
          <>
            {/* Doctor Dashboard */}
            {user?.role === "ROLE_DOCTOR" && (
              <>
                {activeTab === "dashboard" && (
                  <div className="dashboard__content">
                    <div className="dashboard__grid dashboard__grid--doctor">
                      <div className="dashboard__grid-card dashboard__grid-card--appointments">
                        <DocAppointments />
                      </div>
                      <div className="dashboard__grid-card dashboard__grid-card--availability">
                        < DocAvailability/>
                      </div>
                      <div className="dashboard__grid-card dashboard__grid-card--full-width">
                        <DoctorPatientPanel />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "profile" && (
                  <div className="dashboard__content">
                    <div className="dashboard__grid">
                      <div className="dashboard__grid-card dashboard__grid-card--full-width">
                        <DoctorProfileCard />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Patient Dashboard */}
            {user?.role === "ROLE_PATIENT" && (
              <>
                {activeTab === "dashboard" && (
                  <div className="dashboard__content">
                    <div className="dashboard__grid dashboard__grid--patient">
                      <div className="dashboard__grid-card dashboard__grid-card--appointments">
                        <Appointments />
                      </div>
                      <div className="dashboard__grid-card dashboard__grid-card--consultations">
                        <Consultations />
                      </div>
                      <div className="dashboard__grid-card dashboard__grid-card--full-width">
                        <DoctorAvailability />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "profile" && (
                  <div className="dashboard__content">
                    <div className="dashboard__grid">
                      <div className="dashboard__grid-card dashboard__grid-card--full-width">
                        <PatientProfileCard />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="dashboard__footer">
        <p>© 2024 Healthcare - All rights reserved</p>
      </footer>
    </div>
  );
};

export default DashboardLayoutCommon;