import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import { LanguageProvider } from "./i18n/language.js";
import "./styles.css";
import "./i18n/sinhala.css";

// ========================================
// REGISTER SERVICE WORKER
// ========================================

if (
  "serviceWorker" in navigator &&
  import.meta.env.PROD
) {
  window.addEventListener("load", async () => {
    try {
      const registration =
        await navigator.serviceWorker.register(
          "/service-worker.js",
          {
            scope: "/",
            updateViaCache: "none"
          }
        );

      console.log(
        "Scout Hike service worker registered:",
        registration.scope
      );

    } catch (error) {
      console.error(
        "Service worker registration failed:",
        error
      );
    }
  });
}

// ========================================
// START REACT APPLICATION
// ========================================

createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>
);
