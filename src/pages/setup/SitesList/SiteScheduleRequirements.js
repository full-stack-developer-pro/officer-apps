import React from "react";
import { TextField, Checkbox, FormControlLabel } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";

const DAYS_OF_WEEK = [
  { key: "Monday", short: "Mon" },
  { key: "Tuesday", short: "Tue" },
  { key: "Wednesday", short: "Wed" },
  { key: "Thursday", short: "Thu" },
  { key: "Friday", short: "Fri" },
  { key: "Saturday", short: "Sat" },
  { key: "Sunday", short: "Sun" },
];

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const WEEKEND = ["Saturday", "Sunday"];
const ALL_DAYS = DAYS_OF_WEEK.map((d) => d.key);

const createEmptyShift = () => ({
  startTime: "08:00",
  endTime: "16:00",
  officersRequired: 1,
});

const createEmptyRule = () => ({
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  shifts: [createEmptyShift()],
});

const createEmptyPeriod = () => ({
  startDate: dayjs().format("YYYY-MM-DD"),
  endDate: null,
  isOngoing: true,
  rules: [createEmptyRule()],
});

/**
 * Computes duration in minutes between two "HH:mm" strings (supports overnight).
 */
const getShiftMinutes = (startTime, endTime) => {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  let diff = eh * 60 + em - (sh * 60 + sm);
  if (diff <= 0) diff += 24 * 60;
  return diff;
};

const formatMinutes = (mins) => {
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs} hrs` : `${hrs} hrs ${rem} mins`;
};

/**
 * Validates scheduleRequirements before site create/update.
 * Returns an error string or null if valid.
 */
export const validateScheduleRequirements = (requirements = []) => {
  if (!Array.isArray(requirements) || requirements.length === 0) return null;

  for (let pIdx = 0; pIdx < requirements.length; pIdx++) {
    const period = requirements[pIdx];
    const pLabel = `Requirement Period #${pIdx + 1}`;
    if (!period.startDate) {
      return `${pLabel}: Start Date is required.`;
    }
    if (!period.isOngoing && !period.endDate) {
      return `${pLabel}: End Date is required unless marked as Ongoing.`;
    }
    if (
      !period.isOngoing &&
      period.endDate &&
      dayjs(period.endDate).isBefore(dayjs(period.startDate), "day")
    ) {
      return `${pLabel}: End Date cannot be earlier than Start Date.`;
    }
    if (!Array.isArray(period.rules) || period.rules.length === 0) {
      return `${pLabel}: Add at least one day rule.`;
    }
    for (let rIdx = 0; rIdx < period.rules.length; rIdx++) {
      const rule = period.rules[rIdx];
      const rLabel = `${pLabel}, Rule #${rIdx + 1}`;
      if (!Array.isArray(rule.days) || rule.days.length === 0) {
        return `${rLabel}: Select at least one day.`;
      }
      if (!Array.isArray(rule.shifts) || rule.shifts.length === 0) {
        return `${rLabel}: Add at least one shift.`;
      }
      for (let sIdx = 0; sIdx < rule.shifts.length; sIdx++) {
        const shift = rule.shifts[sIdx];
        if (!shift.startTime || !shift.endTime) {
          return `${rLabel}, Shift #${sIdx + 1}: Start Time and End Time are required.`;
        }
        if (!shift.officersRequired || Number(shift.officersRequired) < 1) {
          return `${rLabel}, Shift #${sIdx + 1}: Officers Required must be at least 1.`;
        }
      }
    }
  }
  return null;
};

/**
 * Normalizes API scheduleRequirements for form editing.
 */
export const normalizeScheduleRequirements = (requirements) => {
  if (!Array.isArray(requirements)) return [];
  return requirements.map((period) => ({
    startDate: period?.startDate
      ? dayjs(period.startDate).format("YYYY-MM-DD")
      : null,
    endDate: period?.endDate
      ? dayjs(period.endDate).format("YYYY-MM-DD")
      : null,
    isOngoing: Boolean(period?.isOngoing || !period?.endDate),
    rules: Array.isArray(period?.rules)
      ? period.rules.map((rule) => ({
          days: Array.isArray(rule?.days) ? rule.days : [],
          shifts: Array.isArray(rule?.shifts)
            ? rule.shifts.map((shift) => ({
                startTime: shift?.startTime || "08:00",
                endTime: shift?.endTime || "16:00",
                officersRequired: Number(shift?.officersRequired) || 1,
              }))
            : [createEmptyShift()],
        }))
      : [createEmptyRule()],
  }));
};

