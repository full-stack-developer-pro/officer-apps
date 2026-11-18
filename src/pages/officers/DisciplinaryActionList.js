import React, { useEffect, useState, useRef } from "react";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import DisciplinaryActionPopUp from "./DisciplinaryActionPopUp";
import Loader from "../../common/Loader";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { DISCIPLINARY_PDF_COORDS as COORDS } from "../../constants/pdfCoordinates/disciplinary";
import { TextField, FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import Pagination from "../../components/Pagination";
import "../../customCss/Common.css";

const DisciplinaryActionList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeFilter, setActiveFilter] = useState("All");
  const [permanentFilter, setPermanentFilter] = useState("All");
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

  const fetchActions = (
    pageToFetch = currentPage,
    limitToFetch = limit,
    active = activeFilter,
    permanent = permanentFilter,
    status = statusFilter,
    search = searchTerm,
  ) => {
    setLoading(true);
    const params = {
      page: pageToFetch,
      limit: limitToFetch,
    };
    if (active && active !== "All") params.isActive = active.toLowerCase();
    if (permanent && permanent !== "All") params.isPermanent = permanent.toLowerCase();
    if (status && status !== "All") params.reportStatus = status.toLowerCase();
    if (search && search.trim()) params.search = search.trim();

    DataService.getDisciplinaryActions(params)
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
        console.error("Error fetching disciplinary actions", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchActions(currentPage, limit, activeFilter, permanentFilter, statusFilter, searchTerm);
  }, [currentPage, limit, activeFilter, permanentFilter, statusFilter]);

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
      fetchActions(1, limit, activeFilter, permanentFilter, statusFilter, val);
    }, 400);
  };

  const handleActiveChange = (val) => {
    setActiveFilter(val);
    setCurrentPage(1);
  };

  const handlePermanentChange = (val) => {
    setPermanentFilter(val);
    setCurrentPage(1);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  const handleEdit = (action) => {
    setSelectedAction(action);
    setShowPopUp(true);
  };

  const handleAdd = () => {
    setSelectedAction(null);
    setShowPopUp(true);
  };

  const handleDelete = (id) => {
    setLoading(true);
    DataService.deleteDisciplinaryAction(id)
      .then(() => {
        toast.success("Disciplinary Action deleted successfully");
        fetchActions(currentPage, limit, activeFilter, permanentFilter, statusFilter, searchTerm);
      })
      .catch((err) => {
        console.error("Error deleting disciplinary action", err);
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

  const handleViewPdf = async (action) => {
    try {
      const existingPdfBytes = await fetch(
        "/Disciplinary-action-report.pdf",
      ).then((res) => res.arrayBuffer());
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
        action.employeeName,
        COORDS.employeeName.x,
        COORDS.employeeName.y,
      );
      drawText(action.position, COORDS.positionPost.x, COORDS.positionPost.y);
      drawText(
        action.hireDate ? moment.utc(action.hireDate).format("MM-DD-YYYY") : "",
        COORDS.hireDate.x,
        COORDS.hireDate.y,
      );
      drawText(
        action.incidentDate
          ? moment.utc(action.incidentDate).format("MM-DD-YYYY")
          : "",
        COORDS.dateOfIncident.x,
        COORDS.dateOfIncident.y,
      );
      drawText(
        action.reportDate
          ? moment.utc(action.reportDate).format("MM-DD-YYYY")
          : "",
        COORDS.dateOfReport.x,
        COORDS.dateOfReport.y,
      );
      drawText(
        action.supervisorName,
        COORDS.supervisorName.x,
        COORDS.supervisorName.y,
      );

      action.violations?.forEach((v) => {
        const coord = COORDS.violations[v];
        if (coord) drawCheck(true, coord.x, coord.y);
      });

      if (action.otherViolation) {
        drawCheck(true, COORDS.violations.Other.x, COORDS.violations.Other.y);
        drawText(
          action.otherViolation,
          COORDS.violations.Other.textX,
          COORDS.violations.Other.textY,
        );
      }

      const offenseLevels = Array.isArray(action.offenseLevel)
        ? action.offenseLevel
        : [action.offenseLevel];
      offenseLevels.forEach((level) => {
        const coord = COORDS.offenseLevels[level];
        if (coord) drawCheck(true, coord.x, coord.y);
      });

      action.disciplinaryAction?.actions?.forEach((a) => {
        const coord = COORDS.actions[a];
        if (coord) {
          drawCheck(true, coord.x, coord.y);
          if (a === "Suspension" && action.disciplinaryAction?.suspensionDays) {
            drawText(
              action.disciplinaryAction.suspensionDays,
              coord.daysX,
              coord.daysY,
            );
          }
        }
      });

      if (action.description) {
        const wrapText = (text, maxWidth, font, fontSize) => {
          const sanitizedText = text
            .replace(/\r?\n|\r/g, " ")
            .replace(/\u2011/g, "-");
          const words = sanitizedText.split(" ");
          let line = "";
          const result = [];
          for (let n = 0; n < words.length; n++) {
            let testLine = line + words[n] + " ";
            let testWidth = font.widthOfTextAtSize(testLine, fontSize);
            if (testWidth > maxWidth && n > 0) {
              if (font.widthOfTextAtSize(words[n], fontSize) > maxWidth) {
                let currentWord = words[n];
                while (currentWord.length > 0) {
                  let i = 0;
                  while (
                    i < currentWord.length &&
                    font.widthOfTextAtSize(
                      line + currentWord.substring(0, i + 1),
                      fontSize,
                    ) <= maxWidth
                  ) {
                    i++;
                  }
                  if (i === 0 && line === "") {
                    result.push(currentWord.substring(0, 1));
                    currentWord = currentWord.substring(1);
                  } else if (i === 0) {
                    result.push(line.trim());
                    line = "";
                  } else {
                    result.push((line + currentWord.substring(0, i)).trim());
                    currentWord = currentWord.substring(i);
                    line = "";
                  }
                }
              } else {
                result.push(line.trim());
                line = words[n] + " ";
              }
            } else {
              line = testLine;
            }
          }
          if (line.trim()) result.push(line.trim());
          return result;
        };

        const wrappedLines = wrapText(
          action.description,
          COORDS.description.maxWidth || 450,
          font,
          10,
        );
        wrappedLines.forEach((line, i) => {
          if (i < 5) {
            drawText(
              line,
              COORDS.description.x,
              COORDS.description.y + i * COORDS.description.lineHeight,
            );
          }
        });
      }

      if (action.employeeSignature?.name) {
        try {
          const sigImg = await pdfDoc.embedPng(action.employeeSignature.name);
          firstPage.drawImage(sigImg, {
            x: COORDS.employeeSignature.x,
            y: height - COORDS.employeeSignature.y,
            width: COORDS.employeeSignature.width,
            height: COORDS.employeeSignature.height,
          });
          drawText(
            action.employeeSignature.date
              ? moment.utc(action.employeeSignature.date).format("MM-DD-YYYY")
              : "",
            COORDS.employeeSignDate.x,
            COORDS.employeeSignDate.y,
          );
        } catch (e) {
          console.error("Err sig", e);
        }
      }

      if (action.supervisorSignature?.name) {
        try {
          const sigImg = await pdfDoc.embedPng(action.supervisorSignature.name);
          firstPage.drawImage(sigImg, {
            x: COORDS.supervisorSignature.x,
            y: height - COORDS.supervisorSignature.y,
            width: COORDS.supervisorSignature.width,
            height: COORDS.supervisorSignature.height,
          });
          drawText(
            action.supervisorSignature.date
              ? moment.utc(action.supervisorSignature.date).format("MM-DD-YYYY")
              : "",
            COORDS.supervisorSignDate.x,
            COORDS.supervisorSignDate.y,
          );
        } catch (e) {
          console.error("Err sig", e);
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
      const response = await fetch("/Disciplinary-action-report.pdf");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Disciplinary-Action-Report-Empty.pdf";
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
        <TopBar title="Disciplinary Action" toggleSidebar={toggleSidebar} />
        <div className="officersSec">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div>
              <h3 className="colorHeadThree mb-0">
                Disciplinary Action Reports
              </h3>
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                className="btn btn-outline-primary"
                onClick={handleDownloadBlankForm}
                style={{ whiteSpace: "nowrap" }}
                title="Download Empty Disciplinary Action Report PDF Form"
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
              <InputLabel id="active-filter-label">Active Status</InputLabel>
              <Select
                labelId="active-filter-label"
                label="Active Status"
                value={activeFilter}
                onChange={(e) => handleActiveChange(e.target.value)}
              >
                <MenuItem value="All">All Active Status</MenuItem>
                <MenuItem value="Active">Active Officers</MenuItem>
                <MenuItem value="Inactive">Inactive Officers</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ background: "#fff", minWidth: 180, textAlign: "left" }}>
              <InputLabel id="permanent-filter-label">Employment Type</InputLabel>
              <Select
                labelId="permanent-filter-label"
                label="Employment Type"
                value={permanentFilter}
                onChange={(e) => handlePermanentChange(e.target.value)}
              >
                <MenuItem value="All">All Employment Types</MenuItem>
                <MenuItem value="Permanent">Permanent</MenuItem>
                <MenuItem value="Temporary">Temporary</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ background: "#fff", minWidth: 160, textAlign: "left" }}>
              <InputLabel id="status-filter-label">Report Status</InputLabel>
              <Select
                labelId="status-filter-label"
                label="Report Status"
                value={statusFilter}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                <MenuItem value="All">All Report Status</MenuItem>
                <MenuItem value="Signed">Signed Reports</MenuItem>
                <MenuItem value="Pending">Pending Reports</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Search Officer / Employee"
              placeholder="Search by name..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              sx={{ width: 250, backgroundColor: "white" }}
            />
          </div>

          <div className="tableScroller">
            <table className="table table-striped table-bordered">
              <thead style={{ whiteSpace: "nowrap" }}>
                <tr>
                  <th scope="col">Employee Name</th>
                  <th scope="col">Position</th>
                  <th scope="col">Date of Incident</th>
                  <th scope="col">Offense Level</th>
                  <th scope="col">Created Date</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody style={{ whiteSpace: "nowrap" }}>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center">
                      <Loader />
                    </td>
                  </tr>
                ) : data.length > 0 ? (
                  data.map((item, i) => (
                    <tr key={i}>
                      <td>
                        <div className="d-flex flex-column">
                          <p className="tData mb-0">{item.employeeName}</p>
                          {item.officerId && (
                            <div className="d-flex gap-1 mt-1" style={{ fontSize: "10px" }}>
                              {item.officerId.isActive ? (
                                <span className="badge bg-success bg-gradient" style={{ fontSize: "9px", padding: "2px 4px" }}>Active</span>
                              ) : (
                                <span className="badge bg-danger bg-gradient" style={{ fontSize: "9px", padding: "2px 4px" }}>Inactive</span>
                              )}
                              {item.officerId.isPermanent ? (
                                <span className="badge bg-primary bg-gradient" style={{ fontSize: "9px", padding: "2px 4px" }}>Permanent</span>
                              ) : (
                                <span className="badge bg-secondary bg-gradient" style={{ fontSize: "9px", padding: "2px 4px" }}>Temporary</span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <p className="tData">{item.position}</p>
                      </td>
                      <td>
                        <p className="tData">
                          {item.incidentDate
                            ? moment
                                .utc(item.incidentDate)
                                .format("MMM D, YYYY")
                            : "-"}
                        </p>
                      </td>
                      <td>
                        <p className="tData">
                          {Array.isArray(item.offenseLevel)
                            ? item.offenseLevel.join(", ")
                            : item.offenseLevel}
                        </p>
                      </td>
                      <td>
                        <p className="tData">
                          {item?.createdAt
                            ? moment.utc(item.createdAt).format("MMM D, YYYY")
                            : "N/A"}
                        </p>
                      </td>
                      <td>
                        <span
                          className={`badge ${item.employeeSignature?.name ? "bg-success" : "bg-warning text-dark"}`}
                        >
                          {item.employeeSignature?.name ? "Signed" : "Pending"}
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
                    <td colSpan={7} className="text-center">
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
        <DisciplinaryActionPopUp
          setShowPopUp={setShowPopUp}
          selectedAction={selectedAction}
          fetchActions={() => fetchActions(currentPage, limit, activeFilter, permanentFilter, statusFilter, searchTerm)}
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
                This action will delete all details about the Disciplinary Action,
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

export default DisciplinaryActionList;
