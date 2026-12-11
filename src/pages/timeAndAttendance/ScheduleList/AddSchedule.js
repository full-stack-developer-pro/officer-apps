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
  const [scheduleStatus, setScheduleStatus] = useState(true);
  const [siteCoverage, setSiteCoverage] = useState(null);
  const [siteCoverageLoading, setSiteCoverageLoading] = useState(false);
  const [showCoveragePanel, setShowCoveragePanel] = useState(true);
  const [officerWorkload, setOfficerWorkload] = useState(null);
  const [officerWorkloadLoading, setOfficerWorkloadLoading] = useState(false);
  const [showOfficerWorkloadPanel, setShowOfficerWorkloadPanel] = useState(true);
  const navigate = useNavigate();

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
    }
  }, [cachedOfficers]);

  const getAllOfficers = () => {
    fetchOfficers().then((data) => {
      const list = data || [];
      setOfficers(list);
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

  useEffect(() => {
    let active = true;
    if (!selectedOption) {
      setSiteCoverage(null);
      setSiteCoverageLoading(false);
      return;
    }

    const params = {};
    if (startDate && dayjs(startDate).isValid()) {
      params.startDate = dayjs(startDate).format("YYYY-MM-DD");
    }
    if (endDate && dayjs(endDate).isValid()) {
      params.endDate = dayjs(endDate).format("YYYY-MM-DD");
    }

    setSiteCoverageLoading(true);
    DataService.getSiteScheduleCoverage(selectedOption, params)
      .then((res) => {
        if (!active) return;
        setSiteCoverage(res?.data?.data || null);
      })
      .catch(() => {
        if (active) setSiteCoverage(null);
      })
      .finally(() => {
        if (active) setSiteCoverageLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedOption, startDate, endDate]);

  useEffect(() => {
    let active = true;
    if (!selectedOfficers) {
      setOfficerWorkload(null);
      setOfficerWorkloadLoading(false);
      return;
    }

    const params = {};
    if (startDate && dayjs(startDate).isValid()) {
      params.startDate = dayjs(startDate).format("YYYY-MM-DD");
    }
    if (endDate && dayjs(endDate).isValid()) {
      params.endDate = dayjs(endDate).format("YYYY-MM-DD");
    }

    setOfficerWorkloadLoading(true);
    DataService.getOfficerCurrentWeekAvailability(selectedOfficers, params)
      .then((res) => {
        if (!active) return;
        setOfficerWorkload(res?.data?.data || null);
      })
      .catch(() => {
        if (active) setOfficerWorkload(null);
      })
      .finally(() => {
        if (active) setOfficerWorkloadLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedOfficers, startDate, endDate]);

  const formatHHmmToAMPM = (hhmm) => {
    if (!hhmm) return "";
    const parsed = moment(hhmm, "HH:mm");
    return parsed.isValid() ? parsed.format("h:mm A") : hhmm;
  };

  const formatDaysSummary = (days = []) => {
    if (!Array.isArray(days) || days.length === 0) return "";
    if (days.length === 7) return "All Days (Mon – Sun)";
    const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const weekend = ["Saturday", "Sunday"];
    if (
      days.length === 5 &&
      weekdays.every((d) => days.includes(d))
    ) {
      return "Mon – Fri";
    }
    if (days.length === 2 && weekend.every((d) => days.includes(d))) {
      return "Sat – Sun";
    }
    return days.map((d) => d.slice(0, 3)).join(", ");
  };

  const handleApplyCoverageSlot = (ruleItem) => {
    if (!ruleItem?.startTime || !ruleItem?.endTime) return;
    const startVal = dayjs(`2024-01-01T${ruleItem.startTime}`);
    const endVal = dayjs(`2024-01-01T${ruleItem.endTime}`);

    if (!startDate) {
      const targetStart =
        ruleItem.periodStartDate || siteCoverage?.range?.startDate;
      if (targetStart) setStartDate(dayjs(targetStart));
    }
    if (!endDate) {
      if (!ruleItem.isOngoing && ruleItem.periodEndDate) {
        setEndDate(dayjs(ruleItem.periodEndDate));
      } else if (siteCoverage?.range?.endDate) {
        setEndDate(dayjs(siteCoverage.range.endDate));
      }
    }

    const ruleDays = Array.isArray(ruleItem.days) ? ruleItem.days : [];
    const ruleDaysLower = new Set(ruleDays.map((d) => d.toLowerCase()));

    if (ruleDays.length === 7) {
      setSameForAllDays(true);
      setSameForWeekdays(false);
      setTimeSchedule((prev) => ({
        ...prev,
        all: { start: startVal, end: endVal },
      }));
    } else {
      setSameForAllDays(false);
      setSameForWeekdays(false);
      const updatedDays = {};
      daysList.forEach((dayKey) => {
        updatedDays[dayKey] = ruleDaysLower.has(dayKey)
          ? { start: startVal, end: endVal }
          : { start: null, end: null };
      });
      setTimeSchedule((prev) => ({
        ...prev,
        days: updatedDays,
      }));
    }

    toast.info(
      `Applied ${formatDaysSummary(ruleDays)} (${formatHHmmToAMPM(ruleItem.startTime)} – ${formatHHmmToAMPM(ruleItem.endTime)})`,
    );
  };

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
                        options={(officers || []).filter(
                          (o) =>
                            o?.isActive !== false ||
                            (editMode && o?._id === selectedOfficers),
                        )}
                        getOptionLabel={(option) => `${option?.firstName || ""} ${option?.lastName || ""}`.trim()}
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
                        renderOption={(props, option) => (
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
                                {`${option?.firstName || ""} ${option?.lastName || ""}`.trim()}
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
                          </div>
                        )}
                        renderInput={(params) => {
                          const selected = officers?.find(
                            (o) => o._id === selectedOfficers,
                          );

                          return (
                            <TextField
                              {...params}
                              label="Select Officer*"
                              variant="outlined"
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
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
                    </div>
                  </div>

                  {/* Site Schedule Requirements & Coverage */}
                  {selectedOption && (
                    <div
                      className="p-3 mb-3 rounded border"
                      style={{ backgroundColor: "#f8fafc", borderColor: "#cbd5e1" }}
                    >
                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <div>
                          <span
                            className="fw-bold"
                            style={{ color: "#084e8a", fontSize: "13.5px" }}
                          >
                            <i className="fas fa-calendar-check me-2" />
                            Site Schedule Requirements
                          </span>
                          {siteCoverage?.range?.startDate && siteCoverage?.range?.endDate && (
                            <span className="text-muted ms-2" style={{ fontSize: "11.5px" }}>
                              ({moment(siteCoverage.range.startDate).format("MMM D")} –{" "}
                              {moment(siteCoverage.range.endDate).format("MMM D, YYYY")})
                            </span>
                          )}
                        </div>

                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          {siteCoverage && (siteCoverage.dailyCoverage?.length || 0) > 0 && (
                            <>
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: "#e0f2fe",
                                  color: "#0369a1",
                                  fontSize: "11px",
                                }}
                              >
                                Req: {siteCoverage.totals?.totalRequiredSlots || 0}
                              </span>
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: "#dcfce7",
                                  color: "#15803d",
                                  fontSize: "11px",
                                }}
                              >
                                Assigned: {siteCoverage.totals?.totalAssignedSlots || 0}
                              </span>
                              <span
                                className="badge"
                                style={{
                                  backgroundColor:
                                    (siteCoverage.totals?.totalLeftSlots || 0) > 0
                                      ? "#fee2e2"
                                      : "#dcfce7",
                                  color:
                                    (siteCoverage.totals?.totalLeftSlots || 0) > 0
                                      ? "#b91c1c"
                                      : "#15803d",
                                  fontSize: "11px",
                                }}
                              >
                                {(siteCoverage.totals?.totalLeftSlots || 0) > 0
                                  ? `${siteCoverage.totals.totalLeftSlots} officer-shift(s) left`
                                  : "Fully Covered"}
                              </span>
                            </>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-link p-0 text-decoration-none"
                            style={{ fontSize: "11.5px", color: "#084e8a" }}
                            onClick={() => setShowCoveragePanel((prev) => !prev)}
                          >
                            {showCoveragePanel ? "Hide" : "Show"}
                          </button>
                        </div>
                      </div>

                      {showCoveragePanel && (
                        <div className="mt-2">
                          {siteCoverageLoading ? (
                            <div className="text-center py-2 text-muted small">
                              <Spinner size="sm" /> Checking site requirements...
                            </div>
                          ) : !siteCoverage || (siteCoverage.ruleCoverage?.length || 0) === 0 ? (
                            <p className="text-muted small mb-0 mt-1">
                              No schedule requirements configured for this site in the selected date range.
                            </p>
                          ) : (
                            <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                              {siteCoverage.ruleCoverage.map((ruleItem, idx) => (
                                <div
                                  key={`${ruleItem.startTime}-${ruleItem.endTime}-${idx}`}
                                  className="p-2 mb-1 rounded bg-white border d-flex justify-content-between align-items-center flex-wrap gap-2"
                                  style={{ fontSize: "12px" }}
                                >
                                  <div>
                                    <div className="fw-semibold text-dark">
                                      {formatDaysSummary(ruleItem.days)} &bull;{" "}
                                      <span style={{ color: "#084e8a" }}>
                                        {formatHHmmToAMPM(ruleItem.startTime)} –{" "}
                                        {formatHHmmToAMPM(ruleItem.endTime)}
                                      </span>
                                    </div>
                                    <div className="text-muted" style={{ fontSize: "11px" }}>
                                      Required: <strong>{ruleItem.required}</strong> &bull; Assigned:{" "}
                                      <strong>
                                        {ruleItem.minAssigned === ruleItem.maxAssigned
                                          ? ruleItem.maxAssigned
                                          : `${ruleItem.minAssigned}–${ruleItem.maxAssigned}`}
                                      </strong>
                                      {ruleItem.assignedOfficers?.length > 0 && (
                                        <span className="ms-1">
                                          ({ruleItem.assignedOfficers.map((o) => o.name).join(", ")})
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="d-flex align-items-center gap-2">
                                    <span
                                      className="badge"
                                      style={{
                                        backgroundColor:
                                          ruleItem.left > 0 ? "#fef3c7" : "#dcfce7",
                                        color: ruleItem.left > 0 ? "#b45309" : "#15803d",
                                        fontSize: "11px",
                                        fontWeight: 700,
                                        padding: "4px 8px",
                                      }}
                                    >
                                      {ruleItem.left > 0
                                        ? `${ruleItem.left} ${ruleItem.left === 1 ? "officer" : "officers"} left`
                                        : "Covered"}
                                    </span>
                                    {ruleItem.left > 0 && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-outline-primary py-0 px-2"
                                        style={{ fontSize: "11px" }}
                                        onClick={() => handleApplyCoverageSlot(ruleItem)}
                                      >
                                        Use Shift
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Officer Workload & Week-by-Week Overview */}
                  {selectedOfficers && (
                    <div
                      className="p-3 mb-3 rounded border"
                      style={{ backgroundColor: "#f8fafc", borderColor: "#cbd5e1" }}
                    >
                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <div>
                          <span
                            className="fw-bold"
                            style={{ color: "#084e8a", fontSize: "13.5px" }}
                          >
                            <i className="fas fa-user-clock me-2" />
                            Officer Working Records &amp; Weekly Overview
                          </span>
                          {officerWorkload?.week?.start && officerWorkload?.week?.end && (
                            <span className="text-muted ms-2" style={{ fontSize: "11.5px" }}>
                              ({moment(officerWorkload.week.start).format("MMM D")} –{" "}
                              {moment(officerWorkload.week.end).format("MMM D, YYYY")})
                            </span>
                          )}
                        </div>

                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          {officerWorkload && (
                            <>
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: "#dcfce7",
                                  color: "#15803d",
                                  fontSize: "11px",
                                }}
                              >
                                Worked: {officerWorkload.attended?.hours || "0 hours 0 minutes"}
                              </span>
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: "#e0f2fe",
                                  color: "#0369a1",
                                  fontSize: "11px",
                                }}
                              >
                                Scheduled: {officerWorkload.scheduled?.hours || "0 hours 0 minutes"}
                              </span>
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: "#0f172a",
                                  color: "#ffffff",
                                  fontSize: "11px",
                                }}
                              >
                                Total: {officerWorkload.combinedHours || "0 hours 0 minutes"}
                              </span>
                            </>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-link p-0 text-decoration-none"
                            style={{ fontSize: "11.5px", color: "#084e8a" }}
                            onClick={() => setShowOfficerWorkloadPanel((prev) => !prev)}
                          >
                            {showOfficerWorkloadPanel ? "Hide" : "Show"}
                          </button>
                        </div>
                      </div>

                      {showOfficerWorkloadPanel && (
                        <div className="mt-2">
                          {officerWorkloadLoading ? (
                            <div className="text-center py-2 text-muted small">
                              <Spinner size="sm" /> Loading officer working records...
                            </div>
                          ) : !officerWorkload?.weeklyBreakdown?.length ? (
                            <p className="text-muted small mb-0 mt-1">
                              No working or scheduled records found for this officer in the selected range.
                            </p>
                          ) : (
                            <div style={{ maxHeight: "220px", overflowY: "auto" }}>
                              {officerWorkload.weeklyBreakdown.map((wk, wIdx) => {
                                const wkAttended = wk.attended?.shifts || [];
                                const wkScheduled = wk.scheduled?.shifts || [];
                                const totalDec = wk.combinedDecimalHours || 0;
                                const wkBadgeBg =
                                  totalDec >= 40
                                    ? "#fee2e2"
                                    : totalDec >= 32
                                      ? "#fef3c7"
                                      : "#dcfce7";
                                const wkBadgeColor =
                                  totalDec >= 40
                                    ? "#b91c1c"
                                    : totalDec >= 32
                                      ? "#b45309"
                                      : "#15803d";

                                return (
                                  <div
                                    key={wIdx}
                                    className="p-2 mb-2 rounded bg-white border"
                                    style={{ fontSize: "12px" }}
                                  >
                                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-1">
                                      <strong style={{ color: "#0f172a" }}>
                                        Week {wIdx + 1}: {wk.label}
                                      </strong>
                                      <span
                                        className="badge"
                                        style={{
                                          backgroundColor: wkBadgeBg,
                                          color: wkBadgeColor,
                                          fontSize: "11px",
                                          fontWeight: 700,
                                          padding: "4px 8px",
                                        }}
                                      >
                                        {wk.combinedHours}
                                        {wk.isOvertime ? " (40h+)" : ""}
                                      </span>
                                    </div>

                                    {wkAttended.length === 0 && wkScheduled.length === 0 ? (
                                      <div className="text-muted" style={{ fontSize: "11px" }}>
                                        No worked or scheduled shifts in this week.
                                      </div>
                                    ) : (
                                      <div className="d-flex flex-column gap-1 mt-1">
                                        {wkAttended.map((sh, sIdx) => (
                                          <div
                                            key={`att-${sIdx}`}
                                            className="d-flex justify-content-between align-items-center px-2 py-1 rounded"
                                            style={{
                                              backgroundColor:
                                                sh.status === "in-progress"
                                                  ? "#f0fdfa"
                                                  : "#f0fdf4",
                                              fontSize: "11px",
                                            }}
                                          >
                                            <span>
                                              <strong
                                                style={{
                                                  color:
                                                    sh.status === "in-progress"
                                                      ? "#0f766e"
                                                      : "#15803d",
                                                }}
                                              >
                                                {sh.status === "in-progress"
                                                  ? "Current Shift"
                                                  : "Worked"}
                                              </strong>{" "}
                                              &bull; {sh.site?.name || "Site N/A"} &bull;{" "}
                                              {moment
                                                .parseZone(sh.startDateTime)
                                                .format("ddd, MMM D · h:mm A")}{" "}
                                              –{" "}
                                              {moment
                                                .parseZone(sh.endDateTime)
                                                .format("h:mm A")}
                                            </span>
                                            <strong style={{ color: "#15803d" }}>
                                              {sh.hours}
                                            </strong>
                                          </div>
                                        ))}
                                        {wkScheduled.map((sh, sIdx) => (
                                          <div
                                            key={`sch-${sIdx}`}
                                            className="d-flex justify-content-between align-items-center px-2 py-1 rounded"
                                            style={{
                                              backgroundColor: "#eff6ff",
                                              fontSize: "11px",
                                            }}
                                          >
                                            <span>
                                              <strong style={{ color: "#084e8a" }}>
                                                Scheduled
                                              </strong>{" "}
                                              &bull; {sh.site?.name || "Site N/A"} &bull;{" "}
                                              {moment
                                                .parseZone(sh.startDateTime)
                                                .format("ddd, MMM D · h:mm A")}{" "}
                                              –{" "}
                                              {moment
                                                .parseZone(sh.endDateTime)
                                                .format("h:mm A")}
                                            </span>
                                            <strong style={{ color: "#084e8a" }}>
                                              {sh.hours}
                                            </strong>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <h6>Schedule Shift</h6>

                  <div className="row g-3 mb-2">
                    <div className="col-sm-6">
                      <DatePicker
                        label="Start Date"
                        value={startDate}
                        onChange={(val) => setStartDate(val)}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                          },
                          popper: {
                            sx: {
                              zIndex: 100000020,
                            },
                          },
                        }}
                      />
                    </div>
                    <div className="col-sm-6">
                      <DatePicker
                        label="End Date"
                        value={endDate}
                        onChange={(val) => setEndDate(val)}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            size: "small",
                          },
                          popper: {
                            sx: {
                              zIndex: 100000020,
                            },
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
