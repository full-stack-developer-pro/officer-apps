import { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import moment from "moment";
import { Autocomplete, TextField } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import DataService from "../../services/data.service";
import { useOfficerContext } from "../../context/OfficerContext";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import Loader from "../../common/Loader";
import icon from "../../images/excel.png";
import "../../customCss/Sites.css";
import Pagination from "../../components/Pagination";
import "../../customCss/Common.css";
import "../../customCss/Vacation.css";

const VacationRequestsList = () => {
  const popupRef = useRef(null);
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [totalRecords, setTotalRecords] = useState(0);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [vacationData, setVacationData] = useState(null);
  const [selectedEdit, setSelectedEdit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preLoader, setPreLoader] = useState(false);
  const [actionPopup, setActionPopup] = useState(false);
  const [showAssignPrompt, setShowAssignPrompt] = useState(false);
  const [showAssignFlow, setShowAssignFlow] = useState(false);
  const [officers, setOfficers] = useState([]);
  const [sitesData, setSitesData] = useState([]);
  const [filteredSchedules, setFilteredSchedules] = useState([]);
  const [dateAssignments, setDateAssignments] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showLeaveBanner, setShowLeaveBanner] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const [globalOfficer, setGlobalOfficer] = useState(null);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [assignedSchedules, setAssignedSchedules] = useState([]);
  const [editingSchedId, setEditingSchedId] = useState(null);
  const [editOfficerId, setEditOfficerId] = useState(null);
  const [singleScheduleLoading, setSingleScheduleLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    title: "",
    message: "",
    confirmText: "Yes",
    cancelText: "No",
    loading: false,
    onConfirm: null,
    onCancel: null,
  });

  const [showAddPopup, setShowAddPopup] = useState(false);
  const [addForm, setAddForm] = useState({
    userId: "",
    startDate: null,
    endDate: null,
    leaveType: "fullDay",
    startTime: "",
    endTime: "",
    reason: "",
  });
  const [btnLoading, setBtnLoading] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    getAllOfficers();
    getSites();
  }, []);


  const toggleSidebar = () => setIsSidebarOpen((s) => !s);

  const formatTimeAMPM = (timeStr) => {
    if (!timeStr) return "N/A";
    if (
      timeStr.includes("AM") ||
      timeStr.includes("PM") ||
      timeStr.includes("am") ||
      timeStr.includes("pm")
    ) {
      return timeStr;
    }
    const parsed = moment(timeStr, ["HH:mm", "H:mm", "HH:mm:ss"]);
    if (parsed.isValid()) {
      return parsed.format("h:mm A");
    }
    return timeStr;
  };

  const getAcceptedByInfo = (item) => {
    if (!item || item.vacationRequestStatus !== "Approved") {
      return { isAccepted: false, isOfficerAccepted: false, type: null, text: "—", label: "—", at: null };
    }

    // Only identify accepted-by info if the backend provided acceptedByType or acceptedBy (stored in new entries)
    // Older entries do not have this data, so we cannot know whether Admin or Officer accepted them.
    const hasAcceptedData = Boolean(item.acceptedByType || item.acceptedBy);
    if (!hasAcceptedData) {
      return { isAccepted: false, isOfficerAccepted: false, type: null, text: "—", label: "—", at: null };
    }

    const at = item.acceptedAt || null;

    const acceptedByObj = typeof item.acceptedBy === "object" ? item.acceptedBy : null;
    const acceptedByName = acceptedByObj
      ? `${acceptedByObj.firstName || ""} ${acceptedByObj.lastName || ""}`.trim()
      : "";

    const role = (item.acceptedByRole || acceptedByObj?.role || "").toLowerCase();
    const type = (item.acceptedByType || "").toLowerCase();

    const isOfficer = type === "relievingofficer" || role === "officer";
    const isAdmin = type === "admin" || ["admin", "superadmin", "leadadmin"].includes(role);

    if (isOfficer) {
      const officerName = acceptedByName || "Officer";
      return {
        isAccepted: true,
        isOfficerAccepted: true,
        type: "officer",
        label: "Officer",
        text: `${officerName} (Officer)`,
        at,
      };
    }

    if (isAdmin) {
      return {
        isAccepted: true,
        isOfficerAccepted: false,
        type: "admin",
        label: "Admin",
        text: acceptedByName ? `${acceptedByName} (Admin)` : "Admin",
        at,
      };
    }

    return {
      isAccepted: true,
      isOfficerAccepted: false,
      type: "admin",
      label: "Admin",
      text: acceptedByName || "Admin",
      at,
    };
  };

  // Auto-open popup when ?id= is present in URL (e.g. from notification link)
  const location = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const idFromUrl = params.get('id');
    if (idFromUrl) {
      handleActionClick(idFromUrl);
    }
  }, [location.search]);

  const getVacationsList = (
    pageToFetch = currentPage,
    limitToFetch = limit,
    officerToFilter = selectedOfficer,
    fromToFilter = fromDate,
    toToFilter = toDate
  ) => {
    setPreLoader(true);
    DataService.getVacationsList(
      pageToFetch,
      limitToFetch,
      officerToFilter,
      fromToFilter,
      toToFilter
    )
      .then((res) => {
        const list = res?.data?.data || [];
        setData([...list]);
        if (res?.data?.pagination) {
          setTotalRecords(res.data.pagination.total || 0);
        } else {
          setTotalRecords(list.length);
        }
      })
      .catch((err) => console.error("Error fetching vacation list:", err))
      .finally(() => setPreLoader(false));
  };

  useEffect(() => {
    getVacationsList(currentPage, limit, selectedOfficer, fromDate, toDate);
  }, [currentPage, limit, selectedOfficer, fromDate, toDate]);

  const getVacationRequestById = (id) => {
    setPreLoader(true);
    return DataService.getVacationRequestById(id)
      .then((res) => {
        const vd = res?.data?.data || null;
        setVacationData(vd);
        return vd;
      })
      .catch((err) => {
        console.error("Failed to fetch vacation details", err);
        toast.error("Failed to load vacation details.");
        return null;
      })
      .finally(() => setPreLoader(false));
  };

  const handleActionClick = async (itemOrId) => {
    const id = typeof itemOrId === "object" ? itemOrId?._id : itemOrId;
    setSelectedEdit(id);
    setActionPopup(true);
    setShowAssignFlow(false);
    setFilteredSchedules([]);
    setDateAssignments([]);
    setGlobalOfficer(null);
    setAssignedSchedules([]);
    setEditingSchedId(null);
    const details = await getVacationRequestById(id);

    if (details && details.vacationRequestStatus === "Approved") {
      try {
        if (!officers?.length) getAllOfficers();
        const schedRes = await DataService.getSchedulesByVacationId(id);
        setAssignedSchedules(schedRes?.data?.data || []);
      } catch (err) {
        console.error("Failed to fetch assigned schedules for vacation", err);
      }
    }

    if (details && typeof itemOrId === "object" && itemOrId?.relievingOfficerId) {
      setVacationData({
        ...details,
        relievingOfficerId: itemOrId.relievingOfficerId,
      });
    }
  };

  const handleUpdateSingleScheduleOfficer = async (schedId, siteId) => {
    if (!editOfficerId) {
      toast.error("Please select an officer.");
      return;
    }
    setSingleScheduleLoading(true);
    try {
      await DataService.editSchedule(schedId, {
        officerId: editOfficerId,
        siteId: siteId || "",
      });
      await DataService.updateVacation(selectedEdit, { relievingOfficerId: editOfficerId });
      await getVacationRequestById(selectedEdit);
      toast.success("Relieving officer updated successfully.");
      setEditingSchedId(null);
      const schedRes = await DataService.getSchedulesByVacationId(selectedEdit);
      setAssignedSchedules(schedRes?.data?.data || []);
      getVacationsList();
    } catch (err) {
      console.error("Error updating schedule officer:", err);
      toast.error(err?.response?.data?.message || "Failed to update schedule officer.");
    } finally {
      setSingleScheduleLoading(false);
    }
  };

  const onApproveClick = () => {
    if (
      Array.isArray(vacationData?.coverageApplicants) &&
      vacationData.coverageApplicants.length > 0
    ) {
      if (!selectedApplicant) {
        toast.warning("Please select one officer to approve coverage.");
        return;
      }
      openAssignFlow(selectedApplicant);
      return;
    }
    setShowAssignPrompt(true);
  };

  const approveDirectly = async () => {
    setShowAssignPrompt(false);
    setLoading(true);
    try {
      await DataService.updateVacation(selectedEdit, {
        vacationRequestStatus: "Approved",
      });
      toast.success("Vacation approved.");
      setActionPopup(false);
      getVacationsList();
    } catch (err) {
      console.error("Approve failed", err);
      toast.error(err?.response?.data?.message || "Failed to approve.");
    } finally {
      setLoading(false);
    }
  };

  const buildDateAssignments = (scheduleList) => {
    const assignments = [];
    for (const fs of scheduleList) {
      const siteId = fs.site?._1d || fs.site?._id || fs.site;
      const siteName = fs.site?.siteName || "";
      for (const d of fs.filteredDates || []) {
        const slotStart =
          (vacationData?.isHalfDay || vacationData?.leaveType === "Half Day") &&
            vacationData?.startTime
            ? vacationData.startTime
            : d.startDateTime
              ? moment.utc(d.startDateTime).format("HH:mm")
              : "";
        const slotEnd =
          (vacationData?.isHalfDay || vacationData?.leaveType === "Half Day") &&
            vacationData?.endTime
            ? vacationData.endTime
            : d.endDateTime
              ? moment.utc(d.endDateTime).format("HH:mm")
              : "";

        assignments.push({
          scheduleId: fs._id,
          siteId,
          siteName,
          postItem: fs.postItem || "",
          instruction: fs.instruction || "",
          date: d.date,
          day: d.day,
          originalStart: moment.utc(d.startDateTime).format("h:mm A"),
          originalEnd: moment.utc(d.endDateTime).format("h:mm A"),
          slots: [
            {
              officerId: null,
              startTime: slotStart,
              endTime: slotEnd,
            },
          ],
        });
      }
    }
    return assignments;
  };

  const openAssignFlow = async (preselectedOfficer = null) => {
    if (!vacationData) {
      await getVacationRequestById(selectedEdit);
    }
    await getAllOfficers();
    setDateAssignments([]);
    setFilteredSchedules([]);
    setGlobalOfficer(preselectedOfficer || null);
    setShowAssignPrompt(false);
    setActionPopup(true);
    setShowAssignFlow(true);
    await fetchFilteredSchedules();
    if (preselectedOfficer) {
      handleGlobalOfficerChange(preselectedOfficer);
    }
  };

  const handleUpdate = (status) => {
    if (status === "Approved") {
      onApproveClick();
      return;
    }
    setLoading(true);
    DataService.updateVacation(selectedEdit, { vacationRequestStatus: status })
      .then(() => {
        toast.success("Status updated successfully");
        setLoading(false);
        setActionPopup(false);
        getVacationsList();
      })
      .catch((err) => {
        const msg =
          err?.response?.data?.message || err?.message || "Update failed";
        toast.error(msg);
        setLoading(false);
      });
  };

  const DownloadReports = async () => {
    setPreLoader(true);
    try {
      const response = await DataService.downloadVacationFile();
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Vacation_Requests.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      toast.error("Could not download file");
    } finally {
      setPreLoader(false);
    }
  };

  const getUniqueOfficers = (excludeUserId) => {
    if (!officers || !Array.isArray(officers)) return [];
    const seenIds = new Set();
    const result = [];

    for (const o of officers) {
      const id = o?._id || o?.id;

      if (id && id === excludeUserId) continue;
      if (id && seenIds.has(id)) continue;

      if (id) seenIds.add(id);
      result.push(o);
    }
    return result;
  };

  const filterOfficerOptions = (options, state) => {
    const query = (state.inputValue || "").trim().toLowerCase();
    if (!query) return options;
    return options.filter((option) => {
      const firstName = (option?.firstName || "").toLowerCase();
      const lastName = (option?.lastName || "").toLowerCase();
      const fullName = `${firstName} ${lastName}`.trim();
      const email = (option?.emailAddress || "").toLowerCase();
      return (
        fullName.includes(query) ||
        firstName.includes(query) ||
        lastName.includes(query) ||
        email.includes(query)
      );
    });
  };

  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  const deduplicateOfficers = (rawList) => {
    const seenIds = new Set();
    const result = [];
    for (const o of rawList) {
      const id = o?._id || o?.id;
      if (id && seenIds.has(id)) continue;
      if (id) seenIds.add(id);
      result.push(o);
    }
    return result;
  };

  useEffect(() => {
    if (cachedOfficers && cachedOfficers.length > 0) {
      setOfficers(deduplicateOfficers(cachedOfficers));
    }
  }, [cachedOfficers]);

  const getAllOfficers = async () => {
    setDataLoading(true);
    try {
      const rawList = await fetchOfficers();
      setOfficers(deduplicateOfficers(rawList || []));
    } catch (error) {
      console.error("Error fetching officers:", error);
      toast.error("Failed to load officers. Please try again.");
    } finally {
      setDataLoading(false);
    }
  };

  const getSites = async () => {
    try {
      const res = await DataService.getSites();
      setSitesData(res?.data?.data || []);
    } catch (err) {
      console.error("Failed to fetch sites", err);
    }
  };

  const generateFallbackAssignments = () => {
    if (!vacationData?.startDate || !vacationData?.endDate) return [];
    const start = moment(vacationData.startDate);
    const end = moment(vacationData.endDate);
    const assignments = [];
    let curr = start.clone();

    const defaultStartTime = vacationData?.startTime || "08:00";
    const defaultEndTime = vacationData?.endTime || "17:00";

    while (curr.isSameOrBefore(end, "day")) {
      assignments.push({
        scheduleId: null,
        siteId: "",
        siteName: "",
        postItem: "",
        instruction: "",
        date: curr.format("YYYY-MM-DD"),
        day: curr.format("dddd"),
        originalStart: vacationData?.startTime ? formatTimeAMPM(vacationData.startTime) : "08:00 AM",
        originalEnd: vacationData?.endTime ? formatTimeAMPM(vacationData.endTime) : "05:00 PM",
        isFallback: true,
        slots: [
          {
            officerId: null,
            startTime: defaultStartTime,
            endTime: defaultEndTime,
          },
        ],
      });
      curr.add(1, "day");
    }
    return assignments;
  };

  const fetchFilteredSchedules = async () => {
    if (!vacationData?.userId?._id) {
      toast.error("Original officer info missing.");
      return;
    }
    setDataLoading(true);
    try {
      const payload = {
        officerId: vacationData.userId._id,
        startDate: vacationData.startDate,
        endDate: vacationData.endDate,
      };
      const res = await DataService.filterDates(payload);
      const list = res?.data?.data || [];
      setFilteredSchedules(list);

      if (list && list.length > 0) {
        const assignments = buildDateAssignments(list);
        setDateAssignments(assignments);
      } else {
        const fallbackAssignments = generateFallbackAssignments();
        setDateAssignments(fallbackAssignments);
        toast.info(
          "Schedule not found for vacation period. Please select Site & Officer.",
        );
      }
      setGlobalOfficer(null);
      setSelectedApplicant(null);
    } catch (error) {
      console.error("Error filtering schedules:", error);
      const fallbackAssignments = generateFallbackAssignments();
      setDateAssignments(fallbackAssignments);
      setGlobalOfficer(null);
      setSelectedApplicant(null);
    } finally {
      setDataLoading(false);
    }
  };

  const updateSlot = (dateIdx, slotIdx, field, value) => {
    setDateAssignments((prev) =>
      prev.map((dateRow, di) => {
        if (di !== dateIdx) return dateRow;
        return {
          ...dateRow,
          slots: dateRow.slots.map((slot, si) =>
            si === slotIdx ? { ...slot, [field]: value } : slot,
          ),
        };
      }),
    );
    if (field === "officerId") {
      setGlobalOfficer(null);
      setSelectedApplicant(null);
    }
  };

  const handleGlobalOfficerChange = (newValue) => {
    setGlobalOfficer(newValue);
    const officerId = newValue?._id || null;
    setDateAssignments((prev) =>
      prev.map((dateRow) => ({
        ...dateRow,
        slots: dateRow.slots.map((slot) => ({
          ...slot,
          officerId,
        })),
      })),
    );
  };

  const addSlot = (dateIdx) => {
    setDateAssignments((prev) =>
      prev.map((dateRow, di) => {
        if (di !== dateIdx) return dateRow;
        return {
          ...dateRow,
          slots: [
            ...dateRow.slots,
            { officerId: null, startTime: "", endTime: "" },
          ],
        };
      }),
    );
  };

  const removeSlot = (dateIdx, slotIdx) => {
    setDateAssignments((prev) =>
      prev.map((dateRow, di) => {
        if (di !== dateIdx) return dateRow;
        return {
          ...dateRow,
          slots: dateRow.slots.filter((_, si) => si !== slotIdx),
        };
      }),
    );
  };

  const getAllFilledSlots = () => {
    const filled = [];
    for (const dateRow of dateAssignments) {
      for (const slot of dateRow.slots) {
        if (slot.officerId) {
          filled.push({ ...slot, dateRow });
        }
      }
    }
    return filled;
  };

  const doCreateAndApprove = async () => {
    const allSlots = getAllFilledSlots();
    if (!allSlots.length) {
      toast.error("Please assign at least one date to an officer.");
      return;
    }

    for (const item of allSlots) {
      if (!item.dateRow.siteId) {
        toast.error(
          `Please select a Site for ${moment
            .utc(item.dateRow.date)
            .format("LL")}.`,
        );
        return;
      }
      if (!item.startTime || !item.endTime) {
        toast.error(
          `Please set start and end time for ${moment
            .utc(item.dateRow.date)
            .format("LL")}.`,
        );
        return;
      }
    }

    setAssignLoading(true);
    setConfirmModal((c) => ({ ...c, loading: true }));
    try {
      const createPromises = allSlots.map((item) => {
        const siteObj =
          sitesData?.find((s) => s._id === item.dateRow.siteId) || {};
        const clientId = siteObj.clientId || null;
        const dayName = item.dateRow.day
          ? item.dateRow.day.charAt(0).toUpperCase() + item.dateRow.day.slice(1)
          : moment.utc(item.dateRow.date).format("dddd");

        const payload = {
          siteId: item.dateRow.siteId,
          officerId: item.officerId,
          clientId,
          from: item.dateRow.date,
          to: item.dateRow.date,
          times: [
            {
              day: dayName,
              startTime: item.startTime,
              endTime: item.endTime,
            },
          ],
          postItem: item.dateRow.postItem,
          instruction: item.dateRow.instruction,
          absentOfficerId: vacationData?.userId?._id || null,
          vacationId: vacationData?._id || null,
          callOff: true,
        };
        return DataService.Createschedule(payload);
      });

      const primaryRelievingOfficerId =
        allSlots.find((item) => item.officerId)?.officerId || null;

      await Promise.all(createPromises);
      await DataService.updateVacation(selectedEdit, {
        vacationRequestStatus: "Approved",
        relievingOfficerId: primaryRelievingOfficerId,
      });
      toast.success(
        `${allSlots.length} schedule(s) assigned and vacation updated.`,
      );
      setShowAssignFlow(false);
      setActionPopup(false);
      setShowAssignPrompt(false);
      setDateAssignments([]);
      setFilteredSchedules([]);
      setGlobalOfficer(null);
      setSelectedApplicant(null);
      setAssignedSchedules([]);
      getVacationsList();
    } catch (err) {
      console.error("Assign + approve failed", err);
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Failed while assigning schedules or approving.",
      );
    } finally {
      setAssignLoading(false);
      setConfirmModal((c) => ({
        ...c,
        loading: false,
        open: false,
        onConfirm: null,
        onCancel: null,
      }));
    }
  };

  const showConfirm = ({
    title,
    message,
    confirmText = "Yes",
    cancelText = "No",
    onConfirm,
    onCancel,
  }) => {
    setConfirmModal({
      open: true,
      title,
      message,
      confirmText,
      cancelText,
      loading: false,
      onConfirm,
      onCancel,
    });
  };

  const handleConfirm = async () => {
    if (typeof confirmModal.onConfirm === "function") {
      try {
        setConfirmModal((c) => ({ ...c, loading: true }));
        await confirmModal.onConfirm();
      } catch (err) {
        console.error("Error in confirm action:", err);
      } finally {
        setConfirmModal((c) => ({
          ...c,
          loading: false,
          open: false,
          onConfirm: null,
          onCancel: null,
        }));
      }
    } else {
      setConfirmModal((c) => ({ ...c, open: false }));
    }
  };

  const handleCancelConfirm = () => {
    if (typeof confirmModal.onCancel === "function") {
      try {
        confirmModal.onCancel();
      } catch (err) {
        console.error("Error in confirm cancel:", err);
      }
    }
    setConfirmModal((c) => ({
      ...c,
      open: false,
      onConfirm: null,
      onCancel: null,
    }));
  };

  const assignAndApprove = async () => {
    const hasUnassignedDates = dateAssignments.some((dateRow) =>
      dateRow.slots.some((slot) => !slot.officerId)
    );

    if (hasUnassignedDates) {
      return toast.error("Please select an officer for all dates.");
    }

    const allSlots = getAllFilledSlots();
    if (!allSlots.length)
      return toast.error("Please assign at least one date to an officer.");

    for (const item of allSlots) {
      if (!item.startTime || !item.endTime) {
        toast.error(
          `Please set start and end time for ${moment
            .utc(item.dateRow.date)
            .format("LL")}.`,
        );
        return;
      }
    }

    const isAlreadyApproved = vacationData?.vacationRequestStatus === "Approved";

    if (isAlreadyApproved) {
      showConfirm({
        title: "Assign Relieving Officer",
        message: `This will assign the relieving officer(s) to the selected ${allSlots.length} date(s). Do you want to proceed?`,
        confirmText: "Assign Officer",
        cancelText: "Cancel",
        onConfirm: async () => {
          await doCreateAndApprove();
        },
      });
      return;
    }

    if (!filteredSchedules?.length) {
      showConfirm({
        title: "No templates found",
        message:
          "No templates found to copy. Do you want to approve the vacation without assigning schedules?",
        confirmText: "Approve without assigning",
        cancelText: "Cancel",
        onConfirm: async () => {
          setLoading(true);
          try {
            await DataService.updateVacation(selectedEdit, {
              vacationRequestStatus: "Approved",
            });
            toast.success("Vacation approved.");
            setShowAssignFlow(false);
            setActionPopup(false);
            setShowAssignPrompt(false);
            getVacationsList();
          } catch (err) {
            console.error("Approve failed", err);
            toast.error(err?.response?.data?.message || "Failed to approve.");
          } finally {
            setLoading(false);
          }
        },
      });
      return;
    }
    showConfirm({
      title: "Create & Approve",
      message: `This will assign the relieving officer(s) to the selected ${allSlots.length} date(s) and approve the vacation request. Do you want to proceed?`,
      confirmText: "Create & Approve",
      cancelText: "Cancel",
      onConfirm: async () => {
        await doCreateAndApprove();
      },
    });
  };

  const handleDeleteClick = (item) => {
    showConfirm({
      title: "Delete Vacation Request",
      message: `Are you sure you want to delete the vacation request for ${`${item?.userId?.firstName || ""} ${item?.userId?.lastName || ""}`.trim() || "this officer"
        }?`,
      confirmText: "Delete",
      cancelText: "Cancel",
      onConfirm: async () => {
        try {
          await DataService.deleteVacation(item._id);
          toast.success("Vacation request deleted successfully.");
          getVacationsList();
        } catch (err) {
          console.error("Delete failed", err);
          toast.error(
            err?.response?.data?.message || "Failed to delete request.",
          );
        }
      },
    });
  };

  const handleAddVacationSubmit = (e) => {
    e.preventDefault();
    if (!addForm.userId || !addForm.startDate || !addForm.reason) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (addForm.leaveType === "fullDay" && !addForm.endDate) {
      toast.error("End date is required for full day leave.");
      return;
    }

    if (addForm.leaveType === "halfDay" && (!addForm.startTime || !addForm.endTime)) {
      toast.error("Start time and End time are required for half day leave.");
      return;
    }

    setBtnLoading(true);

    const selectedOfficer = officers.find((o) => o._id === addForm.userId);

    const payload = {
      Phone: selectedOfficer?.phoneNumber || "",
      emailAddress: selectedOfficer?.emailAddress || "",
      startDate: moment(addForm.startDate).format("YYYY-MM-DD"),
      endDate: addForm.leaveType === "halfDay"
        ? moment(addForm.startDate).format("YYYY-MM-DD")
        : moment(addForm.endDate).format("YYYY-MM-DD"),
      leaveType: addForm.leaveType === "halfDay" ? "Half Day" : "Full Day",
      isHalfDay: addForm.leaveType === "halfDay",
      startTime: addForm.leaveType === "halfDay" ? addForm.startTime : null,
      endTime: addForm.leaveType === "halfDay" ? addForm.endTime : null,
      reason: addForm.reason,
      userId: addForm.userId,
    };

    DataService.addVacation(payload)
      .then(() => {
        toast.success("Vacation request created successfully!");
        setShowAddPopup(false);
        setAddForm({
          userId: "",
          startDate: null,
          endDate: null,
          leaveType: "fullDay",
          startTime: "",
          endTime: "",
          reason: "",
        });
        getVacationsList();
      })
      .catch((err) => {
        console.error("Add vacation failed", err);
        toast.error(err?.response?.data?.message || "Failed to create vacation request.");
      })
      .finally(() => setBtnLoading(false));
  };

  const filteredData = data;

  // Compute leaves overlapping current week + next week (Approved only)
  const upcomingLeavesWindow = (() => {
    const today = moment();
    const currentWeekStart = today.clone().startOf("isoWeek"); // Monday this week
    const nextWeekEnd = today.clone().add(1, "week").endOf("isoWeek"); // Sunday next week
    return { start: currentWeekStart, end: nextWeekEnd };
  })();

  const upcomingWeekLeaves = data.filter((item) => {
    if (item?.vacationRequestStatus !== "Approved") return false;
    const start = moment(item.startDate);
    const end = moment(item.endDate);
    // overlaps if leave start <= window end AND leave end >= window start
    return start.isSameOrBefore(upcomingLeavesWindow.end, "day") && end.isSameOrAfter(upcomingLeavesWindow.start, "day");
  });

  const upcomingLeaveIds = new Set(upcomingWeekLeaves.map((i) => i._id));

  // Determine the most recently submitted vacation request
  const latestVacationId = (() => {
    if (!data || data.length === 0) return null;
    let latest = data[0];
    for (const item of data) {
      const current = moment(item.createdAt || item.updatedAt);
      const latestMom = moment(latest.createdAt || latest.updatedAt);
      if (current.isAfter(latestMom)) {
        latest = item;
      }
    }
    return latest?._id || null;
  })();


  return (
    <>
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Vacation Requests" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="sites-container px-3">
            {/* Header */}
            <div className="sites-header">
              <div className="sites-title">
                <h1>Vacation Requests</h1>
                <p>Manage officer time off requests, shift relieving assignments, and approval status</p>
              </div>
            </div>

            {/* Toolbar */}
            <div className="sites-toolbar">
              <div className="sites-toolbar-left">
                <button
                  type="button"
                  className="sites-add-btn"
                  onClick={() => {
                    if (!officers.length) getAllOfficers();
                    setAddForm({
                      userId: "",
                      startDate: null,
                      endDate: null,
                      reason: "",
                    });
                    setShowAddPopup(true);
                  }}
                >
                  <i className="fas fa-plus-circle"></i>
                  <span>Add Vacation</span>
                </button>

                <div className="sites-count-badge">
                  <i className="fas fa-calendar-check text-primary"></i>
                  <span>Record Count: {totalRecords}</span>
                </div>

                <div
                  className="sites-count-badge"
                  style={{
                    backgroundColor: "#fef9c3",
                    border: "1px solid #fde047",
                    color: "#854d0e",
                    fontWeight: 600,
                  }}
                  title="Vacation requests accepted by an officer are highlighted in light yellow"
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      backgroundColor: "#eab308",
                      borderRadius: "50%",
                      display: "inline-block",
                      marginRight: 6,
                    }}
                  />
                  <span>Accepted by Officer (Light Yellow)</span>
                </div>
              </div>

              <div className="sites-toolbar-right d-flex flex-wrap align-items-center gap-2">
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="From Date"
                    format="MM-DD-YYYY"
                    value={fromDate ? dayjs(fromDate) : null}
                    maxDate={toDate ? dayjs(toDate) : undefined}
                    onChange={(newValue) => {
                      const formatted =
                        newValue && newValue.isValid()
                          ? newValue.format("YYYY-MM-DD")
                          : "";
                      setFromDate(formatted);
                      if (formatted && toDate && dayjs(toDate).isBefore(dayjs(formatted), "day")) {
                        setToDate("");
                      }
                      setCurrentPage(1);
                    }}
                    slotProps={{
                      textField: {
                        size: "small",
                        sx: { width: { xs: "100%", sm: 165 }, backgroundColor: "#fff" },
                      },
                    }}
                  />

                  <DatePicker
                    label="To Date"
                    format="MM-DD-YYYY"
                    value={toDate ? dayjs(toDate) : null}
                    minDate={fromDate ? dayjs(fromDate) : undefined}
                    onChange={(newValue) => {
                      setToDate(
                        newValue && newValue.isValid()
                          ? newValue.format("YYYY-MM-DD")
                          : ""
                      );
                      setCurrentPage(1);
                    }}
                    slotProps={{
                      textField: {
                        size: "small",
                        sx: { width: { xs: "100%", sm: 165 }, backgroundColor: "#fff" },
                      },
                    }}
                  />
                </LocalizationProvider>

                <Autocomplete
                  options={officers || []}
                  getOptionKey={(opt) => opt?._id || opt?.id}
                  getOptionLabel={(opt) =>
                    opt ? `${opt?.firstName || ""} ${opt?.lastName || ""}`.trim() : ""
                  }
                  renderOption={(props, opt) => (
                    <li {...props} key={opt?._id || opt?.id}>
                      {`${opt?.firstName || ""} ${opt?.lastName || ""}`.trim()}
                      {opt?.userName ? ` (${opt.userName})` : ""}
                    </li>
                  )}
                  value={
                    officers?.find((o) => (o?._id || o?.id) === selectedOfficer) || null
                  }
                  onChange={(e, newValue) => {
                    setSelectedOfficer(newValue?._id || newValue?.id || "");
                    setCurrentPage(1);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="--All Officers--"
                      size="small"
                      variant="outlined"
                    />
                  )}
                  sx={{ minWidth: { xs: "100%", sm: 200 }, backgroundColor: "#fff" }}
                  isOptionEqualToValue={(o, v) => (o?._id || o?.id) === (v?._id || v?.id)}
                />

                {(fromDate || toDate || selectedOfficer) && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      setFromDate("");
                      setToDate("");
                      setSelectedOfficer("");
                      setCurrentPage(1);
                    }}
                    style={{ height: "38px", padding: "0 12px", whiteSpace: "nowrap" }}
                    title="Reset all filters"
                  >
                    <i className="fas fa-undo me-1"></i> Reset
                  </button>
                )}
              </div>
            </div>

            {/* ── Upcoming / Current Week Leave Banner ── */}
            {upcomingWeekLeaves.length > 0 && (
              <div
                style={{
                  background: "linear-gradient(135deg, rgba(8, 78, 138, 0.05) 0%, rgba(8, 78, 138, 0.1) 100%)",
                  border: "1.5px solid rgba(8, 78, 138, 0.3)",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  marginBottom: "16px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                    <i
                      className="fas fa-calendar-times"
                      style={{ color: "rgb(8, 78, 138)", fontSize: "16px", flexShrink: 0 }}
                    />
                    <strong style={{ color: "rgb(8, 78, 138)", fontSize: "13.5px", lineHeight: 1.3 }}>
                      {upcomingWeekLeaves.length} officer{upcomingWeekLeaves.length > 1 ? "s" : ""} on approved leave in the current / upcoming week
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLeaveBanner((prev) => !prev)}
                    style={{
                      background: "#fff",
                      border: "1px solid rgba(8, 78, 138, 0.35)",
                      color: "rgb(8, 78, 138)",
                      borderRadius: "14px",
                      padding: "2px 10px",
                      fontSize: "11.5px",
                      fontWeight: 600,
                      flexShrink: 0,
                      cursor: "pointer",
                    }}
                  >
                    {showLeaveBanner ? "Hide" : "View"}
                  </button>
                </div>

                {showLeaveBanner && (
                  <div style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {upcomingWeekLeaves.map((item) => {
                      const relObj =
                        typeof item?.relievingOfficerId === "object"
                          ? item.relievingOfficerId
                          : officers?.find(
                            (o) => o?._id === item?.relievingOfficerId,
                          );
                      const coverageName = relObj
                        ? `${relObj.firstName || ""} ${relObj.lastName || ""}`.trim()
                        : "";
                      return (
                        <span
                          key={item._id}
                          onClick={() => handleActionClick(item)}
                          title="Click to view or assign coverage officer"
                          style={{
                            background: "#ffffff",
                            border: "1px solid #cbd5e1",
                            borderRadius: "10px",
                            padding: "6px 6px 6px 10px",
                            fontSize: "12px",
                            fontWeight: "600",
                            maxWidth: "100%",
                            cursor: "pointer",
                            display: "inline-flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: "6px",
                            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
                          }}
                        >
                          <span style={{ color: "#084e8a" }}>
                            {`${item?.userId?.firstName || ""} ${item?.userId?.lastName || ""}`.trim()}
                          </span>
                          <span style={{ fontWeight: 400, color: "#64748b", fontSize: "11.5px" }}>
                            ({moment(item.startDate).format("MMM D")} – {moment(item.endDate).format("MMM D")})
                          </span>
                          <span
                            style={{
                              background: coverageName ? "#dcfce7" : "#fef3c7",
                              color: coverageName ? "#15803d" : "#b45309",
                              borderRadius: "3px",
                              padding: "1px 8px",
                              fontSize: "11px",
                              fontWeight: 600,
                            }}
                          >
                            {coverageName ? `Coverage: ${coverageName}` : "No Coverage"}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Table Card */}
            <div className="sites-card pb-3">
              <Pagination
                page={currentPage}
                limit={limit}
                totalRecords={totalRecords}
                onPageChange={(newPage) => setCurrentPage(newPage)}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setCurrentPage(1);
                }}
                rowsPerPageOptions={[10, 15, 25, 50, 100]}
              />
              <div className="sites-table-wrapper pt-3">
                <table className="sites-table">
                  <thead>
                    <tr>
                      <th style={{ minWidth: "150px" }}>Date Entered</th>
                      <th style={{ minWidth: "190px" }}>Vacation Date</th>
                      <th style={{ width: "110px", textAlign: "center" }}>Timeline</th>
                      <th style={{ minWidth: "140px" }}>Officer</th>
                      <th style={{ minWidth: "260px" }}>Info</th>
                      <th style={{ width: "110px", textAlign: "center" }}>Status</th>
                      <th style={{ minWidth: "160px" }}>Accepted By</th>
                      <th style={{ width: "200px", textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length > 0 ? (
                      filteredData.map((item) => {
                        const requestType =
                          item?.requestType ||
                          (moment(item?.endDate).isBefore(moment(), "day") ? "past" : "upcoming");
                        const isPast = requestType === "past";
                        const isUpcomingLeave = upcomingLeaveIds.has(item._id);
                        const isLatest = item._id === latestVacationId;
                        const acceptedInfo = getAcceptedByInfo(item);
                        const isOfficerAccepted = acceptedInfo.isOfficerAccepted;

                        return (
                          <tr
                            key={item._id}
                            className={isOfficerAccepted ? "vac-row-accepted" : ""}
                            style={
                              isOfficerAccepted
                                ? {
                                  backgroundColor: "#fef9c3",
                                  borderLeft: isLatest
                                    ? "5px solid #10b981"
                                    : isUpcomingLeave
                                      ? "4px solid rgb(8, 78, 138)"
                                      : "4px solid #eab308",
                                }
                                : isLatest
                                  ? {
                                    backgroundColor: "rgba(16, 185, 129, 0.08)",
                                    borderLeft: "5px solid #10b981",
                                  }
                                  : isUpcomingLeave
                                    ? { backgroundColor: "rgba(8, 78, 138, 0.06)", borderLeft: "4px solid rgb(8, 78, 138)" }
                                    : isPast
                                      ? { opacity: 0.8, backgroundColor: "#f9fafb" }
                                      : {}
                            }
                          >
                            <td>
                              <div style={{ fontSize: "12.5px", color: "#334155", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                <span>{moment(item?.createdAt).format("lll")}</span>
                                {isLatest && (
                                  <span
                                    style={{
                                      background: "#f0fdf4",
                                      color: "#166534",
                                      border: "1px solid #bbf7d0",
                                      fontSize: "10px",
                                      padding: "1px 6px",
                                      letterSpacing: "0.5px",
                                      fontWeight: "700",
                                      borderRadius: "10px",
                                    }}
                                  >
                                    LATEST
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>
                              <div>
                                {(item?.isHalfDay || item?.leaveType === "Half Day") && (
                                  <span
                                    style={{
                                      background: "#fef3c7",
                                      color: "#b45309",
                                      border: "1px solid #fde68a",
                                      fontSize: "10px",
                                      padding: "1px 6px",
                                      borderRadius: "10px",
                                      fontWeight: "700",
                                      marginRight: "6px",
                                    }}
                                  >
                                    Half Day
                                  </span>
                                )}
                                <span style={{ fontWeight: 600, color: "#1e293b", fontSize: "12.5px" }}>
                                  {moment(item?.startDate).format("LL")}
                                  {item?.endDate && item.endDate !== item.startDate && (
                                    <> – {moment(item?.endDate).format("LL")}</>
                                  )}
                                </span>
                                {(item?.startTime || item?.endTime) && (
                                  <div style={{ fontSize: "11.5px", color: "#084e8a", fontWeight: "600", marginTop: "2px" }}>
                                    <i className="fas fa-clock me-1" />
                                    {formatTimeAMPM(item?.startTime)} – {formatTimeAMPM(item?.endTime)}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              {isPast ? (
                                <span
                                  style={{
                                    background: "#f1f5f9",
                                    color: "#64748b",
                                    border: "1px solid #cbd5e1",
                                    padding: "2px 8px",
                                    borderRadius: "12px",
                                    fontSize: "10.5px",
                                    fontWeight: "700",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                  }}
                                >
                                  <i className="fas fa-history" style={{ fontSize: "9px" }}></i>
                                  <span>PAST</span>
                                </span>
                              ) : (
                                <span className="tourstop-type-badge">
                                  <i className="fas fa-calendar-alt" style={{ fontSize: "9px" }}></i>
                                  <span>UPCOMING</span>
                                </span>
                              )}
                            </td>
                            <td>
                              <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "13px" }}>
                                {`${item?.userId?.firstName || ""} ${item?.userId?.lastName || ""}`.trim() || "—"}
                              </div>
                            </td>
                            <td>
                              <div style={{ color: "#334155", fontSize: "12.5px", lineHeight: 1.45, wordBreak: "break-word" }}>
                                {item?.reason || "—"}
                              </div>
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <span
                                className={
                                  item?.vacationRequestStatus === "Approved"
                                    ? "vac-badge-approved"
                                    : item?.vacationRequestStatus === "Rejected"
                                      ? "vac-badge-rejected"
                                      : "vac-badge-pending"
                                }
                                style={
                                  item?.vacationRequestStatus === "Coverage Accepted"
                                    ? {
                                        background: "#e0f2fe",
                                        color: "#0369a1",
                                        border: "1px solid #bae6fd",
                                      }
                                    : undefined
                                }
                              >
                                {item?.vacationRequestStatus || "Pending"}
                              </span>
                            </td>
                            <td>
                              {acceptedInfo.isAccepted ? (
                                <div className="d-flex flex-column align-items-start">
                                  <span
                                    style={{
                                      background: acceptedInfo.type === "admin" ? "#fef3c7" : "#e0f2fe",
                                      color: acceptedInfo.type === "admin" ? "#92400e" : "#0369a1",
                                      border: `1px solid ${acceptedInfo.type === "admin" ? "#fcd34d" : "#bae6fd"}`,
                                      borderRadius: "12px",
                                      padding: "3px 8px",
                                      fontSize: "11px",
                                      fontWeight: "700",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "4px",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    <i
                                      className={`fas ${acceptedInfo.type === "admin" ? "fa-user-shield" : "fa-user-check"}`}
                                      style={{ fontSize: "10px" }}
                                    />
                                    {acceptedInfo.text}
                                  </span>
                                  {acceptedInfo.at && (
                                    <span style={{ fontSize: "10.5px", color: "#64748b", marginTop: "2px", whiteSpace: "nowrap" }}>
                                      {moment(acceptedInfo.at).format("MMM D, YYYY h:mm A")}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span style={{ color: "#94a3b8", fontSize: "12px" }}>—</span>
                              )}
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <div className="d-flex align-items-center justify-content-center gap-2 flex-nowrap">
                                {["Pending", "Coverage Accepted"].includes(
                                  item?.vacationRequestStatus,
                                ) && (
                                  <button
                                    type="button"
                                    className="vac-btn-review"
                                    onClick={() => handleActionClick(item)}
                                  >
                                    <i className="far fa-edit"></i>
                                    <span>Review Request</span>
                                  </button>
                                )}
                                {item?.vacationRequestStatus === "Approved" && (
                                  <button
                                    type="button"
                                    className="vac-btn-view"
                                    onClick={() => handleActionClick(item)}
                                  >
                                    <i className="far fa-user"></i>
                                    <span>{item?.relievingOfficerId ? "View Assigned Officer" : "No Officer Assigned"}</span>
                                  </button>
                                )}
                                {item?.vacationRequestStatus === "Rejected" && (
                                  <button
                                    type="button"
                                    className="vac-btn-view"
                                    onClick={() => handleActionClick(item)}
                                  >
                                    <i className="far fa-eye"></i>
                                    <span>View Reason</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="vac-btn-trash"
                                  onClick={() => handleDeleteClick(item)}
                                  title="Delete Request"
                                >
                                  <i className="far fa-trash-alt"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={8}>
                          <div className="sites-empty-state">
                            <i className="fas fa-calendar-times"></i>
                            <p className="mb-0">No vacation requests found</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={currentPage}
                limit={limit}
                totalRecords={totalRecords}
                onPageChange={(newPage) => setCurrentPage(newPage)}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setCurrentPage(1);
                }}
                rowsPerPageOptions={[10, 15, 25, 50, 100]}
              />
            </div>
          </div>
        </div>
      </div>

      {actionPopup && vacationData && (
        <div className="popupOuter">
          <div
            className="popupInner"
            style={{
              minWidth: 540,
              maxWidth: 680,
              padding: 0,
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
            }}
            ref={popupRef}
          >
            <div
              style={{
                padding: "20px 25px 0",
                position: "sticky",
                top: 0,
                background: "#fff",
                zIndex: 2,
              }}
            >
              <i
                className="fas fa-times hideMe"
                onClick={() => setActionPopup(false)}
              />
              <h3>Vacation Request</h3>
            </div>

            <div
              style={{
                padding: "15px 25px 25px",
                overflowY: "auto",
                flex: 1,
              }}
            >
              <h4>
                {`${vacationData?.userId?.firstName || ""} ${vacationData?.userId?.lastName || ""}`.trim()}
                {(vacationData?.isHalfDay || vacationData?.leaveType === "Half Day") ? (
                  <span className="badge bg-warning text-dark ms-2" style={{ fontSize: "12px", verticalAlign: "middle" }}>
                    Half Day
                  </span>
                ) : (
                  <span className="badge bg-secondary ms-2" style={{ fontSize: "12px", verticalAlign: "middle" }}>
                    Full Day
                  </span>
                )}
              </h4>
              <p className="mb-1">
                <strong>Date:</strong> {moment(vacationData?.startDate).format("LL")}
                {vacationData?.endDate && vacationData.endDate !== vacationData.startDate && (
                  <> – {moment(vacationData?.endDate).format("LL")}</>
                )}
              </p>

              {(vacationData?.isHalfDay || vacationData?.leaveType === "Half Day" || vacationData?.startTime) && (
                <p className="mb-1" style={{ color: "#084e8a", fontWeight: 600 }}>
                  <i className="fas fa-clock me-1" />
                  <strong>Requested Hours:</strong> {formatTimeAMPM(vacationData?.startTime)} – {formatTimeAMPM(vacationData?.endTime)}
                </p>
              )}

              {vacationData?.reason && (
                <div style={{ margin: "5px 0" }}>
                  <p style={{ whiteSpace: "pre-wrap" }}>
                    <strong>Reason:</strong> {vacationData.reason}
                  </p>
                </div>
              )}

              {vacationData?.vacationRequestStatus === "Approved" && getAcceptedByInfo(vacationData).isAccepted && (
                <div
                  style={{
                    margin: "10px 0",
                    padding: "10px 14px",
                    background: getAcceptedByInfo(vacationData).isOfficerAccepted ? "#fef9c3" : "#fef3c7",
                    border: `1px solid ${getAcceptedByInfo(vacationData).isOfficerAccepted ? "#fde047" : "#fcd34d"}`,
                    borderRadius: "8px",
                  }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <strong style={{ color: getAcceptedByInfo(vacationData).isOfficerAccepted ? "#854d0e" : "#92400e" }}>
                      <i className={`fas ${getAcceptedByInfo(vacationData).isOfficerAccepted ? "fa-user-check" : "fa-user-shield"} me-1`} />
                      Accepted by:
                    </strong>
                    <span style={{ fontWeight: 700, color: getAcceptedByInfo(vacationData).isOfficerAccepted ? "#713f12" : "#78350f" }}>
                      {getAcceptedByInfo(vacationData).text}
                    </span>
                    {vacationData?.acceptedAt && (
                      <span style={{ fontSize: "12px", color: "#a16207" }}>
                        ({moment(vacationData.acceptedAt).format("MMM D, YYYY h:mm A")})
                      </span>
                    )}
                  </div>
                </div>
              )}

              {vacationData?.vacationRequestStatus === "Approved" && (
                <div style={{ margin: "15px 0" }}>
                  <h5 style={{ color: "#084e8a", fontWeight: "bold", fontSize: "14px", marginBottom: "10px" }}>
                    <i className="fas fa-user-shield me-2" />
                    Assigned Relieving Officer(s) by Date
                  </h5>
                  {assignedSchedules.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {assignedSchedules.map((sched, idx) => {
                        const dateObj = sched.dates?.[0] || {};
                        const dateStr = dateObj.date ? moment.utc(dateObj.date).format("LL") : "N/A";
                        const dayStr = dateObj.day || "";
                        const startTimeStr = dateObj.startDateTime ? moment.utc(dateObj.startDateTime).format("h:mm A") : "N/A";
                        const endTimeStr = dateObj.endDateTime ? moment.utc(dateObj.endDateTime).format("h:mm A") : "N/A";
                        const officerName = `${sched.officerId?.firstName || ""} ${sched.officerId?.lastName || ""}`.trim() || "Unassigned";
                        return (
                          <div
                            key={idx}
                            style={{
                              position: "relative",
                              padding: "12px",
                              background: "#f8f9fa",
                              border: "1px solid #e9ecef",
                              borderRadius: "8px",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                            }}
                          >
                            <button
                              type="button"
                              title="Edit Relieving Officer"
                              style={{
                                position: "absolute",
                                top: "10px",
                                right: "10px",
                                background: "#ffffff",
                                border: "1px solid #cce5ff",
                                borderRadius: "50%",
                                width: "28px",
                                height: "28px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                              }}
                              onClick={() => {
                                if (!officers?.length) getAllOfficers();
                                setEditingSchedId(sched._id);
                                setEditOfficerId(
                                  sched.officerId?._id || sched.officerId || "",
                                );
                              }}
                            >
                              <i
                                className="fas fa-pencil-alt"
                                style={{ fontSize: "11px", color: "#084e8a" }}
                              />
                            </button>

                            <div
                              className="d-flex justify-content-between align-items-center mb-2"
                              style={{
                                borderBottom: "1px solid #eee",
                                paddingBottom: "6px",
                                paddingRight: "30px",
                              }}
                            >
                              <div>
                                <strong
                                  style={{ fontSize: "13px", color: "#333" }}
                                >
                                  {dateStr}
                                </strong>
                                <span
                                  style={{
                                    fontSize: "12px",
                                    color: "#666",
                                    marginLeft: "6px",
                                  }}
                                >
                                  ({dayStr})
                                </span>
                              </div>
                              <span style={{ fontSize: "11px", color: "#888" }}>
                                {startTimeStr} – {endTimeStr}
                              </span>
                            </div>
                            <div className="row" style={{ fontSize: "12px" }}>
                              <div className="col-12 mb-1">
                                <strong>Site:</strong>{" "}
                                {sched.siteId?.siteName || "N/A"}
                                {sched.postItem
                                  ? ` | Post: ${sched.postItem}`
                                  : ""}
                              </div>

                              {editingSchedId === sched._id ? (
                                <div
                                  className="col-12 mt-2 p-2"
                                  style={{
                                    background: "#fff",
                                    border: "1px solid #b3d7ff",
                                    borderRadius: "6px",
                                  }}
                                >
                                  <label
                                    style={{
                                      fontSize: "12px",
                                      fontWeight: "600",
                                      color: "#084e8a",
                                      display: "block",
                                      marginBottom: "4px",
                                    }}
                                  >
                                    Select New Relieving Officer:
                                  </label>
                                  <Autocomplete
                                    options={getUniqueOfficers(vacationData?.userId?._id)}
                                    filterOptions={filterOfficerOptions}
                                    getOptionKey={(option) => option?._id}
                                    getOptionLabel={(option) =>
                                      `${option?.firstName || ""} ${option?.lastName || ""}`.trim()
                                    }
                                    renderOption={(props, option) => (
                                      <li {...props} key={option?._id}>
                                        {`${option?.firstName || ""} ${option?.lastName || ""}`.trim()}
                                        {option?.userName ? ` (${option.userName})` : ""}
                                      </li>
                                    )}
                                    value={
                                      officers?.find(
                                        (o) => o._id === editOfficerId,
                                      ) || null
                                    }
                                    onChange={(event, newValue) =>
                                      setEditOfficerId(newValue?._id || null)
                                    }
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        placeholder="Select Officer"
                                        size="small"
                                        variant="outlined"
                                      />
                                    )}
                                    isOptionEqualToValue={(option, value) =>
                                      option?._id === value?._id
                                    }
                                    size="small"
                                    sx={{ background: "#fff", mb: 1 }}
                                  />
                                  <div className="d-flex gap-2 mt-1">
                                    <button
                                      className="btn btn-sm btn-primary"
                                      style={{
                                        fontSize: "12px",
                                        padding: "3px 12px",
                                      }}
                                      disabled={singleScheduleLoading}
                                      onClick={() =>
                                        handleUpdateSingleScheduleOfficer(
                                          sched._id,
                                          sched.siteId?._id || sched.siteId || "",
                                        )
                                      }
                                    >
                                      {singleScheduleLoading
                                        ? "Saving..."
                                        : "Save"}
                                    </button>
                                    <button
                                      className="btn btn-sm btn-outline-secondary"
                                      style={{
                                        fontSize: "12px",
                                        padding: "3px 12px",
                                      }}
                                      disabled={singleScheduleLoading}
                                      onClick={() => setEditingSchedId(null)}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="col-md-6 mb-1">
                                    <strong>Officer:</strong> {officerName}
                                  </div>
                                  <div className="col-md-6 mb-1">
                                    <strong>Phone:</strong>{" "}
                                    {sched.officerId?.phoneNumber || "N/A"}
                                  </div>
                                  <div className="col-12">
                                    <strong>Email:</strong>{" "}
                                    {sched.officerId?.emailAddress || "N/A"}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : vacationData?.relievingOfficerId ? (
                    <div style={{ padding: "12px", background: "#f0f8ff", border: "1px solid #b0c4de", borderRadius: "6px" }}>
                      <p className="mb-1" style={{ fontSize: "13px" }}>
                        <strong>Name:</strong> {`${vacationData.relievingOfficerId.firstName || ""} ${vacationData.relievingOfficerId.lastName || ""}`.trim()}
                      </p>
                      <p className="mb-1" style={{ fontSize: "13px" }}>
                        <strong>Email:</strong> {vacationData.relievingOfficerId.emailAddress || "N/A"}
                      </p>
                      <p className="mb-0" style={{ fontSize: "13px" }}>
                        <strong>Phone:</strong> {vacationData.relievingOfficerId.phoneNumber || "N/A"}
                      </p>
                    </div>
                  ) : (
                    <p className="mb-0 text-muted" style={{ fontSize: "13px" }}>
                      No relieving officer schedules assigned.
                    </p>
                  )}
                </div>
              )}

              {showAssignFlow ? (
                <div style={{ marginTop: 10 }}>
                  {(vacationData?.isHalfDay || vacationData?.leaveType === "Half Day" || vacationData?.startTime) && (
                    <div
                      style={{
                        padding: "8px 12px",
                        background: "#fff8e1",
                        border: "1px solid #ffe082",
                        borderRadius: "6px",
                        marginBottom: "12px",
                        fontSize: "13px",
                        color: "#856404",
                      }}
                    >
                      <i className="fas fa-exclamation-circle me-1" />
                      <strong>Half Day Request:</strong> Relieving shift initialized to officer's requested hours (
                      <strong>{formatTimeAMPM(vacationData?.startTime)} – {formatTimeAMPM(vacationData?.endTime)}</strong>). You can modify times below if needed.
                    </div>
                  )}
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="mb-0">Assign schedule by date</h5>
                    <button
                      className="action-btn btn-approve"
                      onClick={async () => {
                        if (!officers?.length) await getAllOfficers();
                        await fetchFilteredSchedules();
                      }}
                      disabled={dataLoading || assignLoading}
                      style={{ fontSize: 12, padding: "4px 10px" }}
                    >
                      {dataLoading ? "Loading..." : "Reload Templates"}
                    </button>
                  </div>

                  {dateAssignments.length > 0 && dateAssignments.some((d) => d.isFallback) && (
                    <div
                      style={{
                        padding: "10px 14px",
                        background: "#fff8e6",
                        border: "1px solid #ffe082",
                        borderRadius: "8px",
                        marginBottom: "14px",
                        fontSize: "13px",
                        color: "#856404",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <i className="fas fa-exclamation-triangle" style={{ fontSize: "15px", color: "#e65100" }} />
                      <span>
                        <strong>Notice:</strong> Schedule not found for this officer during the vacation period. Please select Site, Officer, and Times manually.
                      </span>
                    </div>
                  )}

                  {Array.isArray(vacationData?.coverageApplicants) &&
                    vacationData.coverageApplicants.length > 0 && (
                      <div
                        style={{
                          background: "#e0f2fe",
                          border: "1px solid #bae6fd",
                          borderRadius: 8,
                          padding: 12,
                          marginBottom: 12,
                        }}
                      >
                        <label
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            display: "block",
                            marginBottom: 6,
                            color: "#0369a1",
                          }}
                        >
                          <i className="fas fa-user-check me-1" /> Officers Who
                          Accepted Coverage (Click to Select)
                        </label>
                        <div className="d-flex flex-wrap gap-2">
                          {vacationData.coverageApplicants.map((app, idx) => {
                            const appOfficer =
                              typeof app?.officerId === "object"
                                ? app.officerId
                                : officers?.find((o) => o._id === app?.officerId);
                            if (!appOfficer) return null;
                            const appId = appOfficer._id;
                            const isSelected = globalOfficer?._id === appId;
                            return (
                              <button
                                key={appId || idx}
                                type="button"
                                onClick={() => handleGlobalOfficerChange(appOfficer)}
                                style={{
                                  background: isSelected ? "#084e8a" : "#ffffff",
                                  color: isSelected ? "#ffffff" : "#084e8a",
                                  border: "1px solid #084e8a",
                                  borderRadius: "18px",
                                  padding: "4px 12px",
                                  fontSize: "12px",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                }}
                              >
                                <span style={{ color: isSelected ? "#ffffff" : "#084e8a" }}>
                                  {`${appOfficer.firstName || ""} ${appOfficer.lastName || ""}`.trim()}
                                  {appOfficer.employeeNumber
                                    ? ` (${appOfficer.employeeNumber})`
                                    : ""}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {dateAssignments.length > 0 && (
                    <div
                      style={{
                        background: "#f0f7ff",
                        border: "1px solid #b3d7ff",
                        borderRadius: 8,
                        padding: 12,
                        marginBottom: 15,
                      }}
                    >
                      <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6, color: "#1976d2" }}>
                        <i className="fas fa-magic me-1" /> Quick Assign Site / Officer to All Dates
                      </label>
                      <div className="row g-2">
                        <div className="col-md-6">
                          <Autocomplete
                            options={sitesData || []}
                            getOptionLabel={(s) => s?.siteName || ""}
                            onChange={(event, newValue) => {
                              if (newValue?._id) {
                                setDateAssignments((prev) =>
                                  prev.map((dateRow) => ({
                                    ...dateRow,
                                    siteId: newValue._id,
                                    siteName: newValue.siteName,
                                  })),
                                );
                              }
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                placeholder="Select Site for all days"
                                size="small"
                                variant="outlined"
                              />
                            )}
                            isOptionEqualToValue={(o, v) => o?._id === v?._id}
                            size="small"
                          />
                        </div>
                        <div className="col-md-6">
                          <Autocomplete
                            options={getUniqueOfficers(vacationData?.userId?._id)}
                            filterOptions={filterOfficerOptions}
                            getOptionKey={(option) => option?._id}
                            getOptionLabel={(option) =>
                              `${option?.firstName || ""} ${option?.lastName || ""}`.trim()
                            }
                            renderOption={(props, option) => (
                              <li {...props} key={option?._id}>
                                {`${option?.firstName || ""} ${option?.lastName || ""}`.trim()}
                                {option?.userName ? ` (${option.userName})` : ""}
                              </li>
                            )}
                            value={globalOfficer}
                            onChange={(event, newValue) => handleGlobalOfficerChange(newValue)}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                placeholder="Select Officer for all days"
                                size="small"
                                variant="outlined"
                              />
                            )}
                            isOptionEqualToValue={(option, value) => option?._id === value?._id}
                            size="small"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {dateAssignments.length > 0 ? (
                    <div>
                      {dateAssignments.map((dateRow, dateIdx) => (
                        <div
                          key={dateIdx}
                          style={{
                            border: "1px solid #ccc",
                            borderRadius: 8,
                            padding: 14,
                            marginBottom: 12,
                            background: "#fafafa",
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div className="w-100">
                              <strong style={{ fontSize: 15 }}>
                                {moment.utc(dateRow.date).format("LL")}
                              </strong>
                              <span
                                style={{
                                  color: "#666",
                                  fontSize: 13,
                                  marginLeft: 8,
                                }}
                              >
                                {dateRow.day}
                              </span>
                              {dateRow.isFallback && (
                                <span
                                  className="badge bg-warning text-dark ms-2"
                                  style={{ fontSize: "11px", fontWeight: "500" }}
                                >
                                  <i className="fas fa-info-circle me-1" /> Schedule Not Found
                                </span>
                              )}

                              <div className="mt-2 mb-2">
                                <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 2 }}>
                                  Site <span style={{ color: "red" }}>*</span>
                                </label>
                                <Autocomplete
                                  options={sitesData || []}
                                  getOptionLabel={(s) => s?.siteName || ""}
                                  value={
                                    sitesData?.find(
                                      (s) => s._id === dateRow.siteId,
                                    ) || null
                                  }
                                  onChange={(e, newValue) => {
                                    setDateAssignments((prev) =>
                                      prev.map((r, i) =>
                                        i === dateIdx
                                          ? {
                                            ...r,
                                            siteId: newValue?._id || "",
                                            siteName: newValue?.siteName || "",
                                          }
                                          : r,
                                      ),
                                    );
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      placeholder="Select Site for this date"
                                      size="small"
                                      variant="outlined"
                                    />
                                  )}
                                  sx={{ background: "#fff" }}
                                  size="small"
                                  isOptionEqualToValue={(o, v) =>
                                    o?._id === v?._id
                                  }
                                />
                              </div>
                            </div>
                          </div>

                          {dateRow.slots.map((slot, slotIdx) => (
                            <div
                              key={slotIdx}
                              style={{
                                background: "#fff",
                                border: "1px solid #e0e0e0",
                                borderRadius: 6,
                                padding: 10,
                                marginBottom: 8,
                              }}
                            >
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <span style={{ fontSize: 13, fontWeight: 500 }}>
                                  Officer {slotIdx + 1}
                                </span>
                                {dateRow.slots.length > 1 && (
                                  <i
                                    className="fas fa-trash-alt"
                                    title="Remove"
                                    style={{
                                      cursor: "pointer",
                                      color: "#d32f2f",
                                      fontSize: 13,
                                    }}
                                    onClick={() => removeSlot(dateIdx, slotIdx)}
                                  />
                                )}
                              </div>
                              <Autocomplete
                                options={getUniqueOfficers(vacationData?.userId?._id)}
                                filterOptions={filterOfficerOptions}
                                getOptionKey={(option) => option?._id}
                                getOptionLabel={(option) =>
                                  `${option?.firstName || ""} ${option?.lastName || ""}`.trim()
                                }
                                renderOption={(props, option) => (
                                  <li {...props} key={option?._id}>
                                    {`${option?.firstName || ""} ${option?.lastName || ""}`.trim()}
                                    {option?.userName ? ` (${option.userName})` : ""}
                                  </li>
                                )}
                                value={
                                  officers?.find(
                                    (o) => o._id === slot.officerId,
                                  ) || null
                                }
                                sx={{ background: "#fff", mb: 2 }}
                                onChange={(event, newValue) =>
                                  updateSlot(
                                    dateIdx,
                                    slotIdx,
                                    "officerId",
                                    newValue?._id || null,
                                  )
                                }
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Select Officer"
                                    size="small"
                                    variant="outlined"
                                  />
                                )}
                                isOptionEqualToValue={(option, value) =>
                                  option?._id === value?._id
                                }
                                size="small"
                              />
                              <div className="row mt-2">
                                <div className="col-6">
                                  <TextField
                                    label="Start Time"
                                    type="time"
                                    size="small"
                                    fullWidth
                                    value={slot.startTime}
                                    onChange={(e) =>
                                      updateSlot(
                                        dateIdx,
                                        slotIdx,
                                        "startTime",
                                        e.target.value,
                                      )
                                    }
                                    InputLabelProps={{ shrink: true }}
                                    InputProps={{
                                      readOnly:
                                        vacationData?.vacationRequestStatus !==
                                        "Approved" && !dateRow.isFallback,
                                    }}
                                  />
                                </div>
                                <div className="col-6">
                                  <TextField
                                    label="End Time"
                                    type="time"
                                    size="small"
                                    fullWidth
                                    value={slot.endTime}
                                    onChange={(e) =>
                                      updateSlot(
                                        dateIdx,
                                        slotIdx,
                                        "endTime",
                                        e.target.value,
                                      )
                                    }
                                    InputLabelProps={{ shrink: true }}
                                    InputProps={{
                                      readOnly:
                                        vacationData?.vacationRequestStatus !==
                                        "Approved" && !dateRow.isFallback,
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}

                      <div className="mt-3 d-flex gap-2">
                        <button
                          className="action-btn btn-approve"
                          onClick={assignAndApprove}
                          disabled={assignLoading}
                        >
                          {assignLoading
                            ? "Assigning..."
                            : vacationData?.vacationRequestStatus === "Approved"
                              ? "Save & Assign Officer"
                              : "Create & Approve"}
                        </button>
                        <button
                          className="action-btn btn-cancel"
                          onClick={() => {
                            setShowAssignFlow(false);
                            setDateAssignments([]);
                            setFilteredSchedules([]);
                          }}
                          disabled={assignLoading}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ marginTop: 12 }}>
                      <p className="mb-2">
                        No schedule dates loaded yet or none found.
                      </p>
                      <div className="d-flex gap-2">
                        <button
                          className="action-btn btn-approve"
                          onClick={async () => {
                            await fetchFilteredSchedules();
                          }}
                          disabled={dataLoading}
                        >
                          {dataLoading ? "Loading..." : "Try Load Templates"}
                        </button>
                        <button
                          className="action-btn btn-cancel"
                          onClick={() => {
                            approveDirectly();
                          }}
                        >
                          Approve without assigning
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="button_div">
                  {Array.isArray(vacationData?.coverageApplicants) &&
                    vacationData.coverageApplicants.length > 0 &&
                    ["Pending", "Coverage Accepted"].includes(
                      vacationData?.vacationRequestStatus,
                    ) && (
                      <div
                        className="mb-3 p-3 rounded"
                        style={{
                          background: "#f0f9ff",
                          border: "1px solid #bae6fd",
                          fontSize: "12.5px",
                          color: "#0369a1",
                        }}
                      >
                        <strong style={{ display: "block", marginBottom: "8px" }}>
                          <i className="fas fa-user-check me-1" />
                          Select One Officer to Approve Coverage:
                        </strong>
                        <div className="d-flex flex-wrap gap-2">
                          {vacationData.coverageApplicants.map((a, idx) => {
                            const o =
                              typeof a?.officerId === "object"
                                ? a.officerId
                                : officers?.find((x) => x._id === a?.officerId);
                            if (!o) return null;
                            const isPicked = selectedApplicant?._id === o._id;
                            const fullName = `${o.firstName || ""} ${o.lastName || ""}`.trim();
                            return (
                              <button
                                key={o._id || idx}
                                type="button"
                                onClick={() => setSelectedApplicant(o)}
                                style={{
                                  background: isPicked ? "#084e8a" : "#ffffff",
                                  color: isPicked ? "#ffffff" : "#084e8a",
                                  border: "1.5px solid #084e8a",
                                  borderRadius: "18px",
                                  padding: "4px 12px",
                                  fontSize: "12px",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                }}
                              >
                                <i
                                  className={`fas ${isPicked ? "fa-check-circle" : "fa-circle"}`}
                                  style={{ fontSize: "11px", color: isPicked ? "#ffffff" : "#084e8a" }}
                                />
                                <span style={{ color: isPicked ? "#ffffff" : "#084e8a" }}>
                                  {fullName}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {!selectedApplicant && (
                          <div className="mt-2 text-muted" style={{ fontSize: "11.5px" }}>
                            Choose one officer above before clicking Approve.
                          </div>
                        )}
                      </div>
                    )}
                  <div className="d-flex justify-content-between">
                    <div>
                      {["Pending", "Coverage Accepted"].includes(
                        vacationData?.vacationRequestStatus,
                      ) && (
                        <>
                          <button
                            onClick={() => handleUpdate("Approved")}
                            className="action-btn btn-approve ms-0"
                            disabled={
                              loading ||
                              (Array.isArray(vacationData?.coverageApplicants) &&
                                vacationData.coverageApplicants.length > 0 &&
                                !selectedApplicant)
                            }
                            style={
                              Array.isArray(vacationData?.coverageApplicants) &&
                              vacationData.coverageApplicants.length > 0 &&
                              !selectedApplicant
                                ? { opacity: 0.55, cursor: "not-allowed" }
                                : undefined
                            }
                          >
                            {selectedApplicant
                              ? `Approve (${`${selectedApplicant.firstName || ""} ${selectedApplicant.lastName || ""}`.trim()})`
                              : "Approve"}
                          </button>

                          <button
                            onClick={() => handleUpdate("Rejected")}
                            className="action-btn btn-reject"
                            disabled={loading}
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {vacationData?.vacationRequestStatus === "Approved" &&
                        !vacationData?.relievingOfficerId &&
                        assignedSchedules?.length === 0 && (
                          <button
                            onClick={openAssignFlow}
                            className="action-btn btn-approve ms-0"
                            disabled={loading || dataLoading}
                          >
                            <i className="fas fa-user-plus me-1" />
                            Assign Relieving Officer
                          </button>
                        )}
                    </div>

                    <div>
                      <button
                        className="action-btn btn-cancel"
                        onClick={() => setActionPopup(false)}
                        disabled={loading}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showAssignPrompt && vacationData && (
        <div className="popupOuter">
          <div
            className="popupInner"
            style={{ minWidth: 420, maxWidth: 520, padding: 20 }}
          >
            <i
              className="fas fa-times hideMe"
              onClick={() => {
                setShowAssignPrompt(false);
                getVacationsList();
              }}
            />
            <h3>Assign Schedule</h3>
            <p>
              Do you want to assign this officer's schedule to another officer
              now?
            </p>

            <div className="d-flex gap-2 mt-3">
              <button
                className="action-btn btn-approve"
                onClick={openAssignFlow}
              >
                Yes, assign now
              </button>
              <button
                className="action-btn btn-cancel"
                onClick={() => {
                  setShowAssignPrompt(false);
                  approveDirectly();
                }}
              >
                No, approve without assigning
              </button>
            </div>
          </div>
        </div>
      )}


      {showAddPopup && (
        <div className="popupOuter">
          <div className="popupInner" style={{ minWidth: 500, maxWidth: 600, padding: 25 }}>
            <i className="fas fa-times hideMe" onClick={() => setShowAddPopup(false)} />
            <h3>Add Vacation Request</h3>
            <p className="mb-4" style={{ color: "#666" }}>
              Create a new vacation request for an officer.
            </p>

            <div className="mb-3">
              <label className="form-label" style={{ fontWeight: 500 }}>
                Select Officer <span style={{ color: "red" }}>*</span>
              </label>
              <Autocomplete
                options={getUniqueOfficers()}
                filterOptions={filterOfficerOptions}
                getOptionKey={(option) => option?._id}
                getOptionLabel={(option) =>
                  `${option?.firstName || ""} ${option?.lastName || ""}`.trim()
                }
                renderOption={(props, option) => (
                  <li {...props} key={option?._id}>
                    {`${option?.firstName || ""} ${option?.lastName || ""}`.trim()}
                    {option?.userName ? ` (${option.userName})` : ""}
                  </li>
                )}
                value={officers.find((o) => o._id === addForm.userId) || null}
                onChange={(e, newValue) =>
                  setAddForm({ ...addForm, userId: newValue?._id || "" })
                }
                renderInput={(params) => (
                  <TextField {...params} placeholder="Search Officer" size="small" />
                )}
                isOptionEqualToValue={(option, value) => option?._id === value?._id}
              />
            </div>

            <div className="mb-3">
              <label className="form-label" style={{ fontWeight: 500 }}>
                Leave Type <span style={{ color: "red" }}>*</span>
              </label>
              <div className="d-flex align-items-center gap-4">
                <label className="d-flex align-items-center gap-1" style={{ cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="addLeaveType"
                    value="fullDay"
                    checked={addForm.leaveType === "fullDay"}
                    onChange={() => setAddForm({ ...addForm, leaveType: "fullDay" })}
                  />
                  Full Day
                </label>
                <label className="d-flex align-items-center gap-1" style={{ cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="addLeaveType"
                    value="halfDay"
                    checked={addForm.leaveType === "halfDay"}
                    onChange={() => setAddForm({ ...addForm, leaveType: "halfDay" })}
                  />
                  Half Day / Partial Day
                </label>
              </div>
            </div>

            <div className="row mb-3">
              <div className={addForm.leaveType === "halfDay" ? "col-12" : "col-md-6"}>
                <label className="form-label" style={{ fontWeight: 500 }}>
                  {addForm.leaveType === "halfDay" ? "Leave Date" : "Start Date"}{" "}
                  <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={addForm.startDate || ""}
                  onChange={(e) => setAddForm({ ...addForm, startDate: e.target.value })}
                />
              </div>
              {addForm.leaveType === "fullDay" && (
                <div className="col-md-6">
                  <label className="form-label" style={{ fontWeight: 500 }}>
                    End Date <span style={{ color: "red" }}>*</span>
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    value={addForm.endDate || ""}
                    onChange={(e) => setAddForm({ ...addForm, endDate: e.target.value })}
                  />
                </div>
              )}
            </div>

            {addForm.leaveType === "halfDay" && (
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label" style={{ fontWeight: 500 }}>
                    Start Time <span style={{ color: "red" }}>*</span>
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    value={addForm.startTime || ""}
                    onChange={(e) => setAddForm({ ...addForm, startTime: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" style={{ fontWeight: 500 }}>
                    End Time <span style={{ color: "red" }}>*</span>
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    value={addForm.endTime || ""}
                    onChange={(e) => setAddForm({ ...addForm, endTime: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="mb-3">
              <label className="form-label" style={{ fontWeight: 500 }}>
                Reason <span style={{ color: "red" }}>*</span>
              </label>
              <textarea
                className="form-control"
                rows="3"
                placeholder="Enter reason for vacation"
                value={addForm.reason}
                onChange={(e) => setAddForm({ ...addForm, reason: e.target.value })}
              ></textarea>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                className="action-btn btn-cancel"
                onClick={() => setShowAddPopup(false)}
                disabled={btnLoading}
              >
                Cancel
              </button>
              <button
                className="action-btn btn-approve"
                onClick={handleAddVacationSubmit}
                disabled={btnLoading}
              >
                {btnLoading ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmModal.open && (
        <div className="popupOuter">
          <div
            className="popupInner"
            style={{ minWidth: 420, maxWidth: 520, padding: 20 }}
          >
            <i className="fas fa-times hideMe" onClick={handleCancelConfirm} />
            <h3>{confirmModal.title}</h3>
            <p style={{ whiteSpace: "pre-wrap" }}>{confirmModal.message}</p>
            <hr />
            <div className="d-flex justify-content-end gap-2 mt-2">
              <button
                className="action-btn btn-cancel"
                onClick={handleCancelConfirm}
                disabled={confirmModal.loading}
              >
                {confirmModal.cancelText}
              </button>
              <button
                className="action-btn btn-approve"
                onClick={handleConfirm}
                disabled={confirmModal.loading}
              >
                {confirmModal.loading
                  ? "Please wait..."
                  : confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VacationRequestsList;
