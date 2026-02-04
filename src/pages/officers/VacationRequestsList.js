import { useEffect, useState, useRef } from "react";
import { toast } from "react-toastify";
import moment from "moment";
import { Autocomplete, TextField } from "@mui/material";
import DataService from "../../services/data.service";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import Loader from "../../common/Loader";
import icon from "../../images/excel.png";

const VacationRequestsList = () => {
  const popupRef = useRef(null);
  const [data, setData] = useState([]);
  const [vacationData, setVacationData] = useState(null);
  const [selectedEdit, setSelectedEdit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preLoader, setPreLoader] = useState(false);
  const [actionPopup, setActionPopup] = useState(false);
  const [showAssignPrompt, setShowAssignPrompt] = useState(false);
  const [showAssignFlow, setShowAssignFlow] = useState(false);
  const [officers, setOfficers] = useState([]);
  const [sitesData, setSitesData] = useState([]);
  const [selectedOfficerId, setSelectedOfficerId] = useState(null);
  const [filteredSchedules, setFilteredSchedules] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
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

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    getVacationsList();
    getSites();
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((s) => !s);

  const getVacationsList = () => {
    setPreLoader(true);
    DataService.getVacationsList()
      .then((res) => {
        const list = res?.data?.data || [];
        setData([...list].reverse());
      })
      .catch((err) => console.error("Error fetching vacation list:", err))
      .finally(() => setPreLoader(false));
  };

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

  const handleActionClick = async (id) => {
    setSelectedEdit(id);
    setActionPopup(true);
    setShowAssignFlow(false);
    setFilteredSchedules([]);
    setSelectedOfficerId(null);
    await getVacationRequestById(id);
  };

  const onApproveClick = () => {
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

  const openAssignFlow = async () => {
    if (!vacationData) {
      await getVacationRequestById(selectedEdit);
    }
    await getAllOfficers();
    setSelectedOfficerId(null);
    setFilteredSchedules([]);
    setShowAssignPrompt(false);
    setActionPopup(true);
    setShowAssignFlow(true);
    await fetchFilteredSchedules();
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

  const getAllOfficers = async () => {
    setDataLoading(true);
    try {
      const response = await DataService.getOfficers();
      setOfficers(response?.data?.data || []);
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
      if (!list.length)
        toast.warn("No schedule templates found for these dates.");
    } catch (error) {
      console.error("Error filtering schedules:", error);
      toast.error("Failed to fetch schedules. Try again.");
      setFilteredSchedules([]);
    } finally {
      setDataLoading(false);
    }
  };

  const mapFilteredToCreatePayload = (filteredItem, targetOfficerId) => {
    const siteId =
      filteredItem.site?._1d || filteredItem.site?._id || filteredItem.site;

    const siteObj = sitesData?.find((s) => s._id === siteId) || {};
    const clientId = siteObj.clientId || siteObj?.clientId || null;

    const times = (filteredItem.filteredDates || []).map((d) => ({
      day: d?.day ? d.day.charAt(0).toUpperCase() + d.day.slice(1) : "",
      startTime: moment.utc(d.startDateTime).format("HH:mm"),
      endTime: moment.utc(d.endDateTime).format("HH:mm"),
    }));

    return {
      siteId,
      officerId: targetOfficerId,
      clientId,
      from: vacationData.startDate,
      to: vacationData.endDate,
      times,
      postItem: filteredItem.postItem || "",
      instruction: filteredItem.instruction || "",
      absentOfficerId: vacationData?.userId?._id || null,
      callOff: true,
    };
  };

  const doCreateAndApprove = async () => {
    if (!selectedOfficerId) {
      toast.error("Please select an officer.");
      return;
    }
    if (!filteredSchedules?.length) {
      return;
    }

    setAssignLoading(true);
    setConfirmModal((c) => ({ ...c, loading: true }));
    try {
      const createPromises = filteredSchedules.map((fs) => {
        const payload = mapFilteredToCreatePayload(fs, selectedOfficerId);
        return DataService.Createschedule(payload);
      });
      await Promise.all(createPromises);
      await DataService.updateVacation(selectedEdit, {
        vacationRequestStatus: "Approved",
      });
      toast.success("Schedule(s) assigned and vacation approved.");
      setShowAssignFlow(false);
      setActionPopup(false);
      setShowAssignPrompt(false);
      setSelectedOfficerId(null);
      setFilteredSchedules([]);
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
    if (!selectedOfficerId) return toast.error("Please select an officer.");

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
      message:
        "Create schedule(s) for selected officer and then approve vacation?",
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
      message: `Are you sure you want to delete the vacation request for ${
        item?.userId?.firstName || "this officer"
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

  return (
    <>
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Vacation Requests" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Vacation Requests</h1>
            </div>
          </div>

          <div className="middle-sec-home">
            <div className="inner-sec-middle-home">
              <button className="filter-button" onClick={DownloadReports}>
                <img src={icon} alt="icon" className="me-1" />
                Export
              </button>

              <button className="filter-button">
                Record Count: {data.length}
              </button>
            </div>

            <table className="table table-bordered table-margin">
              <thead>
                <tr className="background-color-row">
                  <th>Date Entered</th>
                  <th>Vacation Date</th>
                  <th>Officer</th>
                  <th>Info</th>
                  <th className="text-center">Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.length > 0 ? (
                  data.map((item) => {
                    const isDisabled =
                      item?.vacationRequestStatus === "Approved";
                    return (
                      <tr key={item._id}>
                        <td>{moment(item?.createdAt).format("lll")}</td>
                        <td>
                          {moment(item?.startDate).format("LL")} -{" "}
                          {moment(item?.endDate).format("LL")}
                        </td>
                        <td>{item?.userId?.firstName}</td>
                        <td>{item?.reason}</td>
                        <td className="text-center">
                          <span
                            className={`vacBadge ${
                              item?.vacationRequestStatus === "Approved"
                                ? "vac-approved"
                                : item?.vacationRequestStatus === "Rejected"
                                  ? "vac-rejected"
                                  : item?.vacationRequestStatus === "Pending"
                                    ? "vac-pending"
                                    : "vac-default"
                            }`}
                          >
                            {item?.vacationRequestStatus}
                          </span>
                        </td>
                        <td className="text-center">
                          <button
                            className={`filter-button vacAcButton table-btn-margin ${
                              isDisabled ? "disabled-btn" : ""
                            }`}
                            onClick={() => {
                              if (isDisabled) {
                                toast.warning(
                                  item?.vacationRequestStatus === "Approved"
                                    ? "This request is already approved."
                                    : "Cannot perform actions on this request.",
                                );
                                return;
                              }
                              handleActionClick(item?._id);
                            }}
                          >
                            Actions
                          </button>
                          <i
                            className="fas fa-trash-alt ms-3"
                            title="Delete Request"
                            style={{
                              cursor: "pointer",
                              color: "#d32f2f",
                              fontSize: "16px",
                            }}
                            onClick={() => handleDeleteClick(item)}
                          />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center">
                      No data found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {actionPopup && vacationData && (
        <div className="popupOuter">
          <div
            className="popupInner"
            style={{ minWidth: 400, maxWidth: 400, padding: 25 }}
            ref={popupRef}
          >
            <i
              className="fas fa-times hideMe"
              onClick={() => setActionPopup(false)}
            />

            <h3>Vacation Request</h3>
            <p>You can change status of this vacation request here.</p>
            <hr />

            <h4>{vacationData?.userId?.firstName}</h4>
            <p className="mb-1">
              {moment(vacationData?.startDate).format("LL")} –{" "}
              {moment(vacationData?.endDate).format("LL")}
            </p>

            {vacationData?.reason && (
              <div style={{ margin: "5px 0" }}>
                <p style={{ whiteSpace: "pre-wrap" }}>
                  <strong>Reason:</strong> {vacationData.reason}
                </p>
              </div>
            )}

            {showAssignFlow ? (
              <div style={{ marginTop: 10 }}>
                <h5 className="mb-2">
                  Assign this schedule to another officer
                </h5>
                <Autocomplete
                  options={(officers || []).filter(
                    (o) => o._id !== vacationData.userId._id,
                  )}
                  getOptionLabel={(option) =>
                    `${option?.firstName} ${option?.lastName}` || ""
                  }
                  value={
                    officers?.find((o) => o._id === selectedOfficerId) || null
                  }
                  sx={{ background: "#fff" }}
                  onChange={(event, newValue) =>
                    setSelectedOfficerId(newValue?._id || null)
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

                <div className="mt-2 d-flex gap-2">
                  <button
                    className="action-btn btn-approve"
                    onClick={async () => {
                      if (!officers?.length) await getAllOfficers();
                      await fetchFilteredSchedules();
                    }}
                    disabled={dataLoading || assignLoading}
                  >
                    {dataLoading
                      ? "Loading templates..."
                      : "Load Schedule Template"}
                  </button>

                  <button
                    className="action-btn btn-cancel"
                    onClick={() => {
                      setShowAssignFlow(false);
                      setSelectedOfficerId(null);
                      setFilteredSchedules([]);
                    }}
                    disabled={assignLoading || dataLoading}
                  >
                    Cancel
                  </button>
                </div>
                {filteredSchedules?.length > 0 ? (
                  <div
                    style={{ marginTop: 12, maxHeight: 220, overflowY: "auto" }}
                  >
                    <h6>Schedule Preview</h6>
                    {filteredSchedules.map((fs) => (
                      <div
                        key={fs._id}
                        style={{
                          marginBottom: 8,
                          paddingBottom: 6,
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        <div>
                          <strong>Site:</strong>{" "}
                          {fs.site?.siteName || fs.site?.siteName}
                        </div>
                        <div>
                          <strong>Post:</strong> {fs.postItem}
                        </div>
                        <div>
                          {fs.filteredDates?.map((d) => (
                            <div key={d._id}>
                              {moment.utc(d.date).format("LL")} —{" "}
                              {moment.utc(d.startDateTime).format("h:mm A")} to{" "}
                              {moment.utc(d.endDateTime).format("h:mm A")}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="mt-2">
                      <button
                        className="action-btn btn-approve"
                        onClick={assignAndApprove}
                        disabled={assignLoading || !selectedOfficerId}
                      >
                        {assignLoading
                          ? "Assigning & Approving..."
                          : "Create & Approve"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: 12 }}>
                    <p className="mb-2">
                      No templates loaded yet or none found.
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
                          if (!selectedOfficerId) {
                            approveDirectly();
                          } else {
                            assignAndApprove();
                          }
                        }}
                      >
                        Approve without templates
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="button_div">
                <div className="d-flex justify-content-between">
                  <div>
                    <button
                      onClick={() => handleUpdate("Approved")}
                      className="action-btn btn-approve ms-0"
                      disabled={loading}
                    >
                      Approve
                    </button>

                    <button
                      onClick={() => handleUpdate("Rejected")}
                      className="action-btn btn-reject"
                      disabled={loading}
                    >
                      Reject
                    </button>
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
