import React, { useState, useEffect, useRef } from "react";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import LoadingBar from "react-top-loading-bar";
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

  const fetchRecords = () => {
    setLoading(true);
    DataService.getAvailabilitySchedules()
      .then((res) => {
        const data = res?.data?.schedules || [];
        setRecords(data);
        if (data.length > 0) setSelectedSchedule(data[0]);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch schedules", error);
        toast.error("Failed to fetch schedules");
        setLoading(false);
      });
  };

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


  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Availability Schedules" toggleSidebar={toggleSidebar} />

          <div className="clientOuterSec my-4">
            <h3 className="colorHeadThree mb-0">Availability Schedules</h3>

            <div className="row g-2 mt-2">
              <div className="col-12 col-sm-4">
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
              <div className="col-12 col-sm-4">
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
              <div className="col-12 col-sm-4 text-end d-grid d-sm-block">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    resetFields();
                    setAddPopup(true);
                  }}
                >
                  <i className="fas fa-plus me-2" /> Add Schedule
                </button>
              </div>
            </div>

            <div
              className="row g-2 mt-2 p-3 mx-0 rounded shadow-sm"
              style={{ background: "#f8f9fa", border: "1px solid #dee2e6" }}
            >
              <div className="col-12 mb-0">
                <span className="fw-bold small text-uppercase text-muted">
                  Availability Check
                </span>
                <span className="ms-2 text-muted small">
                  — Find officers available on a specific date/day or shift
                </span>
              </div>

              {/* Filter by Date */}
              <div className="col-12 col-sm-3">
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Filter by Date"
                    value={filterDate}
                    onChange={(v) => {
                      setFilterDate(v);
                      // Auto-set day-of-week from selected date
                      if (v && v.isValid()) {
                        setFilterDay(v.format("dddd")); // e.g. "Monday"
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

              {/* Filter by Day (also updated when date is picked) */}
              <div className="col-12 col-sm-2">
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
              <div className="col-12 col-sm-3">
                <FormControl fullWidth size="small">
                  <InputLabel>Filter by Shift</InputLabel>
                  <Select
                    value={filterShift}
                    label="Filter by Shift"
                    onChange={(e) => {
                      setFilterShift(e.target.value);
                      // Clear manual time pickers when shift is selected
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

              {/* Manual Start/End Time (disabled when a shift is selected) */}
              <div className="col-12 col-sm-2">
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
                        helperText: filterShift ? "Cleared by shift" : "",
                      },
                    }}
                  />
                </LocalizationProvider>
              </div>
              <div className="col-12 col-sm-2">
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
                        helperText: filterShift ? "Cleared by shift" : "",
                      },
                    }}
                  />
                </LocalizationProvider>
              </div>

              {/* Clear button */}
              <div className="col-12 col-sm-2 d-flex gap-2 align-items-start">
                <button
                  className="btn btn-outline-secondary btn-sm flex-grow-1"
                  style={{ marginTop: 4 }}
                  onClick={() => {
                    setFilterDate(null);
                    setFilterDay("");
                    setFilterShift("");
                    setFilterStartTime(null);
                    setFilterEndTime(null);
                  }}
                >
                  Clear Filters
                </button>
              </div>

              {/* Active filter badge */}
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


            <div className="row my-2 mt-2 align-items-stretch">
              <div className={isMobile ? "col-12" : "col-sm-8"}>
                <div className="allClientsSec">
                  {loading ? (
                    <div className="text-center p-5"><Spinner /></div>
                  ) : filteredRecords.length > 0 ? (
                    filteredRecords.slice().reverse().map((item, i) => (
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
              </div>

              {!isMobile && (
                <div className="col-sm-4">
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
