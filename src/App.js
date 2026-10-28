import React, { useEffect, useState } from "react";
import { onMessageListener } from "./firebase";
import "./App.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Routes from "./Routes";
import AOS from "aos";
import "aos/dist/aos.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import { useJsApiLoader } from "@react-google-maps/api";
import { AuthProvider } from "./authPages/AuthContext";
import { OfficerProvider } from "./context/OfficerContext";
import Loader from "./common/Loader";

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

  useEffect(() => {
    const unsubscribe = onMessageListener((payload) => {

      const audio = new Audio("/officer-apps-notifications.mp3");
      audio.play().catch((err) => console.error("Error playing sound:", err));

      const title =
        payload?.data?.title ||
        payload?.notification?.title ||
        "New Notification";
      const body = payload?.data?.body || payload?.notification?.body || "";
      const notiType = payload?.data?.type || payload?.data?.notificationType;
      let link = payload?.data?.link;
      if (!link && notiType === "officer_left_site") {
        const alertId =
          payload?.data?.alertId ||
          payload?.data?.locationAlertId ||
          payload?.data?.checkoutAlertId ||
          payload?.data?.referenceId ||
          payload?.data?.entityId ||
          payload?.data?.dataId ||
          payload?.data?.id ||
          payload?.data?._id;
        link = `/location-alerts${alertId ? `?id=${alertId}` : ""}`;
      }

      toast.info(
        <div>
          <strong>{title}</strong>
          <p className="mb-0">{body}</p>
        </div>,
        {
          onClick: () => {
            if (link) {
              window.location.href = link;
            }
          },
          autoClose: 5000,
          style: { cursor: link ? "pointer" : "default" },
        },
      );
      if (Notification.permission === "granted") {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification(title, {
            body: body,
            icon: "/logo192.png",
            data: { link: link },
          });
        });
      } else if (Notification.permission === "default") {
        // console.log("Notification permission is default. Requesting permission...");
      }
    });

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  if (loadError) return <div>Error loading Google Maps API</div>;
  if (!isLoaded) return <Loader />;

  return (
    <div className="App">
      <AuthProvider>
        <OfficerProvider>
          <Routes />
          <ToastContainer position="top-right" />
        </OfficerProvider>
      </AuthProvider>
    </div>
  );
}

export default App;
