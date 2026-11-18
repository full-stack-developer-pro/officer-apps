import React, { useEffect, useState, useRef } from "react";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import SeperationReportPopUp from "./SeperationReportPopUp";
import Loader from "../../common/Loader";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { SEPERATION_PDF_COORDS as COORDS } from "../../constants/pdfCoordinates/seperation";
import { TextField, FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import Pagination from "../../components/Pagination";
import "../../customCss/Common.css";

const SeperationReportList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showPopUp, setShowPopUp] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [deleteAction, setDeleteAction] = useState(null);
  const searchTimeoutRef = useRef(null);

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

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const fetchReports = (
    pageToFetch = currentPage,
    limitToFetch = limit,
    status = statusFilter,
    search = searchTerm,
  ) => {
    setLoading(true);
    const params = {
      page: pageToFetch,
      limit: limitToFetch,
    };
    if (status && status !== "All") params.status = status.toLowerCase();
    if (search && search.trim()) params.search = search.trim();

    DataService.getSeparationReports(params)
      .then((res) => {
        const fetchedData = res?.data?.data || [];
        setData(fetchedData);
        if (res?.data?.pagination) {
          setTotalRecords(res.data.pagination.total || 0);
        } else if (res?.data?.totalCount !== undefined) {
          setTotalRecords(res.data.totalCount);
        } else {
          setTotalRecords(fetchedData.length);
        }
      })
      .catch((err) => {
        console.error("Error fetching separation reports", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchReports(currentPage, limit, statusFilter, searchTerm);
  }, [currentPage, limit, statusFilter]);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  const handleSearchChange = (val) => {
    setSearchTerm(val);
    setCurrentPage(1);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      fetchReports(1, limit, statusFilter, val);
    }, 400);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  const handleEdit = (report) => {
    setSelectedAction(report);
    setShowPopUp(true);
  };

  const handleAdd = () => {
    setSelectedAction(null);
    setShowPopUp(true);
  };

  const handleDelete = (id) => {
    setLoading(true);
    DataService.deleteSeparationReport(id)
      .then(() => {
        toast.success("Separation Report deleted successfully");
        fetchReports(currentPage, limit, statusFilter, searchTerm);
      })
      .catch((err) => {
        console.error("Error deleting separation report", err);
        const resMessage =
          (err.response && err.response.data && err.response.data.message) ||
          err.message ||
          err.toString();
        toast.error(resMessage);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const confirmDelete = (item) => {
    setDeleteAction(item);
  };

  const cancelDelete = () => {
    setDeleteAction(null);
  };

  const executeDelete = () => {
    if (deleteAction) {
      handleDelete(deleteAction._id);
      setDeleteAction(null);
    }
  };

  const handleViewPdf = async (report) => {
    try {
      const existingPdfBytes = await fetch("/seperation report.pdf").then(
        (res) => res.arrayBuffer(),
      );
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];
      const { height } = firstPage.getSize();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const drawText = (text, x, y, size = 10) => {
        if (!text) return;
        firstPage.drawText(String(text), {
          x,
          y: height - y,
          size,
          font,
          color: rgb(0, 0, 0),
        });
      };

      const drawCheck = (condition, x, y) => {
        if (condition) {
          const startX = x - 2;
          const startY = height - y + 2;
          firstPage.drawLine({
            start: { x: startX, y: startY + 4 },
            end: { x: startX + 4, y: startY },
            thickness: 1.5,
            color: rgb(0, 0, 0),
          });
          firstPage.drawLine({
            start: { x: startX + 4, y: startY },
            end: { x: startX + 10, y: startY + 10 },
            thickness: 1.5,
            color: rgb(0, 0, 0),
          });
        }
      };

      drawText(
        report.employeeName,
        COORDS.employeeName.x,
        COORDS.employeeName.y,
      );
      drawText(
        report.hireDate ? moment.utc(report.hireDate).format("MM-DD-YYYY") : "",
        COORDS.hireDate.x,
        COORDS.hireDate.y,
      );
      drawText(
        report.lastDayWorked
          ? moment.utc(report.lastDayWorked).format("MM-DD-YYYY")
          : "",
        COORDS.lastDayWorked.x,
        COORDS.lastDayWorked.y,
      );

      const types = Array.isArray(report.typeOfSeparation)
        ? report.typeOfSeparation
        : report.typeOfSeparation
          ? [report.typeOfSeparation]
          : [];
      types.forEach((t) => {
        const typeCoord = COORDS.typeOfSeparation[t];
        if (typeCoord) {
          drawCheck(true, typeCoord.x, typeCoord.y);
          if (t === "Other" && report.otherReason) {
            drawText(report.otherReason, typeCoord.textX, typeCoord.textY);
          }
        }
      });

      if (report.detailsComments) {
        const words = report.detailsComments.split(" ");
        let currentLine = "";
        let lineCount = 0;
        words.forEach((word) => {
          const testLine = currentLine + word + " ";
          if (testLine.length > 80) {
            drawText(
              currentLine,
              COORDS.detailsComments.x,
              COORDS.detailsComments.y +
                lineCount * COORDS.detailsComments.lineHeight,
            );
            currentLine = word + " ";
            lineCount++;
          } else {
            currentLine = testLine;
          }
        });
        drawText(
          currentLine,
          COORDS.detailsComments.x,
          COORDS.detailsComments.y +
            lineCount * COORDS.detailsComments.lineHeight,
        );
      }

      const property = report.companyPropertyReturned || {};
      if (property.uniform)
        drawCheck(
          true,
          COORDS.propertyReturned.uniform.x,
          COORDS.propertyReturned.uniform.y,
        );
      if (property.badgeId)
        drawCheck(
          true,
          COORDS.propertyReturned.badgeId.x,
          COORDS.propertyReturned.badgeId.y,
        );
      if (property.radioEquipment)
        drawCheck(
          true,
          COORDS.propertyReturned.radioEquipment.x,
          COORDS.propertyReturned.radioEquipment.y,
        );
      if (property.keysAccessCards)
        drawCheck(
          true,
          COORDS.propertyReturned.keysAccessCards.x,
          COORDS.propertyReturned.keysAccessCards.y,
        );
      if (property.other) {
        drawCheck(
          true,
          COORDS.propertyReturned.other.x,
          COORDS.propertyReturned.other.y,
        );
        drawText(
          property.other,
          COORDS.propertyReturned.other.textX,
          COORDS.propertyReturned.other.textY,
        );
      }

      if (report.employeeSignature) {
        try {
          const sigImg = await pdfDoc.embedPng(report.employeeSignature);
          firstPage.drawImage(sigImg, {
            x: COORDS.employeeSignature.x,
            y: height - COORDS.employeeSignature.y,
            width: COORDS.employeeSignature.width,
            height: COORDS.employeeSignature.height,
          });
          drawText(
            report.employeeSignatureDate
              ? moment.utc(report.employeeSignatureDate).format("MM-DD-YYYY")
              : "",
            COORDS.employeeSignatureDate.x,
            COORDS.employeeSignatureDate.y,
          );
        } catch (e) {
          console.error("Error drawing employee signature", e);
        }
      }

      if (report.supervisorHrSignature) {
        try {
          const sigImg = await pdfDoc.embedPng(report.supervisorHrSignature);
          firstPage.drawImage(sigImg, {
            x: COORDS.supervisorSignature.x,
            y: height - COORDS.supervisorSignature.y,
            width: COORDS.supervisorSignature.width,
            height: COORDS.supervisorSignature.height,
          });
          drawText(
            report.supervisorHrSignatureDate
              ? moment.utc(report.supervisorHrSignatureDate).format("MM-DD-YYYY")
              : "",
            COORDS.supervisorSignatureDate.x,
            COORDS.supervisorSignatureDate.y,
          );
        } catch (e) {
          console.error("Error drawing supervisor signature", e);
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (err) {
      console.error("Error generating PDF", err);
      toast.error("Error generating PDF");
    }
  };

  const handleDownloadBlankForm = async () => {
    try {
      const response = await fetch("/seperation report.pdf");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Separation-Report-Empty.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading empty form", err);
      toast.error("Error downloading empty PDF form");
    }
  };

  return (
    <div
      className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar title="Seperation Report" toggleSidebar={toggleSidebar} />
        <div className="officersSec">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div>
              <h3 className="colorHeadThree mb-0">
                Employee Separation Reports
              </h3>
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                className="btn btn-outline-primary"
                onClick={handleDownloadBlankForm}
                style={{ whiteSpace: "nowrap" }}
                title="Download Empty Separation Report PDF Form"
              >
                <i className="fas fa-file-download me-1"></i> Download Blank Form
              </button>
              <button className="btn btn-primary" onClick={handleAdd} style={{ whiteSpace: "nowrap" }}>
                <i className="fas fa-plus me-2"></i> Add Report
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-md-end justify-content-start align-items-center mb-3 gap-2">
            <FormControl size="small" sx={{ background: "#fff", minWidth: 160, textAlign: "left" }}>
              <InputLabel id="status-filter-label">Report Status</InputLabel>
              <Select
                labelId="status-filter-label"
                label="Report Status"
                value={statusFilter}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                <MenuItem value="All">All Status</MenuItem>
                <MenuItem value="Signed">Signed</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Search Officer / Details"
              placeholder="Search by name, site, details..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              sx={{ width: 250, backgroundColor: "white" }}
            />
          </div>

          <div className="tableScroller">
            <table
              className="table table-striped table-bordered"
              style={{ verticalAlign: "middle" }}
            >
              <thead>
                <tr>
                  <th style={{ whiteSpace: "nowrap" }}>Employee Name</th>
                  <th style={{ whiteSpace: "nowrap" }}>Hire Date</th>
                  <th style={{ whiteSpace: "nowrap" }}>Last Day Worked</th>
                  <th style={{ whiteSpace: "nowrap" }}>Type</th>
                  <th style={{ whiteSpace: "nowrap" }}>Status</th>
                  <th style={{ whiteSpace: "nowrap", textAlign: "center" }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center">
                      <Loader />
                    </td>
                  </tr>
                ) : data.length > 0 ? (
                  data.map((item, i) => (
                    <tr key={i} style={{ verticalAlign: "middle" }}>
                      <td>{item.employeeName}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {item.hireDate
                          ? moment.utc(item.hireDate).format("MMM D, YYYY")
                          : "-"}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {item.lastDayWorked
                          ? moment.utc(item.lastDayWorked).format("MMM D, YYYY")
                          : "-"}
                      </td>
                      <td
                        style={{
                          maxWidth: "300px",
                          whiteSpace: "normal",
                          wordWrap: "break-word",
                        }}
                      >
                        {Array.isArray(item.typeOfSeparation)
                          ? item.typeOfSeparation.join(", ")
                          : item.typeOfSeparation}
                      </td>
                      <td>
                        <span
                          className={`badge ${item.status === "signed" || item.employeeSignature ? "bg-success" : "bg-warning text-dark"}`}
                        >
                          {item.status === "signed" || item.employeeSignature ? "Signed" : "Pending"}
                        </span>
                      </td>
                      <td className="text-center">
                        <style>{`
                          .pdf-icon-custom {
                            font-size: 14px !important;
                            font-weight: 400 !important;
                          }
                          .edit-icon-custom {
                            font-size: 14px !important;
                            font-weight: 400 !important;
                          }
                          .delete-icon-custom {
                            font-size: 14px !important;
                            font-weight: 400 !important;
                          }
                          .btn-danger-sm-custom {
                            padding: .25rem .5rem !important;
                            line-height: 1.5 !important;
                          }
                        `}</style>
                        <div className="d-flex gap-2 justify-content-center">
                          <button
                            className="btn btn-info btn-sm"
                            onClick={() => handleViewPdf(item)}
                            title="View PDF"
                          >
                            <i className="far fa-file-pdf pdf-icon-custom"></i>
                          </button>
                          <button
                            className="btn btn-warning btn-sm"
                            onClick={() => handleEdit(item)}
                            title="Edit"
                          >
                            <i className="far fa-edit edit-icon-custom"></i>
                          </button>
                          <button
                            className="btn btn-danger btn-sm btn-danger-sm-custom"
                            onClick={() => confirmDelete(item)}
                            title="Delete"
                          >
                            <i className="far fa-trash-alt delete-icon-custom"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center">
                      No records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={currentPage}
            limit={limit}
            totalRecords={totalRecords}
            onPageChange={(newPage) => setCurrentPage(newPage)}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setCurrentPage(1);
            }}
            rowsPerPageOptions={[10, 15, 25, 50, 100]}
          />
        </div>
      </div>
      {showPopUp && (
        <SeperationReportPopUp
          setShowPopUp={setShowPopUp}
          selectedAction={selectedAction}
          fetchReports={() => fetchReports(currentPage, limit, statusFilter, searchTerm)}
        />
      )}
      {deleteAction && (
        <div className="main_email_outer">
          <div className="delete_div_a" data-aos="zoom-in">
            <div className="delete_div">
              <i
                id="exclamation_sign"
                className="fas fa-exclamation-triangle"
              ></i>
              <h3>Are you sure?</h3>
              <p>
                This action will delete all details about the Separation Report,
                <br />
                You won’t be able to revert this!
              </p>
              <div className="button_div">
                <button
                  onClick={executeDelete}
                  type="button"
                  className="btn btn-danger"
                >
                  Yes, delete it
                </button>
                <button
                  onClick={cancelDelete}
                  type="button"
                  className="btn btn-outline-danger"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeperationReportList;
