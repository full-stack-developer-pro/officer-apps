import React, { useState, useRef, useEffect } from "react";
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
import { useNavigate } from "react-router-dom";
import moment from "moment";
import * as XLSX from "xlsx";
import { PDFDocument, StandardFonts } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

const ManageOfficers = () => {
  const ref = useRef();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allOfficers, setAllOfficers] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState({});
  const [deleteOfficerPop, setDeleteOfficerPop] = useState(false);
  const [passOfficerPop, setPassOfficerPop] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confPassword, setConfPassword] = useState("");

  useEffect(() => {
    document.title = "Manage Officers || Officer Apps";
    window.scrollTo(0, 0);
    getAllOfficers();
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
  const exportToExcel = () => {
    if (!allOfficers || allOfficers.length === 0) {
      toast.error("No Data Available to Print");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const formattedData = allOfficers.map((item, index) => ({
        "S. No.": index + 1,
        "User Name": item?.userName || "-",
        Name: `${item?.firstName || ""} ${item?.lastName || ""}`.trim() || "-",
        Email: item?.emailAddress || "-",
        Phone: item?.phoneNumber || "-",
        "Is Supervisor": item?.isSupervisor ? "Y" : "N",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Officers");
      XLSX.writeFile(workbook, "All_Officers.xlsx");

      setLoading(false);
    }, 1500);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };
  const getAllOfficers = () => {
    ref.current.continuousStart();
    setLoading(true);
    DataService.getOfficers()
      .then((data) => {
        setAllOfficers(data?.data?.data);
        ref.current.complete();
        setLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch Officers Details");
        console.error("Failed to fetch officers details", error);
        ref.current.complete();
        setLoading(false);
      });
  };
  const resetFields = () => {
    setSelectedOfficer({});
    setOldPassword("");
    setNewPassword("");
    setConfPassword("");
  };
  const handleDeleteOfficer = () => {
    setBtnLoading(true);
    DataService.deleteClientUser(selectedOfficer._id).then(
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
      }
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
            title="Manage Officers"
            menu="Officers"
            toggleSidebar={toggleSidebar}
          />
          <div className="officersSec">
            <div className="row align-items-center mb-3">
              <div className="col-sm-6 col-6">
                <h3 className="colorHeadThree mb-0">Officers</h3>
              </div>
              <div className="col-sm-6 col-6 text-right">
                <Link
                  to="/officers/manage-officers/add-officer"
                  className="btn btn-primary"
                >
                  <i className="fas fa-user-circle me-2" />
                  Add Officer
                </Link>
                <button
                  className="btn btn-primary ms-3"
                  onClick={exportToExcel}
                  disabled={loading}
                >
                  Download Sheet <i className="far fa-file-excel ms-2" />
                </button>
              </div>
            </div>
            {allOfficers?.length > 0 ? (
              <div className="tableScroller">
                <table className="table table-striped">
                  <thead style={{ whiteSpace: "nowrap" }}>
                    <tr>
                      <th scope="col">Action</th>
                      <th scope="col">User Name</th>
                      <th scope="col">Name</th>
                      <th scope="col">Email</th>
                      <th scope="col">Phone</th>
                      <th scope="col">Is Supervisor</th>
                      <th scope="col">Signed Handbook</th>
                    </tr>
                  </thead>
                  <tbody style={{ whiteSpace: "nowrap" }}>
                    {allOfficers &&
                      allOfficers?.length > 0 &&
                      allOfficers?.map((item, i) => (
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
                                    setDeleteOfficerPop(true);
                                  }}
                                />{" "}
                                <i
                                  className="fas fa-key"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedOfficer(item);
                                    setPassOfficerPop(true);
                                  }}
                                />
                              </div>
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
                              <p className="tData">
                                {item?.isSupervisor ? "Y" : "N"}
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
            Change Password for {selectedOfficer?.firstName}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <TextField
              label="Old Password*"
              variant="outlined"
              fullWidth
              type="password"
              size="small"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <TextField
              label="New Password*"
              variant="outlined"
              fullWidth
              type="password"
              size="small"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="mb-0">
            <TextField
              label="Confirm Password*"
              variant="outlined"
              fullWidth
              type="password"
              size="small"
              value={confPassword}
              onChange={(e) => setConfPassword(e.target.value)}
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
    </>
  );
};

export default ManageOfficers;
