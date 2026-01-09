import { useEffect, useState, useRef } from "react";
import DataService from "../../../services/data.service";
import Loader from "../../../common/Loader";
import ShiftIcon from "../../../images/IconShift.png";
import LunchIcon from "../../../images/IconLunch.png";
import BreakIcon from "../../../images/IconBreak.png";
import icon from "../../../images/excel.png";
import moment from "moment";
import { toast } from "react-toastify";
import { GoogleMap, Marker } from "@react-google-maps/api";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import * as XLSX from "xlsx";
import { Modal } from "react-bootstrap";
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
import { DateTimePicker } from "@mui/x-date-pickers";
import Spinner from "../../../sections/Spinner";

const ClockInOutTimesList = () => {
  const filterRef = useRef(null);
  const [selectedOption, setSelectedOption] = useState("");
  const [openSections, setOpenSections] = useState({ 0: true });
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [clockEntry, setClockEntry] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [deleteEntryPop, setDeleteEntryPop] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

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
    getAllClients();
    getOfficers();
  }, []);
  useEffect(() => {
    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);
  const [preLoader, setPreLoader] = useState(false);
  const [data, setData] = useState([]);
  const [count, setCount] = useState("");
  const [filterData, setFilterData] = useState([]);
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
  const [clients, setClients] = useState([]);
  const [sites, setSites] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [officerData, setOfficerData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectdEnterTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [detailsPopup, setDetailsPopup] = useState(false);
  const [editPopup, setEditPopup] = useState(false);
  const [addPopup, setAddPopup] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const formatWithTZ = (dateString) => {
    if (!dateString) return undefined;
    const m = moment(dateString);
    return m.isValid() ? m.format("YYYY-MM-DDTHH:mm:ssZ") : undefined;
  };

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
  const [coordinates, setCoordinates] = useState({
    in: { lat: 37.7749, lng: -122.4194 },
    out: { lat: 37.7849, lng: -122.4294 },
  });
  const containerStyle = {
    width: "100%",
    height: "400px",
  };

  const center = {
    lat: (coordinates.in.lat + coordinates.out.lat) / 2,
    lng: (coordinates.in.lng + coordinates.out.lng) / 2,
  };
  const handleDeleteEntry = () => {
    if (!deleteId) return;

    setDeleteLoading(true);
    setPreLoader(true);

    DataService.deleteClockSummary(deleteId)
      .then(() => {
        toast.success("Entry Deleted Successfully!!");
        timeClockSummaryList();

        setDeleteLoading(false);
        setPreLoader(false);
        setDeleteEntryPop(false);
        setDeleteId(null);
      })
      .catch((error) => {
        const resMessage =
          (error.response && error.response.data && error.response.data.msg) ||
          error.message ||
          error.toString();

        toast.error(resMessage);
        setDeleteLoading(false);
        setPreLoader(false);
      });
  };

  const [inTime, setInTime] = useState("");
  const [outTime, setOutTime] = useState("");
  const [inType, setInType] = useState("");
  const [outType, setOutType] = useState("");
  const [comments, setComments] = useState("");
  const [addOfficerId, setAddOfficerId] = useState("");
  const [addSiteId, setAddSiteId] = useState("");
  const [addClientId, setAddClientId] = useState("");
  const settingData = (item) => {
    const momentIn = moment(item?.inDateLocal);
    const momentOut = moment(item?.outDateLocal);
    setInTime(momentIn?.format("YYYY-MM-DDTHH:mm"));
    setOutTime(momentOut?.format("YYYY-MM-DDTHH:mm"));
    setInType(item?.clockInType);
    setOutType(item?.clockOutType);
    setComments(item?.comment);
    setSelectedReport(item);
    setEditPopup(true);
  };
  const handleUpdate = (e) => {
    e.preventDefault();
    if (!inTime) {
      return toast.error("Please select Start Time!");
    }

    // if (inTime && !inType) {
    //   return toast.error("Please select Start Type!");
    // }

    // if (outTime && !outType) {
    //   return toast.error("Please select End Type!");
    // }

    setLoading(true);
    setPreLoader(true);

    const dateIn = new Date(inTime);
    const dateOut = new Date(outTime);

    const isValidDate = (d) => d instanceof Date && !isNaN(d);

    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    let data = {
      inDateLocal: isValidDate(dateIn) ? formatWithTZ(inTime) : undefined,
      outDateLocal: isValidDate(dateOut) ? formatWithTZ(outTime) : undefined,
      day: isValidDate(dateIn) ? dayNames[dateIn.getDay()] : undefined,
      comment: comments || undefined,
      clockInType: inType ? Number(inType) : undefined,
      clockOutType: outType ? Number(outType) : undefined,
    };

    data = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined && v !== "")
    );

    DataService.updateClockSummary(selectedReport?._id, data)
      .then((res) => {
        toast.success("Entry Updated Successfully!!");
        setLoading(false);
        setPreLoader(false);
        setEditPopup(false);
        setSelectedReport(null);
        resetFields();
        timeClockSummaryList();
      })
      .catch((error) => {
        setLoading(false);
        setPreLoader(false);
        toast.error(
          error?.response?.data?.message ||
            error.message ||
            "Something went wrong"
        );
      });
  };

  const handleAddNew = (e) => {
    e.preventDefault();
    if (!addOfficerId) {
      return toast.error("Please select an Officer!");
    }

    if (!addSiteId) {
      return toast.error("Please select a Site!");
    }

    if (!inTime) {
      return toast.error("Please select Start Time!");
    }

    // if (inTime && !inType) {
    //   return toast.error("Please select Start Type!");
    // }

    // if (outTime && !outType) {
    //   return toast.error("Please select End Type!");
    // }
    setLoading(true);
    setPreLoader(true);

    const dateIn = new Date(inTime);
    const dateOut = new Date(outTime);

    const isValidDate = (d) => d instanceof Date && !isNaN(d);

    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    let data = {
      userId: addOfficerId,
      clientSiteId: addSiteId,
      inDateLocal: isValidDate(dateIn) ? formatWithTZ(inTime) : undefined,
      outDateLocal: isValidDate(dateOut) ? formatWithTZ(outTime) : undefined,
      day: isValidDate(dateIn) ? dayNames[dateIn.getDay()] : undefined,
      comment: comments || undefined,
      clockInType: inType ? Number(inType) : undefined,
      clockOutType: outType ? Number(outType) : undefined,
    };

    data = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined && v !== "")
    );

    DataService.addClockSummary(data)
      .then((res) => {
        toast.success("Clock Entry added Successfully!!");
        setLoading(false);
        setPreLoader(false);
        setAddPopup(false);
        resetFields();
        timeClockSummaryList();
      })
      .catch((error) => {
        setLoading(false);
        setPreLoader(false);
        toast.error(
          error?.response?.data?.message ||
            error.message ||
            "Something went wrong"
        );
      });
  };

  const resetFields = () => {
    setInTime(null);
    setOutTime(null);
    setInType("");
    setOutType("");
    setComments("");
  };

  const exportToExcel = () => {
    let dataToExport = [];

    if (filterData && filterData.length > 0) {
      dataToExport = filterData;
    } else if (data && data.length > 0) {
      dataToExport = data;
    }

    if (dataToExport.length === 0) {
      toast.error("No Data Available to Export");
      return;
    }

    setPreLoader(true);
    setTimeout(() => {
      const formattedData = dataToExport.map((item, index) => ({
        "S. No.": index + 1,
        Officer:
          item?.officerDetails?.firstName || item?.userId?.firstName || "-",
        Site:
          item?.siteDetails?.siteName || item?.clientSiteId?.siteName || "-",
        "Time In": item?.inDateLocal
          ? moment.parseZone(item.inDateLocal).format("MMM D, YYYY, h:mm:ss A")
          : "-",

        "Time Out": item?.outDateLocal
          ? moment.parseZone(item.outDateLocal).format("MMM D, YYYY, h:mm:ss A")
          : "-",

        "Location Rating In": item?.locationRatingIn || "-",
        "Location Rating Out": item?.locationRatingOut || "-",
        Minutes: item?.minutesBetween || "0",
        "Total Time": item?.hoursBetween || "0",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Clock In Out Times");
      XLSX.writeFile(workbook, "Clock_In_Out_Report.xlsx");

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
          <TopBar title="Clock In/Out Times" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Clock In/Out Times</h1>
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
                isFilterVisible ? "activated" : ""
              } filter-main-sec`}
            >
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label fw-bold">Officer</label>
                    <Autocomplete
                      options={officerData || []}
                      getOptionLabel={(opt) =>
                        `${opt?.firstName || ""} ${opt?.lastName || ""}`
                      }
                      value={
                        officerData?.find((o) => o?._id === selectedOfficer) ||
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
                      options={clients || []}
                      getOptionLabel={(opt) => opt?.companyName || ""}
                      value={
                        clients?.find((c) => c?._id === selectedClient) || null
                      }
                      onChange={(e, newValue) => {
                        setSelectedClient(newValue?._id || "");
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
                      sx={{ background: "#fff" }}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-bold">Site</label>
                    <Autocomplete
                      options={sites || []}
                      getOptionLabel={(opt) => opt?.siteName || ""}
                      value={
                        sites?.find((s) => s?._id === selectedSite) || null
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
                      disabled={sites?.length < 1}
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
                          sx: { background: "#fff" },
                        },
                      }}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-bold">To</label>
                    <DatePicker
                      format="MM-DD-YYYY"
                      value={selectedEnterTo ? dayjs(selectedEnterTo) : null}
                      onChange={(newValue) =>
                        setSelectdEnterTo(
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
            <div className="inner-sec-middle-home flex-sec">
              <button
                className="filter-button"
                onClick={exportToExcel}
                disabled={preLoader}
              >
                <img src={icon} alt="icon" className="me-1" />
                Export
              </button>
              <button
                className="filter-button"
                onClick={() => setAddPopup(true)}
              >
                <i className="fas fa-plus-circle client-add-icon"></i> Add Clock
                Entry
              </button>

              <p>Record Count: {count}</p>
            </div>
            <table className="table table-bordered table-margin">
              <thead>
                <tr>
                  <th className="common-col-clock" scope="col">
                    Officer
                  </th>
                  <th className="common-col-clock" scope="col">
                    Site
                  </th>
                  <th className="common-col-clock" scope="col">
                    Time In
                  </th>
                  <th className="common-col-clock" scope="col">
                    Time Out
                  </th>
                  <th className="common-col-clock" scope="col">
                    Location Rating In
                  </th>
                  <th className="common-col-clock" scope="col">
                    Location Rating Out
                  </th>
                  <th className="common-col-clock" scope="col">
                    Minutes
                  </th>
                  <th className="common-col-clock" scope="col">
                    Total Time
                  </th>
                  <th className="last-col-clock" scope="col"></th>
                </tr>
              </thead>
              <tbody>
                {filterData?.length > 0 &&
                  filterData?.map((item, i) => (
                    <tr key={i}>
                      <td>{item?.officerDetails?.firstName}</td>
                      <td>{item?.siteDetails?.siteName}</td>
                      <td>
                        <div className="inOut">
                          <div className="inOutL">
                            {item?.clockInType && (
                              <img
                                src={
                                  item.clockInType === 1
                                    ? ShiftIcon
                                    : item.clockInType === 2
                                    ? LunchIcon
                                    : item.clockInType === 3
                                    ? BreakIcon
                                    : undefined
                                }
                                alt="Clock In Type Icon"
                              />
                            )}
                          </div>
                          <div className="inOutR">
                            {item?.inDateLocal &&
                              moment
                                .parseZone(item?.inDateLocal)
                                .format("MMM D, YYYY, h:mm:ss A")}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="inOut">
                          <div className="inOutL">
                            {item?.clockOutType && (
                              <img
                                src={
                                  item.clockOutType === 1
                                    ? ShiftIcon
                                    : item.clockOutType === 2
                                    ? LunchIcon
                                    : item.clockOutType === 3
                                    ? BreakIcon
                                    : undefined
                                }
                                alt="Clock Out Type Icon"
                              />
                            )}
                          </div>
                          <div className="inOutR">
                            {item?.outDateLocal &&
                              moment
                                .parseZone(item?.outDateLocal)
                                .format("MMM D, YYYY, h:mm:ss A")}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`locationIn ${
                            item?.locationRatingIn === "Very Good"
                              ? "vg"
                              : item?.locationRatingIn === "Good"
                              ? "g"
                              : item?.locationRatingIn === "Average"
                              ? "a"
                              : ""
                          }`}
                        ></span>
                        {item?.locationRatingIn}
                      </td>
                      <td>
                        <span
                          className={`locationIn ${
                            item?.locationRatingOut === "Very Good"
                              ? "vg"
                              : item?.locationRatingOut === "Good"
                              ? "g"
                              : item?.locationRatingOut === "Average"
                              ? "a"
                              : ""
                          }`}
                        ></span>
                        {item?.locationRatingOut}
                      </td>
                      <td>{item?.minutesBetween}</td>
                      <td>{item?.hoursBetween}</td>
                      <td>
                        <button
                          className="filter-button table-btn-margin"
                          onClick={() => {
                            settingData(item);
                          }}
                        >
                          <i className="fas fa-pencil-alt"></i> Edit
                        </button>
                        <button
                          className="filter-button table-btn-margin"
                          onClick={() => {
                            setDeleteId(item?._id);
                            setDeleteEntryPop(true);
                          }}
                        >
                          <i className="far fa-times-circle"></i> Delete
                        </button>

                        <button
                          className="filter-button table-btn-margin"
                          onClick={() => {
                            setDetailsPopup(true);
                            setSelectedReport(item);
                            setCoordinates({
                              in: {
                                lat: item?.latitude,
                                lng: item?.longitude,
                              },
                              out: {
                                lat: item?.outLatitude,
                                lng: item?.outLongitude,
                              },
                            });
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                {preLoader ? (
                  <Loader />
                ) : (
                  data &&
                  data.length > 0 &&
                  filterData?.length === 0 &&
                  data?.map((item, i) => (
                    <tr key={i}>
                      <td>{item?.userId?.firstName}</td>
                      <td>{item?.clientSiteId?.siteName}</td>
                      <td>
                        <div className="inOut">
                          <div className="inOutL">
                            {item?.clockInType && (
                              <img
                                src={
                                  item?.clockInType === 1
                                    ? ShiftIcon
                                    : item?.clockInType === 2
                                    ? LunchIcon
                                    : item?.clockInType === 3
                                    ? BreakIcon
                                    : undefined
                                }
                                alt="Clock In Type Icon"
                              />
                            )}
                          </div>
                          <div className="inOutR">
                            {item?.inDateLocal &&
                              moment
                                .parseZone(item.inDateLocal)
                                .format("MMM D, YYYY, h:mm:ss A")}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="inOut">
                          <div className="inOutL">
                            {item?.clockOutType && (
                              <img
                                src={
                                  item?.clockOutType === 1
                                    ? ShiftIcon
                                    : item?.clockOutType === 2
                                    ? LunchIcon
                                    : item?.clockOutType === 3
                                    ? BreakIcon
                                    : undefined
                                }
                                alt="Clock Out Type Icon"
                              />
                            )}
                          </div>
                          <div className="inOutR">
                            {item?.outDateLocal &&
                              moment
                                .parseZone(item.outDateLocal)
                                .format("MMM D, YYYY, h:mm:ss A")}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`locationIn ${
                            item?.locationRatingIn === "Very Good"
                              ? "vg"
                              : item?.locationRatingIn === "Good"
                              ? "g"
                              : item?.locationRatingIn === "Average"
                              ? "a"
                              : ""
                          }`}
                        ></span>
                        {item?.locationRatingIn}
                      </td>

                      <td>
                        <span
                          className={`locationIn ${
                            item?.locationRatingOut === "Very Good"
                              ? "vg"
                              : item?.locationRatingOut === "Good"
                              ? "g"
                              : item?.locationRatingOut === "Average"
                              ? "a"
                              : ""
                          }`}
                        ></span>
                        {item?.locationRatingOut}
                      </td>
                      <td>{item?.minutesBetween}</td>
                      <td>{item?.hoursBetween}</td>
                      <td>
                        <button
                          className="filter-button table-btn-margin"
                          onClick={() => {
                            settingData(item);
                          }}
                        >
                          <i className="fas fa-pencil-alt"></i> Edit
                        </button>
                        <button
                          className="filter-button table-btn-margin"
                          onClick={() => {
                            setDeleteId(item?._id);
                            setDeleteEntryPop(true);
                          }}
                        >
                          <i className="far fa-times-circle"></i> Delete
                        </button>

                        <button
                          className="filter-button table-btn-margin"
                          onClick={() => {
                            setDetailsPopup(true);
                            setSelectedReport(item);
                            setCoordinates({
                              in: {
                                lat: item?.latitude,
                                lng: item?.longitude,
                              },
                              out: {
                                lat: item?.outLatitude,
                                lng: item?.outLongitude,
                              },
                            });
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {detailsPopup && (
        <>
          <div className="detPopupOuter">
            <div className="detPopupInner">
              <div className="detTopBar">
                <h5>Clock In/Out Details</h5>
                <i
                  className="fas fa-times"
                  onClick={() => {
                    setSelectedReport(null);
                    setDetailsPopup(false);
                  }}
                />
              </div>
              <div className="detInnerFlex">
                <div className="detInnerFlexL">
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Officer:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.officerDetails?.firstName ||
                          selectedReport?.userId?.firstName}
                      </p>
                    </div>
                  </div>
                  <div className="secBar">
                    <h5>Clock In</h5>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Clock In Date:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.inDateLocal &&
                          moment(selectedReport?.inDateLocal).format(
                            "MMM D, YYYY, h:mm:ss A"
                          )}
                      </p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Client:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.userId?.clientId?.companyName ||
                          selectedReport?.clientDetails?.companyName}
                      </p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Site:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.clientSiteId?.siteName ||
                          selectedReport?.siteDetails?.siteName}
                      </p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Type:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.clockInType === 1 && (
                          <>
                            <img src={ShiftIcon} alt="Shift Icon" /> Site
                          </>
                        )}
                        {selectedReport?.clockInType === 2 && (
                          <>
                            <img src={LunchIcon} alt="Lunch Icon" /> Lunch
                          </>
                        )}
                        {selectedReport?.clockInType === 3 && (
                          <>
                            <img src={BreakIcon} alt="Break Icon" /> Break
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Distance From Site:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>Test</p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Accuracy:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>Test</p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Distance:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>Test</p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Rating:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {" "}
                        <span
                          className={`locationIn ${
                            selectedReport?.locationRatingIn === "Very Good"
                              ? "vg"
                              : selectedReport?.locationRatingIn === "Good"
                              ? "g"
                              : selectedReport?.locationRatingIn === "Average"
                              ? "a"
                              : ""
                          }`}
                        ></span>
                        {selectedReport?.locationRatingIn}
                      </p>
                    </div>
                  </div>
                  <div className="secBar">
                    <h5>Clock Out</h5>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Clock Out Date:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.outDateLocal &&
                          moment(selectedReport?.outDateLocal).format(
                            "MMM D, YYYY, h:mm:ss A"
                          )}
                      </p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Client:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.userId?.clientId?.companyName ||
                          selectedReport?.clientDetails?.companyName}
                      </p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Site:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.clientSiteId?.siteName ||
                          selectedReport?.siteDetails?.siteName}
                      </p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Type:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {selectedReport?.clockOutType === 1 && (
                          <>
                            <img src={ShiftIcon} alt="Shift Icon" /> Site
                          </>
                        )}
                        {selectedReport?.clockOutType === 2 && (
                          <>
                            <img src={LunchIcon} alt="Lunch Icon" /> Lunch
                          </>
                        )}
                        {selectedReport?.clockOutType === 3 && (
                          <>
                            <img src={BreakIcon} alt="Break Icon" /> Break
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Distance from site:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>Test</p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Accuracy:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>Test</p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Distance:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>Test</p>
                    </div>
                  </div>
                  <div className="detFlex">
                    <div className="detL">
                      <p>
                        <strong>Rating:</strong>
                      </p>
                    </div>
                    <div className="detR">
                      <p>
                        {" "}
                        <span
                          className={`locationIn ${
                            selectedReport?.locationRatingOut === "Very Good"
                              ? "vg"
                              : selectedReport?.locationRatingOut === "Good"
                              ? "g"
                              : selectedReport?.locationRatingOut === "Average"
                              ? "a"
                              : ""
                          }`}
                        ></span>
                        {selectedReport?.locationRatingOut}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="detInnerFlexR">
                  <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={center}
                    zoom={15}
                    mapTypeId="satellite"
                  >
                    {/* Marker for 'In' */}
                    <Marker
                      position={coordinates.in}
                      label={{
                        text: "In",
                        color: "white",
                        fontSize: "12px",
                        fontWeight: "bold",
                      }}
                    />

                    {/* Marker for 'Out' */}
                    <Marker
                      position={coordinates.out}
                      label={{
                        text: "Out",
                        color: "white",
                        fontSize: "12px",
                        fontWeight: "bold",
                      }}
                    />
                  </GoogleMap>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      <Modal
        show={editPopup}
        onHide={() => {
          setSelectedReport(null);
          setEditPopup(false);
          resetFields();
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Time Clock Entry</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="row g-3">
              {/* Clock In */}
              <div className="col-sm-6">
                <DateTimePicker
                  label="Clock In Date"
                  value={inTime ? dayjs(inTime) : null}
                  onChange={(newVal) =>
                    setInTime(dayjs(newVal).format("YYYY-MM-DDTHH:mm"))
                  }
                  views={["year", "month", "day", "hours", "minutes"]}
                  timeSteps={{ minutes: 1 }}
                  slotProps={{ textField: { fullWidth: true, size: "small" } }}
                />
              </div>

              <div className="col-sm-6">
                <FormControl fullWidth size="small">
                  <InputLabel>Clock In Type</InputLabel>
                  <Select
                    value={inType}
                    label="Clock In Type"
                    onChange={(e) => setInType(e.target.value)}
                  >
                    <MenuItem value={1}>Shift</MenuItem>
                    <MenuItem value={2}>Lunch</MenuItem>
                    <MenuItem value={3}>Break</MenuItem>
                  </Select>
                </FormControl>
              </div>

              {/* Clock Out */}
              <div className="col-sm-6">
                <DateTimePicker
                  label="Clock Out Date"
                  value={outTime ? dayjs(outTime) : null}
                  onChange={(newVal) =>
                    setOutTime(dayjs(newVal).format("YYYY-MM-DDTHH:mm"))
                  }
                  views={["year", "month", "day", "hours", "minutes"]}
                  timeSteps={{ minutes: 1 }}
                  slotProps={{ textField: { fullWidth: true, size: "small" } }}
                />
              </div>

              <div className="col-sm-6">
                <FormControl fullWidth size="small">
                  <InputLabel>Clock Out Type</InputLabel>
                  <Select
                    value={outType}
                    label="Clock Out Type"
                    onChange={(e) => setOutType(e.target.value)}
                  >
                    <MenuItem value={1}>Shift</MenuItem>
                    <MenuItem value={2}>Lunch</MenuItem>
                    <MenuItem value={3}>Break</MenuItem>
                  </Select>
                </FormControl>
              </div>

              {/* Comments */}
              <div className="col-12">
                <TextField
                  label="Comments"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  fullWidth
                  multiline
                  minRows={3}
                  size="small"
                />
              </div>
            </div>
          </LocalizationProvider>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            disabled={preLoader}
            onClick={handleUpdate}
          >
            {preLoader ? <Spinner /> : "Update"}
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setSelectedReport(null);
              setEditPopup(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
      <Modal
        show={addPopup}
        onHide={() => {
          setAddPopup(false);
          resetFields();
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Add Time Clock Entry</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="row g-3">
              <div className="col-sm-12">
                <label className="form-label fw-bold">Officer*</label>
                <Autocomplete
                  options={officerData || []}
                  getOptionLabel={(opt) =>
                    `${opt?.firstName || ""} ${opt?.lastName || ""}`
                  }
                  value={
                    officerData?.find((o) => o?._id === addOfficerId) || null
                  }
                  onChange={(e, newValue) =>
                    setAddOfficerId(newValue?._id || "")
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="--All Officers--"
                      size="small"
                      variant="outlined"
                    />
                  )}
                  sx={{ background: "#fff" }}
                  isOptionEqualToValue={(o, v) => o?._id === v?._id}
                />
              </div>

              <div className="col-sm-6">
                <label className="form-label fw-bold">Client*</label>
                <Autocomplete
                  options={clients || []}
                  getOptionLabel={(opt) => opt?.companyName || ""}
                  value={clients?.find((c) => c?._id === addClientId) || null}
                  onChange={(e, newValue) => {
                    setAddClientId(newValue?._id || "");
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
                  sx={{ background: "#fff" }}
                  isOptionEqualToValue={(o, v) => o?._id === v?._id}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label fw-bold">Site*</label>
                <Autocomplete
                  options={sites || []}
                  getOptionLabel={(opt) => opt?.siteName || ""}
                  value={sites?.find((s) => s?._id === addSiteId) || null}
                  onChange={(e, newValue) => setAddSiteId(newValue?._id || "")}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="--All Sites--"
                      size="small"
                      variant="outlined"
                    />
                  )}
                  sx={{ background: "#fff" }}
                  disabled={sites?.length < 1}
                  isOptionEqualToValue={(o, v) => o?._id === v?._id}
                />
              </div>
              {/* Clock In */}
              <div className="col-sm-6">
                <DateTimePicker
                  label="Clock In Date"
                  value={inTime ? dayjs(inTime) : null}
                  onChange={(newVal) =>
                    setInTime(dayjs(newVal).format("YYYY-MM-DDTHH:mm"))
                  }
                  views={["year", "month", "day", "hours", "minutes"]}
                  timeSteps={{ minutes: 1 }}
                  slotProps={{ textField: { fullWidth: true, size: "small" } }}
                />
              </div>

              <div className="col-sm-6">
                <FormControl fullWidth size="small">
                  <InputLabel>Clock In Type</InputLabel>
                  <Select
                    value={inType}
                    label="Clock In Type"
                    onChange={(e) => setInType(e.target.value)}
                  >
                    <MenuItem value={1}>Shift</MenuItem>
                    <MenuItem value={2}>Lunch</MenuItem>
                    <MenuItem value={3}>Break</MenuItem>
                  </Select>
                </FormControl>
              </div>

              {/* Clock Out */}
              <div className="col-sm-6">
                <DateTimePicker
                  label="Clock Out Date"
                  value={outTime ? dayjs(outTime) : null}
                  onChange={(newVal) =>
                    setOutTime(dayjs(newVal).format("YYYY-MM-DDTHH:mm"))
                  }
                  views={["year", "month", "day", "hours", "minutes"]}
                  timeSteps={{ minutes: 1 }}
                  slotProps={{ textField: { fullWidth: true, size: "small" } }}
                />
              </div>

              <div className="col-sm-6">
                <FormControl fullWidth size="small">
                  <InputLabel>Clock Out Type</InputLabel>
                  <Select
                    value={outType}
                    label="Clock Out Type"
                    onChange={(e) => setOutType(e.target.value)}
                  >
                    <MenuItem value={1}>Shift</MenuItem>
                    <MenuItem value={2}>Lunch</MenuItem>
                    <MenuItem value={3}>Break</MenuItem>
                  </Select>
                </FormControl>
              </div>

              {/* Comments */}
              <div className="col-12">
                <TextField
                  label="Comments"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  fullWidth
                  multiline
                  minRows={3}
                  size="small"
                />
              </div>
            </div>
          </LocalizationProvider>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            disabled={preLoader}
            onClick={handleAddNew}
          >
            {preLoader ? <Spinner /> : "Submit"}
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setAddPopup(false);
              resetFields();
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
      <Modal
        show={deleteEntryPop}
        onHide={() => {
          setDeleteEntryPop(false);
          setDeleteId(null);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete Entry</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="text-center">
            <p className="mb-0">
              Are you sure you want to delete this time clock entry?
            </p>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDeleteEntry}
            disabled={deleteLoading}
          >
            {deleteLoading ? <Spinner /> : "Delete"}
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setDeleteEntryPop(false);
              setDeleteId(null);
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>

      {clockEntry && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup add-clock-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add Time Clock Entry</h4>
              <i
                className="fas fa-times"
                onClick={() => setClockEntry(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="clock-edit-time-pop-sec">
                <div className="left-sec-clock-edit-time-pop">
                  <div className="label-sec-clock-edit">
                    <div>
                      <label>Officer</label>
                    </div>

                    <select
                      value={selectedOption}
                      onChange={handleStatusChange}
                      className="main-select-btn"
                    >
                      <option value="">--All Officers--</option>
                      <option value="all">All</option>
                      <option value="sent">Sent</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                  <div className="label-sec-clock-edit">
                    <div>
                      <label>Client</label>
                    </div>

                    <select
                      value={selectedOption}
                      onChange={handleStatusChange}
                      className="main-select-btn"
                    >
                      <option value="">--All Clients--</option>
                      <option value="all">All</option>
                      <option value="sent">Sent</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                  <div className="label-sec-clock-edit">
                    <div>
                      <label>Site</label>
                    </div>

                    <select
                      value={selectedOption}
                      onChange={handleStatusChange}
                      className="main-select-btn"
                    >
                      <option value="">--All Clients--</option>
                      <option value="all">All</option>
                      <option value="sent">Sent</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                  <div className="edit-clock-middle-sec-pop">
                    <div className="flex-sec">
                      <div className="left-side-middle-edit-clock">
                        <div>
                          <label>Clock In Date</label>
                        </div>
                        <input type="datetime-local" className="main-section" />
                      </div>
                      <div className="right-side-middle-edit-clock">
                        <div className="label-sec-clock-edit">
                          <div>
                            <label>Type :</label>
                          </div>

                          <select
                            value={selectedOption}
                            onChange={handleStatusChange}
                            className="main-select-btn"
                          >
                            <option value="">--All Types--</option>
                            <option value="all">All</option>
                            <option value="sent">Sent</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="draft">Draft</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="flex-sec">
                      <div className="left-side-middle-edit-clock">
                        <div>
                          <label>Clock Out Date</label>
                        </div>
                        <input type="datetime-local" className="main-section" />
                      </div>
                      <div className="right-side-middle-edit-clock">
                        <div className="label-sec-clock-edit">
                          <div>
                            <label>Type :</label>
                          </div>

                          <select
                            value={selectedOption}
                            onChange={handleStatusChange}
                            className="main-select-btn"
                          >
                            <option value="">--All Types--</option>
                            <option value="all">All</option>
                            <option value="sent">Sent</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="draft">Draft</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="label-sec-clock-edit">
                      <div>
                        <label>Administrative Notes:</label>
                      </div>
                      <textarea className="main-select-btn" />
                    </div>
                  </div>
                </div>
                <div className="right-sec-clock-edit-time-pop">
                  <div className="label-sec-clock-edit">
                    <div>
                      <label>Clock In Note:</label>
                    </div>
                    <textarea className="main-select-btn" />
                  </div>
                  <div className="label-sec-clock-edit">
                    <div>
                      <label>Clock Out Note:</label>
                    </div>
                    <textarea className="main-select-btn" />
                  </div>
                </div>
              </div>
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button className="filter-button padding-btn-pop">
                    <i className="far fa-check-circle"></i> Submit
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setClockEntry(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ClockInOutTimesList;
