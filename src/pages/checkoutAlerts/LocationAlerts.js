import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import "../../customCss/ManageOfficers.css";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import NotFound from "../../images/no-data-found.jpeg";
import Spinner from "../../sections/Spinner";
import moment from "moment";

const LocationAlerts = () => {
  const ref = useRef();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Officer Location Alerts || Officer Apps";
    window.scrollTo(0, 0);
    fetchLocationAlerts();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const fetchLocationAlerts = () => {
    ref.current.continuousStart();
    setLoading(true);
    DataService.getChekoutAlerts()
      .then((res) => {
        if (res?.data?.data) {
          setAlerts(res.data.data);
        }
        ref.current.complete();
        setLoading(false);
      })
      .catch((err) => {
        toast.error("Failed to fetch location alerts");
        console.error(err);
        ref.current.complete();
        setLoading(false);
      });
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
            title="Location Alerts"
            menu="Alerts"
            toggleSidebar={toggleSidebar}
          />
          <div className="officersSec">
            <h3 className="colorHeadThree mb-3">Officer Location Alerts</h3>

            {loading ? (
              <div className="text-center mt-4">
                <Spinner />
              </div>
            ) : alerts?.length > 0 ? (
              <div className="tableScroller">
                <table className="table table-striped table-bordered">
                  <thead style={{ whiteSpace: "nowrap" }}>
                    <tr>
                      <th>Officer Name</th>
                      <th>Site</th>
                      <th>Date</th>
                      <th>Message</th>
                      <th>Distance (m)</th>
                    </tr>
                  </thead>
                  <tbody style={{ whiteSpace: "nowrap" }}>
                    {alerts?.map((item, index) => (
                      <tr key={index}>
                        <td>
                          {item?.officerId?.firstName}{" "}
                          {item?.officerId?.lastName}
                        </td>
                        <td>{item?.siteId?.siteName}</td>
                        <td>
                          {moment(item?.date).format("MMM D, YYYY, h:mm:ss A")}
                        </td>
                        <td>{item?.message}</td>
                        <td>{Math.round(item?.distanceFromSite)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center mt-4">
                <img src={NotFound} alt="noData" className="noData mb-2" />
                <p className="m-0">No Location Alerts Found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default LocationAlerts;
