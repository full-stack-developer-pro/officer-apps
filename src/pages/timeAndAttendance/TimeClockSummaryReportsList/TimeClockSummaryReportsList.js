import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../../services/data.service";
import Loader from "../../../common/Loader";
import icon from "../../../images/excel.png";
import { toast } from "react-toastify";
import axios from "axios";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import * as XLSX from "xlsx";

const TimeClockSummaryReportsList = () => {
  const [selectedOption, setSelectedOption] = useState("");
  const [officer, setOfficer] = useState(true);
  const [clientSummary, setClientSummary] = useState(false);
  const [siteSummary, setSiteSummary] = useState(false);
  const [officerSummary, setOfficerSummary] = useState(false);
  const [officerDetail, setOfficerDetail] = useState(false);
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

  const handleStatusChange = (event) => {
    setSelectedOption(event.target.value);
  };

  useEffect(() => {
    document.title = "Time Clock Summary Reports";
  }, []);

  const officerHandle = () => {
    setOfficer(true);
    setClientSummary(false);
    setSiteSummary(false);
    setOfficerSummary(false);
    setOfficerDetail(false);
  };
  const clientHandle = () => {
    setClientSummary(true);
    setOfficer(false);
    setSiteSummary(false);
    setOfficerSummary(false);
    setOfficerDetail(false);
  };
  const siteHandle = () => {
    setSiteSummary(true);
    setOfficer(false);
    setClientSummary(false);
    setOfficerSummary(false);
    setOfficerDetail(false);
  };
  const siteOfficerHandle = () => {
    setOfficerSummary(true);
    setOfficer(false);
    setClientSummary(false);
    setSiteSummary(false);
    setOfficerDetail(false);
  };
  const siteDetailHandle = () => {
    setOfficerDetail(true);
    setOfficer(false);
    setClientSummary(false);
    setSiteSummary(false);
    setOfficerSummary(false);
  };
  const [preLoader, setPreLoader] = useState(false);
  const [data, setData] = useState([]);
  const [count, setCount] = useState("");
  const timeClockSummaryList = () => {
    setPreLoader(true);
    DataService.timeClockSummary()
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
  useEffect(() => {
    timeClockSummaryList();
  }, []);
  useEffect(() => {
    getAllClients();
    getOfficers();
  }, []);
  const [clients, setClients] = useState([]);
  const [sites, setSites] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [officerData, setOfficerData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectdEnterTo] = useState("");
  const [loading, setLoading] = useState(false);
  const getAllClients = () => {
    DataService.getClients()
      .then((data) => {
        setClients(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching clients:", error);
      });
  };
  const getSites = (id) => {
    DataService.getSitesByClientId(id)
      .then((data) => {
        setSites(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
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
  const [filterData, setFilterData] = useState([]);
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
    DataService.trackFilter(data)
      .then((res) => {
        setLoading(false);
        setPreLoader(false);
        if (res?.data?.clockInOutData?.length > 0) {
          toast.success("Data Filtered Successfully!!");
        } else {
          toast.error("No Data Found for Selected Options!!");
        }
        setFilterData(res?.data?.clockInOutData);
        setCount(res?.data?.clockInOutData?.length);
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
    let dataToExport = [];

    if (filterData && filterData.length > 0) {
      dataToExport = filterData;
    } else if (data && data.length > 0) {
      // Flatten data if it's nested in records
      data.forEach((group) => {
        if (group?.records && group.records.length > 0) {
          dataToExport.push(...group.records);
        }
      });
    }

    if (dataToExport.length === 0) {
      toast.error("No Data Available to Export");
      return;
    }

    setPreLoader(true);
    setTimeout(() => {
      const formattedData = dataToExport.map((item, index) => ({
        "S. No.": index + 1,
        Officer: item?.officerDetails?.firstName || item?.userId?.firstName || "-",
        "User Name": item?.officerDetails?.userName || item?.userId?.userName || "-",
        "Employee #": item?.officerDetails?.employeeNumber || item?.userId?.employeeNumber || "-",
        "Total Minutes": item?.minutesBetween || "0",
        "Total Hours": item?.hoursBetween || "0",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Time Clock Summary");
      XLSX.writeFile(workbook, "Time_Clock_Summary_Report.xlsx");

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
          <TopBar title="Time Clock Summary Reports" toggleSidebar={toggleSidebar} />
      {preLoader && <Loader />}
      <div className="main-sec-allpage">
        <div className="top-bar-sec-flex">
          <h1>Time Clock Summary Reports</h1>
        </div>

        <div className="inner-sec-filter-sec">
          <div className="left-side-filter-sec">
            <div className="left-side-inner-filter">
              <div className="label-filter-sec">
                <label> Officer </label>
              </div>
              <div className="select-filter-sec">
                <select
                  onChange={(e) => setSelectedOfficer(e.target.value)}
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
                  value={selectedClient}
                  onChange={(e) => {
                    setSelectedClient(e.target.value);
                    getSites(e.target.value);
                  }}
                >
                  <option value="" disabled>
                    --All Clients--
                  </option>
                  {clients && clients.length > 0 ? (
                    clients?.map((item) => {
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
                <select
                  value={selectedSite}
                  onChange={(e) => setSelectedSite(e.target.value)}
                  disabled={sites?.length < 1}
                >
                  <option value="" disabled>
                    --All Sites--
                  </option>
                  {sites && sites.length > 0 ? (
                    sites?.map((item) => {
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
        <div className="middle-sec-time-clock">
          <div className="top-sec-middle-time-clock flex-sec">
            <button className="filter-button" onClick={officerHandle}>
              Officer Summary
            </button>
            <button className="filter-button" onClick={clientHandle}>
              Client Summary
            </button>
            <button className="filter-button" onClick={siteHandle}>
              Site Summary
            </button>
            <button className="filter-button" onClick={siteOfficerHandle}>
              Site / Officer Summary
            </button>
            <button className="filter-button" onClick={siteDetailHandle}>
              Site / Officer Detail
            </button>
          </div>
          <div className="inner-sec-middle-time-clock">
            {officer && (
              <div className="time-clock-first-table">
                <div className="flex-sec time-clock-page-btn-top">
                  <button
                    className="filter-button"
                    onClick={exportToExcel}
                    disabled={preLoader}
                  >
                    <img src={icon} alt="icon" className="me-1" />
                    Export to Excel
                  </button>
                </div>
                <table className="table table-bordered table-margin">
                  <thead>
                    <tr className="background-color-row border-table-sec">
                      <th scope="col">Officer</th>
                      <th scope="col">User Name</th>
                      <th scope="col">Employee #</th>
                      <th scope="col">Total Minutes</th>
                      <th scope="col">Total Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filterData?.length > 0 &&
                      filterData?.map((item) => (
                        <>
                          <tr>
                            <td>{item?.officerDetails?.firstName}</td>
                            <td>{item?.officerDetails?.userName}</td>
                            <td>{item?.officerDetails?.employeeNumber}</td>
                            <td>{item?.minutesBetween}</td>
                            <td>{item?.hoursBetween}</td>
                          </tr>
                        </>
                      ))}
                    {preLoader ? (
                      <Loader />
                    ) : (
                      data &&
                      data.length > 0 &&
                      filterData?.length === 0 &&
                      data.map((item) =>
                        item?.records?.map((itemIn) => (
                          <>
                            <tr>
                              <td>{itemIn?.userId?.firstName}</td>
                              <td>{itemIn?.userId?.userName}</td>
                              <td>{itemIn?.userId?.employeeNumber}</td>
                              <td>{itemIn?.minutesBetween}</td>
                              <td>{itemIn?.hoursBetween}</td>
                            </tr>
                          </>
                        ))
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {clientSummary && (
              <div className="time-clock-first-table-2">
                <div className="flex-sec time-clock-page-btn-top">
                  <button className="filter-button">
                    <img src={icon} alt="icon" className="me-1" />
                    Export to Excel
                  </button>
                  <button className="filter-button">
                    <img src={icon} alt="icon" className="me-1" />
                    Export to CSV
                  </button>
                </div>
                <table className="table table-bordered table-margin">
                  <thead>
                    <tr className="background-color-row border-table-sec">
                      <th scope="col">Client</th>
                      <th scope="col">Minutes</th>
                      <th scope="col">Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-1"> sacasc</td>
                      <td className="p-1">sacsac </td>
                      <td className="p-1">sacsac </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
            {siteSummary && (
              <div className="time-clock-first-table-3">
                <div className="flex-sec time-clock-page-btn-top">
                  <button className="filter-button">
                    <img src={icon} alt="icon" className="me-1" />
                    Export to Excel
                  </button>
                  <button className="filter-button">
                    <img src={icon} alt="icon" className="me-1" />
                    Export to CSV
                  </button>
                </div>
                <table className="table table-bordered table-margin">
                  <thead>
                    <tr className="background-color-row border-table-sec">
                      <th scope="col">Client</th>
                      <th scope="col">Site</th>
                      <th scope="col">Minutes</th>
                      <th scope="col">Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-1"> sacasc</td>
                      <td className="p-1"> sacasc</td>
                      <td className="p-1"> sacasc</td>
                      <td className="p-1">sacsac </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
            {officerSummary && (
              <div className="time-clock-first-table-4">
                <div className="flex-sec time-clock-page-btn-top">
                  <button
                    className="filter-button"
                    onClick={exportToExcel}
                    disabled={preLoader}
                  >
                    <img src={icon} alt="icon" className="me-1" />
                    Export to Excel
                  </button>
                </div>
                <table className="table table-bordered table-margin">
                  <thead>
                    <tr className="background-color-row border-table-sec">
                      <th scope="col">Client</th>
                      <th scope="col">Site</th>
                      <th scope="col">Officer</th>
                      <th scope="col">User Name</th>
                      <th scope="col">Employee #</th>
                      <th scope="col">Total Minutes</th>
                      <th scope="col">Total Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filterData?.length > 0 &&
                      filterData?.map((item) => (
                        <>
                          <tr>
                            <td>{item?.clientDetails?.companyName || ""}</td>
                            <td>{item?.siteDetails?.siteName || "-"}</td>
                            <td>{item?.officerDetails?.firstName || ""}</td>
                            <td>{item?.officerDetails?.userName || ""}</td>
                            <td>
                              {item?.officerDetails?.employeeNumber || "-"}
                            </td>
                            <td>{item?.minutesBetween || "-"}</td>
                            <td>{item?.hoursBetween || "-"}</td>
                          </tr>
                        </>
                      ))}
                    {preLoader ? (
                      <Loader />
                    ) : (
                      data &&
                      data.length > 0 &&
                      filterData?.length === 0 &&
                      data.map((item) =>
                        item?.records?.map((itemIn) => (
                          <>
                            <tr>
                              <td>
                                {itemIn?.userId?.clientId?.companyName || ""}
                              </td>
                              <td>{itemIn?.clientSiteId?.siteName || "-"}</td>
                              <td>{itemIn?.userId?.firstName || ""}</td>
                              <td>{itemIn?.userId?.userName || ""}</td>
                              <td>{itemIn?.userId?.employeeNumber || "-"}</td>
                              <td>{itemIn?.minutesBetween || "-"}</td>
                              <td>{itemIn?.hoursBetween || "-"}</td>
                            </tr>
                          </>
                        ))
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {officerDetail && (
              <div className="time-clock-first-table-5">
                <div className="flex-sec time-clock-page-btn-top">
                  <button className="filter-button">
                    <img src={icon} alt="icon" className="me-1" />
                    Export to Excel
                  </button>
                  <button className="filter-button">
                    <img src={icon} alt="icon" className="me-1" />
                    Export to CSV
                  </button>
                </div>
                <table className="table table-bordered table-margin">
                  <thead>
                    <tr className="background-color-row border-table-sec">
                      <th scope="col">Client</th>
                      <th scope="col">Site</th>
                      <th scope="col">Officer</th>
                      <th scope="col">Employee #</th>
                      <th scope="col">Start</th>
                      <th scope="col">End</th>
                      <th scope="col">Minutes</th>
                      <th scope="col">Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-1"> sacasc</td>
                      <td className="p-1"> sacasc</td>
                      <td className="p-1"> sacasc</td>
                      <td className="p-1">sacsac </td>
                      <td className="p-1">sacsac </td>
                      <td className="p-1">sacsac </td>
                      <td className="p-1">sacsac </td>
                      <td className="p-1">sacsac </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
      </div>
    </>
  );
};

export default TimeClockSummaryReportsList;
