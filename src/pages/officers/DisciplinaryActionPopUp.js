import React, { useState, useEffect, useRef } from "react";
import DataService from "../../services/data.service";
import { useOfficerContext } from "../../context/OfficerContext";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import SignatureCanvas from "react-signature-canvas";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  FormControlLabel,
  Checkbox,
  FormControl,
  Autocomplete,
  Paper,
} from "@mui/material";

const DisciplinaryActionPopUp = ({
  setShowPopUp,
  selectedAction,
  fetchActions,
}) => {
  const [formData, setFormData] = useState({
    officerId: "",
    employeeName: "",
    position: "",
    hireDate: "",
    incidentDate: "",
    reportDate: "",
    supervisorName: "",
    violations: [],
    otherViolation: "",
    offenseLevel: [],
    disciplinaryAction: {
      actions: [],
      suspensionDays: "",
    },
    description: "",
    siteId: "",
  });

  const [officers, setOfficers] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    DataService.getSites({ isActive: true }).then((res) => {
      setSites(res?.data?.data || []);
    });
  }, []);

  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  useEffect(() => {
    const processOfficers = (officerList) => {
      setOfficers(officerList);

      if (selectedAction) {
        const initialOfficerId =
          selectedAction.officerId?._id ||
          selectedAction.officerId ||
          selectedAction.employeeId?._id ||
          selectedAction.employeeId ||
          "";

        let matchedId = initialOfficerId;
        if (
          !matchedId &&
          selectedAction.employeeName &&
          officerList.length > 0
        ) {
          const match = officerList.find(
            (o) =>
              `${o.firstName} ${o.lastName}`.toLowerCase() ===
              selectedAction.employeeName.toLowerCase()
          );
          if (match) matchedId = match._id;
        }

        setFormData({
          ...selectedAction,
          officerId: matchedId,
          position:
            selectedAction.position ||
            selectedAction.positionPost ||
            selectedAction.role ||
            "",
          incidentDate: (
            selectedAction.incidentDate ||
            selectedAction.dateOfIncident ||
            ""
          ).split("T")[0],
          reportDate: (
            selectedAction.reportDate ||
            selectedAction.dateOfReport ||
            ""
          ).split("T")[0],
          hireDate: (selectedAction.hireDate || "").split("T")[0],
          violations:
            selectedAction.violations || selectedAction.violationTypes || [],
          disciplinaryAction: selectedAction.disciplinaryAction || {
            actions: selectedAction.actionTaken || [],
            suspensionDays: selectedAction.suspensionDays || "",
          },
          siteId: selectedAction.siteId?._id || selectedAction.siteId || "",
          offenseLevel: Array.isArray(selectedAction.offenseLevel)
            ? selectedAction.offenseLevel
            : selectedAction.offenseLevel
              ? [selectedAction.offenseLevel]
              : [],
        });
      }
    };

    if (cachedOfficers && cachedOfficers.length > 0) {
      processOfficers(cachedOfficers);
    } else {
      fetchOfficers().then((officerList) => {
        processOfficers(officerList || []);
      });
    }
  }, [cachedOfficers, fetchOfficers, selectedAction]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      if (name === "violation") {
        setFormData((prev) => ({
          ...prev,
          violations: checked
            ? [...prev.violations, value]
            : prev.violations.filter((item) => item !== value),
        }));
      } else if (name === "offense") {
        setFormData((prev) => ({
          ...prev,
          offenseLevel: checked ? [value] : [],
        }));
      } else if (name === "action") {
        setFormData((prev) => ({
          ...prev,
          disciplinaryAction: {
            ...prev.disciplinaryAction,
            actions: checked
              ? [...prev.disciplinaryAction.actions, value]
              : prev.disciplinaryAction.actions.filter(
                (item) => item !== value,
              ),
          },
        }));
      }
    } else if (name === "suspensionDays") {
      setFormData((prev) => ({
        ...prev,
        disciplinaryAction: {
          ...prev.disciplinaryAction,
          suspensionDays: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const sigRef = useRef();

  const handleOfficerChange = (event, newValue) => {
    setFormData((prev) => ({
      ...prev,
      officerId: newValue ? newValue._id : "",
      employeeName: newValue
        ? `${newValue.firstName} ${newValue.lastName}`
        : "",
      position: newValue ? newValue.position || newValue.role || "" : "",
      hireDate: newValue?.hireDate ? newValue.hireDate.split("T")[0] : "",
      // supervisorName: newValue?.organizationId?.firstName || "",
      siteId:
        newValue?.assignSiteIds?.[0]?._id ||
        newValue?.assignSiteIds?.[0] ||
        prev.siteId,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = { ...formData };

    if (!data.officerId) {
      delete data.officerId;
    }

    if (!data.siteId) {
      delete data.siteId;
    }

    if (sigRef.current && !sigRef.current.isEmpty()) {
      data.supervisorSignature = {
        name: sigRef.current.getCanvas().toDataURL("image/png"),
        date: new Date().toISOString(),
      };
    }

    if (selectedAction) {
      const originalLevel = Array.isArray(selectedAction.offenseLevel)
        ? selectedAction.offenseLevel
        : selectedAction.offenseLevel
          ? [selectedAction.offenseLevel]
          : [];
      const currentLevel = Array.isArray(formData.offenseLevel)
        ? formData.offenseLevel
        : formData.offenseLevel
          ? [formData.offenseLevel]
          : [];

      const isChanged =
        originalLevel.length !== currentLevel.length ||
        !originalLevel.every((val) => currentLevel.includes(val));

      if (isChanged) {
        data.employeeSignature = null;
      }
    }

    const apiCall = selectedAction
      ? DataService.updateDisciplinaryAction(selectedAction._id, data)
      : DataService.addDisciplinaryAction(data);

    setLoading(true);
    apiCall
      .then(() => {
        toast.success(
          selectedAction
            ? "Report updated successfully"
            : "Report created successfully",
        );
        fetchActions();
        setShowPopUp(false);
      })
      .catch((err) => {
        console.error("Error saving report", err);
        toast.error(err?.response?.data?.message || "Error saving report");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const violations = [
    "No Call / No Show",
    "Tardiness",
    "Abandoning Post",
    "Sleeping on Duty",
    "Failure to Follow Post Orders",
    "Insubordination",
    "Poor Job Performance",
    "Unprofessional Conduct",
    "Uniform Violation",
    "Intoxicated / Drugs on Duty",
    "Client Complaint",
    "Use of Client Equipment / Phone",
    "Refusal of Assignment",
    "Safety Violation",
    "Sexual Harassment",
    "Abusive and/or Threatening Language",
  ];

  const actions = [
    "Verbal Warning",
    "Written Warning",
    "Final Written Warning",
    "Suspension",
    "Reassignment",
    "Termination",
  ];

  return (
    <Modal
      show={true}
      onHide={() => setShowPopUp(false)}
      size="xl"
      centered
      scrollable
      backdrop="static"
    >
      <Modal.Header closeButton>
        <Modal.Title className="colorHeadThree">
          {selectedAction ? "Edit" : "Add"} Disciplinary Action Report
        </Modal.Title>
      </Modal.Header>

      <Modal.Body
        style={{ backgroundColor: "#fff", padding: "10px 30px 10px 30px" }}
      >
        <Box
          component="form"
          id="disciplinaryForm"
          onSubmit={handleSubmit}
          sx={{ py: 2 }}
        >
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Autocomplete
                options={officers}
                getOptionKey={(o) => o?._id}
                getOptionLabel={(o) => `${o.firstName} ${o.lastName}`}
                renderOption={(props, o) => (
                  <li {...props} key={o?._id}>
                    {`${o.firstName || ""} ${o.lastName || ""}`.trim()}
                    {o?.userName ? ` (${o.userName})` : ""}
                  </li>
                )}
                value={
                  officers.find(
                    (o) =>
                      o._id === formData.officerId ||
                      `${o.firstName} ${o.lastName}` === formData.employeeName,
                  ) || null
                }
                onChange={handleOfficerChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Employee"
                    required
                    fullWidth
                    size="small"
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Position / Post"
                name="position"
                value={formData.position}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Hire Date"
                  format="MM-DD-YYYY"
                  value={formData.hireDate ? dayjs(formData.hireDate) : null}
                  onChange={(newValue) =>
                    handleChange({
                      target: {
                        name: "hireDate",
                        value: newValue ? newValue.format("YYYY-MM-DD") : "",
                      },
                    })
                  }
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                      InputLabelProps: { shrink: true },
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Date of Incident"
                  format="MM-DD-YYYY"
                  value={
                    formData.incidentDate ? dayjs(formData.incidentDate) : null
                  }
                  onChange={(newValue) =>
                    handleChange({
                      target: {
                        name: "incidentDate",
                        value: newValue ? newValue.format("YYYY-MM-DD") : "",
                      },
                    })
                  }
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                      InputLabelProps: { shrink: true },
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Date of Report"
                  format="MM-DD-YYYY"
                  value={
                    formData.reportDate ? dayjs(formData.reportDate) : null
                  }
                  onChange={(newValue) =>
                    handleChange({
                      target: {
                        name: "reportDate",
                        value: newValue ? newValue.format("YYYY-MM-DD") : "",
                      },
                    })
                  }
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                      InputLabelProps: { shrink: true },
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Supervisor Name"
                name="supervisorName"
                value={formData.supervisorName}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Autocomplete
                options={sites}
                getOptionLabel={(s) => s.siteName || ""}
                value={sites.find((s) => s._id === formData.siteId) || null}
                onChange={(event, newValue) => {
                  setFormData((prev) => ({
                    ...prev,
                    siteId: newValue ? newValue._id : "",
                  }));
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Site"
                    required
                    fullWidth
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography
                variant="h6"
                sx={{
                  borderBottom: "2px solid #084e8a",
                  color: "#084e8a",
                  fontWeight: "bold",
                  mb: 2,
                  pb: 0.5,
                }}
              >
                Type of Violation (check all that apply)
              </Typography>
              <Grid container spacing={1}>
                {violations.map((v) => (
                  <Grid item xs={12} sm={6} md={4} key={v}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.violations.includes(v)}
                          onChange={handleChange}
                          name="violation"
                          value={v}
                          size="small"
                          color="primary"
                        />
                      }
                      label={<Typography variant="body2">{v}</Typography>}
                    />
                  </Grid>
                ))}
                <Grid item xs={12} md={4}>
                  <TextField
                    label="Other Violation"
                    name="otherViolation"
                    value={formData.otherViolation}
                    onChange={handleChange}
                    fullWidth
                    size="small"
                  />
                </Grid>
              </Grid>
            </Grid>

            <Grid item xs={12}>
              <Typography
                variant="h6"
                sx={{
                  borderBottom: "2px solid #084e8a",
                  color: "#084e8a",
                  fontWeight: "bold",
                  mb: 2,
                  pb: 0.5,
                }}
              >
                Offense Level
              </Typography>
              <Grid container spacing={1}>
                {[
                  "First Offense",
                  "Second Offense",
                  "Third Offense",
                  "Final Warning",
                ].map((level) => (
                  <Grid item xs={12} sm={6} md={3} key={level}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.offenseLevel.includes(level)}
                          onChange={handleChange}
                          name="offense"
                          value={level}
                          size="small"
                          color="primary"
                        />
                      }
                      label={<Typography variant="body2">{level}</Typography>}
                    />
                  </Grid>
                ))}
              </Grid>
            </Grid>

            <Grid item xs={12}>
              <Typography
                variant="h6"
                sx={{
                  borderBottom: "2px solid #084e8a",
                  color: "#084e8a",
                  fontWeight: "bold",
                  mb: 2,
                  pb: 0.5,
                }}
              >
                Disciplinary Action Taken
              </Typography>
              <Grid container spacing={1}>
                {actions.map((a) => (
                  <Grid item xs={12} sm={6} md={4} key={a}>
                    {a === "Suspension" ? (
                      <Box display="flex" alignItems="center" gap={1}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={formData.disciplinaryAction.actions.includes(
                                a,
                              )}
                              onChange={handleChange}
                              name="action"
                              value={a}
                              size="small"
                              color="primary"
                            />
                          }
                          label={
                            <Typography variant="body2">Suspension:</Typography>
                          }
                        />
                        <TextField
                          name="suspensionDays"
                          value={formData.disciplinaryAction.suspensionDays}
                          onChange={handleChange}
                          size="small"
                          sx={{ width: "80px" }}
                          label="Days"
                        />
                      </Box>
                    ) : (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.disciplinaryAction.actions.includes(
                              a,
                            )}
                            onChange={handleChange}
                            name="action"
                            value={a}
                            size="small"
                            color="primary"
                          />
                        }
                        label={<Typography variant="body2">{a}</Typography>}
                      />
                    )}
                  </Grid>
                ))}
              </Grid>
            </Grid>

            <Grid item xs={12}>
              <Typography
                variant="h6"
                sx={{
                  borderBottom: "2px solid #084e8a",
                  color: "#084e8a",
                  fontWeight: "bold",
                  mb: 2,
                  pb: 0.5,
                }}
              >
                Description of Incident
              </Typography>

              <TextField
                name="description"
                multiline
                rows={4}
                value={formData.description}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography
                variant="h6"
                sx={{
                  borderBottom: "2px solid #084e8a",
                  color: "#084e8a",
                  fontWeight: "bold",
                  mb: 2,
                  pb: 0.5,
                }}
              >
                Supervisor Signature
              </Typography>
              <Box
                sx={{
                  border: "2px dashed #ccc",
                  borderRadius: "10px",
                  p: 1,
                  backgroundColor: "#f9f9f9",
                  position: "relative",
                }}
              >
                <SignatureCanvas
                  ref={sigRef}
                  canvasProps={{
                    className: "sigCanvas",
                    height: 100,
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-link text-danger"
                  style={{
                    position: "absolute",
                    right: 10,
                    bottom: 10,
                    textDecoration: "none",
                  }}
                  onClick={() => sigRef.current.clear()}
                >
                  Clear
                </button>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Modal.Body>

      <Modal.Footer>
        <button
          className="btn btn-primary px-5"
          form="disciplinaryForm"
          type="submit"
          disabled={loading}
        >
          {selectedAction
            ? loading
              ? "Updating..."
              : "Update Report"
            : loading
              ? "Saving..."
              : "Save Report"}
        </button>

        <button
          className="btn btn-danger"
          onClick={() => setShowPopUp(false)}
          disabled={loading}
        >
          Cancel
        </button>
      </Modal.Footer>
      <style jsx>{`
        .sigCanvas {
          width: 100%;
          height: 100px;
        }
      `}</style>
    </Modal>
  );
};

export default DisciplinaryActionPopUp;
