import React, { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import { toast } from "react-toastify";
import Modal from "@mui/material/Modal";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import { Button, TextField } from "@mui/material";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import * as XLSX from "xlsx";
import { PDFDocument, StandardFonts } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import DataService from "../../services/data.service";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

import { IoClose } from "react-icons/io5";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";

const TimeSheets = () => {
  const ref = useRef();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allTimeSheets, setAllTimeSheets] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState({});
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const [addSheetPopUp, setAddSheetPopUp] = useState(false);
  const [comment, setComment] = useState("");
  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);
  const [clientSiteId, setClientSiteId] = useState(null);
  const userId = JSON.parse(localStorage.getItem("userId"));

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
        console.log(data);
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

  // const handleDeleteOfficer = () => {
  //   setBtnLoading(true);
  //   DataService.deleteClientUser(selectedOfficer._id).then(
  //     () => {
  //       toast.success(`Officer Deleted Successfully`);
  //       getAllTimeSheets();
  //       setDeleteOfficerPop(false);
  //       setBtnLoading(false);
  //     },
  //     (error) => {
  //       const resMessage = error?.response?.data?.message;
  //       setBtnLoading(false);
  //       toast.error(resMessage, {
  //         position: toast.POSITION.TOP_RIGHT,
  //       });
  //     }
  //   );
  // };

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

  const handleAddTimeSheet = async () => {
    try {
      if (comment === "") {
        return toast.error("Comment is required!");
      }
      if (startDateTime === "" || startDateTime == (undefined || null)) {
        return toast.error("Start date and time is required!");
      }
      if (startDateTime === "" || endDateTime == (undefined || null)) {
        return toast.error("End date and time is required!");
      }

      setLoading(true);

      const data = {
        userId: userId,
        clientSiteId: clientSiteId,
        comment: comment,
        timeDetails: [
          {
            startDateTime: dayjs(startDateTime).format("DD-MM-YYYY HH:mm"),
            endDateTime: dayjs(endDateTime).format("DD-MM-YYYY HH:mm"),
          },
        ],
      };

      console.log(data);

      const res = await DataService.createTimeSheet(data);

      if (res?.status === 201) {
        setLoading(false);
        setComment("");
        setEndDateTime(null);
        setStartDateTime(null);
        getAllTimeSheets();

        setAddSheetPopUp(false);

        toast.success(res?.data?.message || "Time sheet added successfully!");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log(error);
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Failed to add time sheet!"
      );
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

  const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 400,
    bgcolor: "background.paper",
    border: "2px solid #000",
    boxShadow: 24,
    p: 4,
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
                <button
                  onClick={() => {
                    setAddSheetPopUp(true);
                    console.log("clicked");
                    console.log(addSheetPopUp);
                  }}
                  className="btn btn-primary"
                >
                  <i className="fas fa-user-circle me-2" />
                  Add Time Sheet
                </button>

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
                                  onClick={() =>
                                    navigate(
                                      `/officers/manage-officers/update-officer/${item?._id}`
                                    )
                                  }
                                />{" "}
                                <i
                                  className="fas fa-trash-alt me-2"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedOfficer(item);
                                    // setDeleteOfficerPop(true);
                                  }}
                                />{" "}
                                <i
                                  className="fas fa-key"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedOfficer(item);
                                    // setPassOfficerPop(true);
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

      {/* {addSheetPopUp && (
        <Modal
          open={addSheetPopUp}
          onClose={() => setAddSheetPopUp(false)}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box
            sx={{
              ...style,
              outline: "none",
              borderRadius: "16px",
              backgroundColor: "#fff",
              boxShadow: 24,
              maxWidth: "500px",
              width: "100%",
              mx: "auto",
              mt: "5%",
              p: 3,
            }}
          >
            <div
              onClick={() => setAddSheetPopUp(false)}
              className="fixed inset-0 z-40"
            ></div>

            <div onClick={(e) => e.stopPropagation()} className="relative z-50">
              <div className="d-flex align-items-center justify-content-between pb-2">
                <h2 className="fs-5 font-semibold text-gray-800">
                  Add a Time Sheet
                </h2>

                <IoClose
                  onClick={() => setAddSheetPopUp(false)}
                  className="text-gray-500 hover:text-red-500 transition-colors cursor-pointer fs-2 pb-2 text-danger"
                />
              </div>

              <div className="space-y-4">
                <TextField
                  id="accept-comment"
                  label="Leave a comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  variant="outlined"
                  size="small"
                  fullWidth
                />

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      value={startDateTime}
                      onChange={(dateTime) => setStartDateTime(dateTime)}
                      format="DD-MM-YYYY, hh:mm"
                      label="Start date and time"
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
                    />
                  </DemoContainer>
                </LocalizationProvider>

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      value={endDateTime}
                      onChange={(dateTime) => setEndDateTime(dateTime)}
                      format="DD-MM-YYYY, hh:mm"
                      label="End date and time"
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
                    />
                  </DemoContainer>
                </LocalizationProvider>
              </div>

              <div className="pt-2">
                <Button
                  onClick={handleAddTimeSheet}
                  variant="contained"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                >
                  Submit
                </Button>
              </div>
            </div>
          </Box>
        </Modal>
      )} */}
    </>
  );
};

export default TimeSheets;
