import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../../services/data.service";
import AddOfficer from "./AddOfficer";
import EditOfficer from "./EditOfficer";
import { toast } from "react-toastify";
import Loader from "../../../common/Loader";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
const CallCenterRepsList = () => {
  const userID = JSON.parse(localStorage.getItem("userId"));
  const [addSitePopUp, setAddSitePopUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [optionSitePop, setOptionSitePop] = useState(false);
  const [removeSitePop, setRemoveSitePop] = useState(false);
  const [editSitePopUp, setEditSitePopUp] = useState(false);
  const [officerId, setOfficerId] = useState(null);
  const [officerName, setOfficerName] = useState("");
  const [ccrs, setCcrs] = useState([]);
  const [ccrId, setCcrId] = useState(null);
  const [ccrName, setCcrName] = useState("");
  const [ccrCount, setCcrCount] = useState("");
  const [deleteUser, setDeleteUser] = useState(null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preLoader, setPreLoader] = useState(false);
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
  const getCcrs = () => {
    setPreLoader(true);
    DataService.getCcrs(userID).then((data) => {
      setCcrs(data?.data?.data);
      setCcrCount(data?.data?.data?.length);
      setPreLoader(false);
    });
  };
  useEffect(() => {
    getCcrs();
  }, []);
  const handleChangePass = (item) => {
    setRemoveSitePop(true);
    setOfficerId(item._id);
    setOfficerName(item.userName);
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
    DataService.deleteClientUser(userId).then(
      () => {
        toast.success(`${username} deleted successfully`);
        getCcrs();
        setLoading(false);
        setPreLoader(false);
      },
      (error) => {
        const resMessage =
          (error.response && error.response.data && error.response.data.msg) ||
          error.message ||
          error.toString();
        toast.error(resMessage, {});
        setLoading(false);
        setPreLoader(false);
      }
    );
  };
  const handleChange = (e) => {
    e.preventDefault();
    setLoading(true);
    if (newPassword === confirmPassword) {
      const data = {};
      data.oldPassword = oldPassword;
      data.newPassword = newPassword;
      data.confirmPassword = confirmPassword;
      DataService.ChangeOfficerPass(officerId, data)
        .then(() => {
          getCcrs();
          setRemoveSitePop(false);
          toast.success("Password changed successfully!");
          setLoading(false);
        })
        .catch((error) => {
          setLoading(false);
          const resMessage =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          toast.error(resMessage);
        });
    } else {
      toast.error("New password does not match with confirm password");
    }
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
            title="Call Center Representatives"
            toggleSidebar={toggleSidebar}
          />
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Call Center Representatives</h1>
            </div>
          </div>
          <div className="inner-sec-middle-home">
            <button
              className="filter-button"
              onClick={() => setAddSitePopUp(true)}
            >
              <i className="fas fa-plus-circle client-add-icon"></i> Add Client
              Center Rep
            </button>
            <span style={{ marginLeft: "10px" }}>Record Count: {ccrCount}</span>
          </div>

          <table className="table table-bordered table-margin">
            <thead>
              <tr className="client-table-border">
                <th className="site-col-tabel-1" scope="col">
                  User Name
                </th>
                <th className="site-col-tabel-1" scope="col">
                  First Name
                </th>
                <th className="site-col-tabel-1" scope="col">
                  Last Name
                </th>
                <th className="site-col-tabel-1" scope="col">
                  City
                </th>
                <th className="site-col-tabel-1" scope="col">
                  State
                </th>
                <th className="site-col-tabel-1" scope="col">
                  Postat Code
                </th>
                <th className="site-col-tabel-1" scope="col">
                  Country
                </th>
                <th className="site-col-tabel-2" scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {preLoader ? (
                <Loader />
              ) : ccrs && ccrs?.length > 0 ? (
                ccrs?.map((item, ccrIndex) => {
                  return (
                    <>
                      <tr className="padding-client-table">
                        <td>{item?.userName}</td>
                        <td>{item?.firstName}</td>
                        <td>{item?.lastName}</td>
                        <td>{item?.city}</td>
                        <td>{item?.state}</td>
                        <td>{item?.postalCode}</td>
                        <td>{item?.country}</td>
                        <td>
                          <button
                            className="filter-button site-btn-padding site-margin-btn"
                            onClick={() =>
                              setEditSitePopUp({
                                isOpen: true,
                                officerId: item._id,
                              })
                            }
                          >
                            <i className="far fa-clock"></i> Edit
                          </button>

                          <button
                            className="filter-button"
                            onClick={() =>
                              confirmDelete(item?._id, item?.userName)
                            }
                          >
                            <i className="far fa-times-circle"></i> Delete
                          </button>
                          <button
                            className="filter-button site-btn-padding site-margin-btn"
                            onClick={() => handleChangePass(item)}
                          >
                            Reset Password
                          </button>
                        </td>
                      </tr>
                    </>
                  );
                })
              ) : (
                <p>No data found...</p>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {addSitePopUp && <AddOfficer setAddSitePopUp={setAddSitePopUp} />}
      {/* ###################### edit Site pop up ############################################## */}
      {editSitePopUp.isOpen && (
        <EditOfficer
          officerId={editSitePopUp.officerId}
          setEditSitePopUp={setEditSitePopUp}
        />
      )}

      {/* ###################### add client pop up ############################################## */}

      {/* ###################### edit Site pop up ############################################## */}

      {optionSitePop && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup add-user-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Site Options: Oxnard</h4>
              <i
                className="fas fa-times"
                onClick={() => setOptionSitePop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec site-btn-edit-sec">
              <button className="site-edit-btn"> Check In/Out Codes</button>
              <button className="site-edit-btn">Incident Checklist</button>
              <button className="site-edit-btn"> Post Orders</button>
              <button className="site-edit-btn"> Tour Stops</button>
              <button className="site-edit-btn">Users</button>
            </div>
          </div>
        </div>
      )}
      {/* ###################### Reset password user pop up ############################################## */}

      {removeSitePop && (
        <form onSubmit={handleChange}>
          <div className="main-sec-popup ">
            <div
              className="inner-sec-popup add-user-pop-width"
              data-aos="zoom-in"
            >
              <div className="top-bar-sec-pop-up top-bar-flex">
                <h4>Reset Password</h4>
                <i
                  className="fas fa-times"
                  onClick={() => setRemoveSitePop(false)}
                ></i>
              </div>
              <div className="pop-up-label-sec">
                <div className="label-pop-width add-user-pop para-pop-up">
                  <p>
                    <b>Password reset for:</b> {officerName}
                  </p>
                  <p>
                    <b>User Name:</b> {officerName}
                  </p>
                  <div className="pop-up-label-reset">
                    <p>Enter the new password below.</p>
                    <div>
                      <label>Old Password</label>
                    </div>
                    <div>
                      <input
                        type="password"
                        className="input-design"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                      />
                    </div>
                    <div>
                      <label>New Password</label>
                    </div>
                    <div>
                      <input
                        type="password"
                        className="input-design"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                    <div className="pop-up-label-reset">
                      <div>
                        <label>Confirm New Password</label>
                      </div>
                      <div>
                        <input
                          type="password"
                          className="input-design"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bottom-sec-pop-btn">
                  <div className="btn-sec-pop-up">
                    <button
                      className="filter-button padding-btn-pop"
                      type="submit"
                    >
                      <i className="far fa-check-circle"></i> Submit
                    </button>
                    <button
                      className="filter-button padding-btn-pop"
                      onClick={() => setRemoveSitePop(false)}
                    >
                      <i className="far fa-times-circle"></i> Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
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
                This action will delete all details about the Officer,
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

export default CallCenterRepsList;
