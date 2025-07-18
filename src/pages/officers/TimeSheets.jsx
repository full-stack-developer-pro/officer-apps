import React, { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import { toast } from "react-toastify";
import NotFound from "../../images/no-data-found.jpeg";
import { Button, TextField } from "@mui/material";
import moment from "moment";
import * as XLSX from "xlsx";
import { PDFDocument, StandardFonts } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import DataService from "../../services/data.service";

import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";

const TimeSheets = () => {
  const ref = useRef();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allTimeSheets, setAllTimeSheets] = useState([]);
  const [loading, setLoading] = useState(false);

  const [editTimeSheetPop, setEditTimeSheetPop] = useState(false);
  const [selectedSheet, setSelectedSheet] = useState(null);
  const [commentForEdit, setCommentForEdit] = useState("");
  const [startDateAndTimeForEdit, setStartDateAndTimeForEdit] = useState(null);
  const [endDateAndTimeForEdit, setEndDateAndTimeForEdit] = useState(null);
  const [deleteSheetPop, setDeleteSheetPop] = useState(false);

  useEffect(() => {
    document.title = "Manage Officers || Officer Apps";
    window.scrollTo(0, 0);
    getAllTimeSheets();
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

  const getAllTimeSheets = () => {
    ref.current.continuousStart();
    setLoading(true);
    DataService.getAllTimeSheets()
      .then((data) => {
        console.log("getted data", data);
        setAllTimeSheets(data?.data?.data);
        ref.current.complete();
        setLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch Time sheets");
        console.error("Failed to fetch Time sheets", error);
        ref.current.complete();
        setLoading(false);
      });
  };

  // 1️⃣  Pass the officer’s full name in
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

  // 2️⃣  Accept an explicit sign date (fallback = today)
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
  // Cache filled templates so repeat clicks are instant
  const templateCacheRef = useRef(new Map());

  const handleGenerateOfficerPdf = async (officer) => {
    try {
      const { _id, firstName, lastName, officerSign, officerSignDate } =
        officer;
      if (!officerSign)
        return toast.error("No stored signature for this officer.");

      // A.  Get (or build & cache) the officer‑specific template
      let prefilledBytes = templateCacheRef.current.get(_id);
      if (!prefilledBytes) {
        const blankResp = await fetch("/sign-document.pdf");
        if (!blankResp.ok) throw new Error("Failed to fetch blank PDF");

        const blankBytes = await blankResp.arrayBuffer();
        prefilledBytes = await prefillUserDetails(
          blankBytes,
          `${firstName} ${lastName}`
        );
        templateCacheRef.current.set(_id, prefilledBytes);
      }

      // B.  Re‑apply the stored signature + stored sign date
      const signatureBytes = dataURLToUint8Array(officerSign);
      const signedPdfBytes = await addSignatureToDocument(
        prefilledBytes,
        signatureBytes,
        officerSignDate // may be undefined, addSignatureToDocument handles it
      );

      // C.  Show the result
      const url = URL.createObjectURL(
        new Blob([signedPdfBytes], { type: "application/pdf" })
      );
      window.open(url, "_blank");
    } catch (err) {
      console.error(err);
      toast.error(`Could not generate PDF: ${err.message || err}`);
    }
  };

  const handlePrintTimeSheets = async () => {
    try {
      const dataToPrint = allTimeSheets?.map((sheet) => ({
        comment: sheet.comment,
        "Site name": sheet.clientSiteId?.siteName,
        "Start date and time": sheet.timeDetails
          .map((time) => time.startDateTime)
          .join(", "),
        "End date and time": sheet.timeDetails
          .map((time) => time.startDateTime)
          .join(", "),
        "Officer Name": `${sheet.userId.firstName}${" "}${
          sheet.userId.lastName
        }`,
        "Phone Number": sheet.userId.phoneNumber,
        Email: sheet.userId.emailAddress,
      }));

      // console.log("dataToPrint", dataToPrint);

      const worksheet = XLSX.utils.json_to_sheet(dataToPrint);

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "TimeSheets");

      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });

      const fileBlob = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
      });

      saveAs(fileBlob, "time-sheets");

      toast.success("Time sheet downloaded successfully!");
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Failed to print time sheets!");
    }
  };

  const handleEditClicked = (item) => {
    setSelectedSheet(item);

    const formattedStartDate = dayjs(
      item?.timeDetails?.[0]?.startDateTime,
      "DD-MM-YYYY HH:mm"
    );
    const formattedEndDate = dayjs(
      item?.timeDetails?.[0]?.endDateTime,
      "DD-MM-YYYY HH:mm"
    );

    setStartDateAndTimeForEdit(formattedStartDate);
    setEndDateAndTimeForEdit(formattedEndDate);
    setCommentForEdit(item?.comment);

    setEditTimeSheetPop(true);
  };

  const handleDeleteSheet = () => {
    console.log(selectedSheet);
    console.log(deleteSheetPop);

    DataService.deletSheetById(selectedSheet._id)
      .then((res) => {
        console.log(res);
        if (res.status === 200) {
          getAllTimeSheets();
          setSelectedSheet(null);
          setDeleteSheetPop(false);
          toast.success(res?.data?.message || "Sheet deleted successfully!");
        }
      })
      .catch((error) => {
        console.log("Error deleting sheet", error);
        toast.error(
          error.message ||
            error.response.data.message ||
            "Failed to delete the sheet!"
        );
        setSelectedSheet(null);
        setDeleteSheetPop(false);
      });
  };

  const handleEditSheet = () => {
    if (!commentForEdit) {
      toast.error("Comment is required!");
      return;
    }

    if (!startDateAndTimeForEdit || !endDateAndTimeForEdit) {
      toast.error("Please select both start and end dates");
      return;
    }

    console.log("selected sheet", selectedSheet);
    console.log("start date", startDateAndTimeForEdit);
    console.log("end date", endDateAndTimeForEdit);

    console.log(
      "formatted start date",
      startDateAndTimeForEdit.format("DD-MM-YYYY, HH:mm")
    );
    console.log(
      "formatted end date",
      endDateAndTimeForEdit.format("DD-MM-YYYY, HH:mm")
    );

    const data = {
      comment: commentForEdit,

      timeDetails: [
        {
          startDateTime: startDateAndTimeForEdit.format("DD-MM-YYYY, HH:mm"),
          endDateTime: endDateAndTimeForEdit.format("DD-MM-YYYY, HH:mm"),
        },
      ],
    };

    console.log("sended data", data);

    DataService.updateSheetById(selectedSheet._id, data)
      .then((res) => {
        console.log("updated data", res);
        if (res.status === 200) {
          getAllTimeSheets();
          setSelectedSheet(null);
          setEditTimeSheetPop(false);
          toast.success(res?.data?.message || "Sheet updated successfully!");
        }
      })
      .catch((error) => {
        console.log("Error editing sheet", error);
        toast.error(
          error.message ||
            error.response.data.message ||
            "Failed to edit the sheet!"
        );
        setSelectedSheet(null);
        setDeleteSheetPop(false);
      });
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
            title="Time sheets"
            menu="Officers"
            toggleSidebar={toggleSidebar}
          />

          <div className="officersSec">
            <div className="row align-items-center mb-3">
              <div className="col-sm-6 col-6">
                <h3 className="colorHeadThree mb-0">Time Sheets</h3>
              </div>

              <div className="col-sm-6 col-6 text-right">
                {/* <button
                  onClick={() => {
                    setAddSheetPopUp(true);
                    console.log("clicked");
                    console.log(addSheetPopUp);
                  }}
                  className="btn btn-primary"
                >
                  <i className="fas fa-user-circle me-2" />
                  Add Time Sheet
                </button> */}

                <button
                  className="btn btn-primary ms-3"
                  onClick={handlePrintTimeSheets}
                  disabled={loading}
                >
                  Download Sheet <i class="far fa-file-excel ms-2" />
                </button>
              </div>
            </div>

            {allTimeSheets?.length > 0 ? (
              <div className="tableScroller">
                <table className="table table-striped">
                  <thead style={{ whiteSpace: "nowrap" }}>
                    <tr>
                      <th scope="col">Action</th>
                      <th scope="col">User Name</th>
                      <th scope="col">Site name</th>
                      <th scope="col">Start date & time</th>
                      <th scope="col">End date & time</th>
                      <th scope="col">Phone</th>
                      {/* <th scope="col">Is Supervisor</th> */}
                      <th scope="col">Signed Handbook</th>
                    </tr>
                  </thead>
                  <tbody style={{ whiteSpace: "nowrap" }}>
                    {allTimeSheets &&
                      allTimeSheets?.length > 0 &&
                      allTimeSheets?.map((item, i) => (
                        <>
                          <tr key={i}>
                            <td>
                              <div className="tIco">
                                <i
                                  className="fas fa-pencil-alt me-2"
                                  onClick={() => {
                                    handleEditClicked(item);
                                    console.log("clicked");
                                  }}
                                />
                                <i
                                  className="fas fa-trash-alt me-2"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedSheet(item);
                                    setDeleteSheetPop(true);
                                    console.log(selectedSheet);
                                  }}
                                />
                              </div>
                            </td>
                            <td>
                              <p className="tData">
                                {item?.userId?.firstName}{" "}
                                {item?.userId?.lastName}
                              </p>
                            </td>
                            <td>
                              <p className="tData">
                                {item?.clientSiteId?.siteName}
                              </p>
                            </td>
                            <td>
                              <p className="tData">
                                {item?.timeDetails
                                  ?.map((dateTime) => dateTime.startDateTime)
                                  .join(", ")}
                              </p>
                            </td>
                            <td>
                              <p className="tData">
                                {item?.timeDetails
                                  ?.map((dateTime) => dateTime.endDateTime)
                                  .join(", ")}
                              </p>
                            </td>
                            <td>
                              <p className="tData">
                                {item?.userId.phoneNumber}
                              </p>
                            </td>
                            <td style={{ width: "150px" }}>
                              {item?.isHandbookSigned ? (
                                <button
                                  className="btn btn-primary w-100"
                                  onClick={() => handleGenerateOfficerPdf(item)}
                                  disabled={loading}
                                >
                                  View Signed Handbook
                                </button>
                              ) : (
                                <button className="btn btn-danger w-100">
                                  Handbook Not Available
                                </button>
                              )}
                            </td>
                          </tr>
                        </>
                      ))}
                  </tbody>
                </table>
              </div>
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

      {editTimeSheetPop && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header px-3 py-2">
                <h5 className="modal-title">Edit Time Sheet</h5>
                <button
                  type="button"
                  className="btn-close text-danger"
                  onClick={() => {
                    setEditTimeSheetPop(false);
                    setSelectedSheet(null);
                  }}
                ></button>
              </div>

              <div className="modal-body d-flex flex-column gap-2">
                <TextField
                  id="accept-comment"
                  label="Leave a comment"
                  value={commentForEdit}
                  onChange={(e) => setCommentForEdit(e.target.value)}
                  variant="outlined"
                  size="small"
                  style={{ width: "100%" }}
                />

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      value={startDateAndTimeForEdit}
                      onChange={(dateTime) => {
                        console.log(dateTime);
                        setStartDateAndTimeForEdit(dateTime);
                      }}
                      format="DD-MM-YYYY, HH:mm"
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
                      label="Start date and time"
                    />
                  </DemoContainer>
                </LocalizationProvider>

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      value={endDateAndTimeForEdit}
                      onChange={(dateTime) =>
                        setEndDateAndTimeForEdit(dateTime)
                      }
                      format="DD-MM-YYYY, HH:mm"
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
                      label="End date and time"
                    />
                  </DemoContainer>
                </LocalizationProvider>
              </div>
              <div className="modal-footer px-3 py-2">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    setEditTimeSheetPop(false);
                    setSelectedSheet(null);
                  }}
                >
                  Close
                </button>

                <Button
                  type="button"
                  class="btn btn-primary"
                  className="btn btn-secondary"
                  onClick={handleEditSheet}
                >
                  Save changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteSheetPop && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header px-3 py-2">
                <h5 className="modal-title">Delete Time Sheet</h5>
                <button
                  type="button"
                  className="btn-close text-danger"
                  onClick={() => {
                    setDeleteSheetPop(false);
                    setSelectedSheet(null);
                  }}
                ></button>
              </div>

              <div className="modal-body fs-6 text-secondary fw-normal">
                <h6 className="fw-bold fs-6">
                  Are you sure you want to{" "}
                  <span className="text-danger fs-6">
                    delete this timesheet?
                  </span>
                </h6>{" "}
                This action cannot be undone and will permanently remove all
                associated time entries. Please confirm if you wish to proceed
                with the deletion.
              </div>

              <div className="modal-footer px-3 py-2">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    setDeleteSheetPop(false);
                    setSelectedSheet(null);
                  }}
                >
                  Cancel
                </button>

                <Button
                  type="button"
                  class="btn btn-primary"
                  className="btn btn-secondary"
                  onClick={handleDeleteSheet}
                >
                  Continue
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TimeSheets;
