import React, { useState, useEffect, useRef } from "react";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import SignatureCanvas from "react-signature-canvas";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import {
  Box,
  Grid,
  TextField,
  Typography,
  FormControlLabel,
  Checkbox,
  Autocomplete,
} from "@mui/material";

const SEPARATION_TYPES = [
  "Voluntary Quit",
  "No Show/No Call",
  "End of Assignment",
  "Tardiness",
  "Abandoned Post",
  "Asleep on Duty",
  "Performance Issues",
  "Failure to Obey Orders",
  "Calling Off in Violation of Policy",
  "Abusive/Threatening Language or Behaviors",
  "Attendance Issues",
  "Sexual Harassment",
  "Client Conflict",
  "Uniform Violation",
  "Reduction of Workforce",
  "Refused Assignment",
  "Intoxicated on Duty",
  "Use of Client Phone",
  "Insubordination",
  "Other",
];

const SeperationReportPopUp = ({
  setShowPopUp,
  selectedAction,
  fetchReports,
}) => {
  const [formData, setFormData] = useState({
    userId: "",
    siteId: "",
    employeeName: "",
    hireDate: "",
    lastDayWorked: "",
    typeOfSeparation: [],
    otherReason: "",
    detailsComments: "",
    companyPropertyReturned: {
      uniform: false,
      badgeId: false,
      radioEquipment: false,
      keysAccessCards: false,
      other: "",
    },
    supervisorHrSignature: "",
    supervisorHrSignatureDate: "",
  });

  const [officers, setOfficers] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(false);
  const sigRef = useRef();

  useEffect(() => {
    DataService.getSites({ isActive: true }).then((res) => {
      setSites(res?.data?.data || []);
    });
    DataService.getOfficers({ dropdown: true }).then((res) => {
      setOfficers(res?.data?.data || []);
    });
  }, []);

  useEffect(() => {
    if (selectedAction) {
      // Normalize typeOfSeparation to always be an array
      let existingTypes = selectedAction.typeOfSeparation || [];
      if (typeof existingTypes === "string") {
        existingTypes = existingTypes ? [existingTypes] : [];
      }

      setFormData({
        ...selectedAction,
        userId: selectedAction.userId?._id || selectedAction.userId || "",
        siteId: selectedAction.siteId?._id || selectedAction.siteId || "",
        hireDate: selectedAction.hireDate
          ? selectedAction.hireDate.split("T")[0]
          : "",
        lastDayWorked: selectedAction.lastDayWorked
          ? selectedAction.lastDayWorked.split("T")[0]
          : "",
        typeOfSeparation: existingTypes,
        companyPropertyReturned: selectedAction.companyPropertyReturned || {
          uniform: false,
          badgeId: false,
          radioEquipment: false,
          keysAccessCards: false,
          other: "",
        },
      });
    }
  }, [selectedAction]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSeparationTypeToggle = (type) => {
    setFormData((prev) => {
      const current = Array.isArray(prev.typeOfSeparation)
        ? prev.typeOfSeparation
        : [];
      const updated = current.includes(type)
        ? current.filter((t) => t !== type)
        : [...current, type];
      return { ...prev, typeOfSeparation: updated };
    });
  };

  const handlePropertyChange = (e) => {
    const { name, checked, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      companyPropertyReturned: {
        ...prev.companyPropertyReturned,
        [name]: type === "checkbox" ? checked : value,
      },
    }));
  };

  const handleOfficerChange = (event, newValue) => {
    if (newValue) {
      setFormData((prev) => ({
        ...prev,
        userId: newValue._id,
        employeeName: `${newValue.firstName} ${newValue.lastName}`,
        hireDate: newValue.hireDate ? newValue.hireDate.split("T")[0] : "",
        siteId:
          newValue.assignSiteIds?.[0]?._id ||
          newValue.assignSiteIds?.[0] ||
          prev.siteId,
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = { ...formData };
    if (sigRef.current && !sigRef.current.isEmpty()) {
      payload.supervisorHrSignature = sigRef.current
        .getCanvas()
        .toDataURL("image/png");
      payload.supervisorHrSignatureDate = new Date().toISOString();
    }

    // Clear otherReason if "Other" is not selected
    if (!payload.typeOfSeparation.includes("Other")) {
      payload.otherReason = "";
    }

    const apiCall = selectedAction
      ? DataService.updateSeparationReport(selectedAction._id, payload)
      : DataService.addSeparationReport(payload);

    apiCall
      .then(() => {
        toast.success(selectedAction ? "Report updated" : "Report created");
        fetchReports();
        setShowPopUp(false);
      })
      .catch((err) => {
        console.error("Error saving report", err);
        toast.error("Error saving report");
      })
      .finally(() => setLoading(false));
  };

  const typesArr = Array.isArray(formData.typeOfSeparation)
    ? formData.typeOfSeparation
    : [];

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
          {selectedAction ? "Edit" : "Add"} Employee Seperation Report
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ backgroundColor: "#fff", padding: "20px 30px" }}>
        <Box component="form" id="seperationForm" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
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
                value={officers.find((o) => o._id === formData.userId) || null}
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
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={sites}
                getOptionLabel={(s) => s.siteName || ""}
                value={sites.find((s) => s._id === formData.siteId) || null}
                onChange={(e, v) =>
                  setFormData((p) => ({ ...p, siteId: v?._id || "" }))
                }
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
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Hire Date"
                  format="MM-DD-YYYY"
                  value={formData.hireDate ? dayjs(formData.hireDate) : null}
                  onChange={(v) =>
                    setFormData((p) => ({
                      ...p,
                      hireDate: v ? v.format("YYYY-MM-DD") : "",
                    }))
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
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Last Day Worked"
                  format="MM-DD-YYYY"
                  value={
                    formData.lastDayWorked
                      ? dayjs(formData.lastDayWorked)
                      : null
                  }
                  onChange={(v) =>
                    setFormData((p) => ({
                      ...p,
                      lastDayWorked: v ? v.format("YYYY-MM-DD") : "",
                    }))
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

            {/* Type of Separation - Multiple Checkboxes */}
            <Grid item xs={12}>
              <Typography
                variant="h6"
                sx={{
                  borderBottom: "2px solid #084e8a",
                  color: "#084e8a",
                  fontWeight: "bold",
                  mb: 2,
                }}
              >
                Type of Seperation
              </Typography>
              <Grid container spacing={0}>
                {SEPARATION_TYPES.map((type) => (
                  <Grid item xs={12} sm={6} key={type}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={typesArr.includes(type)}
                          onChange={() => handleSeparationTypeToggle(type)}
                          size="small"
                        />
                      }
                      label={<Typography variant="body2">{type}</Typography>}
                    />
                  </Grid>
                ))}
              </Grid>
            </Grid>
            {typesArr.includes("Other") && (
              <Grid item xs={12}>
                <TextField
                  label="Other Reason"
                  name="otherReason"
                  value={formData.otherReason}
                  onChange={handleChange}
                  fullWidth
                  size="small"
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <TextField
                label="Details / Comments"
                name="detailsComments"
                multiline
                rows={3}
                value={formData.detailsComments}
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
                }}
              >
                Company Property Returned
              </Typography>
              <Grid container spacing={1}>
                {[
                  "uniform",
                  "badgeId",
                  "radioEquipment",
                  "keysAccessCards",
                ].map((p) => (
                  <Grid item xs={12} sm={6} md={3} key={p}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.companyPropertyReturned[p]}
                          onChange={handlePropertyChange}
                          name={p}
                          size="small"
                        />
                      }
                      label={
                        <Typography variant="body2">
                          {p
                            .replace(/([A-Z])/g, " $1")
                            .replace(/^./, (str) => str.toUpperCase())}
                        </Typography>
                      }
                    />
                  </Grid>
                ))}
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Other Property"
                    name="other"
                    value={formData.companyPropertyReturned.other}
                    onChange={handlePropertyChange}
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
                }}
              >
                Supervisor / HR Signature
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
                  canvasProps={{ className: "sigCanvas", height: 100 }}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-link text-danger"
                  style={{ position: "absolute", right: 10, bottom: 10 }}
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
          form="seperationForm"
          type="submit"
          disabled={loading}
        >
          {loading ? "Saving..." : "Save Report"}
        </button>
        <button
          className="btn btn-danger"
          onClick={() => setShowPopUp(false)}
          disabled={loading}
        >
          Cancel
        </button>
      </Modal.Footer>
      <style>{`.sigCanvas { width: 100%; height: 100px; }`}</style>
    </Modal>
  );
};

export default SeperationReportPopUp;
