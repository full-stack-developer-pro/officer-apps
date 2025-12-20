import React, { useEffect } from "react";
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

  if (loadError) return <div>Error loading Google Maps API</div>;
  if (!isLoaded) return <div>Please Wait...</div>;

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
