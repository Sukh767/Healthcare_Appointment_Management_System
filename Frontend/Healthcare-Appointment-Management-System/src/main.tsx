import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import { AuthProvider } from "./Context/AuthContext.tsx";
import { Toaster } from "react-hot-toast";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root container not found");
}
const root = createRoot(container);
root.render(
  <BrowserRouter>
    <Toaster
    position="bottom-right"
    reverseOrder={false}
    toastOptions={{
      // Default style
      style: {
        border: "1px solid var(--hc-border-color)",
        padding: "16px",
        color: "var(--hc-text-black)",
        fontFamily: "var(--font-primary)",
      },
      iconTheme: {
        primary: "var(--hc-primary)",
        secondary: "var(--hc-success-light)",
      },
      success: {
        style: {
          border: "1px solid var(--hc-success)",
          background: "var(--hc-success-light)",
          color: "var(--hc-completed-bg)",
        },
        iconTheme: {
          primary: "var(--hc-success)",
          secondary: "var(--hc-white)",
        },
      },
      error: {
        style: {
          border: "1px solid var(--hc-alert)",
          background: "#f8d7da",
          color: "var(--hc-alert)",
        },
        iconTheme: {
          primary: "var(--hc-alert)",
          secondary: "var(--hc-white)",
        },
      },
    }}
/>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
