import React, { useState, useRef, useEffect } from "react";
import { GoogleMap, LoadScript, Marker, Circle } from "@react-google-maps/api";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const EditSite = ({ setEditSitePopUp, selectedSiteId }) => {
  const [map, setMap] = useState(null);
  // const [center, setCenter] = useState({ lat: 37.7749, lng: -122.4194 }); // Default location (San Francisco)
  // const [geofence, setGeofence] = useState({ radius: 500, center: null });
  // const inputRef = useRef(null);
  const [activeTab, setActiveTab] = useState("Site Location");
  const [clients, setClients] = useState([]);
  const [equipmentTypeData, setEquipmentTypeData] = useState([]);
  const [incidentTypeData, setIncidentTypeData] = useState([]);
  const [observationType, setObservationType] = useState([]);
  const [maintenanceType, setMaintenanceType] = useState([]);
  const [parkingViolationType, setParkingViolationType] = useState([]);
  const [visitorIdTypeType, setVisitorIdTypeType] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [siteName, setSiteName] = useState("");
  const [reportingEnable, setReportingEnable] = useState("");
  const [reportDuration, setReportDuration] = useState("8_hours");
  const [tourTracking, setTourTracking] = useState("");
  const [hipaaComplaint, setHipaaComplaint] = useState("");
  const [loading, setLoading] = useState(false);
  const [incident, setIncident] = useState(false);
  const [editable, setEditable] = useState(false);
  const [dailyActivityApprovalRequired, setDailyActivityApprovalRequired] =
    useState(false);
  const [dailyActivityEditable, setDailyActivityEditable] = useState(false);
  const [dAREmail, setDAREmail] = useState(false);
  const [fieldInspectionAR, setFieldInspectionAR] = useState(false);
  const [fieldInspectionE, setFieldInspectionE] = useState(false);
  const [tourStopScanEmail, setTourStopScanEmail] = useState(false);
  const [tourExceptionEmail, setTourExceptionEmail] = useState(false);
  const [selectedIncidentType, setSelectedIncidentType] = useState(null);
  const [selectedObserVationType, setSelectedObserVationType] = useState(null);
  const [selectedMaintenanceType, setSelectedMaintenanceType] = useState(null);
  const [selectedParkingType, setSelectedParkingType] = useState(null);
  const [selectedEquipmentType, setSelectedEquipmentType] = useState(null);
  const [timeSendDaily, setTimeSendDaily] = useState(null);
  const [selectedVisitorIDType, setSelectedVisitorIDType] = useState(null);
  const [landlineOnly, setLandlineOnly] = useState(false);
  const [phoneLandLineOne, setPhoneLandLineOne] = useState("");
  const [phoneLandLineTwo, setPhoneLandLineTwo] = useState("");
  const [minuteChecks, setMinuteChecks] = useState("");
  const [minimumTotalScans, setMinimumTotalScans] = useState("");
  const [minimumStopScans, setMinimumStopScans] = useState("");
  const [tourTrackerScan, setTourTrackerScan] = useState(false);
  const [checkForClockIn, setCheckForClockIn] = useState("");
  const [beforeStartTime, setBeforeStartTime] = useState("");
  const [afterStartTime, setAfterStartTime] = useState("");
  const [checkForClockOut, setCheckForClockOut] = useState(false);
  const [minuteEndTime, setMinuteEndTime] = useState("");
  const [afterEndTime, setAfterEndTime] = useState("");
  const [notificationSupervisor, setNotificationSupervisor] = useState(false);
  const [geofenceAlert, setGeofenceAlert] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [supervisorData, setSupervisorData] = useState([]);

  const navigate = useNavigate();

  const handleChange = (event) => {
    setSelectedClientId(event.target.value);
  };

  const getAllClients = () => {
    DataService.getClients().then((data) => {
      setClients(data?.data?.data);
    });
  };
  useEffect(() => {
    getAllClients();
    getEquipmentType();
    getIncidentType();
    getObservationType();
    getMaintenanceType();
    getParkingViolationType();
    getVisitorIdTypeType();
    getSiteById();
    getSupervisorOfficer();
  }, []);

  const getIncidentType = () => {
    DataService.getIncidentType()
      .then((response) => {
        const types = response?.data?.data || [];
        setIncidentTypeData(types);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };
  const getObservationType = () => {
    DataService.getObservationType()
      .then((response) => {
        const types = response?.data?.data || [];
        setObservationType(types);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };
  const getMaintenanceType = () => {
    DataService.getMaintenanceType()
      .then((response) => {
        const types = response?.data?.data || [];
        setMaintenanceType(types);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };
  const getParkingViolationType = () => {
    DataService.getParkingViolationType()
      .then((response) => {
        const types = response?.data?.data || [];
        setParkingViolationType(types);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };
  const getEquipmentType = () => {
    DataService.getEquipmentType()
      .then((response) => {
        const types = response?.data?.data || [];
        setEquipmentTypeData(types);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };
  const getVisitorIdTypeType = () => {
    DataService.getVisitorIdTypeType()
      .then((response) => {
        const types = response?.data?.data || [];
        setVisitorIdTypeType(types);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };
  const getSupervisorOfficer = () => {
    DataService.getSupervisorOfficer()
      .then((data) => {
        setSupervisorData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };

  // const getSiteById = () => {
  //   DataService.getSitesById(selectedSiteId)
  //     .then((data) => {
  //       // setSiteData(data?.data?.data);
  //       setSelectedClientId(data?.data?.data?.clientId);
  //       setSiteName(data?.data?.data?.siteName);
  //       setReportingEnable(data?.data?.data?.reportingEnabled);
  //       setTourTracking(data?.data?.data?.tourTrackingEnabled);
  //       setHipaaComplaint(data?.data?.data?.HIPAACompliant);
  //       setPhoneLandLineOne(data?.data?.data?.landline1);
  //       setPhoneLandLineTwo(data?.data?.data?.landline2);
  //     })
  //     .catch((error) => {
  //       console.error("Error fetching observation types:", error);
  //     });
  // };
  const getSiteById = () => {
    DataService.getSitesById(selectedSiteId)
      .then((data) => {
        const siteData = data?.data?.data;
        setSelectedClientId(siteData?.clientId);
        setSiteName(siteData?.siteName);
        setReportDuration(siteData?.emailSendingDuration);
        setReportingEnable(siteData?.reportingEnabled);
        setTourTracking(siteData?.tourTrackingEnabled);
        setHipaaComplaint(siteData?.HIPAACompliant);
        setPhoneLandLineOne(siteData?.landline1);
        setPhoneLandLineTwo(siteData?.landline2);
        setIncident(siteData?.incidentEnabled);
        setEditable(siteData?.incidentEditable);
        setDailyActivityApprovalRequired(siteData?.dailyActivityEnabled);
        setDailyActivityEditable(siteData?.dailyActivityEditable);
        setDAREmail(siteData?.dailyActivityEmail);
        setFieldInspectionAR(siteData?.fieldInspectionEnabled);
        setFieldInspectionE(siteData?.fieldInspectionEditable);
        setTourStopScanEmail(siteData?.tourStopScansEmail);
        setTourExceptionEmail(siteData?.tourException);
        setSelectedIncidentType(siteData?.incidentTypeListId || null);
        setSelectedObserVationType(siteData?.observationTypeListId || null);
        setSelectedMaintenanceType(siteData?.maintenanceTypeListId || null);
        setSelectedParkingType(siteData?.parkingViolationTypeListId || null);
        setSelectedEquipmentType(siteData?.equipmentTypeListId || null);
        setTimeSendDaily(siteData?.tourStopTimeToSendDaily || null);
        setSelectedVisitorIDType(siteData?.visitorIdTypeListId || null);
        setLandlineOnly(siteData?.landlineOnly);
        setTourTrackerScan(siteData?.checkTourTrackerScanActivity);
        setMinuteChecks(siteData?.scansCheckInterval);
        setMinimumTotalScans(siteData?.minimumScanCount);
        setMinimumStopScans(siteData?.minimumStopsScanned);
        setCheckForClockIn(siteData?.checkForClockIn);
        setCheckForClockIn(siteData?.checkForClockIn);
        setBeforeStartTime(siteData?.clockInWindowBefore);
        setAfterStartTime(siteData?.clockInWindowAfter);
        setCheckForClockOut(siteData?.checkForClockOut);
        setMinuteEndTime(siteData?.clockOutWindowBefore);
        setAfterEndTime(siteData?.clockOutWindowAfter);
        setNotificationSupervisor(siteData?.smsToSupervisor);
        setGeofenceAlert(siteData?.sendGeoFenceAlert);
        setSelectedIds(siteData?.assignedSupervisor);
        const { latitude, longitude } = siteData.geofenceCenter;
        const radius = siteData.geofenceRadius;
        setCenter({ lat: latitude, lng: longitude });
        setGeofence({
          center: { lat: latitude, lng: longitude },
          radius: radius || 402.336,
        });
      })
      .catch((error) => {
        console.error("Error fetching site data:", error);
      });
  };

  const handleAddSites = (e) => {
    e.preventDefault();
    setBtnloading(true);
    let incidentEnabled = false;
    let incidentEditable = false;

    if (incident) {
      incidentEnabled = true;
    } else if (editable) {
      incidentEditable = true;
    }
    let dailyActivityEnabled = false;
    let dailyActivityEditable = false;

    if (dailyActivityApprovalRequired) {
      dailyActivityEnabled = true;
    } else if (dailyActivityEditable) {
      dailyActivityEditable = true;
    }

    let fieldInspectionEnabled = false;
    let fieldInspectionEditable = false;
    if (dailyActivityApprovalRequired) {
      fieldInspectionEnabled = true;
    } else if (dailyActivityEditable) {
      fieldInspectionEditable = true;
    }

    const latitude = geofence.center?.lat;
    const longitude = geofence.center?.lng;

    const data = {
      clientId: selectedClientId,
      siteName: siteName,
      emailSendingDuration: reportDuration,
      reportingEnabled: true,
      tourTrackingEnabled: true,
      HIPAACompliant: true,
      checkForClockIn: checkForClockIn ? true : false,
      clockInWindowAfter: Number(afterStartTime),
      clockInWindowBefore: Number(beforeStartTime),
      incidentEnabled: incidentEnabled,
      incidentEditable: incidentEditable,
      dailyActivityEnabled: dailyActivityEnabled,
      dailyActivityEditable: dailyActivityEditable,
      dailyActivityEmail: dAREmail ? true : false,
      fieldInspectionEnabled: fieldInspectionEnabled,
      fieldInspectionEditable: fieldInspectionEditable,
      tourStopScansEmail: tourStopScanEmail ? true : false,
      tourException: tourExceptionEmail ? true : false,
      incidentTypeListId: selectedIncidentType || null,
      observationTypeListId: selectedObserVationType || null,
      maintenanceTypeListId: selectedMaintenanceType || null,
      parkingViolationTypeListId: selectedParkingType || null,
      equipmentTypeListId: selectedEquipmentType || null,
      tourStopTimeToSendDaily: timeSendDaily || null,
      visitorIdTypeListId: selectedVisitorIDType || null,
      checkForClockOut: checkForClockOut ? true : false,
      clockOutWindowBefore: minuteEndTime,
      clockOutWindowAfter: afterEndTime,
      minimumScanCount: Number(minimumTotalScans),
      minimumStopsScanned: Number(minimumStopScans),
      landlineOnly: landlineOnly ? true : false,
      landline1: phoneLandLineOne,
      landline2: phoneLandLineTwo,
      smsToSupervisor: notificationSupervisor ? true : false,
      sendGeoFenceAlert: geofenceAlert ? true : false,
      scansCheckInterval: minuteChecks,
      checkTourTrackerScanActivity: tourTrackerScan ? true : false,
      assignedSupervisor: selectedIds,
      geofenceCenter: {
        latitude,
        longitude,
      },
      geofenceRadius: geofence.radius,
    };
    setLoading(true);
    DataService.updateSitesById(selectedSiteId, data)
      .then(() => {
        setTimeout(() => {
          navigate("/sites");
          window.location.reload();
          setEditSitePopUp(false);
        }, 3000);
        toast.success("Site Updated Successfully!");
        setLoading(false);
        setBtnloading(false);
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnloading(false);
        toast.error(resMessage, {});
      });
  };

  // const handleAddSites = (e) => {
  //   e.preventDefault();
  //   let IRApprovalRequired;
  //   if (incident) {
  //     IRApprovalRequired = true;
  //   } else if (editable) {
  //     IRApprovalRequired = true;
  //   } else {
  //     IRApprovalRequired = false;
  //   }
  //   let DARApprovalRequired;
  //   if (dailyActivityApprovalRequired) {
  //     DARApprovalRequired = true;
  //   } else if (dailyActivityEditable) {
  //     DARApprovalRequired = true;
  //   } else {
  //     DARApprovalRequired = false;
  //   }
  //   const data = {
  //     clientId: selectedClientId,
  //     siteName: siteName,
  //     reportingEnabled: reportingEnable ? true : false,
  //     tourTrackingEnabled: tourTracking ? true : false,
  //     HIPAACompliant: hipaaComplaint ? true : false,
  //     checkClockIn: checkForClockIn ? true : false,
  //     // clockInWindowAfter: Number(afterStartTime),
  //     clockInWindowBefore: Number(beforeStartTime),
  //     //   IRApprovalRequired: IRApprovalRequired,
  //     //   DARApprovalRequired: DARApprovalRequired,
  //     //   DAREmail: dAREmail ? true : false,
  //     //   tourStopScanEmail: tourStopScanEmail ? true : false,
  //     //   tourExceptionEmail: tourExceptionEmail ? true : false,
  //     //   IncidentTypeListId:selectedIncidentType,
  //     //   ObservationTypeListId: selectedObserVationType,
  //     //   MaintenanceTypeListId: selectedMaintenanceType,
  //     //   ParkingViolationTypeListId: selectedParkingType,
  //     //   EquipmentTypeListId: selectedEquipmentType,
  //     //   timeSendDaily: timeSendDaily,
  //     //   VisitorIdTypeListId: selectedVisitorIDType,
  //     //   checkForClockOut: checkForClockOut ? true : false,
  //     //   minuteEndTime: minuteEndTime,
  //     // afterEndTime: afterEndTime,
  //     clockOutWindowAfter: 0,
  //     clockOutWindowBefore: 0,
  //     checkOTTScans: false,
  //     minimumScanCount: Number(minimumTotalScans),
  //     minimumStopsScanned: Number(minimumStopScans),
  //     //   landlineOnly: landlineOnly ? true : false,
  //     landline1: phoneLandLineOne,
  //     landline2: phoneLandLineTwo,
  //     smsToSupervisor: notificationSupervisor ? true : false,
  //     sendGeoFenceAlert: geofenceAlert ? true : false,
  //     //   ScansCheckInterval:minuteChecks,
  //     //   tourTrackerScan:tourTrackerScan? true : false,
  //   };
  //   setLoading(true);
  //   DataService.updateSitesById(selectedSiteId, data)
  //     .then(() => {
  //       setTimeout(() => {
  //         navigate("/sites");
  //         window.location.reload();
  //         setEditSitePopUp(false);
  //       }, 3000);
  //       toast.success("Site Updated Successfully!");
  //       setLoading(false);
  //     })
  //     .catch((error) => {
  //       setLoading(false);
  //       const resMessage =
  //         (error.response &&
  //           error.response.data &&
  //           error.response.data.message) ||
  //         error.message ||
  //         error.toString();
  //       toast.error(resMessage, {});
  //     });
  // };

  const [center, setCenter] = useState({
    lat: 39.8283,
    lng: -98.5795,
  });
  const [geofence, setGeofence] = useState({ center: null, radius: 0 });
  const inputRef = useRef(null);
  const [isMapVisible, setIsMapVisible] = useState(false);

  const handleSearchLocation = () => {
    const address = inputRef.current.value;
    geocodeAddress(address);
  };

  const geocodeAddress = (address) => {
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      if (status === window.google.maps.GeocoderStatus.OK) {
        const location = results[0].geometry.location;
        setCenter({ lat: location.lat(), lng: location.lng() });
        setGeofence({
          center: { lat: location.lat(), lng: location.lng() },
          // radius: 402.336,
          radius: 2000.336,
        });
      } else {
        console.error(
          "Geocode was not successful for the following reason: " + status
        );
      }
    });
  };

  const handleMapLoad = (map) => {
    window.google.maps.event.trigger(map, "resize");
    if (center) {
      map.setCenter(center);
    }
  };

  useEffect(() => {
    if (activeTab === "Site Location") {
      setIsMapVisible(true);
    } else {
      setIsMapVisible(false);
    }
  }, [activeTab]);

  const handleCancelPopUp = () => {
    setEditSitePopUp(false);
    window.location.reload();
  };

  const handleCheckboxChange = (id) => {
    setSelectedIds((prevSelectedIds) => {
      if (prevSelectedIds.includes(id)) {
        // If already selected, remove it from the array
        return prevSelectedIds.filter((selectedId) => selectedId !== id);
      } else {
        // Otherwise, add it to the array
        return [...prevSelectedIds, id];
      }
    });
  };

  // Function to handle select all checkbox
  const handleSelectAll = () => {
    if (selectAll) {
      // If already selected all, deselect everything
      setSelectedIds([]);
      setSelectAll(false);
    } else {
      // Otherwise, select all IDs
      const allIds = supervisorData.map((supervisor) => supervisor._id);
      setSelectedIds(allIds);
      setSelectAll(true);
    }
  };

  // Effect to update the selectAll state when individual checkboxes are toggled
  useEffect(() => {
    if (
      selectedIds.length === supervisorData.length &&
      supervisorData.length > 0
    ) {
      setSelectAll(true);
    } else {
      setSelectAll(false);
    }
  }, [selectedIds, supervisorData]);
  return (
    <>
      <div className="main-sec-popup ">
        <div className="inner-sec-popup add-site-pop-width" data-aos="zoom-in">
          <div className="top-bar-sec-pop-up top-bar-flex">
            <h4>Edit Site</h4>
            <i class="fas fa-times" onClick={handleCancelPopUp}></i>
            {/* <i class="fas fa-times" onClick={() => setEditSitePopUp(false)}></i> */}
          </div>
          <div className="main_inner_sec">
            <div className="Site_first_inner">
              <div className="label_main">
                <div className="left-side-label">
                  <label>
                    <span className="red-icon">*</span> Client:
                  </label>
                </div>
                <div className="label_input-inner">
                  <select onChange={handleChange} value={selectedClientId}>
                    <option>--Select Client--</option>
                    {clients.length > 0 ? (
                      clients.map((item) => {
                        return (
                          <>
                            <option key={item._id} value={item._id}>
                              {item.companyName}
                            </option>
                          </>
                        );
                      })
                    ) : (
                      <option>--No Client Found--</option>
                    )}
                  </select>
                </div>
              </div>
              <div className="label_main">
                <div className="left-side-label">
                  <label>
                    {" "}
                    <span className="red-icon">*</span> Site Name:
                  </label>
                </div>
                <div className="label_input-inner">
                  <input
                    type="text"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                  />
                </div>
              </div>
              <div className="label_main">
                <div className="left-side-label">
                  <label>
                    {" "}
                    <span className="red-icon">*</span> Reports Email Duration:
                  </label>
                </div>
                <div className="label_input-inner">
                  <select
                    value={reportDuration}
                    onChange={(e) => setReportDuration(e.target.value)}
                  >
                    <option>--Select Report Email Time--</option>
                    <option value="8_hours">8 Hours</option>
                    <option value="1_day">1 Day</option>
                    <option value="1_week">1 Week</option>
                    <option value="1_month">1 Month</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="Site_second_inner">
              {/* <div className="label_main">
                <div className="left-side-label">
                  <label>Reporting Enabled</label>
                </div>
                <div className="label_input-inner">
                  <input
                    type="checkbox"
                    checked={reportingEnable}
                    onChange={(e) => setReportingEnable(e.target.checked)}
                  />
                </div>
              </div>
              <div className="label_main">
                <div className="left-side-label">
                  <label>Tour Tracking Enabled</label>
                </div>
                <div className="label_input-inner">
                  <input
                    type="checkbox"
                    checked={tourTracking}
                    onChange={(e) => setTourTracking(e.target.checked)}
                  />
                </div>
              </div> */}
            </div>
            <div className="Site_third_inner">
              {/* <div className="label_main">
                <div className="left-side-label">
                  <label>HIPAA Compliant</label>
                </div>
                <div className="label_input-inner">
                  <input
                    type="checkbox"
                    checked={hipaaComplaint}
                    onChange={(e) => setHipaaComplaint(e.target.checked)}
                  />
                </div>
              </div> */}
            </div>
          </div>

          <div className="main_tabs_area">
            <div className="all_tabs_maps">
              <div className="tab-buttons">
                <button
                  className={activeTab === "Site Location" ? "active" : ""}
                  onClick={() => setActiveTab("Site Location")}
                >
                  Site Location
                </button>
                <button
                  className={activeTab === "Report Options" ? "active" : ""}
                  onClick={() => setActiveTab("Report Options")}
                >
                  Report Options
                </button>
                <button
                  className={
                    activeTab === "Supervisor Assignment" ? "active" : ""
                  }
                  onClick={() => setActiveTab("Supervisor Assignment")}
                >
                  Supervisor Assignment
                </button>
                <button
                  className={
                    activeTab === "Smart Feature Settings" ? "active" : ""
                  }
                  onClick={() => setActiveTab("Smart Feature Settings")}
                >
                  Smart Feature Settings
                </button>
              </div>
            </div>

            <div className="tab-content">
              <LoadScript googleMapsApiKey="AIzaSyAGeP0s481plfCUamvgq-K2TclHOqMb5qY">
                {activeTab === "Site Location" && (
                  <div className="main_tabs_maps">
                    <div style={{ padding: "10px" }}>
                      <label style={{ marginRight: "10px" }}>
                        Address of Site:
                      </label>
                      <input
                        type="text"
                        placeholder="Enter a location"
                        ref={inputRef}
                        style={{
                          width: "300px",
                          padding: "8px",
                          marginRight: "10px",
                          borderRadius: "5px",
                          border: "1px solid #ccc",
                        }}
                      />
                      <button
                        onClick={handleSearchLocation}
                        style={{
                          padding: "8px 12px",
                          borderRadius: "5px",
                          backgroundColor: "#f3f3f4",
                          color: "#515967",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "16px",
                        }}
                      >
                        Go
                      </button>
                    </div>
                    <div className="text_area_map">
                      <p>
                        To get started, enter the full address of the Site
                        below, click "GO". Geofence Instructions: Drag the
                        circle until it is centered over the approximate center
                        point of the Site. Then drag the edge of the circle to
                        size the geofence. VERY IMPORTANT: Make the geofence
                        larger than the actual Site to allow for device location
                        inaccuracies. We recommend a 1/4 mile cushion.
                        Otherwise, officers may not be able to sign into the
                        Site or perform Tour Stop scans. More information..
                      </p>
                    </div>
                    {isMapVisible && (
                      <GoogleMap
                        key={isMapVisible ? "mapVisible" : "mapHidden"} // Change the key to force re-render
                        mapContainerStyle={{ height: "500px", width: "100%" }}
                        zoom={14}
                        center={center}
                        onLoad={handleMapLoad}
                      >
                        {geofence.center && (
                          <>
                            <Marker position={geofence.center} />
                            <Circle
                              center={geofence.center}
                              radius={geofence.radius}
                              options={{
                                fillColor: "blue",
                                fillOpacity: 0.1,
                                strokeColor: "blue",
                                strokeOpacity: 0.4,
                                strokeWeight: 2,
                                draggable: true,
                                editable: true,
                              }}
                            />
                          </>
                        )}
                      </GoogleMap>
                    )}
                  </div>
                )}
              </LoadScript>

              {activeTab === "Report Options" && (
                <div>
                  <div className="report-settings">
                    <table>
                      <thead>
                        <tr>
                          <th>Report</th>
                          <th>Approval Required</th>
                          <th>Editable</th>
                          <th>Email</th>
                          <th>Type List</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Incident</td>
                          <td>
                            <input
                              type="checkbox"
                              name="Incident"
                              checked={incident}
                              onChange={() => {
                                setIncident((prev) => !prev);
                                setEditable(false);
                              }}
                              disabled={editable}
                            />
                          </td>
                          <td>
                            <input
                              type="checkbox"
                              name="Editable"
                              checked={editable}
                              onChange={() => {
                                setEditable((prev) => !prev);
                                setIncident(false);
                              }}
                              disabled={incident}
                            />
                          </td>
                          <td>
                            <input type="checkbox" disabled></input>
                          </td>
                          <td>
                            <div className="label_inside_table">
                              <div className="label_inside_one">
                                <label>Incident Type List</label>
                              </div>
                              <div className="label_inside_two">
                                <select
                                  value={selectedIncidentType}
                                  onChange={(e) =>
                                    setSelectedIncidentType(e.target.value)
                                  }
                                >
                                  <option value="" disabled selected>
                                    Select Equipment Type
                                  </option>
                                  {incidentTypeData &&
                                  incidentTypeData.length > 0 ? (
                                    incidentTypeData.map((type) => (
                                      <option key={type.id} value={type._id}>
                                        {type?.typeName}
                                      </option>
                                    ))
                                  ) : (
                                    <option disabled>No data Found</option>
                                  )}
                                </select>
                              </div>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>Daily Activity </td>
                          <td>
                            <input
                              type="checkbox"
                              name="DailyActivityApprovalRequired"
                              checked={dailyActivityApprovalRequired}
                              onChange={() => {
                                setDailyActivityApprovalRequired(
                                  (prev) => !prev
                                );
                                setDailyActivityEditable(false);
                              }}
                              disabled={dailyActivityEditable}
                            />
                          </td>
                          <td>
                            <input
                              type="checkbox"
                              name="DailyActivityEditable "
                              checked={dailyActivityEditable}
                              onChange={() => {
                                setDailyActivityEditable((prev) => !prev);
                                setDailyActivityApprovalRequired(false);
                              }}
                              disabled={dailyActivityApprovalRequired}
                            />
                          </td>
                          <td>
                            <input
                              type="checkbox"
                              name="DAREmail "
                              checked={dAREmail}
                              onChange={() => {
                                setDAREmail((prev) => !prev);
                              }}
                            />
                          </td>
                          <td>
                            <div className="label_inside_table">
                              <div className="label_inside_one">
                                <label>Observation Type List</label>
                              </div>
                              <div className="label_inside_two">
                                <select
                                  value={selectedObserVationType}
                                  onChange={(e) =>
                                    setSelectedObserVationType(e.target.value)
                                  }
                                >
                                  <option value="" disabled selected>
                                    Select Observation Type
                                  </option>
                                  {observationType &&
                                  observationType.length > 0 ? (
                                    observationType.map((type) => (
                                      <option key={type.id} value={type._id}>
                                        {type?.typeName}
                                      </option>
                                    ))
                                  ) : (
                                    <option disabled>No data Found</option>
                                  )}
                                </select>
                              </div>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>Maintenance Request </td>
                          <td>N/A</td>
                          <td>N/A</td>
                          <td>
                            <input type="checkbox" disabled></input>
                          </td>
                          <td>
                            <div className="label_inside_table">
                              <div className="label_inside_one">
                                <label>Maintenance Type List</label>
                              </div>
                              <div className="label_inside_two">
                                <select
                                  value={selectedMaintenanceType}
                                  onChange={(e) =>
                                    setSelectedMaintenanceType(e.target.value)
                                  }
                                >
                                  <option value="" disabled selected>
                                    Select Maintenance Type
                                  </option>
                                  {maintenanceType &&
                                  maintenanceType.length > 0 ? (
                                    maintenanceType.map((type) => (
                                      <option key={type.id} value={type._id}>
                                        {type?.typeName}
                                      </option>
                                    ))
                                  ) : (
                                    <option disabled>No data Found</option>
                                  )}
                                </select>
                              </div>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>Parking Violation </td>
                          <td>N/A</td>
                          <td>N/A</td>
                          <td>
                            <input type="checkbox" disabled></input>
                          </td>
                          <td>
                            <div className="label_inside_table">
                              <div className="label_inside_one">
                                <label>Parking Violation Type List</label>
                              </div>
                              <div className="label_inside_two">
                                <select
                                  value={selectedParkingType}
                                  onChange={(e) =>
                                    setSelectedParkingType(e.target.value)
                                  }
                                >
                                  <option value="" disabled selected>
                                    Select Parking Violation Type
                                  </option>
                                  {parkingViolationType &&
                                  parkingViolationType.length > 0 ? (
                                    parkingViolationType.map((type) => (
                                      <option key={type.id} value={type._id}>
                                        {type?.typeName}
                                      </option>
                                    ))
                                  ) : (
                                    <option disabled>No data Found</option>
                                  )}
                                </select>
                              </div>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>Field Inspection </td>
                          <td>
                            <input
                              type="checkbox"
                              name="FieldInspectionAR"
                              checked={fieldInspectionAR}
                              onChange={() => {
                                setFieldInspectionAR((prev) => !prev);
                                setFieldInspectionE(false);
                              }}
                              disabled={fieldInspectionE}
                            />
                          </td>
                          <td>
                            <input
                              type="checkbox"
                              name="FieldInspectionE"
                              checked={fieldInspectionE}
                              onChange={() => {
                                setFieldInspectionE((prev) => !prev);
                                setFieldInspectionAR(false);
                              }}
                              disabled={fieldInspectionAR}
                            />
                          </td>
                          <td>
                            <input type="checkbox" disabled />
                          </td>
                          <td></td>
                        </tr>
                        <tr>
                          <td>Temperature Log </td>
                          <td>N/A</td>
                          <td>N/A</td>
                          <td>
                            <input type="checkbox" disabled />
                          </td>
                          <td>
                            <div className="label_inside_table">
                              <div className="label_inside_one">
                                <label>Equipment Type List</label>
                              </div>
                              <div className="label_inside_two">
                                <select
                                  value={selectedEquipmentType}
                                  onChange={(e) =>
                                    setSelectedEquipmentType(e.target.value)
                                  }
                                >
                                  <option value="" disabled selected>
                                    Select Equipment Type
                                  </option>
                                  {equipmentTypeData &&
                                  equipmentTypeData.length > 0 ? (
                                    equipmentTypeData.map((type) => (
                                      <option key={type.id} value={type._id}>
                                        {type?.typeName}
                                      </option>
                                    ))
                                  ) : (
                                    <option disabled>No data Found</option>
                                  )}
                                </select>
                              </div>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>Tour Stop Scans </td>
                          <td>N/A</td>
                          <td>N/A</td>
                          <td>
                            <input
                              type="checkbox"
                              name="TourStopScansEmail"
                              checked={tourStopScanEmail}
                              onChange={() => {
                                setTourStopScanEmail((prev) => !prev);
                              }}
                            />
                          </td>
                          <td></td>
                        </tr>
                        <tr>
                          <td>Tour Exception </td>
                          <td>N/A</td>
                          <td>N/A</td>
                          <td>
                            <input
                              type="checkbox"
                              name="TourExceptionEmail"
                              checked={tourExceptionEmail}
                              onChange={() => {
                                setTourExceptionEmail((prev) => !prev);
                              }}
                            />
                          </td>
                          <td>
                            <div className="label_inside_table">
                              <div className="label_inside_one">
                                <label>Time to Send Daily</label>
                              </div>
                              <div className="label_inside_two">
                                <input
                                  type="time"
                                  value={timeSendDaily}
                                  onChange={(e) =>
                                    setTimeSendDaily(e.target.value)
                                  }
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>Visitor Log </td>
                          <td>N/A</td>
                          <td>N/A</td>
                          <td>
                            <input type="checkbox" disabled></input>
                          </td>
                          <td>
                            <div className="label_inside_table">
                              <div className="label_inside_one">
                                <label>Visitor ID Type List</label>
                              </div>
                              <div className="label_inside_two">
                                <select
                                  value={selectedVisitorIDType}
                                  onChange={(e) =>
                                    setSelectedVisitorIDType(e.target.value)
                                  }
                                >
                                  <option value="" disabled selected>
                                    Select Visitor ID Violation Type
                                  </option>
                                  {visitorIdTypeType &&
                                  visitorIdTypeType.length > 0 ? (
                                    visitorIdTypeType.map((type) => (
                                      <option key={type.id} value={type._id}>
                                        {type?.typeName}
                                      </option>
                                    ))
                                  ) : (
                                    <option disabled>No data Found</option>
                                  )}
                                </select>
                              </div>
                            </div>
                          </td>
                        </tr>

                        {/*                                                 
                                                {reports.map((report, index) => (
                                                    <tr key={index}>
                                                        <td>{report.name}</td>
                                                        <td>
                                                            {report.approval === 'N/A' ? 'N/A' : (
                                                                <input
                                                                    type="checkbox"
                                                                    checked={report.approval}
                                                                    onChange={() => handleCheckboxChange(index, 'approval')}
                                                                />
                                                            )}
                                                        </td>
                                                        <td>
                                                            {report.editable === 'N/A' ? 'N/A' : (
                                                                <input
                                                                    type="checkbox"
                                                                    checked={report.editable}
                                                                    onChange={() => handleCheckboxChange(index, 'editable')}
                                                                />
                                                            )}
                                                        </td>
                                                        <td>
                                                            <input
                                                                type="checkbox"
                                                                checked={report.email}
                                                                onChange={() => handleCheckboxChange(index, 'email')}
                                                            />
                                                        </td>
                                                        <td>
                                                            {report.type === 'Time to Send Daily' ? (
                                                                <input type="time" defaultValue="07:00" />
                                                            ) : (
                                                                <select value={report.type} onChange={(e) => handleSelectChange(index, e)}>
                                                                    <option value="OfficerReports Default">-- OfficerReports Default --</option>
                                                                </select>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))} */}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "Supervisor Assignment" && (
                <div>
                  <div className="assignment_main">
                    <div className="assignment_table">
                      <table>
                        <thead>
                          <tr>
                            <th>
                              <input
                                type="checkbox"
                                checked={selectAll} // Controls the state of the select all checkbox
                                onChange={handleSelectAll} // Select/deselect all checkboxes
                              />
                              <label>Assigned</label>
                            </th>
                            <th>Supervisor</th>
                          </tr>
                        </thead>
                        <tbody>
                          {supervisorData.length > 0 ? (
                            supervisorData.map((supervisor) => (
                              <tr key={supervisor._id}>
                                <td className="td-supervisior-list">
                                  <input
                                    type="checkbox"
                                    checked={selectedIds.includes(
                                      supervisor._id
                                    )} // Controls the state of each individual checkbox
                                    onChange={() =>
                                      handleCheckboxChange(supervisor._id)
                                    } // Pass the id when checkbox changes
                                  />
                                </td>
                                <td className="td-supervisior-list">
                                  {supervisor.userName}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="2">No supervisors found.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
              {activeTab === "Smart Feature Settings" && (
                <div className="main_feature_area">
                  <div className="first_feature">
                    <h2>Clock In / Out By Phone</h2>
                    <div className="feature_item">
                      <div className="feature_label">
                        <label>Landline Only:</label>
                      </div>
                      <div className="feature_input">
                        <input
                          type="checkbox"
                          name="landlineOnly"
                          checked={landlineOnly}
                          onChange={() => setLandlineOnly((prev) => !prev)}
                        />
                      </div>
                    </div>
                    <div className="feature_item">
                      <div className="feature_label">
                        <label>
                          {landlineOnly && <span className="red-icon">*</span>}
                          Phone Line 1:
                        </label>
                      </div>
                      <div className="feature_input">
                        <input
                          type="text"
                          value={phoneLandLineOne}
                          onChange={(e) => setPhoneLandLineOne(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="feature_item">
                      <div className="feature_label">
                        <label>
                          {" "}
                          {landlineOnly && (
                            <span className="red-icon">*</span>
                          )}{" "}
                          Phone Line 2:
                        </label>
                      </div>
                      <div className="feature_input">
                        <input
                          type="text"
                          value={phoneLandLineTwo}
                          onChange={(e) => setPhoneLandLineTwo(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="second_feature">
                    <h2>
                      Officer Shift Checks - Site Defaults (can be overriden at
                      the Shift level)
                    </h2>
                    <div className="second_feature_innner">
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>Check Tour Tracker Scan Activity:</label>
                        </div>
                        <div className="feature_input">
                          <input
                            type="checkbox"
                            name="tourTrackerScan"
                            checked={tourTrackerScan}
                            onChange={() => setTourTrackerScan((prev) => !prev)}
                          />
                        </div>
                      </div>
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>
                            {tourTrackerScan && (
                              <sapn className="red-icon">*</sapn>
                            )}
                            Minutes Between Checks:
                          </label>
                        </div>
                        <div className="feature_input show-arrows">
                          <input
                            type="number"
                            className="paid-weekly-field"
                            value={minuteChecks}
                            min="30"
                            max=""
                            onChange={(e) => setMinuteChecks(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>
                            {" "}
                            {tourTrackerScan && (
                              <sapn className="red-icon">*</sapn>
                            )}
                            Minimum Total Scans:
                          </label>
                        </div>
                        <div className="feature_input show-arrows">
                          <input
                            type="number"
                            className="paid-weekly-field"
                            value={minimumTotalScans}
                            min="1"
                            max=""
                            onChange={(e) =>
                              setMinimumTotalScans(Number(e.target.value))
                            }
                          />
                        </div>
                      </div>
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>
                            {tourTrackerScan && (
                              <sapn className="red-icon">*</sapn>
                            )}
                            Minimum Unique Stops Scanned:
                          </label>
                        </div>
                        <div className="feature_input show-arrows">
                          <input
                            type="number"
                            className="paid-weekly-field"
                            value={minimumStopScans}
                            min="1"
                            max=""
                            onChange={(e) =>
                              setMinimumStopScans(Number(e.target.value))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="second_feature">
                    <div className="second_feature_innner">
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>Check for Clock In:</label>
                        </div>
                        <div className="feature_input">
                          <input
                            type="checkbox"
                            name="checkForClockIn"
                            checked={checkForClockIn}
                            onChange={() => setCheckForClockIn((prev) => !prev)}
                          />
                        </div>
                      </div>
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>
                            {checkForClockIn && (
                              <sapn className="red-icon">*</sapn>
                            )}
                            Minutes Before Start Time:
                          </label>
                        </div>
                        <div className="feature_input show-arrows">
                          <input
                            type="number"
                            className="paid-weekly-field"
                            value={beforeStartTime}
                            min="0"
                            max=""
                            onChange={(e) =>
                              setBeforeStartTime(Number(e.target.value))
                            }
                          />
                        </div>
                      </div>
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>
                            {checkForClockIn && (
                              <sapn className="red-icon">*</sapn>
                            )}
                            Minutes After Start Time:
                          </label>
                        </div>
                        <div className="feature_input show-arrows">
                          <input
                            type="number"
                            className="paid-weekly-field"
                            value={afterStartTime}
                            min="0"
                            max=""
                            onChange={(e) =>
                              setAfterStartTime(Number(e.target.value))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="second_feature">
                    <div className="second_feature_innner">
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>Check for Clock Out:</label>
                        </div>
                        <div className="feature_input">
                          <input
                            type="checkbox"
                            name="checkForClockOut"
                            checked={checkForClockOut}
                            onChange={() =>
                              setCheckForClockOut((prev) => !prev)
                            }
                          />
                        </div>
                      </div>
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>
                            {" "}
                            {checkForClockOut && (
                              <sapn className="red-icon">*</sapn>
                            )}
                            Minutes Before End Time:
                          </label>
                        </div>
                        <div className="feature_input show-arrows">
                          <input
                            type="number"
                            value={minuteEndTime}
                            onChange={(e) =>
                              setMinuteEndTime(Number(e.target.value))
                            }
                          />
                        </div>
                      </div>
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>
                            {checkForClockOut && (
                              <sapn className="red-icon">*</sapn>
                            )}
                            Minutes After End Time:
                          </label>
                        </div>
                        <div className="feature_input show-arrows">
                          <input
                            type="number"
                            value={afterEndTime}
                            onChange={(e) =>
                              setAfterEndTime(Number(e.target.value))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="second_feature">
                    <div className="second_feature_innner">
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>Send SMS Notification to Supervisor:</label>
                        </div>
                        <div className="feature_input">
                          <input
                            type="checkbox"
                            name="notificationSupervisor"
                            checked={notificationSupervisor}
                            onChange={() =>
                              setNotificationSupervisor((prev) => !prev)
                            }
                          />
                        </div>
                      </div>
                      <div className="feature_item">
                        <div className="feature_label">
                          <label>Send Geofence Alert:</label>
                        </div>
                        <div className="feature_input">
                          <input
                            type="checkbox"
                            name="geofenceAlert"
                            checked={geofenceAlert}
                            onChange={() => setGeofenceAlert((prev) => !prev)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pop-up-label-sec">
            <div className="bottom-sec-pop-btn">
              <div className="btn-sec-pop-up">
                <button
                  className="filter-button padding-btn-pop"
                  onClick={handleAddSites}
                  disabled={btnloading}
                >
                  {btnloading ? (
                    <span className="spinner-border spinner-border-sm"></span>
                  ) : (
                    <>
                      <i className="far fa-check-circle"></i> Update
                    </>
                  )}
                </button>
                <button
                  className="filter-button padding-btn-pop"
                  onClick={handleCancelPopUp}
                  // onClick={() => setEditSitePopUp(false)}
                >
                  <i class="far fa-times-circle"></i> Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditSite;
