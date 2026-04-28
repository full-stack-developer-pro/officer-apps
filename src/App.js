import React, { useEffect, useState } from "react";
import { onMessageListener } from "./firebase";
import "./App.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Routes from "./Routes";
import AOS from "aos";
import "aos/dist/aos.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import { useJsApiLoader } from "@react-google-maps/api";
import { AuthProvider } from "./authPages/AuthContext";

const libraries = ["places"];

function App() {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: "AIzaSyAGeP0s481plfCUamvgq-K2TclHOqMb5qY",
    libraries,
  });

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
    });
  }, []);

  // Handle foreground notifications and play sound (PWA only)
  useEffect(() => {
    const isPWA = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    if (isPWA) {
      onMessageListener()
        .then((payload) => {
          console.log("Foreground notification received:", payload);

          // Play notification sound
          const audio = new Audio("/officer-apps-notifications.mp3");
          audio.play().catch(err => console.error("Error playing sound:", err));

          // If backend sends a 'link' in data payload, navigate to it
          const link = payload?.data?.link;
          if (link) {
            window.location.href = link;
          }
        })
        .catch((err) => console.log("Failed to receive message: ", err));
    }
  }, []);

  if (loadError) return <div>Error loading Google Maps API</div>;
  if (!isLoaded) return <div>Please Wait....</div>;

  return (
    <div className="App">
      <AuthProvider>
        <Routes />
        <ToastContainer />
      </AuthProvider>
    </div>
  );
}

export default App;
