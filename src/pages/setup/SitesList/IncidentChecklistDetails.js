import React, { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";

const IncidentChecklistDetails = () => {
  const params = useParams();
  const [addClientPop, setAddClientPop] = useState(false);
  const [editClientPop, setEditClientPop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [incidentData, setIncidentData] = useState([]);
  const [checkListById, setCheckListById] = useState([]);
  const [incidentType, setIncidentType] = useState("");
  const [stepOne, setStepOne] = useState("");
  const [stepTwo, setStepTwo] = useState("");
  const [stepThree, setStepThree] = useState("");
  const [stepFour, setStepFour] = useState("");
  const [stepFive, setStepFive] = useState("");
  const [checkListId, setCheckListId] = useState(null);

  const [deleteUser, setDeleteUser] = useState(null);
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
  }, [params?.id]);

  const getAllIncidentList = () => {
    DataService.getIncidentCheckListBySiteId(params?.id)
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
      incidentType: incidentType,
      step1: stepOne,
      step2: stepTwo,
      step3: stepThree,
      step4: stepFour,
      step5: stepFive,
      clientSiteId: params?.id,
    };
    setLoading(true);
    DataService.addIncidentCheck(data)
      .then(() => {
        toast.success("Incident Check List Added Successfully!");
        setBtnloading(false);
        setLoading(false);
        setIncidentType("");
        setStepOne("");
        setStepTwo("");
        setStepThree("");
        setStepFour("");
        setStepFive("");
        getAllIncidentList();
        setAddClientPop(false);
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
    setEditClientPop(true);
    getIncidentCheckListById(id);
    setCheckListId(id);
  };

  const getIncidentCheckListById = (id) => {
    DataService.getIncidentCheckListById(id)
      .then((data) => {
        setCheckListById(data?.data?.data);
        setIncidentType(data?.data?.data?.incidentType);
        setStepOne(data?.data?.data?.step1);
        setStepTwo(data?.data?.data?.step2);
        setStepThree(data?.data?.data?.step3);
        setStepFour(data?.data?.data?.step4);
        setStepFive(data?.data?.data?.step5);
      })
      .catch((error) => {
        console.error("Error fetching Client Users types:", error);
      });
  };

  const handleEditClientUser = (e) => {
    e.preventDefault();
    const data = {
      incidentType: incidentType,
      step1: stepOne,
      step2: stepTwo,
      step3: stepThree,
      step4: stepFour,
      step5: stepFive,
      clientSiteId: params?.id,
    };
    setLoading(true);
    DataService.updateIncidentCheckList(checkListId, data)
      .then(() => {
        setEditClientPop(false);
        setIncidentType("");
        setStepOne("");
        setStepTwo("");
        setStepThree("");
        setStepFour("");
        setStepFive("");
        getAllIncidentList();
        toast.success("User Edit Added Successfully!");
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
        toast.error(resMessage, {});
      });
  };

  const handleDeleteUser = (userId, username) => {
    setLoading(true);
    DataService.deleteIncidentCheckList(userId).then(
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
            title="Incident Checklist"
            toggleSidebar={toggleSidebar}
          />
      <div className="main-sec-allpage">
        <div className="top-bar-sec-flex">
          <h1> Home Depot - Incident Checklists</h1>
        </div>
      </div>
      <div className="inner-sec-middle-home">
        <button className="filter-button" onClick={() => setAddClientPop(true)}>
          <i className="fas fa-plus-circle client-add-icon"></i> Add Incident
          Checklist
        </button>
      </div>

      <table className="table table-bordered table-margin">
        <thead>
          <tr className="client-table-border">
            <th className="user-col-tabel-1" scope="col">
              Incident Type
            </th>
            <th className="user-col-tabel-1" scope="col">
              Step 1
            </th>

            <th className="user-col-tabel-2" scope="col"></th>
          </tr>
        </thead>
        <tbody>
          {incidentData && incidentData.length > 0 ? (
            incidentData.map((item) => (
              <tr key={item._id} className="padding-client-table">
                <td>{item?.incidentType}</td>
                <td>{item?.step1}</td>
                <td>
                  <button
                    className="filter-button table-btn-margin"
                    onClick={() => handleEditFun(item?._id)}
                  >
                    <i className="far fa-clock"></i> Edit
                  </button>

                  <button
                    className="filter-button"
                    onClick={() => confirmDelete(item?._id, item?.incidentType)}
                  >
                    <i className="far fa-times-circle"></i> Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3">No data available</td>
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
              <h4>Add Checklist</h4>
              <i
                className="fas fa-times"
                onClick={() => setAddClientPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop">
                <div className="inner-sec-pop-label ">
                  <div className="left-side-pop-inner">
                    <label>Incident Type</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={incidentType}
                      onChange={(e) => setIncidentType(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 1</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepOne}
                      onChange={(e) => setStepOne(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 2</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepTwo}
                      onChange={(e) => setStepTwo(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 3</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepThree}
                      onChange={(e) => setStepThree(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 4</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepFour}
                      onChange={(e) => setStepFour(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 5</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepFive}
                      onChange={(e) => setStepFive(e.target.value)}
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
              <h4>Edit Checklist</h4>
              <i
                className="fas fa-times"
                onClick={() => setEditClientPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop">
                <div className="inner-sec-pop-label ">
                  <div className="left-side-pop-inner">
                    <label>Incident Type</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={incidentType}
                      onChange={(e) => setIncidentType(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 1</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepOne}
                      onChange={(e) => setStepOne(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 2</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepTwo}
                      onChange={(e) => setStepTwo(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 3</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepThree}
                      onChange={(e) => setStepThree(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 4</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepFour}
                      onChange={(e) => setStepFour(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-pop-label">
                  <div className="left-side-pop-inner">
                    <label>Step 5</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={stepFive}
                      onChange={(e) => setStepFive(e.target.value)}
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
                This action will delete all details about the Incident Type,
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

export default IncidentChecklistDetails;
