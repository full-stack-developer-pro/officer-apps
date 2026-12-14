import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../sections/Sidebar";
import "../customCss/Common.css";
import "../customCss/Dashboard.css";
import TopBar from "../sections/TopBar";
import DataService from "../services/data.service";
import Loader from "../common/Loader";
import { toast } from "react-toastify";
import OfficerDuty from "../images/officerDuty.png";
import OfficerVacation from "../images/officerVacation.png";
import LateArrival from "../images/lateArrive.png";
import TourMissed from "../images/tourMissed.png";
import VacationReq from "../images/vacationReq.png";
import IncidentReport from "../images/incidentReq.svg";
import DailyReport from "../images/dar.png";
import OpenShifts from "../images/site.svg";
import AdminNotesIcon from "../images/adminNotes.svg";
import { GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";
import io from "socket.io-client";
import Icon from "../images/green-icon.png";
import NoData from "../images/no-data-found.jpeg";
import moment from "moment-timezone";
import Button from "@mui/material/Button";
import { Modal } from "react-bootstrap";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import DateTimePicker from "../components/ResponsiveDateTimePicker";
import dayjs from "dayjs";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Avatar,
  Chip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import BusinessIcon from "@mui/icons-material/Business";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import EventNoteIcon from "@mui/icons-material/EventNote";
import Spinner from "../sections/Spinner";

const Dashboard = () => {
  const navigate = useNavigate();
  const ref = useRef();
  const [activeMarker, setActiveMarker] = useState(null);
  const [liveOfficers, setLiveOfficers] = useState([]);
  const [liveSocketConnected, setLiveSocketConnected] = useState(false);
  const [mapCenter, setMapCenter] = useState({
    lat: 32.715736,
    lng: -117.161087,
  });
  const [mapZoom, setMapZoom] = useState(8);
  const liveSocketRef = useRef(null);
  const [sitesData, setSitesData] = useState([]);
  const [notVisitedSites, setNotVisitedSites] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [refreshingIndex, setRefreshingIndex] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("adminNotes");
  const [receivedNotes, setReceivedNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);

  const [statisticsData, setStatisticsData] = useState({
    onDutyOfficers: [],
    onDutyCount: 0,
    lateArrivalCount: 0,
    vacationOfficerCount: 0,
    pendingVacationRequests: 0,
    incidentReportCounts: 0,
    dailyActivityReportCounts: 0,
    hourlyReportCounts: 0,
    openShiftCount: 0,
    currentShiftListCount: 0,
    currentShiftList: [],
    unsignedDisciplinaryActionCount: 0,
    unsignedDisciplinaryActionList: [],
    unsignedSiteMemoCount: 0,
    unsignedSiteMemoList: [],
    maintenanceReportCounts: 0,
    maintenanceReportList: [],
    passOnLogCounts: 0,
    passOnLogList: [],
  });

  useEffect(() => {
    document.title = "Dashboard || Officer Apps";
    getStatistics();
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const socket = io("https://sbg.ingenioushitech.com/", {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    liveSocketRef.current = socket;

    socket.on("connect", () => {
      setLiveSocketConnected(true);
      socket.emit("admin-join", "admin_" + Date.now());
    });

    socket.on("disconnect", () => setLiveSocketConnected(false));
    socket.on("connect_error", () => setLiveSocketConnected(false));

    socket.on("active-officers-list", (data) => {
      const list = Array.isArray(data) ? data : [];
      setLiveOfficers(list);
      const firstWithLoc = list.find(
        (o) => o?.currentLocation?.latitude && o?.currentLocation?.longitude,
      );
      if (firstWithLoc) {
        setMapCenter({
          lat: firstWithLoc.currentLocation.latitude,
          lng: firstWithLoc.currentLocation.longitude,
        });
        setMapZoom(10);
      }
    });

    socket.on("officer-location-updated", (data) => {
      setLiveOfficers((prev) =>
        prev.map((officer) => {
          const id = officer._id || officer.officerId;
          if (id === data.officerId) {
            return {
              ...officer,
              currentLocation: {
                latitude: data.latitude,
                longitude: data.longitude,
              },
            };
          }
          return officer;
        }),
      );
    });

    socket.on("officer-clocked-in-live", (data) => {
      setLiveOfficers((prev) => {
        const id = data?.officerId || data?._id;
        if (prev.some((o) => (o.officerId || o._id) === id)) return prev;
        return [...prev, data];
      });
    });

    const removeLiveOfficer = (officerId) => {
      setLiveOfficers((prev) =>
        prev.filter((o) => o._id !== officerId && o.officerId !== officerId),
      );
    };

    socket.on("officer-clocked-out-live", (data) =>
      removeLiveOfficer(data?.officerId),
    );
    socket.on("officer-disconnected", (data) =>
      removeLiveOfficer(data?.officerId),
    );

    return () => {
      socket.disconnect();
    };
  }, []);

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

  const getAdminNotes = () => {
    setNotesLoading(true);
    DataService.getAdminNotes()
      .then((res) => {
        if (res?.data?.success) {
          const notes = res?.data?.data || [];
          const received = notes.filter((item) => item.noteType === "received");
          setReceivedNotes(received);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch received admin notes", error);
      })
      .finally(() => {
        setNotesLoading(false);
      });
  };

  const getSites = () => {
    Promise.all([
      DataService.getSites({ isActive: true }),
      DataService.getSites({ isActive: true, isVisited: false }),
    ])
      .then(([activeRes, notVisitedRes]) => {
        setSitesData(activeRes?.data?.data || []);
        setNotVisitedSites(notVisitedRes?.data?.data || []);
      })
      .catch((error) => {
        console.error("Failed to fetch sites", error);
      });
  };

  const getStatistics = () => {
    setStatsLoading(true);
    getAdminNotes();
    getSites();
    DataService.getStatistics()
      .then((res) => {
        if (res?.data?.success) {
          setStatisticsData(res?.data?.data);
        }
        setStatsLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch statistics data");
        console.error("Failed to fetch statistics", error);
        setStatsLoading(false);
      });
  };
  const handleBoxRefresh = (index) => {
    setRefreshingIndex(index);
    getStatistics();
    setTimeout(() => {
      setRefreshingIndex(null);
    }, 1200);
  };
  const mapStyles = {
    height: "380px",
    width: "100%",
    borderRadius: "15px",
  };

  const defaultCenter = {
    lat: 32.715736,
    lng: -117.161087,
  };

  const handleMarkerClick = (index) => {
    setActiveMarker(index);
  };

  const handleCloseClick = () => {
    setActiveMarker(null);
  };

  const countSec = [
    {
      key: "adminNotes",
      title: "Admin Notes",
      count: receivedNotes?.length || 0,
      img: AdminNotesIcon,
    },
    {
      key: "onDuty",
      title: "Officers on Duty",
      count: statisticsData?.onDutyCount || 0,
      img: OfficerDuty,
    },
    {
      key: "officerAttendance",
      title: "Officer Attendance",
      count: statisticsData?.currentShiftListCount || 0,
      img: OfficerDuty,
    },
    {
      key: "vacation",
      title: "Officers on Vacation",
      count: statisticsData?.vacationOfficerCount || 0,
      img: OfficerVacation,
    },
    {
      key: "lateArrival",
      title: "Late Arrival",
      count: statisticsData?.lateArrivalCount || 0,
      img: LateArrival,
    },
    // {
    //   key: "tourMissed",
    //   title: "Tour Missed",
    //   count: 0,
    //   img: TourMissed,
    // },
    {
      key: "incidentReport",
      title: "Incident Report",
      count: statisticsData?.incidentReportCounts || 0,
      img: IncidentReport,
    },
    {
      key: "dailyActivity",
      title: "Daily Activity Report",
      count: statisticsData?.dailyActivityReportCounts || 0,
      img: DailyReport,
    },
    {
      key: "hourlyReport",
      title: "Hourly Reports",
      count: statisticsData?.hourlyReportCounts || 0,
      img: DailyReport,
    },
    {
      key: "maintenanceReport",
      title: "Maintenance Reports",
      count: statisticsData?.maintenanceReportCounts || 0,
      img: DailyReport,
    },
    {
      key: "passOnLog",
      title: "Pass On Logs",
      count: statisticsData?.passOnLogCounts || 0,
      img: OpenShifts,
    },
    {
      key: "vacationRequest",
      title: "Vacation Request",
      count: statisticsData?.pendingVacationRequests || 0,
      img: VacationReq,
    },
    {
      key: "openShifts",
      title: "Ongoing Shifts",
      count: statisticsData?.openShiftCount || 0,
      img: OpenShifts,
    },
    {
      key: "unsignedDisciplinary",
      title: "Unsigned Disciplinary",
      count: statisticsData?.unsignedDisciplinaryActionCount || 0,
      img: IncidentReport,
    },
    {
      key: "unsignedSiteMemo",
      title: "Unsigned Site Memos",
      count: statisticsData?.unsignedSiteMemoCount || 0,
      img: AdminNotesIcon,
    },
    {
      key: "siteStartReminders",
      title: "Upcoming Site Starts",
      count: statisticsData?.clientStartDateReminderCount || 0,
      img: OpenShifts,
    },
    {
      key: "activeSites",
      title: "Active Sites",
      count: sitesData?.length || 0,
      img: OpenShifts,
    },
    {
      key: "notVisitedSites",
      title: "Sites Not Visited",
      count: notVisitedSites?.length || 0,
      img: AdminNotesIcon,
    },
  ];

  const sectionTitles = {
    onDuty: "Officers on Duty",
    vacation: "Officers on Vacation",
    lateArrival: "Late Arrival Officers",
    vacationRequest: "Pending Vacation Requests",
    incidentReport: "Incident Reports",
    dailyActivity: "Daily Activity Reports (By Officer)",
    hourlyReport: "Hourly Reports",
    maintenanceReport: "Maintenance Reports",
    passOnLog: "Pass On Logs",
    openShifts: "Open Shifts",
    officerAttendance: "Officer Attendance",
    tourMissed: "Tour Missed",
    adminNotes: "Received Admin Notes",
    unsignedDisciplinary: "Unsigned Disciplinary Actions",
    unsignedSiteMemo: "Unsigned Site Memos",
    siteStartReminders: "Upcoming Site Starts (Next 3 Days)",
    activeSites: "Active Sites",
    notVisitedSites: "Sites Not Visited",
  };

  const viewAllConfig = {
    adminNotes: { label: "View All Admin Notes", path: "/admin-notes" },
    onDuty: { label: "View All Live Feed", path: "/live-feed" },
    officerAttendance: { label: "View All Attendance", path: "/clock-in-out-records" },
    vacation: { label: "View All Vacations", path: "/officers/vacation-request" },
    lateArrival: { label: "View All Clock In/Out", path: "/clock-in-out-records" },
    incidentReport: { label: "View All Incident Reports", path: "/incident-reports" },
    dailyActivity: { label: "View All Daily Activity", path: "/daily-activity-reports" },
    hourlyReport: { label: "View All Hourly Reports", path: "/hourly-reports" },
    maintenanceReport: { label: "View All Maintenance Requests", path: "/maintenance-requests" },
    passOnLog: { label: "View All Pass On Logs", path: "/pass-on-logs" },
    vacationRequest: { label: "View All Vacation Requests", path: "/officers/vacation-request" },
    openShifts: { label: "View All Schedules", path: "/schedule" },
    unsignedDisciplinary: { label: "View All Disciplinary Actions", path: "/officers/disciplinary-action" },
    unsignedSiteMemo: { label: "View All Site Memo Reports", path: "/officers/site-memo-reports" },
    siteStartReminders: { label: "View All Sites", path: "/sites" },
    activeSites: { label: "View All Active Sites", path: "/sites?active=true" },
    notVisitedSites: { label: "View All Not Visited Sites", path: "/sites?visited=false" },
  };

  const renderSiteListCards = (list, targetPath) =>
    list?.length > 0 ? (
      list.map((item, idx) => {
        const address = [
          item?.address1,
          item?.city,
          item?.state,
          item?.postalCode,
        ]
          .filter(Boolean)
          .join(", ");
        const clientLabel =
          item?.clientId?.companyName || item?.clientId?.clientName || "Client";
        return (
          <div
            key={item?._id || idx}
            className="officerCard p-3 mb-2 border rounded"
          >
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h6 className="mb-0">🏢 {item?.siteName || "N/A"}</h6>
              <span
                className="badge px-2 py-1"
                style={{
                  backgroundColor: "#e3f2fd",
                  color: "#084e8a",
                  fontSize: "11px",
                  borderRadius: "4px",
                }}
              >
                {clientLabel}
              </span>
            </div>
            <p className="small mb-1">
              📍 {address || "Address not available"}
            </p>
            <div className="d-flex justify-content-between align-items-center mt-2">
              <span
                className="badge px-2 py-1"
                style={{
                  backgroundColor: item?.siteVisited ? "#e8f5e9" : "#ffebee",
                  color: item?.siteVisited ? "#2e7d32" : "#c62828",
                  fontSize: "11px",
                  borderRadius: "4px",
                }}
              >
                {item?.siteVisited ? "Visited" : "Not Visited"}
              </span>
              <Button
                variant="contained"
                size="small"
                sx={{
                  fontSize: "12px",
                  textTransform: "none",
                  backgroundColor: "#084e8a",
                  "&:hover": { backgroundColor: "#063b68" },
                }}
                onClick={() =>
                  navigate(
                    item?._id ? `/sites?siteId=${item._id}` : targetPath,
                  )
                }
              >
                View Site
              </Button>
            </div>
          </div>
        );
      })
    ) : (
      <NoDataComp />
    );
  const NoDataComp = () => (
    <div className="text-center mt-4">
      <img src={NoData} alt="noData" className="noData mb-2" />
      <p className="m-0">No data available.</p>
    </div>
  );

  const [editPopup, setEditPopup] = useState(false);
  const [inTime, setInTime] = useState("");
  const [outTime, setOutTime] = useState("");
  const [inType, setInType] = useState(1);
  const [outType, setOutType] = useState(1);
  const [comments, setComments] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const [preLoader, setPreLoader] = useState(false);
  const [previewReport, setPreviewReport] = useState(null);
  const [previewPopup, setPreviewPopup] = useState(false);
  const formatWithTZ = (dateString) => {
    if (!dateString) return undefined;
    const m = moment.tz(dateString, "America/Los_Angeles");
    return m.isValid() ? m.format("YYYY-MM-DDTHH:mm:ssZ") : undefined;
  };

  const handleUpdate = () => {
    if (!inTime) {
      toast.error("Please select Clock In time");
      return;
    }

    setPreLoader(true);

    const momentIn = inTime ? moment.tz(inTime, "America/Los_Angeles") : null;
    const momentOut = outTime
      ? moment.tz(outTime, "America/Los_Angeles")
      : null;

    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    let data = {
      inDateLocal:
        momentIn && momentIn.isValid()
          ? momentIn.format("YYYY-MM-DDTHH:mm:ssZ")
          : null,
      outDateLocal:
        momentOut && momentOut.isValid()
          ? momentOut.format("YYYY-MM-DDTHH:mm:ssZ")
          : null,
      day:
        momentIn && momentIn.isValid() ? dayNames[momentIn.day()] : undefined,
      comment: comments || undefined,
      clockInType: inType ? Number(inType) : 1,
      clockOutType: 1,
    };

    data = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined && v !== ""),
    );

    DataService.updateClockSummary(selectedReport?.clockInOutId, data)
      .then((res) => {
        toast.success("Time clock updated successfully");
        setEditPopup(false);
        setPreLoader(false);
        getStatistics();
      })
      .catch((error) => {
        toast.error("Failed to update time clock");
        setPreLoader(false);
      });
  };

  const resetFields = () => {
    setInTime("");
    setOutTime("");
    setInType(1);
    setOutType(1);
    setComments("");
    setSelectedReport(null);
  };

  return (
    <>
      {statsLoading && <Loader />}

      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Dashboard" toggleSidebar={toggleSidebar} />

          {/* --- Filters & Header --- */}
          <div className="dashboard-header-container">
            <div className="dashboard-title-wrap">
              <h4>Dashboard</h4>
            </div>
            <div className="text-center">
              <div className="dashboard-notice-pill">
                <i className="far fa-calendar-alt"></i>
                <span>
                  <strong>Today's Statistics:</strong>{" "}
                  {moment().tz("America/Los_Angeles").format("MMM D, YYYY")}
                </span>
              </div>
            </div>
            <div className="text-end">
              <button
                className="btn dashboard-refresh-btn"
                disabled={statsLoading}
                onClick={getStatistics}
              >
                <i
                  className={`fas fa-redo-alt ${statsLoading ? "fa-spin" : ""
                    }`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* --- Stat Cards Grid --- */}
          <div className="row align-items-stretch g-2 row-cols-2 row-cols-md-3 row-cols-lg-5 row-cols-xl-6 mb-3">
            {countSec.map((countInner, index) => (
              <div className="col" key={index}>
                <div
                  className={`dashCountSec h-100 d-flex flex-column justify-content-between ${activeTab === countInner.key ? "activeBox" : ""
                    }`}
                  onClick={() => setActiveTab(countInner.key)}
                >
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <h2 className="countText">{countInner.count}</h2>
                    <div className="count-icon-badge">
                      <img
                        src={countInner.img}
                        alt="countIcon"
                        className="countIco"
                      />
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between">
                    <h5 className="dash-card-title">{countInner.title}</h5>
                    <span
                      className="dash-refresh-icon-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBoxRefresh(index);
                      }}
                      title="Refresh"
                    >
                      <i
                        className={`fas fa-redo-alt ${refreshingIndex === index
                          ? "fa-spin"
                          : "cursor-pointer"
                          }`}
                        style={{ fontSize: "11px" }}
                      />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4 mt-2">
            <div className="col-12 col-lg-8">
              <div className="dash-section-header">
                <h5 className="dash-section-title">
                  {sectionTitles[activeTab] || "Details"}
                </h5>
                {viewAllConfig[activeTab] && (
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{
                      fontSize: "12px",
                      textTransform: "none",
                      borderColor: "#084e8a",
                      color: "#084e8a",
                      "&:hover": {
                        borderColor: "#063b68",
                        backgroundColor: "rgba(8, 78, 138, 0.04)",
                      },
                    }}
                    onClick={() => navigate(viewAllConfig[activeTab].path)}
                  >
                    {viewAllConfig[activeTab].label}
                  </Button>
                )}
              </div>

              <div className="mt-3 officerCardList">
                {activeTab === "onDuty" &&
                  (statisticsData?.onDutyOfficers?.length > 0 ? (
                    statisticsData.onDutyOfficers
                      .slice()
                      .reverse()
                      .map((item, idx) => (
                        <div
                          key={idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <h6 className="mb-1">
                            Officer Name: {item?.firstName} {item?.lastName}
                          </h6>
                          <p className="mb-1 small text-muted">
                            Site: {item?.siteName || "N/A"}
                          </p>

                          <p className="m-0 small text-end">
                            📍 {item?.siteAddress || "Address not available"}
                          </p>

                          <p className="m-0 small text-end">
                            {item?.shiftTimeOver === false ? (
                              <>
                                🕒 Shift:{" "}
                                {item?.startDateTime
                                  ? moment
                                    .utc(item?.startDateTime)
                                    .format("MMM D, YYYY, h:mm A")
                                  : "N/A"}{" "}
                                →{" "}
                                {item?.endDateTime
                                  ? moment
                                    .utc(item?.endDateTime)
                                    .format("MMM D, YYYY, h:mm A")
                                  : "N/A"}
                              </>
                            ) : (
                              <span
                                className="text-danger"
                                style={{ fontSize: "15px" }}
                              >
                                ❗ The officer haven't checked out yet
                                {item.endDateTime
                                  ? ` (${moment
                                    .utc(item.endDateTime)
                                    .format("MMM D, YYYY, h:mm A")})`
                                  : ""}
                                <Button
                                  variant="outlined"
                                  color="error"
                                  size="small"
                                  sx={{ marginLeft: "5px", fontSize: "12px" }}
                                  startIcon={
                                    <i
                                      style={{ fontSize: "12px" }}
                                      className="fas fa-solid fa-plus"
                                    ></i>
                                  }
                                  onClick={() => {
                                    setSelectedReport(item);
                                    setInTime(
                                      item?.clockInTime
                                        ? moment
                                          .tz(
                                            item.clockInTime,
                                            "America/Los_Angeles",
                                          )
                                          .format("YYYY-MM-DDTHH:mm")
                                        : null,
                                    );
                                    if (item?.clockOutTime) {
                                      setOutTime(
                                        moment
                                          .tz(
                                            item.clockOutTime,
                                            "America/Los_Angeles",
                                          )
                                          .format("YYYY-MM-DDTHH:mm"),
                                      );
                                    } else if (item?.endDateTime) {
                                      setOutTime(
                                        moment
                                          .utc(item.endDateTime)
                                          .format("YYYY-MM-DDTHH:mm"),
                                      );
                                    } else {
                                      setOutTime(null);
                                    }
                                    setInType(item?.clockInType || null);
                                    setOutType(item?.clockOutType || null);
                                    setComments(item?.comments || "");
                                    setEditPopup(true);
                                  }}
                                >
                                  Check Out
                                </Button>
                              </span>
                            )}
                          </p>

                          <p className="m-0 small text-end">
                            ⏰ Checked In:{" "}
                            {item?.createdAt
                              ? moment(item?.createdAt)
                                .tz("America/Los_Angeles")
                                .format("MMM D, YYYY, h:mm A")
                              : "N/A"}
                          </p>

                          <p className="m-0 small text-end">
                            📞 {item?.phoneNumber || "N/A"}
                          </p>

                          <p className="m-0 small text-end">
                            ✉️ {item?.emailAddress || "N/A"}
                          </p>
                        </div>
                      ))
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "vacation" &&
                  (statisticsData?.vacationOfficerList?.length > 0 ? (
                    statisticsData.vacationOfficerList
                      .slice()
                      .reverse()
                      .map((item, idx) => {
                        const relievingName = item?.relievingOfficer?.firstName
                          ? `${item.relievingOfficer.firstName || ""} ${item.relievingOfficer.lastName || ""}`.trim()
                          : null;

                        return (
                          <div
                            key={idx}
                            className="officerCard p-3 mb-2 border rounded"
                          >
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <h6 className="m-0">
                                {item?.firstName} {item?.lastName}
                                {relievingName && (
                                  <span className="small text-muted" style={{ fontWeight: "normal" }}>
                                    {" "}(Covering / Call Off: {relievingName})
                                  </span>
                                )}
                              </h6>
                              {relievingName && (
                                <span
                                  className="badge px-2 py-1"
                                  style={{
                                    backgroundColor: "#1565c0",
                                    color: "#fff",
                                    fontSize: "12px",
                                    borderRadius: "4px",
                                  }}
                                >
                                  Call Off
                                </span>
                              )}
                            </div>

                            <p className="small mb-1">
                              📅{" "}
                              {moment(item?.startDate).format(
                                "MMM D, YYYY, h:mm A",
                              )}{" "}
                              →{" "}
                              {moment(item?.endDate).format(
                                "MMM D, YYYY, h:mm A",
                              )}
                            </p>

                            {relievingName && (
                              <p className="small mb-1 text-primary">
                                👮 Call Off / Relieving Officer: <strong>{relievingName}</strong>
                                {item?.relievingOfficer?.phoneNumber && (
                                  <span className="text-muted ms-2">
                                    | 📞 {item.relievingOfficer.phoneNumber}
                                  </span>
                                )}
                                {item?.relievingOfficer?.emailAddress && (
                                  <span className="text-muted ms-2">
                                    | ✉️ {item.relievingOfficer.emailAddress}
                                  </span>
                                )}
                              </p>
                            )}

                            <p className="m-0 small text-end">
                              📞 {item?.phoneNumber}
                            </p>
                            <p className="m-0 small text-end">
                              ✉️ {item?.emailAddress}
                            </p>
                          </div>
                        );
                      })
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "lateArrival" &&
                  (statisticsData?.lateArrivalList?.length > 0 ? (
                    statisticsData.lateArrivalList
                      .slice()
                      .reverse()
                      .map((item, idx) => (
                        <div
                          key={idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <h6 className="mb-1">
                            {item?.firstName} {item?.lastName}
                          </h6>

                          <p className="small mb-1">
                            ⏱️ Scheduled:{" "}
                            {moment
                              .utc(item?.scheduleStartUTC)
                              .format("MMM D, YYYY, h:mm A")}
                          </p>
                          <p className="small mb-1">
                            ⏰ Arrived:{" "}
                            {moment
                              .utc(item?.createdAtLosAngeles)
                              .format("MMM D, YYYY, h:mm A")}
                          </p>
                          <p className="small mb-1 text-danger">
                            ⚠️ Late by: {item?.lateMinutes}min
                          </p>

                          <p className="m-0 small text-end">
                            📞 {item?.phoneNumber || "N/A"}
                          </p>
                          <p className="m-0 small text-end">
                            ✉️ {item?.emailAddress || "N/A"}
                          </p>
                        </div>
                      ))
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "vacationRequest" &&
                  (statisticsData?.pendingVacationRequestList?.length > 0 ? (
                    statisticsData.pendingVacationRequestList
                      .slice()
                      .reverse()
                      .map((item, idx) => (
                        <div
                          key={idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <h6 className="mb-1">
                            {item?.firstName} {item?.lastName}
                          </h6>

                          <p className="small mb-1">
                            📝 Reason: {item?.reason || "N/A"}
                          </p>
                          <p className="small mb-1">
                            📅 {moment(item?.startDate).format("MMM D, YYYY")} →{" "}
                            {moment(item?.endDate).format("MMM D, YYYY")}
                          </p>

                          <div className="d-flex justify-content-between align-items-center mt-2">
                            <span className="small text-muted">✉️ {item?.emailAddress}</span>
                            <Button
                              variant="contained"
                              size="small"
                              sx={{
                                fontSize: "12px",
                                textTransform: "none",
                                backgroundColor: "#084e8a",
                                "&:hover": {
                                  backgroundColor: "#063b68",
                                },
                              }}
                              onClick={() => {
                                if (item?._id) {
                                  navigate(`/officers/vacation-request?id=${item._id}`);
                                } else {
                                  navigate("/officers/vacation-request");
                                }
                              }}
                            >
                              Manage Request
                            </Button>
                          </div>
                        </div>
                      ))
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "incidentReport" &&
                  (statisticsData?.incidentReportList?.length > 0 ? (
                    statisticsData.incidentReportList
                      .map((item, idx) => (
                        <div
                          key={idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <h6 className="mb-1">🚨 Incident #{idx + 1}</h6>

                          <p className="small mb-1">
                            👮 {item?.firstName} {item?.lastName}
                          </p>
                          <p className="small mb-1">📍 {item?.siteName}</p>

                          <p className="small mb-1 text-muted">
                            Summary: {item?.incidentSummary || "N/A"}
                          </p>

                          <p className="m-0 small text-end">
                            🕒{" "}
                            {item?.createdAt
                              ? moment(item.createdAt)
                                .tz("America/Los_Angeles")
                                .format("MMM D, YYYY, h:mm A")
                              : "N/A"}
                          </p>
                        </div>
                      ))
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "dailyActivity" &&
                  (statisticsData?.dailyActivityReportList?.length > 0 ? (
                    statisticsData.dailyActivityReportList
                      .map((officerData, idx) => (
                        <Accordion key={idx} className="mb-3">
                          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: { xs: 0.8, sm: 1.5 },
                                width: "100%",
                                fontSize: { xs: "12px", sm: "15px" },
                              }}
                            >
                              <AccountCircleIcon color="primary" sx={{ fontSize: { xs: "18px", sm: "24px" } }} />
                              <strong>
                                {officerData?.firstName} {officerData?.lastName}
                              </strong>
                              <BusinessIcon color="action" sx={{ ml: { xs: 0.5, sm: 1 }, fontSize: { xs: "18px", sm: "24px" } }} />
                              <span>{officerData?.siteName}</span>
                              {officerData?.reports?.length > 0 && (
                                <span
                                  className="text-muted ms-auto d-flex align-items-center mt-1 mt-sm-0"
                                  style={{ fontSize: "11px" }}
                                >
                                  <AccessTimeIcon
                                    sx={{ mr: 0.5, fontSize: { xs: "14px", sm: "18px" } }}
                                  />
                                  Last submitted:{" "}
                                  {moment(
                                    officerData.reports[
                                      officerData.reports.length - 1
                                    ].createdAt,
                                  )
                                    .tz("America/Los_Angeles")
                                    .format("MMM D, h:mm A")}
                                </span>
                              )}
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails>
                            {officerData?.reports?.length > 0 ? (
                              officerData.reports.map((report, rIdx) => (
                                <div
                                  key={rIdx}
                                  className="p-3 mb-2 border rounded d-flex flex-column"
                                  style={{
                                    cursor: "pointer",
                                    backgroundColor: "#fff",
                                    transition: "0.2s",
                                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                                  }}
                                  onMouseOver={(e) =>
                                  (e.currentTarget.style.backgroundColor =
                                    "#f8f9fa")
                                  }
                                  onMouseOut={(e) =>
                                  (e.currentTarget.style.backgroundColor =
                                    "#fff")
                                  }
                                  onClick={() => {
                                    setPreviewReport({
                                      ...report,
                                      officerName: `${officerData?.firstName} ${officerData?.lastName}`,
                                      siteName: officerData?.siteName,
                                    });
                                    setPreviewPopup(true);
                                  }}
                                >
                                  <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span
                                      className="small fw-bold d-flex align-items-center"
                                      style={{ color: "#084E8A" }}
                                    >
                                      <AccessTimeIcon
                                        fontSize="small"
                                        sx={{ mr: 0.5 }}
                                      />
                                      {moment(report?.createdAt)
                                        .tz("America/Los_Angeles")
                                        .format("MMM D, YYYY, h:mm A")}
                                    </span>
                                    {report?.attachments?.length > 0 && (
                                      <Chip
                                        size="small"
                                        label={`${report.attachments.length} Attachment(s)`}
                                        color="default"
                                        variant="outlined"
                                      />
                                    )}
                                  </div>
                                  <p className="small mb-0 text-muted">
                                    <strong>Notes:</strong>{" "}
                                    {report?.specialInstructions ||
                                      report?.additionalNotes ||
                                      "No notes"}
                                  </p>
                                </div>
                              ))
                            ) : (
                              <p className="small text-muted mb-0">
                                No reports found.
                              </p>
                            )}
                          </AccordionDetails>
                        </Accordion>
                      ))
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "hourlyReport" &&
                  (statisticsData?.hourlyReportList?.length > 0 ? (
                    statisticsData.hourlyReportList
                      .map((officerData, idx) => (
                        <Accordion key={idx} className="mb-3">
                          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: { xs: 0.8, sm: 1.5 },
                                width: "100%",
                                fontSize: { xs: "12px", sm: "15px" },
                              }}
                            >
                              <AccountCircleIcon color="primary" sx={{ fontSize: { xs: "18px", sm: "24px" } }} />
                              <strong>
                                {officerData?.firstName} {officerData?.lastName}
                              </strong>
                              <BusinessIcon color="action" sx={{ ml: { xs: 0.5, sm: 1 }, fontSize: { xs: "18px", sm: "24px" } }} />
                              <span>{officerData?.siteName}</span>
                              {officerData?.reports?.length > 0 && (
                                <span
                                  className="text-muted ms-auto d-flex align-items-center mt-1 mt-sm-0"
                                  style={{ fontSize: "11px" }}
                                >
                                  <AccessTimeIcon
                                    sx={{ mr: 0.5, fontSize: { xs: "14px", sm: "18px" } }}
                                  />
                                  Last submitted:{" "}
                                  {moment(
                                    officerData.reports[0].createdAt,
                                  )
                                    .tz("America/Los_Angeles")
                                    .format("MMM D, h:mm A")}
                                </span>
                              )}
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails>
                            {officerData?.reports?.length > 0 ? (
                              officerData.reports.map((report, rIdx) => (
                                <div
                                  key={rIdx}
                                  className="p-3 mb-2 border rounded d-flex flex-column"
                                  style={{
                                    cursor: "pointer",
                                    backgroundColor: "#fff",
                                    transition: "0.2s",
                                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                                  }}
                                  onMouseOver={(e) =>
                                  (e.currentTarget.style.backgroundColor =
                                    "#f8f9fa")
                                  }
                                  onMouseOut={(e) =>
                                  (e.currentTarget.style.backgroundColor =
                                    "#fff")
                                  }
                                  onClick={() => {
                                    setPreviewReport({
                                      ...report,
                                      officerName: `${officerData?.firstName} ${officerData?.lastName}`,
                                      siteName: officerData?.siteName,
                                    });
                                    setPreviewPopup(true);
                                  }}
                                >
                                  <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span
                                      className="small fw-bold d-flex align-items-center"
                                      style={{ color: "#084E8A" }}
                                    >
                                      <AccessTimeIcon
                                        fontSize="small"
                                        sx={{ mr: 0.5 }}
                                      />
                                      {moment(report?.createdAt)
                                        .tz("America/Los_Angeles")
                                        .format("MMM D, YYYY, h:mm A")}
                                    </span>
                                    {report?.attachments?.length > 0 && (
                                      <Chip
                                        size="small"
                                        label={`${report.attachments.length} Attachment(s)`}
                                        color="default"
                                        variant="outlined"
                                      />
                                    )}
                                  </div>
                                  <p className="small mb-0 text-muted">
                                    <strong>Notes:</strong>{" "}
                                    {report?.notes || "No notes"}
                                  </p>
                                </div>
                              ))
                            ) : (
                              <p className="small text-muted mb-0">
                                No reports found.
                              </p>
                            )}
                          </AccordionDetails>
                        </Accordion>
                      ))
                  ) : (
                    <NoDataComp />
                  ))}
                {activeTab === "openShifts" &&
                  (statisticsData?.openShiftList?.length > 0 ? (
                    statisticsData.openShiftList
                      .slice()
                      .reverse()
                      .map((item, idx) => (
                        <div
                          key={idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <h6 className="mb-1">Site: {item?.siteName}</h6>

                          <p className="small mb-1">
                            📍 {item?.siteAddress || "N/A"}
                          </p>

                          <p className="m-0 small text-end">
                            🕒{" "}
                            {item?.startDateTime
                              ? moment.utc(item.startDateTime).format(
                                "MMM D, YYYY, h:mm A",
                              )
                              : "N/A"}{" "}
                            →{" "}
                            {item?.endDateTime
                              ? moment.utc(item.endDateTime).format(
                                "MMM D, YYYY, h:mm A",
                              )
                              : "N/A"}
                          </p>
                        </div>
                      ))
                  ) : (
                    <NoDataComp />
                  ))}
                {activeTab === "officerAttendance" &&
                  (statisticsData?.currentShiftList?.length > 0 ? (
                    statisticsData.currentShiftList
                      .slice()
                      .reverse()
                      .map((item, idx) => {
                        let cardBg = "#fff";
                        let cardBorder = "#dfdfdf";
                        let statusColor = "#333";

                        if (item?.status === "On Duty") {
                          cardBg = "#e8f5e9";
                          cardBorder = "#c8e6c9";
                          statusColor = "#2e7d32";
                        } else if (item?.status === "Absent") {
                          cardBg = "#ffebee";
                          cardBorder = "#ffcdd2";
                          statusColor = "#c62828";
                        } else if (item?.status === "Call Off") {
                          cardBg = "#e3f2fd";
                          cardBorder = "#bbdefb";
                          statusColor = "#1565c0";
                        }

                        return (
                          <div
                            key={idx}
                            className="officerCard p-3 mb-2 border rounded"
                            style={{
                              backgroundColor: cardBg,
                              borderColor: cardBorder,
                              borderWidth: "1.5px",
                            }}
                          >
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <h6 className="m-0">
                                Officer Name: {item?.officerName || "N/A"}
                                {item?.status === "Call Off" && item?.absentOfficerName && item?.absentOfficerName.trim() !== "" && item?.absentOfficerName !== item?.officerName && (
                                  <span className="small text-muted" style={{ fontWeight: "normal" }}>
                                    {" "}(Covering: {item.absentOfficerName})
                                  </span>
                                )}
                              </h6>
                              <span
                                className="badge px-2 py-1"
                                style={{
                                  backgroundColor: statusColor,
                                  color: "#fff",
                                  fontSize: "12px",
                                  borderRadius: "4px",
                                }}
                              >
                                {item?.status || "N/A"}
                              </span>
                            </div>

                            <p className="small mb-1 text-muted">
                              Site: <strong>{item?.siteName || "N/A"}</strong>
                            </p>

                            <p className="small mb-1">
                              📍 {item?.siteAddress || "N/A"}
                            </p>

                            <p className="m-0 small text-end">
                              🕒{" "}
                              {item?.shiftStart
                                ? moment.utc(item.shiftStart).format(
                                  "MMM D, YYYY, h:mm A",
                                )
                                : "N/A"}{" "}
                              →{" "}
                              {item?.shiftEnd
                                ? moment.utc(item.shiftEnd).format(
                                  "MMM D, YYYY, h:mm A",
                                )
                                : "N/A"}
                            </p>

                            {item?.absentOfficerPhone && item.absentOfficerPhone.trim() !== "" && (
                              <p className="m-0 small text-end">
                                📞 Absent Officer Phone: {item.absentOfficerPhone}
                              </p>
                            )}

                            {item?.absentOfficerEmail && item.absentOfficerEmail.trim() !== "" && (
                              <p className="m-0 small text-end">
                                ✉️ Absent Officer Email: {item.absentOfficerEmail}
                              </p>
                            )}
                          </div>
                        );
                      })
                  ) : (
                    <NoDataComp />
                  ))}
                {activeTab === "tourMissed" &&
                  (statisticsData?.tourMissed?.length > 0 ? (
                    statisticsData.tourMissed
                      .slice()
                      .reverse()
                      .map((item, idx) => (
                        <div
                          key={idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <h6 className="mb-1">🚨 Incident #{idx + 1}</h6>

                          <p className="small mb-1">
                            👮 {item?.firstName} {item?.lastName}
                          </p>
                          <p className="small mb-1">📍 {item?.siteName}</p>

                          <p className="small mb-1 text-muted">
                            Summary: {item?.incidentSummary || "N/A"}
                          </p>

                          <p className="m-0 small text-end">
                            🕒{" "}
                            {item?.createdAt
                              ? moment(item.createdAt)
                                .tz("America/Los_Angeles")
                                .format("MMM D, YYYY, h:mm A")
                              : "N/A"}
                          </p>
                        </div>
                      ))
                  ) : (
                    <NoDataComp />
                  ))}
                {activeTab === "adminNotes" &&
                  (notesLoading ? (
                    <div className="text-center py-4">
                      <Spinner />
                    </div>
                  ) : receivedNotes?.length > 0 ? (
                    receivedNotes.map((item, idx) => {
                      const senderName = item?.senderId
                        ? `${item.senderId.firstName || ""} ${item.senderId.lastName || ""}`.trim()
                        : "Unknown Admin";

                      return (
                        <div
                          key={idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <h6 className="mb-0">
                              From: <strong>{senderName}</strong>
                            </h6>
                            <span
                              className="badge px-2 py-1"
                              style={{
                                backgroundColor: !item?.isRead ? "#c62828" : "#757575",
                                color: "#fff",
                                fontSize: "12px",
                                borderRadius: "4px",
                              }}
                            >
                              {!item?.isRead ? "New" : "Read"}
                            </span>
                          </div>

                          <p
                            className="my-2"
                            style={{
                              fontSize: "14px",
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                              color: "#333",
                            }}
                          >
                            {item?.content || "—"}
                          </p>

                          <p className="m-0 small text-end text-muted">
                            🕒{" "}
                            {item?.createdAt
                              ? moment(item.createdAt)
                                .tz("America/Los_Angeles")
                                .format("MMM D, YYYY, h:mm A")
                              : "N/A"}
                          </p>
                        </div>
                      );
                    })
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "unsignedDisciplinary" &&
                  (statisticsData?.unsignedDisciplinaryActionList?.length > 0 ? (
                    statisticsData.unsignedDisciplinaryActionList.map(
                      (item, idx) => (
                        <div
                          key={item?._id || idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <h6 className="mb-0">
                              👮 {item?.officerId?.firstName || ""}{" "}
                              {item?.officerId?.lastName || ""}
                            </h6>
                            <span
                              className="badge px-2 py-1"
                              style={{
                                backgroundColor: "#ed6c02",
                                color: "#fff",
                                fontSize: "11px",
                                borderRadius: "4px",
                              }}
                            >
                              Unsigned
                            </span>
                          </div>
                          <p className="small mb-1">
                            📍 Site: {item?.siteId?.siteName || "N/A"}
                          </p>
                          {item?.offenseLevel && (
                            <p className="small mb-1 text-muted">
                              Offense Level: {item.offenseLevel}
                            </p>
                          )}
                          <div className="d-flex justify-content-between align-items-center mt-2">
                            <span className="small text-muted">
                              🕒{" "}
                              {item?.createdAt
                                ? moment(item.createdAt)
                                  .tz("America/Los_Angeles")
                                  .format("MMM D, YYYY, h:mm A")
                                : "N/A"}
                            </span>
                            <Button
                              variant="contained"
                              size="small"
                              sx={{
                                fontSize: "12px",
                                textTransform: "none",
                                backgroundColor: "#084e8a",
                                "&:hover": { backgroundColor: "#063b68" },
                              }}
                              onClick={() =>
                                navigate("/officers/disciplinary-action")
                              }
                            >
                              View Report
                            </Button>
                          </div>
                        </div>
                      ),
                    )
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "unsignedSiteMemo" &&
                  (statisticsData?.unsignedSiteMemoList?.length > 0 ? (
                    statisticsData.unsignedSiteMemoList.map((item, idx) => (
                      <div
                        key={idx}
                        className="officerCard p-3 mb-2 border rounded"
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <h6 className="mb-0">
                            👮 {item?.officerFirstName || ""}{" "}
                            {item?.officerLastName || ""}
                          </h6>
                          <span
                            className="badge px-2 py-1"
                            style={{
                              backgroundColor: "#c62828",
                              color: "#fff",
                              fontSize: "11px",
                              borderRadius: "4px",
                            }}
                          >
                            Unsigned Memo
                          </span>
                        </div>
                        <p className="small mb-1">
                          📍 Site: {item?.siteName || "N/A"}
                        </p>
                        <div className="d-flex justify-content-between align-items-center mt-2">
                          <span className="small text-muted">
                            ✉️ {item?.officerEmail || "N/A"}
                          </span>
                          <Button
                            variant="contained"
                            size="small"
                            sx={{
                              fontSize: "12px",
                              textTransform: "none",
                              backgroundColor: "#084e8a",
                              "&:hover": { backgroundColor: "#063b68" },
                            }}
                            onClick={() =>
                              navigate("/officers/site-memo-reports")
                            }
                          >
                            View Memos
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "maintenanceReport" &&
                  (statisticsData?.maintenanceReportList?.length > 0 ? (
                    statisticsData.maintenanceReportList.map((item, idx) => (
                      <div
                        key={item?._id || idx}
                        className="officerCard p-3 mb-2 border rounded"
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <h6 className="mb-0">
                            🔧{" "}
                            {item?.maintenanceTypeId?.typeName ||
                              "Maintenance Report"}
                          </h6>
                          <span className="small text-muted">
                            🕒{" "}
                            {item?.createdAt
                              ? moment(item.createdAt)
                                .tz("America/Los_Angeles")
                                .format("MMM D, YYYY, h:mm A")
                              : "N/A"}
                          </span>
                        </div>
                        <p className="small mb-1">
                          👮 {item?.userId?.firstName || ""}{" "}
                          {item?.userId?.lastName || ""}
                        </p>
                        <p className="small mb-1">
                          📍 {item?.clientSiteId?.siteName || "N/A"}
                        </p>
                        {(item?.details || item?.notes || item?.description) && (
                          <p className="small mb-1 text-muted">
                            {item.details || item.notes || item.description}
                          </p>
                        )}
                        <div className="text-end mt-2">
                          <Button
                            variant="contained"
                            size="small"
                            sx={{
                              fontSize: "12px",
                              textTransform: "none",
                              backgroundColor: "#084e8a",
                              "&:hover": { backgroundColor: "#063b68" },
                            }}
                            onClick={() => navigate("/maintenance-requests")}
                          >
                            View Requests
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "passOnLog" &&
                  (statisticsData?.passOnLogList?.length > 0 ? (
                    statisticsData.passOnLogList.map((item, idx) => (
                      <div
                        key={item?._id || idx}
                        className="officerCard p-3 mb-2 border rounded"
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <h6 className="mb-0">
                            📋 {item?.clientSiteId?.siteName || "Pass On Log"}
                          </h6>
                          <span className="small text-muted">
                            🕒{" "}
                            {item?.createdAt
                              ? moment(item.createdAt)
                                .tz("America/Los_Angeles")
                                .format("MMM D, YYYY, h:mm A")
                              : "N/A"}
                          </span>
                        </div>
                        <p className="small mb-1">
                          👮 {item?.userId?.firstName || ""}{" "}
                          {item?.userId?.lastName || ""}
                        </p>
                        {item?.clientId?.companyName && (
                          <p className="small mb-1">
                            🏢 {item.clientId.companyName}
                          </p>
                        )}
                        {(item?.comments || item?.note || item?.message) && (
                          <p className="small mb-1 text-muted">
                            {item.comments || item.note || item.message}
                          </p>
                        )}
                        <div className="text-end mt-2">
                          <Button
                            variant="contained"
                            size="small"
                            sx={{
                              fontSize: "12px",
                              textTransform: "none",
                              backgroundColor: "#084e8a",
                              "&:hover": { backgroundColor: "#063b68" },
                            }}
                            onClick={() => navigate("/pass-on-logs")}
                          >
                            View Pass On Logs
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "siteStartReminders" &&
                  (statisticsData?.clientStartDateReminderList?.length > 0 ? (
                    statisticsData.clientStartDateReminderList.map((item, idx) => {
                      const address = [
                        item?.address1,
                        item?.city,
                        item?.state,
                        item?.postalCode,
                      ]
                        .filter(Boolean)
                        .join(", ");
                      return (
                        <div
                          key={item?.siteId || idx}
                          className="officerCard p-3 mb-2 border rounded"
                        >
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <h6 className="mb-0">
                              🏢 {item?.siteName || "N/A"}
                            </h6>
                            <span
                              className="badge px-2 py-1"
                              style={{
                                backgroundColor: "#e3f2fd",
                                color: "#084e8a",
                                fontSize: "11px",
                                borderRadius: "4px",
                              }}
                            >
                              {item?.clientName || "Client"}
                            </span>
                          </div>
                          <p className="small mb-1">
                            📍 {address || "Address not available"}
                          </p>
                          <div className="d-flex justify-content-between align-items-center mt-2">
                            <span className="small text-muted">
                              🕒 Start:{" "}
                              {item?.startDateTime
                                ? moment(item.startDateTime)
                                  .tz("America/Los_Angeles")
                                  .format("MMM D, YYYY, h:mm A")
                                : "N/A"}
                            </span>
                            <Button
                              variant="contained"
                              size="small"
                              sx={{
                                fontSize: "12px",
                                textTransform: "none",
                                backgroundColor: "#084e8a",
                                "&:hover": { backgroundColor: "#063b68" },
                              }}
                              onClick={() =>
                                navigate(
                                  item?.siteId
                                    ? `/sites?siteId=${item.siteId}`
                                    : "/sites",
                                )
                              }
                            >
                              View Site
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <NoDataComp />
                  ))}

                {activeTab === "activeSites" &&
                  renderSiteListCards(sitesData, "/sites?active=true")}

                {activeTab === "notVisitedSites" &&
                  renderSiteListCards(notVisitedSites, "/sites?visited=false")}
              </div>
            </div>
            <div className="col-12 col-lg-4">
              <div className="dash-map-container">
                <div className="dash-map-header">
                  <h6 className="dash-map-title">
                    <span
                      style={{
                        width: "9px",
                        height: "9px",
                        borderRadius: "50%",
                        backgroundColor: liveSocketConnected
                          ? "#16a34a"
                          : "#dc2626",
                        display: "inline-block",
                      }}
                    />
                    <span>Live Feed Map</span>
                  </h6>
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="badge"
                      style={{
                        backgroundColor: "#e0f2fe",
                        color: "#0369a1",
                        fontSize: "12px",
                        borderRadius: "20px",
                        padding: "4px 10px",
                      }}
                    >
                      {liveOfficers.length} On Duty
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary py-0 px-2"
                      style={{ fontSize: "11.5px", borderRadius: "14px" }}
                      onClick={() => navigate("/live-feed")}
                    >
                      Full View
                    </button>
                  </div>
                </div>
                <GoogleMap
                  mapContainerStyle={mapStyles}
                  zoom={mapZoom}
                  center={mapCenter}
                  mapTypeId="hybrid"
                >
                  {liveOfficers.map((officer, index) => {
                    if (
                      !officer?.currentLocation?.latitude ||
                      !officer?.currentLocation?.longitude
                    ) {
                      return null;
                    }
                    const officerId = officer.officerId || officer._id;
                    const officerName =
                      officer.officerName ||
                      `${officer.firstName || ""} ${officer.lastName || ""}`.trim() ||
                      "Officer";

                    return (
                      <Marker
                        key={`${officerId}-${index}`}
                        position={{
                          lat: officer.currentLocation.latitude,
                          lng: officer.currentLocation.longitude,
                        }}
                        icon={{
                          url: "/icons/officer.svg",
                          scaledSize:
                            window.google?.maps?.Size &&
                            new window.google.maps.Size(38, 38),
                        }}
                        onClick={() => handleMarkerClick(officerId)}
                      >
                        {activeMarker === officerId && (
                          <InfoWindow
                            position={{
                              lat: officer.currentLocation.latitude,
                              lng: officer.currentLocation.longitude,
                            }}
                            onCloseClick={handleCloseClick}
                          >
                            <div style={{ padding: "4px" }}>
                              <h6
                                style={{
                                  margin: "0 0 4px 0",
                                  fontWeight: "600",
                                  fontSize: "13.5px",
                                }}
                              >
                                {officerName}
                              </h6>
                              <p style={{ margin: 0, fontSize: "12px" }}>
                                <strong>Site:</strong>{" "}
                                {officer?.siteName || "N/A"}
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
      </div>

      <Modal
        show={editPopup}
        onHide={() => {
          setSelectedReport(null);
          setEditPopup(false);
          resetFields();
        }}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Time Clock Entry</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="row g-3">
              <div className="col-sm-6">
                <DateTimePicker
                  label="Clock In Date"
                  value={inTime ? dayjs(inTime) : null}
                  onChange={(newVal) =>
                    setInTime(dayjs(newVal).format("YYYY-MM-DDTHH:mm"))
                  }
                  views={["year", "month", "day", "hours", "minutes"]}
                  timeSteps={{ minutes: 1 }}
                  readOnly
                  disabled
                  slotProps={{ textField: { fullWidth: true, size: "small", readOnly: true } }}
                />
              </div>

              <div className="col-sm-6">
                <FormControl fullWidth size="small" disabled>
                  <InputLabel>Clock In Type</InputLabel>
                  <Select
                    value={inType}
                    disabled
                    label="Clock In Type"
                    onChange={(e) => setInType(e.target.value)}
                  >
                    <MenuItem value={1}>Shift</MenuItem>
                    <MenuItem value={2}>Lunch</MenuItem>
                    <MenuItem value={3}>Break</MenuItem>
                  </Select>
                </FormControl>
              </div>

              <div className="col-sm-6">
                <DateTimePicker
                  label="Clock Out Date"
                  value={outTime ? dayjs(outTime) : null}
                  onChange={(newVal) =>
                    setOutTime(dayjs(newVal).format("YYYY-MM-DDTHH:mm"))
                  }
                  views={["year", "month", "day", "hours", "minutes"]}
                  timeSteps={{ minutes: 1 }}
                  slotProps={{ textField: { fullWidth: true, size: "small", readOnly: true } }}
                />
              </div>

              <div className="col-sm-6">
                <FormControl fullWidth size="small" disabled>
                  <InputLabel>Clock Out Type</InputLabel>
                  <Select
                    value={outType || 1}
                    disabled
                    label="Clock Out Type"
                    onChange={(e) => setOutType(e.target.value)}
                  >
                    <MenuItem value={1}>Shift</MenuItem>
                    <MenuItem value={2}>Lunch</MenuItem>
                    <MenuItem value={3}>Break</MenuItem>
                  </Select>
                </FormControl>
              </div>

              <div className="col-12">
                <TextField
                  label="Comments"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  fullWidth
                  multiline
                  minRows={3}
                  size="small"
                />
              </div>
            </div>
          </LocalizationProvider>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            disabled={preLoader}
            onClick={handleUpdate}
          >
            {preLoader ? <Spinner /> : "Update"}
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setSelectedReport(null);
              setEditPopup(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>

      {/* Preview Modal */}
      <Modal
        show={previewPopup}
        onHide={() => {
          setPreviewPopup(false);
          setPreviewReport(null);
        }}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Report Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {previewReport && (
            <div>
              <div className="d-flex align-items-center mb-3 pb-3 border-bottom">
                <Avatar
                  sx={{ bgcolor: "#084e8a", mr: 2, width: 48, height: 48 }}
                >
                  <AccountCircleIcon fontSize="large" />
                </Avatar>
                <div>
                  <h5 className="mb-0 text-dark">
                    <strong>
                      {previewReport?.officerName || "Unknown Officer"}
                    </strong>
                  </h5>
                  <p className="mb-0 text-muted d-flex align-items-center small">
                    <BusinessIcon fontSize="small" sx={{ mr: 0.5 }} />
                    {previewReport?.siteName || "Unknown Site"}
                  </p>
                </div>
              </div>
              <div className="mb-3">
                <p className="d-flex align-items-center mb-2">
                  <AccessTimeIcon color="action" sx={{ mr: 1 }} />
                  <strong>Submitted At:</strong>{" "}
                  <span className="ms-2">
                    {moment(previewReport?.createdAt)
                      .tz("America/Los_Angeles")
                      .format("MMM D, YYYY, h:mm A")}
                  </span>
                </p>

                {(previewReport?.additionalNotes ||
                  previewReport?.specialInstructions ||
                  previewReport?.notes) && (
                    <div className="p-3 bg-light rounded mb-3 border">
                      <p
                        className="d-flex align-items-center mb-2 fw-bold"
                        style={{ color: "#084E8A" }}
                      >
                        <EventNoteIcon sx={{ mr: 1 }} />
                        Report Details
                      </p>
                      {previewReport?.additionalNotes && (
                        <p className="mb-1">
                          <strong>Additional Notes:</strong>{" "}
                          {previewReport?.additionalNotes}
                        </p>
                      )}
                      {previewReport?.specialInstructions && (
                        <p className="mb-1">
                          <strong>Special Instructions:</strong>{" "}
                          {previewReport?.specialInstructions}
                        </p>
                      )}
                      {previewReport?.notes && (
                        <p className="mb-1">
                          <strong>Notes:</strong> {previewReport?.notes}
                        </p>
                      )}
                    </div>
                  )}
              </div>

              {previewReport?.attachments?.length > 0 && (
                <div className="mt-4">
                  <h6 className="d-flex align-items-center mb-3">
                    <EventNoteIcon color="action" sx={{ mr: 1 }} />
                    <strong>
                      Attachments ({previewReport.attachments.length})
                    </strong>
                  </h6>
                  <div className="d-flex flex-wrap gap-2">
                    {previewReport.attachments.map((att, index) => (
                      <a
                        key={index}
                        href={
                          activeTab === "dailyActivity" ? att.path : att.url
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="border rounded overflow-hidden shadow-sm"
                        style={{ display: "block", transition: "0.2s" }}
                        onMouseOver={(e) =>
                          (e.currentTarget.style.opacity = "0.8")
                        }
                        onMouseOut={(e) =>
                          (e.currentTarget.style.opacity = "1")
                        }
                      >
                        <img
                          src={
                            activeTab === "dailyActivity" ? att.path : att.url
                          }
                          alt="attachment"
                          style={{
                            width: "140px",
                            height: "140px",
                            objectFit: "cover",
                          }}
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
};

export default Dashboard;
