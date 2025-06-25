import React, { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import {
  TextField,
  Autocomplete,
  FormControlLabel,
  Checkbox,
  Button,
  Typography,
  Stack,
  Card,
  CardContent,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import dayjs from "dayjs";

const ManageProfile = () => {
  const ref = useRef();
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem("user"));
  const userId = JSON.parse(localStorage.getItem("userId"));
  const [btnLoading, setBtnLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  useEffect(() => {
    document.title = "Manage Profile || Officer Apps";
    window.scrollTo(0, 0);
    //   getAllServices();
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
  useEffect(() => {
    if (userId) {
      getAdminData(userId);
    }
  }, [userId]);

  const getAdminData = () => {
    DataService.getOfficersById(userId)
      .then((data) => {
        ref.current.continuousStart();
        const officerData = data?.data?.data;
        setDocuments({
          license: {
            file: null,
            url: officerData?.drivingLicense
              ? officerData?.drivingLicense?.path
              : "",
            expiry: officerData?.licenseExpiryDate
              ? dayjs(officerData.licenseExpiryDate)
              : null,
          },
          firearm: {
            file: null,
            url: officerData?.firearmPermit
              ? officerData?.firearmPermit?.path
              : "",
            expiry: officerData?.permitExpiryDate
              ? dayjs(officerData.permitExpiryDate)
              : null,
          },
          guard: {
            file: null,
            url: officerData?.securityGuardCard
              ? officerData?.securityGuardCard?.path
              : "",
            expiry: officerData?.cardExpiryDate
              ? dayjs(officerData.cardExpiryDate)
              : null,
          },
        });

        ref.current.complete();
      })
      .catch((error) => {
        console.error("Error fetching sites details:", error);
        ref.current.complete();
      });
  };
  const [documents, setDocuments] = useState({
    license: { file: null, url: "", expiry: null },
    firearm: { file: null, url: "", expiry: null },
    guard: { file: null, url: "", expiry: null },
  });

  const fileInputRefs = {
    license: useRef(null),
    firearm: useRef(null),
    guard: useRef(null),
  };

  const handleUploadClick = (key) => {
    fileInputRefs[key].current.click();
  };

  const onDocChangeCapture = (e, key) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = (event) => {
      setDocuments((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          file,
          url: event.target.result,
        },
      }));
    };

    reader.readAsDataURL(file);
  };

  const handleDateChange = (date, key) => {
    setDocuments((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        expiry: date,
      },
    }));
  };

  const renderPreview = (file, url) => {
    if (file) {
      return (
        <div
          style={{
            fontSize: 40,
            textAlign: "center",
            color: "#dc3545",
            marginBottom: 10,
          }}
        >
          <i className="far fa-file-pdf"></i>
          <div style={{ fontSize: 14, color: "#333" }}>{file.name}</div>
        </div>
      );
    } else if (url) {
      return (
        <div style={{ textAlign: "center", marginBottom: 10 }}>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-decoration-none"
            style={{ color: "#1976d2" }}
          >
            <i className="far fa-file-pdf" style={{ marginRight: 8 }}></i>
            View Existing File
          </a>
        </div>
      );
    }

    return null;
  };

  const docList = [
    { key: "license", label: "Driving License" },
    { key: "firearm", label: "Firearm Permit" },
    { key: "guard", label: "Security Guard Card" },
  ];
  const handleSubmit = (e) => {
    e.preventDefault();
    setBtnLoading(true);
    if (!documents.license.file && !documents.license.url) {
      toast.error("Driving License document is required.");
      setBtnLoading(false);
      return;
    }
    if (!documents.license.expiry) {
      toast.error("Driving License expiry date is required.");
      setBtnLoading(false);
      return;
    }

    if (!documents.firearm.file && !documents.firearm.url) {
      toast.error("Firearm Permit document is required.");
      setBtnLoading(false);
      return;
    }
    if (!documents.firearm.expiry) {
      toast.error("Firearm Permit expiry date is required.");
      setBtnLoading(false);
      return;
    }

    if (!documents.guard.file && !documents.guard.url) {
      toast.error("Security Guard Card document is required.");
      setBtnLoading(false);
      return;
    }
    if (!documents.guard.expiry) {
      toast.error("Security Guard Card expiry date is required.");
      setBtnLoading(false);
      return;
    }
    const formData = new FormData();

    if (documents.license.file) {
      formData.append("drivingLicense", documents.license.file);
    }
    formData.append("licenseExpiryDate", documents.license.expiry);

    if (documents.firearm.file) {
      formData.append("firearmPermit", documents.firearm.file);
    }
    formData.append("permitExpiryDate", documents.firearm.expiry);

    if (documents.guard.file) {
      formData.append("securityGuardCard", documents.guard.file);
    }
    formData.append("cardExpiryDate", documents.guard.expiry);

    DataService.updateOfficerById(userId, formData)
      .then(() => {
        getAdminData();
        toast.success("Documents Updated Successfully!");
        setBtnLoading(false);
      })
      .catch((error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage);
      });
  };
  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Manage Profile"
            menu=""
            toggleSidebar={toggleSidebar}
          />
          <div className="addOfficerSec px-3">
            <div className="row mb-3 mt-2">
              <div className="col-sm-6">
                <p className="mb-0 fs-6">
                  <span
                    className="fs-6 d-inline-block me-2 text-dark"
                    style={{ width: "140px" }}
                  >
                    Company Name
                  </span>
                  <span
                    className="fs-6 d-inline-block me-2 text-dark"
                    style={{ width: "20px" }}
                  >
                    :
                  </span>{" "}
                  {userData?.companyName}
                </p>
                <p className="mb-0 fs-6">
                  <span
                    className="fs-6 d-inline-block me-2 text-dark"
                    style={{ width: "140px" }}
                  >
                    Email
                  </span>
                  <span
                    className="fs-6 d-inline-block me-2 text-dark"
                    style={{ width: "20px" }}
                  >
                    :
                  </span>{" "}
                  {userData?.emailAddress}
                </p>
                <p className="mb-0 fs-6">
                  <span
                    className="fs-6 d-inline-block me-2 text-dark"
                    style={{ width: "140px" }}
                  >
                    Phone
                  </span>
                  <span
                    className="fs-6 d-inline-block me-2 text-dark"
                    style={{ width: "20px" }}
                  >
                    :
                  </span>{" "}
                  {userData?.phoneNumber}
                </p>
              </div>
            </div>
            <hr />
            <h5>Manage Documents</h5>
            <div className="row">
              {docList.map(({ key, label }) => (
                <div className="col-sm-4" key={key}>
                  <Card
                    variant="outlined"
                    style={{ padding: 8, marginBottom: 16 }}
                  >
                    <CardContent>
                      <Typography
                        variant="h6"
                        gutterBottom
                        sx={{ textAlign: "center" }}
                      >
                        {label}
                      </Typography>

                      <input
                        type="file"
                        ref={fileInputRefs[key]}
                        onChange={(e) => onDocChangeCapture(e, key)}
                        accept=".pdf"
                        style={{ display: "none" }}
                      />

                      {renderPreview(documents[key].file, documents[key].url)}

                      <Button
                        variant="contained"
                        onClick={() => handleUploadClick(key)}
                        fullWidth
                        sx={{ mb: 2 }}
                      >
                        Upload File
                      </Button>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          label="Expiry Date"
                          disablePast
                          sx={{ width: "100%" }}
                          value={documents[key].expiry}
                          onChange={(date) => handleDateChange(date, key)}
                          slotProps={{
                            textField: {
                              fullWidth: true,
                              size: "small",
                              sx: {
                                fontSize: "0.875rem",
                                "& .MuiInputBase-input": {
                                  padding: "8px 10px",
                                },
                              },
                            },
                          }}
                          renderInput={(params) => (
                            <TextField {...params} fullWidth size="small" />
                          )}
                        />
                      </LocalizationProvider>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
            <div className="row mb-2">
              <div className="col-sm-12 d-flex justify-content-center align-items-center">
                <button
                  className="btn btn-primary"
                  disabled={btnLoading}
                  onClick={handleSubmit}
                >
                  {btnLoading ? <Spinner /> : "Update Documents"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ManageProfile;
