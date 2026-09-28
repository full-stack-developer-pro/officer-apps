import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import Loader from "../../../common/Loader";
import "../../../customCss/Sites.css";

const SiteTourStopsList = () => {
  const params = useParams();
  const [addClientPop, setAddClientPop] = useState(false);
  const [editClientPop, setEditClientPop] = useState(false);
  const [siteDetails, setSiteDetails] = useState({});
  const [loading, setLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [preLoader, setPreLoader] = useState(false);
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
    if (!stopName.trim()) {
      toast.error("Please enter a tour stop name");
      return;
    }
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
    if (!stopName.trim()) {
      toast.error("Please enter a tour stop name");
      return;
    }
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
    link.download = `${selectedCodeName || "TourStop"}_QRCode.png`;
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
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Tour Stops" toggleSidebar={toggleSidebar} />

          {(preLoader || loading) && <Loader />}

          <div className="sites-container px-3">
            {/* Page Header */}
            <div className="sites-header">
              <div className="sites-title">
                <h1>{siteDetails?.siteName || "Site"} — Officer Tour Stops</h1>
                <p>Manage physical checkpoint tour stops, QR code tokens, and officer patrol instructions</p>
              </div>
            </div>

            {/* Toolbar */}
            <div className="sites-toolbar">
              <div className="sites-toolbar-left">
                <button
                  type="button"
                  className="sites-add-btn"
                  onClick={() => {
                    resetForm();
                    setAddClientPop(true);
                  }}
                >
                  <i className="fas fa-plus-circle"></i>
                  <span>Add Tour Stop</span>
                </button>

                <button
                  type="button"
                  className="sites-export-btn"
                  onClick={handleDownloadPdf}
                  disabled={btnLoading}
                >
                  <i className={btnLoading ? "fas fa-spinner fa-spin" : "fas fa-qrcode"}></i>
                  <span>{btnLoading ? "Generating..." : "Download All QR Codes"}</span>
                </button>

                <div className="sites-count-badge">
                  <i className="fas fa-map-marker-alt text-primary"></i>
                  <span>Record Count: {incidentData?.length || 0}</span>
                </div>
              </div>
            </div>

            {/* Table Card */}
            <div className="sites-card">
              <div className="sites-table-wrapper">
                <table className="sites-table">
                  <thead>
                    <tr>
                      <th style={{ width: "60px", textAlign: "center" }}>#</th>
                      <th style={{ minWidth: "180px" }}>Tour Stop Name</th>
                      <th style={{ minWidth: "220px" }}>Message to Officer</th>
                      <th style={{ minWidth: "240px" }}>Placement Instructions</th>
                      <th style={{ width: "130px", textAlign: "center" }}>Type</th>
                      <th style={{ width: "190px", textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incidentData.length > 0 ? (
                      incidentData.map((item, idx) => (
                        <tr key={item._id || idx}>
                          <td style={{ textAlign: "center", color: "#64748b", fontWeight: 600 }}>
                            {idx + 1}
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "13px" }}>
                              {item?.tourStopName || "—"}
                            </div>
                          </td>
                          <td>
                            <div style={{ color: "#334155", fontSize: "12.5px", lineHeight: 1.4 }}>
                              {item?.officerMessage || "—"}
                            </div>
                          </td>
                          <td>
                            <div style={{ color: "#475569", fontSize: "12px", lineHeight: 1.4 }}>
                              {item?.placementInstructions || "—"}
                            </div>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <span className="tourstop-type-badge">
                              <i className="fas fa-qrcode"></i>
                              <span>{item?.typeName || "QRCode"}</span>
                            </span>
                          </td>
                          <td>
                            <div className="d-flex align-items-center justify-content-center gap-1">
                              <button
                                type="button"
                                className="sites-btn-edit"
                                onClick={() => handleEditTourStop(item._id)}
                                title="Edit Tour Stop"
                              >
                                <i className="far fa-edit"></i>
                                <span>Edit</span>
                              </button>
                              {item?.qrCode && (
                                <button
                                  type="button"
                                  className="sites-btn-qr"
                                  onClick={() =>
                                    handleShowQRCode(item.qrCode, item.tourStopName)
                                  }
                                  title="View QR Code"
                                >
                                  <i className="fas fa-qrcode"></i>
                                  <span>QR</span>
                                </button>
                              )}
                              <button
                                type="button"
                                className="sites-btn-remove"
                                onClick={() =>
                                  confirmDelete(item._id, item.tourStopName)
                                }
                                title="Delete Tour Stop"
                              >
                                <i className="far fa-trash-alt"></i>
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6">
                          <div className="sites-empty-state">
                            <i className="fas fa-map-marked-alt"></i>
                            <p className="mb-0">No tour stops configured for this site yet</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* QR Code Popup Modal */}
          {selectedQRCode && (
            <div className="site-modal-overlay">
              <div className="site-modal-dialog tourstop-qr-modal-dialog">
                <div className="site-modal-header">
                  <h3>
                    <i className="fas fa-qrcode"></i>
                    <span>Tour Stop QR Code</span>
                  </h3>
                  <button
                    type="button"
                    className="site-modal-close"
                    onClick={() => setSelectedQRCode(null)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>

                <div className="site-modal-body">
                  <div className="tourstop-qr-box">
                    <div className="tourstop-qr-name">{selectedCodeName}</div>
                    <div className="tourstop-qr-frame">
                      <img src={selectedQRCode} alt="Tour Stop QR Code" />
                    </div>
                    <button
                      type="button"
                      className="tourstop-qr-download-btn"
                      onClick={handleDownloadQRCode}
                    >
                      <i className="fas fa-download"></i>
                      <span>Download QR Code</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Add Tour Stop Modal */}
          {addClientPop && (
            <div className="site-modal-overlay">
              <div className="site-modal-dialog" style={{ maxWidth: "620px" }}>
                <div className="site-modal-header">
                  <h3>
                    <i className="fas fa-plus-circle"></i>
                    <span>Add Tour Stop</span>
                  </h3>
                  <button
                    type="button"
                    className="site-modal-close"
                    onClick={() => setAddClientPop(false)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>

                <form onSubmit={handleAddTourStop}>
                  <div className="site-modal-body">
                    <div className="site-form-grid" style={{ gridTemplateColumns: "1fr" }}>
                      <div className="site-form-group">
                        <label className="site-form-label">Tour Stop Type:</label>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "2px" }}>
                          <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px", color: "#1e293b", fontWeight: 500 }}>
                            <input
                              type="radio"
                              name="addStopType"
                              value="QRCode"
                              checked={stopType === "QRCode"}
                              readOnly
                            />
                            <span>QR Code</span>
                          </label>
                        </div>
                      </div>

                      <div className="site-form-group">
                        <label className="site-form-label">
                          <span className="site-form-required">*</span> Tour Stop Name:
                        </label>
                        <input
                          type="text"
                          className="site-form-input"
                          placeholder="e.g. Back Entrance Gate B"
                          value={stopName}
                          onChange={(e) => setStopName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="site-form-group">
                        <label className="site-form-label">Message to Officer:</label>
                        <textarea
                          className="site-form-input"
                          style={{ minHeight: "75px", resize: "vertical" }}
                          placeholder="Special instructions or prompts when scanned..."
                          value={officerMessage}
                          onChange={(e) => setOfficerMessage(e.target.value)}
                        />
                      </div>

                      <div className="site-form-group">
                        <label className="site-form-label">Placement Instructions / Description:</label>
                        <textarea
                          className="site-form-input"
                          style={{ minHeight: "75px", resize: "vertical" }}
                          placeholder="Specific location details where QR code is affixed..."
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="site-modal-footer">
                    <button
                      type="button"
                      className="site-modal-cancel-btn"
                      onClick={() => setAddClientPop(false)}
                      disabled={btnLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="site-modal-submit-btn"
                      disabled={btnLoading}
                    >
                      {btnLoading ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i>
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <i className="fas fa-check"></i>
                          <span>Submit Tour Stop</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Tour Stop Modal */}
          {editClientPop && (
            <div className="site-modal-overlay">
              <div className="site-modal-dialog" style={{ maxWidth: "620px" }}>
                <div className="site-modal-header">
                  <h3>
                    <i className="far fa-edit"></i>
                    <span>Edit Tour Stop</span>
                  </h3>
                  <button
                    type="button"
                    className="site-modal-close"
                    onClick={() => setEditClientPop(false)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>

                <form onSubmit={handleUpdateTourStop}>
                  <div className="site-modal-body">
                    <div className="site-form-grid" style={{ gridTemplateColumns: "1fr" }}>
                      <div className="site-form-group">
                        <label className="site-form-label">Tour Stop Type:</label>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "2px" }}>
                          <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px", color: "#1e293b", fontWeight: 500 }}>
                            <input
                              type="radio"
                              name="editStopType"
                              value="QRCode"
                              checked={stopType === "QRCode"}
                              readOnly
                            />
                            <span>QR Code</span>
                          </label>
                        </div>
                      </div>

                      <div className="site-form-group">
                        <label className="site-form-label">
                          <span className="site-form-required">*</span> Tour Stop Name:
                        </label>
                        <input
                          type="text"
                          className="site-form-input"
                          placeholder="e.g. Back Entrance Gate B"
                          value={stopName}
                          onChange={(e) => setStopName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="site-form-group">
                        <label className="site-form-label">Message to Officer:</label>
                        <textarea
                          className="site-form-input"
                          style={{ minHeight: "75px", resize: "vertical" }}
                          placeholder="Special instructions or prompts when scanned..."
                          value={officerMessage}
                          onChange={(e) => setOfficerMessage(e.target.value)}
                        />
                      </div>

                      <div className="site-form-group">
                        <label className="site-form-label">Placement Instructions / Description:</label>
                        <textarea
                          className="site-form-input"
                          style={{ minHeight: "75px", resize: "vertical" }}
                          placeholder="Specific location details where QR code is affixed..."
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="site-modal-footer">
                    <button
                      type="button"
                      className="site-modal-cancel-btn"
                      onClick={() => setEditClientPop(false)}
                      disabled={btnLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="site-modal-submit-btn"
                      disabled={btnLoading}
                    >
                      {btnLoading ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i>
                          <span>Updating...</span>
                        </>
                      ) : (
                        <>
                          <i className="fas fa-check"></i>
                          <span>Update Tour Stop</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteUser && (
            <div className="site-modal-overlay">
              <div className="site-modal-dialog site-delete-modal-dialog">
                <div className="site-modal-header">
                  <h3>
                    <i className="fas fa-trash-alt"></i>
                    <span>Delete Tour Stop</span>
                  </h3>
                  <button
                    type="button"
                    className="site-modal-close"
                    onClick={() => setDeleteUser(null)}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>

                <div className="site-modal-body">
                  <div className="site-delete-warning-box">
                    <i className="fas fa-exclamation-triangle"></i>
                    <div>
                      <strong>Warning:</strong> Are you sure you want to delete{" "}
                      <strong>{deleteUser?.username}</strong>? This action will remove all tour stop scan configurations and cannot be reverted.
                    </div>
                  </div>
                </div>

                <div className="site-modal-footer">
                  <button
                    type="button"
                    className="site-modal-cancel-btn"
                    onClick={() => setDeleteUser(null)}
                    disabled={btnLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="site-delete-confirm-btn"
                    onClick={executeDelete}
                    disabled={btnLoading}
                  >
                    {btnLoading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <i className="far fa-trash-alt"></i>
                        <span>Confirm Delete</span>
                      </>
                    )}
                  </button>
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
