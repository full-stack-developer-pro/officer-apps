import { useEffect, useState } from "react";
import DataService from "../../services/data.service";
import moment from "moment";
import Loader from "../../common/Loader";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import { Link } from "react-router-dom";

const OfficerSchedules = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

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

  useEffect(() => {
    document.title = "Officer Schedules";
    fetchSchedules();
  }, []);

  const fetchSchedules = () => {
    setLoading(true);
    DataService.getOfficerWithSchedules()
      .then((res) => {
        setData(res?.data?.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching officer schedules:", err);
        setLoading(false);
      });
  };

  const filteredData = data.filter((officer) => {
    const fullName =
      `${officer?.firstName || ""} ${officer?.lastName || ""}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  });

  return (
    <div
      className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar title="Officer Schedules" toggleSidebar={toggleSidebar} />
        <div className="main-sec-allpage">
          <div
            className="top-bar-sec-flex"
            style={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <h1>Officer Schedules</h1>
            <div className="search-sec" style={{ marginRight: "20px" }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search by officer name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: "8px 15px",
                  borderRadius: "5px",
                  border: "1px solid #ced4da",
                  width: "300px",
                }}
              />
            </div>
          </div>
        </div>
        <div className="middle-sec-home">
          <table className="table table-bordered table-margin">
            <thead>
              <tr className="background-color-row">
                <th className="common-col-daily">Employee #</th>
                <th className="common-col-daily">Officer Name</th>
                <th className="common-col-daily">Site Name</th>
                <th className="last-col-daily">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4">
                    <Loader />
                  </td>
                </tr>
              ) : filteredData.length > 0 ? (
                filteredData.map((officer, index) =>
                  officer?.assignSiteIds?.map((site, siteIndex) => (
                    <tr key={`${index}-${siteIndex}`}>
                      <td>{officer?.employeeNumber || "N/A"}</td>
                      <td>{`${officer?.firstName || ""} ${officer?.lastName || ""}`}</td>
                      <td>{site?.siteName || "N/A"}</td>
                      <td>
                        <Link
                          to={`/hourly-reports/${site?._id}/${officer?._id}`}
                          state={{
                            siteName: site?.siteName,
                            officerName: `${officer?.firstName} ${officer?.lastName}`,
                          }}
                          className="filter-button"
                          style={{ textDecoration: "none" }}
                        >
                          View Reports
                        </Link>
                      </td>
                    </tr>
                  )),
                )
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    {searchTerm
                      ? "No matching officers found."
                      : "No schedules found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OfficerSchedules;
