import React, { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";

const SiteUserList = () => {
  const params = useParams();
  const [addClientPop, setAddClientPop] = useState(false);
  const [editClientPop, setEditClientPop] = useState(false);
  const [resetPasswordPop, setResetPasswordPop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [clientAllUser, setClientAllUser] = useState([]);
  const [clientUserbyId, setClientUserbyId] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [number, setNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [deleteUser, setDeleteUser] = useState(null);
  const [userId, setUserId] = useState(null);
  const [passwordId, setPasswordId] = useState(null);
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
    getAllClientUser();
  }, []);

  const getAllClientUser = () => {
    DataService.getSitesUsersById(params?.id)
      .then((data) => {
        setClientAllUser(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Client Users types:", error);
      });
  };
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
  const handleAddClientUser = (e) => {
    e.preventDefault();
    setBtnloading(true);
    if (!firstName) {
      toast.error("First Name is required.");
      setBtnloading(false);
      return;
    }
    if (!lastName) {
      toast.error("Last Name is required.");
      setBtnloading(false);
      return;
    }
    if (!userName) {
      toast.error("User Name is required.");
      setBtnloading(false);
      return;
    }
    if (!password) {
      toast.error("Password is required.");
      setBtnloading(false);
      return;
    }
    if (!confirmPassword) {
      toast.error("Confirm Password is required.");
      setBtnloading(false);
      return;
    }
    if (email && !validateEmail(email)) {
      toast.error("Please enter a valid email address.");
      setBtnloading(false);
      return;
    }
    const data = {
      firstName: firstName,
      lastName: lastName,
      emailAddress: email,
      phoneNumber: number,
      userName: userName,
      password: password,
      confirmPassword: confirmPassword,
      role: "siteUser",
      clientId: params?.id,
    };
    setLoading(true);
    DataService.addSiteUser(data)
      .then(() => {
        setAddClientPop(false);
        toast.success("User Added Successfully!");
        getAllClientUser();
        setLoading(false);
        setBtnloading(false);
        setFirstName("");
        setLastName("");
        setEmail("");
        setNumber("");
        setUserName("");
        setPassword("");
        setConfirmPassword("");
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

  const handleEditFun = (id) => {
    getClientsUserSingle(id);
    setEditClientPop(true);
    setUserId(id);
  };

  const getClientsUserSingle = (id) => {
    DataService.getSiteUserSingle(id)
      .then((data) => {
        setClientUserbyId(data?.data?.data);
        setFirstName(data?.data?.data?.firstName);
        setLastName(data?.data?.data?.lastName);
        setEmail(data?.data?.data?.emailAddress);
        setNumber(data?.data?.data?.phoneNumber);
      })
      .catch((error) => {
        console.error("Error fetching Client Users :", error);
      });
  };

  const handleEditClientUser = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const data = {
      firstName: firstName,
      lastName: lastName,
      emailAddress: email,
      phoneNumber: number,
    };
    DataService.updateClientUser(userId, data)
      .then(() => {
        setEditClientPop(false);
        getAllClientUser();
        toast.success("User Edit Added Successfully!");
        setLoading(false);
        setFirstName("");
        setLastName("");
        setEmail("");
        setNumber("");
        setBtnloading(false);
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

  const handleChangePassFun = (id) => {
    setPasswordId(id);
    setResetPasswordPop(true);
    getClientsUserSingle(id);
  };

  const handleEditPassword = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const data = {
      newPassword: newPassword,
      confirmPassword: confirmNewPassword,
    };

    DataService.updateSiteUserPassword(passwordId, data)
      .then(() => {
        setResetPasswordPop(false);
        toast.success("Password changed Successfully!");
        setLoading(false);
        getAllClientUser();
        setNewPassword("");
        setConfirmNewPassword("");
        setBtnloading(false);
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
    DataService.deleteSiteUser(userId).then(
      () => {
        toast.success(`${username} deleted successfully`);
        getAllClientUser();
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

  return (
    <>
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Site User List" toggleSidebar={toggleSidebar} />
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Users for Site: Home Depot</h1>
            </div>
          </div>
          <div className="inner-sec-middle-home">
            <button
              className="filter-button"
              onClick={() => setAddClientPop(true)}
            >
              <i className="fas fa-plus-circle client-add-icon"></i> Add User
            </button>
          </div>

          <table className="table table-bordered table-margin">
            <thead>
              <tr className="client-table-border">
                <th className="user-col-tabel-1" scope="col">
                  Client Name
                </th>
                <th className="user-col-tabel-1" scope="col">
                  First Name
                </th>
                <th className="user-col-tabel-1" scope="col">
                  Last Name
                </th>
                <th className="user-col-tabel-2" scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {clientAllUser && clientAllUser.length > 0 ? (
                clientAllUser.map((item, index) => (
                  <tr className="padding-client-table" key={index}>
                    <td>{item?.userName}</td>
                    <td>{item?.firstName}</td>
                    <td>{item?.lastName}</td>
                    <td>
                      <button
                        className="filter-button table-btn-margin"
                        onClick={() => handleEditFun(item?._id)}
                      >
                        <i className="far fa-clock"></i> Edit
                      </button>
                      <button
                        className="filter-button"
                        onClick={() => confirmDelete(item?._id, item?.userName)}
                      >
                        <i className="far fa-times-circle"></i> Delete
                      </button>
                      <button
                        className="filter-button table-btn-margin"
                        // onClick={() => {
                        //   setResetPasswordPop(true);
                        //   setDeleteId(item?._id);
                        // }}
                        onClick={() => handleChangePassFun(item?._id)}
                      >
                        Reset Password
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    No data found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ###################### add client pop up ############################################## */}

      {addClientPop && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup add-user-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add User</h4>
              <i
                className="fas fa-times"
                onClick={() => setAddClientPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop">
                <div className="inner-sec-pop-label ">
                  <div className="left-side-pop-inner">
                    <label>
                      <span className="required-icon"> * </span> First Name
                    </label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>
                      <span className="required-icon"> * </span> Last Name
                    </label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Email Address</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Phone Number</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>
                      <span className="required-icon"> * </span> User Name
                    </label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>
                      <span className="required-icon"> * </span> Password
                    </label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>
                      <span className="required-icon"> * </span> Confirm
                      Password
                    </label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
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
          <div
            className="inner-sec-popup add-user-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Edit User</h4>
              <i
                className="fas fa-times"
                onClick={() => setEditClientPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop">
                <div className="inner-sec-pop-label ">
                  <div className="left-side-pop-inner">
                    <label>
                      <span className="required-icon"> * </span> First Name
                    </label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>
                      <span className="required-icon"> * </span> Last Name
                    </label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Email Address</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Phone Number</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="number"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={handleEditClientUser}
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
      {/* ###################### Reset password user pop up ############################################## */}

      {resetPasswordPop && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup add-user-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Reset Password</h4>
              <i
                className="fas fa-times"
                onClick={() => setResetPasswordPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop para-pop-up">
                <p>
                  <b>Password reset for:</b> {clientUserbyId?.userName}
                </p>
                <p>
                  <b>User Name:</b> {clientUserbyId?.userName}
                </p>
                <div className="pop-up-label-reset">
                  <p>Enter the new password below.</p>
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
                    <p>
                      Passwords must contain a minimum of 8 characters, at least
                      one uppercase letter, one number, and one special
                      character (without any spaces).
                    </p>
                    <div>
                      <label>Confirm New Password</label>
                    </div>
                    <div>
                      <input
                        type="password"
                        className="input-design"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={handleEditPassword}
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
                    onClick={() => setResetPasswordPop(false)}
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
                This action will delete all details about the User,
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

export default SiteUserList;
