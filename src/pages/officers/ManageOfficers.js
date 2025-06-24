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
                      <th scope="col">Driving License</th>
                      <th scope="col">Firearm Permit</th>
                      <th scope="col">Security Guard Card</th>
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
                            <td>
                              <p className="tData">
                                {item?.drivingLicense ? (
                                  <>
                                    <a
                                      href={
                                        "https://officer-reports-backend-6o1u.onrender.com/" +
                                        item?.drivingLicense?.path
                                      }
                                      rel="noreferrer"
                                      target="_blank"
                                      className="text-decoration-none fs-5"
                                    >
                                      <i className="far fa-file-pdf text-danger"></i>

                                      <span className="d-inline ms-2">
                                        (Exp. {moment(item?.licenseExpiryDate).format(
                                          "MM/DD/YYYY"
                                        )})
                                      </span>
                                    </a>
                                  </>
                                ) : (
                                  "N/A"
                                )}
                              </p>
                            </td>
                            <td>
                              <p className="tData">
                                {item?.firearmPermit ? (
                                  <>
                                    <a
                                      href={
                                        "https://officer-reports-backend-6o1u.onrender.com/" +
                                        item?.firearmPermit?.path
                                      }
                                      rel="noreferrer"
                                      target="_blank"
                                      className="text-decoration-none fs-5"
                                    >
                                      <i className="far fa-file-pdf text-danger"></i>

                                      <span className="d-inline ms-2">
                                        (Exp. {moment(item?.permitExpiryDate).format(
                                          "MM/DD/YYYY"
                                        )})
                                      </span>
                                    </a>
                                  </>
                                ) : (
                                  "N/A"
                                )}
                              </p>
                            </td>
                             <td>
                              <p className="tData">
                                {item?.securityGuardCard ? (
                                  <>
                                    <a
                                      href={
                                        "https://officer-reports-backend-6o1u.onrender.com/" +
                                        item?.securityGuardCard?.path
                                      }
                                      rel="noreferrer"
                                      target="_blank"
                                      className="text-decoration-none fs-5"
                                    >
                                      <i className="far fa-file-pdf text-danger"></i>

                                      <span className="d-inline ms-2">
                                        (Exp. {moment(item?.cardExpiryDate).format(
                                          "MM/DD/YYYY"
                                        )})
                                      </span>
                                    </a>
                                  </>
                                ) : (
                                  "N/A"
                                )}
                              </p>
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