const SiteScheduleRequirements = ({ value = [], onChange }) => {
  const requirements = Array.isArray(value) ? value : [];

  const updatePeriod = (pIdx, updater) => {
    const next = requirements.map((p, idx) =>
      idx === pIdx ? { ...p, ...updater(p) } : p,
    );
    onChange(next);
  };

  const handleAddPeriod = () => {
    onChange([...requirements, createEmptyPeriod()]);
  };

  const handleRemovePeriod = (pIdx) => {
    onChange(requirements.filter((_, idx) => idx !== pIdx));
  };

  const handleAddRule = (pIdx) => {
    updatePeriod(pIdx, (p) => ({
      rules: [...(p.rules || []), createEmptyRule()],
    }));
  };

  const handleRemoveRule = (pIdx, rIdx) => {
    updatePeriod(pIdx, (p) => ({
      rules: (p.rules || []).filter((_, idx) => idx !== rIdx),
    }));
  };

  const handleToggleDay = (pIdx, rIdx, dayKey) => {
    updatePeriod(pIdx, (p) => ({
      rules: p.rules.map((r, idx) => {
        if (idx !== rIdx) return r;
        const exists = r.days.includes(dayKey);
        return {
          ...r,
          days: exists
            ? r.days.filter((d) => d !== dayKey)
            : [...r.days, dayKey],
        };
      }),
    }));
  };

  const handleSetDaysPreset = (pIdx, rIdx, days) => {
    updatePeriod(pIdx, (p) => ({
      rules: p.rules.map((r, idx) => (idx === rIdx ? { ...r, days } : r)),
    }));
  };

  const handleAddShift = (pIdx, rIdx) => {
    updatePeriod(pIdx, (p) => ({
      rules: p.rules.map((r, idx) =>
        idx === rIdx
          ? { ...r, shifts: [...(r.shifts || []), createEmptyShift()] }
          : r,
      ),
    }));
  };

  const handleRemoveShift = (pIdx, rIdx, sIdx) => {
    updatePeriod(pIdx, (p) => ({
      rules: p.rules.map((r, idx) =>
        idx === rIdx
          ? { ...r, shifts: r.shifts.filter((_, i) => i !== sIdx) }
          : r,
      ),
    }));
  };

  const handleUpdateShift = (pIdx, rIdx, sIdx, patch) => {
    updatePeriod(pIdx, (p) => ({
      rules: p.rules.map((r, idx) => {
        if (idx !== rIdx) return r;
        return {
          ...r,
          shifts: r.shifts.map((s, i) => (i === sIdx ? { ...s, ...patch } : s)),
        };
      }),
    }));
  };

  const getPeriodSummary = (period) => {
    let weeklyShiftSlots = 0;
    let weeklyOfficerMinutes = 0;
    (period.rules || []).forEach((rule) => {
      const dayCount = (rule.days || []).length;
      (rule.shifts || []).forEach((shift) => {
        const officers = Number(shift.officersRequired) || 0;
        const mins = getShiftMinutes(shift.startTime, shift.endTime);
        weeklyShiftSlots += dayCount * officers;
        weeklyOfficerMinutes += dayCount * officers * mins;
      });
    });
    return {
      weeklyShiftSlots,
      weeklyHoursLabel: formatMinutes(weeklyOfficerMinutes),
    };
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="mt-2">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h6 className="mb-0 fw-bold" style={{ color: "#084e8a" }}>
              <i className="fas fa-calendar-check me-2" />
              Client Schedule Requirements (Optional)
            </h6>
            <small className="text-muted">
              Define required days, shift timings, and officer counts for this site.
            </small>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            style={{ backgroundColor: "#084e8a", borderColor: "#084e8a" }}
            onClick={handleAddPeriod}
          >
            <i className="fas fa-plus me-1" /> Add Requirement Period
          </button>
        </div>

        {requirements.length === 0 ? (
          <div
            className="p-4 text-center rounded border"
            style={{ backgroundColor: "#f8fafc", borderStyle: "dashed" }}
          >
            <i
              className="fas fa-calendar-alt mb-2"
              style={{ fontSize: "24px", color: "#94a3b8" }}
            />
            <p className="mb-1 fw-semibold text-dark" style={{ fontSize: "13.5px" }}>
              No schedule requirements configured yet
            </p>
            <p className="text-muted small mb-0">
              Click <strong>+ Add Requirement Period</strong> to specify shifts and required officers per day.
            </p>
          </div>
        ) : (
          requirements.map((period, pIdx) => {
            const summary = getPeriodSummary(period);
            return (
              <div
                key={pIdx}
                className="p-3 mb-3 rounded border"
                style={{ backgroundColor: "#f8fafc", borderColor: "#cbd5e1" }}
              >
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span
                      className="badge"
                      style={{
                        backgroundColor: "#084e8a",
                        color: "#fff",
                        fontSize: "12px",
                        padding: "5px 10px",
                      }}
                    >
                      Period #{pIdx + 1}
                    </span>
                    <span
                      className="badge"
                      style={{
                        backgroundColor: "#e0f2fe",
                        color: "#0369a1",
                        fontSize: "11.5px",
                        padding: "5px 10px",
                      }}
                    >
                      {summary.weeklyShiftSlots} officer-shifts/wk &bull;{" "}
                      {summary.weeklyHoursLabel}/wk
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleRemovePeriod(pIdx)}
                  >
                    <i className="fas fa-trash-alt me-1" /> Remove Period
                  </button>
                </div>

                {/* Start / End Date Row */}
                <div className="row g-2 align-items-center mb-3 mt-1">
                  <div className="col-12 col-sm-4">
                    <DatePicker
                      label="Start Date*"
                      value={period.startDate ? dayjs(period.startDate) : null}
                      onChange={(newVal) =>
                        updatePeriod(pIdx, () => ({
                          startDate:
                            newVal && newVal.isValid()
                              ? newVal.format("YYYY-MM-DD")
                              : null,
                        }))
                      }
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: { backgroundColor: "#fff" },
                        },
                      }}
                    />
                  </div>
                  <div className="col-12 col-sm-4">
                    <DatePicker
                      label="End Date"
                      disabled={Boolean(period.isOngoing)}
                      value={
                        period.isOngoing || !period.endDate
                          ? null
                          : dayjs(period.endDate)
                      }
                      onChange={(newVal) =>
                        updatePeriod(pIdx, () => ({
                          endDate:
                            newVal && newVal.isValid()
                              ? newVal.format("YYYY-MM-DD")
                              : null,
                        }))
                      }
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: {
                            backgroundColor: period.isOngoing
                              ? "#f1f5f9"
                              : "#fff",
                          },
                        },
                      }}
                    />
                  </div>
                  <div className="col-12 col-sm-4">
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={Boolean(period.isOngoing)}
                          onChange={(e) =>
                            updatePeriod(pIdx, () => ({
                              isOngoing: e.target.checked,
                              endDate: e.target.checked ? null : period.endDate,
                            }))
                          }
                        />
                      }
                      label={
                        <span style={{ fontSize: "13px", fontWeight: 500 }}>
                          Ongoing (No End Date)
                        </span>
                      }
                    />
                  </div>
                </div>

                {/* Day Rules */}
                {(period.rules || []).map((rule, rIdx) => (
                  <div
                    key={rIdx}
                    className="p-3 mb-2 rounded bg-white border"
                    style={{ borderColor: "#e2e8f0" }}
                  >
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                      <span
                        className="fw-bold small text-uppercase"
                        style={{ color: "#084e8a" }}
                      >
                        Day Rule #{rIdx + 1}
                      </span>
                      <div className="d-flex align-items-center flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          style={{ fontSize: "11px", padding: "3px 9px", borderRadius: "6px" }}
                          onClick={() =>
                            handleSetDaysPreset(pIdx, rIdx, WEEKDAYS)
                          }
                        >
                          Mon–Fri
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          style={{ fontSize: "11px", padding: "3px 9px", borderRadius: "6px" }}
                          onClick={() =>
                            handleSetDaysPreset(pIdx, rIdx, WEEKEND)
                          }
                        >
                          Sat–Sun
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          style={{ fontSize: "11px", padding: "3px 9px", borderRadius: "6px" }}
                          onClick={() =>
                            handleSetDaysPreset(pIdx, rIdx, ALL_DAYS)
                          }
                        >
                          All Days
                        </button>
                        {(period.rules || []).length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger ms-1"
                            style={{ fontSize: "11px", padding: "3px 9px", borderRadius: "6px" }}
                            onClick={() => handleRemoveRule(pIdx, rIdx)}
                          >
                            Remove Rule
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Day Pills */}
                    <div className="d-flex flex-wrap gap-1 mb-3">
                      {DAYS_OF_WEEK.map((d) => {
                        const active = (rule.days || []).includes(d.key);
                        return (
                          <button
                            key={d.key}
                            type="button"
                            onClick={() => handleToggleDay(pIdx, rIdx, d.key)}
                            className="btn btn-sm"
                            style={{
                              fontSize: "12px",
                              fontWeight: 600,
                              padding: "4px 10px",
                              borderRadius: "16px",
                              backgroundColor: active ? "#084e8a" : "#f1f5f9",
                              color: active ? "#ffffff" : "#475569",
                              border: active
                                ? "1px solid #084e8a"
                                : "1px solid #cbd5e1",
                            }}
                          >
                            {d.short}
                          </button>
                        );
                      })}
                    </div>

                    {/* Shifts inside Rule */}
                    {(rule.shifts || []).map((shift, sIdx) => {
                      const shiftMins = getShiftMinutes(
                        shift.startTime,
                        shift.endTime,
                      );
                      return (
                        <div
                          key={sIdx}
                          className="row g-2 align-items-center mb-2 p-2 rounded"
                          style={{ backgroundColor: "#f8fafc" }}
                        >
                          <div className="col-6 col-sm-4">
                            <TimePicker
                              label="Start Time"
                              value={
                                shift.startTime
                                  ? dayjs(`2024-01-01T${shift.startTime}`)
                                  : null
                              }
                              onChange={(newVal) =>
                                handleUpdateShift(pIdx, rIdx, sIdx, {
                                  startTime:
                                    newVal && newVal.isValid()
                                      ? newVal.format("HH:mm")
                                      : "",
                                })
                              }
                              slotProps={{
                                textField: {
                                  size: "small",
                                  fullWidth: true,
                                  sx: { backgroundColor: "#fff" },
                                },
                              }}
                            />
                          </div>
                          <div className="col-6 col-sm-4">
                            <TimePicker
                              label="End Time"
                              value={
                                shift.endTime
                                  ? dayjs(`2024-01-01T${shift.endTime}`)
                                  : null
                              }
                              onChange={(newVal) =>
                                handleUpdateShift(pIdx, rIdx, sIdx, {
                                  endTime:
                                    newVal && newVal.isValid()
                                      ? newVal.format("HH:mm")
                                      : "",
                                })
                              }
                              slotProps={{
                                textField: {
                                  size: "small",
                                  fullWidth: true,
                                  sx: { backgroundColor: "#fff" },
                                },
                              }}
                            />
                          </div>
                          <div
                            className={
                              (rule.shifts || []).length > 1
                                ? "col-9 col-sm-3"
                                : "col-12 col-sm-4"
                            }
                          >
                            <TextField
                              label="Officers Needed"
                              type="number"
                              size="small"
                              fullWidth
                              inputProps={{ min: 1 }}
                              value={shift.officersRequired}
                              onChange={(e) =>
                                handleUpdateShift(pIdx, rIdx, sIdx, {
                                  officersRequired: Math.max(
                                    1,
                                    parseInt(e.target.value, 10) || 1,
                                  ),
                                })
                              }
                              sx={{ backgroundColor: "#fff" }}
                            />
                          </div>
                          {(rule.shifts || []).length > 1 && (
                            <div className="col-3 col-sm-1 text-end">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                title="Remove Shift"
                                onClick={() =>
                                  handleRemoveShift(pIdx, rIdx, sIdx)
                                }
                              >
                                <i className="fas fa-times" />
                              </button>
                            </div>
                          )}
                          {shiftMins > 0 && (
                            <div className="col-12">
                              <small
                                className="text-muted"
                                style={{ fontSize: "11px" }}
                              >
                                Shift length: {formatMinutes(shiftMins)} &times;{" "}
                                {shift.officersRequired || 1} officer(s) ={" "}
                                <strong>
                                  {formatMinutes(
                                    shiftMins *
                                      (Number(shift.officersRequired) || 1),
                                  )}
                                </strong>{" "}
                                per matching day
                              </small>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary mt-1"
                      style={{ fontSize: "12px" }}
                      onClick={() => handleAddShift(pIdx, rIdx)}
                    >
                      <i className="fas fa-plus me-1" /> Add Shift
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary mt-1"
                  style={{ fontSize: "12px" }}
                  onClick={() => handleAddRule(pIdx)}
                >
                  <i className="fas fa-plus me-1" /> Add Another Day Rule
                </button>
              </div>
            );
          })
        )}
      </div>
    </LocalizationProvider>
  );
};

export default SiteScheduleRequirements;
