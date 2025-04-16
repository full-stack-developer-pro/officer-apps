import React, { useEffect, useState } from "react";
import {
  GoogleMap,
  LoadScript,
  Marker,
  InfoWindow,
  useJsApiLoader,
} from "@react-google-maps/api";
import Icon from "../../images/green-icon.png";
import DataService from "../../services/data.service";
import moment from "moment";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";

const LiveFeed = () => {
  const [activeMarker, setActiveMarker] = useState(null);
  const [sitesData, setSitesData] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };
  useEffect(() => {
    document.title = "Live Feed";
  }, []);
  const today = moment().format("DD/MM/YYYY HH:mm");
  console.log(today);

  const handleMarkerClick = (index) => {
    setActiveMarker(index);
  };

  const handleCloseClick = () => {
    setActiveMarker(null);
  };

  const mapStyles = {
    height: "100vh",
    width: "100%",
  };

  const defaultCenter = {
    lat: 30.7334421,
    lng: 76.7797143,
  };
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: "AIzaSyAGeP0s481plfCUamvgq-K2TclHOqMb5qY",
  });
  const getSites = () => {
    DataService.getSites()
      .then((data) => {
        setSitesData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };
  useEffect(() => {
    getSites();
  }, []);

  return (
    <>
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Live Feed"
            toggleSidebar={toggleSidebar}
          />
          <div className="Right-side-tarcking">
            <div className="inner-right-side-tracking">
              <div className="real_topBar">
                <div className="real_topLeft">
                  <p>Live Feed</p>
                </div>
                <div className="real_topRight">
                  <p>
                    Status :{" "}
                    <strong>
                      <span>Connected</span>
                    </strong>
                  </p>
                  <p>
                    Activity Since: <strong>{today}</strong>
                  </p>
                  <button>Clear</button>
                </div>
              </div>
              {isLoaded && (
                <GoogleMap
                  mapContainerStyle={mapStyles}
                  zoom={7}
                  center={defaultCenter}
                  mapTypeId="satellite"
                >
                  {sitesData &&
                    sitesData?.map((site, index) => (
                      <Marker
                        key={index}
                        position={{
                          lat: site?.geofenceCenter?.latitude,
                          lng: site?.geofenceCenter?.longitude,
                        }}
                        icon={{
                          url: Icon,
                          scaledSize:
                            window.google?.maps?.Size &&
                            new window.google.maps.Size(32, 32),
                        }}
                        onClick={() => handleMarkerClick(index)}
                      >
                        {activeMarker === index && (
                          <InfoWindow onCloseClick={handleCloseClick}>
                            <div>{site?.siteName}</div>
                          </InfoWindow>
                        )}
                      </Marker>
                    ))}
                </GoogleMap>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LiveFeed;
