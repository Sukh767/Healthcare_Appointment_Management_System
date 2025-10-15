import React, {
  type ReactNode,
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
// We no longer need onAuthRefresh from axios
import { refreshToken as refreshApi, logout as logoutApi } from "../api/authService";
import type { AuthResponse, UserInfo } from "../api/types";

interface AuthContextType {
  isLoggedIn: boolean;
  user: UserInfo;
  // The token is no longer exposed to the app
  login: (authData: AuthResponse) => void;
  logout: () => void;
  loading: boolean;
  activeSection: boolean;
  setActiveSection: React.Dispatch<React.SetStateAction<boolean>>;
  appointmentId?: number | null;
  setAppointmentId?: React.Dispatch<React.SetStateAction<number>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserInfo>();
  // FIX: The accessToken state is removed. The browser manages the token.
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState(false);
  const [appointmentId, setAppointmentId] = useState<number>();

  const login = (authData: AuthResponse) => {
    setIsLoggedIn(true);
    setUser(authData.user);
    // We only store the user object, not the token.
    localStorage.setItem("user", JSON.stringify(authData.user));
  };

  const logout = useCallback(async () => {
    try {
      // The backend will clear the HttpOnly cookie
      await logoutApi();
    } catch (error) {
      console.error("Server logout failed, clearing client session anyway.", error);
    } finally {
      // Clear all client-side session state
      setIsLoggedIn(false);
      setUser(undefined);
      localStorage.removeItem("user");
    }
  }, []);

  useEffect(() => {
    // This effect runs once on initial app load to check for an active session.
    const attemptSessionRestore = async () => {
      // We check for a saved user object as a hint that a session might exist.
      const savedUser = localStorage.getItem("user");
      
      if (savedUser) {
        try {
          // We call the refresh endpoint. The browser will automatically send the
          // HttpOnly cookie. If the cookie is valid, this call will succeed.
          // We assume the refresh endpoint returns the latest user data.
          const refreshedAuthData = await refreshApi();
          login(refreshedAuthData); // Re-establish the session in the app
        } catch (error) {
          console.log("Session restore failed, logging out.");
          logout(); // If refresh fails, the session is invalid, so log out.
        }
      }
      setLoading(false);
    };

    attemptSessionRestore();
    
    // FIX: The event listener for token refresh is no longer needed.
  }, [logout]);

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, logout, loading, activeSection, setActiveSection, appointmentId, setAppointmentId }}>
      {children}
    </AuthContext.Provider>
  );
};