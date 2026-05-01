import { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import { TextField } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import TimeSheetPDF from "./TimeSheetPdf";

const TimeSheets = () => {
  const ref = useRef();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allOfficers, setAllOfficers] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewTimesheetPop, setViewTimesheetPop] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [viewTimeSheetPdfPopup, setViewTimeSheetPdfPopup] = useState(false);
  const [timesheetData, setTimesheetData] = useState([]);
  const pdfRef = useRef();

  const filteredOfficers = allOfficers?.filter((officer) => {
    const fullName = `${officer?.firstName} ${officer?.lastName}`.toLowerCase();
    return fullName?.includes(searchTerm.toLowerCase());
  });

  useEffect(() => {
    document.title = "Manage TimeSheets || Officer Apps";
    window.scrollTo(0, 0);
    getAllOfficers();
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
  const getAllOfficers = () => {
    ref.current.continuousStart();
    setLoading(true);
    DataService.getOfficers()
      .then((data) => {
        setAllOfficers(data?.data?.data);
        ref.current.complete();
        setLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch Officers Details");
        console.error("Failed to fetch officers details", error);
        ref.current.complete();
        setLoading(false);
      });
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

    DataService.getTimeSheet(start, end, selectedOfficer?._id)
      .then((res) => {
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
            <div className="row align-items-center mb-3">
              <div className="col-sm-6 col-6">
                <h3 className="colorHeadThree mb-0">TimeSheet by Officers</h3>
              </div>
              <div className="col-sm-6 col-6 text-right">
                <TextField
                  label="Search Officer by Name"
                  variant="outlined"
                  size="small"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{
                    width: 250,
                    backgroundColor: "white",
                  }}
                />
              </div>
            </div>
            {allOfficers?.length > 0 ? (
              <div className="tableScroller">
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
                    {filteredOfficers &&
                      filteredOfficers?.length > 0 &&
                      filteredOfficers?.map((item, i) => (
                        <>
                          <tr key={i}>
                            <td>
                              <p className="tData">{item?.userName}</p>
                            </td>
                            <td>
                              <p className="tData">
                                {item?.firstName} {item?.lastName}
                              </p>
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
                        </>
                      ))}
                  </tbody>
                </table>
              </div>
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
          />
        </Modal.Body>
        <Modal.Footer>
          <button
            className="btn btn-primary"
            onClick={handleDownloadPdf}
          >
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
    </>
  );
};

export default TimeSheets;
