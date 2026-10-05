import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import moment from "moment-timezone";
import Pagination from "../../components/Pagination";
import { GoogleMap, Marker, Circle } from "@react-google-maps/api";

const LocationAlerts = () => {
  const location = useLocation();
  const ref = useRef();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [totalRecords, setTotalRecords] = useState(0);

  // Single Entry View Details Modal State
  const [detailsPopup, setDetailsPopup] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);

  useEffect(() => {
    document.title = "Officer Location Alerts || Officer Apps";
    window.scrollTo(0, 0);
    fetchLocationAlerts(currentPage, limit);
  }, [currentPage, limit]);

  // Auto-open single entry popup when arriving from push notification or header notifications
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const idFromUrl = params.get("id") || params.get("alertId");
    const targetId =
      idFromUrl ||
      location.state?.alertId ||
      location.state?.notification?.alertId ||
      location.state?.notification?._id;

    if (targetId && alerts.length > 0) {
      const found = alerts.find(
        (item) =>
          item._id === targetId ||
          item.clockId === targetId ||
          item.id === targetId ||
          item.officerId?._id === targetId
      );
      if (found) {
        setSelectedAlert(found);
        setDetailsPopup(true);
        return;
      }
    }

    if (location.state?.notification) {
      const noti = location.state.notification;
      if (noti.location || noti.distanceFromSite || noti.siteId || noti.officerId) {
        setSelectedAlert(noti);
        setDetailsPopup(true);
      }
    }
  }, [location.search, location.state, alerts]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const fetchLocationAlerts = (page = currentPage, currentLimit = limit) => {
    ref.current.continuousStart();
    setLoading(true);
    DataService.getChekoutAlerts(page, currentLimit)
      .then((res) => {
        if (res?.data?.data) {
          const list = Array.isArray(res.data.data)
            ? res.data.data
            : res.data.data.records || res.data.data.alerts || [];
          setAlerts(list);
          const total =
            res.data.totalRecords ??
            res.data.total ??
            res.data.count ??
            res.data.totalCount ??
            res.data.data?.totalRecords ??
            list.length;
          setTotalRecords(total);
        }
        ref.current.complete();
        setLoading(false);
      })
      .catch((err) => {
        toast.error("Failed to fetch location alerts");
        console.error(err);
        ref.current.complete();
        setLoading(false);
      });
  };

  const hasOfficerCoords =
    selectedAlert?.location?.latitude !== undefined &&
    selectedAlert?.location?.latitude !== null &&
    selectedAlert?.location?.longitude !== undefined &&
    selectedAlert?.location?.longitude !== null &&
    !isNaN(Number(selectedAlert.location.latitude)) &&
    !isNaN(Number(selectedAlert.location.longitude));

  const hasSiteCoords =
    selectedAlert?.siteId?.geofenceCenter?.latitude !== undefined &&
    selectedAlert?.siteId?.geofenceCenter?.latitude !== null &&
    selectedAlert?.siteId?.geofenceCenter?.longitude !== undefined &&
    selectedAlert?.siteId?.geofenceCenter?.longitude !== null &&
    !isNaN(Number(selectedAlert.siteId.geofenceCenter.latitude)) &&
    !isNaN(Number(selectedAlert.siteId.geofenceCenter.longitude));

  const defaultCenter = { lat: 34.0522, lng: -118.2437 };

  const mapCenter = hasOfficerCoords
    ? {
        lat: Number(selectedAlert.location.latitude),
        lng: Number(selectedAlert.location.longitude),
      }
    : hasSiteCoords
    ? {
        lat: Number(selectedAlert.siteId.geofenceCenter.latitude),
        lng: Number(selectedAlert.siteId.geofenceCenter.longitude),
      }
    : defaultCenter;

  const handleMapLoad = (map) => {
    if (window.google && (hasOfficerCoords || hasSiteCoords)) {
      const bounds = new window.google.maps.LatLngBounds();
      if (hasOfficerCoords) {
        bounds.extend({
          lat: Number(selectedAlert.location.latitude),
          lng: Number(selectedAlert.location.longitude),
        });
      }
      if (hasSiteCoords) {
        bounds.extend({
          lat: Number(selectedAlert.siteId.geofenceCenter.latitude),
          lng: Number(selectedAlert.siteId.geofenceCenter.longitude),
        });
      }
      if (hasOfficerCoords && hasSiteCoords) {
        map.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });
      } else {
        map.setCenter(mapCenter);
        map.setZoom(14);
      }
    }
  };

  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Location Alerts"
            menu="Alerts"
            toggleSidebar={toggleSidebar}
          />
          <div className="officersSec">
            <h3 className="colorHeadThree mb-3">Officer Location Alerts</h3>

            {loading ? (
              <div className="text-center mt-4">
                <Spinner />
              </div>
            ) : alerts?.length > 0 ? (
              <>
                <div className="tableScroller">
                  <table className="table table-striped table-bordered align-middle">
                    <thead style={{ whiteSpace: "nowrap" }}>
                      <tr>
                        <th>Officer Name</th>
                        <th>Site</th>
                        <th>Date</th>
                        <th>Message</th>
                        <th>Distance (m)</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody style={{ whiteSpace: "nowrap" }}>
                      {alerts.map((item, index) => (
                        <tr key={index}>
                          <td>
                            {item?.officerId?.firstName}{" "}
                            {item?.officerId?.lastName}
                          </td>
                          <td>{item?.siteId?.siteName || "-"}</td>
                          <td>
                            {item?.createdAt
                              ? moment(item.createdAt)
                                  .tz("America/Los_Angeles")
                                  .format("MMM D, YYYY, h:mm:ss A")
                              : "-"}
                          </td>
                          <td>{item?.message || "-"}</td>
                          <td>
                            {item?.distanceFromSite !== undefined && item?.distanceFromSite !== null
                              ? Math.round(item.distanceFromSite)
                              : "-"}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                              style={{
                                fontSize: "11px",
                                fontWeight: "600",
                                lineHeight: "1",
                                paddingTop: "4px",
                                paddingBottom: "4px",
                              }}
                              onClick={() => {
                                setSelectedAlert(item);
                                setDetailsPopup(true);
                              }}
                              title="View Details"
                            >
                              <i className="fas fa-eye" style={{ fontSize: "10px" }}></i> Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination
                  page={currentPage}
                  limit={limit}
                  totalRecords={totalRecords}
                  onPageChange={(newPage) => setCurrentPage(newPage)}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setCurrentPage(1);
                  }}
                  rowsPerPageOptions={[10, 15, 25, 50, 100]}
                />
              </>
            ) : (
              <div className="text-center mt-4">
                <img src={NotFound} alt="noData" className="noData mb-2" />
                <p className="m-0">No Location Alerts Found.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Single Entry View Modal matching Clock In/Out Details design */}
      {detailsPopup && selectedAlert && (
        <div className="detPopupOuter" style={{ padding: "15px", overflowY: "auto", zIndex: 100000 }}>
          <div
            className="detPopupInner shadow-lg border-0 my-auto"
            style={{
              borderRadius: "16px",
              maxWidth: "1050px",
              width: "100%",
              minWidth: "0",
              overflow: "hidden",
              background: "#ffffff",
            }}
          >
            {/* Modal Header */}
            <div
              className="d-flex align-items-center justify-content-between px-3 px-md-4 py-3 border-bottom"
              style={{ backgroundColor: "#f8fafc" }}
            >
              <div className="d-flex align-items-center gap-2">
                <div
                  className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                  style={{
                    width: "36px",
                    height: "36px",
                    backgroundColor: "#084E8A",
                    color: "#fff",
                  }}
                >
                  <i className="fas fa-map-marker-alt" style={{ fontSize: "16px" }}></i>
                </div>
                <h5 className="m-0 fw-bold" style={{ color: "#0f172a", fontSize: "18px" }}>
                  Location Alert Details
                </h5>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedAlert(null);
                  setDetailsPopup(false);
                }}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: "#fee2e2",
                  color: "#ef4444",
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-3 p-md-4" style={{ maxHeight: "80vh", overflowY: "auto" }}>
              {/* Assigned Officer Header Card */}
              <div
                className="p-3 mb-4 rounded-3 d-flex flex-wrap align-items-center justify-content-between gap-2 border"
                style={{
                  backgroundColor: "#f0f4f8",
                  borderColor: "#cbd5e1",
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle text-white fw-bold shadow-sm flex-shrink-0"
                    style={{
                      width: "44px",
                      height: "44px",
                      backgroundColor: "#084E8A",
                      fontSize: "18px",
                    }}
                  >
                    <i className="fas fa-user-shield"></i>
                  </div>
                  <div>
                    <small className="text-uppercase fw-bold text-muted" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>
                      Assigned Officer
                    </small>
                    <h6 className="m-0 fw-bold text-dark" style={{ fontSize: "16px" }}>
                      {selectedAlert?.officerId?.firstName || "-"} {selectedAlert?.officerId?.lastName || ""}
                    </h6>
                  </div>
                </div>

                <span
                  className="badge rounded-pill px-3 py-2 text-capitalize"
                  style={{ backgroundColor: "#dc2626", color: "#fff", fontSize: "12px", fontWeight: "600" }}
                >
                  <i className="fas fa-exclamation-triangle me-1"></i> Out of Geofence
                </span>
              </div>

              {/* Two-Column Grid: Details + Map */}
              <div className="row g-4">
                {/* Left Column: Details Cards */}
                <div className="col-12 col-lg-6">
                  <div
                    className="card border-0 shadow-sm"
                    style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0" }}
                  >
                    <div
                      className="card-header py-2 px-3 d-flex align-items-center gap-2 border-bottom"
                      style={{ backgroundColor: "#fef2f2", borderBottomColor: "#fee2e2" }}
                    >
                      <i className="fas fa-exclamation-circle text-danger" style={{ fontSize: "16px" }}></i>
                      <h6 className="m-0 fw-bold text-danger" style={{ fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        Alert Information
                      </h6>
                    </div>
                    <div className="card-body p-3 bg-white" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {/* Alert Date */}
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                        <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                          <i className="far fa-clock me-1 text-secondary"></i> Alert Date:
                        </span>
                        <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                          {selectedAlert?.createdAt
                            ? moment(selectedAlert.createdAt)
                                .tz("America/Los_Angeles")
                                .format("MMM D, YYYY, h:mm:ss A")
                            : "-"}
                        </span>
                      </div>

                      {/* Site */}
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                        <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                          <i className="fas fa-map-marker-alt me-1 text-secondary"></i> Site:
                        </span>
                        <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                          {selectedAlert?.siteId?.siteName || "-"}
                        </span>
                      </div>

                      {/* Distance From Site */}
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                        <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                          <i className="fas fa-ruler-horizontal me-1 text-secondary"></i> Distance From Site:
                        </span>
                        <span className="fw-bold text-danger" style={{ fontSize: "13px" }}>
                          {selectedAlert?.distanceFromSite !== undefined && selectedAlert?.distanceFromSite !== null
                            ? `${selectedAlert.distanceFromSite >= 1000 ? (selectedAlert.distanceFromSite / 1000).toFixed(2) + " km" : Math.round(selectedAlert.distanceFromSite) + " m"} (${Math.round(selectedAlert.distanceFromSite)} m)`
                            : "-"}
                        </span>
                      </div>

                      {/* Allowed Geofence Radius */}
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                        <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                          <i className="fas fa-bullseye me-1 text-secondary"></i> Allowed Geofence:
                        </span>
                        <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                          {selectedAlert?.siteId?.geofenceRadius
                            ? `${selectedAlert.siteId.geofenceRadius} m`
                            : "-"}
                        </span>
                      </div>

                      {/* Officer Coordinates */}
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                        <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                          <i className="fas fa-crosshairs me-1 text-secondary"></i> Officer Coordinates:
                        </span>
                        <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                          {selectedAlert?.location?.latitude !== undefined && selectedAlert?.location?.longitude !== undefined
                            ? `${Number(selectedAlert.location.latitude).toFixed(6)}, ${Number(selectedAlert.location.longitude).toFixed(6)}`
                            : "-"}
                        </span>
                      </div>

                      {/* Site Geofence Center */}
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                        <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                          <i className="fas fa-map-pin me-1 text-secondary"></i> Site Center:
                        </span>
                        <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                          {selectedAlert?.siteId?.geofenceCenter?.latitude !== undefined && selectedAlert?.siteId?.geofenceCenter?.longitude !== undefined
                            ? `${Number(selectedAlert.siteId.geofenceCenter.latitude).toFixed(6)}, ${Number(selectedAlert.siteId.geofenceCenter.longitude).toFixed(6)}`
                            : "-"}
                        </span>
                      </div>

                      {/* Alert Message */}
                      <div className="mt-1">
                        <span className="text-muted fw-semibold d-block mb-1" style={{ fontSize: "13px" }}>
                          <i className="fas fa-comment-alt me-1 text-secondary"></i> Alert Message:
                        </span>
                        <div
                          className="p-2 rounded"
                          style={{
                            backgroundColor: "#fef2f2",
                            border: "1px solid #fee2e2",
                            color: "#991b1b",
                            fontSize: "13px",
                            fontWeight: "500",
                            wordBreak: "break-word",
                          }}
                        >
                          {selectedAlert?.message || "Officer not at site"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Google Map */}
                <div className="col-12 col-lg-6">
                  <div
                    className="shadow-sm overflow-hidden"
                    style={{ borderRadius: "12px", border: "1px solid #cbd5e1", height: "100%", minHeight: "380px" }}
                  >
                    <GoogleMap
                      mapContainerStyle={{ width: "100%", height: "100%", minHeight: "380px" }}
                      center={mapCenter}
                      zoom={13}
                      onLoad={handleMapLoad}
                    >
                      {/* Officer Pin */}
                      {hasOfficerCoords && (
                        <Marker
                          position={{
                            lat: Number(selectedAlert.location.latitude),
                            lng: Number(selectedAlert.location.longitude),
                          }}
                          label={{
                            text: "Officer",
                            color: "white",
                            fontSize: "11px",
                            fontWeight: "bold",
                          }}
                        />
                      )}

                      {/* Site Pin & Geofence Circle */}
                      {hasSiteCoords && (
                        <>
                          <Marker
                            position={{
                              lat: Number(selectedAlert.siteId.geofenceCenter.latitude),
                              lng: Number(selectedAlert.siteId.geofenceCenter.longitude),
                            }}
                            label={{
                              text: "Site",
                              color: "white",
                              fontSize: "11px",
                              fontWeight: "bold",
                            }}
                          />
                          <Circle
                            center={{
                              lat: Number(selectedAlert.siteId.geofenceCenter.latitude),
                              lng: Number(selectedAlert.siteId.geofenceCenter.longitude),
                            }}
                            radius={Number(selectedAlert.siteId.geofenceRadius) || 500}
                            options={{
                              fillColor: "#084e8a",
                              fillOpacity: 0.18,
                              strokeColor: "#084e8a",
                              strokeOpacity: 0.8,
                              strokeWeight: 2,
                            }}
                          />
                        </>
                      )}
                    </GoogleMap>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LocationAlerts;
