import React, { useState, useEffect } from "react";
import DataService from "../../../services/data.service";
import { useOfficerContext } from "../../../context/OfficerContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { DatePicker, TimePicker } from "@mui/x-date-pickers";
import {
  TextField,
  FormControlLabel,
  Checkbox,
  Typography,
  Autocomplete,
  Switch,
  Box,
} from "@mui/material";
import dayjs from "dayjs";
import moment from "moment";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Spinner } from "react-bootstrap";
import Chip from "@mui/material/Chip";


const daysList = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

const AddSchedule = ({
  setAddClientPop,
  editMode = false,
  setEditMode,
  scheduleData = null,
  onSuccess,
}) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [sites, setSites] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [allClients, setAllClients] = useState([]);
  const [selectedOfficers, setSelectedOfficers] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [btnLoading, setBtnLoading] = useState(false);
  const [usePreviousWeek, setUsePreviousWeek] = useState(false);
  const [previousSchedule, setPreviousSchedule] = useState(null);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [postItems, setPostItems] = useState("");
  const [weeklyHoursMap, setWeeklyHoursMap] = useState({});
  const [weeklyHoursLoading, setWeeklyHoursLoading] = useState(false);
  const [scheduleStatus, setScheduleStatus] = useState(true);
  const navigate = useNavigate();

  const fetchWeeklyHours = async (officersList = officers) => {
    setWeeklyHoursLoading(true);
    try {
      const weekStart = moment().startOf("isoWeek").format("YYYY-MM-DD"); // Monday
      const today = moment().format("YYYY-MM-DD"); // Through today
      const res = await DataService.trackFilter({
        fromDate: weekStart,
        toDate: today,
        limit: 10000,
      });
      const records = res?.data?.clockInOutData || [];
      const hoursMap = {};
      records.forEach((rec) => {
        let officerId = rec?.userId?._id || rec?.userId || rec?.officerDetails?._id;
        
        if (!officerId) {
          const userName = rec?.officerDetails?.userName || rec?.userId?.userName;
          const empNum = rec?.officerDetails?.employeeNumber || rec?.userId?.employeeNumber;
          const matched = (officersList || []).find((o) => 
            (userName && o.userName?.toLowerCase() === userName.toLowerCase()) ||
            (empNum && o.employeeNumber === empNum)
          );
          if (matched) {
            officerId = matched._id;
          }
        }

        if (!officerId) return;

        let diff = 0;
        if (rec?.minutesBetween !== undefined) {
          diff = Number(rec.minutesBetween) / 60;
        } else {
          const clockIn = rec?.inDateLocal || rec?.clockIn || rec?.startTime || rec?.checkIn;
          const clockOut = rec?.outDateLocal || rec?.clockOut || rec?.endTime || rec?.checkOut;
          if (!clockIn || !clockOut) return;
          diff = moment(clockOut).diff(moment(clockIn), "hours", true);
        }

        if (diff < 0) diff = 0;
        if (diff > 24) diff = 24;
        hoursMap[officerId] = (hoursMap[officerId] || 0) + diff;
      });
      setWeeklyHoursMap(hoursMap);
    } catch (err) {
      console.error("Failed to load weekly hours:", err);
    } finally {
      setWeeklyHoursLoading(false);
    }
  };

  const getSitesById = (id) => {
    if (id) {
      DataService.getSitesByClientId(id)
        .then((data) => {
          setSites(data?.data?.data || []);
        })
        .catch((error) => {
          toast.error("Failed to fetch Site Details");
          console.error("Failed to fetch site details", error);
        });
    }
  };
  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  useEffect(() => {
    if (cachedOfficers && cachedOfficers.length > 0) {
      setOfficers(cachedOfficers);
      fetchWeeklyHours(cachedOfficers);
    }
  }, [cachedOfficers]);

  const getAllOfficers = () => {
    fetchOfficers().then((data) => {
      const list = data || [];
      setOfficers(list);
      fetchWeeklyHours(list);
    });
  };
  const getAllClients = () => {
    DataService.getClients()
      .then((data) => {
        setAllClients(data?.data?.data || []);
      })
      .catch((error) => {
        toast.error("Failed to fetch Client Details");
        console.error("Failed to fetch client details", error);
      });
  };
  const fetchPreviousSchedule = async (siteId, officerId) => {
    try {
      const resp = await DataService.getScheduleByUserId(officerId, siteId);
      if (resp?.data?.data?.length) {
        setPreviousSchedule(resp.data.data[0]);
      } else {
        setPreviousSchedule(null);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch previous schedule");
    }
  };

  useEffect(() => {
    getAllClients();
    getAllOfficers();
  }, []);

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [sameForAllDays, setSameForAllDays] = useState(true);
  const [sameForWeekdays, setSameForWeekdays] = useState(false);

  const [timeSchedule, setTimeSchedule] = useState({
    all: { start: null, end: null },
    weekdays: { start: null, end: null },
    weekend: { start: null, end: null },
    days: {
      monday: { start: null, end: null },
      tuesday: { start: null, end: null },
      wednesday: { start: null, end: null },
      thursday: { start: null, end: null },
      friday: { start: null, end: null },
      saturday: { start: null, end: null },
      sunday: { start: null, end: null },
    },
  });

  useEffect(() => {
    if (editMode && scheduleData) {
      try {
        const cleanFrom = scheduleData.from ? (typeof scheduleData.from === "string" ? scheduleData.from.replace(/Z$/, "").split("T")[0] : scheduleData.from) : null;
        const cleanTo = scheduleData.to ? (typeof scheduleData.to === "string" ? scheduleData.to.replace(/Z$/, "").split("T")[0] : scheduleData.to) : null;
        setStartDate(cleanFrom ? dayjs(cleanFrom) : null);
        setEndDate(cleanTo ? dayjs(cleanTo) : null);
        setSpecialInstructions(scheduleData.instruction || "");
        setPostItems(scheduleData.postItem || "");
        setScheduleStatus(scheduleData.status !== false);

        const newTimeSchedule = {
          all: { start: null, end: null },
          weekdays: { start: null, end: null },
          weekend: { start: null, end: null },
          days: {
            monday: { start: null, end: null },
            tuesday: { start: null, end: null },
            wednesday: { start: null, end: null },
            thursday: { start: null, end: null },
            friday: { start: null, end: null },
            saturday: { start: null, end: null },
            sunday: { start: null, end: null },
          },
        };

        (scheduleData.dates || []).forEach((d) => {
          const dayKey = d.day.toLowerCase();
          newTimeSchedule.days[dayKey] = {
            start: d.startDateTime
              ? dayjs(d.startDateTime.replace(/Z$/, ""))
              : null,
            end: d.endDateTime ? dayjs(d.endDateTime.replace(/Z$/, "")) : null,
          };
        });

        setTimeSchedule(newTimeSchedule);
        const allTimes = daysList.map(
          (day) =>
            `${newTimeSchedule.days[day].start?.format?.("HH:mm") || ""}-${
              newTimeSchedule.days[day].end?.format?.("HH:mm") || ""
            }`,
        );
        const unique = [...new Set(allTimes.filter(Boolean))];
        if (unique.length === 1 && unique[0] !== "-") {
          setSameForAllDays(true);
          setTimeSchedule((prev) => ({
            ...prev,
            all: {
              ...prev.all,
              start: prev.days[daysList[0]].start,
              end: prev.days[daysList[0]].end,
            },
          }));
        } else {
          setSameForAllDays(false);
        }
      } catch (err) {
        console.error("prefill failed", err);
      }
    }
  }, [editMode, scheduleData]);

  useEffect(() => {
    if (editMode && sites.length > 0 && scheduleData?.siteId) {
      const sId = typeof scheduleData.siteId === "object" ? scheduleData.siteId?._id : scheduleData.siteId;
      if (sId) {
        setSelectedOption(sId);
      }
    }
  }, [sites, editMode, scheduleData]);

  useEffect(() => {
    if (editMode && allClients.length > 0) {
      const rawClientId = scheduleData?.clientId || scheduleData?.siteId?.clientId;
      const cId = typeof rawClientId === "object" ? rawClientId?._id : rawClientId;
      if (cId) {
        setSelectedClient(cId);
        getSitesById(cId);
      }
    }
  }, [allClients, editMode, scheduleData]);

  useEffect(() => {
    if (editMode && officers.length > 0 && scheduleData?.officerId) {
      const oId = typeof scheduleData.officerId === "object" ? scheduleData.officerId?._id : scheduleData.officerId;
      if (oId) {
        setSelectedOfficers(oId);
      }
    }
  }, [officers, editMode, scheduleData]);

  useEffect(() => {
    if (selectedOption && selectedOfficers) {
      fetchPreviousSchedule(selectedOption, selectedOfficers);
    }
  }, [selectedOption, selectedOfficers]);

  const handleDayTimeChange = (day, field, value) => {
    setTimeSchedule((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [day]: { ...prev.days[day], [field]: value },
      },
    }));
  };

  const buildFinalScheduleArray = () => {
    const formatTime = (value) => {
      if (!value) return "";
      return dayjs(value).format("HH:mm");
    };

    const weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday"];
    const weekend = ["saturday", "sunday"];

    return daysList
      .map((day) => {
        let startTime = "";
        let endTime = "";

        if (sameForAllDays) {
          startTime = formatTime(timeSchedule?.all?.start);
          endTime = formatTime(timeSchedule?.all?.end);
        } else if (sameForWeekdays) {
          if (weekdays.includes(day)) {
            startTime = formatTime(timeSchedule?.weekdays?.start);
            endTime = formatTime(timeSchedule?.weekdays?.end);
          } else {
            startTime = formatTime(timeSchedule?.weekend?.start);
            endTime = formatTime(timeSchedule?.weekend?.end);
          }
        } else {
          startTime = formatTime(timeSchedule?.days[day]?.start);
          endTime = formatTime(timeSchedule?.days[day]?.end);
        }

        if (startTime && endTime) {
          return {
            day: capitalize(day),
            startTime,
            endTime,
          };
        }

        return null;
      })
      .filter(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClient) return toast.error("Please select a client.");
    if (!selectedOption) return toast.error("Please select a site.");
    if (!selectedOfficers) return toast.error("Please select an officer.");
    if (!startDate || !endDate)
      return toast.error("Start and end date are required.");

    const finalSchedulePayload = buildFinalScheduleArray();

    const payload = {
      siteId: selectedOption,
      officerId: selectedOfficers,
      clientId: selectedClient,
      from: dayjs(startDate).format("YYYY-MM-DD"),
      to: dayjs(endDate).format("YYYY-MM-DD"),
      times: finalSchedulePayload,
      postItem: postItems,
      instruction: specialInstructions,
      status: editMode ? scheduleStatus : true,
    };

    setBtnLoading(true);
    try {
      if (editMode && scheduleData?._id) {
        await DataService.updateSchedule(scheduleData._id, payload);
        toast.success("Schedule updated successfully!");
      } else {
        await DataService.Createschedule(payload);
        toast.success("Schedule created successfully!");
      }
      onSuccess();
      setAddClientPop(false);
    } catch (error) {
      const resMessage =
        error.response?.data?.message || error.message || error.toString();
      toast.error(resMessage);
    } finally {
      setBtnLoading(false);
    }
  };

  return (
    <>
      <div className="popupOuter">
        <div className="popupInner" data-aos="zoom-in">
          <i
            className="fas fa-times"
            onClick={() => {
              setAddClientPop(false);
              setEditMode(false);
            }}
          />
          <div className="popupScroller" style={{ paddingRight: "25px" }}>
            <div className="popupHeader">
              <h3>{editMode ? "Edit Schedule" : "Open Shift"}</h3>
            </div>

            <div className="popupBody py-4">
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="container">
                  <div className="row g-3 mb-3">
                    <div className="col-sm-4">
                      <Autocomplete
                        options={allClients || []}
                        getOptionLabel={(option) => option?.companyName || ""}
                        value={
                          allClients?.find(
                            (option) => option?._id === selectedClient,
                          ) || null
                        }
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        onChange={(event, newValue) => {
                          setSelectedClient(newValue?._id || "");
                          setSelectedOption(null);
                          getSitesById(newValue?._id);
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Select Client*"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                    <div className="col-sm-4">
                      <Autocomplete
                        options={sites || []}
                        disabled={!selectedClient || sites?.length < 1}
                        getOptionLabel={(option) => option?.siteName || ""}
                        value={
                          sites?.find(
                            (option) => option?._id === selectedOption,
                          ) || null
                        }
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        onChange={(event, newValue) => {
                          setSelectedOption(newValue?._id || "");
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Select Site*"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                    <div className="col-sm-4">
                      {/* <Autocomplete
                        options={officers || []}
                        getOptionLabel={(option) =>
                          `${option.firstName} ${
                            option?.isArmed ? "(Armed)" : ""
                          }` || ""
                        }
                        value={
                          officers?.find(
                            (option) => option._id === selectedOfficers,
                          ) || null
                        }
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        onChange={(event, newValue) => {
                          setSelectedOfficers(newValue?._id || "");
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Select Officer*"
                            variant="outlined"
                          />
                        )}
                      /> */}
                      <Autocomplete
                        options={officers || []}
                        getOptionLabel={(option) => option.firstName || ""}
                        getOptionKey={(option) => option?._id}
                        value={
                          officers?.find(
                            (option) => option._id === selectedOfficers,
                          ) || null
                        }
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        onChange={(event, newValue) => {
                          setSelectedOfficers(newValue?._id || "");
                        }}
                        renderOption={(props, option) => {
                          const hrs = weeklyHoursMap[option._id];
                          let hoursEl = null;
                          if (weeklyHoursLoading && hrs === undefined) {
                            hoursEl = <span style={{ color: "#aaa", fontSize: "11px" }}>...</span>;
                          } else if (hrs === undefined) {
                            hoursEl = (
                              <span style={{ fontSize: "11px", color: "#aaa", fontStyle: "italic" }}>
                                No data
                              </span>
                            );
                          } else {
                            const rounded = hrs.toFixed(1);
                            const badgeColor =
                              hrs >= 40
                                ? "#d32f2f"
                                : hrs >= 32
                                ? "#e6a800"
                                : "#2e7d32";
                            hoursEl = (
                              <span
                                style={{
                                  display: "inline-block",
                                  background: badgeColor,
                                  color: "#fff",
                                  borderRadius: "10px",
                                  padding: "2px 8px",
                                  fontSize: "11px",
                                  fontWeight: "700",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {rounded} hrs
                              </span>
                            );
                          }

                          return (
                            <div
                              {...props}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%",
                                gap: "8px",
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span style={{ fontSize: "16px", color: "black" }}>
                                  {option.firstName}
                                </span>

                                {option?.isArmed && (
                                  <Chip
                                    label="Armed"
                                    size="small"
                                    sx={{
                                      backgroundColor: "#28a745",
                                      color: "#fff",
                                      "& .MuiChip-label": {
                                        color: "#fff",
                                        fontWeight: 500,
                                      },
                                    }}
                                  />
                                )}
                              </div>
                              {hoursEl}
                            </div>
                          );
                        }}
                        renderInput={(params) => {
                          const selected = officers?.find(
                            (o) => o._id === selectedOfficers,
                          );

                          const hrs = selected ? weeklyHoursMap[selected._id] : undefined;
                          let hoursBadge = null;
                          if (selected) {
                            if (weeklyHoursLoading && hrs === undefined) {
                              hoursBadge = <span style={{ color: "#aaa", fontSize: "11px", marginRight: "8px" }}>...</span>;
                            } else if (hrs !== undefined) {
                              const rounded = hrs.toFixed(1);
                              const badgeColor =
                                hrs >= 40
                                  ? "#d32f2f"
                                  : hrs >= 32
                                  ? "#e6a800"
                                  : "#2e7d32";
                              hoursBadge = (
                                <span
                                  title={`${rounded} hrs clocked in current week`}
                                  style={{
                                    display: "inline-block",
                                    background: badgeColor,
                                    color: "#fff",
                                    borderRadius: "10px",
                                    padding: "2px 8px",
                                    fontSize: "11px",
                                    fontWeight: "700",
                                    whiteSpace: "nowrap",
                                    marginRight: "8px",
                                  }}
                                >
                                  {rounded} hrs
                                </span>
                              );
                            } else {
                              hoursBadge = (
                                <span
                                  style={{
                                    fontSize: "11px",
                                    color: "#aaa",
                                    fontStyle: "italic",
                                    marginRight: "8px",
                                  }}
                                >
                                  No data
                                </span>
                              );
                            }
                          }

                          return (
                            <TextField
                              {...params}
                              label="Select Officer*"
                              variant="outlined"
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
                                    {hoursBadge}
                                    {selected?.isArmed && (
                                      <Chip
                                        label="Armed"
                                        size="small"
                                        sx={{
                                          backgroundColor: "#28a745",
                                          color: "#fff",
                                          "& .MuiChip-label": {
                                            color: "#fff",
                                            fontWeight: 500,
                                          },
                                          marginRight: "8px",
                                        }}
                                      />
                                    )}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                            />
                          );
                        }}
                      />
                      {/* Hours worked legend for ongoing week */}
                      <div className="mt-1 d-flex flex-wrap gap-2 align-items-center" style={{ fontSize: "10px", lineHeight: "1.2", color: "#666", paddingLeft: "4px" }}>
                        <span style={{ fontWeight: 600 }}>Hours (current week):</span>
                        <span className="d-flex align-items-center gap-1">
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#2e7d32", display: "inline-block" }} />
                          <span>&lt;32h</span>
                        </span>
                        <span className="d-flex align-items-center gap-1">
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#e6a800", display: "inline-block" }} />
                          <span>32-39.9h</span>
                        </span>
                        <span className="d-flex align-items-center gap-1">
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#d32f2f", display: "inline-block" }} />
                          <span>40h+</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <h6>Schedule Shift</h6>

                  <div className="row g-3 mb-2">
                    <div className="col-sm-6">
                      <DatePicker
                        label="Start Date"
                        value={startDate}
                        disablePast
                        onChange={setStartDate}
                        renderInput={(params) => (
                          <TextField fullWidth {...params} />
                        )}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            inputProps: { readOnly: true },
                          },
                        }}
                      />
                    </div>
                    <div className="col-sm-6">
                      <DatePicker
                        label="End Date"
                        value={endDate}
                        disablePast
                        onChange={setEndDate}
                        renderInput={(params) => (
                          <TextField fullWidth {...params} />
                        )}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                            inputProps: { readOnly: true },
                          },
                        }}
                      />
                    </div>
                  </div>

                  <div className="row g-3 mb-2">
                    <div className="col-sm-8">
                      {previousSchedule &&
                        previousSchedule.dates?.length > 0 && (
                          <div className="mb-0">
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={usePreviousWeek}
                                  onChange={(e) => {
                                    setUsePreviousWeek(e.target.checked);
                                    if (e.target.checked && previousSchedule) {
                                      const newSchedule = { ...timeSchedule };
                                      previousSchedule.dates.forEach((d) => {
                                        const day = d.day.toLowerCase();
                                        newSchedule.days[day] = {
                                          start: dayjs(d.startDateTime),
                                          end: dayjs(d.endDateTime),
                                        };
                                      });
                                      setTimeSchedule(newSchedule);
                                      setSameForAllDays(false);
                                      setSameForWeekdays(false);
                                    }
                                  }}
                                />
                              }
                              label="Use same schedules as previous week"
                            />
                          </div>
                        )}

                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={sameForAllDays}
                            onChange={(e) => {
                              setSameForAllDays(e.target.checked);
                              if (e.target.checked) setSameForWeekdays(false);
                            }}
                          />
                        }
                        label="Same Time for all 7 Days"
                      />
                      {!sameForAllDays && (
                        <div className="mb-2">
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={sameForWeekdays}
                                onChange={(e) =>
                                  setSameForWeekdays(e.target.checked)
                                }
                              />
                            }
                            label="Same Time for Weekdays and Weekend"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {sameForAllDays ? (
                    <div className="row g-3 mb-3">
                      <div className="col-sm-6">
                        <TimePicker
                          label="Start Time"
                          value={timeSchedule.all.start}
                          slotProps={{
                            textField: { fullWidth: true, size: "small" },
                          }}
                          onChange={(value) =>
                            setTimeSchedule((prev) => ({
                              ...prev,
                              all: { ...prev.all, start: value },
                            }))
                          }
                          renderInput={(params) => (
                            <TextField fullWidth {...params} />
                          )}
                        />
                      </div>
                      <div className="col-sm-6">
                        <TimePicker
                          label="End Time"
                          value={timeSchedule.all.end}
                          slotProps={{
                            textField: { fullWidth: true, size: "small" },
                          }}
                          onChange={(value) =>
                            setTimeSchedule((prev) => ({
                              ...prev,
                              all: { ...prev.all, end: value },
                            }))
                          }
                          renderInput={(params) => (
                            <TextField fullWidth {...params} />
                          )}
                        />
                      </div>
                    </div>
                  ) : sameForWeekdays ? (
                    <>
                      <Typography variant="subtitle1" className="mt-3">
                        Weekdays (Mon–Fri)
                      </Typography>
                      <div className="row g-3 mb-3">
                        <div className="col-sm-6">
                          <TimePicker
                            label="Start Time"
                            value={timeSchedule.weekdays.start}
                            slotProps={{
                              textField: { fullWidth: true, size: "small" },
                            }}
                            onChange={(value) =>
                              setTimeSchedule((prev) => ({
                                ...prev,
                                weekdays: { ...prev.weekdays, start: value },
                              }))
                            }
                            renderInput={(params) => (
                              <TextField fullWidth {...params} />
                            )}
                          />
                        </div>
                        <div className="col-sm-6">
                          <TimePicker
                            label="End Time"
                            value={timeSchedule.weekdays.end}
                            slotProps={{
                              textField: { fullWidth: true, size: "small" },
                            }}
                            onChange={(value) =>
                              setTimeSchedule((prev) => ({
                                ...prev,
                                weekdays: { ...prev.weekdays, end: value },
                              }))
                            }
                            renderInput={(params) => (
                              <TextField fullWidth {...params} />
                            )}
                          />
                        </div>
                      </div>

                      <Typography variant="subtitle1">
                        Weekend (Sat–Sun)
                      </Typography>
                      <div className="row g-3 mb-3">
                        <div className="col-sm-6">
                          <TimePicker
                            label="Start Time"
                            value={timeSchedule.weekend.start}
                            slotProps={{
                              textField: { fullWidth: true, size: "small" },
                            }}
                            onChange={(value) =>
                              setTimeSchedule((prev) => ({
                                ...prev,
                                weekend: { ...prev.weekend, start: value },
                              }))
                            }
                            renderInput={(params) => (
                              <TextField fullWidth {...params} />
                            )}
                          />
                        </div>
                        <div className="col-sm-6">
                          <TimePicker
                            label="End Time"
                            value={timeSchedule.weekend.end}
                            slotProps={{
                              textField: { fullWidth: true, size: "small" },
                            }}
                            onChange={(value) =>
                              setTimeSchedule((prev) => ({
                                ...prev,
                                weekend: { ...prev.weekend, end: value },
                              }))
                            }
                            renderInput={(params) => (
                              <TextField fullWidth {...params} />
                            )}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {daysList.map((day) => (
                        <div className="row mb-3 g-3" key={day}>
                          <div className="col-sm-4 d-flex align-items-center">
                            <strong>{capitalize(day)}:</strong>
                          </div>
                          <div className="col-sm-4">
                            <TimePicker
                              label="Start Time"
                              value={timeSchedule.days[day].start}
                              slotProps={{
                                textField: { fullWidth: true, size: "small" },
                              }}
                              onChange={(value) =>
                                handleDayTimeChange(day, "start", value)
                              }
                              renderInput={(params) => (
                                <TextField fullWidth {...params} />
                              )}
                            />
                          </div>
                          <div className="col-sm-4">
                            <TimePicker
                              label="End Time"
                              value={timeSchedule.days[day].end}
                              slotProps={{
                                textField: { fullWidth: true, size: "small" },
                              }}
                              onChange={(value) =>
                                handleDayTimeChange(day, "end", value)
                              }
                              renderInput={(params) => (
                                <TextField fullWidth {...params} />
                              )}
                            />
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                  {editMode && (
                    <div className="row g-3 mb-3">
                      <div className="col-12">
                        <Box
                          display="flex"
                          alignItems="center"
                          gap={1}
                          sx={{
                            background: "#f8f9fa",
                            border: "1px solid #dee2e6",
                            borderRadius: "6px",
                            padding: "10px 16px",
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: !scheduleStatus ? "bold" : "normal",
                              color: !scheduleStatus ? "primary.main" : "text.secondary",
                            }}
                          >
                            Inactive
                          </Typography>
                          <Switch
                            checked={scheduleStatus}
                            onChange={(e) => setScheduleStatus(e.target.checked)}
                            inputProps={{ "aria-label": "schedule status" }}
                            sx={{
                              "& .MuiSwitch-switchBase.Mui-checked": {
                                color: "#fff",
                              },
                              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                backgroundColor: "#168873",
                              },
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: scheduleStatus ? "bold" : "normal",
                              color: scheduleStatus ? "primary.main" : "text.secondary",
                            }}
                          >
                            Active
                          </Typography>
                        </Box>
                      </div>
                    </div>
                  )}
                  <div className="row g-3 mb-2">
                    <div className="col-sm-6">
                      <TextField
                        label="Special Instructions"
                        placeholder="Enter here..."
                        multiline
                        rows={4}
                        fullWidth
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        variant="outlined"
                      />
                    </div>
                    <div className="col-sm-6">
                      <TextField
                        label="Post Items Received"
                        placeholder="Enter here..."
                        multiline
                        rows={4}
                        fullWidth
                        value={postItems}
                        onChange={(e) => setPostItems(e.target.value)}
                        variant="outlined"
                      />
                    </div>
                  </div>
                </div>
              </LocalizationProvider>
            </div>
            <div className="popupFooter">
              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={btnLoading}
              >
                {btnLoading ? (
                  <Spinner />
                ) : editMode ? (
                  "Update Schedule"
                ) : (
                  "Submit"
                )}
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setAddClientPop(false);
                  setEditMode(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddSchedule;
