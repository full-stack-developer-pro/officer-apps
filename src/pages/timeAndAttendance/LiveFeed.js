import { useEffect, useState, useRef } from "react";
import { GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";
import io from "socket.io-client";
import DataService from "../../services/data.service";
import moment from "moment";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import NoData from "../../images/no-data-found.jpeg";

const SOCKET_SERVER_URL = "https://sbgbackend.ingenioushitech.site/";

const LiveFeed = () => {
  const [activeMarker, setActiveMarker] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [officersOnDuty, setOfficersOnDuty] = useState([]);
  const [activeOfficer, setActiveOfficer] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [markers, setMarkers] = useState({});
  const [mapCenter, setMapCenter] = useState({
    lat: 32.715736,
    lng: -117.161087,
  });
  const [mapZoom, setMapZoom] = useState(7);

  const socketRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const refreshIntervalRef = useRef(null);

  useEffect(() => {
    document.title = "Live Feed";

    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    initializeSocket();
    return () => {
      window.removeEventListener("resize", handleResize);
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, []);

  const initializeSocket = () => {
    socketRef.current = io(SOCKET_SERVER_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current.on("connect", () => {
      setSocketConnected(true);
      socketRef.current.emit("admin-join", "admin_" + Date.now());
    });

    socketRef.current.on("disconnect", (reason) => {
      setSocketConnected(false);
    });

    socketRef.current.on("connect_error", (error) => {
      setSocketConnected(false);
    });

    socketRef.current.on("active-officers-list", (data) => {
      console.log("📋 Received active-officers-list event:", data);
      console.log("📋 Number of officers:", data?.length || 0);
      if (data && data.length > 0) {
        console.log("📋 First officer structure:", data[0]);
        console.log("📋 Does first officer have currentLocation?", data[0]?.currentLocation);
      }
      updateOfficersList(data);
    });

    socketRef.current.on("officer-location-updated", (data) => {
      updateOfficerLocation(data);
    });

    socketRef.current.on("officer-clocked-in-live", (data) => {
      setOfficersOnDuty((prev) => [...prev, data]);
    });

    socketRef.current.on("officer-clocked-out-live", (data) => {
      removeOfficer(data.officerId);
    });

    socketRef.current.on("officer-disconnected", (data) => {
      removeOfficer(data.officerId);
    });
  };

  const updateOfficersList = (officers) => {
    setOfficersOnDuty(officers);
    if (officers.length > 0 && activeOfficer === null) {
      selectOfficer(officers[officers.length - 1]);
    }
  };

  const updateOfficerLocation = (data) => {
    setOfficersOnDuty((prevOfficers) => {
      return prevOfficers.map((officer) => {
        const officerId = officer._id || officer.officerId;
        if (officerId === data.officerId) {
          return {
            ...officer,
            currentLocation: {
              latitude: data.latitude,
              longitude: data.longitude,
            },
          };
        }
        return officer;
      });
    });

    if (activeOfficer && (activeOfficer._id === data.officerId || activeOfficer.officerId === data.officerId)) {
      setActiveOfficer((prev) => ({
        ...prev,
        currentLocation: {
          latitude: data.latitude,
          longitude: data.longitude,
        },
      }));
    }
  };

  const removeOfficer = (officerId) => {
    setOfficersOnDuty((prevOfficers) =>
      prevOfficers.filter(
        (officer) =>
          officer._id !== officerId && officer.officerId !== officerId
      )
    );
    if (activeOfficer && (activeOfficer._id === officerId || activeOfficer.officerId === officerId)) {
      setOfficersOnDuty((officers) => {
        if (officers.length > 0) {
          selectOfficer(officers[0]);
        } else {
          setActiveOfficer(null);
        }
        return officers;
      });
    }
  };

  const selectOfficer = (officer) => {
    setActiveOfficer(officer);
    if (officer.currentLocation) {
      const newCenter = {
        lat: officer.currentLocation.latitude,
        lng: officer.currentLocation.longitude,
      };
      setMapCenter(newCenter);
      setMapZoom(15);
      const officerId = officer._id || officer.officerId;
      setActiveMarker(officerId);
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const handleMarkerClick = (officerId) => {
    setActiveMarker(officerId);
  };

  const handleCloseClick = () => {
    setActiveMarker(null);
  };

  const mapStyles = {
    height: "calc(100vh - 200px)",
    width: "100%",
  };


  const NoDataComp = () => (
    <div className="text-center mt-4">
      <img src={NoData} alt="noData" className="noData mb-2" style={{ maxWidth: "200px" }} />
      <p className="m-0">No officers on duty.</p>
    </div>
  );

  return (
    <>
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Live Feed" toggleSidebar={toggleSidebar} />
          <div className="real_topBar mt-3" style={{ padding: "15px 20px", background: "#f8f9fa", borderBottom: "1px solid #dee2e6" }}>
            <div className="row align-items-center w-100">
              <div className="col-sm-4">
                <h5 className="m-0 colorHeadFive">Live Feed</h5>
              </div>
              <div className="col-sm-8 text-end">
                <span style={{ fontSize: '12px' }}>
                  Status:{" "}
                  <strong>
                    <span style={{ color: socketConnected ? "#2ed573" : "#ff4757" }}>
                      {socketConnected ? "● Connected" : "● Disconnected"}
                    </span>
                  </strong>
                </span>
              </div>
            </div>
          </div>
          <div className="row mt-3" style={{ padding: "0 20px" }}>
            <div className="col-sm-4">
              <h6 className="m-0 colorHeadFive mb-3">
                Officers on Duty ({officersOnDuty.length})
              </h6>
              <div
                className="officerCardList"
                style={{
                  maxHeight: "calc(100vh - 280px)",
                  overflowY: "auto",
                }}
              >
                {officersOnDuty.length > 0 ? (
                  officersOnDuty
                    .slice()
                    .reverse()
                    .map((officer, idx) => {
                      const officerId = officer.officerId || officer._id;
                      const isActive = activeOfficer && (activeOfficer.officerId === officerId || activeOfficer._id === officerId);
                      const officerName = officer.officerName || `${officer.firstName || ''} ${officer.lastName || ''}`.trim();
                      const hasLocation = officer.currentLocation && officer.currentLocation.latitude && officer.currentLocation.longitude;

                      return (
                        <div
                          key={idx}
                          className={`officerCard p-3 mb-2 rounded ${isActive ? "bg-light" : ""
                            }`}
                          style={{
                            cursor: "pointer",
                            transition: "all 0.3s ease",
                            border: isActive ? "2px solid #084E8A" : "2px solid transparent",
                          }}
                          onClick={() => selectOfficer(officer)}
                        >
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <h6 className="mb-0">
                              {officerName}
                            </h6>
                            <span
                              style={{
                                width: "10px",
                                height: "10px",
                                borderRadius: "50%",
                                background: "#2ed573",
                                display: "inline-block",
                                animation: "pulse 2s infinite",
                              }}
                            />
                          </div>
                          <p className="mb-1 small text-muted">
                            📍 Site: {officer?.siteName || "N/A"}
                          </p>
                          {hasLocation ? (
                            <p className="m-0 small text-muted">
                              📌 {officer.currentLocation.latitude?.toFixed(6)},{" "}
                              {officer.currentLocation.longitude?.toFixed(6)}
                            </p>
                          ) : (
                            <p className="m-0 small text-warning">
                              ⚠️ Waiting for location...
                            </p>
                          )}
                        </div>
                      );
                    })
                ) : (
                  <NoDataComp />
                )}
              </div>
            </div>
            <div className="col-sm-8">
              <GoogleMap
                mapContainerStyle={mapStyles}
                zoom={mapZoom}
                center={mapCenter}
                mapTypeId="hybrid"
                onLoad={(map) => {
                  mapRef.current = map;
                }}
              >
                {officersOnDuty.map((officer, index) => {
                  if (!officer.currentLocation) return null;
                  const officerId = officer.officerId || officer._id;
                  const isActive = activeOfficer && (activeOfficer.officerId === officerId || activeOfficer._id === officerId);
                  const officerName = officer.officerName || `${officer.firstName || ''} ${officer.lastName || ''}`.trim();
                  return (
                    <Marker
                      key={`${officerId}-${index}`}
                      position={{
                        lat: officer.currentLocation.latitude,
                        lng: officer.currentLocation.longitude,
                      }}
                      icon={{
                        url: "/icons/officer.svg",
                        scaledSize: new window.google.maps.Size(40, 40),
                      }}
                      onClick={() => handleMarkerClick(officerId)}
                      animation={
                        isActive ? window.google?.maps?.Animation?.DROP : null
                      }
                    >
                      {activeMarker === officerId && (
                        <InfoWindow
                          position={{
                            lat: officer?.currentLocation?.latitude || 0,
                            lng: officer?.currentLocation?.longitude || 0,
                          }}
                          onCloseClick={handleCloseClick}
                        >
                          <div style={{ padding: "5px" }}>
                            <h6 style={{ margin: "0 0 8px 0", fontWeight: "600" }}>
                              {officerName}
                            </h6>
                            <p style={{ margin: "0", fontSize: "13px" }}>
                              <strong>Site:</strong> {officer?.siteName || "N/A"}
                            </p>
                          </div>
                        </InfoWindow>
                      )}
                    </Marker>
                  );
                })}
              </GoogleMap>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </>
  );
};

export default LiveFeed;
