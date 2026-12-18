import React, { useState, useRef, useEffect } from "react";
import { GoogleMap, Marker, Circle } from "@react-google-maps/api";
import { Autocomplete, TextField, Chip } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import moment from "moment-timezone";
import DateTimePicker from "../../../components/ResponsiveDateTimePicker";
import DataService from "../../../services/data.service";
import { useOfficerContext } from "../../../context/OfficerContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "../../../customCss/Sites.css";
import SiteScheduleRequirements, {
  validateScheduleRequirements,
  normalizeScheduleRequirements,
} from "./SiteScheduleRequirements";

const EditSite = ({ setEditSitePopUp, selectedSiteId }) => {
  const [activeTab, setActiveTab] = useState("Site Location");
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [siteName, setSiteName] = useState("");
  const [startDateTime, setStartDateTime] = useState("");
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
  const [maintenanceReportEnabled, setMaintenanceReportEnabled] = useState(true);
  const [dailyActivityReportEnabled, setDailyActivityReportEnabled] = useState(true);
  const [parkingViolationEnabled, setParkingViolationEnabled] = useState(true);
  const [temperatureLogEnabled, setTemperatureLogEnabled] = useState(true);
  const [truckCheckInEnabled, setTruckCheckInEnabled] = useState(true);
  const [visitorEnabled, setVisitorEnabled] = useState(true);
  const [tourStopEnabled, setTourStopEnabled] = useState(true);
  const [hourlyReportEmailEnabled, setHourlyReportEmailEnabled] = useState(true);
  const [isTemporary, setIsTemporary] = useState(false);
  const [isMultipleShifts, setIsMultipleShifts] = useState(false);
  const [excludeLunchBreakFromTimesheet, setExcludeLunchBreakFromTimesheet] = useState(false);
  const [isSubContractorSite, setIsSubContractorSite] = useState(false);
  const [sitePost, setSitePost] = useState([]);
  const [newPostInput, setNewPostInput] = useState("");
  const [equipments, setEquipments] = useState([]);
  const [newEquipmentInput, setNewEquipmentInput] = useState("");
  const [blockedOfficers, setBlockedOfficers] = useState([]);
  const [allOfficers, setAllOfficers] = useState([]);
  const [scheduleRequirements, setScheduleRequirements] = useState([]);

  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  useEffect(() => {
    if (cachedOfficers && cachedOfficers.length > 0) {
      setAllOfficers(cachedOfficers);
    }
  }, [cachedOfficers]);

  useEffect(() => {
    if (fetchOfficers) {
      fetchOfficers().then((list) => {
        if (list && list.length > 0) setAllOfficers(list);
      });
    } else {
      DataService.getOfficers({ dropdown: true }).then((res) => {
        setAllOfficers(res?.data?.data || []);
      });
    }
  }, [fetchOfficers]);

  const [center, setCenter] = useState({
    lat: 32.715736,
    lng: -117.161087,
  });
  const [geofence, setGeofence] = useState({ center: null, radius: 0 });
  const inputRef = useRef(null);
  const [isMapVisible, setIsMapVisible] = useState(false);

  const navigate = useNavigate();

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

  const handleChange = (event) => {
    setSelectedClientId(event.target.value);
  };

  const getAllClients = () => {
    DataService.getClients().then((data) => {
      setClients(data?.data?.data || []);
    });
  };

  const getSupervisorOfficer = () => {
    DataService.getSupervisorOfficer()
      .then((data) => {
        setSupervisorData(data?.data?.data || []);
      })
      .catch((error) => {
        console.error("Error fetching supervisors:", error);
      });
  };

  const getSiteById = () => {
    if (!selectedSiteId) return;
    setLoading(true);
    DataService.getSitesById(selectedSiteId)
      .then((data) => {
        const siteData = data?.data?.data;
        if (!siteData) return;

        // Basic Info
        setSelectedClientId(siteData?.clientId || "");
        setSiteName(siteData?.siteName || "");
        setStartDateTime(
          siteData?.startDateTime
            ? moment(siteData.startDateTime)
                .tz("America/Los_Angeles")
                .format("YYYY-MM-DDTHH:mm")
            : ""
        );

        // Report + Time Config
        setReportDuration(siteData?.emailSendingDuration || "8_hours");

        // Clock In / Out Settings
        setCheckForClockIn(siteData?.checkForClockIn || false);
        setBeforeStartTime(siteData?.clockInWindowBefore ?? "");
        setAfterStartTime(siteData?.clockInWindowAfter ?? "");
        setCheckForClockOut(siteData?.checkForClockOut || false);
        setMinuteEndTime(siteData?.clockOutWindowBefore ?? "");
        setAfterEndTime(siteData?.clockOutWindowAfter ?? "");
        setIsTemporary(siteData?.isTemporary || false);

        // Scans / Landline / GeoFence
        setMinimumTotalScans(siteData?.minimumScanCount ?? "");
        setMinimumStopScans(siteData?.minimumStopsScanned ?? "");
        setLandlineOnly(siteData?.landlineOnly || false);
        setPhoneLandLineOne(siteData?.landline1 || "");
        setPhoneLandLineTwo(siteData?.landline2 || "");
        setNotificationSupervisor(siteData?.smsToSupervisor || false);
        setGeofenceAlert(siteData?.sendGeoFenceAlert || false);
        setMinuteChecks(siteData?.scansCheckInterval ?? "");
        setTourTrackerScan(siteData?.checkTourTrackerScanActivity || false);
        setSelectedIds(siteData?.assignedSupervisor || []);

        // GeoFence center and radius
        const { latitude, longitude } = siteData?.geofenceCenter || {};
        const radius = siteData?.geofenceRadius;
        if (latitude && longitude) {
          setCenter({ lat: latitude, lng: longitude });
          setGeofence({
            center: { lat: latitude, lng: longitude },
            radius: radius || 500,
          });
        }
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
        setIncidentReportEnabled(Boolean(siteData?.IREmailEnabled));
        setDailyActivityReportEnabled(Boolean(siteData?.DAREmailEnabled));
        setFieldInspectionEnabled(Boolean(siteData?.FIREmailEnabled));
        setMaintenanceReportEnabled(Boolean(siteData?.MREmailEnabled));
        setTourStopEnabled(Boolean(siteData?.TSREmailEnabled));
        setParkingViolationEnabled(Boolean(siteData?.PVREmailEnabled));
        setTruckCheckInEnabled(Boolean(siteData?.TLREmailEnabled));
        setTemperatureLogEnabled(Boolean(siteData?.TCREmailEnabled));
        setVisitorEnabled(Boolean(siteData?.VCREmailEnabled));
        setHourlyReportEmailEnabled(Boolean(siteData?.hourlyReportEmailEnabled));
        setIsMultipleShifts(Boolean(siteData?.isMultipleShifts));
        setExcludeLunchBreakFromTimesheet(Boolean(siteData?.excludeLunchBreakFromTimesheet));
        setIsSubContractorSite(Boolean(siteData?.isSubContractorSite));
        setSitePost(Array.isArray(siteData?.sitePost) ? siteData.sitePost : []);
        setScheduleRequirements(
          normalizeScheduleRequirements(siteData?.scheduleRequirements),
        );
        setEquipments(
          Array.isArray(siteData?.equipments)
            ? siteData.equipments
            : Array.isArray(siteData?.equipment)
            ? siteData.equipment
            : [],
        );
        if (Array.isArray(siteData?.blockedOfficers)) {
          const initialBlocked = siteData.blockedOfficers
            .map((item) => (typeof item === "object" ? item?._id || item?.id : item))
            .filter(Boolean);
          setBlockedOfficers(initialBlocked);

          const populatedOfficers = siteData.blockedOfficers.filter(
            (item) => typeof item === "object" && (item?._id || item?.id)
          );
          if (populatedOfficers.length > 0) {
            setAllOfficers((prev) => {
              const existingIds = new Set(prev.map((o) => o._id || o.id));
              const toAdd = populatedOfficers.filter(
                (o) => !existingIds.has(o._id || o.id)
              );
              return toAdd.length > 0 ? [...prev, ...toAdd] : prev;
            });
          }
        } else {
          setBlockedOfficers([]);
        }
      })
      .catch((error) => {
        console.error("Error fetching site data:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    getAllClients();
    getSupervisorOfficer();
    getSiteById();
  }, [selectedSiteId]);

  const handleUpdateSite = (e) => {
    e.preventDefault();
    if (!selectedClientId) {
      toast.error("Please select a Client");
      return;
    }
    if (!siteName.trim()) {
      toast.error("Please enter a Site Name");
      return;
    }

    const reqError = validateScheduleRequirements(scheduleRequirements);
    if (reqError) {
      toast.error(reqError);
      setActiveTab("Schedule Requirements");
      return;
    }

    setBtnloading(true);
    const latitude = geofence.center?.lat;
    const longitude = geofence.center?.lng;

    const data = {
      clientId: selectedClientId,
      siteName: siteName.trim(),
      startDateTime: startDateTime
        ? moment
            .tz(startDateTime, "YYYY-MM-DDTHH:mm", "America/Los_Angeles")
            .toISOString()
        : null,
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
      scheduleRequirements,
      isTemporary,
      isSubContractorSite,
      isMultipleShifts: isMultipleShifts,
      excludeLunchBreakFromTimesheet: excludeLunchBreakFromTimesheet ? true : false,
      sitePost: sitePost,
      equipments: equipments,
      equipment: equipments,
      blockedOfficers: (blockedOfficers || [])
        .map((item) => (typeof item === "object" ? item?._id || item?.id : item))
        .filter(Boolean),
    };

    setLoading(true);
    DataService.updateSitesById(selectedSiteId, data)
      .then(() => {
        toast.success("Site Updated Successfully!");
        setTimeout(() => {
          navigate("/sites");
          window.location.reload();
          setEditSitePopUp(false);
        }, 1500);
      })
      .catch((error) => {
        const resMessage =
          error?.response?.data?.message ||
          error?.response?.data?.msg ||
          error?.response?.data?.error ||
          error?.message ||
          "Failed to update site";
        toast.error(resMessage);
      })
      .finally(() => {
        setLoading(false);
        setBtnloading(false);
      });
  };

  const handleSearchLocation = () => {
    const address = inputRef.current?.value || siteAddress;
    if (address) {
      geocodeAddress(address);
    }
  };

  const geocodeAddress = (address) => {
    if (!window.google || !window.google.maps) return;
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      if (status === window.google.maps.GeocoderStatus.OK && results[0]) {
        const location = results[0].geometry.location;
        setCenter({ lat: location.lat(), lng: location.lng() });
        setGeofence({
          center: { lat: location.lat(), lng: location.lng() },
          radius: 500,
        });
      } else {
        toast.error("Could not find location on map. Please try a different address.");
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
    setIsMapVisible(activeTab === "Site Location");
  }, [activeTab]);

  const handleCancelPopUp = () => {
    setEditSitePopUp(false);
  };

  const handleCheckboxChange = (id) => {
    setSelectedIds((prevSelectedIds) => {
      if (prevSelectedIds?.includes(id)) {
        return prevSelectedIds.filter((selectedId) => selectedId !== id);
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

  const reportItems = [
    { label: "Field Inspection Report", val: fieldInspectionEnabled, setVal: setFieldInspectionEnabled },
    { label: "Incident Report", val: incidentReportEnabled, setVal: setIncidentReportEnabled },
    { label: "Maintenance Report", val: maintenanceReportEnabled, setVal: setMaintenanceReportEnabled },
    { label: "Daily Activity Report", val: dailyActivityReportEnabled, setVal: setDailyActivityReportEnabled },
    { label: "Hourly Report", val: hourlyReportEmailEnabled, setVal: setHourlyReportEmailEnabled },
    { label: "Parking Violation Report", val: parkingViolationEnabled, setVal: setParkingViolationEnabled },
    { label: "Temperature Log Report", val: temperatureLogEnabled, setVal: setTemperatureLogEnabled },
    { label: "Truck Check-In Report", val: truckCheckInEnabled, setVal: setTruckCheckInEnabled },
    { label: "Visitor Log Report", val: visitorEnabled, setVal: setVisitorEnabled },
    { label: "Tour Stop Report", val: tourStopEnabled, setVal: setTourStopEnabled },
  ];

  return (
    <div className="site-modal-overlay">
      <div className="site-modal-dialog">
        {/* Header */}
        <div className="site-modal-header">
          <h3>
            <i className="fas fa-edit"></i>
            <span>Edit Site Configuration</span>
          </h3>
          <button
            type="button"
            className="site-modal-close"
            onClick={handleCancelPopUp}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* Body */}
        <div className="site-modal-body">
          {/* Main Form Fields */}
          <div className="site-form-grid">
            <div className="site-form-group">
              <label className="site-form-label">
                <span className="site-form-required">*</span> Client:
              </label>
              <select
                className="site-form-select"
                value={selectedClientId}
                onChange={handleChange}
              >
                <option value="">-- Select Client --</option>
                {clients?.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div className="site-form-group">
              <label className="site-form-label">
                <span className="site-form-required">*</span> Site Name:
              </label>
              <input
                type="text"
                className="site-form-input"
                placeholder="Enter Site Name"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
              />
            </div>

            <div className="site-form-group">
              <label className="site-form-label">
                <span className="site-form-required">*</span> Reports Email Duration:
              </label>
              <select
                className="site-form-select"
                value={reportDuration}
                onChange={(e) => setReportDuration(e.target.value)}
              >
                <option value="8_hours">8 Hours</option>
                <option value="1_day">1 Day</option>
                <option value="1_week">1 Week</option>
                <option value="1_month">1 Month</option>
              </select>
            </div>

            <div className="site-form-group">
              <label className="site-form-label">
                <span className="site-form-required">*</span> Site Type:
              </label>
              <select
                className="site-form-select"
                value={isTemporary ? "Temporary" : "Permanent"}
                onChange={(e) => setIsTemporary(e.target.value === "Temporary")}
              >
                <option value="Permanent">Permanent</option>
                <option value="Temporary">Temporary</option>
              </select>
            </div>

            <div className="site-form-group">
              <label className="site-form-label">
                <span className="site-form-required">*</span> Enable Shift Relief & Auto Clock-Out:
              </label>
              <select
                className="site-form-select"
                value={String(isMultipleShifts)}
                onChange={(e) => setIsMultipleShifts(e.target.value === "true")}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
              <span className="site-form-help-text">
                Shows incoming officer a dropdown of active outgoing officers to automatically clock them out upon check-in.
              </span>
            </div>

            <div className="site-form-group">
              <label className="site-form-label">
                <span className="site-form-required">*</span> Exclude Lunch Break From Timesheet:
              </label>
              <select
                className="site-form-select"
                value={String(excludeLunchBreakFromTimesheet)}
                onChange={(e) =>
                  setExcludeLunchBreakFromTimesheet(e.target.value === "true")
                }
              >
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </div>

            <div className="site-form-group full-width">
              <label className="site-form-label">Start Date &amp; Time:</label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  value={startDateTime ? dayjs(startDateTime) : null}
                  minDate={dayjs().subtract(1, "day").startOf("day")}
                  onChange={(newVal) =>
                    setStartDateTime(
                      newVal ? dayjs(newVal).format("YYYY-MM-DDTHH:mm") : ""
                    )
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      size: "small",
                      className: "site-mui-picker",
                    },
                    field: { clearable: true },
                  }}
                />
              </LocalizationProvider>
            </div>

            <div className="site-form-group full-width">
              <label
                className="site-form-label"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                  marginBottom: 0,
                }}
              >
                <input
                  type="checkbox"
                  checked={isSubContractorSite}
                  onChange={(e) => setIsSubContractorSite(e.target.checked)}
                  style={{ width: "16px", height: "16px", cursor: "pointer" }}
                />
                <span>Set as Sub-Contractor&apos;s Site</span>
              </label>
            </div>

            {/* Site Posts */}
            <div className="site-form-group full-width">
              <label className="site-form-label">Site Posts / Options:</label>
              <div className="site-tag-adder">
                <input
                  type="text"
                  className="site-form-input"
                  placeholder="e.g. Camera Room, Gate A, Lobby"
                  value={newPostInput}
                  onChange={(e) => setNewPostInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddPost();
                    }
                  }}
                />
                <button
                  type="button"
                  className="site-tag-btn"
                  onClick={handleAddPost}
                >
                  + Add Post
                </button>
              </div>
              {sitePost && sitePost.length > 0 && (
                <div className="site-tags-wrap">
                  {sitePost.map((post, idx) => (
                    <span key={idx} className="site-tag-badge">
                      <span>{post}</span>
                      <i
                        className="fas fa-times"
                        onClick={() => handleRemovePost(idx)}
                        title="Remove Post"
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Site Equipments */}
            <div className="site-form-group full-width">
              <label className="site-form-label">Site Equipments / Options:</label>
              <div className="site-tag-adder">
                <input
                  type="text"
                  className="site-form-input"
                  placeholder="e.g. Torch, Radio, Master Key, Patrol Vehicle"
                  value={newEquipmentInput}
                  onChange={(e) => setNewEquipmentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddEquipment();
                    }
                  }}
                />
                <button
                  type="button"
                  className="site-tag-btn"
                  onClick={handleAddEquipment}
                >
                  + Add Equipment
                </button>
              </div>
              {equipments && equipments.length > 0 && (
                <div className="site-tags-wrap">
                  {equipments.map((item, idx) => (
                    <span key={idx} className="site-tag-badge">
                      <span>{item}</span>
                      <i
                        className="fas fa-times"
                        onClick={() => handleRemoveEquipment(idx)}
                        title="Remove Equipment"
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Blacklisted Officers */}
            <div className="site-form-group full-width">
              <label className="site-form-label">Blacklisted Officers:</label>
              <Autocomplete
                multiple
                id="blocked-officers-select"
                options={allOfficers || []}
                getOptionKey={(option) =>
                  typeof option === "object" ? option?._id || option?.id : option
                }
                renderOption={(props, option) => {
                  const key =
                    typeof option === "object" ? option?._id || option?.id : option;
                  const name =
                    typeof option === "object"
                      ? `${option.firstName || ""} ${option.lastName || ""}`.trim()
                      : String(option || "");
                  return (
                    <li {...props} key={key}>
                      {name}
                      {option?.badgeNumber
                        ? ` (${option.badgeNumber})`
                        : option?.userName
                        ? ` (${option.userName})`
                        : ""}
                    </li>
                  );
                }}
                getOptionLabel={(option) => {
                  if (!option) return "";
                  if (typeof option === "string") {
                    const found = (allOfficers || []).find(
                      (o) => (o._id || o.id) === option
                    );
                    if (found) {
                      const name = `${found.firstName || ""} ${found.lastName || ""}`.trim();
                      return found.badgeNumber ? `${name} (${found.badgeNumber})` : name || option;
                    }
                    return option;
                  }
                  const name = `${option.firstName || ""} ${option.lastName || ""}`.trim();
                  return option.badgeNumber ? `${name} (${option.badgeNumber})` : name || option._id || "";
                }}
                isOptionEqualToValue={(option, value) => {
                  const optId = typeof option === "object" ? option?._id || option?.id : option;
                  const valId = typeof value === "object" ? value?._id || value?.id : value;
                  return optId === valId;
                }}
                value={(blockedOfficers || []).map((idOrObj) => {
                  const targetId = typeof idOrObj === "object" ? idOrObj?._id || idOrObj?.id : idOrObj;
                  const match = (allOfficers || []).find((o) => (o._id || o.id) === targetId);
                  return (
                    match ||
                    (typeof idOrObj === "object"
                      ? idOrObj
                      : { _id: targetId, firstName: "Officer", lastName: targetId })
                  );
                })}
                onChange={(event, newValue) => {
                  const ids = (newValue || [])
                    .map((item) => (typeof item === "object" ? item?._id || item?.id : item))
                    .filter(Boolean);
                  setBlockedOfficers(ids);
                }}
                renderTags={(tagValue, getTagProps) =>
                  tagValue.map((option, index) => {
                    const label =
                      typeof option === "object"
                        ? `${option.firstName || ""} ${option.lastName || ""}`.trim() +
                            (option.badgeNumber ? ` (${option.badgeNumber})` : "") ||
                          option._id
                        : option;
                    return (
                      <Chip
                        label={label}
                        size="small"
                        {...getTagProps({ index })}
                        key={option._id || option.id || index}
                        sx={{
                          backgroundColor: "#fee2e2",
                          color: "#991b1b",
                          border: "1px solid #fca5a5",
                          fontWeight: 500,
                          "& .MuiChip-deleteIcon": {
                            color: "#ef4444",
                            "&:hover": {
                              color: "#b91c1c",
                            },
                          },
                        }}
                      />
                    );
                  })
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    placeholder={
                      blockedOfficers && blockedOfficers.length > 0
                        ? ""
                        : "Select officers blacklisted by this site..."
                    }
                    sx={{
                      background: "#fff",
                      "& .MuiOutlinedInput-root": {
                        minHeight: "42px",
                        borderRadius: "6px",
                        fontSize: "14px",
                      },
                    }}
                  />
                )}
                sx={{
                  width: "100%",
                  background: "#fff",
                }}
              />
              <span className="site-form-help-text">
                Officers selected here will be blacklisted from this site.
              </span>
            </div>
          </div>

          {/* Nav Tabs */}
          <div className="site-tabs-nav">
            <button
              type="button"
              className={`site-tab-btn ${activeTab === "Site Location" ? "active" : ""}`}
              onClick={() => setActiveTab("Site Location")}
            >
              <i className="fas fa-map-marker-alt me-1"></i> Site Location & Map
            </button>
            <button
              type="button"
              className={`site-tab-btn ${activeTab === "Report Options" ? "active" : ""}`}
              onClick={() => setActiveTab("Report Options")}
            >
              <i className="fas fa-file-alt me-1"></i> Report Options
            </button>
            <button
              type="button"
              className={`site-tab-btn ${activeTab === "Supervisor Assignment" ? "active" : ""}`}
              onClick={() => setActiveTab("Supervisor Assignment")}
            >
              <i className="fas fa-user-shield me-1"></i> Supervisor Assignment
            </button>
            <button
              type="button"
              className={`site-tab-btn ${activeTab === "Smart Feature Settings" ? "active" : ""}`}
              onClick={() => setActiveTab("Smart Feature Settings")}
            >
              <i className="fas fa-sliders-h me-1"></i> Smart Features
            </button>
            <button
              type="button"
              className={`site-tab-btn ${activeTab === "Schedule Requirements" ? "active" : ""}`}
              onClick={() => setActiveTab("Schedule Requirements")}
            >
              <i className="fas fa-calendar-check me-1"></i> Schedule Requirements
            </button>
          </div>

          {/* Tab 1: Site Location */}
          {activeTab === "Site Location" && (
            <div>
              <div className="site-location-search">
                <input
                  type="text"
                  placeholder="Enter full address of the Site and click Go..."
                  ref={inputRef}
                  value={siteAddress}
                  onChange={(e) => setSiteAddress(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSearchLocation();
                    }
                  }}
                />
                <button type="button" onClick={handleSearchLocation}>
                  <i className="fas fa-search me-1"></i> Go
                </button>
              </div>

              <div className="site-location-hint">
                <i className="fas fa-info-circle me-1"></i>
                <strong>Geofence Instructions:</strong> Enter the site address and click <strong>Go</strong>. Drag the circle until centered over the site. Drag the edge to adjust the geofence radius. (A ~1/4 mile cushion is recommended).
              </div>

              {isMapVisible && (
                <div className="site-map-frame">
                  <GoogleMap
                    key={isMapVisible ? "mapVisible" : "mapHidden"}
                    mapContainerStyle={{ height: "380px", width: "100%" }}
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
                            fillColor: "#084e8a",
                            fillOpacity: 0.15,
                            strokeColor: "#084e8a",
                            strokeOpacity: 0.6,
                            strokeWeight: 2,
                            draggable: true,
                            editable: true,
                          }}
                        />
                      </>
                    )}
                  </GoogleMap>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Report Options */}
          {activeTab === "Report Options" && (
            <div className="site-sub-table-card">
              <table className="site-sub-table">
                <thead>
                  <tr>
                    <th>Report Name</th>
                    <th style={{ width: "160px", textAlign: "center" }}>Send Email to Client?</th>
                  </tr>
                </thead>
                <tbody>
                  {reportItems.map((item) => (
                    <tr key={item.label}>
                      <td>
                        <strong>{item.label}</strong>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <select
                          className="site-form-select"
                          style={{ width: "100px", margin: "0 auto", padding: "4px 8px" }}
                          value={String(item.val)}
                          onChange={(e) => item.setVal(e.target.value === "true")}
                        >
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 3: Supervisor Assignment */}
          {activeTab === "Supervisor Assignment" && (
            <div className="site-sub-table-card">
              <table className="site-sub-table">
                <thead>
                  <tr>
                    <th style={{ width: "120px", textAlign: "center" }}>
                      <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer", margin: 0 }}>
                        <input
                          type="checkbox"
                          checked={selectAll}
                          onChange={handleSelectAll}
                        />
                        <span>Assign All</span>
                      </label>
                    </th>
                    <th>Supervisor Name</th>
                  </tr>
                </thead>
                <tbody>
                  {supervisorData?.length > 0 ? (
                    supervisorData.map((supervisor) => (
                      <tr key={supervisor?._id}>
                        <td style={{ textAlign: "center" }}>
                          <input
                            type="checkbox"
                            checked={selectedIds?.includes(supervisor?._id)}
                            onChange={() => handleCheckboxChange(supervisor?._id)}
                          />
                        </td>
                        <td>
                          <span style={{ fontWeight: 600, color: "#1e293b" }}>
                            {supervisor?.userName}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="2" className="text-center py-3 text-muted">
                        No supervisors found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 4: Smart Feature Settings */}
          {activeTab === "Smart Feature Settings" && (
            <div>
              {/* Section 1: Phone */}
              <div className="site-smart-section">
                <h4>
                  <i className="fas fa-phone-alt"></i>
                  <span>Clock In / Out By Phone</span>
                </h4>
                <div className="site-smart-row">
                  <div className="site-smart-item">
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <input
                        type="checkbox"
                        checked={landlineOnly}
                        onChange={() => setLandlineOnly((prev) => !prev)}
                      />
                      <span>Landline Only</span>
                    </label>
                  </div>
                  <div className="site-form-group">
                    <label className="site-form-label">Phone Line 1:</label>
                    <input
                      type="text"
                      className="site-form-input"
                      placeholder="e.g. +1 555-0199"
                      value={phoneLandLineOne}
                      onChange={(e) => setPhoneLandLineOne(e.target.value)}
                    />
                  </div>
                  <div className="site-form-group">
                    <label className="site-form-label">Phone Line 2:</label>
                    <input
                      type="text"
                      className="site-form-input"
                      placeholder="e.g. +1 555-0198"
                      value={phoneLandLineTwo}
                      onChange={(e) => setPhoneLandLineTwo(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Shift Checks */}
              <div className="site-smart-section">
                <h4>
                  <i className="fas fa-qrcode"></i>
                  <span>Officer Shift Checks & Tour Tracking</span>
                </h4>
                <div className="mb-2">
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={tourTrackerScan}
                      onChange={() => setTourTrackerScan((prev) => !prev)}
                    />
                    <span style={{ fontWeight: 600, color: "#1e293b", fontSize: "13px" }}>
                      Check Tour Tracker Scan Activity
                    </span>
                  </label>
                </div>
                <div className="site-smart-row">
                  <div className="site-form-group">
                    <label className="site-form-label">Minutes Between Checks:</label>
                    <input
                      type="number"
                      className="site-form-input"
                      value={minuteChecks}
                      min="30"
                      onChange={(e) => setMinuteChecks(e.target.value)}
                    />
                  </div>
                  <div className="site-form-group">
                    <label className="site-form-label">Minimum Total Scans:</label>
                    <input
                      type="number"
                      className="site-form-input"
                      value={minimumTotalScans}
                      min="1"
                      onChange={(e) => setMinimumTotalScans(Number(e.target.value))}
                    />
                  </div>
                  <div className="site-form-group">
                    <label className="site-form-label">Minimum Unique Stops Scanned:</label>
                    <input
                      type="number"
                      className="site-form-input"
                      value={minimumStopScans}
                      min="1"
                      onChange={(e) => setMinimumStopScans(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Clock In Window */}
              <div className="site-smart-section">
                <h4>
                  <i className="fas fa-sign-in-alt"></i>
                  <span>Clock In Window Controls</span>
                </h4>
                <div className="mb-2">
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={Boolean(checkForClockIn)}
                      onChange={() => setCheckForClockIn((prev) => !prev)}
                    />
                    <span style={{ fontWeight: 600, color: "#1e293b", fontSize: "13px" }}>
                      Check For Clock In
                    </span>
                  </label>
                </div>
                <div className="site-smart-row">
                  <div className="site-form-group">
                    <label className="site-form-label">Minutes Before Start Time:</label>
                    <input
                      type="number"
                      className="site-form-input"
                      value={beforeStartTime}
                      min="0"
                      onChange={(e) => setBeforeStartTime(Number(e.target.value))}
                    />
                  </div>
                  <div className="site-form-group">
                    <label className="site-form-label">Minutes After Start Time:</label>
                    <input
                      type="number"
                      className="site-form-input"
                      value={afterStartTime}
                      min="0"
                      onChange={(e) => setAfterStartTime(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Clock Out Window */}
              <div className="site-smart-section">
                <h4>
                  <i className="fas fa-sign-out-alt"></i>
                  <span>Clock Out Window Controls</span>
                </h4>
                <div className="mb-2">
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={checkForClockOut}
                      onChange={() => setCheckForClockOut((prev) => !prev)}
                    />
                    <span style={{ fontWeight: 600, color: "#1e293b", fontSize: "13px" }}>
                      Check For Clock Out
                    </span>
                  </label>
                </div>
                <div className="site-smart-row">
                  <div className="site-form-group">
                    <label className="site-form-label">Minutes Before End Time:</label>
                    <input
                      type="number"
                      className="site-form-input"
                      value={minuteEndTime}
                      min="0"
                      onChange={(e) => setMinuteEndTime(Number(e.target.value))}
                    />
                  </div>
                  <div className="site-form-group">
                    <label className="site-form-label">Minutes After End Time:</label>
                    <input
                      type="number"
                      className="site-form-input"
                      value={afterEndTime}
                      min="0"
                      onChange={(e) => setAfterEndTime(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>

              {/* Section 5: Supervisor Alerts */}
              <div className="site-smart-section">
                <h4>
                  <i className="fas fa-bell"></i>
                  <span>Alerts & SMS Notifications</span>
                </h4>
                <div className="site-smart-row">
                  <div className="site-smart-item">
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={notificationSupervisor}
                        onChange={() => setNotificationSupervisor((prev) => !prev)}
                      />
                      <span>Send SMS Notification to Supervisor</span>
                    </label>
                  </div>
                  <div className="site-smart-item">
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={geofenceAlert}
                        onChange={() => setGeofenceAlert((prev) => !prev)}
                      />
                      <span>Send Geofence Alert</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Schedule Requirements */}
          {activeTab === "Schedule Requirements" && (
            <SiteScheduleRequirements
              value={scheduleRequirements}
              onChange={setScheduleRequirements}
            />
          )}
        </div>

        {/* Footer */}
        <div className="site-modal-footer">
          <button
            type="button"
            className="site-modal-cancel-btn"
            onClick={handleCancelPopUp}
            disabled={btnloading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="site-modal-submit-btn"
            onClick={handleUpdateSite}
            disabled={btnloading}
          >
            {btnloading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                <span>Updating...</span>
              </>
            ) : (
              <>
                <i className="fas fa-check"></i>
                <span>Update Site</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditSite;
