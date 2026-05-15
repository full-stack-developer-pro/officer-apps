import React, { useEffect, useState } from "react";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import DisciplinaryActionPopUp from "./DisciplinaryActionPopUp";
import Loader from "../../common/Loader";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { DISCIPLINARY_PDF_COORDS as COORDS } from "../../constants/pdfCoordinates/disciplinary";
import {
  // Box,
  // Button,
  // Paper,
  // Table,
  // TableBody,
  // TableCell,
  // TableContainer,
  // TableHead,
  // TableRow,
  // Typography,
  // Chip,
  // IconButton,
  // Stack,
  TextField,
} from "@mui/material";
// import AddIcon from "@mui/icons-material/Add";
// import VisibilityIcon from "@mui/icons-material/Visibility";
// import EditIcon from "@mui/icons-material/Edit";
// import DeleteIcon from "@mui/icons-material/Delete";

const DisciplinaryActionList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showPopUp, setShowPopUp] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);

  const filteredData = data?.filter((item) => {
    const name = item.employeeName?.toLowerCase() || "";
    return name.includes(searchTerm.toLowerCase());
  });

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

  useEffect(() => {
    fetchActions();
  }, []);

  const fetchActions = () => {
    setLoading(true);
    DataService.getDisciplinaryActions()
      .then((res) => {
        setData(res?.data?.data || []);
      })
      .catch((err) => {
        console.error("Error fetching disciplinary actions", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this report?")) {
      DataService.deleteDisciplinaryAction(id)
        .then(() => {
          toast.success("Deleted successfully");
          fetchActions();
        })
        .catch((err) => toast.error("Error deleting report"));
    }
  };

  const handleEdit = (action) => {
    setSelectedAction(action);
    setShowPopUp(true);
  };

  const handleAdd = () => {
    setSelectedAction(null);
    setShowPopUp(true);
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
      const zapfFont = await pdfDoc.embedFont(StandardFonts.ZapfDingbats);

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
        action.reportDate ? moment.utc(action.reportDate).format("MM-DD-YYYY") : "",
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
          const sanitizedText = text.replace(/\r?\n|\r/g, " ");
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

  return (
    <div
      className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar title="Disciplinary Action" toggleSidebar={toggleSidebar} />
        <div className="officersSec">
          <div className="row align-items-center mb-3">
            <div className="col-sm-6 col-6">
              <h3 className="colorHeadThree mb-0">
                Disciplinary Action Reports
              </h3>
            </div>
            <div className="col-sm-6 col-6 text-right d-flex justify-content-end align-items-center gap-3">
              <TextField
                label="Search Officer by Name"
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ width: 250, backgroundColor: "white" }}
              />
              <button className="btn btn-primary" onClick={handleAdd}>
                <i className="fas fa-plus me-2"></i> Add Report
              </button>
            </div>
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
                    <td colSpan={6} className="text-center">
                      <Loader />
                    </td>
                  </tr>
                ) : filteredData.length > 0 ? (
                  filteredData.map((item, i) => (
                    <tr key={i}>
                      <td>
                        <p className="tData">{item.employeeName}</p>
                      </td>
                      <td>
                        <p className="tData">{item.position}</p>
                      </td>
                      <td>
                        <p className="tData">
                          {item.incidentDate
                            ? moment.utc(item.incidentDate).format("MMM D, YYYY")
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

                      <td className="text-center d-flex gap-2 align-items-center justify-content-center">
                        <button
                          className="btn btn-info btn-sm mr-2"
                          onClick={() => handleViewPdf(item)}
                          title="View PDF"
                        >
                          <i className="far fa-file-pdf"></i>
                        </button>

                        <button
                          className="btn btn-warning btn-sm mr-2"
                          onClick={() => handleEdit(item)}
                          title="Edit"
                        >
                          <i className="fas fa-edit"></i>
                        </button>

                        {/* <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(item._id)}
                          title="Delete"
                        >
                          <i className="far fa-trash-alt"></i>
                        </button> */}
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
        </div>
      </div>
      {showPopUp && (
        <DisciplinaryActionPopUp
          setShowPopUp={setShowPopUp}
          selectedAction={selectedAction}
          fetchActions={fetchActions}
        />
      )}
    </div>
  );
};

export default DisciplinaryActionList;
