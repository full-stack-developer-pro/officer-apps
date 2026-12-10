import React, { useEffect, useState, useRef } from "react";
import * as XLSX from "xlsx";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import {
  Switch,
  Box,
  Typography,
  Autocomplete,
  TextField,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";
import moment from "moment-timezone";
import "react-big-calendar/lib/css/react-big-calendar.css";
import AddSchedule from "./AddSchedule";
import DataService from "../../../services/data.service";
import { useOfficerContext } from "../../../context/OfficerContext";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import Loader from "../../../common/Loader";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import EditSchedule from "./EditSchedule";
import dayjs from "dayjs";
import { Modal } from "react-bootstrap";
import ScheduleSheet from "./ScheduleSheet";
moment.updateLocale("en", {
  week: {
    dow: 1,
  },
});

const localizer = momentLocalizer(moment);

const groupTimings = (dates) => {
  if (!dates || dates.length === 0) return [];

  const dayOrder = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const groups = {};
  dates.forEach((d) => {
    const startTime = moment.utc(d.startDateTime).format("h:mm A");
    const endTime = moment.utc(d.endDateTime).format("h:mm A");
    const timeKey = `${startTime} - ${endTime}`;

    if (!groups[timeKey]) {
      groups[timeKey] = [];
    }
    if (!groups[timeKey].includes(d.day)) {
      groups[timeKey].push(d.day);
    }
  });

  return Object.entries(groups).map(([timeKey, days]) => {
    days.sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b));

    const formattedRanges = [];
    let i = 0;
    while (i < days.length) {
      let j = i;
      while (
        j + 1 < days.length &&
        dayOrder.indexOf(days[j + 1]) === dayOrder.indexOf(days[j]) + 1
      ) {
        j++;
      }

      if (i === j) {
        formattedRanges.push(days[i]);
      } else {
        formattedRanges.push(`${days[i]}-${days[j]}`);
      }
      i = j + 1;
    }

    return {
      days: formattedRanges.join(", "),
      time: timeKey,
    };
  });
};

