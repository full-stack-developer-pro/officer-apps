import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import ClockInOutListPopUp from "./ClockInOutListPopUp";

const ClockInOutList = () => {
  const filterRef = useRef(null);
  const [data, setData] = useState([]);
  const [count, setCount] = useState([]);
  const [selectedOption, setSelectedOption] = useState("");
  const [openSections, setOpenSections] = useState({ 0: true });
  const [isFilterVisible, setIsFilterVisible] = useState("");
  const [dailyPopUp, setDailyPopUp] = useState(false);
  const [selectedEdit, setSelectedEdit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);
  const [officerData, setOfficerData] = useState([]);
  const [clientData, setClientData] = useState([]);
  const [sitesData, setSitesData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");

  const toggleFilter = () => {
    setIsFilterVisible(!isFilterVisible);
  };
  const handleStatusChange = (event) => {
    setSelectedOption(event.target.value);
  };

  const handleToggle = (sectionIndex) => {
    setOpenSections((prevState) => ({
      ...prevState,
      [sectionIndex]: !prevState[sectionIndex],
    }));
  };

  useEffect(() => {
    getOfficers();
    getClients();
    getSites();
  }, []);

  const handleChangeOfficer = (event) => {
    setSelectedOfficer(event.target.value);
  };
  const handleChangeClient = (event) => {
    setSelectedClient(event.target.value);
  };
  const handleChangeSite = (event) => {
    setSelectedClient(event.target.value);
  };

  const getOfficers = () => {
    DataService.getOfficers({ dropdown: true })
      .then((data) => {
        setOfficerData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };
  const getClients = () => {
    DataService.getClients()
      .then((data) => {
        setClientData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };
  const getSites = () => {
    DataService.getSites()
      .then((data) => {
        setSitesData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  useEffect(() => {
    getTemperatureLog();
  }, []);
  useEffect(() => {
    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);

  const getTemperatureLog = () => {
    DataService.getTemperatureLog()
      .then((data) => {
        setData(data?.data?.data);
        setCount(data?.data?.count);
      })
      .catch((error) => {
        console.error("Error fetching Daily Activity eport:", error);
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
        getTemperatureLog();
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
  return (
    <>
      <div className="main-sec-allpage">
        <div className="top-bar-sec-flex">
          <h1>Clock In/Out Smart Feature Alerts</h1>
          <button className="filter-btn" onClick={toggleFilter}>
            <i
              className={` filter-icon fas fa-caret-${
                isFilterVisible ? "up" : "down"
              }`}
            ></i>
            {isFilterVisible ? " Hide Filter" : " Show Filter"}
          </button>
        </div>
        <div
          ref={filterRef}
          className={`${isFilterVisible ? "" : "activated"} filter-main-sec`}
        >
          <div className="inner-sec-filter-sec">
            <div className="left-side-filter-sec">
              <div className="left-side-inner-filter">
                <div className="label-filter-sec">
                  <label> Officer </label>
                </div>
                <div className="select-filter-sec">
                  <select
                    onChange={handleChangeOfficer}
                    value={selectedOfficer}
                  >
                    <option value="" disabled>
                      --Select Officer--
                    </option>
                    {officerData && officerData.length > 0 ? (
                      officerData.map((item) => {
                        return (
                          <>
                            <option key={item?._id} value={item?._id}>
                              {item?.firstName}
                            </option>
                          </>
                        );
                      })
                    ) : (
                      <option>--No data Found--</option>
                    )}
                  </select>
                </div>
              </div>
              <div className="left-side-inner-filter">
                <div className="label-filter-sec">
                  <label> Client </label>
                </div>
                <div className="select-filter-sec">
                  <select onChange={handleChangeClient} value={selectedClient}>
                    <option value="" disabled>
                      --Select Client--
                    </option>
                    {clientData && clientData.length > 0 ? (
                      clientData.map((item) => {
                        return (
                          <>
                            <option key={item?._id} value={item?._id}>
                              {item?.companyName}
                            </option>
                          </>
                        );
                      })
                    ) : (
                      <option>--No data Found--</option>
                    )}
                  </select>
                </div>
              </div>
              <div className="left-side-inner-filter">
                <div className="label-filter-sec">
                  <label> Site </label>
                </div>
                <div className="select-filter-sec">
                  <select onChange={handleChangeSite} value={selectedSite}>
                    <option value="" disabled>
                      --Select Site--
                    </option>
                    {sitesData && sitesData.length > 0 ? (
                      sitesData.map((item) => {
                        return (
                          <>
                            <option key={item?._id} value={item?._id}>
                              {item?.siteName}
                            </option>
                          </>
                        );
                      })
                    ) : (
                      <option>--No data Found--</option>
                    )}
                  </select>
                </div>
              </div>
            </div>
            <div className="left-side-filter-sec">
              <div className="left-side-inner-filter">
                <div className="label-filter-sec">
                  <label> Entered From: </label>
                </div>
                <div className="select-filter-sec">
                  <input type="datetime-local" className="main-section" />
                </div>
              </div>
              <div className="left-side-inner-filter">
                <div className="label-filter-sec">
                  <label> Entered To: </label>
                </div>
                <div className="select-filter-sec">
                  <input type="datetime-local" className="main-section" />
                </div>
              </div>
            </div>
            <div className="left-side-filter-sec">
              <div className="left-side-inner-filter">
                <button className="filter-button"> Apply Filter</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="middle-sec-home">
        <div className="inner-sec-middle-home">
          <button className="filter-button">Record Count: {count}</button>
        </div>
        <table className="table table-bordered table-margin">
          <thead>
            <tr className="background-color-row">
              <th scope="col">Date</th>
              <th scope="col">Client</th>
              <th scope="col">Site</th>
              <th scope="col">Officer</th>
              <th scope="col">Type</th>
              <th scope="col">Shift Start</th>
              <th scope="col">Shift End</th>
              <th className="last-col-incident" scope="col"></th>
            </tr>
          </thead>
          {/* <tbody>
            {data && data.length > 0 ? (
              data.map((item) => (
                <>
                  <tr>
                    <td>{moment(item?.createdAt).format("MMM D, YYYY, h:mm:ss A")}</td>
                    <td>{item?.clientSiteId?.clientId?.companyName}</td>
                    <td>{item?.clientSiteId?.siteName}</td>

                    <td>{item?.equipmentId}</td>
                    <td> {item?.temperature}</td>
                    <td> {item?.humidity}</td>
                    <td> {item?.fuelLevel}</td>
                    <td>
                      <button
                        className="filter-button table-btn-margin"
                        onClick={() => confirmDelete(item?._id)}
                      >
                        <i className="far fa-times-circle"></i> Delete
                      </button>
                      <button
                        className="filter-button table-btn-margin"
                        onClick={() => handleDetails(item?._id)}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                </>
              ))
            ) : (
              <tr>
                <td>
                  No data found.
                </td>
              </tr>
            )}
          </tbody> */}
        </table>
      </div>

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
                This action will delete all details about the Temperature Log,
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

      {/* {dailyPopUp && (
        <ClockInOutListPopUp
          setDailyPopUp={setDailyPopUp}
          selectedEdit={selectedEdit}
        />
      )} */}
    </>
  );
};

export default ClockInOutList;
