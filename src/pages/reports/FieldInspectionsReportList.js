import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import axios from "axios";
import icon from "../../images/excel.png";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import FieldInspectionsReportPopUp from "./FieldInspectionsReportPopUp";
import Loader from "../../common/Loader";
import * as XLSX from "xlsx";

const FieldInspectionsReportList = () => {
  const filterRef = useRef(null);
  const [data, setData] = useState([]);
  const [count, setCount] = useState([]);
  const [selectedOption, setSelectedOption] = useState("");
  const [openSections, setOpenSections] = useState({ 0: true });
  const [isFilterVisible, setIsFilterVisible] = useState("");
  const [fieldData, setFieldData] = useState([]);
  const [dailyPopUp, setDailyPopUp] = useState(false);
  const [selectedEdit, setSelectedEdit] = useState(null);
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [officerData, setOfficerData] = useState([]);
  const [clientData, setClientData] = useState([]);
  const [sitesData, setSitesData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectdEnterTo] = useState("");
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

  useEffect(() => {
    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);

  useEffect(() => {
    getfieldInspection();
  }, []);

  const getfieldInspection = () => {
    setPreLoader(true);
    DataService.getfieldInspection()
      .then((data) => {
        setFieldData(data?.data?.data);
        setCount(data?.data?.count);
        setPreLoader(false);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
        setPreLoader(false);
      });
  };

  const handleDetails = (id, latitude, longitude) => {
    setSelectedEdit(id);
    setLatitude(latitude);
    setLongitude(longitude);
    setDailyPopUp(true);
  };

  const handleDeleteUser = (userId) => {
    setLoading(true);
    setPreLoader(true);
    DataService.deleteFieldInspection(userId).then(
      () => {
        toast.success(`Item Deleted successfully`);
        setLoading(false);
        setPreLoader(false);
        getfieldInspection();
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
      fromDate: selectedEnterFrom,
      toDate: selectedEnterTo,
    };
    DataService.officerFilter(data)
      .then((res) => {
        setLoading(false);
        setPreLoader(false);
        if (res?.data?.length > 0) {
          toast.success("Data Filtered Successfully!!");
        } else {
          toast.error("No Data Found for Selected Options!!");
        }
        setFieldData(res?.data);
        setCount(res?.data?.length);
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

  const exportToExcel = () => {
    if (!fieldData || fieldData.length === 0) {
      toast.error("No Data Available to Export");
      return;
    }

    setPreLoader(true);
    setTimeout(() => {
      const formattedData = fieldData.map((item, index) => ({
        "S. No.": index + 1,
        "Date Entered": item?.createdAt
          ? moment(item.createdAt).format("MMM D, YYYY, h:mm:ss A")
          : "-",
        Client:
          item?.clientSiteId?.clientId?.companyName ||
          item?.clientDetails?.companyName ||
          "-",
        Site:
          item?.clientSiteId?.siteName || item?.siteDetails?.siteName || "-",
        Officer:
          item?.userId?.firstName || item?.officerDetails?.firstName || "-",
        "Inspected Officer": item?.inspectedOfficer?.firstName || "-",
        Alert: item?.alert ? "Yes" : "No",
        Distracted: item?.distracted ? "Yes" : "No",
        "Proper Uniform": item?.properUniform ? "Yes" : "No",
        "Properly Groomed": item?.properlyGroomed ? "Yes" : "No",
        "Valid Licenses": item?.validLicenses ? "Yes" : "No",
        "DAR Completed":
          item?.DARCompleted === "N/A"
            ? "N/A"
            : item?.DARCompleted === true || item?.DARCompleted === "true"
            ? "Yes"
            : "No",
        "Know Post Orders": item?.knowPostOrders ? "Yes" : "No",
        "Admin Questions": item?.adminQuestions ? "Yes" : "No",
        "Vehicle Good Condition":
          item?.vehicleGoodCondition === "false"
            ? "No"
            : item?.vehicleGoodCondition === "true"
            ? "Yes"
            : "N/A",
        "Vehicle Service Required": !item?.vehicleServiceRequired
          ? "N/A"
          : item?.vehicleServiceRequired
          ? "Yes"
          : "No",
        "Vehicle Docs Present": item?.vehicleDocsPresent ? "Yes" : "No",
        "Met With Client": item?.meetClient ? "Yes" : "No",
        Approved: item?.isApproved || "-",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Field Inspections");
      XLSX.writeFile(workbook, "Field_Inspection_Report.xlsx");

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
          <TopBar title="Field Inspections" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Field Inspections</h1>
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
                          --All Officers--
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
                          --All Clients--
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
                          --All Sites--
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
                        onChange={(e) => setSelectdEnterTo(e.target.value)}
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
              <button
                className="filter-button"
                onClick={exportToExcel}
              >
                <img src={icon} alt="icon" className="me-1" />
                Export
              </button>
              {/* <button className="filter-button">Print Selected</button> */}
              <button className="filter-button">Record Count: {count}</button>
            </div>
            <table className="table table-bordered table-margin">
              <thead>
                <tr className="background-color-row">
                  <th scope="col">Date Entered</th>
                  <th scope="col">Client</th>
                  <th scope="col">Site</th>
                  <th scope="col">Officer</th>
                  <th scope="col">Inspected Officer</th>
                  <th scope="col">Information</th>
                  <th scope="col">Approved</th>
                  <th className="last-col-fied-inspection" scope="col"></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Loader />
                ) : fieldData && fieldData.length > 0 ? (
                  fieldData
                    .slice()
                    .reverse()
                    .map((item) => (
                      <tr key={item._id}>
                        <td>
                          {moment(item?.createdAt).format(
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
                          {item?.userId?.firstName ||
                            item?.officerDetails?.firstName}
                        </td>
                        <td>{item?.inspectedOfficer?.firstName}</td>
                        <td>
                          Alert:
                          <span
                            style={{
                              color: item?.alert ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.alert ? "Yes" : "No"}
                          </span>
                          <br />
                          Distracted:
                          <span
                            style={{
                              color: item?.distracted ? "red" : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.distracted ? "Yes" : "No"}
                          </span>
                          <br />
                          ProperUniform:
                          <span
                            style={{
                              color: item?.properUniform ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.properUniform ? "Yes" : "No"}
                          </span>
                          <br />
                          ProperlyGroomed:
                          <span
                            style={{
                              color: item?.properlyGroomed ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.properlyGroomed ? "Yes" : "No"}
                          </span>
                          <br />
                          Valid Licenses:
                          <span
                            style={{
                              color: item?.validLicenses ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.validLicenses ? "Yes" : "No"}
                          </span>
                          <br />
                          DAR Completed:
                          <span
                            style={{
                              color:
                                item?.DARCompleted === true ||
                                item?.DARCompleted === "true"
                                  ? "grey"
                                  : item?.DARCompleted === "N/A"
                                  ? "grey"
                                  : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.DARCompleted === "N/A"
                              ? "N/A"
                              : item?.DARCompleted === true ||
                                item?.DARCompleted === "true"
                              ? "Yes"
                              : "No"}
                          </span>
                          <br />
                          Know Post Orders:
                          <span
                            style={{
                              color: item?.knowPostOrders ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.knowPostOrders ? "Yes" : "No"}
                          </span>
                          <br />
                          Admin Questions:
                          <span
                            style={{
                              color: item?.adminQuestions ? "red" : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.adminQuestions ? "Yes" : "No"}
                          </span>
                          <br />
                          Vehicle Good Condition:
                          <span
                            style={{
                              color:
                                item?.vehicleGoodCondition === "false"
                                  ? "red"
                                  : "grey", // Show red if condition is "false"
                              fontWeight: "bold",
                            }}
                          >
                            {item?.vehicleGoodCondition === "false"
                              ? "No" // Display "No" if condition is false
                              : item?.vehicleGoodCondition === "true"
                              ? "Yes" // Display "Yes" if condition is true
                              : "N/A"}
                          </span>
                          <br />
                          Vehicle Service Required:
                          <span
                            style={{
                              color: !item?.vehicleServiceRequired
                                ? "grey"
                                : item?.vehicleServiceRequired === "N/A"
                                ? "grey"
                                : item?.vehicleServiceRequired
                                ? "red"
                                : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {!item?.vehicleServiceRequired
                              ? "N/A"
                              : item?.vehicleServiceRequired
                              ? "Yes"
                              : "No"}
                          </span>
                          <br />
                          Vehicle Docs Present:
                          <span
                            style={{
                              color: item?.vehicleDocsPresent ? "red" : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.vehicleDocsPresent ? "Yes" : "No"}
                          </span>
                          <br />
                          Met With Client:
                          <span
                            style={{
                              color: item?.meetClient ? "red" : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.meetClient ? "Yes" : "No"}
                          </span>
                        </td>
                        <td>{item?.isApproved}</td>
                        <td>
                          <button
                            className="filter-button table-btn-margin"
                            onClick={() => confirmDelete(item?._id)}
                          >
                            <i className="far fa-times-circle"></i> Delete
                          </button>
                          <button
                            className="filter-button table-btn-margin"
                            onClick={() =>
                              handleDetails(
                                item?._id,
                                item?.createdLatitude,
                                item?.createdLongitude
                              )
                            }
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))
                ) : (
                  <td>No data Found</td>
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
                This action will delete all details about the Field Inspection
                Reports,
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
        <FieldInspectionsReportPopUp
          setDailyPopUp={setDailyPopUp}
          selectedEdit={selectedEdit}
          latitude={latitude}
          longitude={longitude}
          getfieldInspection={getfieldInspection}
        />
      )}
    </>
  );
};

export default FieldInspectionsReportList;