const ScheduleList = () => {
  const filterRef = useRef(null);
  const popupRef = useRef(null);
  const [currentWeekStart, setCurrentWeekStart] = useState(
    moment().startOf("week"),
  );
  const [currentWeekEnd, setCurrentWeekEnd] = useState(moment().endOf("week"));
  const getWeekSlots = (
    slots,
    weekStart = currentWeekStart,
    weekEnd = currentWeekEnd,
  ) =>
    (slots || []).filter((d) =>
      moment.utc(d.date).isBetween(weekStart, weekEnd, "day", "[]"),
    );

  const [view, setView] = useState(Views.DAY);
  const [date, setDate] = useState();
  const [pdfLoading, setPdfLoading] = useState(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [addClientPop, setAddClientPop] = useState(false);
  const [scheduled, setScheduled] = useState([]);
  const [events, setEvents] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [sites, setSites] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState("");
  const [selectedOfficerId, setSelectedOfficerId] = useState("");
  const [dataLoading, setDataLoading] = useState(false);
  const [checked, setChecked] = useState(true);
  const [siteSchedules, setSiteSchedules] = useState([]);
  const [showSiteSchedule, setShowSiteSchedule] = useState(false);
  const [siteScheduleLoading, setSiteScheduleLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showEditSlotModal, setShowEditSlotModal] = useState(false);
  const [deleteSchedulePop, setDeleteSchedulePop] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [isTemporary, setIsTemporary] = useState(false);
  const [sheetPopup, setSheetPopup] = useState(false);
  const [shiftType, setShiftType] = useState("");
  const [excelSheetPopup, setExcelSheetPopup] = useState(false);
  const [excelSearchQuery, setExcelSearchQuery] = useState("");
  const [datesAndDays, setDatesAndDays] = useState([]);
  const [viewMode, setViewMode] = useState(null); // 'site' or 'filtered'
  const [currentRange, setCurrentRange] = useState({ start: null, end: null });
  const [activeFilters, setActiveFilters] = useState({ siteId: "", officerId: "", shiftType: "" });
  const [excelSchedules, setExcelSchedules] = useState([]);
  const [excelLoading, setExcelLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);


  const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const WEEK_DAY_SHORT = { Monday: "Mon", Tuesday: "Tue", Wednesday: "Wed", Thursday: "Thu", Friday: "Fri", Saturday: "Sat", Sunday: "Sun" };

  // Excel popup week state — defaults to current Monday
  // Uses plain moment because stored datetimes are naive wall-clock
  // times (Z suffix but not true UTC). Matches how the calendar renders them.
  const [excelWeekStart, setExcelWeekStart] = useState(
    () => moment().startOf("isoWeek") // Monday
  );

  // Derived: end of that week (Sunday)
  const excelWeekEnd = excelWeekStart.clone().endOf("isoWeek");

  // The 7 actual date objects for Mon–Sun of the selected excel week
  const excelWeekDates = WEEK_DAYS.map((day, idx) =>
    excelWeekStart.clone().add(idx, "days")
  );

  // Navigate excel popup weeks
  const goPrevWeek = () => setExcelWeekStart((w) => w.clone().subtract(1, "week"));
  const goNextWeek = () => setExcelWeekStart((w) => w.clone().add(1, "week"));

  /**
   * Get shift time string for a specific day within the selected excel week.
   *
   * IMPORTANT: DB stores datetimes as naive wall-clock times (e.g. 08:00:00Z
   * means "8 AM shift", NOT 8 AM UTC). We read with moment.utc() to get the
   * raw stored value — same as how the calendar strips the Z suffix.
   */
  const getDaySlotTime = (dates, dayMoment) => {
    const targetDate = dayMoment.format("YYYY-MM-DD");
    const slots = (dates || []).filter((d) => {
      const slotDate = moment.utc(d.date || d.startDateTime).format("YYYY-MM-DD");
      return slotDate === targetDate;
    });
    if (!slots.length) return null;
    return slots
      .map((s) => `${moment.utc(s.startDateTime).format("h:mm A")} \u2013 ${moment.utc(s.endDateTime).format("h:mm A")}`)
      .join("\n");
  };

  /**
   * Calculate total hours for slots in the selected week.
   * Uses moment.utc() to match the calendar's naive wall-clock reading.
   */
  const calcTotalMinutes = (dates) => {
    const weekStartStr = excelWeekStart.format("YYYY-MM-DD");
    const weekEndStr = excelWeekEnd.format("YYYY-MM-DD");
    return (dates || [])
      .filter((d) => {
        const slotDate = moment.utc(d.date || d.startDateTime).format("YYYY-MM-DD");
        return slotDate >= weekStartStr && slotDate <= weekEndStr;
      })
      .reduce((acc, d) => {
        let diff = moment.utc(d.endDateTime).diff(moment.utc(d.startDateTime), "minutes");
        if (diff < 0) diff += 24 * 60;
        return acc + diff;
      }, 0);
  };

  const formatMinutesToHrsMins = (totalMinutes) => {
    const safeMins = Math.max(0, Math.round(totalMinutes || 0));
    const hrs = Math.floor(safeMins / 60);
    const mins = safeMins % 60;
    if (mins === 0) return `${hrs} hrs`;
    return `${hrs} hrs ${mins} mins`;
  };

  const calcTotalHours = (dates) => {
    return formatMinutesToHrsMins(calcTotalMinutes(dates));
  };

  const getConsolidatedSchedules = () => {
    const groups = {};
    const targetList = excelSheetPopup ? excelSchedules : (scheduled || []);
    targetList.forEach((item) => {
      const officerId = item?.officerId?._id;
      const siteId = item?.siteId?._id || "no-site";
      const key = officerId ? `${officerId}_${siteId}` : `open_${item?._id}`;
      if (!groups[key]) {
        groups[key] = {
          ...item,
          dates: [...(item?.dates || [])],
        };
      } else {
        groups[key].dates = [...groups[key].dates, ...(item?.dates || [])];
      }
    });
    return Object.values(groups);
  };

  const exportToExcel = () => {
    const consolidated = getConsolidatedSchedules();
    const filtered = consolidated.filter((item) => {
      const name =
        `${item?.officerId?.firstName || ""} ${item?.officerId?.lastName || ""}`.toLowerCase();
      const site = (item?.siteId?.siteName || "").toLowerCase();
      const query = excelSearchQuery.toLowerCase();
      if (!name.includes(query) && !site.includes(query)) return false;
      // Only include if officer has any shift in the selected week
      return excelWeekDates.some((dayMoment) => getDaySlotTime(item.dates, dayMoment) !== null);
    });

    if (filtered.length === 0) {
      toast.warn("No schedule data found for the selected week.");
      return;
    }

    const weekLabel = `${excelWeekStart.format("MMM D")} - ${excelWeekEnd.format("MMM D, YYYY")}`;
    const tableData = filtered.map((item) => {
      const row = {
        "Officer Name": `${item?.officerId?.firstName || ""} ${item?.officerId?.lastName || ""}`,
        "Phone Number": item?.officerId?.phoneNumber || "-",
        Email: item?.officerId?.emailAddress || "-",
        Username: item?.officerId?.userName || "-",
        Site: item?.siteId?.siteName || "-",
        Status: item?.status === false ? "Inactive" : "Active",
      };
      excelWeekDates.forEach((dayMoment, idx) => {
        const label = `${WEEK_DAY_SHORT[WEEK_DAYS[idx]]} ${dayMoment.format("D MMM")}`;
        row[label] = getDaySlotTime(item.dates, dayMoment) || "-";
      });
      row["Total Hrs"] = calcTotalHours(item.dates);
      return row;
    });

    const ws = XLSX.utils.json_to_sheet(tableData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Schedule ${weekLabel}`);
    XLSX.writeFile(wb, `Schedule_${excelWeekStart.format("YYYY-MM-DD")}.xlsx`);
  };

  const handleChange = (event) => {
    setChecked(event.target.checked);
  };

  const getAllSites = async (filters = {}) => {
    setDataLoading(true);
    try {
      const filterParams =
        typeof filters === "boolean" ? { isTemp: filters } : filters;
      const response = await DataService.getSites(filterParams);
      if (response?.data?.data?.length) {
        setSites(response.data.data);
      } else {
        setSites([]);
        toast.warn("No Sites Found.");
      }
    } catch (error) {
      console.error("Error fetching sites:", error);
      toast.error("Failed to load sites. Please try again.");
    } finally {
      setDataLoading(false);
    }
  };

  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  useEffect(() => {
    if (cachedOfficers && cachedOfficers.length > 0) {
      setOfficers(cachedOfficers);
    }
  }, [cachedOfficers]);

  const getAllOfficers = async () => {
    try {
      const data = await fetchOfficers();
      if (data && data.length > 0) {
        setOfficers(data);
      } else {
        toast.warn("No Officers Found.");
      }
    } catch (error) {
      console.error("Error fetching officers:", error);
      toast.error("Failed to load officers. Please try again.");
    }
  };

  useEffect(() => {
    getAllSites(false);
    getAllOfficers();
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

  const toggleFilter = () => {
    setIsFilterVisible(!isFilterVisible);
  };

  const handleEventClick = (event) => {
    const schedule = scheduled?.find((s) => s?._id === event?.resourceId);
    if (!schedule) return;
    const slot =
      schedule.dates.find((d) =>
        dayjs(d.startDateTime).isSame(dayjs(event.start), "day"),
      ) || schedule.dates[0];
    setSelectedEvent({ ...event, schedule, slot });
  };

  const handleEditSchedule = () => {
    if (!selectedEvent) return;
    setEditMode(true);
    setAddClientPop(true);
  };
  const handleEditSlots = () => {
    if (!selectedEvent || !selectedEvent.slot) {
      toast.warn("Please click on a calendar event first!");
      return;
    }
    setShowEditSlotModal(true);
  };

  const handleDeleteSchedule = () => {
    if (!selectedEvent) return;
    setDeleteSchedulePop(true);
  };
  const confirmDeleteSchedule = async () => {
    if (!selectedEvent) return;
    setBtnLoading(true);
    try {
      await DataService.deleteSchedule(selectedEvent?.resourceId);
      toast.success("Schedule deleted successfully!");
      refreshCalendar();
      setSelectedEvent(null);
      setDeleteSchedulePop(false);
    } catch (err) {
      toast.error("Failed to delete schedule.");
      console.error(err);
    } finally {
      setBtnLoading(false);
    }
  };

  const refreshCalendar = () => {
    if (currentRange.start && currentRange.end) {
      if (activeFilters.siteId || activeFilters.officerId || activeFilters.shiftType) {
        getAllFilterSchedule(
          activeFilters.siteId,
          activeFilters.officerId,
          activeFilters.shiftType,
          currentRange.start,
          currentRange.end,
          true
        );
      } else {
        getAllSchedule(currentRange.start, currentRange.end, true);
      }
    }
  };

  useEffect(() => {
    document.title = "Schedule";
  }, []);
  useEffect(() => {
    if (!filterRef.current) return;

    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);

  const getAllSchedule = async (start = currentRange.start, end = currentRange.end, showLoader = false) => {
    if (!start || !end) return;
    if (showLoader) setDataLoading(true);
    try {
      const response = await DataService.Getschedule(start, end);
      if (response?.data?.data) {
        setScheduled(response.data.data);
      } else {
        setScheduled([]);
        toast.warn("No schedule data found.");
      }
    } catch (error) {
      console.error("Error fetching schedule:", error);
      toast.error("Failed to load schedule. Please try again.");
    } finally {
      setDataLoading(false);
    }
  };
  const getAllFilterSchedule = async (siteId, officerId, shiftType, start = currentRange.start, end = currentRange.end, showLoader = false) => {
    if (!start || !end) return;
    if (showLoader) setDataLoading(true);

    const siteParam = siteId === null ? "" : siteId;
    const officerParam = officerId === null ? "" : officerId;

    try {
      const response = await DataService.Getfilterschedule(
        siteParam,
        officerParam,
        shiftType,
        start,
        end
      );

      if (response?.data?.data) {
        setScheduled(response.data.data);
      } else {
        setScheduled([]);
        toast.warn("No schedule found.");
      }
    } catch (error) {
      console.error("Error fetching filtered schedule:", error);
      toast.error("Failed to load filtered schedule. Please try again.");
    } finally {
      setDataLoading(false);
    }
  };
  const downloadPopupPDF = async () => {
    if (!popupRef.current) return;
    setPdfLoading(true);

    try {
      const clone = popupRef.current.cloneNode(true);

      clone.style.position = "absolute";
      clone.style.left = "-9999px";
      clone.style.width = popupRef.current.offsetWidth + "px";
      clone.style.height = "auto";
      clone.style.maxHeight = "none";
      clone.style.overflow = "visible";

      const scroller = clone.querySelector(".popupScroller");
      if (scroller) {
        scroller.style.maxHeight = "none";
        scroller.style.overflow = "visible";
        scroller.style.height = "auto";
      }

      clone
        .querySelectorAll(".popupFooter, .MuiSwitch-root, .btn, .hideMe")
        .forEach((el) => el.remove());

      document.body.appendChild(clone);

      const tables = clone.querySelectorAll("table");

      tables.forEach((table) => {
        table.style.borderCollapse = "collapse";
        table.style.width = "100%";

        const cells = table.querySelectorAll("th, td");
        cells.forEach((cell) => {
          cell.style.border = "0.5px solid #000";
        });

        const headers = table.querySelectorAll("th");
        headers.forEach((th) => {
          th.style.backgroundColor = "#f2f2f2";
          th.style.fontWeight = "bold";
        });
      });

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "pt", "a4");

      const margin = 40;
      const pdfWidth = pdf.internal.pageSize.getWidth() - 2 * margin;
      const pdfHeight = pdf.internal.pageSize.getHeight() - 2 * margin;
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      const ratio = pdfWidth / imgWidth;
      const finalImgHeight = imgHeight * ratio;

      let heightLeft = finalImgHeight;
      let position = margin;

      const drawMargins = () => {
        pdf.setFillColor(255, 255, 255);
        pdf.rect(0, 0, pdf.internal.pageSize.getWidth(), margin, "F");
        pdf.rect(
          0,
          pdf.internal.pageSize.getHeight() - margin,
          pdf.internal.pageSize.getWidth(),
          margin,
          "F",
        );
        pdf.rect(0, 0, margin, pdf.internal.pageSize.getHeight(), "F");
        pdf.rect(
          pdf.internal.pageSize.getWidth() - margin,
          0,
          margin,
          pdf.internal.pageSize.getHeight(),
          "F",
        );
      };

      pdf.addImage(imgData, "PNG", margin, position, pdfWidth, finalImgHeight);
      drawMargins();

      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        pdf.addPage();
        position -= pdfHeight;
        pdf.addImage(
          imgData,
          "PNG",
          margin,
          position,
          pdfWidth,
          finalImgHeight,
        );
        drawMargins();
        heightLeft -= pdfHeight;
      }

      pdf.save("schedule.pdf");
      document.body.removeChild(clone);
    } catch (error) {
      console.error("PDF generation error:", error);
    } finally {
      setPdfLoading(false);
    }
  };

  useEffect(() => {
    const activeDate = date || new Date();
    const activeView = view || "day";
    
    let start, end;
    if (activeView === "month") {
      start = moment.tz(activeDate, "America/Los_Angeles").startOf("month").subtract(7, "days").startOf("day").toISOString();
      end = moment.tz(activeDate, "America/Los_Angeles").endOf("month").add(7, "days").endOf("day").toISOString();
    } else if (activeView === "week") {
      start = moment.tz(activeDate, "America/Los_Angeles").startOf("week").subtract(1, "day").startOf("day").toISOString();
      end = moment.tz(activeDate, "America/Los_Angeles").endOf("week").endOf("day").toISOString();
    } else if (activeView === "day") {
      start = moment.tz(activeDate, "America/Los_Angeles").subtract(1, "day").startOf("day").toISOString();
      end = moment.tz(activeDate, "America/Los_Angeles").endOf("day").toISOString();
    } else if (activeView === "agenda") {
      start = moment.tz(activeDate, "America/Los_Angeles").subtract(1, "day").startOf("day").toISOString();
      end = moment.tz(activeDate, "America/Los_Angeles").add(1, "month").endOf("day").toISOString();
    }

    if (start && end) {
      setCurrentRange({ start, end });
      const showLoader = isInitialLoad;
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }

      if (activeFilters.siteId || activeFilters.officerId || activeFilters.shiftType) {
        getAllFilterSchedule(
          activeFilters.siteId,
          activeFilters.officerId,
          activeFilters.shiftType,
          start,
          end,
          showLoader
        );
      } else {
        getAllSchedule(start, end, showLoader);
      }
    }
  }, [date, view, activeFilters]);

  useEffect(() => {
    const formattedEvents = scheduled?.flatMap((item) => {
      const isScheduleActive = item?.status !== false;
      return item?.dates?.map((dateItem) => {
        const rawStart = dateItem.startDateTime.replace(/Z$/, "");
        const rawEnd = dateItem.endDateTime.replace(/Z$/, "");
        const start = new Date(rawStart);
        const end = new Date(rawEnd);
        const inactiveLabel = isScheduleActive ? "" : " | Inactive";
        return {
          title: `Officer: ${item?.officerId?.firstName} | Site: ${item?.siteId?.siteName}${inactiveLabel}`,
          isOfficerActive: item?.officerId?.isActive,
          isScheduleActive,
          start,
          end,
          allDay: false,
          resourceId: item._id,
          isOfficerDeleted: item?.isOfficerDeleted ? true : false,
        };
      });
    });

    setEvents(formattedEvents);
  }, [scheduled]);

  const handleApplyFilter = () => {
    setActiveFilters({
      siteId: selectedSiteId || "",
      officerId: selectedOfficerId || "",
      shiftType: shiftType || "",
    });
    setDataLoading(true);
  };

  const handleClearFilter = () => {
    setSelectedSiteId("");
    setSelectedOfficerId("");
    setShiftType("");
    setActiveFilters({ siteId: "", officerId: "", shiftType: "" });
    setDataLoading(true);
  };

  useEffect(() => {
    if (excelSheetPopup) {
      const startISO = moment.tz(excelWeekStart, "America/Los_Angeles").startOf("isoWeek").startOf("day").toISOString();
      const endISO = moment.tz(excelWeekEnd, "America/Los_Angeles").endOf("isoWeek").endOf("day").toISOString();
      
      setExcelLoading(true);
      DataService.Getschedule(startISO, endISO)
        .then((response) => {
          setExcelSchedules(response?.data?.data || []);
        })
        .catch((err) => {
          console.error("Error fetching excel schedules:", err);
          toast.error("Failed to load schedules for the excel sheet.");
        })
        .finally(() => {
          setExcelLoading(false);
        });
    }
  }, [excelWeekStart, excelSheetPopup]);

  return (
    <>
      {dataLoading && <Loader />}
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Schedule" toggleSidebar={toggleSidebar} />

          <div className="main-sec-allpage" style={{ paddingLeft: 0 }}>
            <div className="top-bar-sec-flex">
              <div className="schedule-sec-top-bar flex-column align-items-start">
                <h1 className="mb-2">Schedule</h1>

                <div className="colorGuideSec d-flex gap-3 mb-2">
                  <p className="mb-0 ms-0 upcomingDate">
                    <span></span>Today & Upcoming Dates
                  </p>

                  <p className="mb-0 ms-0 pastDate">
                    <span></span>Past Dates
                  </p>

                  <p className="mb-0 ms-0 inactiveSchedule">
                    <span></span>Inactive Schedule
                  </p>
                </div>
              </div>

              <div className="top-bar-schedule-sec">
                <button
                  className="filter-button py-2"
                  onClick={() => setExcelSheetPopup((s) => !s)}
                  style={{ background: "#EF671A", color: "#fff", minWidth: 130 }}
                  disabled={dataLoading}
                >
                  {dataLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin me-2" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <i className={`filter-icon fas fa-caret-${excelSheetPopup ? "up" : "down"}`} />
                      {excelSheetPopup ? " Hide Excel" : " Show Excel"}
                    </>
                  )}
                </button>

                <button
                  className="filter-button py-2"
                  onClick={() => setAddClientPop(true)}
                  style={{ background: "#EF671A", color: "#fff" }}
                >
                  New Open Shift
                </button>

                <button className="filter-btn py-2" onClick={toggleFilter}>
                  <i
                    className={` filter-icon fas fa-caret-${isFilterVisible ? "up" : "down"
                      }`}
                  ></i>
                  {isFilterVisible ? " Hide Filter" : " Show Filter"}
                </button>
              </div>
            </div>

            <div
              ref={filterRef}
              className={`${isFilterVisible ? "activated" : ""
                } filter-main-sec`}
            >
              <div className="row g-3">
                <div className="col-md-2">
                  <label className="form-label fw-bold">Filter by Type</label>
                  <FormControl
                    fullWidth
                    size="small"
                    sx={{ background: "#fff" }}
                  >
                    <Select
                      value={isTemporary ? "Temporary" : "Permanent"}
                      onChange={(e) => {
                        const newValue = e.target.value === "Temporary";
                        setIsTemporary(newValue);
                        getAllSites(newValue);
                      }}
                      displayEmpty
                      variant="outlined"
                      size="small"
                    >
                      <MenuItem value="Permanent">Permanent</MenuItem>
                      <MenuItem value="Temporary">Temporary</MenuItem>
                    </Select>
                  </FormControl>
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-bold">Filter by Site</label>
                  <Autocomplete
                    options={sites || []}
                    getOptionLabel={(option) => option.siteName || ""}
                    getOptionKey={(option) => option?._id}
                    value={
                      sites?.find((s) => s?._id === selectedSiteId) || null
                    }
                    onChange={(event, newValue) =>
                      setSelectedSiteId(newValue?._id || null)
                    }
                    sx={{ background: "#fff" }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Select Site"
                        size="small"
                        variant="outlined"
                      />
                    )}
                    isOptionEqualToValue={(option, value) =>
                      option._id === value._id
                    }
                    size="small"
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-bold">
                    Filter by Officer
                  </label>
                  <Autocomplete
                    options={officers || []}
                    getOptionLabel={(option) =>
                      `${option?.firstName} ${option?.lastName}` || ""
                    }
                    getOptionKey={(option) => option?._id}
                    renderOption={(props, option) => {
                      const { key, ...optionProps } = props;
                      return (
                        <li key={option?._id || key} {...optionProps}>
                          {`${option?.firstName} ${option?.lastName}`}
                        </li>
                      );
                    }}
                    value={
                      officers?.find((o) => o?._id === selectedOfficerId) ||
                      null
                    }
                    sx={{ background: "#fff" }}
                    onChange={(event, newValue) =>
                      setSelectedOfficerId(newValue?._id || null)
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Select Officer"
                        size="small"
                        variant="outlined"
                      />
                    )}
                    isOptionEqualToValue={(option, value) =>
                      option?._id === value?._id
                    }
                    size="small"
                  />
                </div>

                <div className="col-md-2">
                  <label className="form-label fw-bold">
                    Filter by Shift Type
                  </label>
                  <Autocomplete
                    options={[
                      { label: "Day", value: "day" },
                      { label: "Graveyard", value: "graveyard" },
                      { label: "Swing", value: "swing" },
                    ]}
                    getOptionLabel={(option) => option.label || ""}
                    value={
                      [
                        { label: "Day", value: "day" },
                        { label: "Graveyard", value: "graveyard" },
                        { label: "Swing", value: "swing" },
                      ].find((o) => o.value === shiftType) || null
                    }
                    onChange={(event, newValue) =>
                      setShiftType(newValue?.value || "")
                    }
                    sx={{ background: "#fff" }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Select Shift Type"
                        size="small"
                        variant="outlined"
                      />
                    )}
                    isOptionEqualToValue={(option, value) =>
                      option.value === value.value
                    }
                    size="small"
                  />
                </div>

                <div className="col-md-2 d-flex align-items-end gap-2">
                  <button
                    className="filter-btn py-2"
                    onClick={handleApplyFilter}
                    style={{
                      background: "#EF671A",
                      color: "#fff",
                      border: "none",
                      height: "40px",
                      borderRadius: "4px",
                      padding: "0 20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    Apply
                  </button>

                  <button
                    className="filter-btn py-2"
                    onClick={handleClearFilter}
                    style={{
                      background: "#6c757d",
                      color: "#fff",
                      border: "none",
                      height: "40px",
                      borderRadius: "4px",
                      padding: "0 20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "14px",
                      fontWeight: "bold",
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="middle-sec-home calenderSecMain">
            <Calendar
              localizer={localizer}
              step={30}
              events={events}
              startAccessor="start"
              endAccessor="end"
              defaultView="week"
              showMultiDayTimes={true}
              defaultDate={new Date()}
              style={{ height: 700 }}
              view={view}
              date={date}
              onNavigate={(newDate) => {
                setDate(newDate);
                setCurrentWeekStart(moment(newDate).startOf("week"));
                setCurrentWeekEnd(moment(newDate).endOf("week"));
              }}
              onView={(newView) => setView(newView)}
              views={["month", "week", "day", "agenda"]}
              onSelectEvent={(event) => handleEventClick(event)}
              eventPropGetter={(event) => {
                if (view === "agenda") {
                  return {};
                }
                const isPast = moment(event.start).isBefore(moment(), "day");
                const isInactive = event?.isScheduleActive === false;
                const isOfficerDeleted = event?.isOfficerDeleted;

                if (isInactive) {
                  return {
                    style: {
                      backgroundColor: isPast ? "#757575" : "#9e9e9e",
                      color: "#fff",
                      borderColor: isPast ? "#616161" : "#757575",
                      opacity: 1,
                      textDecoration: "line-through",
                    },
                  };
                }

                return {
                  style: {
                    backgroundColor: isPast ? "#f35b58ff" : undefined,
                    color: isOfficerDeleted || isPast ? "#fff" : undefined,
                    borderColor: isPast ? "#e90402" : undefined,
                  },
                };
              }}
            />

            {excelSheetPopup && (
              <div className="popupOuter">
                <div
                  className="popupInner"
                  style={{
                    minWidth: "95%",
                    maxWidth: "95%",
                    maxHeight: "90vh",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <i
                    className="fas fa-times hideMe"
                    onClick={() => setExcelSheetPopup(false)}
                  />

                  {/* ── Popup Header ── */}
                  {(() => {
                    const consolidated = excelLoading ? [] : getConsolidatedSchedules();
                    const filteredExcelRows = consolidated.filter((item) => {
                      const name = `${item?.officerId?.firstName || ""} ${item?.officerId?.lastName || ""}`.toLowerCase();
                      const site = (item?.siteId?.siteName || "").toLowerCase();
                      const query = excelSearchQuery.toLowerCase();
                      if (!name.includes(query) && !site.includes(query)) return false;
                      return excelWeekDates.some((dm) => getDaySlotTime(item?.dates, dm) !== null);
                    });
                    const activeRows = filteredExcelRows.filter((item) => item?.status !== false);
                    const totalActiveMinutes = activeRows
                      .reduce((sum, item) => sum + calcTotalMinutes(item?.dates), 0);
                    const totalActiveHours = formatMinutesToHrsMins(totalActiveMinutes);

                    return (
                      <>
                        <div className="popupHeader mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                          <div>
                            <h3 className="mb-2 text-start">Filtered Schedule Details</h3>
                            {/* Week navigation */}
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={goPrevWeek}
                                title="Previous week"
                                disabled={excelLoading}
                                style={{ padding: "2px 10px", fontWeight: 700 }}
                              >
                                ← Prev
                              </button>
                              <span
                                style={{
                                  fontWeight: "700",
                                  fontSize: "14px",
                                  color: "#084e8a",
                                  minWidth: "200px",
                                  textAlign: "center",
                                }}
                              >
                                {excelWeekStart.format("MMM D")} &ndash; {excelWeekEnd.format("MMM D, YYYY")}
                              </span>
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={goNextWeek}
                                title="Next week"
                                disabled={excelLoading}
                                style={{ padding: "2px 10px", fontWeight: 700 }}
                              >
                                Next →
                              </button>
                              <button
                                className="btn btn-sm"
                                onClick={() => setExcelWeekStart(moment().startOf("isoWeek"))}
                                disabled={excelLoading}
                                style={{ fontSize: "11px", color: "#084e8a", textDecoration: "underline", background: "none", border: "none", padding: 0 }}
                              >
                                Today
                              </button>
                            </div>
                            <div style={{ fontSize: "11px", color: "#6c757d", marginTop: "6px" }}>
                              <i className="fas fa-info-circle me-1" />
                              Note: Total hours are calculated in exact hours and minutes.
                            </div>
                          </div>

                          <div className="d-flex gap-3 align-items-center flex-wrap">
                            {!excelLoading && (
                              <div
                                className="px-3 py-2 rounded border"
                                style={{
                                  backgroundColor: "#f0f9ff",
                                  borderColor: "#bae6fd",
                                  color: "#084e8a",
                                  fontSize: "13px",
                                  fontWeight: 600,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <i className="fas fa-clock me-1" />
                                Total Active Hours:{" "}
                                <span style={{ fontWeight: 800 }}>{totalActiveHours}</span>
                                <span className="text-muted ms-1" style={{ fontSize: "11.5px", fontWeight: 500 }}>
                                  ({activeRows.length} {activeRows.length === 1 ? "officer" : "officers"})
                                </span>
                              </div>
                            )}
                            <TextField
                              size="small"
                              placeholder="Search by Officer or Site..."
                              value={excelSearchQuery}
                              onChange={(e) => setExcelSearchQuery(e.target.value)}
                              sx={{ background: "#fff", width: "260px" }}
                              disabled={excelLoading}
                            />
                            <button
                              className="btn btn-primary"
                              onClick={exportToExcel}
                              disabled={excelLoading}
                              style={{
                                background: excelLoading ? "#ccc" : "#EF671A",
                                borderColor: excelLoading ? "#ccc" : "#EF671A",
                                whiteSpace: "nowrap",
                                cursor: excelLoading ? "not-allowed" : "pointer",
                              }}
                            >
                              {excelLoading ? (
                                <><i className="fas fa-spinner fa-spin me-2" />Loading data...</>
                              ) : (
                                <>Download Sheet <i className="far fa-file-excel ms-2" /></>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* ── Table ── */}
                        <div className="tableScroller" style={{ overflowY: "auto", flex: 1 }}>
                          <table className="table table-bordered" style={{ fontSize: "13px" }}>
                            <thead style={{ background: "#EF671A", color: "#fff", whiteSpace: "nowrap", position: "sticky", top: 0, zIndex: 2 }}>
                              <tr>
                                <th>Officer Name</th>
                                <th>Phone</th>
                                <th>Site</th>
                                <th style={{ textAlign: "center" }}>Status</th>
                                {excelWeekDates.map((dayMoment, idx) => (
                                  <th key={idx} style={{ textAlign: "center", minWidth: "100px" }}>
                                    <div>{WEEK_DAY_SHORT[WEEK_DAYS[idx]]}</div>
                                    <div style={{ fontSize: "11px", fontWeight: "400", opacity: 0.9 }}>
                                      {dayMoment.format("D MMM")}
                                    </div>
                                  </th>
                                ))}
                                <th style={{ textAlign: "center" }}>Total Hrs</th>
                              </tr>
                            </thead>
                            <tbody>
                              {excelLoading ? (
                                Array.from({ length: 8 }).map((_, rowIdx) => (
                                  <tr key={rowIdx}>
                                    {Array.from({ length: 12 }).map((_, colIdx) => (
                                      <td key={colIdx}>
                                        <div
                                          style={{
                                            height: colIdx === 0 ? 42 : 18,
                                            borderRadius: 6,
                                            background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
                                            backgroundSize: "200% 100%",
                                            animation: "shimmer 1.4s infinite",
                                            opacity: 0.7,
                                          }}
                                        />
                                      </td>
                                    ))}
                                  </tr>
                                ))
                              ) : (
                                (() => {
                                  const stringToPastelColor = (str) => {
                                    let hash = 0;
                                    for (let i = 0; i < str.length; i++) {
                                      hash = str.charCodeAt(i) + ((hash << 5) - hash);
                                    }
                                    const hue = Math.abs(hash % 360);
                                    return `hsl(${hue}, 70%, 93%)`;
                                  };
                                  const siteColorMap = {};
                                  const getSiteColor = (siteId) => {
                                    if (!siteId) return "transparent";
                                    if (!siteColorMap[siteId]) siteColorMap[siteId] = stringToPastelColor(siteId);
                                    return siteColorMap[siteId];
                                  };

                                  if (filteredExcelRows.length === 0) {
                                    return (
                                      <tr>
                                        <td colSpan="12" className="text-center py-4" style={{ color: "#888" }}>
                                          <i className="fas fa-calendar-times me-2" />
                                          No schedules found for the week of {excelWeekStart.format("MMM D, YYYY")}.
                                        </td>
                                      </tr>
                                    );
                                  }

                                  return (
                                    <>
                                      {filteredExcelRows.map((item, index) => {
                                        const bgColor = getSiteColor(item?.siteId?._id);
                                        const isInactive = item?.status === false;
                                        const rowStyle = isInactive
                                          ? { backgroundColor: "#e0e0e0" }
                                          : { backgroundColor: bgColor };
                                        return (
                                          <tr key={index} style={rowStyle}>
                                            <td style={{ ...rowStyle, whiteSpace: "nowrap" }}>
                                              <strong>{item?.officerId?.firstName} {item?.officerId?.lastName}</strong>
                                              <div style={{ fontSize: "11px", color: "#555", marginTop: 2 }}>{item?.officerId?.emailAddress || ""}</div>
                                              <div style={{ fontSize: "11px", color: "#555" }}>{item?.officerId?.userName || ""}</div>
                                            </td>
                                            <td style={{ ...rowStyle, whiteSpace: "nowrap" }}>
                                              {item?.officerId?.phoneNumber || "-"}
                                            </td>
                                            <td style={{ ...rowStyle, whiteSpace: "nowrap" }}>
                                              {item?.siteId?.siteName || "-"}
                                            </td>
                                            <td
                                              style={{
                                                ...rowStyle,
                                                textAlign: "center",
                                                whiteSpace: "nowrap",
                                                fontWeight: "600",
                                                color: isInactive ? "#757575" : "#168873",
                                              }}
                                            >
                                              {isInactive ? "Inactive" : "Active"}
                                            </td>
                                            {excelWeekDates.map((dayMoment, idx) => {
                                              const timeStr = getDaySlotTime(item?.dates, dayMoment);
                                              return (
                                                <td
                                                  key={idx}
                                                  style={{
                                                    ...(timeStr ? rowStyle : { backgroundColor: "transparent" }),
                                                    textAlign: "center",
                                                    fontSize: "11px",
                                                    whiteSpace: "nowrap",
                                                    color: timeStr ? (isInactive ? "#757575" : "#1a1a1a") : "#bbb",
                                                    fontWeight: timeStr ? "600" : "normal",
                                                    textDecoration: isInactive && timeStr ? "line-through" : "none",
                                                  }}
                                                >
                                                  {timeStr
                                                    ? timeStr.split("\n").map((t, i) => <div key={i}>{t}</div>)
                                                    : "—"}
                                                </td>
                                              );
                                            })}
                                            <td style={{ ...rowStyle, textAlign: "center", fontWeight: "bold" }}>
                                              {calcTotalHours(item?.dates)}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                      <tr
                                        style={{
                                          backgroundColor: "#f1f5f9",
                                          fontWeight: 700,
                                          position: "sticky",
                                          bottom: 0,
                                          zIndex: 2,
                                        }}
                                      >
                                        <td colSpan="11" style={{ textAlign: "right", color: "#0f172a" }}>
                                          Total Active Scheduled Hours ({activeRows.length} {activeRows.length === 1 ? "officer" : "officers"}):
                                        </td>
                                        <td style={{ textAlign: "center", color: "#084e8a", fontWeight: 800 }}>
                                          {totalActiveHours}
                                        </td>
                                      </tr>
                                    </>
                                  );
                                })()
                              )}
                            </tbody>
                          </table>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedEvent && (
        <div className="popupOuter">
          <div
            className="popupInner"
            style={{ paddingRight: "5px", width: "95%", maxWidth: "1300px" }}
            ref={popupRef}
          >
            <i
              className="fas fa-times hideMe"
              onClick={() => {
                setSelectedEvent(null);
                setChecked(true);
                setShowSiteSchedule(false);
              }}
            />

            <div className="popupScroller" style={{ paddingRight: "25px" }}>
              <div className="popupHeader">
                <h3>SECURITY BASE GROUP, INC. WORK SCHEDULE</h3>
                <span
                  style={{
                    display: "inline-block",
                    marginTop: "8px",
                    padding: "4px 12px",
                    borderRadius: "4px",
                    fontSize: "13px",
                    fontWeight: "700",
                    backgroundColor:
                      selectedEvent.schedule?.status === false ? "#9e9e9e" : "#168873",
                    color: "#fff",
                  }}
                >
                  {selectedEvent.schedule?.status === false ? "Inactive" : "Active"}
                </span>
              </div>

              <h5 className="ms-lg-2 mt-4 mb-2 ms-0">Client Details:</h5>

              <div className="popClientFlex">
                <div className="popClientInner">
                  <h4>
                    <strong>Name: </strong>
                    <span>
                      {selectedEvent.schedule?.siteId?.clientId?.companyName}
                    </span>
                  </h4>
                </div>

                <div className="popClientInner">
                  <h4>
                    <strong>Address: </strong>
                    <span>{selectedEvent.schedule?.siteId?.address1}</span>
                  </h4>
                </div>
                <div className="popClientInner">
                  <h4>
                    <strong>Phone #: </strong>
                    <span>
                      {selectedEvent.schedule?.siteId?.clientId?.phoneNumber}
                    </span>
                  </h4>
                </div>
                <div className="popClientInner">
                  <h4>
                    <strong>City: </strong>
                    <span>{selectedEvent.schedule?.siteId?.city}</span>
                    <strong>Zip: </strong>
                    <span>{selectedEvent.schedule?.siteId?.postalCode}</span>
                  </h4>
                </div>
              </div>

              <div className="popTable" style={{ overflowX: "auto" }}>
                {!showSiteSchedule && (
                  <div className="hideMe">
                    <Box
                      display="flex"
                      alignItems="center"
                      justifyContent="end"
                      gap={1}
                    >
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: !checked ? "bold" : "normal",
                          color: !checked ? "primary.main" : "text.secondary",
                          fontSize: 14,
                        }}
                      >
                        Single Day
                      </Typography>
                      <Switch
                        checked={checked}
                        onChange={handleChange}
                        inputProps={{ "aria-label": "slot switch" }}
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": {
                            color: "#fff",
                            transform: "translateX(20px)",
                          },
                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                          {
                            backgroundColor: "#1976d2",
                          },
                          "& .MuiSwitch-thumb": {
                            boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
                          },
                          "& .MuiSwitch-track": {
                            borderRadius: 20,
                          },
                        }}
                      />

                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: checked ? "bold" : "normal",
                          color: checked ? "primary.main" : "text.secondary",
                          fontSize: 14,
                        }}
                      >
                        Full Week
                      </Typography>
                    </Box>
                  </div>
                )}

                {!showSiteSchedule && checked && (
                  <table className="table table-bordered mb-0">
                    <thead>
                      <tr>
                        <th>Officer</th>
                        <th>Monday </th>
                        <th>Tuesday</th>
                        <th>Wednesday</th>
                        <th>Thursday</th>
                        <th>Friday</th>
                        <th>Saturday</th>
                        <th>Sunday</th>
                        <th>Total Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <div className="mb-1">
                            <strong>
                              {selectedEvent?.schedule?.officerId?.firstName}
                            </strong>
                          </div>
                          <div>
                            {selectedEvent?.schedule?.officerId?.emailAddress}
                          </div>
                          <div>
                            {selectedEvent?.schedule?.officerId?.phoneNumber}
                          </div>
                        </td>

                        {[
                          "Monday",
                          "Tuesday",
                          "Wednesday",
                          "Thursday",
                          "Friday",
                          "Saturday",
                          "Sunday",
                        ].map((day) => {
                          const weekSlots = getWeekSlots(
                            selectedEvent?.schedule?.dates,
                          ).filter((d) => d?.day === day);

                          if (weekSlots?.length) {
                            return (
                              <td key={day}>
                                {weekSlots?.map((slot) => (
                                  <div key={slot?._id}>
                                    <p>
                                      {moment
                                        .utc(slot?.startDateTime)
                                        .format("h:mm A")}
                                    </p>
                                    <p>
                                      {moment
                                        .utc(slot?.endDateTime)
                                        .format("h:mm A")}
                                    </p>
                                  </div>
                                ))}
                              </td>
                            );
                          }
                          return <td key={day}>-</td>;
                        })}

                        <td>
                          {getWeekSlots(selectedEvent?.schedule?.dates)
                            .reduce((acc, d) => {
                              let start = moment.utc(d?.startDateTime);
                              let end = moment.utc(d?.endDateTime);
                              let diff = end?.diff(start, "hours", true);
                              if (diff < 0) diff += 24;
                              return acc + diff;
                            }, 0)
                            .toFixed(1)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}

                {!showSiteSchedule && !checked && (
                  <table className="table table-bordered mb-0">
                    <thead>
                      <tr>
                        <th>Officer</th>
                        <th>Monday</th>
                        <th>Tuesday</th>
                        <th>Wednesday</th>
                        <th>Thursday</th>
                        <th>Friday</th>
                        <th>Saturday</th>
                        <th>Sunday</th>
                        <th>Total Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <div className="mb-1">
                            <strong>
                              {selectedEvent?.schedule?.officerId?.firstName}
                            </strong>
                          </div>
                          <div>
                            {selectedEvent?.schedule?.officerId?.emailAddress}
                          </div>
                          <div>
                            {selectedEvent?.schedule?.officerId?.phoneNumber}
                          </div>
                        </td>

                        {[
                          "Monday",
                          "Tuesday",
                          "Wednesday",
                          "Thursday",
                          "Friday",
                          "Saturday",
                          "Sunday",
                        ].map((day) => {
                          const daySlots = getWeekSlots(
                            selectedEvent?.schedule?.dates,
                          ).filter(
                            (d) =>
                              d?.day === day &&
                              (moment
                                .utc(d?.startDateTime)
                                .isSame(selectedEvent?.start, "day") ||
                                moment
                                  .utc(d?.endDateTime)
                                  .isSame(selectedEvent?.start, "day")),
                          );

                          if (daySlots?.length) {
                            return (
                              <td key={day}>
                                {daySlots?.map((slot) => (
                                  <div key={slot?._id}>
                                    <p>
                                      {moment
                                        .utc(slot?.startDateTime)
                                        .format("h:mm A")}
                                    </p>
                                    <p>
                                      {moment
                                        .utc(slot?.endDateTime)
                                        .format("h:mm A")}
                                    </p>
                                  </div>
                                ))}
                              </td>
                            );
                          }
                          return <td key={day}>-</td>;
                        })}

                        <td>
                          {getWeekSlots(selectedEvent?.schedule?.dates)
                            .filter(
                              (d) =>
                                moment
                                  .utc(d?.startDateTime)
                                  .isSame(selectedEvent?.start, "day") ||
                                moment
                                  .utc(d?.endDateTime)
                                  .isSame(selectedEvent?.start, "day"),
                            )
                            .reduce((acc, d) => {
                              let start = moment.utc(d?.startDateTime);
                              let end = moment.utc(d?.endDateTime);
                              let diff = end?.diff(start, "hours", true);
                              if (diff < 0) diff += 24;
                              return acc + diff;
                            }, 0)
                            .toFixed(1)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}

                {showSiteSchedule && (
                  <table className="table table-bordered mb-0 mt-3">
                    <thead>
                      <tr>
                        <th>Officer</th>

                        <th>Shift</th>

                        {datesAndDays.map((d) => (
                          <th style={{ textAlign: "center" }} key={d.date}>
                            <small>{moment(d.date).format("DD MMM")}</small>
                            <br />
                            {d.day}
                          </th>
                        ))}

                        <th>Total Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      {siteSchedules?.map((sched) => {
                        const thisWeekDates = (sched?.dates || []).filter(
                          (d) => {
                            const dateStr = moment
                              .utc(d.date)
                              .format("YYYY-MM-DD");
                            const weekStartStr =
                              moment(currentWeekStart).format("YYYY-MM-DD");
                            const weekEndStr =
                              moment(currentWeekEnd).format("YYYY-MM-DD");
                            return (
                              dateStr >= weekStartStr && dateStr <= weekEndStr
                            );
                          },
                        );

                        if (!thisWeekDates?.length) return null;

                        const totalHours = thisWeekDates?.reduce((acc, d) => {
                          let start = moment.utc(d?.startDateTime);
                          let end = moment.utc(d?.endDateTime);
                          let diff = end.diff(start, "hours", true);
                          if (diff < 0) diff += 24;
                          return acc + diff;
                        }, 0);

                        return (
                          <tr key={sched?._id}>
                            <td>
                              <div className="mb-1">
                                <strong>
                                  {sched?.officerId?.firstName}{" "}
                                  {sched?.officerId?.lastName}
                                  {sched?.officerId?.isArmed
                                    ? " (Armed)"
                                    : " (Unarmed)"}
                                </strong>
                              </div>
                              <div>{sched?.officerId?.emailAddress}</div>
                              <div>{sched?.officerId?.phoneNumber}</div>
                            </td>

                            <td key="Shift">
                              {(() => {
                                const firstSlot = thisWeekDates?.[0];
                                if (!firstSlot) return "-";
                                const startHour = moment
                                  .utc(firstSlot.startDateTime)
                                  .hour();
                                if (startHour < 10) return <strong>Day</strong>;
                                if (startHour < 18)
                                  return <strong>Swing</strong>;
                                return <strong>Graveyard</strong>;
                              })()}
                            </td>

                            {datesAndDays.map((d) => {
                              const daySlots = thisWeekDates?.filter((slot) =>
                                moment
                                  .utc(slot.date)
                                  .isSame(moment.utc(d.date), "day"),
                              );
                              if (daySlots?.length) {
                                return (
                                  <td key={d.date}>
                                    {daySlots?.map((slot) => (
                                      <div key={slot?._id}>
                                        <p>
                                          {moment
                                            .utc(slot?.startDateTime)
                                            .format("h:mm A")}
                                        </p>
                                        <p>
                                          {moment
                                            .utc(slot?.endDateTime)
                                            .format("h:mm A")}
                                        </p>
                                      </div>
                                    ))}
                                  </td>
                                );
                              }
                              return <td key={d.date}>-</td>;
                            })}

                            <td>{totalHours?.toFixed(1)}</td>
                          </tr>
                        );
                      })}

                      <tr>
                        <td
                          colSpan={datesAndDays.length + 2}
                          style={{ textAlign: "right", fontWeight: "bold" }}
                        >
                          Total Hours
                        </td>
                        <td style={{ fontWeight: "bold" }}>
                          {siteSchedules
                            ?.map((sched) => {
                              const thisWeekDates = (sched?.dates || []).filter(
                                (d) => {
                                  const dateStr = moment
                                    .utc(d.date)
                                    .format("YYYY-MM-DD");
                                  const weekStartStr = moment(currentWeekStart).format(
                                    "YYYY-MM-DD",
                                  );
                                  const weekEndStr = moment(currentWeekEnd).format(
                                    "YYYY-MM-DD",
                                  );
                                  return (
                                    dateStr >= weekStartStr &&
                                    dateStr <= weekEndStr
                                  );
                                },
                              );
                              return thisWeekDates.reduce((acc, d) => {
                                let start = moment.utc(d?.startDateTime);
                                let end = moment.utc(d?.endDateTime);
                                let diff = end?.diff(start, "hours", true);
                                if (diff < 0) diff += 24;
                                return acc + diff;
                              }, 0);
                            })
                            .reduce((sum, h) => sum + h, 0)
                            .toFixed(1)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>

              <div className="d-flex gap-2 mt-4 justify-content-between mb-2">
                <button
                  className="btn btn-danger"
                  style={{ background: "#084E8A", borderColor: "#084E8A" }}
                  onClick={handleEditSlots}
                >
                  <i className="fas fa-edit me-1" /> Edit Current Slot
                </button>
                <div className="d-flex gap-2 justify-content-end">
                  <button
                    className="btn btn-danger"
                    style={{ background: "#e39421", borderColor: "#e39421" }}
                    onClick={handleEditSchedule}
                  >
                    <i className="fas fa-edit me-1" /> Edit Schedule
                  </button>
                  <button
                    className="btn btn-danger"
                    style={{ background: "#C03D26", borderColor: "#C03D26" }}
                    onClick={handleDeleteSchedule}
                  >
                    <i className="fas fa-trash-alt me-1" /> Delete Schedule
                  </button>
                </div>
              </div>

              <div className="popupFooter d-flex justify-content-between align-items-center scheduleMob">
                <button
                  className="btn btn-danger"
                  style={{ background: "#084E8A", borderColor: "#084E8A" }}
                  disabled={siteScheduleLoading}
                  onClick={async () => {
                    if (showSiteSchedule && viewMode === "site") {
                      setShowSiteSchedule(false);
                      setSiteSchedules([]);
                      setViewMode(null);
                    } else {
                      setSiteScheduleLoading(true);
                      try {
                        const startISO = moment.tz(currentWeekStart, "America/Los_Angeles").startOf("day").toISOString();
                        const endISO = moment.tz(currentWeekEnd, "America/Los_Angeles").endOf("day").toISOString();
                        const response = await DataService.Getfilterschedule(
                          selectedEvent.schedule?.siteId?._id,
                          "",
                          "",
                          startISO,
                          endISO
                        );
                        if (response?.data?.data) {
                          setSiteSchedules(response.data.data);

                          const weekStartStr = moment(currentWeekStart).format(
                            "YYYY-MM-DD",
                          );
                          const weekEndStr = moment(currentWeekEnd).format(
                            "YYYY-MM-DD",
                          );

                          const allDates = response.data.data.flatMap((sched) =>
                            (sched?.dates || []).filter((d) => {
                              const dateStr = moment
                                .utc(d.date)
                                .format("YYYY-MM-DD");
                              return (
                                dateStr >= weekStartStr && dateStr <= weekEndStr
                              );
                            }),
                          );

                          const uniqueMap = new Map();

                          allDates.forEach((d) => {
                            const localDate = moment.utc(d.date);

                            const key = localDate.format("YYYY-MM-DD");

                            if (!uniqueMap.has(key)) {
                              uniqueMap.set(key, {
                                date: key,
                                day: localDate.format("dddd"),
                              });
                            }
                          });

                          const sortedDates = Array.from(
                            uniqueMap.values(),
                          ).sort((a, b) => new Date(a.date) - new Date(b.date));

                          setDatesAndDays(sortedDates);
                          setShowSiteSchedule(true);
                          setViewMode("site");
                        } else {
                          toast.warn("No site schedules found.");
                        }
                      } catch (error) {
                        console.error("Error fetching site schedules:", error);
                        toast.error(
                          "Failed to load site schedules. Please try again.",
                        );
                      } finally {
                        setSiteScheduleLoading(false);
                      }
                    }
                  }}
                >
                  {siteScheduleLoading && viewMode === "site"
                    ? "Please wait..."
                    : showSiteSchedule && viewMode === "site"
                      ? "Hide Site's Schedules"
                      : "View Site's Schedules"}
                </button>

                {(selectedSiteId || selectedOfficerId || shiftType) && (
                  <button
                    className="btn btn-primary"
                    style={{ background: "#EF671A", borderColor: "#EF671A" }}
                    disabled={siteScheduleLoading}
                    onClick={async () => {
                      if (showSiteSchedule && viewMode === "filtered") {
                        setShowSiteSchedule(false);
                        setSiteSchedules([]);
                        setViewMode(null);
                      } else {
                        setSiteScheduleLoading(true);
                        try {
                          const startISO = moment.tz(currentWeekStart, "America/Los_Angeles").startOf("day").toISOString();
                          const endISO = moment.tz(currentWeekEnd, "America/Los_Angeles").endOf("day").toISOString();
                          const response = await DataService.Getfilterschedule(
                            selectedSiteId || "",
                            selectedOfficerId || "",
                            shiftType || "",
                            startISO,
                            endISO
                          );
                          if (response?.data?.data) {
                            setSiteSchedules(response.data.data);

                            const weekStartStr =
                              moment(currentWeekStart).format("YYYY-MM-DD");
                            const weekEndStr =
                              moment(currentWeekEnd).format("YYYY-MM-DD");

                            const allDates = response.data.data.flatMap(
                              (sched) =>
                                (sched?.dates || []).filter((d) => {
                                  const dateStr = moment
                                    .utc(d.date)
                                    .format("YYYY-MM-DD");
                                  return (
                                    dateStr >= weekStartStr &&
                                    dateStr <= weekEndStr
                                  );
                                }),
                            );

                            const uniqueMap = new Map();

                            allDates.forEach((d) => {
                              const localDate = moment.utc(d.date);
                              const key = localDate.format("YYYY-MM-DD");

                              if (!uniqueMap.has(key)) {
                                uniqueMap.set(key, {
                                  date: key,
                                  day: localDate.format("dddd"),
                                });
                              }
                            });

                            const sortedDates = Array.from(
                              uniqueMap.values(),
                            ).sort(
                              (a, b) => new Date(a.date) - new Date(b.date),
                            );

                            setDatesAndDays(sortedDates);
                            setShowSiteSchedule(true);
                            setViewMode("filtered");
                          } else {
                            toast.warn(
                              "No schedules found with current filters.",
                            );
                          }
                        } catch (error) {
                          console.error(
                            "Error fetching filtered schedules:",
                            error,
                          );
                          toast.error(
                            "Failed to load filtered schedules. Please try again.",
                          );
                        } finally {
                          setSiteScheduleLoading(false);
                        }
                      }
                    }}
                  >
                    {siteScheduleLoading && viewMode === "filtered"
                      ? "Please wait..."
                      : showSiteSchedule && viewMode === "filtered"
                        ? "Hide Current Filtered"
                        : "View Current Filtered"}
                  </button>
                )}

                <button
                  className="btn btn-danger hideInMob"
                  style={{ background: "#0e750eff", borderColor: "#0e750eff" }}
                  onClick={downloadPopupPDF}
                  disabled={pdfLoading}
                >
                  {pdfLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin me-2" />
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-file-pdf me-2" />
                      Download as PDF
                    </>
                  )}
                </button>

                <button
                  className="btn btn-danger"
                  onClick={() => {
                    setSelectedEvent(null);
                    setChecked(true);
                    setShowSiteSchedule(false);
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {addClientPop && (
        <AddSchedule
          setAddClientPop={setAddClientPop}
          setEditMode={setEditMode}
          editMode={editMode}
          scheduleData={editMode ? selectedEvent?.schedule : null}
          onSuccess={() => {
            setAddClientPop(false);
            setEditMode(false);
            setSelectedEvent(null);
            refreshCalendar();
          }}
        />
      )}

      {showEditSlotModal && selectedEvent?.schedule && selectedEvent?.slot && (
        <EditSchedule
          show={showEditSlotModal}
          onClose={() => setShowEditSlotModal(false)}
          slot={selectedEvent.slot}
          schedule={selectedEvent.schedule}
          onSaveSuccess={() => {
            refreshCalendar();
            setShowEditSlotModal(false);
            setSelectedEvent(null);
          }}
        />
      )}

      <Modal
        show={deleteSchedulePop}
        onHide={() => setDeleteSchedulePop(false)}
        centered
        style={{ zIndex: 100000005 }}
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete Schedule</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <p className="mb-0">Are you sure you want to delete this schedule?</p>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={confirmDeleteSchedule}
            disabled={btnLoading}
          >
            {btnLoading ? "Deleting..." : "Delete"}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setDeleteSchedulePop(false)}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ScheduleList;
