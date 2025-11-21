import { useEffect, useState } from "react";
import moment from "moment-timezone";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { toast } from "react-toastify";
import DataService from "../../services/data.service";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import Loader from "../../common/Loader";
import AddSiteVisitFeedback from "./AddSiteVisitFeedback";
import Spinner from "../../sections/Spinner";
import NotFound from "../../images/no-data-found.jpeg";

const SiteVisitFeedbacksList = () => {
  const [addSiteVisitPopup, setAddSiteVisitPopup] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [siteVisitsList, setSiteVisitsList] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);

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
    document.title = "Site Visit Feedbacks";
  }, []);

  const getAllSiteVisitsList = async () => {
    setDataLoading(true);
    try {
      const response = await DataService.getSiteVisitsFeedback();
      if (response?.data?.data) {
        setSiteVisitsList(response.data.data);
        setDataLoading(false);
      } else {
        toast.warn("No site visits data found.");
        setDataLoading(false);
      }
    } catch (error) {
      console.error("Error fetching site visits:", error);
      toast.error("Failed to load site visits. Please try again.");
      setDataLoading(false);
    }
  };

  useEffect(() => {
    getAllSiteVisitsList();
  }, []);

  return (
    <>
      {dataLoading && <Loader />}
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Site Visit Feedbacks" toggleSidebar={toggleSidebar} />
          <div className="main-sec-allpage" style={{ paddingLeft: 0 }}>
            <div className="top-bar-sec-flex">
              <div className="schedule-sec-top-bar">
                <h1 className="ms-1">Site Visit Feedbacks</h1>
              </div>
              <div className="top-bar-schedule-sec">
                <button
                  className="filter-button py-2"
                  onClick={() => setAddSiteVisitPopup(true)}
                  style={{ background: "#EF671A", color: "#fff" }}
                >
                  Add New Visit
                </button>
              </div>
            </div>
          </div>
          <div className="officersSec mt-0">
            {dataLoading ? (
              <div className="text-center mt-4">
                <Spinner />
              </div>
            ) : siteVisitsList?.length > 0 ? (
              <div className="tableScroller">
                <table className="table table-striped table-bordered">
                  <thead style={{ whiteSpace: "nowrap" }}>
                    <tr>
                      <th>Client Name</th>
                      <th>Site Name</th>
                      <th>Visit Date</th>
                      <th>Visitor Name</th>
                      <th>Feedback</th>
                    </tr>
                  </thead>
                  <tbody style={{ whiteSpace: "nowrap" }}>
                    {siteVisitsList
                      ?.slice()
                      ?.reverse()
                      ?.map((item, index) => (
                        <tr key={index}>
                          <td>{item?.clientId?.companyName}</td>
                          <td>{item?.siteId?.siteName}</td>
                          <td>
                            {moment(item?.visitDate).format(
                              "MMM D, YYYY"
                            )}
                          </td>
                          <td>{item?.visitorName}</td>
                          <td>{item?.feedback}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center mt-4">
                <img src={NotFound} alt="noData" className="noData mb-2" />
                <p className="m-0">No Site Visits Found.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {addSiteVisitPopup && (
        <AddSiteVisitFeedback
          setAddSiteVisitPopup={setAddSiteVisitPopup}
          getList={getAllSiteVisitsList}
        />
      )}
    </>
  );
};

export default SiteVisitFeedbacksList;
