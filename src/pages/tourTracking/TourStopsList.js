import { useEffect, useState } from "react";
import DataService from "../../services/data.service";
import * as XLSX from "xlsx";
import moment from "moment";
import { toast } from "react-toastify";
import Loader from "../../common/Loader";
import icon from "../../images/excel.png";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import Pagination from "../../components/Pagination";

const TourStopsList = () => {
  const [data, setData] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalRecords, setTotalRecords] = useState(0);
  const [exportLoading, setExportLoading] = useState(false);
  const [dailyPopUp, setDailyPopUp] = useState(false);
  const [selectedEdit, setSelectedEdit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);
  const [preLoader, setPreLoader] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Handle responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  // Fetch data on page or limit change
  useEffect(() => {
    getTourStopScans();
  }, [page, limit]);

  const getTourStopScans = () => {
    setPreLoader(true);
    DataService.getTourStopScans({ page, limit })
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
        console.error("Error fetching Tour Stop Scans:", error);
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
    DataService.deleteIncedentReport(userId)
      .then(() => {
        toast.success("Item Deleted successfully");
        setLoading(false);
        setPreLoader(false);
        getTourStopScans();
      })
      .catch((error) => {
        const resMessage =
          error.response?.data?.msg || error.message || error.toString();
        toast.error(resMessage);
        setLoading(false);
        setPreLoader(false);
      });
  };

  const cancelDelete = () => setDeleteUser(null);

  const executeDelete = () => {
    if (deleteUser) {
      handleDeleteUser(deleteUser.userId);
      setDeleteUser(null);
    }
  };

  // Export to Excel
  const DownloadReports = () => {
    setExportLoading(true);

    try {
      const formattedData = (data || []).map((item, index) => {
        const ratings = {
          VeryGood: "Very Good",
          Good: "Good",
          Average: "Average",
          Poor: "Poor",
        };
        return {
          "#": index + 1,
          Client: item?.clientSiteId?.clientId?.companyName || "-",
          Site: item?.clientSiteId?.siteName || "-",
          "Tour Stop": item?.tourStopId?.tourStopName || "-",
          Officer:
            item?.userId?.firstName && item?.userId?.lastName
              ? `${item.userId.firstName} ${item.userId.lastName}`
              : "Officer",
          Date: item?.createdAt
            ? moment(item.createdAt).format("MMM D, YYYY, h:mm:ss A")
            : "-",
          Type: item?.tourStopId?.typeName || "-",
          "Distance (Ft.)": Math.round(item?.locationDistance ?? 0),
          Accuracy: ratings[item?.locationRating] || "-",
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Reports");
      XLSX.writeFile(workbook, "Reports.xlsx");
    } catch (err) {
      console.error("Error exporting Excel:", err);
    } finally {
      setExportLoading(false);
    }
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
          <TopBar title="Tour Stop Scans" toggleSidebar={toggleSidebar} />

          {/* Loader overlay */}
          {preLoader && <Loader />}

          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Tour Stop Scans</h1>
            </div>
          </div>

          <div className="middle-sec-home">
            <div className="inner-sec-middle-home mb-3">
              <button
                className="filter-button"
                onClick={DownloadReports}
                disabled={exportLoading}
              >
                <img src={icon} alt="icon" className="me-1" />{" "}
                {exportLoading ? "Please Wait..." : "Export"}
              </button>
              <button className="filter-button">Record Count: {count}</button>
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

            <table className="table table-bordered table-margin">
              <thead>
                <tr className="background-color-row">
                  <th scope="col">Client</th>
                  <th scope="col">Site</th>
                  <th scope="col">Tour Stop</th>
                  <th scope="col">Officer</th>
                  <th scope="col">Time & Date</th>
                  <th scope="col">Type</th>
                  <th scope="col">Distance (Ft.)</th>
                  <th scope="col">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {!preLoader && data?.length > 0 ? (
                  data.map((item) => {
                    const ratings = {
                      VeryGood: { label: "Very Good", color: "#006400" },
                      Good: { label: "Good", color: "orange" },
                      Average: { label: "Average", color: "yellow" },
                      Poor: { label: "Poor", color: "red" },
                    };
                    const rating = ratings[item?.locationRating];

                    return (
                      <tr key={item._id}>
                        <td>
                          {item?.clientSiteId?.clientId?.companyName || "-"}
                        </td>
                        <td>{item?.clientSiteId?.siteName || "-"}</td>
                        <td>{item?.tourStopId?.tourStopName || "-"}</td>
                        <td>
                          {item?.userId?.firstName && item?.userId?.lastName
                            ? `${item.userId.firstName} ${item.userId.lastName}`
                            : "Officer"}
                        </td>
                        <td>
                          {item?.createdAt
                            ? moment(item.createdAt).format(
                                "MMM D, YYYY, h:mm:ss A"
                              )
                            : "-"}
                        </td>
                        <td>{item?.tourStopId?.typeName || "-"}</td>
                        <td>{Math.round(item?.locationDistance ?? 0)}</td>
                        <td>{rating ? rating.label : "-"}</td>
                      </tr>
                    );
                  })
                ) : !preLoader ? (
                  <tr>
                    <td colSpan="8" className="text-center">
                      No data found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>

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

      {/* Delete confirmation popup */}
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
                This action will delete all details about the Tour Stop Scans,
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
    </>
  );
};

export default TourStopsList;
