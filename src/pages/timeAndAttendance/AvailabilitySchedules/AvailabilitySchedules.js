import React, { useState, useEffect, useRef } from "react";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import Loader from "../../../common/Loader";
import {
  TextField,
  Checkbox,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  FormLabel,
  Autocomplete,
} from "@mui/material";
import { toast } from "react-toastify";
import DataService from "../../../services/data.service";
import { useOfficerContext } from "../../../context/OfficerContext";
import "../../../customCss/Clients.css";
import NotFound from "../../../images/no-data-found.jpeg";
import Spinner from "../../../sections/Spinner";
import { Modal } from "react-bootstrap";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import moment from "moment-timezone";
import Pagination from "../../../components/Pagination";

const AvailabilitySchedules = () => {
  const ref = useRef();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [filterDay, setFilterDay] = useState("");
  const [filterDate, setFilterDate] = useState(null);
  const [filterStartTime, setFilterStartTime] = useState(null);
  const [filterEndTime, setFilterEndTime] = useState(null);
  const [filterShift, setFilterShift] = useState("");
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentWeekData, setCurrentWeekData] = useState(null);
  const [currentWeekLoading, setCurrentWeekLoading] = useState(false);
  const [currentWeekError, setCurrentWeekError] = useState("");


  const [addPopup, setAddPopup] = useState(false);
  const [editPopup, setEditPopup] = useState(false);
  const [deletePopup, setDeletePopup] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Form State
  const [mode, setMode] = useState("link"); // 'link' or 'new'
  const [officerData, setOfficerData] = useState([]);
  const [selectedOfficerId, setSelectedOfficerId] = useState("");
  const [newOfficer, setNewOfficer] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
  });
  const [selectedDays, setSelectedDays] = useState([]);
  const [dayTimes, setDayTimes] = useState({});

  const daysOfWeek = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  useEffect(() => {
    document.title = "Availability Schedules || Officer Apps";
    window.scrollTo(0, 0);
    getOfficers();
    fetchRecords();
  }, []);

  useEffect(() => {
    let active = true;
    const officerId = selectedSchedule?.officeId || null;

    if (!officerId) {
      setCurrentWeekData(null);
      setCurrentWeekError("");
      setCurrentWeekLoading(false);
      return;
    }

    setCurrentWeekLoading(true);
    setCurrentWeekError("");

    DataService.getOfficerCurrentWeekAvailability(officerId)
      .then((res) => {
        if (!active) return;
        setCurrentWeekData(res?.data?.data || null);
      })
      .catch((err) => {
        if (!active) return;
        setCurrentWeekData(null);
        setCurrentWeekError(
          err?.response?.data?.message || "Failed to load current week report.",
        );
      })
      .finally(() => {
        if (active) setCurrentWeekLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSchedule]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      if (mobile) setIsSidebarOpen(false);
      setIsMobile(mobile);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  useEffect(() => {
    if (cachedOfficers && cachedOfficers.length > 0) {
      setOfficerData(cachedOfficers);
    }
  }, [cachedOfficers]);

  const getOfficers = () => {
    fetchOfficers().then((data) => {
      if (data && data.length > 0) {
        setOfficerData(data);
      }
    });
  };

  const fetchRecords = (pageNum = currentPage, limitNum = rowsPerPage) => {
    setLoading(true);
    const params = {
      page: pageNum,
      limit: limitNum,
    };
    if (searchText.trim()) params.search = searchText.trim();
    if (searchCity.trim()) params.city = searchCity.trim();
    if (filterDay) params.day = filterDay;
    if (filterShift) params.shift = filterShift;
    if (!filterShift && filterStartTime && dayjs(filterStartTime).isValid()) {
      params.startTime = dayjs(filterStartTime).format("HH:mm");
    }
    if (!filterShift && filterEndTime && dayjs(filterEndTime).isValid()) {
      params.endTime = dayjs(filterEndTime).format("HH:mm");
    }

    DataService.getAvailabilitySchedules(params)
      .then((res) => {
        const data = res?.data?.schedules || [];
        const pag = res?.data?.pagination || {};
        setRecords(data);
        setTotalRecords(pag.total ?? data.length);
        setTotalPages(pag.totalPages ?? 1);
        setCurrentPage(pag.page ?? pageNum);
        setSelectedSchedule(data.length > 0 ? data[0] : null);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch schedules", error);
        toast.error("Failed to fetch schedules");
        setLoading(false);
      });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecords(1, rowsPerPage);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText, searchCity, filterDay, filterShift, filterStartTime, filterEndTime, rowsPerPage]);

  const handleDayToggle = (day) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        const newDays = prev.filter((d) => d !== day);
        const newDayTimes = { ...dayTimes };
        delete newDayTimes[day];
        setDayTimes(newDayTimes);
        return newDays;
      } else {
        return [...prev, day];
      }
    });
  };

  const handleTimeChange = (day, type, value) => {
    setDayTimes((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [type]: value,
      },
    }));
  };

  const resetFields = () => {
    setMode("link");
    setSelectedOfficerId("");
    setNewOfficer({ name: "", email: "", phone: "", city: "" });
    setSelectedDays([]);
    setDayTimes({});
  };

  const formatToAMPM = (timeStr) => {
    if (!timeStr) return "N/A";
    return dayjs(`2024-01-01T${timeStr}`).format("h:mm A");
  };


  const handleSubmit = () => {
    if (mode === "link" && !selectedOfficerId) return toast.error("Please select an officer");
    if (mode === "new" && !newOfficer.name) return toast.error("Please enter officer name");
    if (selectedDays.length === 0) return toast.error("Please select at least one day");

    for (const day of selectedDays) {
      if (!dayTimes[day]?.start || !dayTimes[day]?.end) {
        return toast.error(`Please set start and end time for ${day}`);
      }
    }

    setLoading(true);
    const officer = mode === "link"
      ? officerData.find(o => o._id === selectedOfficerId)
      : null;

    const payload = {
      officerName: mode === "link" ? `${officer.firstName} ${officer.lastName}` : newOfficer.name,
      type: mode === "link" ? "Linked" : "New",
      days: selectedDays,
      schedules: Object.fromEntries(
        Object.entries(dayTimes).map(([day, times]) => [
          day,
          {
            start: dayjs(times.start).format("HH:mm"),
            end: dayjs(times.end).format("HH:mm")
          }
        ])
      ),
      email: mode === "link" ? officer.emailAddress : newOfficer.email,
      phone: mode === "link" ? officer.phoneNumber : newOfficer.phone,
      city: mode === "link" ? "N/A" : newOfficer.city,
      officeId: mode === "link" ? selectedOfficerId : null,
    };

    if (editPopup && selectedSchedule) {
      DataService.updateAvailabilitySchedule(selectedSchedule._id, payload)
        .then(() => {
          toast.success("Schedule Updated Successfully!");
          fetchRecords();
          setAddPopup(false);
          setEditPopup(false);
          resetFields();
        })
        .catch((error) => {
          console.error("Failed to update schedule", error);
          toast.error("Failed to update schedule");
          setLoading(false);
        });
    } else {
      DataService.addAvailabilitySchedule(payload)
        .then(() => {
          toast.success("Schedule Added Successfully!");
          fetchRecords();
          setAddPopup(false);
          setEditPopup(false);
          resetFields();
        })
        .catch((error) => {
          console.error("Failed to add schedule", error);
          toast.error("Failed to add schedule");
          setLoading(false);
        });
    }
  };

  const handleEditTrigger = (item) => {
    const isLinked = item.type === "Linked" || item.type === "officer";
    setMode(isLinked ? "link" : "new");
    if (isLinked) {
      const idToUse = item.officeId || item.officerId;
      if (idToUse) {
        setSelectedOfficerId(idToUse);
      } else {
        const off = officerData.find(
          (o) => `${o.firstName} ${o.lastName}` === item.officerName,
        );
        setSelectedOfficerId(off?._id || "");
      }
    } else {
      setNewOfficer({
        name: item.officerName || "",
        email: item.email || "",
        phone: item.phone || "",
        city: item.city || "",
      });
    }
    setSelectedDays(item.days || []);
    const times = {};
    (item.days || []).forEach(day => {
      if (item.schedules && item.schedules[day]) {
        times[day] = {
          start: dayjs(`2024-01-01T${item.schedules[day].start}`),
          end: dayjs(`2024-01-01T${item.schedules[day].end}`),
        };
      }
    });
    setDayTimes(times);
    setEditPopup(true);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setLoading(true);
    DataService.deleteAvailabilitySchedule(deleteId)
      .then(() => {
        toast.success("Schedule Deleted Successfully!");
        setDeletePopup(false);
        if (selectedSchedule?._id === deleteId) {
          setSelectedSchedule(null);
        }
        setDeleteId(null);
        fetchRecords();
      })
      .catch((error) => {
        console.error("Failed to delete schedule", error);
        toast.error("Failed to delete schedule");
        setLoading(false);
      });
  };

  // Shift type → canonical time window mapping
  const SHIFT_WINDOWS = {
    day:       { start: "06:00", end: "14:00" },
    swing:     { start: "14:00", end: "22:00" },
    graveyard: { start: "22:00", end: "06:00" },
  };

  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      (r.officerName || "").toLowerCase().includes(searchText.toLowerCase()) ||
      (r.email || "").toLowerCase().includes(searchText.toLowerCase());

    const matchesCity =
      (r.city || "").toLowerCase().includes(searchCity.toLowerCase());

    const matchesAvailability = () => {
      // Resolve effective start/end from shift type OR manual pickers
      let effectiveStart = filterStartTime;
      let effectiveEnd   = filterEndTime;

      if (filterShift && SHIFT_WINDOWS[filterShift]) {
        const win = SHIFT_WINDOWS[filterShift];
        effectiveStart = dayjs(`2024-01-01T${win.start}`);
        effectiveEnd   = dayjs(`2024-01-01T${win.end}`);
      }

      // If no filters set, show all
      if (!filterDay && !effectiveStart && !effectiveEnd) return true;

      const daysToCheck = filterDay ? [filterDay] : r.days;

      // Day-only filter (no time)
      if (filterDay && !effectiveStart && !effectiveEnd) {
        return r.days.includes(filterDay);
      }

      // Check if any of the relevant days match the time window
      return daysToCheck.some((day) => {
        const avail = r.schedules?.[day];
        if (!avail) return false;

        // Graveyard crosses midnight — special handling
        if (filterShift === "graveyard") {
          const availStartStr = avail.start;
          // Officer covers graveyard if their shift starts at/after 22:00 OR ends at/before 06:00
          const startsEvening = availStartStr >= "22:00";
          const endsEarlyMorning = avail.end <= "06:00";
          return startsEvening || endsEarlyMorning;
        }

        const availStart = dayjs(`2024-01-01T${avail.start}`);
        const availEnd   = dayjs(`2024-01-01T${avail.end}`);

        let startMatch = true;
        if (effectiveStart) {
          const fStart = dayjs(effectiveStart).set("year", 2024).set("month", 0).set("date", 1);
          // Officer starts before or at the requested window start
          startMatch = fStart.isAfter(availStart) || fStart.isSame(availStart);
        }

        let endMatch = true;
        if (effectiveEnd) {
          const fEnd = dayjs(effectiveEnd).set("year", 2024).set("month", 0).set("date", 1);
          // Officer ends after or at the requested window end
          endMatch = fEnd.isBefore(availEnd) || fEnd.isSame(availEnd);
        }

        return startMatch && endMatch;
      });
    };

    return matchesSearch && matchesCity && matchesAvailability();
  });


  const formatShiftWindow = (start, end, timezone = "America/Los_Angeles") => {
    if (!start || !end) return "—";
    const s = moment.parseZone(start).tz(timezone);
    const e = moment.parseZone(end).tz(timezone);
    if (!s.isValid() || !e.isValid()) return "—";
    return `${s.format("ddd, MMM D · h:mm A")} – ${e.format("h:mm A")}`;
  };

  const renderCurrentWeekSection = () => {
    if (!selectedSchedule) return null;

    if (!selectedSchedule?.officeId) {
      return (
        <div
          className="mt-3 p-3 rounded border"
          style={{ background: "#f8fafc", borderColor: "#e2e8f0" }}
        >
          <div className="d-flex align-items-center justify-content-between mb-1">
            <span className="fw-bold small text-uppercase" style={{ color: "#084e8a" }}>
              Current Week Overview
            </span>
            <span className="badge bg-secondary" style={{ fontSize: "10px" }}>
              Unlinked Officer
            </span>
          </div>
          <p className="text-muted small mb-0">
            Current week worked hours &amp; upcoming shifts are only tracked for linked officers.
          </p>
        </div>
      );
    }

    const tz = currentWeekData?.week?.timezone || "America/Los_Angeles";
    const weekStartLabel = currentWeekData?.week?.start
      ? moment(currentWeekData.week.start).tz(tz).format("MMM D")
      : "";
    const weekEndLabel = currentWeekData?.week?.end
      ? moment(currentWeekData.week.end).tz(tz).format("MMM D, YYYY")
      : "";
    const attended = currentWeekData?.attended || { hours: 0, minutes: 0, shifts: [] };
    const scheduled = currentWeekData?.scheduled || { hours: 0, minutes: 0, shifts: [] };
    const combinedHours = currentWeekData?.combinedHours ?? 0;
    const totalMinutes = (attended.minutes || 0) + (scheduled.minutes || 0);
    const formatHoursDisplay = (val) =>
      typeof val === "number" ? `${val} hrs` : val || "0 hrs";

    return (
      <div
        className="mt-4 p-3 rounded border"
        style={{ background: "#f8fafc", borderColor: "#cbd5e1" }}
      >
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
          <div>
            <h6 className="fw-bold mb-0" style={{ color: "#084e8a" }}>
              <i className="fas fa-calendar-week me-2" />
              Current Week Report
            </h6>
            {weekStartLabel && weekEndLabel && (
              <small className="text-muted" style={{ fontSize: "11px" }}>
                {weekStartLabel} – {weekEndLabel} (PT)
              </small>
            )}
          </div>
          <span
            className="badge"
            style={{
              backgroundColor: "#e0f2fe",
              color: "#0369a1",
              fontSize: "10.5px",
              fontWeight: 600,
              padding: "4px 8px",
              border: "1px solid #bae6fd",
            }}
          >
            Current Week Only
          </span>
        </div>

        {currentWeekLoading ? (
          <div className="text-center py-3">
            <div className="spinner-border spinner-border-sm text-primary" role="status" />
            <p className="text-muted small mb-0 mt-2">Loading current week report...</p>
          </div>
        ) : currentWeekError ? (
          <div className="alert alert-warning py-2 px-3 small mb-0">
            {currentWeekError}
          </div>
        ) : currentWeekData ? (
          <>
            <div className="row g-2 mb-3">
              <div className="col-4">
                <div className="p-2 rounded bg-white border text-center h-100">
                  <div className="text-muted" style={{ fontSize: "10.5px", fontWeight: 600 }}>
                    WORKED
                  </div>
                  <div className="fw-bold" style={{ fontSize: "14px", color: "#15803d" }}>
                    {formatHoursDisplay(attended.hours)}
                  </div>
                  <div className="text-muted" style={{ fontSize: "10px" }}>
                    {attended.shifts?.length || 0} shift(s)
                  </div>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 rounded bg-white border text-center h-100">
                  <div className="text-muted" style={{ fontSize: "10.5px", fontWeight: 600 }}>
                    NEXT SCHED.
                  </div>
                  <div className="fw-bold" style={{ fontSize: "14px", color: "#084e8a" }}>
                    {formatHoursDisplay(scheduled.hours)}
                  </div>
                  <div className="text-muted" style={{ fontSize: "10px" }}>
                    {scheduled.shifts?.length || 0} shift(s)
                  </div>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 rounded bg-white border text-center h-100">
                  <div className="text-muted" style={{ fontSize: "10.5px", fontWeight: 600 }}>
                    WEEK TOTAL
                  </div>
                  <div
                    className="fw-bold"
                    style={{
                      fontSize: "14px",
                      color: totalMinutes >= 40 * 60 ? "#dc2626" : "#0f172a",
                    }}
                  >
                    {formatHoursDisplay(combinedHours)}
                  </div>
                  <div className="text-muted" style={{ fontSize: "10px" }}>
                    This week
                  </div>
                </div>
              </div>
            </div>

            {(() => {
              const allAttended = attended.shifts || [];
              const currentShifts = allAttended.filter(
                (shift) => shift.status === "in-progress"
              );
              const workedShifts = allAttended.filter(
                (shift) => shift.status !== "in-progress"
              );

              return (
                <>
                  {/* Current Shift (In-Progress) */}
                  {currentShifts.length > 0 && (
                    <div className="mb-3">
                      <div
                        className="fw-bold small text-uppercase mb-1"
                        style={{ fontSize: "11px", color: "#0f766e" }}
                      >
                        <i className="fas fa-broadcast-tower me-1" />
                        Current Shift ({currentShifts.length})
                      </div>
                      <div style={{ maxHeight: "150px", overflowY: "auto" }}>
                        {currentShifts.map((shift, idx) => (
                          <div
                            key={idx}
                            className="p-2 mb-1 rounded border d-flex justify-content-between align-items-start gap-2"
                            style={{
                              fontSize: "11.5px",
                              backgroundColor: "#f0fdfa",
                              borderColor: "#99f6e4",
                            }}
                          >
                            <div>
                              <div className="fw-semibold text-dark">
                                {shift.site?.name || "Site N/A"}
                              </div>
                              <div className="text-muted" style={{ fontSize: "10.5px" }}>
                                {formatShiftWindow(shift.startDateTime, shift.endDateTime, tz)}
                              </div>
                            </div>
                            <span
                              className="fw-bold text-nowrap"
                              style={{ color: "#0f766e" }}
                            >
                              {formatHoursDisplay(shift.hours)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Worked / Attended Shifts */}
                  <div className="mb-3">
                    <div
                      className="fw-bold small text-uppercase mb-1"
                      style={{ fontSize: "11px", color: "#15803d" }}
                    >
                      <i className="fas fa-check-circle me-1" />
                      Worked This Week ({workedShifts.length})
                    </div>
                    {workedShifts.length > 0 ? (
                      <div style={{ maxHeight: "150px", overflowY: "auto" }}>
                        {workedShifts.map((shift, idx) => (
                          <div
                            key={idx}
                            className="p-2 mb-1 rounded bg-white border d-flex justify-content-between align-items-start gap-2"
                            style={{ fontSize: "11.5px" }}
                          >
                            <div>
                              <div className="fw-semibold text-dark">
                                {shift.site?.name || "Site N/A"}
                              </div>
                              <div className="text-muted" style={{ fontSize: "10.5px" }}>
                                {formatShiftWindow(shift.startDateTime, shift.endDateTime, tz)}
                              </div>
                            </div>
                            <span className="fw-bold text-success text-nowrap">
                              {formatHoursDisplay(shift.hours)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted small mb-0" style={{ fontSize: "11.5px" }}>
                        No worked shifts recorded yet this week.
                      </p>
                    )}
                  </div>
                </>
              );
            })()}

            {/* Next Scheduled Shifts */}
            <div>
              <div
                className="fw-bold small text-uppercase mb-1"
                style={{ fontSize: "11px", color: "#084e8a" }}
              >
                <i className="fas fa-clock me-1" />
                Next Schedules This Week ({scheduled.shifts?.length || 0})
              </div>
              {scheduled.shifts?.length > 0 ? (
                <div style={{ maxHeight: "150px", overflowY: "auto" }}>
                  {scheduled.shifts.map((shift, idx) => (
                    <div
                      key={idx}
                      className="p-2 mb-1 rounded bg-white border d-flex justify-content-between align-items-start gap-2"
                      style={{ fontSize: "11.5px" }}
                    >
                      <div>
                        <div className="fw-semibold text-dark">
                          {shift.site?.name || "Site N/A"}
                        </div>
                        <div className="text-muted" style={{ fontSize: "10.5px" }}>
                          {formatShiftWindow(shift.startDateTime, shift.endDateTime, tz)}
                        </div>
                      </div>
                      <span className="fw-bold text-primary text-nowrap">
                        {formatHoursDisplay(shift.hours)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted small mb-0" style={{ fontSize: "11.5px" }}>
                  No upcoming shifts scheduled for the rest of this week.
                </p>
              )}
            </div>
          </>
        ) : null}
      </div>
    );
  };

  return (
    <>
      {loading && <Loader />}
      <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Availability Schedules" toggleSidebar={toggleSidebar} />

          <div className="clientOuterSec my-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h3 className="colorHeadThree mb-0">Availability Schedules</h3>
                <p className="text-muted small mb-0">
                  Search officer availability and inspect current-week hours &amp; upcoming shifts.
                </p>
              </div>
              <button
                className="btn btn-primary px-3"
                style={{ backgroundColor: "#084e8a", borderColor: "#084e8a" }}
                onClick={() => {
                  resetFields();
                  setAddPopup(true);
                }}
              >
                <i className="fas fa-plus me-2" /> Add Schedule
              </button>
            </div>

            <div
              className="p-3 rounded shadow-sm mb-3"
              style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}
            >
              <div className="row g-2 align-items-center mb-2">
                <div className="col-12 col-md-6">
                  <TextField
                    label="Search by officer name or email"
                    variant="outlined"
                    fullWidth
                    size="small"
                    sx={{ background: "#fff" }}
                    type="search"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <TextField
                    label="Search by city"
                    variant="outlined"
                    fullWidth
                    size="small"
                    sx={{ background: "#fff" }}
                    type="search"
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                  />
                </div>
              </div>

              <div className="row g-2 align-items-start pt-1 border-top">
                <div className="col-12 mb-0">
                  <span className="fw-bold small text-uppercase text-muted">
                    Availability Check
                  </span>
                  <span className="ms-2 text-muted small d-none d-sm-inline">
                    — Find officers available on a specific date/day or shift
                  </span>
                </div>

                {/* Filter by Date */}
                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Filter by Date"
                      value={filterDate}
                      onChange={(v) => {
                        setFilterDate(v);
                        if (v && v.isValid()) {
                          setFilterDay(v.format("dddd"));
                        } else {
                          setFilterDay("");
                        }
                      }}
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: { background: "#fff" },
                        },
                        field: { clearable: true, onClear: () => { setFilterDate(null); setFilterDay(""); } },
                      }}
                    />
                  </LocalizationProvider>
                </div>

                {/* Filter by Day */}
                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                  <FormControl fullWidth size="small">
                    <InputLabel>Filter by Day</InputLabel>
                    <Select
                      value={filterDay}
                      label="Filter by Day"
                      onChange={(e) => { setFilterDay(e.target.value); setFilterDate(null); }}
                      sx={{ background: "#fff" }}
                    >
                      <MenuItem value="">All Days</MenuItem>
                      {daysOfWeek.map((day) => (
                        <MenuItem key={day} value={day}>
                          {day}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </div>

                {/* Filter by Shift Type */}
                <div className="col-12 col-sm-6 col-md-4 col-lg-3">
                  <FormControl fullWidth size="small">
                    <InputLabel>Filter by Shift</InputLabel>
                    <Select
                      value={filterShift}
                      label="Filter by Shift"
                      onChange={(e) => {
                        setFilterShift(e.target.value);
                        if (e.target.value) {
                          setFilterStartTime(null);
                          setFilterEndTime(null);
                        }
                      }}
                      sx={{ background: "#fff" }}
                    >
                      <MenuItem value="">All Shifts</MenuItem>
                      <MenuItem value="day">
                        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 16 }}>☀️</span> Day (06:00 AM – 02:00 PM)
                        </span>
                      </MenuItem>
                      <MenuItem value="swing">
                        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 16 }}>🌆</span> Swing (02:00 PM – 10:00 PM)
                        </span>
                      </MenuItem>
                      <MenuItem value="graveyard">
                        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 16 }}>🌙</span> Graveyard (10:00 PM – 06:00 AM)
                        </span>
                      </MenuItem>
                    </Select>
                  </FormControl>
                </div>

                {/* Start/End Time */}
                <div className="col-6 col-sm-6 col-md-4 col-lg-2">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <TimePicker
                      label="Start Time"
                      value={filterStartTime}
                      onChange={(v) => { setFilterStartTime(v); setFilterShift(""); }}
                      disabled={!!filterShift}
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: { background: filterShift ? "#f0f0f0" : "#fff" },
                        },
                      }}
                    />
                  </LocalizationProvider>
                </div>
                <div className="col-6 col-sm-6 col-md-4 col-lg-2">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <TimePicker
                      label="End Time"
                      value={filterEndTime}
                      onChange={(v) => { setFilterEndTime(v); setFilterShift(""); }}
                      disabled={!!filterShift}
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: { background: filterShift ? "#f0f0f0" : "#fff" },
                        },
                      }}
                    />
                  </LocalizationProvider>
                </div>

                {/* Clear button */}
                <div className="col-12 col-sm-6 col-md-4 col-lg-1 d-grid">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    style={{ height: "40px", fontSize: "13px", fontWeight: 600 }}
                    onClick={() => {
                      setSearchText("");
                      setSearchCity("");
                      setFilterDate(null);
                      setFilterDay("");
                      setFilterShift("");
                      setFilterStartTime(null);
                      setFilterEndTime(null);
                    }}
                  >
                    Clear
                  </button>
                </div>

                {(filterShift || filterDay || filterDate) && (
                  <div className="col-12 mt-1">
                    <small className="text-primary fw-semibold">
                      Showing officers available
                      {filterDate && filterDate.isValid()
                        ? ` on ${filterDate.format("ddd, MMM D YYYY")} (${filterDay})`
                        : filterDay ? ` on ${filterDay}` : ""}
                      {filterShift ? ` · ${filterShift.charAt(0).toUpperCase() + filterShift.slice(1)} shift` : ""}
                    </small>
                  </div>
                )}
              </div>
            </div>


            <div className="row my-2 mt-2 align-items-stretch">
              <div className={isMobile ? "col-12" : "col-lg-8"}>
                <div className="allClientsSec">
                  {loading ? (
                    <Loader message="Loading Schedules" subMessage="Please wait..." />
                  ) : records.length > 0 ? (
                    records.map((item, i) => (
                      <div
                        className={`clientInner ${selectedSchedule?._id === item?._id ? "activated" : ""}`}
                        key={i}
                        onClick={() => {
                          setSelectedSchedule(item);
                          if (isMobile) {
                            setShowDetailsModal(true);
                          }
                        }}
                      >
                        <div className="row align-items-center">
                          <div className="col-sm-2">
                            <label className="tLabel">Actions</label>
                            <div className="tIco d-flex align-items-center gap-3">
                              <i className="fas fa-trash-alt text-danger cursor-pointer"
                                onClick={(e) => { e.stopPropagation(); setDeleteId(item._id); setDeletePopup(true); }} />
                              <i className="fas fa-pencil-alt text-primary cursor-pointer"
                                onClick={(e) => { e.stopPropagation(); handleEditTrigger(item); }} />
                              {isMobile && (
                                <i className="far fa-eye text-success cursor-pointer"
                                  onClick={(e) => { e.stopPropagation(); setSelectedSchedule(item); setShowDetailsModal(true); }} />
                              )}
                            </div>
                          </div>
                          <div className="col-sm-2">
                            <label className="tLabel">Officer Name</label>
                            <p className="tData text-truncate" title={item.officerName}>{item.officerName}</p>
                          </div>
                          <div className="col-sm-2">
                            <label className="tLabel">Type</label>
                            <p className="tData" style={{ textTransform: "capitalize" }}>
                              {item.type === "officer" ? "Linked" : item.type === "new" ? "New" : item.type}
                            </p>
                          </div>
                          <div className="col-sm-2">
                            <label className="tLabel">Email</label>
                            <p className="tData text-truncate" title={item.email} style={{ fontSize: "12px" }}>{item.email || "N/A"}</p>
                          </div>
                          <div className="col-sm-2">
                            <label className="tLabel">City</label>
                            <p className="tData text-truncate" title={item.city}>{item.city || "N/A"}</p>
                          </div>
                          <div className="col-sm-2">
                            <label className="tLabel">Days</label>
                            <p className="tData">{item.days?.length || 0} Days</p>
                          </div>
                        </div>
                        {selectedSchedule?._id === item?._id && <i className="fas fa-caret-right" />}
                      </div>
                    ))
                  ) : (
                    <div className="text-center mt-4">
                      <img src={NotFound} alt="noData" className="noData mb-2" />
                      <p>No Schedules Found.</p>
                    </div>
                  )}
                </div>

                <Pagination
                  page={currentPage}
                  limit={rowsPerPage}
                  totalRecords={totalRecords}
                  onPageChange={(newPage) => fetchRecords(newPage, rowsPerPage)}
                  onLimitChange={(newLimit) => {
                    setRowsPerPage(newLimit);
                    setCurrentPage(1);
                  }}
                />
              </div>

              {!isMobile && (
                <div className="col-lg-4 mt-3 mt-lg-0">
                  <div className="singleSite h-100">
                    <h3 className="colorHeadThree">Schedule Details</h3>
                    {selectedSchedule ? (
                      <div className="mt-4">
                        <div className="mb-4">
                          <h5 className="fw-bold mb-1">{selectedSchedule.officerName}</h5>
                          <p className="text-muted small mb-0">{selectedSchedule.email}</p>
                          <p className="text-muted small">{selectedSchedule.phone}</p>
                        </div>

                        <div className="tableScroller">
                          <table className="table table-striped table-bordered">
                            <thead>
                              <tr>
                                <th>Day</th>
                                <th>Available Time</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedSchedule.days.map(day => (
                                <tr key={day}>
                                  <td className="fw-bold">{day}</td>
                                  <td>
                                    {formatToAMPM(selectedSchedule.schedules[day].start)} -{" "}
                                    {formatToAMPM(selectedSchedule.schedules[day].end)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {renderCurrentWeekSection()}
                      </div>
                    ) : (
                      <div className="text-center mt-5">
                        <p className="text-muted">Select a schedule to view details</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal show={addPopup || editPopup} onHide={() => { setAddPopup(false); setEditPopup(false); resetFields(); }} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editPopup ? "Edit" : "Add"} Availability Schedule</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="row g-3">
            <div className="col-12">
              <FormControl component="fieldset">
                <FormLabel component="legend" className="fw-bold mb-2">Selection Type</FormLabel>
                <RadioGroup row value={mode} onChange={(e) => setMode(e.target.value)}>
                  <FormControlLabel value="link" control={<Radio />} label="Link Existing Officer" />
                  <FormControlLabel value="new" control={<Radio />} label="Add New Officer" />
                </RadioGroup>
              </FormControl>
            </div>

            {mode === "link" ? (
              <div className="col-12">
                <Autocomplete
                  options={officerData}
                  getOptionLabel={(opt) => `${opt?.firstName || ""} ${opt?.lastName || ""}`}
                  getOptionKey={(opt) => opt?._id}
                  value={officerData.find(o => o._id === selectedOfficerId) || null}
                  onChange={(e, newVal) => setSelectedOfficerId(newVal?._id || "")}
                  renderInput={(params) => <TextField {...params} label="Select Officer*" size="small" />}
                />
              </div>
            ) : (
              <>
                <div className="col-md-6"><TextField fullWidth size="small" label="Officer Name*" value={newOfficer.name} onChange={(e) => setNewOfficer({ ...newOfficer, name: e.target.value })} /></div>
                <div className="col-md-6"><TextField fullWidth size="small" label="Email" value={newOfficer.email} onChange={(e) => setNewOfficer({ ...newOfficer, email: e.target.value })} /></div>
                <div className="col-md-6"><TextField fullWidth size="small" label="Phone" type="tel" value={newOfficer.phone} onChange={(e) => setNewOfficer({ ...newOfficer, phone: e.target.value.replace(/[^0-9]/g, "") })} /></div>
                <div className="col-md-6"><TextField fullWidth size="small" label="City" value={newOfficer.city} onChange={(e) => setNewOfficer({ ...newOfficer, city: e.target.value })} /></div>
              </>
            )}

            <div className="col-12 mt-3">
              <FormLabel className="fw-bold mb-2">Select Days & Times</FormLabel>
              <div
                className="d-flex justify-content-between mb-3"
                style={{ flexWrap: "nowrap", overflowX: "auto" }}
              >
                {daysOfWeek.map((day) => (
                  <FormControlLabel
                    key={day}
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedDays.includes(day)}
                        onChange={() => handleDayToggle(day)}
                      />
                    }
                    label={
                      <span style={{ fontSize: "12px", whiteSpace: "nowrap" }}>
                        {day}
                      </span>
                    }
                    sx={{ margin: 0 }}
                  />
                ))}
              </div>

              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div
                  className="dayTimeScroller bg-light rounded p-3 border"
                  style={{
                    maxHeight: "300px",
                    overflowY: "auto",
                    overflowX: "hidden",
                  }}
                >
                  {selectedDays.map((day) => (
                    <div
                      key={day}
                      className="row align-items-center g-2 mb-2 p-2 mx-0 "
                    >
                      <div className="col-md-3 fw-bold">{day}</div>
                      <div className="col-md-4">
                        <TimePicker label="Start" value={dayTimes[day]?.start || null} onChange={(v) => handleTimeChange(day, "start", v)} slotProps={{ textField: { size: "small", fullWidth: true } }} />
                      </div>
                      <div className="col-md-4">
                        <TimePicker label="End" value={dayTimes[day]?.end || null} onChange={(v) => handleTimeChange(day, "end", v)} slotProps={{ textField: { size: "small", fullWidth: true } }} />
                      </div>
                    </div>
                  ))}
                </div>
              </LocalizationProvider>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <Spinner /> : (editPopup ? "Update" : "Submit")}
          </button>
          <button className="btn btn-danger" onClick={() => { setAddPopup(false); setEditPopup(false); resetFields(); }}>Cancel</button>
        </Modal.Footer>
      </Modal>

      {/* Delete Modal */}
      <Modal show={deletePopup} onHide={() => setDeletePopup(false)} centered>
        <Modal.Header closeButton><Modal.Title>Delete Record</Modal.Title></Modal.Header>
        <Modal.Body>Are you sure you want to delete this schedule?</Modal.Body>
        <Modal.Footer>
          <button className="btn btn-primary" onClick={handleDelete}>Delete</button>
          <button className="btn btn-danger" onClick={() => setDeletePopup(false)}>Cancel</button>
        </Modal.Footer>
      </Modal>

      {/* Details Modal on Mobile */}
      {isMobile && (
        <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} centered size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Schedule Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedSchedule ? (
              <div>
                <div className="mb-3">
                  <h5 className="fw-bold mb-1">{selectedSchedule.officerName}</h5>
                  <p className="text-muted small mb-0">{selectedSchedule.email}</p>
                  <p className="text-muted small mb-0">{selectedSchedule.phone}</p>
                </div>

                <div className="tableScroller">
                  <table className="table table-striped table-bordered mb-0">
                    <thead>
                      <tr>
                        <th>Day</th>
                        <th>Available Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSchedule.days.map(day => (
                        <tr key={day}>
                          <td className="fw-bold">{day}</td>
                          <td>
                            {formatToAMPM(selectedSchedule.schedules[day].start)} -{" "}
                            {formatToAMPM(selectedSchedule.schedules[day].end)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {renderCurrentWeekSection()}
              </div>
            ) : (
              <p className="text-muted">No schedule selected</p>
            )}
          </Modal.Body>
          <Modal.Footer>
            <button className="btn btn-danger" onClick={() => setShowDetailsModal(false)}>Close</button>
          </Modal.Footer>
        </Modal>
      )}
    </>
  );
};

export default AvailabilitySchedules;
