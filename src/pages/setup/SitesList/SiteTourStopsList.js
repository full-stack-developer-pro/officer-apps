import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import Loader from "../../../common/Loader";

const SiteTourStopsList = () => {
  const params = useParams();
  const [addClientPop, setAddClientPop] = useState(false);
  const [editClientPop, setEditClientPop] = useState(false);
  const [siteDetails, setSiteDetails] = useState({});
  const [loading, setLoading] = useState(false); // general loader
  const [btnLoading, setBtnLoading] = useState(false); // button loader
  const [preLoader, setPreLoader] = useState(false); // table data loader
  const [incidentData, setIncidentData] = useState([]);
  const [checkListId, setCheckListId] = useState(null);
  const [stopName, setStopName] = useState("");
  const [officerMessage, setOfficerMessage] = useState("");
  const [description, setDescription] = useState("");
  const [stopType, setStopType] = useState("QRCode");
  const [deleteUser, setDeleteUser] = useState(null);
  const [selectedQRCode, setSelectedQRCode] = useState(null);
  const [selectedCodeName, setSelectedCodeName] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  useEffect(() => {
    fetchTourStops();
    getSiteDetails();
  }, [params?.id]);

  const fetchTourStops = () => {
    setPreLoader(true);
    DataService.getTourStops(params?.id)
      .then((res) => {
        setIncidentData(res?.data?.data || []);
        setPreLoader(false);
      })
      .catch((err) => {
        console.error(err);
        setPreLoader(false);
      });
  };

  const getSiteDetails = () => {
    setPreLoader(true);
    DataService.getSitesById(params?.id)
      .then((res) => {
        setSiteDetails(res?.data?.data || {});
        setPreLoader(false);
      })
      .catch((err) => {
        console.error(err);
        setPreLoader(false);
      });
  };

  const resetForm = () => {
    setStopName("");
    setOfficerMessage("");
    setDescription("");
    setStopType("QRCode");
  };

  // Add Tour Stop
  const handleAddTourStop = (e) => {
    e.preventDefault();
    setBtnLoading(true);
    setLoading(true);

    const data = {
      typeName: stopType,
      tourStopName: stopName,
      officerMessage,
      placementInstructions: description,
      clientSiteId: params?.id,
    };

    DataService.addTourStops(data)
      .then(() => {
        toast.success("Tour Stop Added Successfully!");
        setBtnLoading(false);
        setLoading(false);
        setAddClientPop(false);
        resetForm();
        fetchTourStops();
      })
      .catch((err) => {
        const message =
          err.response?.data?.message || err.message || err.toString();
        toast.error(message);
        setBtnLoading(false);
        setLoading(false);
      });
  };

  // Edit Tour Stop
  const handleEditTourStop = (id) => {
    setEditClientPop(true);
    setCheckListId(id);
    setLoading(true);
    DataService.getTourStopsById(id)
      .then((res) => {
        const item = res?.data?.data;
        setStopName(item?.tourStopName || "");
        setStopType(item?.typeName || "QRCode");
        setOfficerMessage(item?.officerMessage || "");
        setDescription(item?.placementInstructions || "");
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleUpdateTourStop = (e) => {
    e.preventDefault();
    setBtnLoading(true);
    setLoading(true);

    const data = {
      typeName: stopType,
      tourStopName: stopName,
      officerMessage,
      placementInstructions: description,
    };

    DataService.updateTourStops(checkListId, data)
      .then(() => {
        toast.success("Tour Stop Updated Successfully!");
        setBtnLoading(false);
        setLoading(false);
        setEditClientPop(false);
        fetchTourStops();
      })
      .catch((err) => {
        const message =
          err.response?.data?.message || err.message || err.toString();
        toast.error(message);
        setBtnLoading(false);
        setLoading(false);
      });
  };

  // Delete Tour Stop
  const handleDeleteTourStop = (userId, username) => {
    setBtnLoading(true);
    setLoading(true);

    DataService.deleteTourStop(userId)
      .then(() => {
        toast.success(`${username} deleted successfully`);
        fetchTourStops();
        setBtnLoading(false);
        setLoading(false);
      })
      .catch((err) => {
        const message =
          err.response?.data?.msg || err.message || err.toString();
        toast.error(message);
        setBtnLoading(false);
        setLoading(false);
      });
  };

  const confirmDelete = (userId, username) =>
    setDeleteUser({ userId, username });
  const cancelDelete = () => setDeleteUser(null);
  const executeDelete = () => {
    if (deleteUser) {
      handleDeleteTourStop(deleteUser.userId, deleteUser.username);
      setDeleteUser(null);
    }
  };

  // QR Code
  const handleShowQRCode = (qrCodeUrl, codeName) => {
    setSelectedQRCode(qrCodeUrl);
    setSelectedCodeName(codeName);
  };

  const handleDownloadQRCode = () => {
    if (!selectedQRCode) return;
    const link = document.createElement("a");
    link.href = selectedQRCode;
    link.download = "QRCode.png";
    link.click();
  };

  // PDF Download
  const handleDownloadPdf = (e) => {
    e.preventDefault();
    setBtnLoading(true);
    setLoading(true);

    DataService.downloadPdfTourStop(params?.id)
      .then((res) => {
        const pdf = new jsPDF();
        const qrCodes = res?.data?.data?.filter((item) => item.qrCode) || [];
        let yPos = 10;

        qrCodes.forEach((item, idx) => {
          pdf.text(`Tour Stop Name: ${item.tourStopName}`, 10, yPos);
          pdf.text(`ID: ${item._id}`, 10, yPos + 10);
          pdf.text(
            `Site Name: ${item.clientSiteId?.siteName || "N/A"}`,
            10,
            yPos + 20
          );
          pdf.addImage(item.qrCode, "PNG", 10, yPos + 30, 50, 50);
          yPos += 90;
          if (yPos > 270 && idx !== qrCodes.length - 1) {
            pdf.addPage();
            yPos = 10;
          }
        });

        if (qrCodes.length) {
          pdf.save("TourStop.pdf");
          toast.success("PDF Downloaded Successfully!");
        } else {
          toast.warn("No QR codes available for download.");
        }
      })
      .catch((err) => {
        const message =
          err.response?.data?.message || err.message || err.toString();
        toast.error(message);
      })
      .finally(() => {
        setBtnLoading(false);
        setLoading(false);
      });
  };

  return (
    <>
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Tour Stops" toggleSidebar={toggleSidebar} />

          {(preLoader || loading) && <Loader />}

          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>{siteDetails?.siteName || "Site"} - Officer Tour Stops</h1>
              <div className="right-sec-topbar-qr">
                <button
                  className="filter-button"
                  onClick={handleDownloadPdf}
                  disabled={btnLoading}
                >
                  {btnLoading ? "Please Wait..." : "Download All QR Codes"}
                </button>
              </div>
            </div>
          </div>

          <div className="inner-sec-middle-home">
            <button
              className="filter-button"
              onClick={() => setAddClientPop(true)}
            >
              <i className="fas fa-plus-circle client-add-icon"></i> Add Tour
              Stop
            </button>
          </div>

          <table className="table table-bordered table-margin">
            <thead>
              <tr>
                <th>Id</th>
                <th>Tour Stop Name</th>
                <th>Message</th>
                <th>Placement</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {incidentData.length > 0 ? (
                incidentData.map((item, idx) => (
                  <tr key={item._id}>
                    <td>{idx + 1}</td>
                    <td>{item?.tourStopName}</td>
                    <td>{item?.officerMessage}</td>
                    <td>{item?.placementInstructions}</td>
                    <td>{item?.typeName}</td>
                    <td>
                      <button
                        className="filter-button table-btn-margin"
                        onClick={() => handleEditTourStop(item._id)}
                      >
                        Edit
                      </button>
                      <button
                        className="filter-button table-btn-margin"
                        onClick={() =>
                          confirmDelete(item._id, item.tourStopName)
                        }
                      >
                        Delete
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
                  <td colSpan="6">No data available</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* QR Code Popup */}
          {selectedQRCode && (
            <div className="main-sec-popup">
              <div className="inner-sec-popup qr-code-pop-up">
                <div className="top-bar-sec-pop-up top-bar-flex bottom-style-pop">
                  <h4> Check In/Out QR Code</h4>
                  <i
                    className="fas fa-times"
                    onClick={() => setSelectedQRCode(null)}
                  ></i>
                </div>
                <p className="qr-code-pop-heading text-center fs-5 mt-3 mb-0">
                  {selectedCodeName}
                </p>
                <div className="qr-code-container">
                  <img src={selectedQRCode} alt="QR Code" />
                </div>
                <p
                  className="download-qr-sec qr-code-pop-heading text-center fs-5 mt-0 mb-2"
                  onClick={handleDownloadQRCode}
                >
                  Download
                </p>
              </div>
            </div>
          )}

          {/* Add/Edit/Delete Popups */}
          {addClientPop && (
            <div className="main-sec-popup">
              <div className="inner-sec-popup">
                <div className="top-bar-sec-pop-up top-bar-flex">
                  <h4>Add Tour Stop</h4>
                  <i
                    className="fas fa-times"
                    onClick={() => setAddClientPop(false)}
                  ></i>
                </div>
                <div className="pop-up-label-sec">
                  <div className="label-pop-width add-user-pop">
                    <div className="inner-sec-pop-label">
                      <div className="left-side-pop-inner text-end">
                        <label>Tour Stop Type</label>
                      </div>
                      <div className="right-side-pop-inner-site-tour">
                        <label>
                          <input
                            type="radio"
                            name="stopType"
                            value="QRCode"
                            checked={stopType === "QRCode"}
                            readOnly
                          />{" "}
                          QR Code
                        </label>
                      </div>
                    </div>
                    <div className="inner-sec-pop-label">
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
                    <div className="inner-sec-pop-label">
                      <div className="left-side-pop-inner text-end">
                        <label>Message to Officer</label>
                      </div>
                      <div className="right-side-pop-inner">
                        <textarea
                          value={officerMessage}
                          className="w-100 p-2"
                          onChange={(e) => setOfficerMessage(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="inner-sec-pop-label">
                      <div className="left-side-pop-inner text-end">
                        <label>Placement Instructions / Description</label>
                      </div>
                      <div className="right-side-pop-inner">
                        <textarea
                          className="w-100 p-2"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="bottom-sec-pop-btn">
                    <button
                      className="filter-button padding-btn-pop"
                      onClick={handleAddTourStop}
                      disabled={btnLoading}
                    >
                      {btnLoading ? (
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
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {editClientPop && (
            <div className="main-sec-popup">
              <div className="inner-sec-popup">
                <div className="top-bar-sec-pop-up top-bar-flex">
                  <h4>Edit Tour Stop</h4>
                  <i
                    className="fas fa-times"
                    onClick={() => setEditClientPop(false)}
                  ></i>
                </div>
                <div className="pop-up-label-sec">
                  <div className="label-pop-width add-user-pop">
                    <div className="inner-sec-pop-label">
                      <div className="left-side-pop-inner text-end">
                        <label>Tour Stop Type</label>
                      </div>
                      <div className="right-side-pop-inner-site-tour">
                        <label>
                          <input
                            type="radio"
                            name="stopType"
                            value="QRCode"
                            checked={stopType === "QRCode"}
                            readOnly
                          />{" "}
                          QR Code
                        </label>
                      </div>
                    </div>
                    <div className="inner-sec-pop-label">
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
                    <div className="inner-sec-pop-label">
                      <div className="left-side-pop-inner text-end">
                        <label>Message to Officer</label>
                      </div>
                      <div className="right-side-pop-inner">
                        <textarea
                          value={officerMessage}
                          className="w-100 p-2"
                          onChange={(e) => setOfficerMessage(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="inner-sec-pop-label">
                      <div className="left-side-pop-inner text-end">
                        <label>Placement Instructions / Description</label>
                      </div>
                      <div className="right-side-pop-inner">
                        <textarea
                          value={description}
                          className="w-100 p-2"
                          onChange={(e) => setDescription(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="bottom-sec-pop-btn">
                    <button
                      className="filter-button padding-btn-pop"
                      onClick={handleUpdateTourStop}
                      disabled={btnLoading}
                    >
                      {btnLoading ? (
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
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Delete Confirmation */}
          {deleteUser && (
            <div className="main_email_outer">
              <div className="delete_div_a">
                <div className="delete_div">
                  <i className="fas fa-exclamation-triangle"></i>
                  <h3>Are you sure?</h3>
                  <p>
                    This action will delete all details about the Tour Stops,
                    <br />
                    You won’t be able to revert this!
                  </p>
                  <div className="button_div">
                    <button onClick={executeDelete} className="btn btn-danger">
                      Yes, delete it
                    </button>
                    <button
                      onClick={cancelDelete}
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
      </div>
    </>
  );
};

export default SiteTourStopsList;
