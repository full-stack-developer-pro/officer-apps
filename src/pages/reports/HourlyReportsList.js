import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import DataService from "../../services/data.service";
import moment from "moment";
import Loader from "../../common/Loader";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";

const HourlyReportsList = () => {
  const { siteId, officerId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { siteName, officerName } = location.state || {};
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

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
    document.title = "Hourly Reports Detail";
    fetchHourlyReports();
  }, [siteId, officerId]);

  const fetchHourlyReports = () => {
    setLoading(true);
    DataService.getHourlyReportsBySiteId(siteId, officerId)
      .then((res) => {
        setData(res?.data?.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching hourly reports:", err);
        setLoading(false);
      });
  };

  return (
    <div
      className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar title="Hourly Reports List" toggleSidebar={toggleSidebar} />
        <div className="main-sec-allpage">
          <div
            className="top-bar-sec-flex"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "15px",
                justifyContent: "space-between",
              }}
            >
              <h1>
                Hourly Reports for {siteName || "Site"} (Officer:{" "}
                {officerName || "N/A"})
              </h1>

              <button
                className="filter-button"
                onClick={() => navigate(-1)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "8px 15px",
                  backgroundColor: "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                <i className="fas fa-arrow-left"></i> Back
              </button>
            </div>
          </div>
        </div>
        <div className="middle-sec-home">
          <table className="table table-bordered table-margin">
            <thead>
              <tr className="background-color-row">
                <th className="common-col-daily">Date/Time</th>
                <th className="common-col-daily">Officer</th>
                <th className="common-col-daily">Notes</th>
                <th className="last-col-daily">Attachments</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4">
                    <Loader />
                  </td>
                </tr>
              ) : data.length > 0 ? (
                data.map((item, index) => (
                  <tr key={index}>
                    <td>
                      {moment(item?.createdAt || item?.updatedAt).format(
                        "MMM D, YYYY, h:mm:ss A",
                      )}
                    </td>
                    <td>{`${item?.userId?.firstName || ""} ${item?.userId?.lastName || ""}`}</td>
                    <td style={{ wordBreak: "break-word", minWidth: "200px" }}>
                      {item?.notes || "N/A"}
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        {item?.attachments &&
                        Array.isArray(item.attachments) &&
                        item.attachments.length > 0
                          ? item.attachments.map((img, imgIndex) => (
                              <div
                                key={imgIndex}
                                onClick={() => setSelectedImage(img.url)}
                                style={{ cursor: "pointer" }}
                              >
                                <img
                                  src={img.url}
                                  alt={`Attachment ${imgIndex + 1}`}
                                  style={{
                                    width: "50px",
                                    height: "50px",
                                    objectFit: "contain",
                                    borderRadius: "4px",
                                  }}
                                />
                              </div>
                            ))
                          : "No Attachments"}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    No hourly reports found for this site.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Image Zoom Modal */}
      {selectedImage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.85)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999999,
            cursor: "zoom-out",
          }}
          onClick={() => setSelectedImage(null)}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <img
              src={selectedImage}
              alt="Fullscreen"
              style={{
                maxWidth: "90vw",
                maxHeight: "90vh",
                objectFit: "contain",
                boxShadow: "0 0 20px rgba(0,0,0,0.5)",
                borderRadius: "4px",
              }}
            />
            <button
              onClick={() => setSelectedImage(null)}
              style={{
                position: "fixed",
                top: "20px",
                right: "20px",
                background: "rgba(255, 255, 255, 0.2)",
                border: "none",
                color: "white",
                fontSize: "30px",
                cursor: "pointer",
                width: "45px",
                height: "45px",
                borderRadius: "50%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                transition: "background 0.3s",
              }}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HourlyReportsList;
