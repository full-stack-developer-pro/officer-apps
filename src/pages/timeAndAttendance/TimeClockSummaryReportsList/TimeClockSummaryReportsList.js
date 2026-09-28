import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../../services/data.service";
import { useOfficerContext } from "../../../context/OfficerContext";
import Loader from "../../../common/Loader";
import icon from "../../../images/excel.png";
import { toast } from "react-toastify";
import axios from "axios";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import * as XLSX from "xlsx";
import { DataGrid } from "@mui/x-data-grid";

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
  const [records, setRecords] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [isFilterActive, setIsFilterActive] = useState(false);

  const fetchRecords = (pageNum = 0) => {
    setPreLoader(true);
    if (isFilterActive) {
      const filterParams = {
        clientId: selectedClient,
        clientSiteId: selectedSite,
        userId: selectedOfficer,
        fromDate: selectedEnterFrom,
        toDate: selectedEnterTo,
        page: pageNum + 1,
        limit: 15,
      };
      DataService.trackFilter(filterParams)
        .then((res) => {
          setRecords(res?.data?.data || res?.data?.clockInOutData || []);
          setTotalCount(res?.data?.count ?? res?.data?.dataCounts ?? 0);
          setPreLoader(false);
        })
        .catch((error) => {
          console.error("Error filtering records:", error);
          setPreLoader(false);
        });
    } else {
      DataService.timeClockSummary(pageNum + 1, 15)
        .then((res) => {
          setRecords(res?.data?.data || []);
          setTotalCount(res?.data?.count || 0);
          setPreLoader(false);
        })
        .catch((error) => {
          console.error("Error fetching summary:", error);
          setPreLoader(false);
        });
    }
  };

  useEffect(() => {
    fetchRecords(page);
  }, [page]);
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
  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  useEffect(() => {
    if (cachedOfficers && cachedOfficers.length > 0) {
      setOfficerData(cachedOfficers);
    }
  }, [cachedOfficers]);

  const getOfficers = () => {
    fetchOfficers().then((data) => {
      if (data && data.length > 0) {
        setOfficerData(data);
      }
    });
  };
  const [filterData, setFilterData] = useState([]);
  const getFilter = (e) => {
    e.preventDefault();
    setIsFilterActive(true);
    setPage(0);
    fetchRecords(0);
  };
  const exportToExcel = () => {
    let dataToExport = records;

    if (!dataToExport || dataToExport.length === 0) {
      toast.error("No Data Available to Export");
      return;
    }

    setPreLoader(true);
    setTimeout(() => {
      const formattedData = dataToExport.map((item, index) => ({
        "S. No.": index + 1,
        Officer:
          item?.officerDetails?.firstName || item?.userId?.firstName || "-",
        "User Name":
          item?.officerDetails?.userName || item?.userId?.userName || "-",
        "Employee #":
          item?.officerDetails?.employeeNumber ||
          item?.userId?.employeeNumber ||
          "-",
        "Total Minutes": item?.minutesBetween || "0",
        "Total Time": item?.hoursBetween || "0",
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
          <TopBar
            title="Time Clock Summary Reports"
            toggleSidebar={toggleSidebar}
          />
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
                    <i className="fas fa-filter me-1"></i> Apply Filter
                  </button>
                </div>
              </div>
            </div>
            <div className="middle-sec-time-clock">
              <div className="top-sec-middle-time-clock flex-sec">
                <button
                  className={`filter-button ${officer ? "active" : ""}`}
                  onClick={officerHandle}
                >
                  Officer Summary
                </button>
                <button
                  className={`filter-button ${clientSummary ? "active" : ""}`}
                  onClick={clientHandle}
                >
                  Client Summary
                </button>
                <button
                  className={`filter-button ${siteSummary ? "active" : ""}`}
                  onClick={siteHandle}
                >
                  Site Summary
                </button>
                <button
                  className={`filter-button ${officerSummary ? "active" : ""}`}
                  onClick={siteOfficerHandle}
                >
                  Site / Officer Summary
                </button>
                <button
                  className={`filter-button ${officerDetail ? "active" : ""}`}
                  onClick={siteDetailHandle}
                >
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
                    <div
                      style={{ height: 600, width: "100%", background: "#fff" }}
                    >
                      <DataGrid
                        rows={records}
                        columns={[
                          {
                            field: "sno",
                            headerName: "#",
                            width: 70,
                            renderCell: (params) => {
                              return (
                                page * 15 + (records.indexOf(params.row) + 1)
                              );
                            },
                          },
                          {
                            field: "officer",
                            headerName: "Officer",
                            flex: 1,
                            minWidth: 130,
                            valueGetter: (params) =>
                              params.row?.officerDetails?.firstName ||
                              params.row?.userId?.firstName ||
                              "-",
                          },
                          {
                            field: "userName",
                            headerName: "User Name",
                            flex: 1,
                            minWidth: 130,
                            valueGetter: (params) =>
                              params.row?.officerDetails?.userName ||
                              params.row?.userId?.userName ||
                              "-",
                          },
                          {
                            field: "employeeNumber",
                            headerName: "Employee #",
                            flex: 1,
                            minWidth: 120,
                            valueGetter: (params) =>
                              params.row?.officerDetails?.employeeNumber ||
                              params.row?.userId?.employeeNumber ||
                              "-",
                          },
                          {
                            field: "totalMinutes",
                            headerName: "Total Minutes",
                            flex: 1,
                            minWidth: 120,
                            valueGetter: (params) =>
                              params.row?.minutesBetween || "0",
                          },
                          {
                            field: "totalTime",
                            headerName: "Total Time",
                            flex: 1,
                            minWidth: 120,
                            valueGetter: (params) =>
                              params.row?.hoursBetween || "0",
                          },
                        ]}
                        getRowId={(row) => row._id}
                        paginationMode="server"
                        rowCount={totalCount}
                        paginationModel={{ page, pageSize: 15 }}
                        onPaginationModelChange={(model) => setPage(model.page)}
                        loading={preLoader}
                        disableRowSelectionOnClick
                        sx={{
                          "& .MuiDataGrid-columnHeaderTitle": {
                            fontWeight: "bold",
                            color: "#000",
                          },
                        }}
                      />
                    </div>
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
                    <div className="tableScroller">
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
                    <div className="tableScroller">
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
                    <div
                      style={{ height: 600, width: "100%", background: "#fff" }}
                    >
                      <DataGrid
                        rows={records}
                        columns={[
                          {
                            field: "sno",
                            headerName: "#",
                            width: 60,
                            renderCell: (params) => {
                              return (
                                page * 15 + (records.indexOf(params.row) + 1)
                              );
                            },
                          },
                          {
                            field: "client",
                            headerName: "Client",
                            width: 150,
                            valueGetter: (params) =>
                              params.row?.clientDetails?.companyName ||
                              params.row?.userId?.clientId?.companyName ||
                              "-",
                          },
                          {
                            field: "site",
                            headerName: "Site",
                            width: 150,
                            valueGetter: (params) =>
                              params.row?.siteDetails?.siteName ||
                              params.row?.clientSiteId?.siteName ||
                              "-",
                          },
                          {
                            field: "officer",
                            headerName: "Officer",
                            width: 150,
                            valueGetter: (params) =>
                              params.row?.officerDetails?.firstName ||
                              params.row?.userId?.firstName ||
                              "-",
                          },
                          {
                            field: "userName",
                            headerName: "User Name",
                            width: 150,
                            valueGetter: (params) =>
                              params.row?.officerDetails?.userName ||
                              params.row?.userId?.userName ||
                              "-",
                          },
                          {
                            field: "employeeNumber",
                            headerName: "Employee #",
                            width: 120,
                            valueGetter: (params) =>
                              params.row?.officerDetails?.employeeNumber ||
                              params.row?.userId?.employeeNumber ||
                              "-",
                          },
                          {
                            field: "totalMinutes",
                            headerName: "Total Minutes",
                            width: 130,
                            valueGetter: (params) =>
                              params.row?.minutesBetween || "0",
                          },
                          {
                            field: "totalTime",
                            headerName: "Total Time",
                            width: 130,
                            valueGetter: (params) =>
                              params.row?.hoursBetween || "0",
                          },
                        ]}
                        getRowId={(row) => row._id}
                        paginationMode="server"
                        rowCount={totalCount}
                        paginationModel={{ page, pageSize: 15 }}
                        onPaginationModelChange={(model) => setPage(model.page)}
                        loading={preLoader}
                        disableRowSelectionOnClick
                        sx={{
                          "& .MuiDataGrid-columnHeaderTitle": {
                            fontWeight: "bold",
                            color: "#000",
                          },
                        }}
                      />
                    </div>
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
                    <div className="tableScroller">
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
