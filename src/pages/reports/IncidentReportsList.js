import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import IncidentReportsListPopUp from "./IncidentReportsListPopUp";
import Loader from "../../common/Loader";
import axios from "axios";
import icon from "../../images/excel.png";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import * as XLSX from "xlsx";

const IncidentReportsList = () => {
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
  const [incidentTypeData, setIncidentTypeData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [selectedIncidentType, setSelectedIncidentType] = useState("");
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectedEnterTo] = useState("");
  const [detailsSearch, setDetailsSearch] = useState("");
  const [numberFilter, setNumberFilter] = useState("is_equal_to");
  const [numberField, setNumberField] = useState("");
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
    getIncidentType();
  }, []);

  const handleChangeOfficer = (event) => {
    setSelectedOfficer(event.target.value);
  };

  const handleChangeClient = (event) => {
    setSelectedClient(event.target.value);
  };

  const handleChangeSite = (event) => {
    setSelectedSite(event.target.value);
  };
  const handleChangeIncidentType = (event) => {
    setSelectedIncidentType(event.target.value);
  };

  const getOfficers = () => {
    DataService.getOfficers()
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
  const getIncidentType = () => {
    DataService.getIncidentType()
      .then((data) => {
        setIncidentTypeData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  useEffect(() => {
    getIncedentReport();
  }, []);
  useEffect(() => {
    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);

  const getIncedentReport = () => {
    setPreLoader(true);
    DataService.getIncedentReport()
      .then((data) => {
        setData(data?.data?.data);
        setCount(data?.data?.count);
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
    setPreLoader(true);
    DataService.deleteIncedentReport(userId).then(
      () => {
        toast.success(`Item Deleted successfully`);
        setLoading(false);
        setPreLoader(false);
        getIncedentReport();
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
  const getFilter = (e) => {
    e.preventDefault();
    setLoading(true);
    setPreLoader(true);
    const data = {
      clientId: selectedClient,
      clientSiteId: selectedSite,
      userId: selectedOfficer,
      incidentTypeId: selectedIncidentType,
      incidentDetails: detailsSearch,
      incidentReportNumber: numberField,
      condition: numberFilter,
      fromDate: selectedEnterFrom,
      toDate: selectedEnterTo,
    };
    DataService.incidentFilter(data)
      .then((res) => {
        setLoading(false);
        setPreLoader(false);
        if (res?.data?.length > 0) {
          toast.success("Data Filtered Successfully!!");
        } else {
          toast.error("No Data Found for Selected Options!!");
        }
        setData(res?.data);
        setCount(res?.data?.length);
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
        setPreLoader(false);
      });
  };
  const exportToExcel = () => {
    if (!data || data.length === 0) {
      toast.error("No Data Available to Export");
      return;
    }

    setPreLoader(true);
    setTimeout(() => {
      const formattedData = data.map((item, index) => ({
        "S. No.": index + 1,
        Id: item?._id || "-",
        "Date Entered": item?.incidentDate
          ? moment(item.incidentDate).format("MMM D, YYYY, h:mm:ss A")
          : "-",
        Number: item?.incidentReportNumber || "-",
        "Incident Date": item?.incidentDate
          ? moment(item.incidentDate).format("MMM D, YYYY, h:mm:ss A")
          : "-",
        Client:
          item?.clientSiteId?.clientId?.companyName ||
          item?.clientDetails?.companyName ||
          "-",
        Site:
          item?.clientSiteId?.siteName || item?.siteDetails?.siteName || "-",
        "Incident Type":
          item?.incidentTypeId?.typeName || item?.typeDetails?.typeName || "-",
        "Other Type": item?.incidentOtherType || "-",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Incident Reports");
      XLSX.writeFile(workbook, "Incident_Report.xlsx");

      setPreLoader(false);
    }, 1000);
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
          <TopBar title="Incident Reports" toggleSidebar={toggleSidebar} />

          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Incident Reports</h1>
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
              className={`${
                isFilterVisible ? "" : "activated"
              } filter-main-sec`}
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
                          -- All Officers --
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
                      <select
                        onChange={handleChangeClient}
                        value={selectedClient}
                      >
                        <option value="" disabled>
                          -- All Clients --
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
                          -- All Sites --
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
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> Incident Type </label>
                    </div>
                    <div className="select-filter-sec">
                      <select
                        onChange={handleChangeIncidentType}
                        value={selectedIncidentType}
                      >
                        <option value="" disabled>
                          -- All Incident Types --
                        </option>
                        {incidentTypeData && incidentTypeData.length > 0 ? (
                          incidentTypeData.map((item) => {
                            return (
                              <>
                                <option key={item?._id} value={item?._id}>
                                  {item?.typeName}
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
                      <label> Detail Search: </label>
                    </div>
                    <div className="select-filter-sec">
                      <input
                        type="text"
                        value={detailsSearch}
                        onChange={(e) => setDetailsSearch(e.target.value)}
                        className="main-section"
                      />
                    </div>
                  </div>
                </div>
                <div className="left-side-filter-sec">
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> Number: </label>
                    </div>
                    <div className="d-flex align-items-center justify-content-center">
                      <div className="select-filter-sec">
                        <select
                          onChange={(e) => setNumberFilter(e.target.value)}
                          value={numberFilter}
                        >
                          <option value="is_equal_to">is equal to</option>
                          <option value="starts_with">starts with</option>
                          <option value="contains">contains</option>
                        </select>
                      </div>
                      <div className="select-filter-sec">
                        <input
                          style={{ height: "23px", marginLeft: "10px" }}
                          type="text"
                          value={numberField}
                          onChange={(e) => setNumberField(e.target.value)}
                          className="main-section"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> From: </label>
                    </div>
                    <div className="select-filter-sec">
                      <input
                        type="date"
                        value={selectedEnterFrom}
                        onChange={(e) => setSelectedEnterFrom(e.target.value)}
                        className="main-section"
                      />
                    </div>
                  </div>
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> To: </label>
                    </div>
                    <div className="select-filter-sec">
                      <input
                        type="date"
                        value={selectedEnterTo}
                        onChange={(e) => setSelectedEnterTo(e.target.value)}
                        className="main-section"
                      />
                    </div>
                  </div>
                </div>
                <div className="left-side-filter-sec">
                  <div className="left-side-inner-filter">
                    <button className="filter-button" onClick={getFilter}>
                      {" "}
                      Apply Filter
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="middle-sec-home">
            <div className="inner-sec-middle-home">
              <button className="filter-button" onClick={exportToExcel}>
                <img src={icon} alt="icon" className="me-1" /> Export
              </button>
              <button className="filter-button">Record Count: {count}</button>
            </div>
            <table className="table table-bordered table-margin">
              <thead>
                <tr className="background-color-row">
                  <th scope="col">Id</th>
                  <th scope="col">Date Entered</th>
                  <th scope="col">Number</th>
                  <th scope="col">Incident Date</th>
                  <th scope="col">Client</th>
                  <th scope="col">Site</th>
                  <th scope="col">Incident Type</th>
                  <th scope="col">Other Type</th>
                  <th className="last-col-incident" scope="col"></th>
                </tr>
              </thead>
              <tbody>
                {preLoader ? (
                  <Loader />
                ) : data && data.length > 0 ? (
                  data
                    .slice()
                    .reverse()
                    .map((item, i) => (
                      <tr key={i}>
                        <td>{item?._id}</td>
                        <td>
                          {moment(item?.incidentDate).format(
                            "MMM D, YYYY, h:mm:ss A"
                          )}
                        </td>
                        <td> {item?.incidentReportNumber}</td>
                        <td>
                          {moment(item?.incidentDate).format(
                            "MMM D, YYYY, h:mm:ss A"
                          )}
                        </td>
                        <td>
                          {item?.clientSiteId?.clientId?.companyName ||
                            item?.clientDetails?.companyName}
                        </td>
                        <td>
                          {item?.clientSiteId?.siteName ||
                            item?.siteDetails?.siteName}
                        </td>
                        <td>
                          {" "}
                          {item?.incidentTypeId?.typeName ||
                            item?.typeDetails?.typeName}
                        </td>
                        <td> {item?.incidentOtherType}</td>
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
              <i
                id="exclamation_sign"
                className="fas fa-exclamation-triangle"
              ></i>
              <h3>Are you sure?</h3>
              <p>
                This action will delete all details about the Incident Reports,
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

      {dailyPopUp && (
        <IncidentReportsListPopUp
          setDailyPopUp={setDailyPopUp}
          selectedEdit={selectedEdit}
        />
      )}
    </>
  );
};

export default IncidentReportsList;
