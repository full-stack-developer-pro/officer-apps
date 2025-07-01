import React, { useEffect, useState, useRef } from "react";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment-timezone";
import "react-big-calendar/lib/css/react-big-calendar.css";
import AddSchedule from "./AddSchedule";
import DataService from "../../../services/data.service";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import Loader from "../../../common/Loader";
import { toast } from "react-toastify";
const localizer = momentLocalizer(moment);

const ScheduleList = () => {
  const filterRef = useRef(null);
  const [view, setView] = useState(Views.WEEK);
  const [date, setDate] = useState();
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [activeSection, setActiveSection] = useState("site");
  const [addClientPop, setAddClientPop] = useState(false);
  const [scheduled, setScheduled] = useState([]);
  const [events, setEvents] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [sites, setSites] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState("");
  const [selectedOfficerId, setSelectedOfficerId] = useState("");
  const [dataLoading, setDataLoading] = useState(false);

  const getAllSites = async () => {
    setDataLoading(true);
    try {
      const response = await DataService.getSites();
      if (response?.data?.data) {
        setSites(response.data.data);
        setDataLoading(false);
      } else {
        toast.warn("No Sites Found.");
        setDataLoading(false);
      }
    } catch (error) {
      console.error("Error fetching sites:", error);
      setDataLoading(false);
      toast.error("Failed to load sites. Please try again.");
    }
  };

  const getAllOfficers = async () => {
    setDataLoading(true);
    try {
      const response = await DataService.getOfficers();
      if (response?.data?.data) {
        setOfficers(response.data.data);
        setDataLoading(false);
      } else {
        toast.warn("No Officers Found.");
        setDataLoading(false);
      }
    } catch (error) {
      console.error("Error fetching officers:", error);
      toast.error("Failed to load officers. Please try again.");
      setDataLoading(false);
    }
  };

  useEffect(() => {
    getAllSites();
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

  const toggleFilter = () => {
    setIsFilterVisible(!isFilterVisible);
  };

  const handleEventClick = (event) => {
    setSelectedEvent(event);
  };

  useEffect(() => {
    document.title = "Schedule";
  }, []);
  useEffect(() => {
    if (!filterRef.current) return;

    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);

  const getAllSchedule = async () => {
    setDataLoading(true);
    try {
      const response = await DataService.Getschedule();
      if (response?.data?.data) {
        setScheduled(response.data.data);
        setDataLoading(false);
      } else {
        toast.warn("No schedule data found.");
        setDataLoading(false);
      }
    } catch (error) {
      console.error("Error fetching schedule:", error);
      toast.error("Failed to load schedule. Please try again.");
      setDataLoading(false);
    }
  };
  const getAllFilterSchedule = async (siteId, officerId) => {
    setDataLoading(true);
    try {
      const response = await DataService.Getfilterschedule(siteId, officerId);
      if (response?.data?.data) {
        setScheduled(response.data.data);
        setDataLoading(false);
      } else {
        toast.warn("No schedule found.");
        setDataLoading(false);
      }
    } catch (error) {
      console.error("Error fetching filtered schedule:", error);
      toast.error("Failed to load filtered schedule. Please try again.");
      setDataLoading(false);
    }
  };

  useEffect(() => {
    getAllSchedule();
  }, []);

  useEffect(() => {
    const formattedEvents = scheduled?.flatMap((item) =>
    item.dates.map((dateItem) => {
      const rawStart = dateItem.startDateTime.replace(/Z$/, '');
      const rawEnd = dateItem.endDateTime.replace(/Z$/, '');

      const start = new Date(rawStart);
      const end = new Date(rawEnd);

      console.log("Event start:", start.toString());

      return {
        title: `Officer: ${item?.officerId?.firstName} | Site: ${item?.siteId?.siteName}`,
        start,
        end,
        allDay: false,
        resourceId: item._id,
      };
    })
  );

    setEvents(formattedEvents);
    console.log(formattedEvents);
  }, [scheduled]);

  useEffect(() => {
    if (selectedSiteId || selectedOfficerId) {
      getAllFilterSchedule(selectedSiteId, selectedOfficerId);
    }
  }, [selectedSiteId, selectedOfficerId]);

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
          <TopBar title="Schedule" toggleSidebar={toggleSidebar} />
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <div className="schedule-sec-top-bar">
                <h1>Schedule</h1>
              </div>
              <div className="top-bar-schedule-sec">
                <button
                  className="filter-button py-2"
                  onClick={() => setAddClientPop(true)}
                  style={{ background: "#EF671A", color: "#fff" }}
                >
                  New Open Shift
                </button>

                <button className="filter-btn py-2" onClick={toggleFilter}>
                  <i
                    className={` filter-icon fas fa-caret-${
                      isFilterVisible ? "up" : "down"
                    }`}
                  ></i>
                  {isFilterVisible ? " Hide Filter" : " Show Filter"}
                </button>
              </div>
            </div>
            <div
              ref={filterRef}
              className={`${
                isFilterVisible ? "" : "activated"
              } filter-main-sec`}
            >
              <div className="inner-sec-filter-sec mb-2">
                <div className="inner-sec-filter-schedule">
                  <p>Group By:</p>
                  <input
                    type="radio"
                    id="activeSite"
                    className="ms-2"
                    checked={activeSection === "site"}
                    onChange={() => setActiveSection("site")}
                  />
                  <label for="activeSite" className="ms-1">
                    Site
                  </label>

                  <input
                    type="radio"
                    id="activeOfficer"
                    className="ms-2"
                    checked={activeSection === "officer"}
                    onChange={() => setActiveSection("officer")}
                  />
                  <label for="activeOfficer" className="ms-1">
                    Officer
                  </label>
                </div>
              </div>

              <div
                className={`site-schedule-box transition-box ${
                  activeSection === "site" ? "active" : "hidden"
                }`}
              >
                <div className="inner-sec-site-schedule-box">
                  <div className="sub-inner-sec-site-schedule-box">
                    <p>Sites</p>
                  </div>
                  <table className="table table-bordered table-margin ">
                    <thead>
                      <tr>
                        <th
                          className="schedule-table-col"
                          scope="col"
                          style={{ width: "10%" }}
                        >
                          #
                        </th>
                        <th className="schedule-table-col" scope="col">
                          Site Name
                        </th>
                      </tr>
                    </thead>
                    <tbody className="schedule-table-height">
                      {sites?.length > 0 &&
                        sites?.map((siteInner, ind) => {
                          return (
                            <>
                              <tr key={ind}>
                                <td style={{ width: "10%" }}>
                                  <input
                                    type="radio"
                                    className="radio-sie-sch"
                                    name="site"
                                    id={siteInner?._id}
                                    onChange={() => {
                                      setSelectedSiteId(siteInner._id);
                                    }}
                                  />
                                </td>
                                <td
                                  className="schedule-table-col"
                                  style={{ cursor: "pointer" }}
                                >
                                  <label
                                    for={siteInner?._id}
                                    className="d-block"
                                  >
                                    {siteInner?.siteName}
                                  </label>
                                </td>
                              </tr>
                            </>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div
                className={`office-schedule-box transition-box ${
                  activeSection === "officer" ? "active" : "hidden"
                }`}
              >
                <div className="inner-sec-site-schedule-box">
                  <div className="sub-inner-sec-site-schedule-box">
                    <p>Officer</p>
                  </div>
                  <table className="table table-bordered table-margin ">
                    <thead>
                      <tr>
                        <th
                          className="schedule-table-col"
                          scope="col"
                          style={{ width: "10%" }}
                        >
                          #
                        </th>
                        <th className="schedule-table-col" scope="col">
                          Officer Name
                        </th>
                      </tr>
                    </thead>
                    <tbody className="schedule-table-height">
                      {officers?.length > 0 &&
                        officers?.map((officerInner, ind) => {
                          return (
                            <>
                              <tr key={ind}>
                                <td style={{ width: "10%" }}>
                                  <input
                                    type="radio"
                                    className="radio-sie-sch"
                                    name="officer"
                                    id={officerInner?._id}
                                    onChange={() => {
                                      setSelectedOfficerId(officerInner._id);
                                    }}
                                  />
                                </td>
                                <td
                                  className="schedule-table-col"
                                  style={{ cursor: "pointer" }}
                                >
                                  <label
                                    for={officerInner?._id}
                                    className="d-block"
                                  >
                                    {officerInner?.firstName}{" "}
                                    {officerInner?.lastName}
                                  </label>
                                </td>
                              </tr>
                            </>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
          <div className="middle-sec-home">
            <Calendar
              localizer={localizer}
              step={30}
              events={events}
              startAccessor="start"
              endAccessor="end"
              defaultView="week"
              showMultiDayTimes={true}
              defaultDate={new Date()}
              style={{ height: 500 }}
              view={view}
              date={date}
              onNavigate={(newDate) => setDate(newDate)}
              onView={(newView) => setView(newView)}
              views={["month", "week", "day", "agenda"]}
              onSelectEvent={(event) => handleEventClick(event)}
            />
          </div>
        </div>
      </div>
      {selectedEvent && (
        <div className="popupOuter">
          <div className="popupInner">
            <i
              className="fas fa-times"
              onClick={() => setSelectedEvent(null)}
            />
            <div className="popupHeader">
              <h3>Shift Details</h3>
            </div>
            <div className="popupBody py-4">
              <h5 className="text-center mb-3 fw-bold">
                {selectedEvent.title}
              </h5>
              <table className="table table-bordered mb-0">
                <tbody>
                  <tr>
                    <td>
                      {" "}
                      <h6 className="mb-0">
                        Shift Start: {moment(selectedEvent.start).format("LLL")}
                      </h6>
                    </td>
                    <td className="text-end">
                      <h6 className="mb-0">
                        Shift End: {moment(selectedEvent.end).format("LLL")}
                      </h6>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="popupFooter d-flex justify-content-end">
              <button
                className="btn btn-danger"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {addClientPop && <AddSchedule setAddClientPop={setAddClientPop} />}
    </>
  );
};

export default ScheduleList;
