import React, { useEffect, useState, useRef } from "react";
import DataService from "../../services/data.service";
import moment from "moment-timezone";
import { toast } from "react-toastify";
import Loader from "../../common/Loader";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import { Modal } from "react-bootstrap";
import { Autocomplete, TextField, FormControl, Select, MenuItem, CircularProgress } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";

const ManageAutomatedEmailLogs = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isFilterVisible, setIsFilterVisible] = useState(false);

  // Filter states
  const [selectedType, setSelectedType] = useState("");
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");

  // Options states
  const [officersList, setOfficersList] = useState([]);
  const [sitesList, setSitesList] = useState([]);

  // Pagination states
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 15,
  });

  // Modal details
  const [selectedLogId, setSelectedLogId] = useState(null);
  const [logDetail, setLogDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    document.title = "Automated Email Logs || Officer Apps";
    window.scrollTo(0, 0);
    fetchFilterOptions();
    fetchLogs(1);

    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const toggleFilter = () => setIsFilterVisible((prev) => !prev);

  const fetchFilterOptions = () => {
    // Fetch active officers
    DataService.getOfficers({ isActive: true, dropdown: true })
      .then((res) => {
        setOfficersList(res?.data?.data || []);
      })
      .catch((err) => console.error("Error fetching officers list for dropdown", err));

    // Fetch active sites
    DataService.getSites({ isActive: true })
      .then((res) => {
        setSitesList(res?.data?.data || []);
      })
      .catch((err) => console.error("Error fetching sites list for dropdown", err));
  };

  const fetchLogs = (pageNumber = pagination.page, limitVal = pagination.limit) => {
    setLoading(true);

    const params = {
      page: pageNumber,
      limit: limitVal,
    };

    if (selectedType) params.type = selectedType;
    if (selectedOfficer) params.officerId = selectedOfficer._id;
    if (selectedSite) params.siteId = selectedSite._id;
    if (selectedStatus) params.status = selectedStatus;

    DataService.getAutomationEmailLogs(params)
      .then((res) => {
        setData(res?.data?.data || []);
        setPagination({
          total: res?.data?.pagination?.total || (res?.data?.data || []).length,
          page: res?.data?.pagination?.page || pageNumber,
          limit: res?.data?.pagination?.limit || limitVal,
        });
      })
      .catch((err) => {
        console.error("Error fetching automation email logs", err);
        toast.error("Failed to load automated email logs.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleApplyFilter = (e) => {
    if (e) e.preventDefault();
    fetchLogs(1);
  };

  const handleResetFilter = () => {
    setSelectedType("");
    setSelectedOfficer(null);
    setSelectedSite(null);
    setSelectedStatus("");
    // We immediately fetch logs with cleared params
    setLoading(true);
    DataService.getAutomationEmailLogs({ page: 1, limit: pagination.limit })
      .then((res) => {
        setData(res?.data?.data || []);
        setPagination({
          total: res?.data?.pagination?.total || (res?.data?.data || []).length,
          page: 1,
          limit: pagination.limit,
        });
      })
      .catch((err) => {
        console.error("Error fetching automation email logs", err);
        toast.error("Failed to load automated email logs.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handlePageChange = (newPage) => {
    fetchLogs(newPage);
  };

  const handleLimitChange = (e) => {
    const newLimit = Number(e.target.value);
    fetchLogs(1, newLimit);
  };

  const handleOpenDetails = (logId) => {
    setSelectedLogId(logId);
    setLoadingDetail(true);
    setShowDetailModal(true);
    setLogDetail(null);

    DataService.getAutomationEmailLogById(logId)
      .then((res) => {
        if (res?.data?.success) {
          setLogDetail(res.data.data);
        } else {
          setLogDetail(res?.data?.data || null);
        }
      })
      .catch((err) => {
        console.error("Error fetching log details", err);
        toast.error("Failed to load email log details.");
        setShowDetailModal(false);
      })
      .finally(() => {
        setLoadingDetail(false);
      });
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedLogId(null);
    setLogDetail(null);
  };

  const getEmailTypeLabel = (type) => {
    switch (type) {
      case "lunch":
        return "Lunch Break";
      case "break":
        return "Break Reminder";
      case "hourly-report":
        return "Hourly Report";
      case "dar-report":
        return "Daily Activity Report";
      default:
        return type || "-";
    }
  };

  const getEmailTypeBadgeStyle = (type) => {
    switch (type) {
      case "lunch":
        return { backgroundColor: "#e2f0d9", color: "#385723" };
      case "break":
        return { backgroundColor: "#fff2cc", color: "#7f6000" };
      case "hourly-report":
        return { backgroundColor: "#deebf7", color: "#1f4e79" };
      case "dar-report":
        return { backgroundColor: "#fce4d6", color: "#c65911" };
      default:
        return { backgroundColor: "#f2f2f2", color: "#595959" };
    }
  };

  return (
    <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar title="Automated Email Logs" toggleSidebar={toggleSidebar} />
        
        <div className="officersSec">
          <div className="row align-items-center mb-3 gy-2">
            <div className="col-12 col-md-6">
              <h3 className="colorHeadThree mb-0">Automated Email Logs</h3>
            </div>
            <div className="col-12 col-md-6 text-md-right d-flex justify-content-start justify-content-md-end align-items-center gap-2 mt-2 mt-md-0">
              <button className="filter-btn" onClick={toggleFilter} style={{ border: "1px solid #084E8A", background: "#fff", color: "#084E8A", borderRadius: "4px", padding: "6px 12px", fontWeight: "600", fontSize: "14px", display: "flex", alignItems: "center", gap: "6px" }}>
                <i className={`fas fa-filter`} />
                {isFilterVisible ? "Hide Filters" : "Show Filters"}
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {isFilterVisible && (
            <div className="card p-3 mb-4" style={{ backgroundColor: "#f8fafd", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
              <div className="row g-3">
                {/* Email Type */}
                <div className="col-12 col-sm-6 col-md-3">
                  <label className="form-label fw-bold" style={{ fontSize: "13px" }}>Email Type</label>
                  <FormControl size="small" fullWidth sx={{ background: "#fff" }}>
                    <Select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      displayEmpty
                    >
                      <MenuItem value="">-- All Types --</MenuItem>
                      <MenuItem value="lunch">Lunch Break Email</MenuItem>
                      <MenuItem value="break">Break Email</MenuItem>
                      <MenuItem value="hourly-report">Hourly Report Email</MenuItem>
                      <MenuItem value="dar-report">DAR Email</MenuItem>
                    </Select>
                  </FormControl>
                </div>

                {/* Status */}
                <div className="col-12 col-sm-6 col-md-3">
                  <label className="form-label fw-bold" style={{ fontSize: "13px" }}>Status</label>
                  <FormControl size="small" fullWidth sx={{ background: "#fff" }}>
                    <Select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      displayEmpty
                    >
                      <MenuItem value="">-- All Statuses --</MenuItem>
                      <MenuItem value="success">Success</MenuItem>
                      <MenuItem value="failed">Failed / Error</MenuItem>
                    </Select>
                  </FormControl>
                </div>

                {/* Officer */}
                <div className="col-12 col-sm-6 col-md-3">
                  <label className="form-label fw-bold" style={{ fontSize: "13px" }}>Officer</label>
                  <Autocomplete
                    options={officersList}
                    getOptionLabel={(opt) => `${opt.firstName || ""} ${opt.lastName || ""} (${opt.employeeNumber || ""})`.trim()}
                    value={selectedOfficer}
                    onChange={(e, newValue) => setSelectedOfficer(newValue)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Select Officer"
                        size="small"
                        variant="outlined"
                      />
                    )}
                    sx={{ background: "#fff" }}
                    isOptionEqualToValue={(o, v) => o?._id === v?._id}
                  />
                </div>

                {/* Site */}
                <div className="col-12 col-sm-6 col-md-3">
                  <label className="form-label fw-bold" style={{ fontSize: "13px" }}>Site</label>
                  <Autocomplete
                    options={sitesList}
                    getOptionLabel={(opt) => opt.siteName || ""}
                    value={selectedSite}
                    onChange={(e, newValue) => setSelectedSite(newValue)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Select Site"
                        size="small"
                        variant="outlined"
                      />
                    )}
                    sx={{ background: "#fff" }}
                    isOptionEqualToValue={(o, v) => o?._id === v?._id}
                  />
                </div>

                {/* Buttons */}
                <div className="col-12 d-flex align-items-end gap-2 justify-content-end">
                  <button className="btn btn-primary" onClick={handleApplyFilter} style={{ height: "38px", fontWeight: "600", padding: "0 24px" }}>
                    Apply
                  </button>
                  <button className="btn btn-outline-secondary" onClick={handleResetFilter} style={{ height: "38px", fontWeight: "600", padding: "0 24px" }}>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Record Count & Page Limits */}
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <span style={{ fontSize: "14px", fontWeight: "600", color: "#495057" }}>
              Total Logs Found: {pagination.total}
            </span>
            <div className="d-flex align-items-center gap-2">
              <label style={{ fontSize: "13px", fontWeight: "600", margin: 0 }}>Show:</label>
              <select
                className="form-select form-select-sm"
                value={pagination.limit}
                onChange={handleLimitChange}
                style={{ width: "75px" }}
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          {/* Logs Table */}
          <div className="tableScroller">
            <table className="table table-striped table-bordered">
              <thead style={{ whiteSpace: "nowrap" }}>
                <tr style={{ background: "#084E8A", color: "#fff" }}>
                  <th scope="col">Sent Date & Time</th>
                  <th scope="col">Email Type</th>
                  <th scope="col">Recipient</th>
                  <th scope="col">Officer (EMP #)</th>
                  <th scope="col">Site</th>
                  <th scope="col">Subject</th>
                  <th scope="col" className="text-center" style={{ width: "100px" }}>Status</th>
                  <th scope="col" className="text-center" style={{ width: "120px" }}>Actions</th>
                </tr>
              </thead>
              <tbody style={{ whiteSpace: "nowrap" }}>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4">
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <CircularProgress size={30} />
                        <span className="text-muted">Loading logs...</span>
                      </div>
                    </td>
                  </tr>
                ) : data && data.length > 0 ? (
                  data.map((item, i) => {
                    const officerName = item.officerId
                      ? `${item.officerId.firstName || ""} ${item.officerId.lastName || ""}`.trim()
                      : "-";
                    const officerEmp = item.officerId?.employeeNumber
                      ? ` (${item.officerId.employeeNumber})`
                      : "";
                    const siteName = item.siteId?.siteName || "-";
                    const statusVal = item.status || "success";

                    return (
                      <tr key={item._id || i}>
                        <td>
                          <p className="tData text-muted">
                            {item.sentAt || item.createdAt
                              ? moment(item.sentAt || item.createdAt).tz("America/Los_Angeles").format("MMM D, YYYY [at] h:mm A")
                              : "-"}
                          </p>
                        </td>
                        <td>
                          <span
                            className="badge px-2 py-1 rounded"
                            style={{
                              fontSize: "11px",
                              fontWeight: "600",
                              ...getEmailTypeBadgeStyle(item.type),
                            }}
                          >
                            {getEmailTypeLabel(item.type)}
                          </span>
                        </td>
                        <td>
                          <p className="tData fw-bold">{item.recipient || "-"}</p>
                        </td>
                        <td>
                          <p className="tData">{officerName + officerEmp}</p>
                        </td>
                        <td>
                          <p className="tData">{siteName}</p>
                        </td>
                        <td>
                          <p className="tData">{item.subject || "-"}</p>
                        </td>
                        <td className="text-center">
                          <span
                            className="badge px-2 py-1 rounded"
                            style={{
                              fontSize: "11px",
                              fontWeight: "600",
                              backgroundColor: statusVal === "success" ? "#d4edda" : "#f8d7da",
                              color: statusVal === "success" ? "#155724" : "#721c24",
                            }}
                          >
                            {statusVal.toUpperCase()}
                          </span>
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-primary btn-sm d-flex align-items-center gap-1 mx-auto"
                            onClick={() => handleOpenDetails(item._id)}
                            style={{ padding: "4px 10px", fontSize: "12px", fontWeight: "600" }}
                          >
                            <VisibilityIcon sx={{ fontSize: 14 }} /> Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-muted">
                      No automated email logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {pagination.total > pagination.limit && (
            <div className="d-flex justify-content-center mt-3 gap-2 align-items-center">
              <button
                className="btn btn-sm btn-outline-primary"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                Previous
              </button>
              <span style={{ fontSize: "14px", fontWeight: "600" }}>
                Page {pagination.page} of {Math.ceil(pagination.total / pagination.limit)}
              </span>
              <button
                className="btn btn-sm btn-outline-primary"
                disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit)}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Log Details Modal */}
      <Modal
        show={showDetailModal}
        onHide={handleCloseDetailModal}
        centered
        size="lg"
        backdrop="static"
      >
        <Modal.Header closeButton style={{ background: "#084E8A", color: "#fff" }}>
          <Modal.Title style={{ fontWeight: 700, fontSize: "18px" }}>
            Automated Email Log Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ background: "#f8fafd", padding: "24px" }}>
          {loadingDetail ? (
            <div className="text-center py-5 d-flex flex-column align-items-center justify-content-center">
              <CircularProgress size={40} />
              <p className="mt-3 text-muted">Loading log details...</p>
            </div>
          ) : logDetail ? (
            <div>
              {/* Status Banner */}
              <div
                className="d-flex justify-content-between align-items-center p-3 mb-4 rounded"
                style={{
                  backgroundColor: logDetail.status === "success" ? "#d4edda" : "#f8d7da",
                  border: `1px solid ${logDetail.status === "success" ? "#c3e6cb" : "#f5c6cb"}`,
                  color: logDetail.status === "success" ? "#155724" : "#721c24",
                }}
              >
                <div className="d-flex align-items-center gap-2">
                  <i className={`fas ${logDetail.status === "success" ? "fa-check-circle" : "fa-exclamation-triangle"}`} style={{ fontSize: "18px" }} />
                  <span style={{ fontWeight: "700", fontSize: "15px" }}>
                    Email Status: {logDetail.status ? logDetail.status.toUpperCase() : "SUCCESS"}
                  </span>
                </div>
                <div style={{ fontSize: "15px", fontWeight: "600" }}>
                  Sent: {logDetail.sentAt || logDetail.createdAt ? moment(logDetail.sentAt || logDetail.createdAt).tz("America/Los_Angeles").format("MMM D, YYYY [at] h:mm A") : "-"}
                </div>
              </div>

              {/* Error Message Callout */}
              {logDetail.status !== "success" && logDetail.errorMessage && (
                <div className="alert alert-danger mb-4" role="alert" style={{ borderRadius: "6px" }}>
                  <h6 className="alert-heading fw-bold"><i className="fas fa-bug me-2" />Error Message:</h6>
                  <p className="mb-0 text-break" style={{ fontSize: "14px", fontFamily: "monospace" }}>
                    {logDetail.errorMessage}
                  </p>
                </div>
              )}

              {/* Detailed Info Grid */}
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <div className="card p-4 h-100" style={{ border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                    <h6 className="fw-bold text-primary mb-3" style={{ fontSize: "16px", borderBottom: "1.5px solid #e2e8f0", paddingBottom: "10px" }}>
                      <i className="fas fa-envelope me-2" />Email Information
                    </h6>
                    <table className="table table-sm table-borderless mb-0" style={{ fontSize: "15px" }}>
                      <tbody>
                        <tr>
                          <td className="fw-bold text-muted" style={{ width: "120px", padding: "8px 0" }}>Email Type:</td>
                          <td style={{ padding: "8px 0" }}>
                            <span className="badge px-3 py-1.5 rounded" style={{ ...getEmailTypeBadgeStyle(logDetail.type), fontSize: "13px", fontWeight: "600" }}>
                              {getEmailTypeLabel(logDetail.type)}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td className="fw-bold text-muted" style={{ padding: "8px 0" }}>Recipient:</td>
                          <td className="fw-bold" style={{ padding: "8px 0", color: "#1e293b", fontSize: "15px" }}>{logDetail.recipient || "-"}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold text-muted" style={{ padding: "8px 0" }}>Subject:</td>
                          <td style={{ padding: "8px 0", color: "#334155", fontSize: "15px", fontWeight: "500" }}>{logDetail.subject || "-"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <div className="card p-4 h-100" style={{ border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                    <h6 className="fw-bold text-primary mb-3" style={{ fontSize: "16px", borderBottom: "1.5px solid #e2e8f0", paddingBottom: "10px" }}>
                      <i className="fas fa-users me-2" />Relations
                    </h6>
                    <table className="table table-sm table-borderless mb-0" style={{ fontSize: "15px" }}>
                      <tbody>
                        <tr>
                          <td className="fw-bold text-muted" style={{ width: "120px", padding: "8px 0" }}>Officer:</td>
                          <td style={{ padding: "8px 0" }}>
                            {logDetail.officerId ? (
                              <div>
                                <span className="fw-bold" style={{ color: "#1e293b", fontSize: "15px" }}>{`${logDetail.officerId.firstName || ""} ${logDetail.officerId.lastName || ""}`.trim()}</span>
                                <div style={{ fontSize: "13px", color: "#475569", fontWeight: "500", marginTop: "2px" }}>
                                  EMP ID: {logDetail.officerId.employeeNumber || "-"}
                                </div>
                              </div>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="fw-bold text-muted" style={{ padding: "8px 0" }}>Site:</td>
                          <td style={{ padding: "8px 0" }}>
                            {logDetail.siteId ? (
                              <div>
                                <span className="fw-bold" style={{ color: "#1e293b", fontSize: "15px" }}>{logDetail.siteId.siteName || "-"}</span>
                              </div>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Email Body Content */}
                {logDetail.content && (
                  <div className="col-12 mt-3">
                    <div className="card p-4" style={{ border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                      <h6 className="fw-bold text-primary mb-3" style={{ fontSize: "16px", borderBottom: "1.5px solid #e2e8f0", paddingBottom: "10px" }}>
                        <i className="fas fa-file-alt me-2" />Message Body
                      </h6>
                      <div 
                        className="email-body-content p-3 rounded" 
                        style={{ 
                          backgroundColor: "#fff", 
                          border: "1px solid #e2e8f0", 
                          maxHeight: "300px", 
                          overflowY: "auto",
                          fontSize: "14px",
                          lineHeight: "1.6",
                          color: "#334155"
                        }}
                        dangerouslySetInnerHTML={{ __html: logDetail.content }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-5 text-muted">
              <i className="fas fa-exclamation-circle fa-2x mb-2" />
              <p>Log details could not be found.</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer style={{ background: "#fff", borderTop: "1px solid #e2e8f0" }}>
          <button className="btn btn-secondary" onClick={handleCloseDetailModal} style={{ fontWeight: "600" }}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageAutomatedEmailLogs;
