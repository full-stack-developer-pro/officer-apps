import { useEffect, useState, useRef } from "react";
import DataService from "../../services/data.service";
import DailyActivityReportPopUp from "./DailyActivityReportPopUp";
import moment from "moment";
import { toast } from "react-toastify";
import Loader from "../../common/Loader";
import axios from "axios";
import icon from "../../images/excel.png";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import * as XLSX from "xlsx";

const DailyActivityReportsList = () => {
  const filterRef = useRef(null);
  const [data, setData] = useState([]);
  const [count, setCount] = useState([]);
  const [openSections, setOpenSections] = useState({ 0: true });

  const [isFilterVisible, setIsFilterVisible] = useState("");
  const [dailyPopUp, setDailyPopUp] = useState(false);
  const [selectedEdit, setSelectedEdit] = useState(null);
  const [btnloading, setBtnloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [clientData, setClientData] = useState([]);
  const [sitesData, setSitesData] = useState([]);
  const [observationData, setObservationData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [selectedObservation, setSelectedObservation] = useState("");
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectedEnterTo] = useState("");
  const [obs, setObs] = useState("");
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

  const handleToggle = (sectionIndex) => {
    setOpenSections((prevState) => ({
      ...prevState,
      [sectionIndex]: !prevState[sectionIndex],
    }));
  };

  useEffect(() => {
    document.title = "Dashboard";
    getDailyActivityReport();
    getOfficers();
    getClients();
    getSites();
    getObservationType();
  }, []);

  const handleChange = (event) => {
    setSelectedOfficer(event.target.value);
  };
  const handleChangeClient = (event) => {
    setSelectedClient(event.target.value);
  };
  const handleChangeSite = (event) => {
    setSelectedSite(event.target.value);
  };
  const handleChangeObservation = (event) => {
    setSelectedObservation(event.target.value);
  };

  const getOfficers = () => {
    DataService.getOfficers()
      .then((data) => {
        setOfficers(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };
  const getFilter = (e) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    setPreLoader(true);
    const data = {
      clientId: selectedClient,
      clientSiteId: selectedSite,
      userId: selectedOfficer,
      fromDate: selectedEnterFrom,
      toDate: selectedEnterTo,
      observationTypeId: selectedObservation,
      comments: obs,
    };
    DataService.officerFilter(data)
      .then((res) => {
        setLoading(false);
        setBtnloading(false);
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
        setPreLoader(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnloading(false);
        toast.error(resMessage);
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
  const getObservationType = () => {
    DataService.getObservationType()
      .then((data) => {
        setObservationData(data?.data?.data);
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

  const getDailyActivityReport = () => {
    setPreLoader(true);
    DataService.getDailyActivityReport()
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

  const handelSentEmailFun = (e, id) => {
    handleSendEmail(e, id);
  };

  const handleSendEmail = (e, id) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    DataService.sendEmail(id)
      .then(() => {
        toast.success("Email Sent successfully!");
        setLoading(false);
        setBtnloading(false);
        getDailyActivityReport();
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
        toast.error(resMessage);
      });
  };

  const handleDeleteUser = (userId) => {
    setLoading(true);
    setPreLoader(true);
    DataService.deleteDailyActivity(userId).then(
      () => {
        toast.success(`Item Deleted successfully`);
        setLoading(false);
        getDailyActivityReport();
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
  const exportToExcel = () => {
    if (!data || data.length === 0) {
      toast.error("No Data Available to Export");
      return;
    }

    setPreLoader(true);
    setTimeout(() => {
      const formattedData = data.map((item, index) => ({
        "S. No.": index + 1,
        Date: item?.updatedAt
          ? moment(item.updatedAt).format("MMM D, YYYY, h:mm:ss A")
          : "-",
        Client:
          item?.clientSiteId?.clientId?.companyName ||
          item?.clientDetails?.companyName ||
          "-",
        Site:
          item?.clientSiteId?.siteName || item?.siteDetails?.siteName || "-",
        Officer:
          item?.userId?.firstName || item?.officerDetails?.firstName || "-",
        "Post/Shift": item?.postShift || "-",
        Approved: item?.isApproved || "-",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Daily Activity Reports");
      XLSX.writeFile(workbook, "Daily_Activity_Reports.xlsx");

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
          <TopBar
            title="Daily Activity Reports"
            toggleSidebar={toggleSidebar}
          />
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Daily Activity Reports</h1>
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
                      <select onChange={handleChange} value={selectedOfficer}>
                        <option value="" disabled>
                          --All Officers--
                        </option>
                        {officers && officers.length > 0 ? (
                          officers.map((item) => {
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
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> Observation Type </label>
                    </div>
                    <div className="select-filter-sec">
                      <select
                        onChange={handleChangeObservation}
                        value={selectedObservation}
                      >
                        <option value="" disabled>
                          --All Observations--
                        </option>
                        {observationData && observationData.length > 0 ? (
                          observationData.map((item) => {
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
                      <label> Observation Search: </label>
                    </div>
                    <div className="select-filter-sec">
                      <input
                        type="text"
                        value={obs}
                        onChange={(e) => setObs(e.target.value)}
                        className="main-section"
                      />
                    </div>
                  </div>
                </div>
                <div className="left-side-filter-sec">
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> Entered From: </label>
                    </div>
                    <div className="select-filter-sec">
                      <input
                        value={selectedEnterFrom}
                        type="date"
                        onChange={(e) => setSelectedEnterFrom(e.target.value)}
                        className="main-section"
                      />
                    </div>
                  </div>
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> Entered To: </label>
                    </div>
                    <div className="select-filter-sec">
                      <input
                        value={selectedEnterTo}
                        type="date"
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
                <img src={icon} alt="icon" className="me-1" />
                Export
              </button>
              {/* <button className="filter-button">Print Selected</button> */}
              <button className="filter-button">Record Count: {count}</button>
            </div>
            <table className="table table-bordered table-margin">
              <thead>
                <tr className="background-color-row">
                  {/* <th className="first-col-daily" scope="col">
                Print
              </th> */}
                  <th className="common-col-daily" scope="col">
                    Date
                  </th>
                  <th className="common-col-daily" scope="col">
                    Client
                  </th>
                  <th className="common-col-daily" scope="col">
                    Site
                  </th>
                  <th className="common-col-daily" scope="col">
                    Officer
                  </th>
                  <th className="common-col-daily" scope="col">
                    Post/Shift
                  </th>
                  <th className="common-col-daily" scope="col">
                    Approved
                  </th>
                  <th className="last-col-daily" scope="col"></th>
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
                        <td>
                          {moment(item?.updatedAt).format(
                            "MMM D, YYYY, h:mm:ss A"
                          )}
                        </td>
                        <td>
                          {" "}
                          {item?.clientSiteId?.clientId?.companyName ||
                            item?.clientDetails?.companyName}
                        </td>
                        <td>
                          {" "}
                          {item?.clientSiteId?.siteName ||
                            item?.siteDetails?.siteName}
                        </td>
                        <td>
                          {" "}
                          {item?.userId?.firstName ||
                            item?.officerDetails?.firstName}
                        </td>
                        <td> {item?.postShift}</td>
                        <td> {item?.isApproved}</td>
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
                          <button
                            className="filter-button"
                            onClick={(e) => handelSentEmailFun(e, item?._id)}
                          >
                            Send Email
                          </button>
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center" }}>
                      No data found.
                    </td>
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
                This action will delete all details about the Daily Activity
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
        <DailyActivityReportPopUp
          setDailyPopUp={setDailyPopUp}
          selectedEdit={selectedEdit}
        />
      )}
    </>
  );
};

export default DailyActivityReportsList;
