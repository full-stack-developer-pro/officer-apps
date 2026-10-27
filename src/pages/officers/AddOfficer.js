import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import {
  TextField,
  Autocomplete,
  FormControlLabel,
  Checkbox,
  Button,
  Typography,
  Card,
  CardContent,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { v4 as uuidv4 } from "uuid";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import DataService from "../../services/data.service";
import { Link } from "react-router-dom";
import ProfilePhoto from "../../images/profile_img.png";
import NotFound from "../../images/no-data-found.jpeg";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Spinner from "../../sections/Spinner";
import { useAuth } from "../../authPages/AuthContext";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";

const AddOfficer = () => {
  const navigate = useNavigate();
  const userID = JSON.parse(localStorage.getItem("userId"));
  const ref = useRef();
  const { role } = useAuth();
  const fileInputRef = useRef(null);
  const [fileData, setFileData] = useState(null);
  const [allOrganizations, setAllOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [allSites, setAllSites] = useState([]);
  const [btnLoading, setBtnLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedTab, setSelectedTab] = useState("profile");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [hireDate, setHireDate] = useState(null);
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [confPassword, setConfPassword] = useState("");
  const [addressOne, setAddressOne] = useState("");
  const [addressTwo, setAddressTwo] = useState("");
  const [city, setCity] = useState("");
  const [addState, setAddState] = useState("");
  const [country, setCountry] = useState(null);
  const [countryName, setCountryName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [allCountry, setAllCountry] = useState([]);
  const [isSuper, setIsSuper] = useState(false);
  const [permission, setPermission] = useState(false);
  const [printedLogo, setPrintedLogo] = useState(true);
  const [selectedSites, setSelectedSites] = useState([]);
  const [empNumber, setEmpNumber] = useState("");
  const [maxWeeks, setMaxWeeks] = useState("");
  const [overTimeWeeklyDis, setOverTimeWeeklyDis] = useState(true);
  const [overTimeWeeklyVal, setOverTimeWeeklyVal] = useState(40);
  const [overTimeDailyDis, setOverTimeDailyDis] = useState(false);
  const [overTimeDailyVal, setOverTimeDailyVal] = useState("");
  const [overTimeDailyTwoDis, setOverTimeDailyTwoDis] = useState(false);
  const [overTimeDailyTwoVal, setOverTimeDailyTwoVal] = useState("");
  const [regularRate, setRegularRate] = useState(0);
  const [overTimeRate, setOverTimeRate] = useState(0);
  const [overTimeTwoRate, setOverTimeTwoRate] = useState(0);
  const [notes, setNotes] = useState("");
  const [isTemporary, setIsTemporary] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfPassword, setShowConfPassword] = useState(false);
  const [documentDetails, setDocumentDetails] = useState([
    // {
    //   id: uuidv4(),
    //   documentName: "",
    //   documentNumber: "",
    //   documentFile: null,
    //   documentUrl: "",
    //   startDate: null,
    //   expiryDate: null,
    // },
  ]);
  const [isArmed, setIsArmed] = useState(false);

  useEffect(() => {
    document.title = "Add Officer || Officer Apps";
    window.scrollTo(0, 0);
    getAllCountries();
    getSites();
    getOrganizations();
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
  const getAllCountries = () => {
    DataService.getCountries()
      .then((data) => {
        const country = data?.data;
        setAllCountry(country);
      })
      .catch((error) => {
        console.error("Failed to fetch country details", error);
      });
  };
  const handleButtonClick = () => {
    fileInputRef.current.click();
  };
  const onFileChangeCapture = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 0) {
      const file = selectedFiles[0];
      const reader = new FileReader();
      reader.onloadend = (event) => {
        setFileData({ file, url: event.target.result });
      };
      reader.readAsDataURL(file);
    }
  };
  const getSites = () => {
    DataService.getSites()
      .then((data) => {
        setAllSites(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Sites:", error);
      });
  };
  const getOrganizations = () => {
    DataService.getOfficers({
      role: "organization",
      isPermanent: true,
      isActive: true,
      dropdown: true,
    })
      .then((data) => {
        setAllOrganizations(data?.data?.data || []);
      })
      .catch((error) => {
        console.error("Error fetching Organizations:", error);
      });
  };
  const handleCheckboxChange = (siteId) => {
    if (selectedSites?.includes(siteId)) {
      setSelectedSites(selectedSites?.filter((id) => id !== siteId));
    } else {
      setSelectedSites([...selectedSites, siteId]);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setBtnLoading(true);

    // if (!selectedOrganization) {
    //   toast.error("Please select an Organization.");
    //   setBtnLoading(false);
    //   return;
    // }

    if (!userName) {
      toast.error("User Name is Required.");
      setBtnLoading(false);
      return;
    }
    if (!password) {
      toast.error("Password  is Required.");
      setBtnLoading(false);
      return;
    }
    if (!confPassword) {
      toast.error("Confirm Password  is Required.");
      setBtnLoading(false);
      return;
    }
    // if (overTimeWeeklyDis && !overTimeWeeklyVal) {
    //   toast.error(
    //     "Weekly Paid Value is Required when Overtime Paid Weekly is checked."
    //   );
    //   setBtnLoading(false);
    //   return;
    // }
    // if (overTimeDailyDis && !overTimeDailyVal) {
    //   toast.error(
    //     "Overtime Paid Daily Value is Required when Overtime Paid Daily is checked."
    //   );
    //   setBtnLoading(false);
    //   return;
    // }
    // if (overTimeDailyTwoDis && !overTimeDailyTwoVal) {
    //   toast.error(
    //     "Overtime2 Paid Daily Value is Required when Overtime2 Paid Daily is checked."
    //   );
    //   setBtnLoading(false);
    //   return;
    // }
    if (password !== confPassword) {
      toast.error("Passwords should be matched.");
      setBtnLoading(false);
      return;
    }
    // if (isSuper && selectedSites?.length < 1) {
    //   toast.error("Please Choose Site(s) if you checked Is Supervisor");
    //   setBtnLoading(false);
    //   return;
    // }
    // const isFormValid = documentDetails.every(
    //   (doc) =>
    //     doc.documentName.trim() &&
    //     doc.documentNumber.trim() &&
    //     doc.documentFile &&
    //     doc.startDate &&
    //     doc.expiryDate
    // );

    // if (!isFormValid) {
    //   toast.error("Please fill out all fields for each document.");
    //   setBtnLoading(false);
    //   return;
    // }
    const docsValid = documentDetails.every(
      (d) => d.documentName?.trim() && d.documentNumber?.trim(),
    );

    if (!docsValid) {
      toast.error(
        "Please provide both Document Name and Document Number for every document.",
      );
      setBtnLoading(false);
      return;
    }
    const formData = new FormData();
    formData.append("firstName", firstName);
    formData.append("lastName", lastName);
    formData.append("hireDate", hireDate ? hireDate.toISOString() : "");
    formData.append("isSupervisor", isSuper);
    formData.append("emailAddress", email || "");
    formData.append("phoneNumber", phoneNumber || "");
    formData.append("address1", addressOne || "");
    formData.append("address2", addressTwo || "");
    formData.append("city", city || "");
    formData.append("state", addState || "");
    formData.append("postalCode", postalCode || "");
    formData.append("notes", notes || "");
    formData.append("isArmed", isArmed);
    formData.append("country", countryName || "");
    formData.append("userName", userName);
    formData.append("password", password);
    formData.append("confirmPassword", confPassword);
    formData.append("payrollEmployeeNumber", empNumber || "");
    formData.append("overtimePaidWeekly", overTimeWeeklyDis);
    formData.append("overtimeWeeklyAfterHrs", overTimeWeeklyVal || "");
    formData.append("overtimePaidDaily", overTimeDailyDis);
    formData.append("overtimeDailyAfterHrs", overTimeDailyVal || "");
    formData.append("overtime2PaidDaily", overTimeDailyTwoDis);
    formData.append("overtime2DailyAfterHrs", overTimeDailyTwoVal || "");
    formData.append("payRate", regularRate || "");
    formData.append("payRateOvertime", overTimeRate || "");
    formData.append("payRateOvertime2", overTimeTwoRate || "");
    formData.append("clientId", userID);
    formData.append("isPermanent", !isTemporary);
    if (selectedOrganization) {
      formData.append("organizationId", selectedOrganization?._id);
    }
    // Site IDs - convert array to JSON string
    (selectedSites || []).forEach((siteId, index) => {
      formData.append(`assignSiteIds[${index}]`, siteId);
    });

    documentDetails.forEach((doc, index) => {
      formData.append(`documentName[${index}]`, doc?.documentName);
      formData.append(`documentNumber[${index}]`, doc?.documentNumber);
      formData.append(`startDate[${index}]`, doc?.startDate);
      formData.append(`expiryDate[${index}]`, doc?.expiryDate);
      formData.append(`documentFile[${index}]`, doc?.documentFile);
    });

    DataService.CreateOfficer(formData)
      .then(() => {
        ref.current.continuousStart();
        setTimeout(() => {
          navigate(
            `/officers/manage-officers?temp=${
              isTemporary ? "true" : "false"
            }&active=true`,
          );
        }, 1000);
        toast.success("Officer Added Successfully!");
        setBtnLoading(false);
        ref.current.complete();
      })
      .catch((error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage);
        ref.current.complete();
      });
  };

  const addNewDocument = () => {
    setDocumentDetails((prev) => [
      ...prev,
      {
        id: uuidv4(),
        documentName: "",
        documentNumber: "",
        documentFile: "",
        documentUrl: "",
        startDate: "",
        expiryDate: "",
      },
    ]);
  };

  const removeDocument = (idToRemove) => {
    setDocumentDetails((prev) => prev.filter((doc) => doc.id !== idToRemove));
  };

  const handleInputChange = (id, key, value) => {
    setDocumentDetails((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, [key]: value } : doc)),
    );
  };

  const handleFileChange = (e, id) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = (event) => {
      setDocumentDetails((prev) =>
        prev.map((doc) =>
          doc.id === id
            ? { ...doc, documentFile: file, documentUrl: event.target.result }
            : doc,
        ),
      );
    };

    reader.readAsDataURL(file);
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
            title="Add Officer"
            menu="Officers"
            subMenu="Manage Officers"
            toggleSidebar={toggleSidebar}
          />
          <div className="addOfficerSec">
            <div className="tabOfficeSec">
              <ul>
                <li
                  className={`${
                    selectedTab === "profile" ? "tabActivated" : ""
                  }`}
                  onClick={() => setSelectedTab("profile")}
                >
                  Officer
                </li>
                <li
                  className={`${
                    selectedTab === "payroll" ? "tabActivated" : ""
                  }`}
                  onClick={() => setSelectedTab("payroll")}
                >
                  Payroll Settings
                </li>
              </ul>
            </div>
            {selectedTab === "profile" && (
              <div className="tabProfileSec">
                <div className="row align-items-start">
                  <div className="col-sm-3">
                    <div className="officerProfile mb-4">
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: "none" }}
                        onChangeCapture={onFileChangeCapture}
                      />
                      {fileData && (
                        <img src={fileData?.url} alt="profileImgF" />
                      )}
                      {printedLogo && !fileData && (
                        <img
                          src={ProfilePhoto}
                          onError={(e) => {
                            e.target.src = ProfilePhoto;
                          }}
                          alt="profileImg"
                        />
                      )}
                      <button
                        className="btn btn-primary"
                        onClick={handleButtonClick}
                      >
                        Upload Photo
                      </button>
                    </div>
                  </div>
                  <div className="col-sm-9">
                    <di className="row">
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="First Name"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Last Name"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Email"
                            variant="outlined"
                            fullWidth
                            type="email"
                            size="small"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Phone Number"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <Autocomplete
                            options={allOrganizations}
                            getOptionLabel={(option) => option?.firstName || ""}
                            value={selectedOrganization}
                            size="small"
                            sx={{ width: "100%", background: "#fff" }}
                            onChange={(event, newValue) => {
                              setSelectedOrganization(newValue);
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Organization"
                                variant="outlined"
                              />
                            )}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                              label="Hire Date"
                              value={hireDate}
                              onChange={(newValue) => setHireDate(newValue)}
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  size: "small",
                                },
                              }}
                            />
                          </LocalizationProvider>
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Username*"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Password*"
                            variant="outlined"
                            fullWidth
                            type={showPassword ? "text" : "password"}
                            size="small"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={() =>
                                      setShowPassword(!showPassword)
                                    }
                                    edge="end"
                                  >
                                    {showPassword ? (
                                      <VisibilityOff />
                                    ) : (
                                      <Visibility />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Confirm Password*"
                            variant="outlined"
                            fullWidth
                            type={showConfPassword ? "text" : "password"}
                            size="small"
                            value={confPassword}
                            onChange={(e) => setConfPassword(e.target.value)}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={() =>
                                      setShowConfPassword(!showConfPassword)
                                    }
                                    edge="end"
                                  >
                                    {showConfPassword ? (
                                      <VisibilityOff />
                                    ) : (
                                      <Visibility />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                          />
                        </div>
                      </div>
                    </di>
                  </div>
                </div>

                <div className="row">
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <Autocomplete
                        options={["Armed", "Unarmed"]}
                        value={isArmed ? "Armed" : "Unarmed"}
                        onChange={(event, newValue) => {
                          setIsArmed(newValue === "Armed" ? true : false);
                        }}
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Armed"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Address1"
                        variant="outlined"
                        fullWidth
                        type="text"
                        size="small"
                        value={addressOne}
                        onChange={(e) => setAddressOne(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Address2"
                        variant="outlined"
                        fullWidth
                        type="text"
                        size="small"
                        value={addressTwo}
                        onChange={(e) => setAddressTwo(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="City"
                        variant="outlined"
                        fullWidth
                        type="text"
                        size="small"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="State / Province / Region"
                        variant="outlined"
                        fullWidth
                        type="text"
                        size="small"
                        value={addState}
                        onChange={(e) => setAddState(e.target.value)}
                      />
                    </div>
                  </div>
                  {/* <div className="col-sm-4">
                    <div className="mb-4">
                      <Autocomplete
                        options={allCountry}
                        getOptionLabel={(option) => option?.name?.common}
                        value={country}
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        onChange={(event, newValue) => {
                          setCountry(newValue);
                          setCountryName(newValue?.name?.common);
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Country"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                  </div> */}
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Postal Code"
                        variant="outlined"
                        fullWidth
                        type="text"
                        size="small"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-sm-4">
                    <div className="mb-4">
                      <Autocomplete
                        options={["Temporary", "Permanent"]}
                        value={isTemporary ? "Temporary" : "Permanent"}
                        onChange={(event, newValue) => {
                          setIsTemporary(newValue === "Temporary");
                        }}
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Officer Type"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Notes"
                        multiline
                        minRows={3}
                        maxRows={6}
                        variant="outlined"
                        fullWidth
                        size="small"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                {role === "superadmin" && (
                  <div className="row align-items-stretch g-4 mb-3">
                    {documentDetails.map((doc, index) => (
                      <div className="col-sm-4" key={doc.id}>
                        <Card
                          variant="outlined"
                          className="docInner"
                          style={{ padding: 8 }}
                        >
                          <i
                            className="fas fa-times"
                            onClick={() => removeDocument(doc.id)}
                          />

                          <CardContent>
                            <Typography
                              variant="h6"
                              gutterBottom
                              sx={{ textAlign: "left", marginBottom: "20px" }}
                            >
                              Document {index + 1}
                            </Typography>
                            <div className="row">
                              <div className="col-sm-6">
                                <TextField
                                  label="Document Name"
                                  fullWidth
                                  size="small"
                                  value={doc.documentName || ""}
                                  onChange={(e) =>
                                    handleInputChange(
                                      doc.id,
                                      "documentName",
                                      e.target.value,
                                    )
                                  }
                                  sx={{ mb: 2 }}
                                />
                              </div>
                              <div className="col-sm-6">
                                <TextField
                                  label="Document Number"
                                  fullWidth
                                  size="small"
                                  value={doc.documentNumber || ""}
                                  onChange={(e) =>
                                    handleInputChange(
                                      doc.id,
                                      "documentNumber",
                                      e.target.value,
                                    )
                                  }
                                  sx={{ mb: 2 }}
                                />
                              </div>
                            </div>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              <div className="row mb-3">
                                <div className="col-sm-6">
                                  <DatePicker
                                    label="Start Date"
                                    value={doc.startDate || null}
                                    onChange={(date) =>
                                      handleInputChange(
                                        doc.id,
                                        "startDate",
                                        date,
                                      )
                                    }
                                    slotProps={{
                                      textField: {
                                        fullWidth: true,
                                        size: "small",
                                      },
                                    }}
                                  />
                                </div>
                                <div className="col-sm-6">
                                  <DatePicker
                                    label="Expiry Date"
                                    value={doc.expiryDate || null}
                                    disablePast
                                    onChange={(date) =>
                                      handleInputChange(
                                        doc.id,
                                        "expiryDate",
                                        date,
                                      )
                                    }
                                    slotProps={{
                                      textField: {
                                        fullWidth: true,
                                        size: "small",
                                      },
                                    }}
                                  />
                                </div>
                              </div>
                            </LocalizationProvider>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,image/*"
                              style={{ display: "none" }}
                              id={`file-input-${doc.id}`}
                              onChange={(e) => handleFileChange(e, doc.id)}
                            />
                            {doc.documentFile && (
                              <div
                                style={{
                                  fontSize: 40,
                                  textAlign: "center",
                                  color: "#dc3545",
                                  marginBottom: 10,
                                }}
                              >
                                <i className="far fa-file-pdf"></i>
                                <div style={{ fontSize: 14, color: "#333" }}>
                                  {doc.documentFile.name}
                                </div>
                              </div>
                            )}
                            <label
                              className="d-block"
                              htmlFor={`file-input-${doc.id}`}
                            >
                              <Button
                                variant="contained"
                                component="span"
                                fullWidth
                                sx={{ width: "100%" }}
                              >
                                Upload File
                              </Button>
                            </label>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                    <div className="col-sm-4">
                      <div className="addMoreSec" onClick={addNewDocument}>
                        <i className="fas fa-plus" />
                        <p>Add Document</p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="row">
                  <div className="col-sm-4">
                    <div className="mb-0">
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={permission}
                            onChange={(e) => setPermission(e.target.checked)}
                          />
                        }
                        label="Apply Permission for Officer to Access Customer Portal"
                      />
                    </div>
                    <div className="mb-4">
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={isSuper}
                            onChange={(e) => setIsSuper(e.target.checked)}
                          />
                        }
                        label="Is supervisor"
                      />
                    </div>
                  </div>
                  <div className="col-sm-12">
                    {isSuper &&
                      (allSites?.length > 0 ? (
                        <div className="tableScroller">
                          <h5 className="colorHeadFive mb-2">
                            Supervisor Site Assignment
                          </h5>
                          <table className="table table-striped table-bordered">
                            <thead style={{ whiteSpace: "nowrap" }}>
                              <tr>
                                <th
                                  className="text-center"
                                  style={{ width: "100px" }}
                                  scope="col"
                                >
                                  Assigned
                                </th>
                                <th scope="col">Site Name</th>
                              </tr>
                            </thead>
                            <tbody style={{ whiteSpace: "nowrap" }}>
                              {allSites &&
                                allSites?.length > 0 &&
                                allSites?.map((item, i) => (
                                  <>
                                    <tr key={i}>
                                      <td
                                        className="text-center"
                                        style={{ width: "100px" }}
                                      >
                                        <FormControlLabel
                                          control={
                                            <Checkbox
                                              sx={{
                                                padding: "0px 0px 0px 15px",
                                              }}
                                              checked={selectedSites?.includes(
                                                item?._id,
                                              )}
                                              onChange={() =>
                                                handleCheckboxChange(item._id)
                                              }
                                            />
                                          }
                                          // label="Is supervisor*"
                                        />
                                      </td>
                                      <td>
                                        <p className="tData">
                                          {item?.siteName}
                                        </p>
                                      </td>
                                    </tr>
                                  </>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="text-center mt-4">
                          <img
                            src={NotFound}
                            alt="noData"
                            className="noData mb-2"
                          />
                          <p className="m-0">No Sites Found.</p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
            {selectedTab === "payroll" && (
              <div className="tabPayrollSec">
                <div className="row mt-4">
                  <div className="col-sm-12">
                    <h4 className="colorHeadFour">Officer Info</h4>
                    <hr className="mb-4" />
                  </div>

                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Payroll Employee Number"
                        variant="outlined"
                        fullWidth
                        type="text"
                        size="small"
                        value={empNumber}
                        onChange={(e) => setEmpNumber(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <div className="row mt-4">
                  <div className="col-sm-12">
                    <h4 className="colorHeadFour">Overtime Configuration</h4>
                    <hr className="mb-4" />
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Max Hours Weekly</p>
                      </div>
                    </div>
                    <div className="col-sm-2"></div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          label="Hours"
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={maxWeeks}
                          onChange={(e) => setMaxWeeks(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime Paid Weekly</p>
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={overTimeWeeklyDis}
                              onChange={(e) =>
                                setOverTimeWeeklyDis(e.target.checked)
                              }
                            />
                          }
                          label="After"
                        />
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          label="Hours"
                          variant="outlined"
                          fullWidth
                          disabled={!overTimeWeeklyDis}
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={overTimeWeeklyVal}
                          onChange={(e) => setOverTimeWeeklyVal(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime Paid Daily</p>
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={overTimeDailyDis}
                              onChange={(e) =>
                                setOverTimeDailyDis(e.target.checked)
                              }
                            />
                          }
                          label="After"
                        />
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          label="Hours"
                          variant="outlined"
                          fullWidth
                          disabled={!overTimeDailyDis}
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={overTimeDailyVal}
                          onChange={(e) => setOverTimeDailyVal(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime2 Paid Daily</p>
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={overTimeDailyTwoDis}
                              onChange={(e) =>
                                setOverTimeDailyTwoDis(e.target.checked)
                              }
                            />
                          }
                          label="After"
                        />
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          label="Hours"
                          variant="outlined"
                          fullWidth
                          disabled={!overTimeDailyTwoDis}
                          type="number"
                          size="small"
                          value={overTimeDailyTwoVal}
                          onChange={(e) =>
                            setOverTimeDailyTwoVal(e.target.value)
                          }
                          inputProps={{ min: 0 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row mt-4">
                  <div className="col-sm-12">
                    <h4 className="colorHeadFour">Hourly Pay Rates</h4>
                    <hr className="mb-4" />
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Regular Rate</p>
                      </div>
                    </div>
                    <div className="col-sm-2"></div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={regularRate}
                          onChange={(e) => setRegularRate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime Rate</p>
                      </div>
                    </div>
                    <div className="col-sm-2"></div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={overTimeRate}
                          onChange={(e) => setOverTimeRate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime2 Rate</p>
                      </div>
                    </div>
                    <div className="col-sm-2"></div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={overTimeTwoRate}
                          onChange={(e) => setOverTimeTwoRate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div className="row">
              <div className="col-sm-12 d-flex flex-wrap align-items-center gap-2">
                <button
                  className="btn btn-primary flex-fill flex-md-grow-0"
                  disabled={btnLoading}
                  onClick={handleSubmit}
                >
                  {btnLoading ? <Spinner /> : "Submit"}
                </button>
                <Link
                  to="/officers/manage-officers"
                  className="btn btn-danger flex-fill flex-md-grow-0"
                >
                  Cancel
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddOfficer;
