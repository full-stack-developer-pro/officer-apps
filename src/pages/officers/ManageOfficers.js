import { useState, useRef, useEffect } from "react";
import Loader from "../../common/Loader";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import EmailThread from "../../components/EmailThread";
import Pagination from "../../components/Pagination";
import OfficerTypeBadge from "../../components/OfficerTypeBadge";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  Switch,
  TextField,
} from "@mui/material";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import * as XLSX from "xlsx";
import { PDFDocument, StandardFonts } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useAuth } from "../../authPages/AuthContext";

const reasonsList = [
  "No Show/No Call",
  "Tardiness",
  "Intoxicated on Duty",
  "Insubordination",
  "Asleep on Duty",
  "Poor Job Performance",
  "Unprofessional Conduct",
  "Use of Client Phone",
  "Refused Assignment",
  "Failure to Obey Orders",
  "Abandoned Post",
  "Abusive and/or Threatening",
  "Language and/or Behavior",
  "Calling Off In Violation of Policy",
  "Sexual Harassment",
  "Client Conflict",
  "Uniform Violation",
  "Other (Describe in Comment Section)",
];

const ManageOfficers = () => {
  const ref = useRef();
  const searchTimeoutRef = useRef(null);
  const templateCacheRef = useRef(new Map());
  const navigate = useNavigate();
  const { role } = useAuth();
  const { search } = useLocation();
  const [searchParams] = useSearchParams();
  const tempParam = searchParams.get("temp");
  const activeParam = searchParams.get("active");
  const isTemp =
    tempParam === "true" ? true : tempParam === "false" ? false : null;
  const isActive =
    activeParam === "true" ? true : activeParam === "false" ? false : null;
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allOfficers, setAllOfficers] = useState([]);
  const [filterOfficers, setFilterOfficers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOfficer, setSelectedOfficer] = useState({});
  const [deleteOfficerPop, setDeleteOfficerPop] = useState(false);
  const [passOfficerPop, setPassOfficerPop] = useState(false);
  const [forgotPasswordPopup, setForgotPasswordPopup] = useState(false);
  const [showEmailThreadModal, setShowEmailThreadModal] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confPassword, setConfPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [fireOfficerPop, setFireOfficerPop] = useState(false);
  const [hireDate, setHireDate] = useState(null);
  const [disciplinaryDate, setDisciplinaryDate] = useState(null);
  const [selectedReasons, setSelectedReasons] = useState([]);
  const [comments, setComments] = useState("");
  const [updatingOfficerId, setUpdatingOfficerId] = useState("");
  const [otpPopup, setOtpPopup] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newForgotPassword, setNewForgotPassword] = useState("");
  const [confForgotPassword, setConfForgotPassword] = useState("");
  const [showNewForgot, setShowNewForgot] = useState(false);
  const [showConfForgot, setShowConfForgot] = useState(false);
  // Map of officerId -> hours worked this week (from clock-in/out records)
  const [weeklyHoursMap, setWeeklyHoursMap] = useState({});
  const [weeklyHoursLoading, setWeeklyHoursLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    document.title = "Manage Officers || Officer Apps";
    window.scrollTo(0, 0);
    setPage(1);
    getAllOfficers(1, limit, searchTerm);
  }, [search]);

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

  const exportToExcel = async () => {
    try {
      setLoading(true);
      const filters = { dropdown: true };
      if (typeof isTemp === "boolean") filters.isTemp = isTemp;
      if (typeof isActive === "boolean") filters.isActive = isActive;
      const res = await DataService.getOfficers(filters);
      const officersToExport = res?.data?.data || allOfficers || [];

      if (!officersToExport || officersToExport.length === 0) {
        toast.error("No Data Available to Print");
        setLoading(false);
        return;
      }

      const formattedData = officersToExport.map((item, index) => ({
        "S. No.": index + 1,
        "User Name": item?.userName || "-",
        Name: `${item?.firstName || ""} ${item?.lastName || ""}`.trim() || "-",
        Email: item?.emailAddress || "-",
        Phone: item?.phoneNumber || "-",
        Organization: item?.organizationId?.firstName || "-",
        "Is Supervisor": item?.isSupervisor ? "Y" : "N",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Officers");
      XLSX.writeFile(workbook, "All_Officers.xlsx");
    } catch (err) {
      console.error("Failed to export officers to Excel", err);
      toast.error("Failed to export officers");
    } finally {
      setLoading(false);
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const getAllOfficers = (
    pageNumber = page,
    pageSize = limit,
    query = searchTerm,
  ) => {

    setLoading(true);
    const filters = { page: pageNumber, limit: pageSize };
    if (typeof isTemp === "boolean") filters.isTemp = isTemp;
    if (typeof isActive === "boolean") filters.isActive = isActive;
    if (query && query.trim()) {
      filters.search = query.trim();
    }
    DataService.getOfficers(filters)
      .then((data) => {
        const officers = data?.data?.data || [];
        setAllOfficers(officers);
        setFilterOfficers(officers);
        setTotalRecords(
          data?.data?.totalCount || data?.data?.count || officers.length,
        );

        const openId = searchParams.get("open");
        if (openId) {
          const officer = officers.find((o) => o._id === openId);
          if (officer) {
            setSelectedOfficer(officer);
            setShowEmailThreadModal(true);
          }
        }

        setLoading(false);
        // Fetch weekly hours after officers are loaded
        fetchWeeklyHours(officers);
      })
      .catch((error) => {
        toast.error("Failed to fetch Officers Details");
        console.error("Failed to fetch officers details", error);

        setLoading(false);
      });
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setPage(1);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      getAllOfficers(1, limit, value);
    }, 400);
  };

  const fetchWeeklyHours = async (officersList = allOfficers) => {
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
      // Group by officerId and sum hours
      const hoursMap = {};
      records.forEach((rec) => {
        let officerId = rec?.userId?._id || rec?.userId || rec?.officerDetails?._id;

        // Robust fallback matching using userName or employeeNumber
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
        if (diff > 24) diff = 24; // sanity cap
        hoursMap[officerId] = (hoursMap[officerId] || 0) + diff;
      });
      setWeeklyHoursMap(hoursMap);
    } catch (err) {
      console.error("Failed to load weekly hours:", err);
    } finally {
      setWeeklyHoursLoading(false);
    }
  };

  const resetFields = () => {
    setSelectedOfficer({});
    setOldPassword("");
    setNewPassword("");
    setConfPassword("");
    setHireDate(null);
    setDisciplinaryDate(null);
    setSelectedReasons([]);
    setComments("");
    setOtp(["", "", "", "", "", ""]);
    setNewForgotPassword("");
    setConfForgotPassword("");
    setShowOld(false);
    setShowNew(false);
    setShowConf(false);
    setShowNewForgot(false);
    setShowConfForgot(false);
  };

  const handleDeleteOfficer = () => {
    setBtnLoading(true);
    DataService.deleteOfficer(selectedOfficer._id).then(
      () => {
        toast.success(`Officer Deleted Successfully`);
        resetFields();
        getAllOfficers();
        setDeleteOfficerPop(false);
        setBtnLoading(false);
      },
      (error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage, {
          position: toast.POSITION.TOP_RIGHT,
        });
      },
    );
  };

  const handleFireOfficer = async () => {
    try {
      if (!hireDate) {
        toast.warning("Please select the Hire Date");
        return;
      }

      if (!disciplinaryDate) {
        toast.warning("Please select the Disciplinary Action Date");
        return;
      }

      if (disciplinaryDate < hireDate) {
        toast.warning("Disciplinary Date cannot be earlier than Hire Date");
        return;
      }
      setBtnLoading(true);
      const payload = {
        userId: selectedOfficer?._id,
        hireDate: hireDate ? hireDate.toISOString() : "",
        actionDate: disciplinaryDate ? disciplinaryDate.toISOString() : "",
        reasonsForAction: selectedReasons,
        comments,
      };
      await DataService.fireOfficer(payload);
      toast.success("Officer disciplinary action recorded successfully!");
      setFireOfficerPop(false);
      resetFields();
      getAllOfficers();
    } catch (error) {
      console.error("Fire Officer Error:", error);
      const resMessage =
        error?.response?.data?.message ||
        "Failed to record disciplinary action";
      toast.error(resMessage);
    } finally {
      setBtnLoading(false);
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setBtnLoading(true);
    if (newPassword === confPassword) {
      const data = {};
      data.oldPassword = oldPassword;
      data.newPassword = newPassword;
      data.confirmPassword = confPassword;
      DataService.ChangeOfficerPass(selectedOfficer?._id, data)
        .then(() => {
          getAllOfficers();
          setPassOfficerPop(false);
          resetFields();
          toast.success("Password Changed Successfully!");
          setBtnLoading(false);
        })
        .catch((error) => {
          setBtnLoading(false);
          const resMessage = error?.response?.data?.message;
          toast.error(resMessage);
        });
    } else {
      toast.error("Passwords not matching!");
      setBtnLoading(false);
    }
  };

  const prefillUserDetails = async (pdfBytes, officerName = "") => {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.registerFontkit(fontkit);

    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const pages = pdfDoc.getPages();

    pages[18].drawText(officerName, {
      x: 190,
      y: 420,
      size: 12,
      font: timesRomanFont,
    });
    pages[19].drawText(officerName, {
      x: 160,
      y: 95,
      size: 12,
      font: timesRomanFont,
    });
    pages[20].drawText(officerName, {
      x: 120,
      y: 625,
      size: 12,
      font: timesRomanFont,
    });
    pages[20].drawText(officerName, {
      x: 100,
      y: 270,
      size: 12,
      font: timesRomanFont,
    });

    pdfDoc.setTitle("Security Base Group, Inc.");
    pdfDoc.setAuthor("Security Base Group, Inc.");
    pdfDoc.setSubject("SBG Handbook");

    return await pdfDoc.save();
  };

  const addSignatureToDocument = async (pdfBytes, signatureBytes, signDate) => {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const signatureImage = await pdfDoc.embedPng(signatureBytes);
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const pages = pdfDoc.getPages();

    pages[18].drawImage(signatureImage, {
      x: 190,
      y: 380,
      width: 50,
      height: 20,
    });
    pages[20].drawImage(signatureImage, {
      x: 90,
      y: 230,
      width: 50,
      height: 20,
    });

    const dateStr = signDate || moment().format("DD-MM-YYYY");
    pages[19].drawText(dateStr, {
      x: 70,
      y: 660,
      size: 12,
      font: timesRomanFont,
    });
    pages[20].drawText(dateStr, {
      x: 120,
      y: 178,
      size: 12,
      font: timesRomanFont,
    });

    return await pdfDoc.save();
  };

  const dataURLToUint8Array = (dataURL) => {
    const base64 = dataURL.split(",")[1];
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };

  const handleGenerateOfficerPdf = async (officer) => {
    try {
      let { _id, firstName, lastName, officerSign, officerSignDate } =
        officer;

      if (!officerSign) {
        try {
          const detailRes = await DataService.getOfficersById(_id);
          const fullOfficer = detailRes?.data?.data || detailRes?.data;
          if (fullOfficer?.officerSign) {
            officerSign = fullOfficer.officerSign;
            officerSignDate = fullOfficer.officerSignDate || officerSignDate;
          }
        } catch (fetchErr) {
          console.error("Failed to fetch officer signature on demand:", fetchErr);
        }
      }

      if (!officerSign)
        return toast.error("No stored signature for this officer.");
      let prefilledBytes = templateCacheRef.current.get(_id);
      if (!prefilledBytes) {
        const blankResp = await fetch("/sign-document.pdf");
        if (!blankResp.ok) throw new Error("Failed to fetch blank PDF");

        const blankBytes = await blankResp.arrayBuffer();
        prefilledBytes = await prefillUserDetails(
          blankBytes,
          `${firstName} ${lastName}`,
        );
        templateCacheRef.current.set(_id, prefilledBytes);
      }
      const signatureBytes = dataURLToUint8Array(officerSign);
      const signedPdfBytes = await addSignatureToDocument(
        prefilledBytes,
        signatureBytes,
        officerSignDate,
      );
      const url = URL.createObjectURL(
        new Blob([signedPdfBytes], { type: "application/pdf" }),
      );
      window.open(url, "_blank");
    } catch (err) {
      console.error(err);
      toast.error(`Could not generate PDF: ${err.message || err}`);
    }
  };

  const filterData = (e) => {
    const searchTerm = e?.toLowerCase().trim();
    if (!searchTerm) {
      setFilterOfficers(allOfficers);
      return;
    }
    const results = allOfficers?.filter(
      (officer) =>
        officer?.firstName?.toLowerCase().includes(searchTerm) ||
        officer?.lastName?.toLowerCase().includes(searchTerm),
    );
    setFilterOfficers(results);
  };

  const handleStatusToggle = (id, isActive) => {
    setUpdatingOfficerId(id);
    DataService.updateOfficerById(id, { isActive })
      .then(() => {
        toast.success("Officer status updated successfully");
        getAllOfficers();
      })
      .catch(() => toast.error("Failed to update status"))
      .finally(() => setUpdatingOfficerId(null));
  };

  const handleOtpChange = (e, index) => {
    const value = e.target.value.replace(/\D/g, "");
    const newOtpArray = [...otp];
    newOtpArray[index] = value;
    setOtp(newOtpArray);
    if (value && index < 5) {
      const next = document.getElementById(`otp-${index + 1}`);
      if (next) next.focus();
    }
  };

  const handleOtpBackspace = (e, index) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      const prev = document.getElementById(`otp-${index - 1}`);
      if (prev) prev.focus();
    }
  };

  const sendOtp = () => {
    setBtnLoading(true);
    DataService.officerForgotPassword({ officerId: selectedOfficer?._id })
      .then(() => {
        setForgotPasswordPopup(false);
        setOtpPopup(true);
        toast.success("OTP sent successfully to admin email");
        setBtnLoading(false);
      })
      .catch((error) => {
        setBtnLoading(false);
        const resMessage =
          error?.response?.data?.message || "Failed to send OTP";
        toast.error(resMessage);
      });
  };

  const handleResetPassword = () => {
    if (newForgotPassword !== confForgotPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    if (otp.some((digit) => digit === "")) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    setBtnLoading(true);
    const payload = {
      otp: otp.join(""),
      newPassword: newForgotPassword,
      confirmPassword: confForgotPassword,
    };

    DataService.officerVerifyOtp(payload)
      .then(() => {
        toast.success("Password reset successfully!");
        setOtpPopup(false);
        resetFields();
        setBtnLoading(false);
      })
      .catch((error) => {
        setBtnLoading(false);
        const resMessage =
          error?.response?.data?.message || "Failed to reset password";
        toast.error(resMessage);
      });
  };
  return (
    <>
      {loading && <Loader />}
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Manage Officers"
            menu="Officers"
            toggleSidebar={toggleSidebar}
          />
          <div className="officersSec">
            <div className="row align-items-center mb-3 gy-2">
              <div className="col-12 col-md-6">
                <h3 className="colorHeadThree mb-0">
                  {isActive ? "Active Officers" : "Inactive Officers"}
                </h3>
                <div className="row mt-2">
                  <div className="col-12 col-sm-8 col-md-8">
                    <form autoComplete="off">
                      <TextField
                        label="Search by name, username, email, phone"
                        placeholder="Search officer by name, username, email, phone..."
                        variant="outlined"
                        autoComplete="new-password"
                        name="random-search-input"
                        fullWidth
                        size="small"
                        sx={{ background: "#fff" }}
                        type="search"
                        value={searchTerm}
                        onChange={(e) => handleSearchChange(e.target.value)}
                      />
                    </form>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 text-md-right d-flex flex-wrap justify-content-start justify-content-md-end gap-2 mt-2 mt-md-0">
                <Link
                  to="/officers/manage-officers/add-officer"
                  className="btn btn-primary flex-fill flex-md-grow-0"
                >
                  <i className="fas fa-user-circle me-2" />
                  Add Officer
                </Link>
                <button
                  className="btn btn-primary flex-fill flex-md-grow-0"
                  onClick={exportToExcel}
                  disabled={loading}
                >
                  Download Sheet <i className="far fa-file-excel ms-2" />
                </button>
              </div>
            </div>

            {/* ── Hours Worked Legend ── */}
            <div className="d-flex flex-wrap gap-3 align-items-center mb-3 px-1" style={{ fontSize: "12px" }}>
              <span className="fw-bold" style={{ color: "#555" }}>
                Hours Worked Legend (current week: {moment().startOf("isoWeek").format("MMM D")} &ndash; {moment().endOf("isoWeek").format("MMM D, YYYY")}):
              </span>
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#2e7d32", display: "inline-block" }} />
                <span style={{ color: "#555" }}>Green: under 32 hrs (lighter workload)</span>
              </span>
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#e6a800", display: "inline-block" }} />
                <span style={{ color: "#555" }}>Amber: 32–39.9 hrs (getting full)</span>
              </span>
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#d32f2f", display: "inline-block" }} />
                <span style={{ color: "#555" }}>Red: 40+ hrs (at/over limit)</span>
              </span>
            </div>

            {filterOfficers?.length > 0 ? (
              <>
                <Pagination
                  page={page}
                  limit={limit}
                  totalRecords={totalRecords}
                  onPageChange={(newPage) => {
                    setPage(newPage);
                    getAllOfficers(newPage, limit, searchTerm);
                  }}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setPage(1);
                    getAllOfficers(1, newLimit, searchTerm);
                  }}
                />
                <div className="tableScroller mt-3">
                  <table className="table table-striped table-bordered">
                    <thead style={{ whiteSpace: "nowrap" }}>
                      <tr>
                        <th scope="col">Action</th>
                        <th scope="col" className="text-center">Email Admin</th>
                        <th scope="col">User Name</th>
                        <th scope="col">Name</th>
                        <th scope="col">Email</th>
                        <th scope="col">Phone</th>
                        <th scope="col">Organization</th>
                        <th scope="col">Notes</th>
                        <th scope="col">Is Supervisor</th>
                        <th scope="col" className="text-center"
                          title="Total hours clocked in this week (Mon–today) based on actual clock-in/out records. Green: <32 hrs, Amber: 32-39.9 hrs, Red: 40+ hrs.">
                          Hours This Week
                          {weeklyHoursLoading && (
                            <i className="fas fa-spinner fa-spin ms-1" style={{ fontSize: "11px", opacity: 0.7 }} />
                          )}
                        </th>
                        <th className="text-center" scope="col">
                          Documents
                        </th>
                      </tr>
                    </thead>
                    <tbody style={{ whiteSpace: "nowrap" }}>
                      {filterOfficers &&
                        filterOfficers?.length > 0 &&
                        filterOfficers?.map((item, i) => (
                          <tr key={i}>
                            <td>
                              <div className="tIco">
                                <i
                                  className="fas fa-pencil-alt me-3"
                                  title="Edit Officer"
                                  onClick={() =>
                                    navigate(
                                      `/officers/manage-officers/update-officer/${item?._id}`,
                                    )
                                  }
                                />{" "}
                                <i
                                  className="fas fa-trash-alt me-3"
                                  title="Delete Officer"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedOfficer(item);
                                    setDeleteOfficerPop(true);
                                  }}
                                />{" "}
                                <i
                                  className="fas fa-key me-3"
                                  title="Change Password"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedOfficer(item);
                                    setPassOfficerPop(true);
                                  }}
                                />
                                <i
                                  className="fas fa-unlock-alt me-3"
                                  title="Forgot Password"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedOfficer(item);
                                    setForgotPasswordPopup(true);
                                  }}
                                />
                                <i
                                  className="fas fa-user-alt-slash me-3"
                                  title="Fire Officer"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedOfficer(item);
                                    setHireDate(
                                      item?.hireDate
                                        ? dayjs(item.hireDate)
                                        : item?.createdAt
                                          ? dayjs(item.createdAt)
                                          : null,
                                    );
                                    setFireOfficerPop(true);
                                  }}
                                />
                                <Switch
                                  checked={item?.isActive}
                                  onChange={(e) =>
                                    handleStatusToggle(
                                      item?._id,
                                      e.target.checked,
                                    )
                                  }
                                  disabled={updatingOfficerId === item?._id}
                                  size="small"
                                  sx={{
                                    "& .MuiSwitch-switchBase.Mui-checked": {
                                      color: "#2e7d32",
                                    },
                                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                                    {
                                      backgroundColor: "#2e7d32",
                                    },
                                    "& .MuiSwitch-track": {
                                      backgroundColor: "#d32f2f",
                                    },
                                    "& .MuiSwitch-thumb": {
                                      color: item?.isActive
                                        ? "#2e7d32"
                                        : "#d32f2f",
                                    },
                                    transform: "scale(0.98)",
                                    marginRight: "0px",
                                    marginLeft: "-5px",
                                  }}
                                />
                              </div>
                            </td>
                            <td className="text-center">
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setSelectedOfficer(item);
                                  setShowEmailThreadModal(true);
                                }}
                                style={{
                                  padding: "4px 8px",
                                  fontSize: "11px",
                                  fontWeight: "700",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.5px",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px"
                                }}
                              >
                                <i className="fas fa-envelope" /> Email
                              </button>
                            </td>
                            <td>
                              <p className="tData">{item?.userName}</p>
                            </td>
                            <td>
                              <p className="tData">
                                {item?.firstName} {item?.lastName}
                              </p>
                            </td>
                            <td>
                              <p className="tData">{item?.emailAddress}</p>
                            </td>
                            <td>
                              <p className="tData">{item?.phoneNumber}</p>
                            </td>
                            <td>
                              <OfficerTypeBadge
                                organizationId={item?.organizationId}
                              />
                            </td>
                            <td>
                              {item?.notes ? (
                                <div className="notesData">
                                  <div className="notesScroller">
                                    <p className="tData">{item?.notes}</p>
                                  </div>
                                </div>
                              ) : (
                                <p className="tData">-</p>
                              )}
                            </td>

                            <td>
                              <p className="tData">
                                {item?.isSupervisor ? "Y" : "N"}
                              </p>
                            </td>
                            <td className="text-center">
                              {(() => {
                                const hrs = weeklyHoursMap[item?._id];
                                if (weeklyHoursLoading && hrs === undefined) {
                                  return <span style={{ color: "#aaa", fontSize: "12px" }}>...</span>;
                                }
                                if (hrs === undefined) {
                                  return (
                                    <span
                                      style={{
                                        fontSize: "11px",
                                        color: "#aaa",
                                        fontStyle: "italic",
                                      }}
                                    >
                                      No data
                                    </span>
                                  );
                                }
                                const rounded = hrs.toFixed(1);
                                const badgeColor =
                                  hrs >= 40
                                    ? "#d32f2f"
                                    : hrs >= 32
                                      ? "#e6a800"
                                      : "#2e7d32";
                                return (
                                  <span
                                    title={`${rounded} hrs clocked in Mon–today`}
                                    style={{
                                      display: "inline-block",
                                      background: badgeColor,
                                      color: "#fff",
                                      borderRadius: "12px",
                                      padding: "3px 10px",
                                      fontSize: "12px",
                                      fontWeight: "700",
                                      whiteSpace: "nowrap",
                                      minWidth: "60px",
                                    }}
                                  >
                                    {rounded} hrs
                                  </span>
                                );
                              })()}
                            </td>
                            <td>
                              <div className="d-flex justify-content-around gap-1">
                                {[
                                  {
                                    key: "w4",
                                    label: "W4",
                                    icon: "fa-file-invoice-dollar",
                                    color: "#0d6efd",
                                  },
                                  {
                                    key: "i9",
                                    label: "I9",
                                    icon: "fa-passport",
                                    color: "#6610f2",
                                  },
                                  {
                                    key: "handbook",
                                    label: "Handbook",
                                    icon: "fa-book-open",
                                    color: "#198754",
                                  },
                                  {
                                    key: "employeeRecord",
                                    label: "Employee Record",
                                    icon: "fa-file-alt",
                                    color: "#fd7e14",
                                  },
                                  {
                                    key: "anti_harassment",
                                    label: "Anti-harassment Policy",
                                    icon: "fa-shield-alt",
                                    color: "#dc3545",
                                  },
                                  {
                                    key: "zero_tolerance",
                                    label: "Zero Tolerance Policy",
                                    icon: "fa-ban",
                                    color: "#0891b2",
                                  },
                                ].map((doc) => {
                                  const docData = item?.[doc.key];
                                  const url = docData?.path || docData;
                                  const isAvailable = !!url;

                                  return (
                                    <i
                                      key={doc.key}
                                      className={`fas ${doc.icon} offDocIco ${isAvailable ? "" : "disabled"
                                        }`}
                                      title={
                                        isAvailable
                                          ? `View ${doc.label}`
                                          : `${doc.label} Not Available`
                                      }
                                      style={{
                                        cursor: "pointer",
                                        fontSize: "16px",
                                        color: isAvailable ? doc.color : "#ccc",
                                      }}
                                      onClick={() => {
                                        if (isAvailable) {
                                          window.open(url, "_blank");
                                        } else {
                                          toast.error(
                                            `${doc.label} not available for this officer`,
                                          );
                                        }
                                      }}
                                    />
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <Pagination
                  page={page}
                  limit={limit}
                  totalRecords={totalRecords}
                  onPageChange={(newPage) => {
                    setPage(newPage);
                    getAllOfficers(newPage, limit, searchTerm);
                  }}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setPage(1);
                    getAllOfficers(1, newLimit, searchTerm);
                  }}
                />
              </>
            ) : (
              !loading && (
                <div className="text-center mt-4">
                  <img src={NotFound} alt="noData" className="noData mb-2" />
                  <p className="m-0">No Officers Found.</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
      <Modal
        show={deleteOfficerPop}
        onHide={() => {
          resetFields();
          setDeleteOfficerPop(false);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>{selectedOfficer?.firstName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <p className="mb-0">
              Are you sure you want to Delete this Officer?
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDeleteOfficer}
            disabled={btnLoading}
          >
            {btnLoading ? <Spinner /> : "Delete"}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setDeleteOfficerPop(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
      <Modal
        show={passOfficerPop}
        onHide={() => {
          resetFields();
          setPassOfficerPop(false);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Change Password for {selectedOfficer?.firstName || "this officer"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <TextField
              label="Old Password*"
              variant="outlined"
              fullWidth
              type={showOld ? "text" : "password"}
              size="small"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <i
                    className={`fas ${showOld ? "fa-eye-slash" : "fa-eye"}`}
                    style={{ cursor: "pointer", fontSize: "16px" }}
                    onClick={() => setShowOld(!showOld)}
                  ></i>
                ),
              }}
            />
          </div>
          <div className="mb-3">
            <TextField
              label="New Password*"
              variant="outlined"
              fullWidth
              type={showNew ? "text" : "password"}
              size="small"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <i
                    className={`fas ${showNew ? "fa-eye-slash" : "fa-eye"}`}
                    style={{ cursor: "pointer", fontSize: "16px" }}
                    onClick={() => setShowNew(!showNew)}
                  ></i>
                ),
              }}
            />
          </div>
          <div className="mb-0">
            <TextField
              label="Confirm Password*"
              variant="outlined"
              fullWidth
              type={showConf ? "text" : "password"}
              size="small"
              value={confPassword}
              onChange={(e) => setConfPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <i
                    className={`fas ${showConf ? "fa-eye-slash" : "fa-eye"}`}
                    style={{ cursor: "pointer", fontSize: "16px" }}
                    onClick={() => setShowConf(!showConf)}
                  ></i>
                ),
              }}
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleChangePassword}
            disabled={btnLoading}
          >
            {btnLoading ? <Spinner /> : "Change Password"}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setPassOfficerPop(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
      {showEmailThreadModal && selectedOfficer?._id && (
        <EmailThread
          contextId={selectedOfficer._id}
          contextModel="Officer"
          recipientEmail={selectedOfficer.emailAddress}
          show={showEmailThreadModal}
          onHide={() => {
            setShowEmailThreadModal(false);
            setSelectedOfficer({});
          }}
          notificationLinkType="Officer"
        />
      )}
      <Modal
        show={forgotPasswordPopup}
        onHide={() => {
          resetFields();
          setForgotPasswordPopup(false);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Forgot Password for {selectedOfficer?.firstName || "this officer"} ?
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-center mb-0">
            No issue. We will send OTP to admin email.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={sendOtp}
            disabled={btnLoading}
          >
            {btnLoading ? <Spinner /> : "Send OTP"}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setForgotPasswordPopup(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
      <Modal
        show={otpPopup}
        onHide={() => {
          resetFields();
          setOtpPopup(false);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Reset Password for {selectedOfficer?.firstName || "this officer"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="mb-4">
            <label className="form-label d-block mb-2 text-center">
              Enter OTP*
            </label>
            <div
              className="d-flex justify-content-center"
              style={{ gap: "8px" }}
            >
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <TextField
                  key={index}
                  id={`otp-${index}`}
                  inputProps={{
                    maxLength: 1,
                    style: { textAlign: "center", fontSize: "20px" },
                  }}
                  variant="outlined"
                  size="small"
                  value={otp[index] || ""}
                  onChange={(e) => handleOtpChange(e, index)}
                  onKeyDown={(e) => handleOtpBackspace(e, index)}
                  style={{ width: "45px" }}
                />
              ))}
            </div>
          </div>
          <div className="mb-3">
            <TextField
              label="New Password*"
              variant="outlined"
              fullWidth
              type={showNewForgot ? "text" : "password"}
              size="small"
              value={newForgotPassword}
              onChange={(e) => setNewForgotPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <i
                    className={`fas ${showNewForgot ? "fa-eye-slash" : "fa-eye"
                      }`}
                    style={{ cursor: "pointer", fontSize: "16px" }}
                    onClick={() => setShowNewForgot(!showNewForgot)}
                  ></i>
                ),
              }}
            />
          </div>
          <div className="mb-0">
            <TextField
              label="Confirm Password*"
              variant="outlined"
              fullWidth
              type={showConfForgot ? "text" : "password"}
              size="small"
              value={confForgotPassword}
              onChange={(e) => setConfForgotPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <i
                    className={`fas ${showConfForgot ? "fa-eye-slash" : "fa-eye"
                      }`}
                    style={{ cursor: "pointer", fontSize: "16px" }}
                    onClick={() => setShowConfForgot(!showConfForgot)}
                  ></i>
                ),
              }}
            />
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleResetPassword}
            disabled={btnLoading}
          >
            {btnLoading ? <Spinner /> : "Reset Password"}
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setOtpPopup(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={fireOfficerPop}
        onHide={() => {
          setFireOfficerPop(false);
          resetFields();
        }}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Fire Officer - {selectedOfficer?.firstName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="mb-3">
              <TextField
                label="Name of Officer"
                variant="outlined"
                fullWidth
                size="small"
                value={`${selectedOfficer?.firstName || ""} ${selectedOfficer?.lastName || ""
                  }`}
                InputProps={{ readOnly: true }}
              />
            </div>
            <div className="row mb-3">
              <div className="col-md-6">
                <DatePicker
                  label="Hire Date/Rehire Date"
                  value={hireDate}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      size: "small",
                    },
                  }}
                  onChange={(newValue) => setHireDate(newValue)}
                />
              </div>
              <div className="col-md-6">
                <DatePicker
                  label="Date of Disciplinary Action"
                  value={disciplinaryDate}
                  onChange={(newValue) => setDisciplinaryDate(newValue)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      size: "small",
                    },
                  }}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">
                Reason for Disciplinary Action:
              </label>
              <FormGroup>
                <div className="row ps-3">
                  {reasonsList?.map((reason, idx) => (
                    <div className="col-md-6" key={idx}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={selectedReasons.includes(reason)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedReasons((prev) => [...prev, reason]);
                              } else {
                                setSelectedReasons((prev) =>
                                  prev.filter((r) => r !== reason),
                                );
                              }
                            }}
                          />
                        }
                        label={reason}
                      />
                    </div>
                  ))}
                </div>
              </FormGroup>
            </div>

            <div>
              <TextField
                label="Comments"
                variant="outlined"
                fullWidth
                multiline
                rows={3}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
            </div>
          </LocalizationProvider>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleFireOfficer}
            disabled={btnLoading}
          >
            {btnLoading ? <Spinner /> : "Submit"}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setFireOfficerPop(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ManageOfficers;
