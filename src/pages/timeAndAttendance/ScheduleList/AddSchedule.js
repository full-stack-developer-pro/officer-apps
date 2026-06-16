import React, { useState, useEffect } from "react";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { DatePicker, TimePicker } from "@mui/x-date-pickers";
import {
  TextField,
  FormControlLabel,
  Checkbox,
  Typography,
  Autocomplete,
} from "@mui/material";
import dayjs from "dayjs";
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
  const getAllOfficers = () => {
    DataService.getOfficers()
      .then((data) => {
        setOfficers(data?.data?.data || []);
      })
      .catch((error) => {
        toast.error("Failed to fetch Officers Details");
        console.error("Failed to fetch officers details", error);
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
        setStartDate(scheduleData.from ? dayjs(scheduleData.from) : null);
        setEndDate(scheduleData.to ? dayjs(scheduleData.to) : null);
        setSpecialInstructions(scheduleData.instruction || "");
        setPostItems(scheduleData.postItem || "");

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
    if (editMode && sites.length > 0 && scheduleData?.siteId?._id) {
      setSelectedOption(scheduleData.siteId._id);
    }
  }, [sites, editMode, scheduleData]);

  useEffect(() => {
    if (editMode && allClients.length > 0 && scheduleData?.clientId) {
      setSelectedClient(scheduleData.clientId);
      getSitesById(scheduleData.clientId);
    }
  }, [allClients, editMode, scheduleData]);

  useEffect(() => {
    if (editMode && officers.length > 0 && scheduleData?.officerId?._id) {
      setSelectedOfficers(scheduleData.officerId._id);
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
                        renderOption={(props, option) => (
                          <div
                            {...props}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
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
