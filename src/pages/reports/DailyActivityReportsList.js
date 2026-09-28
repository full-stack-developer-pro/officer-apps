import { useEffect, useState, useRef } from "react";
import DataService from "../../services/data.service";
import { useOfficerContext } from "../../context/OfficerContext";
import DailyActivityReportPopUp from "./DailyActivityReportPopUp";
import moment from "moment";
import { toast } from "react-toastify";
import Loader from "../../common/Loader";
import axios from "axios";
import icon from "../../images/excel.png";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import * as XLSX from "xlsx";
import {
  Autocomplete,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

import Pagination from "../../components/Pagination";

const DailyActivityReportsList = () => {
  const filterRef = useRef(null);
  const [data, setData] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalRecords, setTotalRecords] = useState(0);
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
    getOfficers();
    getClients();
    getObservationType();
  }, []);

  useEffect(() => {
    getDailyActivityReport();
  }, [page, limit]);

  const handleChangeObservation = (event) => {
    setSelectedObservation(event.target.value);
  };

  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  useEffect(() => {
    if (cachedOfficers && cachedOfficers.length > 0) {
      setOfficers(cachedOfficers);
    }
  }, [cachedOfficers]);

  const getOfficers = () => {
    fetchOfficers().then((data) => {
      if (data && data.length > 0) {
        setOfficers(data);
      }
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
        const filteredList = res?.data || [];
        setData(filteredList);
        setCount(filteredList.length);
        setTotalRecords(filteredList.length);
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
  const getSites = (id) => {
    DataService.getSitesByClientId(id)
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
    DataService.getDailyActivityReport({ page, limit })
      .then((res) => {
        const list = res?.data?.data || [];
        const countVal =
          res?.data?.count ??
          res?.data?.totalRecords ??
          res?.data?.totalCount ??
          res?.data?.total ??
          (Array.isArray(list) ? list.length : 0);
        setData(list);
        setCount(countVal);
        setTotalRecords(countVal);
        setPreLoader(false);
      })
      .catch((error) => {
        console.error("Error fetching Daily Activity report:", error);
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
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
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
                  className={` filter-icon fas fa-caret-${isFilterVisible ? "up" : "down"
                    }`}
                ></i>
                {isFilterVisible ? " Hide Filter" : " Show Filter"}
              </button>
            </div>
            <div
              ref={filterRef}
              className={`${isFilterVisible ? "activated" : ""
                } filter-main-sec`}
            >
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label fw-bold">Officer</label>
                    <Autocomplete
                      options={officers || []}
                      getOptionLabel={(opt) =>
                        `${opt?.firstName || ""} ${opt?.lastName || ""}`
                      }
                      getOptionKey={(opt) => opt?._id}
                      value={
                        officers?.find((o) => o?._id === selectedOfficer) ||
                        null
                      }
                      onChange={(e, newValue) =>
                        setSelectedOfficer(newValue?._id || "")
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="--All Officers--"
                          size="small"
                          variant="outlined"
                        />
                      )}
                      sx={{ background: "#fff", mb: 1 }}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />

                    <label className="form-label fw-bold">Client</label>
                    <Autocomplete
                      options={clientData || []}
                      getOptionLabel={(opt) => opt?.companyName || ""}
                      getOptionKey={(opt) => opt?._id}
                      value={
                        clientData?.find((c) => c?._id === selectedClient) || null
                      }
                      onChange={(e, newValue) => {
                        setSelectedClient(newValue?._id || "");
                        setSelectedSite("");
                        setSitesData([]);
                        if (newValue?._id) getSites(newValue._id);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="--All Clients--"
                          size="small"
                          variant="outlined"
                        />
                      )}
                      sx={{ background: "#fff", mb: 1 }}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />

                    <label className="form-label fw-bold">Site</label>
                    <Autocomplete
                      options={sitesData || []}
                      getOptionLabel={(opt) => opt?.siteName || ""}
                      getOptionKey={(opt) => opt?._id}
                      value={
                        sitesData?.find((s) => s?._id === selectedSite) || null
                      }
                      onChange={(e, newValue) =>
                        setSelectedSite(newValue?._id || "")
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="--All Sites--"
                          size="small"
                          variant="outlined"
                        />
                      )}
                      sx={{ background: "#fff" }}
                      disabled={sitesData?.length < 1}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-bold">Observation Type</label>
                    <Autocomplete
                      options={observationData || []}
                      getOptionLabel={(opt) => opt?.typeName || ""}
                      getOptionKey={(opt) => opt?._id}
                      value={
                        observationData?.find((o) => o?._id === selectedObservation) || null
                      }
                      onChange={(e, newValue) =>
                        setSelectedObservation(newValue?._id || "")
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="--All Observations--"
                          size="small"
                          variant="outlined"
                        />
                      )}
                      sx={{ background: "#fff", mb: 1 }}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />
                    <label className="form-label fw-bold">From</label>
                    <DatePicker
                      format="MM-DD-YYYY"
                      value={
                        selectedEnterFrom ? dayjs(selectedEnterFrom) : null
                      }
                      onChange={(newValue) =>
                        setSelectedEnterFrom(
                          newValue ? newValue.format("YYYY-MM-DD") : ""
                        )
                      }
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: { background: "#fff", mb: 1 },
                        },
                      }}
                    />
                    <label className="form-label fw-bold">To</label>
                    <DatePicker
                      format="MM-DD-YYYY"
                      value={selectedEnterTo ? dayjs(selectedEnterTo) : null}
                      onChange={(newValue) =>
                        setSelectedEnterTo(
                          newValue ? newValue.format("YYYY-MM-DD") : ""
                        )
                      }
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: { background: "#fff", mb: 1 },
                        },
                      }}
                    />

                  </div>

                  <div className="col-md-3">

                    <button
                      className="btn btn-primary w-100"
                      style={{ marginTop: "33px" }}
                      onClick={getFilter}
                    >
                      Apply Filter
                    </button>
                  </div>
                </div>
              </LocalizationProvider>
            </div>
          </div>
          <div className="middle-sec-home">
            <div className="inner-sec-middle-home flex-sec">
              <button className="filter-button" onClick={exportToExcel}>
                <img src={icon} alt="icon" className="me-1" />
                Export
              </button>

              <p>Record Count: {count}</p>
            </div>

            <div className="mb-2">
              <Pagination
                page={page}
                limit={limit}
                totalRecords={totalRecords || (typeof count === "number" ? count : 0)}
                onPageChange={(newPage) => setPage(newPage)}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setPage(1);
                }}
              />
            </div>
            <div className="tableScroller">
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
                          <td style={{ whiteSpace: "nowrap" }}>
                            <div className="d-flex align-items-center gap-2">
                              <button
                                className="filter-button"
                                onClick={() => confirmDelete(item?._id)}
                              >
                                <i className="far fa-times-circle"></i> Delete
                              </button>
                              <button
                                className="filter-button"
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
                            </div>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center" }}>
                        No data found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              page={page}
              limit={limit}
              totalRecords={totalRecords || (typeof count === "number" ? count : 0)}
              onPageChange={(newPage) => setPage(newPage)}
              onLimitChange={(newLimit) => {
                setLimit(newLimit);
                setPage(1);
              }}
            />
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
