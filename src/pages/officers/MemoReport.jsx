import React, { useEffect, useState } from "react";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import moment from "moment";
import html2pdf from "html2pdf.js";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import Spinner from "../../sections/Spinner";
import {
  TextField,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
} from "@mui/material";
import Pagination from "../../components/Pagination";

const MemoReport = () => {
  const [reportData, setReportData] = useState([]);
  const [sites, setSites] = useState([]);
  const [selectedSite, setSelectedSite] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Modal & PDF state
  const [previewItem, setPreviewItem] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    fetchSites();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const fetchSites = async () => {
    try {
      const res = await DataService.getSites();
      const sitesList = res.data?.data || [];
      setSites(sitesList);
    } catch (err) {
      console.error("Error fetching sites:", err);
      toast.error("Failed to load sites");
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Reset to first page when any filter changes
  useEffect(() => {
    setPage(1);
  }, [selectedSite, statusFilter, debouncedSearch]);

  // Fetch report data on page, limit, or filter changes
  useEffect(() => {
    fetchReportData();
  }, [page, limit, selectedSite, statusFilter, debouncedSearch]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const isSigned =
        statusFilter === "All"
          ? ""
          : statusFilter === "Signed"
            ? "true"
            : "false";

      const res = await DataService.getAllMemosWithStatus({
        siteId: selectedSite || "",
        isSigned,
        officerName: debouncedSearch.trim(),
        page,
        limit,
      });

      const data = res.data?.data || [];
      const total =
        res.data?.totalRecords ??
        res.data?.total ??
        res.data?.pagination?.total ??
        res.data?.count ??
        data.length;

      setReportData(data);
      setTotalRecords(total);
    } catch (err) {
      console.error("Error fetching report data:", err);
      toast.error("Failed to load memo report data");
    } finally {
      setLoading(false);
    }
  };

  const getMemoHtmlContent = (item) => {
    if (!item || !item.memoContent) return "";

    let content = item.memoContent;
    const fullName =
      `${item.officerFirstName || ""} ${item.officerLastName || ""}`.trim();
    const rawDate = item.signedAt || item.createdAt || item.updatedAt;
    const signedDate = rawDate ? moment(rawDate).format("MMM D, YYYY") : "-";
    const signatureImg = item.signature
      ? `<img src="${item.signature}" style="max-height: 55px; vertical-align: middle; margin-top: 4px;" alt="Signature" />`
      : "";

    // 1. Replace placeholders in memoContent even if HTML tags (e.g. </strong>) exist between label and underlines
    if (
      content.includes("Signature:") ||
      content.includes("Officer Name:") ||
      content.includes("Date:")
    ) {
      content = content.replace(
        /Officer Name:(?:<[^>]+>|\s)*_+/gi,
        `<strong>Officer Name:</strong> <span style="border-bottom: 1px solid #000; padding: 0 8px;">${fullName}</span>`,
      );
      content = content.replace(
        /Signature:(?:<[^>]+>|\s)*_+/gi,
        `<strong>Signature:</strong> ${signatureImg}`,
      );
      content = content.replace(
        /Date:(?:<[^>]+>|\s)*_+/gi,
        `<strong>Date:</strong> <span style="border-bottom: 1px solid #000; padding: 0 8px;">${signedDate}</span>`,
      );
    } else {
      // 2. Fallback: Append formal signature block at the bottom
      content += `
        <div style="margin-top: 30px; border-top: 2px solid #333; padding-top: 15px; page-break-inside: avoid;">
          <table style="width: 100%; border: none; border-collapse: collapse;">
            <tr>
              <td style="border: none; padding: 4px 0; width: 50%;"><strong>Officer Name:</strong> ${fullName}</td>
              <td style="border: none; padding: 4px 0; width: 50%; text-align: right;"><strong>Date:</strong> ${signedDate}</td>
            </tr>
            ${
              item.signature
                ? `<tr>
                    <td colspan="2" style="border: none; padding-top: 10px;">
                      <strong>Digital Signature:</strong><br/>
                      ${signatureImg}
                    </td>
                  </tr>`
                : ""
            }
          </table>
        </div>
      `;
    }
    return content;
  };

  const handleDownloadPdf = (item) => {
    const content = getMemoHtmlContent(item);
    if (!content) {
      toast.error("No memo content available for this report");
      return;
    }

    setPdfLoading(true);

    const container = document.createElement("div");
    container.innerHTML = `
      <div style="padding: 25px; font-family: Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5;">
        <style>
          * { box-sizing: border-box; }
          p { margin-bottom: 8px; }
          table { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }
          th, td { border: 1px solid #cbd5e1; padding: 8px; vertical-align: top; }
          img { max-width: 100%; height: auto; }
        </style>
        <div>${content}</div>
      </div>
    `;

    const fileName = `Memo_${item.officerFirstName || "Officer"}_${item.officerLastName || ""}_${item.siteName || "Report"}.pdf`;

    const opt = {
      margin: [0.4, 0.4],
      filename: fileName,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, scrollY: 0, windowWidth: 800 },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] },
    };

    html2pdf()
      .set(opt)
      .from(container)
      .save()
      .then(() => setPdfLoading(false))
      .catch((err) => {
        console.error("PDF generation error:", err);
        setPdfLoading(false);
      });
  };

  return (
    <div
      className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar
          title="Memo Report"
          menu="Officers"
          toggleSidebar={toggleSidebar}
        />
        <div className="officersSec">
          <div className="row align-items-center mb-3">
            <div className="col-sm-4 col-12">
              <h3 className="colorHeadThree mb-0">
                Memo Acknowledgement Reports
              </h3>
            </div>
            <div className="col-sm-8 col-12 text-right d-flex justify-content-md-end justify-content-start align-items-center gap-3 mt-md-0 mt-3">
              <Autocomplete
                options={sites || []}
                getOptionLabel={(opt) => opt?.siteName || ""}
                value={sites.find((s) => s._id === selectedSite) || null}
                onChange={(e, newValue) => {
                  setSelectedSite(newValue?._id || "");
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Site"
                    size="small"
                    variant="outlined"
                  />
                )}
                sx={{
                  width: 200,
                  backgroundColor: "white",
                  "& .MuiOutlinedInput-root": {
                    height: "40px",
                  },
                }}
                isOptionEqualToValue={(o, v) => o?._id === v?._id}
              />
              <Autocomplete
                options={["All", "Signed", "Pending"]}
                value={statusFilter}
                onChange={(e, newValue) => {
                  setStatusFilter(newValue || "All");
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Status"
                    size="small"
                    variant="outlined"
                  />
                )}
                sx={{
                  width: 150,
                  backgroundColor: "white",
                  "& .MuiOutlinedInput-root": {
                    height: "40px",
                  },
                }}
                disableClearable
              />
              <TextField
                label="Search Officer"
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ width: 250, backgroundColor: "white" }}
              />
            </div>
          </div>

          <div className="tableScroller">
            <table
              className="table table-striped table-bordered"
              style={{ verticalAlign: "middle" }}
            >
              <thead>
                <tr>
                  <th style={{ whiteSpace: "nowrap" }}>Employee Name</th>
                  <th style={{ whiteSpace: "nowrap" }}>Site</th>
                  <th style={{ whiteSpace: "nowrap", textAlign: "center" }}>
                    Status
                  </th>
                  <th style={{ whiteSpace: "nowrap" }}>Signed Date</th>
                  <th style={{ whiteSpace: "nowrap", textAlign: "center" }}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-5">
                      <div className="d-flex flex-column align-items-center justify-content-center py-3">
                        <div
                          className="spinner-border text-primary"
                          role="status"
                          style={{ width: "2.2rem", height: "2.2rem" }}
                        >
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <span
                          className="mt-2 text-muted font-weight-500"
                          style={{ fontSize: "14px" }}
                        >
                          Loading memo records...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : reportData.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-5">
                      No records found.
                    </td>
                  </tr>
                ) : (
                  reportData.map((item, index) => {
                    return (
                      <tr key={index} style={{ verticalAlign: "middle" }}>
                        <td className="font-weight-bold">
                          {item.officerFirstName} {item.officerLastName}
                        </td>
                        <td className="text-muted">{item.siteName || "-"}</td>
                        <td className="text-center">
                          <span
                            className={`badge ${item.isSigned ? "bg-success text-white" : "bg-warning text-dark"}`}
                            style={{ borderRadius: "4px", padding: "5px 10px" }}
                          >
                            {item.isSigned ? "Signed" : "Pending"}
                          </span>
                        </td>
                        <td
                          className="text-muted"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {item.isSigned
                            ? moment(item.createdAt).format("MMM D, YYYY")
                            : "-"}
                        </td>
                        <td
                          className="text-center"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {item.memoContent ? (
                            <button
                              className={`btn btn-sm ${item.isSigned ? "btn-outline-danger" : "btn-outline-primary"} d-inline-flex align-items-center gap-1`}
                              onClick={() => setPreviewItem(item)}
                              title={
                                item.isSigned
                                  ? "View Signed Memo PDF"
                                  : "View Memo"
                              }
                            >
                              <i
                                className={
                                  item.isSigned
                                    ? "fas fa-file-pdf"
                                    : "fas fa-file-alt"
                                }
                              ></i>
                              {item.isSigned ? "View Signed Memo" : "View Memo"}
                            </button>
                          ) : (
                            <span
                              className="text-muted"
                              style={{ fontSize: "13px" }}
                            >
                              -
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            limit={limit}
            totalRecords={totalRecords}
            onPageChange={(newPage) => setPage(newPage)}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
          />

          {/* Memo Preview Modal */}
          <Dialog
            open={Boolean(previewItem)}
            onClose={() => setPreviewItem(null)}
            maxWidth="md"
            fullWidth
            PaperProps={{ style: { borderRadius: "12px" } }}
          >
            <DialogTitle className="d-flex justify-content-between align-items-center border-bottom py-3 px-4">
              <div>
                <h5
                  className="mb-0 font-weight-bold"
                  style={{ color: "#1e293b" }}
                >
                  Signed Memo Preview
                </h5>
                <span className="text-muted" style={{ fontSize: "13px" }}>
                  {previewItem?.officerFirstName} {previewItem?.officerLastName}{" "}
                  — {previewItem?.siteName || "Site Memo"}
                </span>
              </div>
              <IconButton onClick={() => setPreviewItem(null)} size="small">
                <i className="fas fa-times"></i>
              </IconButton>
            </DialogTitle>
            <DialogContent className="py-4 px-4">
              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  padding: "25px",
                  maxHeight: "60vh",
                  overflowY: "auto",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                <div
                  dangerouslySetInnerHTML={{
                    __html: getMemoHtmlContent(previewItem),
                  }}
                />
              </div>
            </DialogContent>
            <DialogActions className="border-top px-4 py-3 justify-content-between">
              <span className="text-muted" style={{ fontSize: "13px" }}>
                Status:{" "}
                <strong
                  className={
                    previewItem?.isSigned ? "text-success" : "text-warning"
                  }
                >
                  {previewItem?.isSigned ? "Signed" : "Pending"}
                </strong>
              </span>
              <div className="d-flex gap-2">
                <Button
                  onClick={() => setPreviewItem(null)}
                  color="inherit"
                  size="small"
                >
                  Close
                </Button>
                <Button
                  onClick={() => handleDownloadPdf(previewItem)}
                  variant="contained"
                  color="error"
                  size="small"
                  disabled={pdfLoading}
                  startIcon={
                    <i
                      className="fas fa-file-pdf text-white"
                      style={{ color: "#ffffff" }}
                    ></i>
                  }
                >
                  {pdfLoading ? "Generating..." : "Download PDF"}
                </Button>
              </div>
            </DialogActions>
          </Dialog>
        </div>
      </div>
    </div>
  );
};

export default MemoReport;
