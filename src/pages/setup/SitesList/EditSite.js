import React, { useState, useRef, useEffect } from "react";
import { GoogleMap, LoadScript, Marker, Circle } from "@react-google-maps/api";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const EditSite = ({ setEditSitePopUp, selectedSiteId }) => {
  const [activeTab, setActiveTab] = useState("Site Location");
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [siteName, setSiteName] = useState("");
  const [siteAddress, setSiteAddress] = useState("");
  const [reportDuration, setReportDuration] = useState("8_hours");
  const [loading, setLoading] = useState(false);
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
  const [fieldInspectionEnabled, setFieldInspectionEnabled] = useState(true);
  const [incidentReportEnabled, setIncidentReportEnabled] = useState(true);
  const [maintenanceReportEnabled, setMaintenanceReportEnabled] =
    useState(true);
  const [dailyActivityReportEnabled, setDailyActivityReportEnabled] =
    useState(true);
  const [parkingViolationEnabled, setParkingViolationEnabled] = useState(true);
  const [temperatureLogEnabled, setTemperatureLogEnabled] = useState(true);
  const [truckCheckInEnabled, setTruckCheckInEnabled] = useState(true);
  const [visitorEnabled, setVisitorEnabled] = useState(true);
  const [tourStopEnabled, setTourStopEnabled] = useState(true);
  const [hourlyReportEmailEnabled, setHourlyReportEmailEnabled] = useState(true);
  const [isTemporary, setIsTemporary] = useState(false);
  const [isMultipleShifts, setIsMultipleShifts] = useState(false);
  const [excludeLunchBreakFromTimesheet, setExcludeLunchBreakFromTimesheet] = useState(false);
  const [sitePost, setSitePost] = useState([]);
  const [newPostInput, setNewPostInput] = useState("");
  const [equipments, setEquipments] = useState([]);
  const [newEquipmentInput, setNewEquipmentInput] = useState("");

  const handleAddPost = () => {
    const trimmed = newPostInput.trim();
    if (!trimmed) return;
    if (sitePost.includes(trimmed)) {
      toast.error("Option already added");
      return;
    }
    setSitePost([...sitePost, trimmed]);
    setNewPostInput("");
  };

  const handleRemovePost = (indexToRemove) => {
    setSitePost(sitePost.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddEquipment = () => {
    const trimmed = newEquipmentInput.trim();
    if (!trimmed) return;
    if (equipments.includes(trimmed)) {
      toast.error("Equipment already added");
      return;
    }
    setEquipments([...equipments, trimmed]);
    setNewEquipmentInput("");
  };

  const handleRemoveEquipment = (indexToRemove) => {
    setEquipments(equipments.filter((_, idx) => idx !== indexToRemove));
  };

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
    getSiteById();
    getSupervisorOfficer();
  }, []);
  const getSupervisorOfficer = () => {
    DataService.getSupervisorOfficer()
      .then((data) => {
        setSupervisorData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };

  const getSiteById = () => {
    DataService.getSitesById(selectedSiteId)
      .then((data) => {
        const siteData = data?.data?.data;
        if (!siteData) return;

        // Basic Info
        setSelectedClientId(siteData?.clientId || "");
        setSiteName(siteData?.siteName || "");

        // Report + Time Config
        setReportDuration(siteData?.emailSendingDuration || "");

        // Clock In / Out Settings
        setCheckForClockIn(siteData?.checkForClockIn || false);
        setBeforeStartTime(siteData?.clockInWindowBefore || "");
        setAfterStartTime(siteData?.clockInWindowAfter || "");
        setCheckForClockOut(siteData?.checkForClockOut || false);
        setMinuteEndTime(siteData?.clockOutWindowBefore || "");
        setAfterEndTime(siteData?.clockOutWindowAfter || "");
        setIsTemporary(siteData?.isTemporary || false);
        // Scans / Landline / GeoFence
        setMinimumTotalScans(siteData?.minimumScanCount || "");
        setMinimumStopScans(siteData?.minimumStopsScanned || "");
        setLandlineOnly(siteData?.landlineOnly || false);
        setPhoneLandLineOne(siteData?.landline1 || "");
        setPhoneLandLineTwo(siteData?.landline2 || "");
        setNotificationSupervisor(siteData?.smsToSupervisor || false);
        setGeofenceAlert(siteData?.sendGeoFenceAlert || false);
        setMinuteChecks(siteData?.scansCheckInterval || "");
        setTourTrackerScan(siteData?.checkTourTrackerScanActivity || false);
        setSelectedIds(siteData?.assignedSupervisor || []);

        // GeoFence center and radius
        const { latitude, longitude } = siteData?.geofenceCenter || {};
        const radius = siteData?.geofenceRadius;
        setCenter({ lat: latitude, lng: longitude });
        setGeofence({
          center: { lat: latitude, lng: longitude },
          radius: radius || 500,
        });
        setSiteAddress(
          [
            siteData?.address1,
            siteData?.city,
            siteData?.state,
            siteData?.postalCode,
          ]
            .filter(Boolean)
            .join(", "),
        );
        // Email Enabled Reports
        setIncidentReportEnabled(siteData?.IREmailEnabled || false);
        setDailyActivityReportEnabled(siteData?.DAREmailEnabled || false);
        setFieldInspectionEnabled(siteData?.FIREmailEnabled || false);
        setMaintenanceReportEnabled(siteData?.MREmailEnabled || false);
        setTourStopEnabled(siteData?.TSREmailEnabled || false);
        setParkingViolationEnabled(siteData?.PVREmailEnabled || false);
        setTruckCheckInEnabled(siteData?.TLREmailEnabled || false);
        setTemperatureLogEnabled(siteData?.TCREmailEnabled || false);
        setVisitorEnabled(siteData?.VCREmailEnabled || false);
        setHourlyReportEmailEnabled(siteData?.hourlyReportEmailEnabled || false);
        setIsMultipleShifts(siteData?.isMultipleShifts || false);
        setExcludeLunchBreakFromTimesheet(siteData?.excludeLunchBreakFromTimesheet || false);
        setSitePost(Array.isArray(siteData?.sitePost) ? siteData.sitePost : []);
        setEquipments(
          Array.isArray(siteData?.equipments)
            ? siteData.equipments
            : Array.isArray(siteData?.equipment)
            ? siteData.equipment
            : []
        );
      })
      .catch((error) => {
        console.error("Error fetching site data:", error);
      });
  };

  const handleAddSites = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const latitude = geofence.center?.lat;
    const longitude = geofence.center?.lng;
    const data = {
      clientId: selectedClientId,
      siteName: siteName,
      HIPAACompliant: true,
      checkForClockIn: checkForClockIn ? true : false,
      clockInWindowAfter: Number(afterStartTime),
      clockInWindowBefore: Number(beforeStartTime),
      emailSendingDuration: reportDuration,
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
      address1: siteAddress,
      city: "",
      state: "",
      postalCode: "",
      country: "",
      IREmailEnabled: incidentReportEnabled,
      DAREmailEnabled: dailyActivityReportEnabled,
      FIREmailEnabled: fieldInspectionEnabled,
      MREmailEnabled: maintenanceReportEnabled,
      TSREmailEnabled: tourStopEnabled,
      PVREmailEnabled: parkingViolationEnabled,
      TLREmailEnabled: truckCheckInEnabled,
      TCREmailEnabled: temperatureLogEnabled,
      VCREmailEnabled: visitorEnabled,
      hourlyReportEmailEnabled: hourlyReportEmailEnabled,
      isTemporary,
      isMultipleShifts: isMultipleShifts,
      excludeLunchBreakFromTimesheet: excludeLunchBreakFromTimesheet ? true : false,
      sitePost: sitePost,
      equipments: equipments,
      equipment: equipments,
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

  const [center, setCenter] = useState({
    lat: 32.715736,
    lng: -117.161087,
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
          radius: 500,
        });
      } else {
        console.error(
          "Geocode was not successful for the following reason: " + status,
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
  };

  const handleCheckboxChange = (id) => {
    setSelectedIds((prevSelectedIds) => {
      if (prevSelectedIds?.includes(id)) {
        return prevSelectedIds?.filter((selectedId) => selectedId !== id);
      } else {
        return [...prevSelectedIds, id];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedIds([]);
      setSelectAll(false);
    } else {
      const allIds = supervisorData?.map((supervisor) => supervisor?._id);
      setSelectedIds(allIds);
      setSelectAll(true);
    }
  };

  useEffect(() => {
    if (
      selectedIds?.length === supervisorData?.length &&
      supervisorData?.length > 0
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
            <i className="fas fa-times" onClick={handleCancelPopUp}></i>
            {/* <i className="fas fa-times" onClick={() => setEditSitePopUp(false)}></i> */}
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
              <div className="label_main">
                <div className="left-side-label">
                  <label>
                    {" "}
                    <span className="red-icon">*</span> Site Type:
                  </label>
                </div>
                <div className="label_input-inner">
                  <select
                    value={isTemporary ? "Temporary" : "Permanent"}
                    onChange={(e) =>
                      setIsTemporary(e.target.value === "Temporary")
                    }
                  >
                    <option value="Permanent">Permanent</option>
                    <option value="Temporary">Temporary</option>
                  </select>
                </div>
              </div>

              <div className="label_main">
                <div className="left-side-label">
                  <label>
                    <span className="red-icon">*</span> Enable Shift Relief & Auto Clock-Out:
                  </label>
                </div>
                <div className="label_input-inner">
                  <select
                    value={isMultipleShifts}
                    onChange={(e) => setIsMultipleShifts(e.target.value === "true")}
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                  <small
                    className="d-block mt-1"
                    style={{ fontSize: "11px", color: "#6c757d", lineHeight: "1.3" }}
                  >
                    Shows incoming officer a dropdown of active outgoing officers to automatically clock them out upon check-in.
                  </small>
                </div>
              </div>

              <div className="label_main">
                <div className="left-side-label">
                  <label>
                    {" "}
                    <span className="red-icon">*</span> Exclude Lunch Break From Timesheet:
                  </label>
                </div>
                <div className="label_input-inner">
                  <select
                    value={excludeLunchBreakFromTimesheet}
                    onChange={(e) =>
                      setExcludeLunchBreakFromTimesheet(e.target.value === "true")
                    }
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>
              </div>

              <div className="label_main">
                <div className="left-side-label">
                  <label>Site Posts / Options:</label>
                </div>
                <div className="label_input-inner">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. Camera Room, Parking"
                      value={newPostInput}
                      onChange={(e) => setNewPostInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddPost();
                        }
                      }}
                      style={{ height: "30px", borderRadius: "5px" }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm text-white text-nowrap"
                      onClick={handleAddPost}
                      style={{
                        height: "30px",
                        padding: "0 14px",
                        backgroundColor: "#084E8A",
                        borderColor: "#084E8A",
                        borderRadius: "5px",
                      }}
                    >
                      + Add
                    </button>
                  </div>
                  {sitePost && sitePost.length > 0 && (
                    <div
                      className="d-flex flex-wrap gap-1 p-2 bg-light rounded border"
                      style={{ maxWidth: "100%" }}
                    >
                      {sitePost.map((post, idx) => (
                        <span
                          key={idx}
                          className="badge text-white d-inline-flex align-items-center gap-1"
                          style={{
                            fontSize: "12px",
                            padding: "6px 10px",
                            backgroundColor: "#084E8A",
                            borderRadius: "15px",
                          }}
                        >
                          {post}
                          <i
                            className="fas fa-times text-white ms-1"
                            style={{ cursor: "pointer", fontSize: "11px" }}
                            onClick={() => handleRemovePost(idx)}
                            title="Remove"
                          ></i>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="label_main">
                <div className="left-side-label">
                  <label>Site Equipments / Options:</label>
                </div>
                <div className="label_input-inner">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. Torch, Radio, Keys"
                      value={newEquipmentInput}
                      onChange={(e) => setNewEquipmentInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddEquipment();
                        }
                      }}
                      style={{ height: "30px", borderRadius: "5px" }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm text-white text-nowrap"
                      onClick={handleAddEquipment}
                      style={{
                        height: "30px",
                        padding: "0 14px",
                        backgroundColor: "#084E8A",
                        borderColor: "#084E8A",
                        borderRadius: "5px",
                      }}
                    >
                      + Add
                    </button>
                  </div>
                  {equipments && equipments.length > 0 && (
                    <div
                      className="d-flex flex-wrap gap-1 p-2 bg-light rounded border"
                      style={{ maxWidth: "100%" }}
                    >
                      {equipments.map((item, idx) => (
                        <span
                          key={idx}
                          className="badge text-white d-inline-flex align-items-center gap-1"
                          style={{
                            fontSize: "12px",
                            padding: "6px 10px",
                            backgroundColor: "#084E8A",
                            borderRadius: "15px",
                          }}
                        >
                          {item}
                          <i
                            className="fas fa-times text-white ms-1"
                            style={{ cursor: "pointer", fontSize: "11px" }}
                            onClick={() => handleRemoveEquipment(idx)}
                            title="Remove"
                          ></i>
                        </span>
                      ))}
                    </div>
                  )}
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
              {activeTab === "Site Location" && (
                <div className="main_tabs_maps">
                  <div className="address-input-wrapper">
                    <label>
                      Address of Site:
                    </label>
                    <div className="address-input-flex">
                      <input
                        type="text"
                        placeholder="Enter a location"
                        ref={inputRef}
                        value={siteAddress}
                        onChange={(e) => setSiteAddress(e.target.value)}
                      />
                      <button
                        onClick={handleSearchLocation}
                      >
                        Go
                      </button>
                    </div>
                  </div>
                  <div className="text_area_map">
                    <p>
                      To get started, enter the full address of the Site below,
                      click "GO". Geofence Instructions: Drag the circle until
                      it is centered over the approximate center point of the
                      Site. Then drag the edge of the circle to size the
                      geofence. VERY IMPORTANT: Make the geofence larger than
                      the actual Site to allow for device location inaccuracies.
                      We recommend a 1/4 mile cushion. Otherwise, officers may
                      not be able to sign into the Site or perform Tour Stop
                      scans. More information..
                    </p>
                  </div>
                  {isMapVisible && (
                    <GoogleMap
                      key={isMapVisible ? "mapVisible" : "mapHidden"} // Change the key to force re-render
                      mapContainerStyle={{ height: "500px", width: "100%" }}
                      zoom={16}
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

              {activeTab === "Report Options" && (
                <div>
                  <div className="report-settings">
                    <table>
                      <thead>
                        <tr>
                          <th>Send Report Email to Client?</th>
                          <th>Enabled</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          "Field Inspection Report",
                          "Incident Report",
                          "Maintenance Report",
                          "Daily Activity Report",
                          "Hourly Report",
                          "Parking Violation Report",
                          "Temperature Log Report",
                          "Truck Check-In Report",
                          "Visitor Log Report",
                          "Tour Stop Report",
                        ].map((report) => {
                          const stateMap = {
                            "Field Inspection Report": [
                              fieldInspectionEnabled,
                              setFieldInspectionEnabled,
                            ],
                            "Incident Report": [
                              incidentReportEnabled,
                              setIncidentReportEnabled,
                            ],
                            "Maintenance Report": [
                              maintenanceReportEnabled,
                              setMaintenanceReportEnabled,
                            ],
                            "Daily Activity Report": [
                              dailyActivityReportEnabled,
                              setDailyActivityReportEnabled,
                            ],
                            "Hourly Report": [
                              hourlyReportEmailEnabled,
                              setHourlyReportEmailEnabled,
                            ],
                            "Parking Violation Report": [
                              parkingViolationEnabled,
                              setParkingViolationEnabled,
                            ],
                            "Temperature Log Report": [
                              temperatureLogEnabled,
                              setTemperatureLogEnabled,
                            ],
                            "Truck Check-In Report": [
                              truckCheckInEnabled,
                              setTruckCheckInEnabled,
                            ],
                            "Visitor Log Report": [
                              visitorEnabled,
                              setVisitorEnabled,
                            ],
                            "Tour Stop Report": [
                              tourStopEnabled,
                              setTourStopEnabled,
                            ],
                          };

                          const [value, setValue] = stateMap[report];

                          return (
                            <tr key={report}>
                              <td>{report}</td>
                              <td>
                                <select
                                  value={value}
                                  className="w-100"
                                  onChange={(e) =>
                                    setValue(e.target.value === "true")
                                  }
                                >
                                  <option value="true">Yes</option>
                                  <option value="false">No</option>
                                </select>
                              </td>
                            </tr>
                          );
                        })}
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
                          {supervisorData?.length > 0 ? (
                            supervisorData?.map((supervisor) => (
                              <tr key={supervisor?._id}>
                                <td className="td-supervisior-list">
                                  <input
                                    type="checkbox"
                                    checked={selectedIds?.includes(
                                      supervisor?._id,
                                    )} // Controls the state of each individual checkbox
                                    onChange={() =>
                                      handleCheckboxChange(supervisor?._id)
                                    } // Pass the id when checkbox changes
                                  />
                                </td>
                                <td className="td-supervisior-list">
                                  {supervisor?.userName}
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
                  <i className="far fa-times-circle"></i> Cancel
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
