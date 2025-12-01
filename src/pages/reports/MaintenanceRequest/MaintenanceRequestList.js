import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import MaintenanceRequestPopUp from "./MaintenanceRequestPopUp";
import Loader from "../../../common/Loader";
import axios from "axios";
import icon from "../../../images/excel.png";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import * as XLSX from "xlsx";
import {
  Autocomplete,
  TextField,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

const MaintenanceRequestList = () => {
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
  const [clientData, setClientData] = useState([]);
  const [sitesData, setSitesData] = useState([]);
  const [maintenanceTypeData, setMaintenanceTypeData] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [selectedMaintenanceType, setSelectedMaintenanceType] = useState("");
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectedEnterTo] = useState("");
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
    document.title = "Dashboard";
    getMaintenancetReport();
  }, []);

  useEffect(() => {
    getClients();
    getMaintenanceType();
  }, []);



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
  const getMaintenanceType = () => {
    DataService.getMaintenanceType()
      .then((data) => {
        setMaintenanceTypeData(data?.data?.data);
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

  const getMaintenancetReport = () => {
    setPreLoader(true);
    DataService.getMaintenancetReport()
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
    DataService.deletetMaintenancetReport(userId).then(
      () => {
        toast.success(`Item Deleted successfully`);
        setLoading(false);
        setPreLoader(false);
        getMaintenancetReport();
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
      maintenanceTypeId: selectedMaintenanceType,
      fromDate: selectedEnterFrom,
      toDate: selectedEnterTo,
    };
    DataService.maintenanceFilter(data)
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
    if (!data || data.length === 0) {
      toast.error("No Data Available to Export");
      return;
    }

    setPreLoader(true);
    setTimeout(() => {
      const formattedData = data.map((item, index) => ({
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
        Type:
          item?.clientSiteId?.clientId?.companyName ||
          item?.typeDetails?.typeName ||
          "-",
        "Other Type": item?.typeIfOther || "-",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Maintenance Requests");
      XLSX.writeFile(workbook, "Maintenance_Report.xlsx");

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
          <TopBar title="Maintenance Requests" toggleSidebar={toggleSidebar} />

          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Maintenance Requests</h1>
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
                    <label className="form-label fw-bold">Client</label>
                    <Autocomplete
                      options={clientData || []}
                      getOptionLabel={(opt) => opt?.companyName || ""}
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
                      sx={{ background: "#fff", mb: 1 }}
                      disabled={sitesData?.length < 1}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-bold">Maintenance Type</label>
                    <Autocomplete
                      options={maintenanceTypeData || []}
                      getOptionLabel={(opt) => opt?.typeName || ""}
                      value={
                        maintenanceTypeData?.find((t) => t?._id === selectedMaintenanceType) || null
                      }
                      onChange={(e, newValue) =>
                        setSelectedMaintenanceType(newValue?._id || "")
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="--All Maintenance Types--"
                          size="small"
                          variant="outlined"
                        />
                      )}
                      sx={{ background: "#fff", mb: 1 }}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />
                    <label className="form-label fw-bold">Entered From</label>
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
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-bold">Entered To</label>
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
            <div className="inner-sec-middle-home">
              <button className="filter-button" onClick={exportToExcel}>
                <img src={icon} alt="icon" className="me-1" />
                Export
              </button>
              <button className="filter-button">Record Count: {count}</button>
            </div>
            <table className="table table-bordered table-margin">
              <thead>
                <tr className="background-color-row">
                  <th scope="col">Date Entered</th>
                  <th scope="col">Client</th>
                  <th scope="col">Site</th>
                  <th scope="col">Officer</th>
                  <th scope="col">Type</th>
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
                        <td>
                          {" "}
                          {item?.clientSiteId?.clientId?.companyName ||
                            item?.typeDetails?.typeName}
                        </td>
                        <td>{item?.typeIfOther}</td>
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
          </div >
        </div >
      </div >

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
                This action will delete all details about the Maintenancet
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

      {
        dailyPopUp && (
          <MaintenanceRequestPopUp
            setDailyPopUp={setDailyPopUp}
            selectedEdit={selectedEdit}
          />
        )
      }
    </>
  );
};

export default MaintenanceRequestList;
