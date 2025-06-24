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
  Stack,
  Card,
  CardContent,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import DataService from "../../services/data.service";
import { Link } from "react-router-dom";
import ProfilePhoto from "../../images/profile_img.png";
import NotFound from "../../images/no-data-found.jpeg";
import moment from "moment-timezone";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import Spinner from "../../sections/Spinner";
import dayjs from "dayjs";

const EditOfficer = () => {
  const timeZones = moment.tz.names();
  const navigate = useNavigate();
  const params = useParams();
  const userID = JSON.parse(localStorage.getItem("userId"));
  const ref = useRef();
  const fileInputRef = useRef(null);
  const [fileData, setFileData] = useState(null);
  const [allSites, setAllSites] = useState([]);
  const [btnLoading, setBtnLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedTab, setSelectedTab] = useState("profile");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [empId, setEmpId] = useState("");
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
  const [selectedTimeZone, setSelectedTimeZone] = useState("");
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

  useEffect(() => {
    document.title = "Edit Officer || Officer Apps";
    window.scrollTo(0, 0);
    getAllCountries();
    getSites();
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
  const getOfficersById = (allCountryData) => {
    DataService.getOfficersById(params?.id)
      .then((data) => {
        ref.current.continuousStart();
        const officerData = data?.data?.data;
        setFirstName(officerData?.firstName);
        setLastName(officerData?.lastName);
        setEmpId(officerData?.employeeNumber);
        setIsSuper(officerData?.isSupervisor);
        setSelectedSites(
          officerData?.assignSiteIds.map((item) => item?._id) || []
        );
        setEmail(officerData?.emailAddress);
        setPhoneNumber(officerData?.phoneNumber);
        // setPushoverKey(officerData?.pushoverKey);
        setAddressOne(officerData?.address1);
        setAddressTwo(officerData?.address2);
        setCity(officerData?.city);
        setAddState(officerData?.state);
        setPostalCode(officerData?.postalCode);
        const foundCountry = allCountryData?.find(
          (item) => item?.name?.common === officerData?.country
        );
        setCountry(foundCountry || null);
        setCountryName(officerData?.country);
        setUserName(officerData?.userName);
        // setConsecutiveRule(officerData?.apply7ConsecDayRule);
        const foundTimeZone = timeZones?.find(
          (item) => item === officerData?.timeZoneId
        );
        setSelectedTimeZone(foundTimeZone);
        setEmpNumber(officerData?.payrollEmployeeNumber);
        setOverTimeWeeklyDis(officerData?.overtimePaidWeekly);
        setOverTimeWeeklyVal(officerData?.overtimeWeeklyAfterHrs);
        setOverTimeDailyDis(officerData?.overtimePaidDaily);
        setOverTimeDailyVal(officerData?.overtimeDailyAfterHrs);
        setOverTimeDailyTwoDis(officerData?.overtime2PaidDaily);
        setOverTimeDailyTwoVal(officerData?.overtime2DailyAfterHrs);
        setRegularRate(officerData?.payRate);
        setOverTimeRate(officerData?.payRateOvertime);
        setOverTimeTwoRate(officerData?.payRateOvertime2);
        setDocuments({
          license: {
            file: null,
            url: officerData?.drivingLicense
              ? "https://officer-reports-backend-6o1u.onrender.com/" +
                officerData?.drivingLicense?.path
              : "",
            expiry: officerData?.licenseExpiryDate
              ? dayjs(officerData.licenseExpiryDate)
              : null,
          },
          firearm: {
            file: null,
            url: officerData?.firearmPermit
              ? "https://officer-reports-backend-6o1u.onrender.com/" +
                officerData?.firearmPermit?.path
              : "",
            expiry: officerData?.permitExpiryDate
              ? dayjs(officerData.permitExpiryDate)
              : null,
          },
          guard: {
            file: null,
            url: officerData?.securityGuardCard
              ? "https://officer-reports-backend-6o1u.onrender.com/" +
                officerData?.securityGuardCard?.path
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
  const getAllCountries = () => {
    DataService.getCountries()
      .then((data) => {
        const country = data?.data;
        setAllCountry(country);
        return country;
      })
      .then((country) => {
        if (country && userID && params?.id) {
          getOfficersById(country);
        }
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
    if (!firstName) {
      toast.error("First Name is Required.");
      setBtnLoading(false);
      return;
    }
    if (!lastName) {
      toast.error("Last Name is Required.");
      setBtnLoading(false);
      return;
    }

    if (!userName) {
      toast.error("User Name is Required.");
      setBtnLoading(false);
      return;
    }
    if (!selectedTimeZone) {
      toast.error("Time Zone  is Required.");
      setBtnLoading(false);
      return;
    }
    if (overTimeWeeklyDis && !overTimeWeeklyVal) {
      toast.error(
        "Weekly Paid Value is Required when Overtime Paid Weekly is checked."
      );
      setBtnLoading(false);
      return;
    }
    if (overTimeDailyDis && !overTimeDailyVal) {
      toast.error(
        "Overtime Paid Daily Value is Required when Overtime Paid Daily is checked."
      );
      setBtnLoading(false);
      return;
    }
    if (overTimeDailyTwoDis && !overTimeDailyTwoVal) {
      toast.error(
        "Overtime2 Paid Daily Value is Required when Overtime2 Paid Daily is checked."
      );
      setBtnLoading(false);
      return;
    }
    if (isSuper && selectedSites?.length < 1) {
      toast.error("Please Choose Site(s) if you checked Is Supervisor");
      setBtnLoading(false);
      return;
    }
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

    // const data = {
    //   firstName: firstName,
    //   lastName: lastName,
    //   employeeNumber: empId,
    //   isSupervisor: isSuper,
    //   emailAddress: email,
    //   phoneNumber: phoneNumber,
    //   address1: addressOne,
    //   address2: addressTwo,
    //   city: city,
    //   state: addState,
    //   postalCode: postalCode,
    //   country: countryName,
    //   userName: userName,
    //   assignSiteIds: selectedSites,
    //   timeZoneId: selectedTimeZone,
    //   payrollEmployeeNumber: empNumber,
    //   overtimePaidWeekly: overTimeWeeklyDis,
    //   overtimeWeeklyAfterHrs: overTimeWeeklyVal,
    //   overtimePaidDaily: overTimeDailyDis,
    //   overtimeDailyAfterHrs: overTimeDailyVal,
    //   overtime2PaidDaily: overTimeDailyTwoDis,
    //   overtime2DailyAfterHrs: overTimeDailyTwoVal,
    //   payRate: regularRate,
    //   payRateOvertime: overTimeRate,
    //   payRateOvertime2: overTimeTwoRate,
    //   clientId: userID,
    // };
    const formData = new FormData();
    formData.append("firstName", firstName);
    formData.append("lastName", lastName);
    formData.append("employeeNumber", empId || "");
    formData.append("isSupervisor", isSuper);
    formData.append("emailAddress", email || "");
    formData.append("phoneNumber", phoneNumber || "");
    formData.append("address1", addressOne || "");
    formData.append("address2", addressTwo || "");
    formData.append("city", city || "");
    formData.append("state", addState || "");
    formData.append("postalCode", postalCode || "");
    formData.append("country", countryName || "");
    formData.append("userName", userName);
    formData.append("timeZoneId", selectedTimeZone);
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

    // Site IDs - convert array to JSON string
    (selectedSites || []).forEach((siteId, index) => {
      formData.append(`assignSiteIds[${index}]`, siteId);
    });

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

    DataService.updateOfficerById(params?.id, formData)
      .then(() => {
        setTimeout(() => {
          navigate("/officers/manage-officers");
        }, 1000);
        toast.success("Officer Updated Successfully!");
        setBtnLoading(false);
      })
      .catch((error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage);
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
            title="Edit Officer"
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
                <div className="row align-items-center">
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
                      <div className="col-sm-6">
                        <div className="mb-4">
                          <TextField
                            label="First Name*"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="mb-4">
                          <TextField
                            label="Last Name*"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="mb-4">
                          <TextField
                            label="Email*"
                            variant="outlined"
                            fullWidth
                            type="email"
                            size="small"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="mb-4">
                          <TextField
                            label="Phone Number*"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="mb-4">
                          <TextField
                            label="Employee ID*"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={empId}
                            onChange={(e) => setEmpId(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-6">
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
                    </di>
                  </div>
                </div>
                <div className="row">
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Address1*"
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
                        label="Address2*"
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
                        label="City*"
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
                        label="State / Province / Region*"
                        variant="outlined"
                        fullWidth
                        type="text"
                        size="small"
                        value={addState}
                        onChange={(e) => setAddState(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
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
                            label="Country*"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Postal Code*"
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
                        options={[]}
                        //   getOptionLabel={(option) => option?.name?.common}
                        //   value={country}
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        //   onChange={(event, newValue) => {
                        //     setCountry(newValue);
                        //     setCountryName(newValue?.name?.common);
                        //   }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Branch*"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                  </div>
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

                            {renderPreview(
                              documents[key].file,
                              documents[key].url
                            )}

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
                                  <TextField
                                    {...params}
                                    fullWidth
                                    size="small"
                                  />
                                )}
                              />
                            </LocalizationProvider>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                  <div className="mb-0">
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={permission}
                          onChange={(e) => setPermission(e.target.checked)}
                        />
                      }
                      label="Apply Permission for Officer to Access Customer Portal*"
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
                      label="Is supervisor*"
                    />
                  </div>

                  <div className="col-sm-12">
                    {isSuper &&
                      (allSites?.length > 0 ? (
                        <div className="tableScroller">
                          <h5 className="colorHeadFive mb-2">
                            Supervisor Site Assignment
                          </h5>
                          <table className="table table-striped">
                            <thead style={{ whiteSpace: "nowrap" }}>
                              <tr>
                                <th scope="col">Assigned</th>
                                <th scope="col">Site Name</th>
                              </tr>
                            </thead>
                            <tbody style={{ whiteSpace: "nowrap" }}>
                              {allSites &&
                                allSites?.length > 0 &&
                                allSites?.map((item, i) => (
                                  <>
                                    <tr key={i}>
                                      <td>
                                        <FormControlLabel
                                          control={
                                            <Checkbox
                                              sx={{
                                                padding: "0px 0px 0px 15px",
                                              }}
                                              checked={selectedSites?.includes(
                                                item?._id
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
                      <Autocomplete
                        options={timeZones || []}
                        getOptionLabel={(option) => option}
                        value={selectedTimeZone}
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        onChange={(event, newValue) => {
                          setSelectedTimeZone(newValue);
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Time Zone*"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Payroll Employee Number*"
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
                          label="Hours*"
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
                          label="Hours*"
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
                          label="Hours*"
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
                          label="Hours*"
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
              <div className="col-sm-12 d-flex align-items-center">
                <button
                  className="btn btn-primary"
                  disabled={btnLoading}
                  onClick={handleSubmit}
                >
                  {btnLoading ? <Spinner /> : "Update"}
                </button>
                <Link
                  to="/officers/manage-officers"
                  className="btn btn-danger ms-3"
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

export default EditOfficer;
