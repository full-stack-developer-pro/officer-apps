import { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import NotFound from "../../images/no-data-found.jpeg";
import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import Pagination from "../../components/Pagination";
import OfficerTypeBadge from "../../components/OfficerTypeBadge";

const TimeSheetsPdf = () => {
  const ref = useRef();
  const searchTimeoutRef = useRef(null);
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allOfficers, setAllOfficers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("true");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    document.title = "TimeSheet PDFs || Officer Apps";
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
    ref.current.continuousStart();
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
            title="TimeSheet PDFs"
            menu="Officers"
            toggleSidebar={toggleSidebar}
          />
          <div className="officersSec">
            <div className="row align-items-center g-2 mb-3">
              <div className="col-12 col-md-5">
                <h3 className="colorHeadThree mb-0">
                  TimeSheet PDFs by Officers
                </h3>
              </div>
              <div className="col-12 col-md-7 d-flex flex-wrap justify-content-md-end gap-2">
                <FormControl
                  size="small"
                  sx={{
                    minWidth: { xs: "100%", sm: 170 },
                    backgroundColor: "white",
                  }}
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
                                      item?.isActive !== false
                                        ? "#dcfce7"
                                        : "#fee2e2",
                                    color:
                                      item?.isActive !== false
                                        ? "#15803d"
                                        : "#b91c1c",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    borderRadius: "12px",
                                  }}
                                >
                                  {item?.isActive !== false
                                    ? "Active"
                                    : "Inactive"}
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
                                  navigate(
                                    `/officer-timesheet-files/${item._id}`,
                                  );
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
    </>
  );
};

export default TimeSheetsPdf;
