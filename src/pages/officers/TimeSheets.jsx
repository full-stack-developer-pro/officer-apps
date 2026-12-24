import { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import Pagination from "../../components/Pagination";
import OfficerTypeBadge from "../../components/OfficerTypeBadge";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import { TextField, FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import DatePicker from "../../components/ResponsiveDatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import TimeSheetPDF from "./TimeSheetPdf";

dayjs.extend(utc);
dayjs.extend(timezone);

const LA_TZ = "America/Los_Angeles";

const TimeSheets = () => {
  const ref = useRef();
  const searchTimeoutRef = useRef(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allOfficers, setAllOfficers] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("true");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalRecords, setTotalRecords] = useState(0);
  const [viewTimesheetPop, setViewTimesheetPop] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [viewTimeSheetPdfPopup, setViewTimeSheetPdfPopup] = useState(false);
  const [timesheetData, setTimesheetData] = useState([]);
  const pdfRef = useRef();

  // Edit state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editFormData, setEditFormData] = useState({
    startTime: null,
    endTime: null,
  });

  useEffect(() => {
    document.title = "Manage TimeSheets || Officer Apps";
    window.scrollTo(0, 0);
    getAllOfficers(1, limit, "", "true");
  }, []);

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

  const getAllOfficers = (
    pageNumber = page,
    pageSize = limit,
    query = searchTerm,
    activeStatus = activeFilter,
  ) => {
    ref.current?.continuousStart();
    setLoading(true);
    const filters = { page: pageNumber, limit: pageSize };
    if (query && query.trim()) {
      filters.search = query.trim();
    }
    if (activeStatus === "true") {
      filters.isActive = true;
    } else if (activeStatus === "false") {
      filters.isActive = false;
    }
    DataService.getOfficers(filters)
      .then((data) => {
        const officers = data?.data?.data || [];
        setAllOfficers(officers);
        setTotalRecords(
          data?.data?.totalCount || data?.data?.count || officers.length,
        );
        ref.current?.complete();
        setLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch Officers Details");
        console.error("Failed to fetch officers details", error);
        ref.current?.complete();
        setLoading(false);
      });
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setPage(1);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      getAllOfficers(1, limit, value, activeFilter);
    }, 400);
  };

  const handleActiveFilterChange = (value) => {
    setActiveFilter(value);
    setPage(1);
    getAllOfficers(1, limit, searchTerm, value);
  };

  const handleFetchTimeSheet = () => {
    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates");
      return;
    }

    const diff = dayjs(endDate).diff(dayjs(startDate), "day");
    if (diff < 0) {
      toast.error("End date cannot be before start date");
      return;
    }
    if (diff > 15) {
      toast.error("Date range cannot exceed 15 days");
      return;
    }

    setFetchLoading(true);
    const start = dayjs(startDate).format("YYYY-MM-DD");
    const end = dayjs(endDate).format("YYYY-MM-DD");

    Promise.all([
      DataService.getTimeSheet(start, end, selectedOfficer?._id),
      selectedOfficer?.officerSign
        ? Promise.resolve(null)
        : DataService.getOfficersById(selectedOfficer?._id).catch(() => null),
    ])
      .then(([res, officerRes]) => {
        if (officerRes?.data?.data?.officerSign) {
          setSelectedOfficer((prev) => ({
            ...prev,
            officerSign: officerRes.data.data.officerSign,
            officerSignDate:
              officerRes.data.data.officerSignDate || prev?.officerSignDate,
          }));
        }
        if (res?.data?.data?.length > 0) {
          toast.success("Timesheet fetched successfully");
          setTimesheetData(res?.data?.data);
          setViewTimeSheetPdfPopup(true);
          setViewTimesheetPop(false);
        } else {
          toast.error("No data found for this officer.");
          setViewTimesheetPop(false);
        }
      })
      .catch((err) => {
        toast.error("Failed to fetch timesheet");
        console.error(err);
      })
      .finally(() => {
        setFetchLoading(false);
      });
  };

  const handleDownloadPdf = () => {
    if (pdfRef.current) {
      pdfRef.current.downloadPdf();
    }
  };

  // Edit Handlers
  const handleEditClick = (entry) => {
    setEditingEntry(entry);
    setEditFormData({
      startTime: dayjs(entry.startDateTime).tz(LA_TZ),
      endTime: dayjs(entry.endDateTime).tz(LA_TZ),
    });
    setShowEditModal(true);
  };

  const handleUpdateEntry = async () => {
    if (!editingEntry) return;
    const start = editFormData.startTime;
    const end = editFormData.endTime;
    if (!start || !end) {
      toast.error("Please select both start and end times.");
      return;
    }
    if (end.isBefore(start)) {
      toast.error("End time cannot be before start time.");
      return;
    }
    try {
      setEditLoading(true);
      const payload = {
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
      };
      await DataService.updateSheetById(editingEntry._id, payload);
      toast.success("Entry updated successfully.");
      setShowEditModal(false);
      // Refetch to reflect updated calculations
      const s = dayjs(startDate).format("YYYY-MM-DD");
      const e = dayjs(endDate).format("YYYY-MM-DD");
      const res = await DataService.getTimeSheet(s, e, selectedOfficer?._id);
      if (res?.data?.data?.length > 0) {
        setTimesheetData(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update entry.");
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="TimeSheets"
            menu="Officers"
            toggleSidebar={toggleSidebar}
          />
          <div className="officersSec">
            <div className="row align-items-center g-2 mb-3">
              <div className="col-12 col-md-5">
                <h3 className="colorHeadThree mb-0">TimeSheet by Officers</h3>
              </div>
              <div className="col-12 col-md-7 d-flex flex-wrap justify-content-md-end gap-2">
                <FormControl
                  size="small"
                  sx={{ minWidth: { xs: "100%", sm: 170 }, backgroundColor: "white" }}
                >
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={activeFilter}
                    label="Status"
                    onChange={(e) => handleActiveFilterChange(e.target.value)}
                  >
                    <MenuItem value="true">Active Officers</MenuItem>
                    <MenuItem value="false">Inactive Officers</MenuItem>
                    <MenuItem value="">All Officers</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Search by name, username, email, phone"
                  placeholder="Search officer..."
                  variant="outlined"
                  size="small"
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  sx={{
                    width: { xs: "100%", sm: 300 },
                    backgroundColor: "white",
                  }}
                />
              </div>
            </div>
            {allOfficers?.length > 0 ? (
              <>
                <Pagination
                  page={page}
                  limit={limit}
                  totalRecords={totalRecords}
                  onPageChange={(newPage) => {
                    setPage(newPage);
                    getAllOfficers(newPage, limit, searchTerm);
                  }}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setPage(1);
                    getAllOfficers(1, newLimit, searchTerm);
                  }}
                />
                <div className="tableScroller mt-3">
                  <table className="table table-striped table-bordered">
                    <thead style={{ whiteSpace: "nowrap" }}>
                      <tr>
                        <th scope="col">User Name</th>
                        <th scope="col">Name</th>
                        <th scope="col">Email</th>
                        <th scope="col">Phone</th>
                        <th scope="col">TimeSheet</th>
                      </tr>
                    </thead>
                    <tbody style={{ whiteSpace: "nowrap" }}>
                      {allOfficers &&
                        allOfficers?.length > 0 &&
                        allOfficers?.map((item, i) => (
                          <tr key={i}>
                            <td>
                              <p className="tData">{item?.userName}</p>
                            </td>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <p className="tData mb-0">
                                  {item?.firstName} {item?.lastName}
                                </p>
                                <span
                                  className="badge px-2 py-1"
                                  style={{
                                    backgroundColor:
                                      item?.isActive !== false ? "#dcfce7" : "#fee2e2",
                                    color:
                                      item?.isActive !== false ? "#15803d" : "#b91c1c",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    borderRadius: "12px",
                                  }}
                                >
                                  {item?.isActive !== false ? "Active" : "Inactive"}
                                </span>
                                <OfficerTypeBadge
                                  organizationId={item?.organizationId}
                                />
                              </div>
                            </td>
                            <td>
                              <p className="tData">{item?.emailAddress}</p>
                            </td>
                            <td>
                              <p className="tData">{item?.phoneNumber}</p>
                            </td>
                            <td className="text-center">
                              <button
                                className="btn btn-primary"
                                onClick={() => {
                                  setSelectedOfficer(item);
                                  setViewTimesheetPop(true);
                                }}
                              >
                                View TimeSheet
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <Pagination
                  page={page}
                  limit={limit}
                  totalRecords={totalRecords}
                  onPageChange={(newPage) => {
                    setPage(newPage);
                    getAllOfficers(newPage, limit, searchTerm);
                  }}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setPage(1);
                    getAllOfficers(1, newLimit, searchTerm);
                  }}
                />
              </>
            ) : (
              !loading && (
                <div className="text-center mt-4">
                  <img src={NotFound} alt="noData" className="noData mb-2" />
                  <p className="m-0">No Officers Found.</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      <Modal
        show={viewTimesheetPop}
        onHide={() => {
          setViewTimesheetPop(false);
          setStartDate(null);
          setEndDate(null);
          setSelectedOfficer({});
          setTimesheetData([]);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedOfficer?.firstName} {selectedOfficer?.lastName}'s TimeSheet
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="row g-3">
              <div className="col-sm-6">
                <DatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  format="MM-DD-YYYY"
                  disableFuture
                  slotProps={{ textField: { fullWidth: true, size: "small" } }}
                />
              </div>
              <div className="col-sm-6">
                <DatePicker
                  label="End Date"
                  value={endDate}
                  disableFuture
                  onChange={(newValue) => setEndDate(newValue)}
                  format="MM-DD-YYYY"
                  slotProps={{ textField: { fullWidth: true, size: "small" } }}
                />
              </div>
            </div>
          </LocalizationProvider>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            disabled={fetchLoading}
            onClick={handleFetchTimeSheet}
          >
            {fetchLoading ? <Spinner /> : "Fetch TimeSheet"}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setViewTimesheetPop(false);
              setStartDate(null);
              setEndDate(null);
              setSelectedOfficer({});
              setTimesheetData([]);
            }}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>

      {/* PDF Modal */}
      <Modal
        show={viewTimeSheetPdfPopup}
        onHide={() => {
          setViewTimeSheetPdfPopup(false);
          setStartDate(null);
          setEndDate(null);
          setSelectedOfficer({});
          setTimesheetData([]);
        }}
        size="xl"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedOfficer?.firstName} {selectedOfficer?.lastName}'s TimeSheet
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <TimeSheetPDF
            ref={pdfRef}
            officerData={selectedOfficer}
            timesheetData={timesheetData}
            startDate={startDate}
            endDate={endDate}
            onEdit={handleEditClick}
          />
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-primary" onClick={handleDownloadPdf}>
            Download PDF
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              setViewTimeSheetPdfPopup(false);
              setStartDate(null);
              setEndDate(null);
              setSelectedOfficer({});
              setTimesheetData([]);
            }}
          >
            Close
          </button>
        </Modal.Footer>
      </Modal>

      {/* Edit Entry Modal */}
      <Modal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Timesheet Entry</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="mb-3">
              <TimePicker
                label="Start Time"
                value={editFormData.startTime}
                onChange={(newValue) =>
                  setEditFormData({ ...editFormData, startTime: newValue })
                }
                slotProps={{ textField: { fullWidth: true } }}
                timeSteps={{ minutes: 1 }}
              />
            </div>
            <div className="mb-3">
              <TimePicker
                label="End Time"
                value={editFormData.endTime}
                onChange={(newValue) =>
                  setEditFormData({ ...editFormData, endTime: newValue })
                }
                slotProps={{ textField: { fullWidth: true } }}
                timeSteps={{ minutes: 1 }}
              />
            </div>
          </LocalizationProvider>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setShowEditModal(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={editLoading}
            onClick={handleUpdateEntry}
          >
            {editLoading ? <Spinner /> : "Update"}
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default TimeSheets;
