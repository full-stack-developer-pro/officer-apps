import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import TourStopsScanListPopUp from "./TourStopsListPopUp";
import Loader from "../../common/Loader";
import axios from "axios";
import icon from "../../images/excel.png";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";

const VacationRequestsList = () => {
  const filterRef = useRef(null);
  const [data, setData] = useState([]);
  const [count, setCount] = useState([]);
  const [dailyPopUp, setDailyPopUp] = useState(false);
  const [selectedEdit, setSelectedEdit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleteUser, setDeleteUser] = useState(false);
  const [vacationData, setVacationData] = useState([]);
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

  useEffect(() => {
    getVacationsList();
  }, []);

  const getVacationsList = () => {
    setPreLoader(true);
    DataService.getVacationsList()
      .then((data) => {
        setData(data?.data?.data);
        setCount(data?.data?.data?.length);
        setPreLoader(false);
      })
      .catch((error) => {
        console.error("Error fetching Daily Activity eport:", error);
        setPreLoader(false);
      });
  };
  const handleDetails = (id) => {
    setSelectedEdit(id);
    setDailyPopUp(true);
  };

  const handleDeleteUser = (userId) => {
    setLoading(true);
    DataService.deleteTemperatureLog(userId).then(
      () => {
        toast.success(`Item Deleted successfully`);
        setLoading(false);
        getVacationsList();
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

  const confirmDelete = (userId) => {
    setDeleteUser({ userId });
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
  const getVacationRequestById = (id) => {
    setPreLoader(true);
    DataService.getVacationRequestById(id)
      .then((response) => {
        const responseData = response?.data?.data;
        setVacationData(responseData);
        setPreLoader(false);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
        setPreLoader(false);
      });
  };
  const handleUpdate = (status) => {
    setLoading(true);
    setPreLoader(true);
    const data = {
      vacationRequestStatus: status,
    };
    DataService.updateVacation(selectedEdit, data)
      .then(() => {
        toast.success("Status Updated successfully!");
        setLoading(false);
        setPreLoader(false);
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      })
      .catch((error) => {
        setLoading(false);
        setPreLoader(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.error(resMessage);
      });
  };
  const DownloadReports = async () => {
    setPreLoader(true);
    try {
      const response = await axios({
        url: "https://officer-reports-backend-6o1u.onrender.com/api/vacation/file-download",
        method: "POST",
        responseType: "blob",
      });
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Vacation_Requests.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setPreLoader(false);
    } catch (error) {
      console.error("Error downloading file:", error);
      alert("An error occurred while downloading the file.");
      setPreLoader(false);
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
          <TopBar title="Vacation Requests" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Vacation Requests</h1>
            </div>
          </div>
          <div className="middle-sec-home">
            <div className="inner-sec-middle-home">
              <button className="filter-button" onClick={DownloadReports}>
                <img src={icon} alt="icon" className="me-1" />
                Export
              </button>
              <button className="filter-button">Record Count: {count}</button>
            </div>
            <table className="table table-bordered table-margin">
              <thead>
                <tr className="background-color-row">
                  <th scope="col">Date Entered</th>
                  <th scope="col">Vacation Date</th>
                  <th scope="col">Officer</th>
                  <th scope="col">Info</th>
                  <th scope="col">Status</th>
                  <th className="last-col-incident" scope="col"></th>
                </tr>
              </thead>
              <tbody>
                {preLoader ? (
                  <Loader />
                ) : data && data?.length > 0 ? (
                  data?.map((item) => (
                    <>
                      <tr>
                        <td>{moment(item?.createdAt).format("lll")}</td>
                        <td>
                          {moment(item?.startDate).format("LL") +
                            " - " +
                            moment(item?.endDate).format("LL")}
                        </td>
                        <td>{item?.userId?.firstName}</td>
                        <td>{item?.reason}</td>
                        <td>{item?.vacationRequestStatus}</td>
                        <td>
                          <button
                            className="filter-button table-btn-margin"
                            onClick={() => {
                              setDeleteUser(true);
                              getVacationRequestById(item?._id);
                              setSelectedEdit(item?._id);
                            }}
                            disabled={moment(item?.startDate).isBefore(
                              moment()
                            )}
                          >
                            Actions
                          </button>
                        </td>
                      </tr>
                    </>
                  ))
                ) : (
                  <tr>
                    <td>No data found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {deleteUser && (
        <div className="main_email_outer">
          <div className="delete_div_a">
            <div className="delete_div">
              {/* <i
                id="exclamation_sign"
                className="fas fa-exclamation-triangle"
                style={{ color: "#DC3545" }}
              ></i> */}
              <h3>Vacation Request</h3>
              <p className="mb-1">
                You can change status of this vacation request here.
              </p>
              <hr />
              <h5>{vacationData?.userId?.firstName}</h5>
              <p>
                {moment(vacationData?.startDate).format("LL") +
                  " - " +
                  moment(vacationData?.endDate).format("LL")}
              </p>
              <div className="button_div">
                <button
                  onClick={() => handleUpdate("Approved")}
                  type="button"
                  className="btn btn-success"
                  disabled={loading}
                >
                  Approve
                </button>
                <button
                  onClick={() => handleUpdate("Rejected")}
                  type="button"
                  className="btn btn-danger"
                  disabled={loading}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {dailyPopUp && (
        <TourStopsScanListPopUp
          setDailyPopUp={setDailyPopUp}
          selectedEdit={selectedEdit}
        />
      )}
    </>
  );
};

export default VacationRequestsList;
