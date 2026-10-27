import { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import { TextField } from "@mui/material";
import { Link } from "react-router-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as XLSX from "xlsx";
import html2pdf from "html2pdf.js";
import PostAddIcon from "@mui/icons-material/PostAdd";
import { generateWorkOrderPDF } from "../../utils/pdfGenerator";
import moment from "moment";

const ManageOrganizations = () => {
  const ref = useRef();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const groupParam = searchParams.get("organizationGroup");
  const activeParam = searchParams.get("isActive");
  const permanentParam = searchParams.get("isPermanent");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allOrganizations, setAllOrganizations] = useState([]);
  const [filterOrganizations, setFilterOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState({});
  const [deleteOrgPop, setDeleteOrgPop] = useState(false);
  const [passOrgPop, setPassOrgPop] = useState(false);
  const [forgotPasswordPopup, setForgotPasswordPopup] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confPassword, setConfPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [otpPopup, setOtpPopup] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newForgotPassword, setNewForgotPassword] = useState("");
  const [confForgotPassword, setConfForgotPassword] = useState("");
  const [showNewForgot, setShowNewForgot] = useState(false);
  const [showConfForgot, setShowConfForgot] = useState(false);
  const [workOrderStatuses, setWorkOrderStatuses] = useState({});
  const [v2WorkOrdersModal, setV2WorkOrdersModal] = useState(false);
  const [currentOrgV2WorkOrders, setCurrentOrgV2WorkOrders] = useState([]);
  const [pdfLoadingId, setPdfLoadingId] = useState(null);

  useEffect(() => {
    document.title = "Manage Organizations || Officer Apps";
    window.scrollTo(0, 0);
    getAllOrganizations();
  }, [groupParam, activeParam, permanentParam]);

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

  const exportToExcel = () => {
    if (!allOrganizations || allOrganizations.length === 0) {
      toast.error("No Data Available to Print");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const formattedData = allOrganizations.map((item, index) => ({
        "S. No.": index + 1,
        "User Name": item?.userName || "-",
        "Organization Name": item?.firstName || "-",
        Email: item?.emailAddress || "-",
        Phone: item?.phoneNumber || "-",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Organizations");
      XLSX.writeFile(workbook, "All_Organizations.xlsx");

      setLoading(false);
    }, 1500);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const getAllOrganizations = () => {
    ref.current.continuousStart();
    setLoading(true);

    const filters = { role: "organization", dropdown: true };

    if (groupParam) filters.organizationGroup = groupParam;
    if (activeParam !== null) filters.isActive = activeParam === "true";
    if (permanentParam !== null) filters.isTemp = permanentParam === "false";

    const p1 = DataService.getOfficers(filters);
    const p2 = DataService.getAllWorkOrderStatuses().catch((err) => {
      console.warn(
        "Failed to fetch Work Order Statuses (possibly missing endpoint):",
        err,
      );
      return { data: { data: {} } };
    });

    Promise.all([p1, p2])
      .then(([orgData, statusData]) => {
        setAllOrganizations(orgData?.data?.data);
        setFilterOrganizations(orgData?.data?.data);
        setWorkOrderStatuses(statusData?.data?.data || {});
        ref.current.complete();
        setLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch Organizations Details");
        console.error("Failed to fetch organizations details", error);
        ref.current.complete();
        setLoading(false);
      });
  };

  const resetFields = () => {
    setSelectedOrganization({});
    setOldPassword("");
    setNewPassword("");
    setConfPassword("");
    setOtp(["", "", "", "", "", ""]);
    setNewForgotPassword("");
    setConfForgotPassword("");
    setShowOld(false);
    setShowNew(false);
    setShowConf(false);
    setShowNewForgot(false);
    setShowConfForgot(false);
  };

  const handleDeleteOrganization = () => {
    setBtnLoading(true);
    DataService.deleteOfficer(selectedOrganization._id).then(
      () => {
        toast.success(`Organization Deleted Successfully`);
        resetFields();
        getAllOrganizations();
        setDeleteOrgPop(false);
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

  const handleChangePassword = (e) => {
    e.preventDefault();
    setBtnLoading(true);
    if (newPassword === confPassword) {
      const data = {};
      data.oldPassword = oldPassword;
      data.newPassword = newPassword;
      data.confirmPassword = confPassword;
      DataService.ChangeOfficerPass(selectedOrganization?._id, data)
        .then(() => {
          getAllOrganizations();
          setPassOrgPop(false);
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

  const filterData = (e) => {
    const searchTerm = e?.toLowerCase().trim();
    if (!searchTerm) {
      setFilterOrganizations(allOrganizations);
      return;
    }
    const results = allOrganizations?.filter((org) =>
      org?.firstName?.toLowerCase().includes(searchTerm),
    );
    setFilterOrganizations(results);
  };

  const handleOtpChange = (e, index) => {
    const value = e.target.value.replace(/\\D/g, "");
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
    DataService.officerForgotPassword({ officerId: selectedOrganization?._id })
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
  const handleDownloadWorkOrder = async (orgId) => {
    const workOrder = workOrderStatuses[orgId];
    if (!workOrder) return;

    setLoading(true);
    try {
      const response = await DataService.getWorkOrderById(workOrder._id);
      if (response.data.success) {
        await generateWorkOrderPDF(response.data.data);
      } else {
        toast.error("Could not fetch Work Order details");
      }
    } catch (error) {
      console.error("Error fetching work order for PDF", error);
      toast.error("Failed to generate PDF");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenV2WorkOrders = async (org) => {
    setSelectedOrganization(org);
    setLoading(true);
    try {
      const res = await DataService.getWorkOrdersV2ByOrgId(org._id);
      const data = res.data?.data || res.data;
      setCurrentOrgV2WorkOrders(
        data ? (Array.isArray(data) ? data : [data]) : [],
      );
      setV2WorkOrdersModal(true);
    } catch (err) {
      toast.error("Failed to load V2 work orders");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadV2Pdf = (id, htmlContent, title) => {
    if (!htmlContent) return;
    setPdfLoadingId(id);
    const element = document.createElement("div");
    element.innerHTML = htmlContent;
    element.style.width = "7.5in";
    element.style.padding = "0";
    element.style.fontFamily = "Helvetica, Arial, sans-serif";

    const style = document.createElement("style");
    style.innerHTML = `
        * { box-sizing: border-box; }
        p, h1, h2, h3, h4, h5, h6, li, tr, blockquote {
            page-break-inside: avoid;
            break-inside: avoid;
        }
        p { margin-bottom: 0; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }
        th, td { border: 1px solid #dee2e6; padding: 0.75rem; vertical-align: top; }
        ul, ol { padding-left: 2rem; margin-bottom: 1rem; }
        .text-primary { color: #007bff; }
    `;
    element.appendChild(style);

    const opt = {
      margin: 0.5,
      filename: `${title || "WorkOrder"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      pagebreak: { mode: ["avoid-all", "css", "legacy"] },
    };
    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => setPdfLoadingId(null));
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
            title="Manage Organizations"
            menu="Organizations"
            toggleSidebar={toggleSidebar}
          />
          <div className="officersSec">
            <div className="row align-items-center mb-3 gy-2">
              <div className="col-12 col-md-6">
                <h3 className="colorHeadThree mb-0">
                  {groupParam ? `${groupParam} ` : ""}
                  Organizations List
                  {activeParam !== null
                    ? ` (${activeParam === "true" ? "Active" : "Inactive"})`
                    : ""}
                </h3>
                <div className="row mt-2">
                  <div className="col-12 col-sm-8 col-md-8">
                    <form autoComplete="off">
                      <TextField
                        label="Search organization by name"
                        variant="outlined"
                        autoComplete="new-password"
                        name="random-search-input"
                        fullWidth
                        size="small"
                        sx={{ background: "#fff" }}
                        type="search"
                        onChange={(e) => filterData(e.target.value)}
                      />
                    </form>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6 text-md-right d-flex flex-wrap justify-content-start justify-content-md-end gap-2 mt-2 mt-md-0">
                <Link
                  to="/organizations/add-organization"
                  className="btn btn-primary flex-fill flex-md-grow-0"
                >
                  <i className="fas fa-building me-2" />
                  Add Organization
                </Link>
                <Link to="/work-order-v2/create" className="btn btn-primary flex-fill flex-md-grow-0">
                  <i className="fas fa-plus me-2" />
                  Work Order V2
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
            {filterOrganizations?.length > 0 ? (
              <div className="tableScroller">
                <table className="table table-striped table-bordered">
                  <thead style={{ whiteSpace: "nowrap" }}>
                    <tr>
                      <th scope="col">Action</th>
                      <th scope="col">User Name</th>
                      <th scope="col">Organization Name</th>
                      <th scope="col">Email</th>
                      <th scope="col">Phone</th>
                      <th scope="col">Notes</th>
                      <th scope="col">Documents</th>
                    </tr>
                  </thead>
                  <tbody style={{ whiteSpace: "nowrap" }}>
                    {filterOrganizations &&
                      filterOrganizations?.length > 0 &&
                      filterOrganizations?.map((item, i) => (
                        <tr key={i}>
                          <td>
                            <div className="tIco">
                              <i
                                className="fas fa-pencil-alt me-3"
                                title="Edit Organization"
                                onClick={() =>
                                  navigate(
                                    `/organizations/edit-organization/${item?._id}`,
                                  )
                                }
                              />{" "}
                              <i
                                className="fas fa-trash-alt me-3"
                                title="Delete Organization"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setSelectedOrganization(item);
                                  setDeleteOrgPop(true);
                                }}
                              />{" "}
                              <i
                                className="fas fa-key me-3"
                                title="Change Password"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setSelectedOrganization(item);
                                  setPassOrgPop(true);
                                }}
                              />
                              <i
                                className="fas fa-unlock-alt me-3"
                                title="Forgot Password"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setSelectedOrganization(item);
                                  setForgotPasswordPopup(true);
                                }}
                              />
                            </div>
                          </td>
                          <td>
                            <p className="tData">{item?.userName}</p>
                          </td>
                          <td>
                            <p className="tData">{item?.firstName}</p>
                          </td>
                          <td>
                            <p className="tData">{item?.emailAddress}</p>
                          </td>
                          <td>
                            <p className="tData">{item?.phoneNumber}</p>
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
                            <div className="d-flex gap-2">
                              <div
                                style={{
                                  height: "25px",
                                  width: "25px",
                                  cursor: "pointer",
                                }}
                                className={`border rounded-circle d-flex align-items-center justify-content-center ${workOrderStatuses[item?._id] ? "bg-light-success border-success" : "bg-light-secondary border-secondary"}`}
                                onClick={() =>
                                  navigate(
                                    `/organizations/${item?._id}/work-orders`,
                                  )
                                }
                              >
                                <i
                                  className={`fas fa-book ${workOrderStatuses[item?._id] ? "text-success" : "text-secondary"}`}
                                  title="View Work Orders"
                                ></i>
                              </div>
                              <div
                                style={{
                                  height: "25px",
                                  width: "25px",
                                  cursor: "pointer",
                                }}
                                className={`border rounded-circle d-flex align-items-center justify-content-center bg-light-primary border-primary`}
                                onClick={() => handleOpenV2WorkOrders(item)}
                              >
                                <i
                                  className="fas fa-file-alt text-primary"
                                  title="View V2 Work Orders"
                                ></i>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              !loading && (
                <div className="text-center mt-4">
                  <img src={NotFound} alt="noData" className="noData mb-2" />
                  <p className="m-0">No Organizations Found.</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      <Modal
        show={deleteOrgPop}
        onHide={() => {
          resetFields();
          setDeleteOrgPop(false);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>{selectedOrganization?.firstName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <p className="mb-0">
              Are you sure you want to Delete this Organization?
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDeleteOrganization}
            disabled={btnLoading}
          >
            {btnLoading ? <Spinner /> : "Delete"}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setDeleteOrgPop(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={passOrgPop}
        onHide={() => {
          resetFields();
          setPassOrgPop(false);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Change Password for{" "}
            {selectedOrganization?.firstName || "this organization"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <TextField
              label="Old Password"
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
                    onClick={() => setShowOld(!showOld)}
                    style={{ cursor: "pointer" }}
                  />
                ),
              }}
            />
          </div>
          <div className="mb-3">
            <TextField
              label="New Password"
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
                    onClick={() => setShowNew(!showNew)}
                    style={{ cursor: "pointer" }}
                  />
                ),
              }}
            />
          </div>
          <div className="mb-3">
            <TextField
              label="Confirm Password"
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
                    onClick={() => setShowConf(!showConf)}
                    style={{ cursor: "pointer" }}
                  />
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
              setPassOrgPop(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={forgotPasswordPopup}
        onHide={() => {
          resetFields();
          setForgotPasswordPopup(false);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Forgot Password</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <p>
              An OTP will be sent to the admin email. Click "Send OTP" to
              proceed.
            </p>
          </div>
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
          <Modal.Title>Verify OTP</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Enter 6-Digit OTP</label>
            <div className="d-flex gap-2 justify-content-center">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  maxLength="1"
                  className="form-control text-center"
                  style={{ width: "50px", fontSize: "20px" }}
                  value={digit}
                  onChange={(e) => handleOtpChange(e, index)}
                  onKeyDown={(e) => handleOtpBackspace(e, index)}
                />
              ))}
            </div>
          </div>
          <div className="mb-3">
            <TextField
              label="New Password"
              variant="outlined"
              fullWidth
              type={showNewForgot ? "text" : "password"}
              size="small"
              value={newForgotPassword}
              onChange={(e) => setNewForgotPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <i
                    className={`fas ${
                      showNewForgot ? "fa-eye-slash" : "fa-eye"
                    }`}
                    onClick={() => setShowNewForgot(!showNewForgot)}
                    style={{ cursor: "pointer" }}
                  />
                ),
              }}
            />
          </div>
          <div className="mb-3">
            <TextField
              label="Confirm Password"
              variant="outlined"
              fullWidth
              type={showConfForgot ? "text" : "password"}
              size="small"
              value={confForgotPassword}
              onChange={(e) => setConfForgotPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <i
                    className={`fas ${
                      showConfForgot ? "fa-eye-slash" : "fa-eye"
                    }`}
                    onClick={() => setShowConfForgot(!showConfForgot)}
                    style={{ cursor: "pointer" }}
                  />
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
        show={v2WorkOrdersModal}
        onHide={() => setV2WorkOrdersModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            V2 Work Orders for {selectedOrganization?.firstName}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentOrgV2WorkOrders.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-muted mb-3">
                No V2 Work Order found for this organization.
              </p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setV2WorkOrdersModal(false);
                  navigate(
                    `/work-order-v2/create?orgId=${selectedOrganization._id}`,
                  );
                }}
              >
                <i className="fas fa-plus me-1"></i> Create Work Order V2
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentOrgV2WorkOrders.map((wo) => (
                    <tr key={wo._id || selectedOrganization._id}>
                      <td>{wo.title}</td>
                      <td>{moment(wo.createdAt).format("DD-MM-YYYY")}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-info text-white me-2"
                          onClick={() =>
                            handleDownloadV2Pdf(
                              wo._id,
                              wo.content || wo.htmlContent,
                              wo.title,
                            )
                          }
                          disabled={pdfLoadingId === wo._id}
                        >
                          {pdfLoadingId === wo._id ? (
                            <Spinner />
                          ) : (
                            <>
                              <button className="btn btn-sm btn-info">
                                <i className="fas fa-file-pdf me-1"></i>
                                Download
                              </button>
                            </>
                          )}
                        </button>

                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            setV2WorkOrdersModal(false);
                            navigate(
                              `/work-order-v2/edit/${selectedOrganization._id}`,
                            );
                          }}
                        >
                          <i className="fas fa-edit"></i> Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            className="btn btn-secondary"
            onClick={() => setV2WorkOrdersModal(false)}
          >
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ManageOrganizations;
