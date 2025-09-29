import React, { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";

const SiteTourStopsList = () => {
  const params = useParams();
  const [addClientPop, setAddClientPop] = useState(false);
  const [editClientPop, setEditClientPop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [incidentData, setIncidentData] = useState([]);
  const [checkListById, setCheckListById] = useState([]);
  const [stopName, setStopName] = useState("");
  const [officerMessage, setOfficerMessage] = useState("");
  const [description, setDescription] = useState("");
  const [stopType, setStopType] = useState("");
  const [checkListId, setCheckListId] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [selectedQRCode, setSelectedQRCode] = useState(null);
  const [selectedCodeName, setSelectedCodeName] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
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

  useEffect(() => {
    getAllIncidentList();
  }, []);

  const getAllIncidentList = () => {
    DataService.getTourStops(params?.id)
      .then((data) => {
        setIncidentData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Client Users types:", error);
      });
  };

  const handleAddClientUser = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const data = {
      typeName: stopType,
      tourStopName: stopName,
      officerMessage: officerMessage,
      placementInstructions: description,
      clientSiteId: params?.id,
    };
    setLoading(true);
    DataService.addTourStops(data)
      .then(() => {
        toast.success("Tour Stops Added Successfully!");
        setBtnloading(false);
        setLoading(false);
        setAddClientPop(false);
        setStopName("");
        setOfficerMessage("");
        setDescription("");
        getAllIncidentList();
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnloading(false);
        toast.error(resMessage, {});
      });
  };

  const handleCodeTypeChange = (e) => {
    setStopType(e.target.value);
  };

  const handleEditFun = (id) => {
    setEditClientPop(true);
    getIncidentCheckListById(id);
    setCheckListId(id);
  };

  const getIncidentCheckListById = (id) => {
    DataService.getTourStopsById(id)
      .then((data) => {
        setCheckListById(data?.data?.data);
        setStopName(data?.data?.data?.tourStopName);
        setStopType(data?.data?.data?.typeName);
        setOfficerMessage(data?.data?.data?.officerMessage);
        setDescription(data?.data?.data?.placementInstructions);
      })
      .catch((error) => {
        console.error("Error fetching Client Users types:", error);
      });
  };
  const handleUpdateTourStop = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const data = {
      typeName: stopType,
      tourStopName: stopName,
      officerMessage: officerMessage,
      placementInstructions: description,
    };
    setLoading(true);
    DataService.updateTourStops(checkListId, data)
      .then(() => {
        toast.success("Tour Stops Updated Successfully!");
        setBtnloading(false);
        setLoading(false);
        setEditClientPop(false);
        getAllIncidentList();
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnloading(false);
        toast.error(resMessage, {});
      });
  };

  const handleDeleteUser = (userId, username) => {
    setLoading(true);
    DataService.deleteTourStop(userId).then(
      () => {
        toast.success(`${username} deleted successfully`);
        getAllIncidentList();
        setLoading(false);
      },
      (error) => {
        const resMessage =
          (error.response && error.response.data && error.response.data.msg) ||
          error.message ||
          error.toString();
        toast.error(resMessage, {});
        setLoading(false);
      }
    );
  };

  const confirmDelete = (userId, username) => {
    setDeleteUser({ userId, username });
  };

  const cancelDelete = () => {
    setDeleteUser(null);
  };

  const executeDelete = () => {
    if (deleteUser) {
      handleDeleteUser(deleteUser.userId, deleteUser.username);
      setDeleteUser(null);
    }
  };

  const handleShowQRCode = (qrCodeUrl, codeName) => {
    console.log(qrCodeUrl);
    setSelectedQRCode(qrCodeUrl);
    setSelectedCodeName(codeName);
  };
  const handleDownloadQRCode = () => {
    const link = document.createElement("a");
    link.href = selectedQRCode;
    link.download = "QRCode.png";
    link.click();
  };

  const handleDownloadPdf = (e) => {
    e.preventDefault();
    setLoading(true);

    DataService.downloadPdfTourStop(params?.id)
      .then((response) => {
        const pdf = new jsPDF();
        const qrCodes = response.data.data.filter((item) => item.qrCode);
        let yPosition = 10;

        qrCodes.forEach((item, index) => {
          const qrCodeImage = item.qrCode;
          const codeName = item.tourStopName;
          const siteName = item.clientSiteId?.siteName || "N/A";
          const id = item._id;

          pdf.text(`Tour Stop Name: ${codeName}`, 10, yPosition);
          pdf.text(`ID: ${id}`, 10, yPosition + 10);
          pdf.text(`Site Name: ${siteName}`, 10, yPosition + 20);

          pdf.addImage(qrCodeImage, "PNG", 10, yPosition + 30, 50, 50);

          // Move Y position for the next QR code
          yPosition += 90; // Adjust to provide enough space for the next QR code

          // Add page if needed
          if (yPosition > 270 && index !== qrCodes.length - 1) {
            pdf.addPage();
            yPosition = 10;
          }
        });

        // Check if any QR codes were found
        if (qrCodes.length > 0) {
          // Trigger download
          pdf.save("TourStop.pdf");
          toast.success("PDF Downloaded Successfully!");
        } else {
          toast.warn("No QR codes available for download.");
        }
      })
      .catch((error) => {
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.error(resMessage, {});
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <>
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Tour Stops"
            toggleSidebar={toggleSidebar}
          />
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1> Home Depot - Officer Tour Stops</h1>
              <div className="right-sec-topbar-qr">
                <label className="label-1">
                  <b>Label Size:</b>
                </label>
                <label className="label-2">
                  <input type="radio" name="labelSize" value="small" /> Small (1
                  inch)
                </label>
                <label className="label-3">
                  <input type="radio" name="labelSize" value="large" /> Large
                  (1.5 inch)
                </label>
                <button className="filter-button" onClick={handleDownloadPdf}>
                  Download All QR Codes
                </button>
              </div>
            </div>
          </div>
          <div className="inner-sec-middle-home">
            <button
              className="filter-button"
              onClick={() => setAddClientPop(true)}
            >
              <i className="fas fa-plus-circle client-add-icon"></i> Add Tour Stop
            </button>
          </div>

          <table className="table table-bordered table-margin">
            <thead>
              <tr className="client-table-border">
                <th className="" scope="col">
                  Id
                </th>
                <th className="" scope="col">
                  Tour Stop Name
                </th>
                <th className="" scope="col">
                  Message
                </th>
                <th className="" scope="col">
                  Placement
                </th>
                <th className="" scope="col">
                  Type
                </th>

                <th className=" empty-col-tabel" scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {incidentData && incidentData.length > 0 ? (
                incidentData.map((item) => (
                  <tr key={item._id} className="padding-client-table">
                    <td>1</td>
                    <td>{item?.tourStopName}</td>
                    <td>{item?.officerMessage}</td>
                    <td>{item?.placementInstructions}</td>
                    <td>{item?.typeName}</td>
                    <td>
                      <button
                        className="filter-button table-btn-margin"
                        onClick={() => handleEditFun(item?._id)}
                      >
                        <i className="far fa-clock"></i> Edit
                      </button>

                      <button
                        className="filter-button table-btn-margin"
                        onClick={() =>
                          confirmDelete(item?._id, item?.tourStopName)
                        }
                      >
                        <i className="far fa-times-circle"></i> Delete
                      </button>
                      {item?.qrCode && (
                        <button
                          className="filter-button table-btn-margin"
                          onClick={() =>
                            handleShowQRCode(item.qrCode, item.tourStopName)
                          }
                        >
                          QR Code
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3">No data available</td>
                </tr>
              )}
            </tbody>
            {selectedQRCode && (
              <>
                <div className="main-sec-popup">
                  <div
                    className="inner-sec-popup qr-code-pop-up "
                    data-aos="zoom-in"
                  >
                    <div className="top-bar-sec-pop-up top-bar-flex bottom-style-pop">
                      <h4> Check In/Out QR Code</h4>
                      <i
                        className="fas fa-times"
                        onClick={() => setSelectedQRCode(false)}
                      ></i>
                    </div>
                    <p className="qr-code-pop-heading">{selectedCodeName}</p>
                    <div className="qr-code-container">
                      <img src={selectedQRCode} alt="QR Code" />
                    </div>
                    <p
                      className="download-qr-sec qr-code-pop-heading"
                      onClick={handleDownloadQRCode}
                    >
                      Download
                    </p>
                  </div>
                </div>
              </>
            )}
          </table>
        </div>
      </div>

      {/* ###################### add client pop up ############################################## */}

      {addClientPop && (
        <div className="main-sec-popup ">
          <div className="inner-sec-popup  " data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add Tour Stop</h4>
              <i
                className="fas fa-times"
                onClick={() => setAddClientPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop">
                <div className="inner-sec-pop-label  none-align-item">
                  <div className="left-side-pop-inner text-end">
                    <label>Tour Stop Type</label>
                  </div>
                  <div className="right-side-pop-inner-site-tour">
                    <label>
                      <input
                        type="radio"
                        name="stopType"
                        value="QRCode"
                        className="label-radio-tour"
                        checked={stopType === "QRCode"}
                        onChange={handleCodeTypeChange}
                      />{" "}
                      QR Code
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="stopType"
                        value="NFCTag"
                        className="label-radio-tour"
                        checked={stopType === "NFCTag"}
                        onChange={handleCodeTypeChange}
                      />
                      NFC Tag{" "}
                      <span style={{ fontSize: "12px" }}>
                        (* Must be NTAG216, Android devices only)
                      </span>
                    </label>
                  </div>
                </div>
                <div className="inner-sec-pop-label ">
                  <div className="left-side-pop-inner text-end">
                    <label>Tour Stop Name</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stopName}
                      onChange={(e) => setStopName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label  none-align-item">
                  <div className="left-side-pop-inner text-end">
                    <label>Message to Officer</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <textarea
                      className="main-textarea"
                      value={officerMessage}
                      onChange={(e) => setOfficerMessage(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label none-align-item">
                  <div className="left-side-pop-inner text-end">
                    <label>Placement Instructions / Description</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <textarea
                      className="main-textarea"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={handleAddClientUser}
                    disabled={btnloading}
                  >
                    {btnloading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      <>
                        <i className="far fa-check-circle"></i> Submit
                      </>
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setAddClientPop(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ###################### edit client pop up ############################################## */}

      {editClientPop && (
        <div className="main-sec-popup ">
          <div className="inner-sec-popup  " data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add Tour Stop</h4>
              <i
                className="fas fa-times"
                onClick={() => setEditClientPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop">
                <div className="inner-sec-pop-label  none-align-item">
                  <div className="left-side-pop-inner text-end">
                    <label>Tour Stop Type</label>
                  </div>
                  <div className="right-side-pop-inner-site-tour">
                    <label>
                      <input
                        type="radio"
                        name="stopType"
                        value="QRCode"
                        className="label-radio-tour"
                        checked={stopType === "QRCode"}
                        onChange={handleCodeTypeChange}
                      />{" "}
                      QR Code
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="stopType"
                        value="NFCTag"
                        className="label-radio-tour"
                        checked={stopType === "NFCTag"}
                        onChange={handleCodeTypeChange}
                      />
                      NFC Tag{" "}
                      <span style={{ fontSize: "12px" }}>
                        (* Must be NTAG216, Android devices only)
                      </span>
                    </label>
                  </div>
                </div>
                <div className="inner-sec-pop-label ">
                  <div className="left-side-pop-inner text-end">
                    <label>Tour Stop Name</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stopName}
                      onChange={(e) => setStopName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label  none-align-item">
                  <div className="left-side-pop-inner text-end">
                    <label>Message to Officer</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <textarea
                      className="main-textarea"
                      value={officerMessage}
                      onChange={(e) => setOfficerMessage(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label none-align-item">
                  <div className="left-side-pop-inner text-end">
                    <label>Placement Instructions / Description</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <textarea
                      className="main-textarea"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={handleUpdateTourStop}
                    disabled={btnloading}
                  >
                    {btnloading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      <>
                        <i className="far fa-check-circle"></i> Update
                      </>
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setEditClientPop(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ######################################## delete user Pop Up ############################################### */}

      {deleteUser && (
        <div className="main_email_outer">
          <div className="delete_div_a">
            <div className="delete_div">
              <i
                id="exclamation_sign"
                className="fas fa-exclamation-triangle"
              ></i>
              <h3>Are you sure?</h3>
              <p>
                This action will delete all details about the Tour Stops,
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
    </>
  );
};

export default SiteTourStopsList;
