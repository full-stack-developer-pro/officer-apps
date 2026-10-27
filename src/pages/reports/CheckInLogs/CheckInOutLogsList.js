import React, { useEffect, useState, useRef } from "react";
import DataService from "../../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import axios from "axios";
import icon from "../../../images/excel.png";
import Loader from "../../../common/Loader";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import * as XLSX from "xlsx";

const CheckInOutLogsList = () => {
  const filterRef = useRef(null);
  const [count, setCount] = useState([]);
  const [isFilterVisible, setIsFilterVisible] = useState("");
  const [fieldData, setFieldData] = useState([]);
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
  const [qrNameList, setqrNameList] = useState([]);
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
    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);

  useEffect(() => {
    getCheckInOutLogs();
  }, []);

  const getCheckInOutLogs = () => {
    setPreLoader(true);
    DataService.getCheckInOutLog()
      .then((data) => {
        const checkInOutLogs = data?.data?.data || [];
        setFieldData(data?.data?.data);
        setCount(data?.data?.data?.length);
        setPreLoader(false);
        const qrNames = [
          ...new Set(
            checkInOutLogs.map((log) => log?.qrCodeId?.codeName).filter(Boolean)
          ),
        ];
        setqrNameList(qrNames);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
        setPreLoader(false);
      });
  };
  const getFilter = (e) => {
    e.preventDefault();
    setLoading(true);
    setPreLoader(true);
    const data = {
      clientId: selectedClient,
      clientSiteId: selectedSite,
      qrCodeId: selectedOfficer,
      inDateFrom: selectedEnterFrom,
      inDateTo: selectedEnterTo,
    };
    DataService.checkInOutFilter(data)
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
      const formattedData = fieldData
        .slice()
        .reverse()
        .map((item, index) => ({
          "S. No.": index + 1,
          Client:
            item?.clientSiteId?.clientId?.companyName ||
            item?.clientDetails?.companyName ||
            "-",
          Site:
            item?.clientSiteId?.siteName || item?.siteDetails?.siteName || "-",
          "In Date": item?.inScanDate
            ? moment(item.inScanDate).format("MMM D, YYYY, h:mm:ss A")
            : "-",
          "Out Date": item?.outScanDate
            ? moment(item.outScanDate).format("MMM D, YYYY, h:mm:ss A")
            : "-",
          "Name/Code": item?.qrCodeId?.codeName || "-",
          "Scanned In By": item?.inUserId?.firstName || "-",
          "Scanned Out By": item?.outUserId?.firstName || "-",
        }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Check In Out Logs");
      XLSX.writeFile(workbook, "Check_In_Out_Logs.xlsx");

      setPreLoader(false);
    }, 1000);
  };

  return (
    <>
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Live Feed" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Check In/Out Logs</h1>
              <button className="filter-btn" onClick={toggleFilter}>
                <i
                  className={` filter-icon fas fa-caret-${isFilterVisible ? "up" : "down"
                    }`}
                ></i>
                {isFilterVisible ? " Hide Filter" : " Show Filter"}
              </button>
            </div>
            <div
              ref={filterRef}
              className={`${isFilterVisible ? "" : "activated"
                } filter-main-sec`}
            >
              <div className="inner-sec-filter-sec">
                <div className="left-side-filter-sec">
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
                      <label> Name: </label>
                    </div>
                    <div className="select-filter-sec">
                      <select
                        onChange={handleChangeOfficer}
                        value={selectedOfficer}
                      >
                        <option value="" disabled>
                          --All Names:--
                        </option>
                        {qrNameList && qrNameList.length > 0 ? (
                          qrNameList.map((item) => {
                            return (
                              <>
                                <option key={item} value={item}>
                                  {item}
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
              <button className="filter-button">Record Count: {count}</button>
            </div>
            <table className="table table-bordered table-margin">
              <thead>
                <tr className="background-color-row">
                  <th scope="col">Client</th>
                  <th scope="col">Site</th>
                  <th scope="col">In Date</th>
                  <th scope="col">Out Date</th>
                  <th scope="col">Name/Code</th>
                  <th scope="col">Scanned In By</th>
                  <th scope="col">Scanned Out By</th>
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
                          {item?.clientSiteId?.clientId?.companyName ||
                            item?.clientDetails?.companyName}
                        </td>
                        <td>
                          {item?.clientSiteId?.siteName ||
                            item?.siteDetails?.siteName}
                        </td>
                        <td>
                          {item?.inScanDate
                            ? moment(item?.inScanDate).format(
                              "MMM D, YYYY, h:mm:ss A"
                            )
                            : "-"}
                        </td>
                        <td>
                          {item?.outScanDate
                            ? moment(item?.outScanDate).format(
                              "MMM D, YYYY, h:mm:ss A"
                            )
                            : "-"}
                        </td>
                        <td>{item?.qrCodeId?.codeName}</td>
                        <td>
                          {item?.inUserId ? item?.inUserId?.firstName : "-"}
                        </td>
                        <td>
                          {item?.outUserId ? item?.outUserId?.firstName : "-"}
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
    </>
  );
};

export default CheckInOutLogsList;
