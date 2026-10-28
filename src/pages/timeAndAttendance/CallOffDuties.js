import { useEffect, useRef, useState } from "react";
import Loader from "../../common/Loader";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import NotFound from "../../images/no-data-found.jpeg";
import { TextField } from "@mui/material";
import moment from "moment";
import DataService from "../../services/data.service";
import Pagination from "../../components/Pagination";

const CallOffDuties = () => {
  const searchTimeoutRef = useRef(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [allDuties, setAllDuties] = useState([]);
  const [filteredDuties, setFilteredDuties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    document.title = "Call Off Officers Duties || Officer Apps";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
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

  const loadCallOffSchedules = async (
    pageToFetch = page,
    limitToFetch = limit,
    search = searchTerm,
  ) => {
    setLoading(true);
    try {
      const params = {
        page: pageToFetch,
        limit: limitToFetch,
      };
      if (search && search.trim()) {
        params.search = search.trim();
      }
      const res = await DataService.getCallOffSchedules(params);
      const apiData = res?.data?.data || [];
      const total =
        res?.data?.pagination?.total ??
        res?.data?.totalCount ??
        res?.data?.count ??
        apiData.length;
      setTotalRecords(total);

      const mapped = apiData.map((item) => {
        const absentGuardName = `${item?.absentOfficerId?.firstName || ""} ${item?.absentOfficerId?.lastName || ""
          }`.trim();
        const proxyGuardName = `${item?.officerId?.firstName || ""} ${item?.officerId?.lastName || ""
          }`.trim();
        const siteName = item?.siteId?.siteName || "-";
        const datesArr = item?.dates || [];
        const datesLabel =
          datesArr.length > 0
            ? datesArr
              .map((d) =>
                moment.parseZone(d.date).format("MMM DD, YYYY (ddd)")
              )
              .join(" | ")
            : "-";

        const timesLabel =
          datesArr.length > 0
            ? datesArr
              .map((d) => {
                const start = moment
                  .parseZone(d.startDateTime)
                  .format("hh:mm A");
                const end = moment.parseZone(d.endDateTime).format("hh:mm A");
                return `${start} - ${end}`;
              })
              .join(" | ")
            : "-";

        const approvedAtLabel = item?.updatedAt
          ? moment.parseZone(item.updatedAt).format("MMM DD, YYYY, hh:mm A")
          : "-";

        return {
          id: item._id,
          absentGuard: absentGuardName || "N/A",
          proxyGuard: proxyGuardName || "N/A",
          site: siteName,
          dates: datesLabel,
          times: timesLabel,
          approvedAt: approvedAtLabel,
        };
      });
      setAllDuties(mapped);
      setFilteredDuties(mapped);
    } catch (error) {
      console.error("Failed to load call-off schedules:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCallOffSchedules(page, limit, searchTerm);
  }, [page, limit]);

  const handleSearch = (value) => {
    setSearchTerm(value);
    setPage(1);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      loadCallOffSchedules(1, limit, value);
    }, 400);
  };

  return (
    <>
      {loading && <Loader />}
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Call Off Officers Duties"
            menu="Officers"
            toggleSidebar={toggleSidebar}
          />

          <div className="officersSec">
            <div className="row align-items-center mb-3">
              <div className="col-12 col-md-6">
                <h3 className="colorHeadThree mb-0">
                  Call Off / Substitute Duties
                </h3>
                <div className="row mt-3">
                  <div className="col-12 col-sm-8 col-md-6">
                    <form autoComplete="off">
                      <TextField
                        label="Search by officer"
                        variant="outlined"
                        autoComplete="new-password"
                        name="calloff-search-input"
                        fullWidth
                        size="small"
                        sx={{ background: "#fff" }}
                        type="search"
                        value={searchTerm}
                        onChange={(e) => handleSearch(e.target.value)}
                        helperText="Search by Absent Guard or Proxy/Substitute Guard"
                      />
                    </form>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 text-right"></div>
            </div>

            {filteredDuties && filteredDuties.length > 0 ? (
              <>
                <Pagination
                  page={page}
                  limit={limit}
                  totalRecords={totalRecords}
                  onPageChange={(newPage) => setPage(newPage)}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setPage(1);
                  }}
                  rowsPerPageOptions={[10, 15, 25, 50, 100]}
                />
                <div className="tableScroller mt-3">
                  <table className="table table-striped table-bordered">
                    <thead style={{ whiteSpace: "nowrap" }}>
                      <tr>
                        <th scope="col">Absent Guard</th>
                        <th scope="col">Proxy / Substitute Guard</th>
                        <th scope="col">Site</th>
                        <th scope="col">Schedule Dates</th>
                        <th scope="col">Schedule Times</th>
                        <th scope="col">Approved At</th>
                      </tr>
                    </thead>

                    <tbody style={{ whiteSpace: "nowrap" }}>
                      {filteredDuties.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <p className="tData">{item.absentGuard}</p>
                          </td>
                          <td>
                            <p className="tData">{item.proxyGuard}</p>
                          </td>
                          <td>
                            <p className="tData">{item.site}</p>
                          </td>
                          <td>
                            <p className="tData">
                              <span role="img" aria-label="dates">
                                📅
                              </span>{" "}
                              {item.dates}
                            </p>
                          </td>
                          <td>
                            <p className="tData">
                              <span role="img" aria-label="times">
                                🕒
                              </span>{" "}
                              {item.times}
                            </p>
                          </td>
                          <td>
                            <p className="tData">
                              <span role="img" aria-label="approved"></span>{" "}
                              {item.approvedAt}
                            </p>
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
                  onPageChange={(newPage) => setPage(newPage)}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setPage(1);
                  }}
                  rowsPerPageOptions={[10, 15, 25, 50, 100]}
                />
              </>
            ) : (
              !loading && (
                <div className="text-center mt-4">
                  <img src={NotFound} alt="noData" className="noData mb-2" />
                  <p className="m-0">No Call Off Duties Found.</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CallOffDuties;
