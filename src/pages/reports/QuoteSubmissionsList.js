import React, { useState, useEffect, useRef } from "react";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import LoadingBar from "react-top-loading-bar";
import { TextField } from "@mui/material";
import { toast } from "react-toastify";
import DataService from "../../services/data.service";
import "../../customCss/Clients.css";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import moment from "moment";
import { useLocation } from "react-router-dom";
import { Modal } from "react-bootstrap";

const themeColor = "#084E8A";

const QuoteSubmissionsList = () => {
  const ref = useRef();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchText, setSearchText] = useState("");

  const [popupShow, setPopupShow] = useState(false);
  const [popupRecord, setPopupRecord] = useState(null);

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 50
  });

  useEffect(() => {
    document.title = "Quote Submissions || Officer Apps";
    window.scrollTo(0, 0);

    const queryParams = new URLSearchParams(location.search);
    const id = queryParams.get("id");
    if (id) {
      fetchSingleRecord(id);
    }

    fetchRecords(1);
  }, []);

  const fetchSingleRecord = (id) => {
    setLoading(true);
    DataService.getQuoteFormById(id.replace(/"/g, "")) // Handle quotes if present
      .then((res) => {
        if (res.data.success) {
          setPopupRecord(res.data.data);
          setPopupShow(true);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching single record", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchRecords(1);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchText]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const fetchRecords = (page) => {
    setLoading(true);
    DataService.getAllQuoteForms(page, pagination.limit, searchText)
      .then((res) => {
        const data = res?.data?.data || [];
        setRecords(data);
        if (data.length > 0 && !isMobile) setSelectedRecord(data[0]);
        setPagination(res?.data?.pagination || { ...pagination, page });
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch quote forms", error);
        toast.error("Failed to fetch quote forms");
        setLoading(false);
      });
  };

  const handlePageChange = (newPage) => {
    fetchRecords(newPage);
  };

  return (
    <>
      <LoadingBar color={themeColor} ref={ref} height={5} />
      <style>
        {`
          .btn-primary {
            background-color: ${themeColor} !important;
            border-color: ${themeColor} !important;
          }
          .btn-primary:hover, .btn-primary:active, .btn-primary:focus {
            background-color: #063d6d !important;
            border-color: #063d6d !important;
          }
          .btn-outline-primary {
            color: ${themeColor} !important;
            border-color: ${themeColor} !important;
          }
          .btn-outline-primary:hover, .btn-outline-primary:active, .btn-outline-primary:focus {
            background-color: ${themeColor} !important;
            border-color: ${themeColor} !important;
            color: #fff !important;
          }
          .badge.bg-primary {
            background-color: ${themeColor} !important;
          }
          .clientInner.activated {
            border-left: 5px solid ${themeColor} !important;
          }
          .fas.fa-caret-right {
            color: ${themeColor} !important;
          }
          .colorHeadThree {
            color: ${themeColor} !important;
          }
          .Mui-focused .MuiOutlinedInput-notchedOutline {
            border-color: ${themeColor} !important;
          }
          .MuiInputLabel-root.Mui-focused {
            color: ${themeColor} !important;
          }
        `}
      </style>
      <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Quote Submissions" toggleSidebar={toggleSidebar} />

          <div className="clientOuterSec my-4">
            <h3 className="colorHeadThree mb-0">Quote Submissions</h3>

            <div className="row mt-3">
              <div className="col-sm-6">
                <TextField
                  label="Search by name, email or company"
                  variant="outlined"
                  fullWidth
                  size="small"
                  sx={{ background: "#fff" }}
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
              <div className="col-sm-6 text-end">
                {/* Optional: Add export button or something else here */}
              </div>
            </div>

            <div className="row my-3 mt-3 align-items-stretch">
              <div className={isMobile ? "col-12" : "col-sm-8"}>
                <div className="allClientsSec">
                  {loading ? (
                    <div className="text-center p-5"><Spinner /></div>
                  ) : records.length > 0 ? (
                    records.map((item, i) => (
                      <div
                        className={`clientInner ${!isMobile && selectedRecord?._id === item?._id ? "activated" : ""}`}
                        key={i}
                        onClick={() => {
                          if (isMobile) {
                            setPopupRecord(item);
                            setPopupShow(true);
                          } else {
                            setSelectedRecord(item);
                          }
                        }}
                      >
                        <div className="row align-items-center">
                          <div className={isMobile ? "col-10" : "col-sm-3"}>
                            <label className="tLabel">Name</label>
                            <p className="tData text-truncate" title={item.name}>{item.name}</p>
                          </div>
                          {isMobile && (
                            <div className="col-2 text-end">
                              <i className="fas fa-eye" style={{ color: themeColor }}></i>
                            </div>
                          )}
                          <div className="col-sm-3">
                            <label className="tLabel">Company</label>
                            <p className="tData text-truncate" title={item.company}>{item.company || "N/A"}</p>
                          </div>
                          <div className="col-sm-3">
                            <label className="tLabel">Service</label>
                            <p className="tData text-truncate" title={item.selectService}>{item.selectService || "N/A"}</p>
                          </div>
                          <div className="col-sm-3">
                            <label className="tLabel">Date</label>
                            <p className="tData">{moment(item.createdAt).format("MMM D, YYYY")}</p>
                          </div>
                        </div>
                        {selectedRecord?._id === item?._id && <i className="fas fa-caret-right" />}
                      </div>
                    ))
                  ) : (
                    <div className="text-center mt-4">
                      <img src={NotFound} alt="noData" className="noData mb-2" />
                      <p>No Submissions Found.</p>
                    </div>
                  )}
                </div>

                {/* Simple Pagination */}
                {pagination.total > pagination.limit && (
                  <div className="d-flex justify-content-center mt-3 gap-2">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      disabled={pagination.page === 1}
                      onClick={() => handlePageChange(pagination.page - 1)}
                    >
                      Previous
                    </button>
                    <span className="align-self-center">Page {pagination.page} of {Math.ceil(pagination.total / pagination.limit)}</span>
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

              {!isMobile && (
                <div className="col-sm-4">
                  <div className="singleSite h-100">
                    <h3 className="colorHeadThree">Submission Details</h3>
                    {selectedRecord ? (
                      <div className="mt-4">
                        <div className="mb-4">
                          <h5 className="fw-bold mb-1">{selectedRecord.name}</h5>
                          <p className="text-muted small mb-0">{selectedRecord.email}</p>
                          <p className="text-muted small">{selectedRecord.phoneNumber}</p>
                        </div>

                        <div className="detail_row mb-3">
                          <label className="fw-bold d-block small text-muted text-uppercase">Company</label>
                          <span>{selectedRecord.company || "N/A"}</span>
                        </div>

                        <div className="detail_row mb-3">
                          <label className="fw-bold d-block small text-muted text-uppercase">Location</label>
                          <span>{selectedRecord.location || "N/A"}</span>
                        </div>

                        <div className="detail_row mb-3">
                          <label className="fw-bold d-block small text-muted text-uppercase">Requested Service</label>
                          <span className="badge bg-primary">{selectedRecord.selectService || "N/A"}</span>
                        </div>

                        <div className="detail_row mb-3">
                          <label className="fw-bold d-block small text-muted text-uppercase">Guard Needs / Message</label>
                          <p className="bg-light p-2 rounded border" style={{ whiteSpace: "pre-wrap" }}>
                            {selectedRecord.guardNeeds || "No specific needs mentioned."}
                          </p>
                        </div>

                        <div className="detail_row mb-3">
                          <label className="fw-bold d-block small text-muted text-uppercase">Form URL</label>
                          <a href={selectedRecord.url} target="_blank" rel="noreferrer" className="text-truncate d-block small">
                            {selectedRecord.url}
                          </a>
                        </div>

                        <div className="detail_row mb-3">
                          <label className="fw-bold d-block small text-muted text-uppercase">Submitted At</label>
                          <span>{moment(selectedRecord.createdAt).format("MMMM Do YYYY, h:mm a")}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center mt-5">
                        <p className="text-muted">Select a submission to view details</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detail Popup Modal */}
      <Modal show={popupShow} onHide={() => setPopupShow(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title style={{ color: themeColor }}>Quote Submission Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {popupRecord ? (
            <div className="row g-3">
              <div className="col-md-6">
                <label className="fw-bold d-block small text-muted text-uppercase">Name</label>
                <p className="fs-5 mb-1">{popupRecord.name}</p>
              </div>
              <div className="col-md-6">
                <label className="fw-bold d-block small text-muted text-uppercase">Email</label>
                <p className="mb-1">{popupRecord.email}</p>
              </div>
              <div className="col-md-6">
                <label className="fw-bold d-block small text-muted text-uppercase">Phone</label>
                <p className="mb-1">{popupRecord.phoneNumber}</p>
              </div>
              <div className="col-md-6">
                <label className="fw-bold d-block small text-muted text-uppercase">Company</label>
                <p className="mb-1">{popupRecord.company || "N/A"}</p>
              </div>
              <div className="col-md-6">
                <label className="fw-bold d-block small text-muted text-uppercase">Location</label>
                <p className="mb-1">{popupRecord.location || "N/A"}</p>
              </div>
              <div className="col-md-6">
                <label className="fw-bold d-block small text-muted text-uppercase">Service Type</label>
                <p className="mb-1"><span className="badge bg-primary">{popupRecord.selectService || "N/A"}</span></p>
              </div>
              <div className="col-12">
                <label className="fw-bold d-block small text-muted text-uppercase">Guard Needs / Message</label>
                <p className="bg-light p-3 rounded border" style={{ whiteSpace: "pre-wrap" }}>
                  {popupRecord.guardNeeds || "No specific needs mentioned."}
                </p>
              </div>
              <div className="col-md-6">
                <label className="fw-bold d-block small text-muted text-uppercase">Submitted At</label>
                <p className="mb-1">{moment(popupRecord.createdAt).format("MMMM Do YYYY, h:mm a")}</p>
              </div>
              <div className="col-md-6">
                <label className="fw-bold d-block small text-muted text-uppercase">Source URL</label>
                <a href={popupRecord.url} target="_blank" rel="noreferrer" className="text-truncate d-block small">
                  {popupRecord.url}
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center p-5"><Spinner /></div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={() => setPopupShow(false)}>Close</button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default QuoteSubmissionsList;
