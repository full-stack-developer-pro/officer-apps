import { useEffect, useState, useRef } from "react";
import DataService from "../../../services/data.service";
import Loader from "../../../common/Loader";
import ShiftIcon from "../../../images/IconShift.png";
import LunchIcon from "../../../images/IconLunch.png";
import BreakIcon from "../../../images/IconBreak.png";
import icon from "../../../images/excel.png";
import moment from "moment-timezone";
import { toast } from "react-toastify";
import { GoogleMap, Marker } from "@react-google-maps/api";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import * as XLSX from "xlsx";
import { Modal } from "react-bootstrap";
import {
  Autocomplete,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useOfficerContext } from "../../../context/OfficerContext";
import dayjs from "dayjs";
import DateTimePicker from "../../../components/ResponsiveDateTimePicker";
import Spinner from "../../../sections/Spinner";
import { DataGrid } from "@mui/x-data-grid";
import Pagination from "../../../components/Pagination";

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
  const [isPastDateEntry, setIsPastDateEntry] = useState(false);
  const [isPastEditEntry, setIsPastEditEntry] = useState(false);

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
  const [records, setRecords] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [filterTrigger, setFilterTrigger] = useState(0);

  const fetchRecords = (pageNum = 0) => {
    setPreLoader(true);
    if (isFilterActive) {
      const filterParams = {
        clientId: selectedClient,
        clientSiteId: selectedSite,
        userId: selectedOfficer,
        fromDate: selectedEnterFrom,
        toDate: selectedEnterTo,
        type: selectedClockType,
        page: pageNum + 1,
        limit: 15,
      };
      DataService.trackFilter(filterParams)
        .then((res) => {
          setRecords(res?.data?.data || []);
          setTotalCount(res?.data?.count || 0);
          setPreLoader(false);
        })
        .catch((error) => {
          console.error("Error fetching filtered records:", error);
          setPreLoader(false);
        });
    } else {
      DataService.timeClockSummary(pageNum + 1, 15)
        .then((data) => {
          setRecords(data?.data?.data || []);
          setTotalCount(data?.data?.count || 0);
          setPreLoader(false);
        })
        .catch((error) => {
          console.error("Error fetching records:", error);
          setPreLoader(false);
        });
    }
  };

  useEffect(() => {
    fetchRecords(page);
  }, [page, isFilterActive, filterTrigger]);

  const timeClockSummaryList = () => {
    setPage(0);
    setIsFilterActive(false);
  };

  const refreshCurrentView = () => {
    if (isFilterActive) {
      setFilterTrigger((prev) => prev + 1);
    } else {
      setPage((prev) => {
        if (prev === 0) {
          fetchRecords(0);
          return 0;
        }
        return 0;
      });
    }
  };
  const [clients, setClients] = useState([]);
  const [sites, setSites] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [officerData, setOfficerData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectdEnterTo] = useState("");
  const [selectedClockType, setSelectedClockType] = useState("");
  const [loading, setLoading] = useState(false);
  const [detailsPopup, setDetailsPopup] = useState(false);
  const [editPopup, setEditPopup] = useState(false);
  const [addPopup, setAddPopup] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const formatWithTZ = (dateString) => {
    if (!dateString) return undefined;
    const m = moment.tz(dateString, "America/Los_Angeles");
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
  const getFilter = (e) => {
    e.preventDefault();
    setPage(0);
    setIsFilterActive(true);
    setFilterTrigger((prev) => prev + 1);
  };

  const resetFilters = () => {
    setSelectedClient("");
    setSelectedSite("");
    setSelectedOfficer("");
    setSelectedEnterFrom("");
    setSelectdEnterTo("");
    setSelectedClockType("");
    setSites([]);
    setPage(0);
    setIsFilterActive(false);
  };
  const [coordinates, setCoordinates] = useState({
    in: { lat: null, lng: null },
    out: { lat: null, lng: null },
  });
  const containerStyle = {
    width: "100%",
    height: "400px",
  };

  const hasIn = Boolean(
    coordinates?.in?.lat !== null &&
    coordinates?.in?.lat !== undefined &&
    coordinates?.in?.lng !== null &&
    coordinates?.in?.lng !== undefined &&
    !isNaN(Number(coordinates?.in?.lat)) &&
    !isNaN(Number(coordinates?.in?.lng))
  );

  const hasOut = Boolean(
    coordinates?.out?.lat !== null &&
    coordinates?.out?.lat !== undefined &&
    coordinates?.out?.lng !== null &&
    coordinates?.out?.lng !== undefined &&
    !isNaN(Number(coordinates?.out?.lat)) &&
    !isNaN(Number(coordinates?.out?.lng))
  );

  const getMapCenter = () => {
    const inLat = Number(coordinates?.in?.lat);
    const inLng = Number(coordinates?.in?.lng);
    const outLat = Number(coordinates?.out?.lat);
    const outLng = Number(coordinates?.out?.lng);

    if (hasIn && hasOut) {
      return { lat: (inLat + outLat) / 2, lng: (inLng + outLng) / 2 };
    }
    if (hasIn) {
      return { lat: inLat, lng: inLng };
    }
    if (hasOut) {
      return { lat: outLat, lng: outLng };
    }
    return { lat: 34.0522, lng: -118.2437 };
  };

  const center = getMapCenter();
  const handleDeleteEntry = () => {
    if (!deleteId) return;

    setDeleteLoading(true);
    setPreLoader(true);

    DataService.deleteClockSummary(deleteId)
      .then(() => {
        toast.success("Entry Deleted Successfully!!");
        refreshCurrentView();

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
  const [editPost, setEditPost] = useState("");
  const [editAvailablePosts, setEditAvailablePosts] = useState([]);
  const [loadingEditPosts, setLoadingEditPosts] = useState(false);
  const [addOfficerId, setAddOfficerId] = useState("");
  const [addSiteId, setAddSiteId] = useState("");
  const [addClientId, setAddClientId] = useState("");
  const [addPost, setAddPost] = useState("");
  const [addAvailablePosts, setAddAvailablePosts] = useState([]);
  const [loadingAddPosts, setLoadingAddPosts] = useState(false);
  const [addOfficerPendingDisciplinary, setAddOfficerPendingDisciplinary] = useState([]);
  const [editOfficerPendingDisciplinary, setEditOfficerPendingDisciplinary] = useState([]);

  const checkOfficerDisciplinaryActions = (officerId, isEdit = false) => {
    if (!officerId) {
      if (isEdit) {
        setEditOfficerPendingDisciplinary([]);
      } else {
        setAddOfficerPendingDisciplinary([]);
      }
      return;
    }

    DataService.getDisciplinaryActionsByOfficerId(officerId)
      .then((res) => {
        const rawList = res?.data?.data || res?.data || [];
        if (Array.isArray(rawList)) {
          const pending = rawList.filter(
            (item) => !item?.employeeSignature || !item?.employeeSignature?.name
          );
          if (isEdit) {
            setEditOfficerPendingDisciplinary(pending);
          } else {
            setAddOfficerPendingDisciplinary(pending);
          }
        } else {
          if (isEdit) {
            setEditOfficerPendingDisciplinary([]);
          } else {
            setAddOfficerPendingDisciplinary([]);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to check disciplinary actions for officer", err);
        if (isEdit) {
          setEditOfficerPendingDisciplinary([]);
        } else {
          setAddOfficerPendingDisciplinary([]);
        }
      });
  };

  const settingData = (item) => {
    const momentIn = moment.tz(item?.inDateLocal, "America/Los_Angeles");
    const momentOut = moment.tz(item?.outDateLocal, "America/Los_Angeles");
    setInTime(momentIn?.isValid() ? momentIn.format("YYYY-MM-DDTHH:mm") : null);
    setOutTime(
      momentOut?.isValid()
        ? momentOut.format("YYYY-MM-DDTHH:mm")
        : null,
    );
    setInType(item?.clockInType || null);
    setOutType(item?.clockOutType || null);
    setComments(item?.comment);
    setEditPost(item?.post || "");
    setSelectedReport(item);

    const officerId =
      (typeof item?.userId === "object" ? item?.userId?._id : item?.userId) ||
      (typeof item?.officerDetails === "object"
        ? item?.officerDetails?._id
        : item?.officerDetails) ||
      "";
    if (officerId) {
      checkOfficerDisciplinaryActions(officerId, true);
    } else {
      setEditOfficerPendingDisciplinary([]);
    }

    // Populate initial posts from item if available
    const initialPosts = item?.clientSiteId?.sitePost || [];
    setEditAvailablePosts(Array.isArray(initialPosts) ? initialPosts : []);

    // Fetch available site posts by siteId
    const siteId = item?.clientSiteId?._id;
    if (siteId) {
      setLoadingEditPosts(true);
      DataService.getAvailableSitePosts(siteId, 30)
        .then((res) => {
          let posts = res?.data?.data;
          if (Array.isArray(posts)) {
            if (item?.post && !posts.includes(item.post)) {
              posts = [item.post, ...posts];
            }
            setEditAvailablePosts(posts);
          }
        })
        .catch((err) => {
          console.error("Error fetching available site posts for edit modal:", err);
          DataService.getSitesById(siteId)
            .then((res) => {
              const posts = res?.data?.data?.sitePost;
              if (Array.isArray(posts)) {
                setEditAvailablePosts(posts);
              }
            })
            .catch(() => { });
        })
        .finally(() => {
          setLoadingEditPosts(false);
        });
    }

    setEditPopup(true);
  };

  const fetchAddAvailablePosts = (targetSiteId) => {
    const siteIdToFetch = targetSiteId || addSiteId;
    if (!siteIdToFetch) return;
    setLoadingAddPosts(true);
    DataService.getAvailableSitePosts(siteIdToFetch, 30)
      .then((res) => {
        if (res?.data?.success && Array.isArray(res.data.data)) {
          const freshPosts = res.data.data;
          setAddAvailablePosts(freshPosts);
          setAddPost((prevSelected) => {
            if (!prevSelected) return "";
            const prevStr =
              typeof prevSelected === "string"
                ? prevSelected
                : prevSelected.postName || prevSelected.name || prevSelected;
            const stillAvailable = freshPosts.some(
              (p) =>
                String(p).trim().toLowerCase() ===
                String(prevStr).trim().toLowerCase(),
            );
            if (!stillAvailable) {
              toast.warning(
                `Post "${prevStr}" is no longer available. Please select another post.`,
              );
              return "";
            }
            return prevSelected;
          });
        } else {
          setAddAvailablePosts([]);
        }
      })
      .catch((err) => {
        console.error("Error fetching available site posts:", err);
        const selectedSiteObj = sites?.find((s) => s?._id === siteIdToFetch);
        const fallback =
          selectedSiteObj?.sitePost ||
          selectedSiteObj?.posts ||
          selectedSiteObj?.sitePosts ||
          [];
        setAddAvailablePosts(Array.isArray(fallback) ? fallback : []);
      })
      .finally(() => {
        setLoadingAddPosts(false);
      });
  };

  useEffect(() => {
    if (addSiteId) {
      setAddPost("");
      if (!isPastDateEntry) {
        fetchAddAvailablePosts(addSiteId);
      } else {
        // Past date mode: populate from site's sitePost array
        const siteObj = sites?.find((s) => s?._id === addSiteId);
        const allPosts =
          siteObj?.sitePost ||
          siteObj?.posts ||
          siteObj?.sitePosts ||
          [];
        setAddAvailablePosts(Array.isArray(allPosts) ? allPosts : []);
      }
    } else {
      setAddAvailablePosts([]);
      setAddPost("");
    }
  }, [addSiteId, isPastDateEntry]);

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

    const momentIn = inTime ? moment.tz(inTime, "America/Los_Angeles") : null;
    const momentOut = outTime
      ? moment.tz(outTime, "America/Los_Angeles")
      : null;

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
      inDateLocal:
        momentIn && momentIn.isValid()
          ? momentIn.format("YYYY-MM-DDTHH:mm:ssZ")
          : undefined,
      outDateLocal:
        momentOut && momentOut.isValid()
          ? momentOut.format("YYYY-MM-DDTHH:mm:ssZ")
          : undefined,
      day:
        momentIn && momentIn.isValid() ? dayNames[momentIn.day()] : undefined,
      comment: comments || undefined,
      clockInType: inType ? Number(inType) : undefined,
      clockOutType: outType ? Number(outType) : undefined,
      post: Number(inType) === 1 ? (editPost || undefined) : undefined,
    };

    data = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined && v !== ""),
    );

    DataService.updateClockSummary(selectedReport?._id, data)
      .then((res) => {
        toast.success("Entry Updated Successfully!!");
        setLoading(false);
        setPreLoader(false);
        setEditPopup(false);
        setSelectedReport(null);
        resetFields();
        refreshCurrentView();
      })
      .catch((error) => {
        setLoading(false);
        setPreLoader(false);
        const errorMsg =
          error?.response?.data?.message ||
          error.message ||
          "Something went wrong";
        toast.error(errorMsg);

        const lowerMsg = String(errorMsg).toLowerCase();
        if (
          lowerMsg.includes("already clocked in") ||
          lowerMsg.includes("post")
        ) {
          const siteId = selectedReport?.clientSiteId?._id;
          if (siteId) {
            setLoadingEditPosts(true);
            DataService.getAvailableSitePosts(siteId, 30)
              .then((res) => {
                let posts = res?.data?.data;
                if (Array.isArray(posts)) {
                  setEditAvailablePosts(posts);
                }
              })
              .catch((err) => {
                console.error("Error refreshing available posts for edit modal:", err);
              })
              .finally(() => {
                setLoadingEditPosts(false);
              });
          }
        }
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

    const selectedSiteObj = sites?.find((s) => s?._id === addSiteId);
    const allSitePosts =
      selectedSiteObj?.sitePost ||
      selectedSiteObj?.posts ||
      selectedSiteObj?.sitePosts ||
      [];
    const hasSitePosts =
      (isPastDateEntry
        ? allSitePosts.length > 0
        : (addAvailablePosts && addAvailablePosts.length > 0) ||
        allSitePosts.length > 0);

    if (hasSitePosts && !addPost) {
      if (!isPastDateEntry && addAvailablePosts.length === 0 && !loadingAddPosts) {
        return toast.error("No available posts for this site. All posts are currently occupied!");
      }
      return toast.error("Please select a Post for this Site!");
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

    const momentIn = inTime ? moment.tz(inTime, "America/Los_Angeles") : null;
    const momentOut = outTime
      ? moment.tz(outTime, "America/Los_Angeles")
      : null;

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
      post: addPost || undefined,
      inDateLocal:
        momentIn && momentIn.isValid()
          ? momentIn.format("YYYY-MM-DDTHH:mm:ssZ")
          : undefined,
      outDateLocal:
        momentOut && momentOut.isValid()
          ? momentOut.format("YYYY-MM-DDTHH:mm:ssZ")
          : undefined,
      day:
        momentIn && momentIn.isValid() ? dayNames[momentIn.day()] : undefined,
      comment: comments || undefined,
      clockInType: inType ? Number(inType) : undefined,
      clockOutType: outType ? Number(outType) : undefined,
    };

    data = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined && v !== ""),
    );

    DataService.addClockSummary(data)
      .then((res) => {
        toast.success("Clock Entry added Successfully!!");
        setLoading(false);
        setPreLoader(false);
        setAddPopup(false);
        resetFields();
        refreshCurrentView();
      })
      .catch((error) => {
        setLoading(false);
        setPreLoader(false);
        const errorMsg =
          error?.response?.data?.message ||
          error.message ||
          "Something went wrong";
        toast.error(errorMsg);

        const lowerMsg = String(errorMsg).toLowerCase();
        if (
          lowerMsg.includes("already clocked in") ||
          lowerMsg.includes("post")
        ) {
          setAddPost("");
          if (addSiteId) {
            setLoadingAddPosts(true);
            DataService.getAvailableSitePosts(addSiteId, 30)
              .then((res) => {
                if (res?.data?.success && Array.isArray(res.data.data)) {
                  setAddAvailablePosts(res.data.data);
                } else {
                  setAddAvailablePosts([]);
                }
              })
              .catch((err) => {
                console.error("Error refreshing available posts:", err);
              })
              .finally(() => {
                setLoadingAddPosts(false);
              });
          }
        }
      });
  };

  const resetFields = () => {
    setInTime(null);
    setOutTime(null);
    setInType("");
    setOutType("");
    setComments("");
    setEditPost("");
    setEditAvailablePosts([]);
    setAddPost("");
    setAddAvailablePosts([]);
    setAddSiteId("");
    setAddClientId("");
    setIsPastDateEntry(false);
    setIsPastEditEntry(false);
    setAddOfficerId("");
    setAddOfficerPendingDisciplinary([]);
    setEditOfficerPendingDisciplinary([]);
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
        Site:
          item?.siteDetails?.siteName || item?.clientSiteId?.siteName || "-",
        Post: item?.post || "-",
        "Outgoing Officer": item?.outgoingOfficerId
          ? typeof item.outgoingOfficerId === "object"
            ? `${item.outgoingOfficerId.firstName || ""} ${item.outgoingOfficerId.lastName || ""}`.trim() || item.outgoingOfficerId.userName || "-"
            : String(item.outgoingOfficerId)
          : "-",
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
  const totalPages = Math.ceil(totalCount / 15);
  const handlePrevPage = () => {
    if (page > 0) setPage(page - 1);
  };
  const handleNextPage = () => {
    if (page + 1 < totalPages) setPage(page + 1);
  };

  const renderPagination = () => {
    return (
      <Pagination
        page={page + 1}
        limit={15}
        totalRecords={totalCount}
        onPageChange={(newPage) => setPage(newPage - 1)}
        showRowsPerPage={false}
      />
    );
  };

  return (
    <>
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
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
                  {/* Row 1: Officer, Site, To */}
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Officer</label>
                    <Autocomplete
                      options={officerData || []}
                      getOptionKey={(opt) => opt?._id}
                      getOptionLabel={(opt) =>
                        `${opt?.firstName || ""} ${opt?.lastName || ""}`.trim()
                      }
                      renderOption={(props, opt) => (
                        <li {...props} key={opt?._id}>
                          {`${opt?.firstName || ""} ${opt?.lastName || ""}`.trim()}
                          {opt?.userName ? ` (${opt.userName})` : ""}
                        </li>
                      )}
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
                      sx={{ background: "#fff" }}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />
                  </div>
                  <div className="col-md-4">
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
                      sx={{ background: "#fff" }}
                      disabled={sites?.length < 1}
                      isOptionEqualToValue={(o, v) => o?._id === v?._id}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-bold">To</label>
                    <DatePicker
                      format="MM-DD-YYYY"
                      value={selectedEnterTo ? dayjs(selectedEnterTo) : null}
                      onChange={(newValue) =>
                        setSelectdEnterTo(
                          newValue ? newValue.format("YYYY-MM-DD") : "",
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

                  {/* Row 2: Client, From, Buttons */}
                  <div className="col-md-4">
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
                  <div className="col-md-4">
                    <label className="form-label fw-bold">From</label>
                    <DatePicker
                      format="MM-DD-YYYY"
                      value={
                        selectedEnterFrom ? dayjs(selectedEnterFrom) : null
                      }
                      onChange={(newValue) =>
                        setSelectedEnterFrom(
                          newValue ? newValue.format("YYYY-MM-DD") : "",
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
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Clock Type</label>
                    <FormControl
                      size="small"
                      fullWidth
                      sx={{ background: "#fff" }}
                    >
                      <Select
                        displayEmpty
                        value={selectedClockType}
                        onChange={(e) => setSelectedClockType(e.target.value)}
                        variant="outlined"
                      >
                        <MenuItem value="">--All Types--</MenuItem>
                        <MenuItem value="start-shift">Start Shift</MenuItem>
                        <MenuItem value="end-lunch">End Lunch</MenuItem>
                        <MenuItem value="end-break">End Break</MenuItem>
                        <MenuItem value="end-shift">End Shift</MenuItem>
                        <MenuItem value="start-lunch">Start Lunch</MenuItem>
                        <MenuItem value="start-break">Start Break</MenuItem>
                      </Select>
                    </FormControl>
                  </div>

                  {/* Row 3: Buttons */}
                  <div className="col-md-4 offset-md-8 d-flex align-items-end gap-2">
                    <button
                      className="btn btn-primary w-100"
                      onClick={getFilter}
                    >
                      Apply
                    </button>
                    <button
                      className="btn btn-secondary w-100"
                      onClick={resetFilters}
                    >
                      Reset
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

              <p>Record Count: {totalCount}</p>
            </div>
            {renderPagination()}
            <div style={{ width: "100%", background: "#fff", marginTop: '15px' }}>
              <DataGrid
                autoHeight
                rows={records}
                columns={[
                  {
                    field: "sno",
                    headerName: "#",
                    width: 45,
                    renderCell: (params) => {
                      return page * 15 + (records.indexOf(params.row) + 1);
                    },
                  },
                  {
                    field: "officer",
                    headerName: "Officer",
                    flex: 1,
                    minWidth: 105,
                    renderCell: (params) => {
                      const officer =
                        params.row?.officerDetails || params.row?.userId || {};
                      return `${officer.firstName || ""} ${officer.lastName || ""}`;
                    },
                  },
                  {
                    field: "site",
                    headerName: "Site",
                    flex: 1,
                    minWidth: 105,
                    renderCell: (params) => {
                      const site =
                        params.row?.siteDetails ||
                        params.row?.clientSiteId ||
                        {};
                      return site.siteName || "-";
                    },
                  },
                  {
                    field: "timeIn",
                    headerName: "Time In",
                    flex: 1.2,
                    minWidth: 145,
                    renderCell: (params) => (
                      <div className="inOut">
                        <div className="inOutL">
                          {params.row?.clockInType && (
                            <img
                              src={
                                params.row.clockInType === 1
                                  ? ShiftIcon
                                  : params.row.clockInType === 2
                                    ? LunchIcon
                                    : params.row.clockInType === 3
                                      ? BreakIcon
                                      : undefined
                              }
                              alt="In Icon"
                              style={{ width: "18px" }}
                            />
                          )}
                        </div>
                        <div className="inOutR" style={{ fontSize: "12px" }}>
                          {params.row?.inDateLocal &&
                            moment
                              .parseZone(params.row.inDateLocal)
                              .format("MMM D, YYYY, h:mm:ss A")}
                        </div>
                      </div>
                    ),
                  },
                  {
                    field: "timeOut",
                    headerName: "Time Out",
                    flex: 1.2,
                    minWidth: 145,
                    renderCell: (params) => (
                      <div className="inOut">
                        <div className="inOutL">
                          {params.row?.clockOutType && (
                            <img
                              src={
                                params.row.clockOutType === 1
                                  ? ShiftIcon
                                  : params.row.clockOutType === 2
                                    ? LunchIcon
                                    : params.row.clockOutType === 3
                                      ? BreakIcon
                                      : undefined
                              }
                              alt="Out Icon"
                              style={{ width: "18px" }}
                            />
                          )}
                        </div>
                        <div className="inOutR" style={{ fontSize: "12px" }}>
                          {params.row?.outDateLocal &&
                            moment
                              .parseZone(params.row.outDateLocal)
                              .format("MMM D, YYYY, h:mm:ss A")}
                        </div>
                      </div>
                    ),
                  },
                  {
                    field: "post",
                    headerName: "Post",
                    flex: 0.8,
                    minWidth: 80,
                    renderCell: (params) => {
                      return params.row?.post || "-";
                    },
                  },
                  {
                    field: "outgoingOfficer",
                    headerName: "Outgoing Officer",
                    flex: 1,
                    minWidth: 105,
                    renderCell: (params) => {
                      const outOfficer = params.row?.outgoingOfficerId;
                      if (!outOfficer) return "-";
                      if (typeof outOfficer === "object") {
                        const name = `${outOfficer.firstName || ""} ${outOfficer.lastName || ""}`.trim();
                        return name || outOfficer.userName || "-";
                      }
                      return String(outOfficer);
                    },
                  },
                  {
                    field: "ratingIn",
                    headerName: "Rating In",
                    flex: 0.8,
                    minWidth: 85,
                    renderCell: (params) => (
                      <span style={{ fontSize: "12px" }}>
                        <span
                          className={`locationIn ${params.row?.locationRatingIn === "Very Good"
                            ? "vg"
                            : params.row?.locationRatingIn === "Good"
                              ? "g"
                              : params.row?.locationRatingIn === "Average"
                                ? "a"
                                : ""
                            }`}
                        ></span>
                        {params.row?.locationRatingIn || "-"}
                      </span>
                    ),
                  },
                  {
                    field: "ratingOut",
                    headerName: "Rating Out",
                    flex: 0.8,
                    minWidth: 85,
                    renderCell: (params) => (
                      <span style={{ fontSize: "12px" }}>
                        <span
                          className={`locationIn ${params.row?.locationRatingOut === "Very Good"
                            ? "vg"
                            : params.row?.locationRatingOut === "Good"
                              ? "g"
                              : params.row?.locationRatingOut === "Average"
                                ? "a"
                                : ""
                            }`}
                        ></span>
                        {params.row?.locationRatingOut || "-"}
                      </span>
                    ),
                  },
                  {
                    field: "minutes",
                    headerName: "Minutes",
                    flex: 0.5,
                    minWidth: 60,
                    renderCell: (params) => params.row?.minutesBetween || 0,
                  },
                  {
                    field: "totalTime",
                    headerName: "Total Time",
                    flex: 0.7,
                    minWidth: 70,
                    renderCell: (params) => params.row?.hoursBetween || "0",
                  },
                  {
                    field: "actions",
                    headerName: "Actions",
                    flex: 1.4,
                    minWidth: 200,
                    renderCell: (params) => (
                      <div className="d-flex gap-1 align-items-center h-100">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                          style={{
                            fontSize: "11px",
                            fontWeight: "600",
                            lineHeight: "1",
                            paddingTop: "4px",
                            paddingBottom: "4px",
                          }}
                          onClick={() => settingData(params.row)}
                          title="Edit Record"
                        >
                          <i className="fas fa-pencil-alt" style={{ fontSize: "10px" }}></i> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                          style={{
                            fontSize: "11px",
                            fontWeight: "600",
                            lineHeight: "1",
                            paddingTop: "4px",
                            paddingBottom: "4px",
                          }}
                          onClick={() => {
                            setDeleteId(params.row?._id);
                            setDeleteEntryPop(true);
                          }}
                          title="Delete Record"
                        >
                          <i className="fas fa-trash-alt" style={{ fontSize: "10px" }}></i> Delete
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                          style={{
                            fontSize: "11px",
                            fontWeight: "600",
                            lineHeight: "1",
                            paddingTop: "4px",
                            paddingBottom: "4px",
                          }}
                          onClick={() => {
                            setDetailsPopup(true);
                            setSelectedReport(params.row);
                            const inLat = params.row?.latitude ? Number(params.row.latitude) : null;
                            const inLng = params.row?.longitude ? Number(params.row.longitude) : null;
                            const outLat = params.row?.outLatitude ? Number(params.row.outLatitude) : null;
                            const outLng = params.row?.outLongitude ? Number(params.row.outLongitude) : null;

                            setCoordinates({
                              in: {
                                lat: inLat && !isNaN(inLat) ? inLat : null,
                                lng: inLng && !isNaN(inLng) ? inLng : null,
                              },
                              out: {
                                lat: outLat && !isNaN(outLat) ? outLat : null,
                                lng: outLng && !isNaN(outLng) ? outLng : null,
                              },
                            });
                          }}
                          title="View Details"
                        >
                          <i className="fas fa-eye" style={{ fontSize: "10px" }}></i> Details
                        </button>
                      </div>
                    ),
                  },
                ]}
                getRowId={(row) => row._id}
                paginationMode="server"
                rowCount={totalCount}
                paginationModel={{ page, pageSize: 15 }}
                onPaginationModelChange={(model) => setPage(model.page)}
                loading={preLoader}
                disableRowSelectionOnClick
                hideFooterPagination
                sx={{
                  "& .MuiDataGrid-columnHeaderTitle": {
                    fontWeight: "bold",
                    color: "#000",
                    fontSize: "12px",
                  },
                  "& .MuiDataGrid-cell": {
                    px: 0.5,
                    fontSize: "12px",
                  },
                  "& .MuiDataGrid-columnHeader": {
                    px: 0.5,
                  },
                }}
              />
            </div>
            {renderPagination()}
          </div>
        </div>
      </div>
      {detailsPopup && (
        <>
          <div className="detPopupOuter" style={{ padding: "15px", overflowY: "auto" }}>
            <div
              className="detPopupInner shadow-lg border-0 my-auto"
              style={{
                borderRadius: "16px",
                maxWidth: "1050px",
                width: "100%",
                minWidth: "0",
                overflow: "hidden",
                background: "#ffffff",
              }}
            >
              {/* Header */}
              <div
                className="d-flex align-items-center justify-content-between px-3 px-md-4 py-3 border-bottom"
                style={{ backgroundColor: "#f8fafc" }}
              >
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                    style={{
                      width: "36px",
                      height: "36px",
                      backgroundColor: "#084E8A",
                      color: "#fff",
                    }}
                  >
                    <i className="fas fa-clock" style={{ fontSize: "16px" }}></i>
                  </div>
                  <h5 className="m-0 fw-bold" style={{ color: "#0f172a", fontSize: "18px" }}>
                    Clock In/Out Details
                  </h5>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedReport(null);
                    setDetailsPopup(false);
                  }}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    backgroundColor: "#f1f5f9",
                    color: "#64748b",
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              {/* Main Content Body */}
              <div className="p-3 p-md-4" style={{ maxHeight: "80vh", overflowY: "auto" }}>
                {/* Officer Profile Summary Banner */}
                <div
                  className="p-3 mb-4 rounded-3 d-flex flex-wrap align-items-center justify-content-between gap-2 border"
                  style={{
                    backgroundColor: "#f0f4f8",
                    borderColor: "#cbd5e1",
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center rounded-circle text-white fw-bold shadow-sm flex-shrink-0"
                      style={{
                        width: "44px",
                        height: "44px",
                        backgroundColor: "#084E8A",
                        fontSize: "18px",
                      }}
                    >
                      <i className="fas fa-user-shield"></i>
                    </div>
                    <div>
                      <small className="text-uppercase fw-bold text-muted" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>
                        Assigned Officer
                      </small>
                      <h6 className="m-0 fw-bold text-dark" style={{ fontSize: "16px" }}>
                        {selectedReport?.officerDetails?.firstName || selectedReport?.userId?.firstName || "-"}{" "}
                        {selectedReport?.officerDetails?.lastName || selectedReport?.userId?.lastName || ""}
                      </h6>
                    </div>
                  </div>

                  <span
                    className="badge rounded-pill px-3 py-2 text-capitalize"
                    style={{ backgroundColor: "#084E8A", color: "#fff", fontSize: "12px", fontWeight: "600" }}
                  >
                    <i className="fas fa-calendar-check me-1"></i> Time Record Details
                  </span>
                </div>

                <div className="row g-4">
                  {/* Left Column: Details Cards */}
                  <div className="col-12 col-lg-7">
                    {/* Clock In Card */}
                    <div
                      className="card border-0 shadow-sm mb-4"
                      style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0" }}
                    >
                      <div
                        className="card-header py-2 px-3 d-flex align-items-center gap-2 border-bottom"
                        style={{ backgroundColor: "#f0fdf4", borderBottomColor: "#bbf7d0" }}
                      >
                        <i className="fas fa-sign-in-alt text-success" style={{ fontSize: "16px" }}></i>
                        <h6 className="m-0 fw-bold text-success" style={{ fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                          Clock In
                        </h6>
                      </div>
                      <div className="card-body p-3 bg-white" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="far fa-clock me-1 text-secondary"></i> Clock In Date:
                          </span>
                          <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                            {selectedReport?.inDateLocal
                              ? moment.parseZone(selectedReport?.inDateLocal).format("MMM D, YYYY, h:mm:ss A")
                              : "-"}
                          </span>
                        </div>

                        {/* Client */}
                        {(() => {
                          const clientName =
                            selectedReport?.clientDetails?.companyName ||
                            selectedReport?.clientId?.companyName ||
                            (typeof selectedReport?.clientId === "object" ? selectedReport?.clientId?.companyName : null) ||
                            selectedReport?.clientSiteId?.clientId?.companyName ||
                            selectedReport?.userId?.clientId?.companyName ||
                            selectedReport?.clientName;

                          if (!clientName) return null;

                          return (
                            <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                              <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                                <i className="far fa-building me-1 text-secondary"></i> Client:
                              </span>
                              <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{clientName}</span>
                            </div>
                          );
                        })()}

                        {/* Site */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="fas fa-map-marker-alt me-1 text-secondary"></i> Site:
                          </span>
                          <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                            {selectedReport?.clientSiteId?.siteName || selectedReport?.siteDetails?.siteName || "-"}
                          </span>
                        </div>

                        {/* Post */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="fas fa-id-badge me-1 text-secondary"></i> Post:
                          </span>
                          <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{selectedReport?.post || "-"}</span>
                        </div>

                        {/* Outgoing Officer */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="fas fa-user-friends me-1 text-secondary"></i> Outgoing Officer:
                          </span>
                          <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                            {selectedReport?.outgoingOfficerId
                              ? typeof selectedReport.outgoingOfficerId === "object"
                                ? `${selectedReport.outgoingOfficerId.firstName || ""} ${selectedReport.outgoingOfficerId.lastName || ""}`.trim() || selectedReport.outgoingOfficerId.userName || "-"
                                : String(selectedReport.outgoingOfficerId)
                              : "-"}
                          </span>
                        </div>

                        {/* Equipments */}
                        {(() => {
                          const eqData = selectedReport?.equipments || selectedReport?.equipment;
                          if (!eqData) return null;

                          let itemsToRender = [];
                          if (typeof eqData === "object" && !Array.isArray(eqData) && Object.keys(eqData).length > 0) {
                            itemsToRender = Object.entries(eqData).map(([name, val]) => ({
                              name,
                              passed: val === true || val === "true" || val === 1,
                            }));
                          } else if (Array.isArray(eqData) && eqData.length > 0) {
                            itemsToRender = eqData.map((item) => ({ name: item, passed: true }));
                          }

                          if (itemsToRender.length === 0) return null;

                          return (
                            <div className="d-flex align-items-start justify-content-between gap-2 pb-2 border-bottom">
                              <span className="text-muted fw-semibold flex-shrink-0" style={{ fontSize: "13px" }}>
                                <i className="fas fa-toolbox me-1 text-secondary"></i> Equipments:
                              </span>
                              <div className="d-flex flex-wrap gap-1 align-items-center justify-content-end">
                                {itemsToRender.map((eq, idx) => (
                                  <span
                                    key={idx}
                                    className={`badge px-2 py-1 ${eq.passed ? "bg-success text-white" : "bg-danger text-white"}`}
                                    style={{ fontSize: "11px", borderRadius: "12px" }}
                                  >
                                    <i className={`fas ${eq.passed ? "fa-check-circle" : "fa-times-circle"} me-1`}></i>
                                    {eq.name}: {eq.passed ? "Yes" : "No"}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        {/* Type */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="fas fa-tag me-1 text-secondary"></i> Type:
                          </span>
                          <span className="fw-bold text-dark d-inline-flex align-items-center gap-1" style={{ fontSize: "13px" }}>
                            {selectedReport?.clockInType === 1 && (
                              <>
                                <img src={ShiftIcon} alt="Shift" style={{ width: "16px", height: "16px" }} /> Site
                              </>
                            )}
                            {selectedReport?.clockInType === 2 && (
                              <>
                                <img src={LunchIcon} alt="Lunch" style={{ width: "16px", height: "16px" }} /> Lunch
                              </>
                            )}
                            {selectedReport?.clockInType === 3 && (
                              <>
                                <img src={BreakIcon} alt="Break" style={{ width: "16px", height: "16px" }} /> Break
                              </>
                            )}
                          </span>
                        </div>

                        {/* Dynamic Distances if present */}
                        {selectedReport?.distanceFromSiteIn && (
                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                            <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>Distance From Site:</span>
                            <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{selectedReport?.distanceFromSiteIn}</span>
                          </div>
                        )}
                        {selectedReport?.accuracyIn && (
                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                            <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>Accuracy:</span>
                            <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{selectedReport?.accuracyIn}</span>
                          </div>
                        )}
                        {selectedReport?.distanceIn && (
                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                            <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>Distance:</span>
                            <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{selectedReport?.distanceIn}</span>
                          </div>
                        )}

                        {/* Rating */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="fas fa-star me-1 text-secondary"></i> Rating:
                          </span>
                          <span className="fw-bold text-dark d-flex align-items-center gap-1" style={{ fontSize: "13px" }}>
                            <span
                              className={`locationIn ${selectedReport?.locationRatingIn === "Very Good"
                                ? "vg"
                                : selectedReport?.locationRatingIn === "Good"
                                  ? "g"
                                  : selectedReport?.locationRatingIn === "Average"
                                    ? "a"
                                    : ""
                                }`}
                            ></span>
                            {selectedReport?.locationRatingIn || "-"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Clock Out Card */}
                    <div
                      className="card border-0 shadow-sm"
                      style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0" }}
                    >
                      <div
                        className="card-header py-2 px-3 d-flex align-items-center gap-2 border-bottom"
                        style={{ backgroundColor: "#fff7ed", borderBottomColor: "#fed7aa" }}
                      >
                        <i className="fas fa-sign-out-alt text-danger" style={{ fontSize: "16px" }}></i>
                        <h6 className="m-0 fw-bold text-danger" style={{ fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                          Clock Out
                        </h6>
                      </div>
                      <div className="card-body p-3 bg-white" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="far fa-clock me-1 text-secondary"></i> Clock Out Date:
                          </span>
                          <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                            {selectedReport?.outDateLocal
                              ? moment.parseZone(selectedReport?.outDateLocal).format("MMM D, YYYY, h:mm:ss A")
                              : "-"}
                          </span>
                        </div>

                        {/* Client */}
                        {(() => {
                          const clientName =
                            selectedReport?.clientDetails?.companyName ||
                            selectedReport?.clientId?.companyName ||
                            (typeof selectedReport?.clientId === "object" ? selectedReport?.clientId?.companyName : null) ||
                            selectedReport?.clientSiteId?.clientId?.companyName ||
                            selectedReport?.userId?.clientId?.companyName ||
                            selectedReport?.clientName;

                          if (!clientName) return null;

                          return (
                            <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                              <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                                <i className="far fa-building me-1 text-secondary"></i> Client:
                              </span>
                              <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{clientName}</span>
                            </div>
                          );
                        })()}

                        {/* Site */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="fas fa-map-marker-alt me-1 text-secondary"></i> Site:
                          </span>
                          <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>
                            {selectedReport?.clientSiteId?.siteName || selectedReport?.siteDetails?.siteName || "-"}
                          </span>
                        </div>

                        {/* Type */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="fas fa-tag me-1 text-secondary"></i> Type:
                          </span>
                          <span className="fw-bold text-dark d-inline-flex align-items-center gap-1" style={{ fontSize: "13px" }}>
                            {selectedReport?.clockOutType === 1 && (
                              <>
                                <img src={ShiftIcon} alt="Shift" style={{ width: "16px", height: "16px" }} /> Site
                              </>
                            )}
                            {selectedReport?.clockOutType === 2 && (
                              <>
                                <img src={LunchIcon} alt="Lunch" style={{ width: "16px", height: "16px" }} /> Lunch
                              </>
                            )}
                            {selectedReport?.clockOutType === 3 && (
                              <>
                                <img src={BreakIcon} alt="Break" style={{ width: "16px", height: "16px" }} /> Break
                              </>
                            )}
                          </span>
                        </div>

                        {/* Dynamic Distances if present */}
                        {selectedReport?.distanceFromSiteOut && (
                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                            <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>Distance from site:</span>
                            <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{selectedReport?.distanceFromSiteOut}</span>
                          </div>
                        )}
                        {selectedReport?.accuracyOut && (
                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                            <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>Accuracy:</span>
                            <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{selectedReport?.accuracyOut}</span>
                          </div>
                        )}
                        {selectedReport?.distanceOut && (
                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-1 pb-2 border-bottom">
                            <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>Distance:</span>
                            <span className="fw-bold text-dark" style={{ fontSize: "13px" }}>{selectedReport?.distanceOut}</span>
                          </div>
                        )}

                        {/* Rating */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-1">
                          <span className="text-muted fw-semibold" style={{ fontSize: "13px" }}>
                            <i className="fas fa-star me-1 text-secondary"></i> Rating:
                          </span>
                          <span className="fw-bold text-dark d-flex align-items-center gap-1" style={{ fontSize: "13px" }}>
                            <span
                              className={`locationIn ${selectedReport?.locationRatingOut === "Very Good"
                                ? "vg"
                                : selectedReport?.locationRatingOut === "Good"
                                  ? "g"
                                  : selectedReport?.locationRatingOut === "Average"
                                    ? "a"
                                    : ""
                                }`}
                            ></span>
                            {selectedReport?.locationRatingOut || "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Google Map */}
                  <div className="col-12 col-lg-5">
                    <div
                      className="shadow-sm overflow-hidden"
                      style={{ borderRadius: "12px", border: "1px solid #cbd5e1", height: "100%", minHeight: "350px" }}
                    >
                      <GoogleMap
                        mapContainerStyle={{ width: "100%", height: "100%", minHeight: "350px" }}
                        center={center}
                        zoom={15}
                        mapTypeId="satellite"
                      >
                        {/* Marker for 'In' */}
                        {hasIn && (
                          <Marker
                            position={{ lat: Number(coordinates.in.lat), lng: Number(coordinates.in.lng) }}
                            label={{
                              text: "In",
                              color: "white",
                              fontSize: "12px",
                              fontWeight: "bold",
                            }}
                          />
                        )}

                        {/* Marker for 'Out' */}
                        {hasOut && (
                          <Marker
                            position={{ lat: Number(coordinates.out.lat), lng: Number(coordinates.out.lng) }}
                            label={{
                              text: "Out",
                              color: "white",
                              fontSize: "12px",
                              fontWeight: "bold",
                            }}
                          />
                        )}
                      </GoogleMap>
                    </div>
                  </div>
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
          setEditOfficerPendingDisciplinary([]);
          resetFields();
        }}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Time Clock Entry</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="row g-3">
              {editOfficerPendingDisciplinary.length > 0 && (
                <div className="col-sm-12">
                  <div
                    className="alert alert-warning d-flex align-items-center mb-0"
                    role="alert"
                    style={{
                      fontSize: "13px",
                      borderRadius: "8px",
                      border: "1px solid #ffeeba",
                      backgroundColor: "#fff3cd",
                      color: "#856404",
                      padding: "8px 12px",
                    }}
                  >
                    <i
                      className="fas fa-exclamation-triangle me-2"
                      style={{ fontSize: "16px", color: "#856404" }}
                    ></i>
                    <div>
                      <strong>Warning:</strong> This officer has{" "}
                      <strong>{editOfficerPendingDisciplinary.length}</strong> pending
                      disciplinary action{editOfficerPendingDisciplinary.length > 1 ? "s" : ""} that{" "}
                      {editOfficerPendingDisciplinary.length > 1 ? "have" : "has"} not been signed by the officer.
                    </div>
                  </div>
                </div>
              )}

              {/* Past Date Entry checkbox — col-sm-12 FIRST so grid rows: checkbox | Clock In Date + Clock In Type + Post | Clock Out Date + Clock Out Type */}
              {Number(inType) === 1 && (editAvailablePosts.length > 0 || isPastEditEntry) && (
                <div className="col-sm-12">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={isPastEditEntry}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setIsPastEditEntry(checked);
                          setEditPost("");
                          if (checked) {
                            // Fetch full site details to get sitePost array
                            const siteId = selectedReport?.clientSiteId?._id;
                            if (siteId) {
                              setLoadingEditPosts(true);
                              DataService.getSitesById(siteId)
                                .then((res) => {
                                  const siteData = res?.data?.data;
                                  const allPosts =
                                    siteData?.sitePost ||
                                    siteData?.posts ||
                                    siteData?.sitePosts ||
                                    [];
                                  setEditAvailablePosts(Array.isArray(allPosts) ? allPosts : []);
                                })
                                .catch(() => { })
                                .finally(() => setLoadingEditPosts(false));
                            }
                          } else {
                            // Reload dynamic available posts
                            const siteId = selectedReport?.clientSiteId?._id;
                            if (siteId) {
                              setLoadingEditPosts(true);
                              DataService.getAvailableSitePosts(siteId, 30)
                                .then((res) => {
                                  let posts = res?.data?.data;
                                  if (Array.isArray(posts)) {
                                    setEditAvailablePosts(posts);
                                  }
                                })
                                .catch(() => { })
                                .finally(() => setLoadingEditPosts(false));
                            }
                          }
                        }}
                        size="small"
                        color="warning"
                      />
                    }
                    label={
                      <span style={{ fontSize: "0.82rem", color: "#856404", fontWeight: 600 }}>
                        Past Date Entry{" "}
                        <span style={{ fontWeight: 400, color: "#6c757d", fontSize: "0.75rem" }}>
                          (Show all site posts including occupied ones)
                        </span>
                      </span>
                    }
                    sx={{ margin: 0 }}
                  />
                </div>
              )}

              {/* Clock In Date */}
              <div className={Number(inType) === 1 ? "col-md-4" : "col-md-6"}>
                <DateTimePicker
                  label="Clock In Date"
                  value={inTime ? dayjs(inTime) : null}
                  onChange={(newVal) =>
                    setInTime(dayjs(newVal).format("YYYY-MM-DDTHH:mm"))
                  }
                  views={["year", "month", "day", "hours", "minutes"]}
                  timeSteps={{ minutes: 1 }}
                  slotProps={{ textField: { fullWidth: true, size: "small", readOnly: true } }}
                />
              </div>

              {/* Clock In Type */}
              <div className={Number(inType) === 1 ? "col-md-4" : "col-md-6"}>
                <FormControl fullWidth size="small">
                  <InputLabel>Clock In Type</InputLabel>
                  <Select
                    value={inType}
                    label="Clock In Type"
                    // disabled={selectedReport?.clockInType}
                    onChange={(e) => setInType(e.target.value)}
                  >
                    <MenuItem value={1}>Shift</MenuItem>
                    <MenuItem value={2}>Lunch</MenuItem>
                    <MenuItem value={3}>Break</MenuItem>
                  </Select>
                </FormControl>
              </div>

              {/* Post Dropdown (Only for Shift Start) — col-md-4 completes the 3-column row */}
              {Number(inType) === 1 && (
                <div className="col-md-4">
                  {(() => {
                    const postsList = Array.from(new Set([...editAvailablePosts])).filter(Boolean);
                    if (editPost && !postsList.includes(editPost)) {
                      postsList.unshift(editPost);
                    }

                    return (
                      <FormControl fullWidth size="small">
                        <InputLabel>Post</InputLabel>
                        <Select
                          value={editPost || ""}
                          label="Post"
                          onOpen={() => {
                            if (isPastEditEntry) return; // skip API in past date mode
                            const siteId = selectedReport?.clientSiteId?._id;
                            if (siteId) {
                              setLoadingEditPosts(true);
                              DataService.getAvailableSitePosts(siteId, 30)
                                .then((res) => {
                                  let posts = res?.data?.data;
                                  if (Array.isArray(posts)) {
                                    if (editPost && !posts.includes(editPost)) {
                                      posts = [editPost, ...posts];
                                    }
                                    setEditAvailablePosts(posts);
                                  }
                                })
                                .catch((err) => {
                                  console.error("Error refreshing posts for edit modal:", err);
                                })
                                .finally(() => {
                                  setLoadingEditPosts(false);
                                });
                            }
                          }}
                          onChange={(e) => setEditPost(e.target.value)}
                          sx={{
                            background: isPastEditEntry ? "#fff8e1" : undefined,
                          }}
                        >
                          {postsList.length > 0 ? (
                            postsList.map((postName, idx) => (
                              <MenuItem key={idx} value={postName}>
                                {postName}
                              </MenuItem>
                            ))
                          ) : (
                            <MenuItem value="" disabled>
                              {loadingEditPosts ? "Loading posts..." : "No Posts Available"}
                            </MenuItem>
                          )}
                        </Select>
                      </FormControl>
                    );
                  })()}
                </div>
              )}

              {/* Row 2: Clock Out Date & Clock Out Type */}
              <div className="col-md-6">
                <DateTimePicker
                  label="Clock Out Date"
                  value={outTime ? dayjs(outTime) : null}
                  onChange={(newVal) =>
                    setOutTime(dayjs(newVal).format("YYYY-MM-DDTHH:mm"))
                  }
                  views={["year", "month", "day", "hours", "minutes"]}
                  timeSteps={{ minutes: 1 }}
                  slotProps={{ textField: { fullWidth: true, size: "small", readOnly: true } }}
                />
              </div>

              <div className="col-md-6">
                <FormControl fullWidth size="small">
                  <InputLabel>Clock Out Type</InputLabel>
                  <Select
                    value={outType}
                    label="Clock Out Type"
                    // disabled={selectedReport?.clockOutType}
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
        size="lg"
        onHide={() => {
          setAddPopup(false);
          setAddOfficerPendingDisciplinary([]);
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
                  getOptionKey={(opt) => opt?._id}
                  getOptionLabel={(opt) =>
                    `${opt?.firstName || ""} ${opt?.lastName || ""}`.trim()
                  }
                  renderOption={(props, opt) => (
                    <li {...props} key={opt?._id}>
                      {`${opt?.firstName || ""} ${opt?.lastName || ""}`.trim()}
                      {opt?.userName ? ` (${opt.userName})` : ""}
                    </li>
                  )}
                  value={
                    officerData?.find((o) => o?._id === addOfficerId) || null
                  }
                  onChange={(e, newValue) => {
                    const oId = newValue?._id || "";
                    setAddOfficerId(oId);
                    if (oId) {
                      checkOfficerDisciplinaryActions(oId, false);
                      DataService.getSiteByOfficerId(oId)
                        .then((res) => {
                          const rawData = res?.data?.data || res?.data;
                          if (!rawData) return;

                          const firstSite = Array.isArray(rawData) ? rawData[0] : rawData;
                          if (!firstSite) return;

                          const cId =
                            typeof firstSite?.clientId === "object"
                              ? firstSite?.clientId?._id
                              : firstSite?.clientId || "";

                          const sId = firstSite?._id || "";

                          if (cId) {
                            setAddClientId(cId);
                            DataService.getSites(cId)
                              .then((siteRes) => {
                                const siteList = siteRes?.data?.data || [];
                                setSites(siteList);
                                if (sId) {
                                  setAddSiteId(sId);
                                }
                              })
                              .catch((err) =>
                                console.error("Failed to fetch sites for client", err)
                              );
                          } else if (sId) {
                            setAddSiteId(sId);
                          }
                        })
                        .catch((err) => {
                          console.error("Failed to fetch site by officer ID", err);
                        });
                    } else {
                      setAddOfficerPendingDisciplinary([]);
                    }
                  }}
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
                {addOfficerPendingDisciplinary.length > 0 && (
                  <div
                    className="alert alert-warning d-flex align-items-center mt-2 mb-0"
                    role="alert"
                    style={{
                      fontSize: "13px",
                      borderRadius: "8px",
                      border: "1px solid #ffeeba",
                      backgroundColor: "#fff3cd",
                      color: "#856404",
                      padding: "8px 12px",
                    }}
                  >
                    <i
                      className="fas fa-exclamation-triangle me-2"
                      style={{ fontSize: "16px", color: "#856404" }}
                    ></i>
                    <div>
                      <strong>Warning:</strong> This officer has{" "}
                      <strong>{addOfficerPendingDisciplinary.length}</strong> pending
                      disciplinary action{addOfficerPendingDisciplinary.length > 1 ? "s" : ""} that{" "}
                      {addOfficerPendingDisciplinary.length > 1 ? "have" : "has"} not been signed by the officer.
                    </div>
                  </div>
                )}
              </div>

              {/* Client & Site & Post */}
              {(() => {
                const selectedSiteObj = sites?.find((s) => s?._id === addSiteId);
                const allSitePostsForDisplay =
                  selectedSiteObj?.sitePost ||
                  selectedSiteObj?.posts ||
                  selectedSiteObj?.sitePosts ||
                  [];
                const postOptions = isPastDateEntry
                  ? allSitePostsForDisplay
                  : addAvailablePosts;
                const hasPosts =
                  selectedSiteObj &&
                  ((allSitePostsForDisplay && allSitePostsForDisplay.length > 0) ||
                    (addAvailablePosts && addAvailablePosts.length > 0) ||
                    loadingAddPosts);

                const colClass = hasPosts ? "col-sm-4" : "col-sm-6";

                return (
                  <>
                    {/* Past Date Entry checkbox — shown only when site has posts, full-width FIRST so grid rows stay aligned */}
                    {hasPosts && (
                      <div className="col-sm-12">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={isPastDateEntry}
                              onChange={(e) => {
                                setIsPastDateEntry(e.target.checked);
                                setAddPost("");
                              }}
                              size="small"
                              color="warning"
                            />
                          }
                          label={
                            <span style={{ fontSize: "0.82rem", color: "#856404", fontWeight: 600 }}>
                              Past Date Entry{" "}
                              <span style={{ fontWeight: 400, color: "#6c757d", fontSize: "0.75rem" }}>
                                (Show all site posts including occupied ones)
                              </span>
                            </span>
                          }
                          sx={{ margin: 0 }}
                        />
                      </div>
                    )}

                    {/* Client */}
                    <div className={colClass}>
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

                    {/* Site */}
                    <div className={colClass}>
                      <label className="form-label fw-bold">Site*</label>
                      <Autocomplete
                        options={sites || []}
                        getOptionLabel={(opt) => opt?.siteName || ""}
                        value={sites?.find((s) => s?._id === addSiteId) || null}
                        onChange={(e, newValue) => {
                          setAddSiteId(newValue?._id || "");
                        }}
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

                    {/* Post */}
                    {hasPosts && (
                      <div className={colClass}>
                        <label className="form-label fw-bold">Post*</label>
                        <Autocomplete
                          options={postOptions}
                          loading={!isPastDateEntry && loadingAddPosts}
                          onOpen={() => {
                            if (!isPastDateEntry) fetchAddAvailablePosts();
                          }}
                          noOptionsText={
                            !isPastDateEntry && loadingAddPosts
                              ? "Loading available posts..."
                              : isPastDateEntry
                                ? "No posts configured for this site"
                                : "No available posts (all occupied)"
                          }
                          getOptionLabel={(opt) =>
                            opt ? String(opt.postName || opt.name || opt) : ""
                          }
                          value={addPost || null}
                          onChange={(e, newValue) => {
                            const postVal = newValue
                              ? typeof newValue === "string"
                                ? newValue
                                : newValue.postName || newValue.name || newValue
                              : "";
                            setAddPost(postVal);
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              placeholder={
                                !isPastDateEntry && loadingAddPosts
                                  ? "Loading posts..."
                                  : isPastDateEntry
                                    ? "--All Site Posts--"
                                    : "--Available Posts--"
                              }
                              size="small"
                              variant="outlined"
                              required
                            />
                          )}
                          sx={{
                            background: isPastDateEntry ? "#fff8e1" : "#fff",
                            borderRadius: 1,
                          }}
                        />
                      </div>
                    )}
                  </>
                );
              })()}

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
                  slotProps={{ textField: { fullWidth: true, size: "small", readOnly: true } }}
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
                  slotProps={{ textField: { fullWidth: true, size: "small", readOnly: true } }}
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
