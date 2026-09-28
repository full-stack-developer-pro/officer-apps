import React, { useEffect, useState } from "react";
import DataService from "../../../services/data.service";
import AddOfficer from "./AddOfficer";
import EditOfficer from "./EditOfficer";
import { toast } from "react-toastify";
import Loader from "../../../common/Loader";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import "../../../customCss/CallCenterReps.css";

const CallCenterRepsList = () => {
  const userID = JSON.parse(localStorage.getItem("userId"));
  const [addSitePopUp, setAddSitePopUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [removeSitePop, setRemoveSitePop] = useState(false);
  const [editSitePopUp, setEditSitePopUp] = useState({ isOpen: false, officerId: null });
  const [officerId, setOfficerId] = useState(null);
  const [officerName, setOfficerName] = useState("");
  const [ccrs, setCcrs] = useState([]);
  const [deleteUser, setDeleteUser] = useState(null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preLoader, setPreLoader] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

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

  const getErrorMessage = (error) => {
    return (
      (error.response &&
        error.response.data &&
        (error.response.data.message ||
          error.response.data.msg ||
          error.response.data.error ||
          (typeof error.response.data === "string" ? error.response.data : null))) ||
      error.message ||
      error.toString()
    );
  };

  const getCcrs = () => {
    setPreLoader(true);
    DataService.getCcrs(userID)
      .then((data) => {
        setCcrs(data?.data?.data || []);
        setPreLoader(false);
      })
      .catch((error) => {
        setPreLoader(false);
        console.error("Error fetching CCRs:", error);
      });
  };

  useEffect(() => {
    document.title = "Call Center Representatives";
    getCcrs();
  }, []);

  const handleChangePass = (item) => {
    setRemoveSitePop(true);
    setOfficerId(item._id);
    setOfficerName(item.userName);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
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

  const handleDeleteUser = (userId, username) => {
    setLoading(true);
    setPreLoader(true);
    DataService.deleteClientUser(userId)
      .then(() => {
        toast.success(`${username} deleted successfully`);
        getCcrs();
        setLoading(false);
        setPreLoader(false);
      })
      .catch((error) => {
        toast.error(getErrorMessage(error));
        setLoading(false);
        setPreLoader(false);
      });
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (!oldPassword) {
      toast.error("Old password is required");
      return;
    }
    if (!newPassword) {
      toast.error("New password is required");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password does not match with confirm password");
      return;
    }

    setLoading(true);
    const data = {
      oldPassword,
      newPassword,
      confirmPassword,
    };

    DataService.ChangeOfficerPass(officerId, data)
      .then(() => {
        getCcrs();
        setRemoveSitePop(false);
        toast.success("Password changed successfully!");
        setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        toast.error(getErrorMessage(error));
      });
  };

  const filteredCcrs = (ccrs || []).filter((item) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const uName = item?.userName?.toLowerCase() || "";
    const fName = item?.firstName?.toLowerCase() || "";
    const lName = item?.lastName?.toLowerCase() || "";
    const city = item?.city?.toLowerCase() || "";
    const state = item?.state?.toLowerCase() || "";
    const country = item?.country?.toLowerCase() || "";
    return (
      uName.includes(term) ||
      fName.includes(term) ||
      lName.includes(term) ||
      city.includes(term) ||
      state.includes(term) ||
      country.includes(term)
    );
  });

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
            title="Call Center Representatives"
            toggleSidebar={toggleSidebar}
          />

          <div className="ccr-container">
            {/* Header & Page Title */}
            <div className="ccr-header">
              <div className="ccr-title">
                <h1>Call Center Representatives</h1>
                <p>Manage customer support and call center representative accounts</p>
              </div>
            </div>

            {/* Toolbar: Add button, Record Count, Search Filter */}
            <div className="ccr-toolbar">
              <div className="ccr-toolbar-left">
                <button
                  className="ccr-add-btn"
                  onClick={() => setAddSitePopUp(true)}
                >
                  <i className="fas fa-plus-circle"></i> Add Call Center Rep
                </button>
                <div className="ccr-count-badge">
                  <i className="fas fa-headset"></i> Record Count: {ccrs?.length || 0}
                </div>
              </div>

              <div className="ccr-toolbar-right">
                <div className="ccr-search-box">
                  <i className="fas fa-search"></i>
                  <input
                    type="text"
                    placeholder="Search representatives..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Main Table Card */}
            <div className="ccr-card">
              <div className="ccr-table-wrapper">
                <table className="ccr-table">
                  <thead>
                    <tr>
                      <th>User Name</th>
                      <th>First Name</th>
                      <th>Last Name</th>
                      <th>City</th>
                      <th>State</th>
                      <th>Postal Code</th>
                      <th>Country</th>
                      <th style={{ textAlign: "right", paddingRight: "24px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preLoader ? (
                      <tr>
                        <td colSpan="8" style={{ padding: "40px 0" }}>
                          <Loader />
                        </td>
                      </tr>
                    ) : filteredCcrs && filteredCcrs.length > 0 ? (
                      filteredCcrs.map((item) => (
                        <tr key={item?._id}>
                          <td>
                            <div className="ccr-user-cell">
                              <div className="ccr-avatar-badge">
                                {(item?.firstName?.[0] || item?.userName?.[0] || "C").toUpperCase()}
                              </div>
                              <span className="ccr-username-text">{item?.userName || "N/A"}</span>
                            </div>
                          </td>
                          <td>{item?.firstName || "-"}</td>
                          <td>{item?.lastName || "-"}</td>
                          <td>{item?.city || "-"}</td>
                          <td>{item?.state || "-"}</td>
                          <td>{item?.postalCode || "-"}</td>
                          <td>{item?.country || "-"}</td>
                          <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                            <div className="ccr-actions-group">
                              <button
                                className="ccr-btn-edit"
                                onClick={() =>
                                  setEditSitePopUp({
                                    isOpen: true,
                                    officerId: item._id,
                                  })
                                }
                              >
                                <i className="fas fa-edit"></i> Edit
                              </button>

                              <button
                                className="ccr-btn-reset"
                                onClick={() => handleChangePass(item)}
                              >
                                <i className="fas fa-key"></i> Reset Password
                              </button>

                              <button
                                className="ccr-btn-delete"
                                onClick={() =>
                                  confirmDelete(item?._id, item?.userName)
                                }
                              >
                                <i className="fas fa-trash-alt"></i> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8">
                          <div className="ccr-empty-state">
                            <i className="fas fa-users-slash"></i>
                            <p className="m-0 font-medium">
                              {searchTerm
                                ? "No call center representatives matching your search"
                                : "No call center representatives found"}
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ###################### Add CCR pop up ############################################## */}
      {addSitePopUp && <AddOfficer setAddSitePopUp={setAddSitePopUp} />}

      {/* ###################### Edit CCR pop up ############################################## */}
      {editSitePopUp.isOpen && (
        <EditOfficer
          officerId={editSitePopUp.officerId}
          setEditSitePopUp={setEditSitePopUp}
        />
      )}

      {/* ###################### Reset Password pop up ############################################## */}
      {removeSitePop && (
        <div className="main-sec-popup">
          <div className="ccr-modal-card" style={{ maxWidth: "480px" }} data-aos="zoom-in">
            <div className="ccr-modal-header">
              <h4>Reset Password</h4>
              <i
                className="fas fa-times close-icon"
                onClick={() => setRemoveSitePop(false)}
              ></i>
            </div>
            <form onSubmit={handleChange}>
              <div className="ccr-modal-body">
                <div style={{ marginBottom: "16px", background: "#f8fafc", padding: "12px 14px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <p style={{ margin: "0 0 4px 0", fontSize: "13px", color: "#334155" }}>
                    <b>Password reset for:</b> {officerName}
                  </p>
                  <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
                    Enter the old and new passwords below to update credentials.
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div className="ccr-form-group">
                    <label className="ccr-label">
                      <span className="ccr-req-star">*</span> Old Password
                    </label>
                    <input
                      type="password"
                      className="ccr-input"
                      placeholder="Enter old password..."
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                    />
                  </div>

                  <div className="ccr-form-group">
                    <label className="ccr-label">
                      <span className="ccr-req-star">*</span> New Password
                    </label>
                    <input
                      type="password"
                      className="ccr-input"
                      placeholder="Enter new password..."
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>

                  <div className="ccr-form-group">
                    <label className="ccr-label">
                      <span className="ccr-req-star">*</span> Confirm New Password
                    </label>
                    <input
                      type="password"
                      className="ccr-input"
                      placeholder="Confirm new password..."
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="ccr-modal-footer">
                <button
                  type="submit"
                  className="ccr-btn-submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin me-1"></i> Saving...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-check-circle"></i> Save Password
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="ccr-btn-cancel"
                  onClick={() => setRemoveSitePop(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ###################### Delete Confirmation pop up ############################################## */}
      {deleteUser && (
        <div className="main-sec-popup">
          <div className="policy-delete-card" data-aos="zoom-in">
            <div className="policy-delete-icon-circle">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <h3>Delete Representative?</h3>
            <p>
              Are you sure you want to delete <strong>"{deleteUser.username}"</strong>?
              <br />
              This will remove all permissions and access for this account.
            </p>
            <div className="policy-delete-actions">
              <button
                type="button"
                className="policy-btn-danger-confirm"
                onClick={executeDelete}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin me-1"></i> Deleting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-trash-alt"></i> Yes, Delete
                  </>
                )}
              </button>
              <button
                type="button"
                className="policy-btn-cancel"
                onClick={cancelDelete}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CallCenterRepsList;
