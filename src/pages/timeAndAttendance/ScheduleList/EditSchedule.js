import React, { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import { LocalizationProvider, TimePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { TextField, FormControlLabel, Checkbox, Button } from "@mui/material";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

const EditSchedule = ({ show, onClose, slot, schedule, onSaveSuccess }) => {
  const [start, setStart] = useState(
    slot?.startDateTime ? dayjs(slot.startDateTime) : null
  );
  const [end, setEnd] = useState(
    slot?.endDateTime ? dayjs(slot.endDateTime) : null
  );
  const [applyToWeekday, setApplyToWeekday] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setStart(
      slot?.startDateTime ? dayjs(slot.startDateTime.replace(/Z$/, "")) : null
    );
    setEnd(
      slot?.endDateTime ? dayjs(slot.endDateTime.replace(/Z$/, "")) : null
    );
    setApplyToWeekday(false);
  }, [slot]);

  if (!slot) return null;

  const getWeekdayFromDate = (dateStr) => {
    return dayjs(dateStr).format("dddd");
  };

  //   const handleSave = async () => {
  //     if (!start || !end)
  //       return toast.error("Please provide start and end times.");
  //     const newStartISO = dayjs(start).toISOString();
  //     const newEndISO = dayjs(end).toISOString();

  //     let slotUpdates = [];

  //     if (applyToWeekday && schedule?.dates?.length) {
  //       const targetDay = getWeekdayFromDate(slot.date).toLowerCase();
  //       const matching = schedule.dates.filter(
  //         (d) => d.day.toLowerCase() === targetDay
  //       );
  //       slotUpdates = matching.map((d) => ({
  //         slotId: d._id,
  //         date: d.date,
  //         day: d.day,
  //         startDateTime: dayjs(d.date)
  //           .hour(dayjs(start).hour())
  //           .minute(dayjs(start).minute())
  //           .second(0)
  //           .toISOString(),
  //         endDateTime: dayjs(d.date)
  //           .hour(dayjs(end).hour())
  //           .minute(dayjs(end).minute())
  //           .second(0)
  //           .toISOString(),
  //       }));
  //     } else {
  //       slotUpdates = [
  //         {
  //           slotId: slot._id,
  //           date: slot.date,
  //           day: slot.day || getWeekdayFromDate(slot.date),
  //           startDateTime: newStartISO,
  //           endDateTime: newEndISO,
  //         },
  //       ];
  //     }

  //     setLoading(true);
  //     try {
  //       await DataService.updateScheduleSlots({ slotUpdates });
  //       toast.success("Slot(s) updated successfully");
  //       onSaveSuccess();
  //       onClose();
  //     } catch (err) {
  //       console.error(err);
  //       toast.error("Failed to update slot(s)");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  const toLocalISOString = (date, time) => {
    if (!date || !time) return null;
    const d = new Date(date);
    d.setHours(time.hour(), time.minute(), 0, 0);
    // manually build ISO string in YYYY-MM-DDTHH:mm:ssZ format
    const pad = (n) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
      d.getDate()
    )}T${pad(d.getHours())}:${pad(d.getMinutes())}:00.000Z`;
  };
  const handleSave = async () => {
    if (!start || !end)
      return toast.error("Please provide start and end times.");

    let slotUpdates = [];

    if (applyToWeekday && schedule?.dates?.length) {
      const targetDay = dayjs(slot.date).format("dddd").toLowerCase();

      slotUpdates = schedule.dates
        .filter((d) => d.day.toLowerCase() === targetDay)
        .map((d) => ({
          slotId: d._id,
          date: d.date,
          day: d.day,
          startDateTime: toLocalISOString(d.date, start),
          endDateTime: toLocalISOString(d.date, end),
        }));
    } else {
      slotUpdates = [
        {
          slotId: slot._id,
          date: slot.date,
          day: slot.day,
          startDateTime: toLocalISOString(slot.date, start),
          endDateTime: toLocalISOString(slot.date, end),
        },
      ];
    }

    setLoading(true);
    try {
      await DataService.updateSchedule(schedule._id, { slotUpdates });
      toast.success("Slot(s) updated successfully");
      onSaveSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update slot(s)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered style={{ zIndex: 100000005 }}>
      <Modal.Header closeButton>
        <h5 className="mb-0">
          Edit Slot — {getWeekdayFromDate(slot.date)} (
          {dayjs(slot.date).format("MMM D, YYYY")})
        </h5>
      </Modal.Header>
      <Modal.Body style={{ paddingBottom: "5px" }}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <div className="row g-3 mb-2">
            <div className="col-sm-6 mt-1">
              <label>Start Time</label>
              <TimePicker
                value={start}
                onChange={(v) => setStart(v)}
                renderInput={(params) => <TextField fullWidth {...params} />}
                slotProps={{ textField: { size: "small", fullWidth: true } }}
              />
            </div>
            <div className="col-sm-6 mt-1">
              <label>End Time</label>
              <TimePicker
                value={end}
                onChange={(v) => setEnd(v)}
                renderInput={(params) => <TextField fullWidth {...params} />}
                slotProps={{ textField: { size: "small", fullWidth: true } }}
              />
            </div>
          </div>
          <FormControlLabel
            control={
              <Checkbox
                checked={applyToWeekday}
                onChange={(e) => setApplyToWeekday(e.target.checked)}
              />
            }
            label="Apply this time to all same weekdays in this schedule"
          />
        </LocalizationProvider>
      </Modal.Body>
      <Modal.Footer>
        <div className="d-flex gap-3 justify-content-center w-100">
          <button
            className="btn btn-danger"
            style={{ background: "#084E8A", borderColor: "#084E8A" }}
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save"}
          </button>
          <button className="btn btn-danger" onClick={onClose}>
            Cancel
          </button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default EditSchedule;
