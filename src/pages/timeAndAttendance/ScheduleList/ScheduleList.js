import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment-timezone";
import "react-big-calendar/lib/css/react-big-calendar.css";
import AddSchedule from "./AddSchedule";
import DataService from "../../../services/data.service";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
const localizer = momentLocalizer(moment);

const ScheduleList = () => {
  const timezone = moment.tz.guess();
  const filterRef = useRef(null);
  const [data, setData] = useState({});
  const [selectedOption, setSelectedOption] = useState("");
  const [openSections, setOpenSections] = useState({ 0: true });
  const [view, setView] = useState(Views.WEEK);
  const [date, setDate] = useState();
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [activeSection, setActiveSection] = useState("site");
  const [addClientPop, setAddClientPop] = useState(false);
  const [color, SetColor] = useState("#000000");
  const [scheduled, setScheduled] = useState([]);
  const [events, setEvents] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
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
  const handleStatusChange = (event) => {
    setSelectedOption(event.target.value);
  };

  const handleToggle = (sectionIndex) => {
    setOpenSections((prevState) => ({
      ...prevState,
      [sectionIndex]: !prevState[sectionIndex],
    }));
  };

  useEffect(() => {
    document.title = "Schedule";
  }, []);
  useEffect(() => {
    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);

  const getAllSchedule = () => {
    DataService.Getschedule().then((data) => {
      setScheduled(data?.data?.data);
    });
  };

  useEffect(() => {
    getAllSchedule();
  }, []);

  useEffect(() => {
    const formattedEvents = scheduled?.flatMap((item) =>
      item.dates.map((dateItem) => {
        const startDateTime = moment(
          `${dateItem.date} ${dateItem.startTime}`,
          "DD/MM/YYYY HH:mm"
        ).toDate();
        const endDateTime = moment(
          `${dateItem.date} ${dateItem.endTime}`,
          "DD/MM/YYYY HH:mm"
        ).toDate();
        return {
          // title: `Schedule for ${item.officerId.firstName}`,
          title: `Schedule for ${item?.officerId?.firstName},\n${item?.officerId?.emailAddress},\n${item?.officerId?.phoneNumber}`,
          start: startDateTime,
          end: endDateTime,
          allDay: false,
          resourceId: item._id,
        };
      })
    );
    setEvents(formattedEvents);
  }, [scheduled]);

  return (
    <>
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
                <p>
                  Display Timezone: <b>{timezone}</b>
                </p>
              </div>
              <div className="top-bar-schedule-sec">
                <label>Show open shifts only</label>
                <input type="checkbox" />
                <button
                  className="filter-button"
                  onClick={() => setAddClientPop(true)}
                  style={{ background: "#EF671A", color: "#fff" }}
                >
                  New Open Shift
                </button>
                <button className="filter-button">Print</button>
                <button className="filter-btn" onClick={toggleFilter}>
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
              <div className="inner-sec-filter-sec">
                <div className="inner-sec-filter-schedule">
                  <p>Group By:</p>
                  <label className="label-filed-schedule">
                    <input
                      type="radio"
                      checked={activeSection === "site"}
                      onChange={() => setActiveSection("site")}
                    />
                    <label>Site</label>
                  </label>
                  <label className="label-filed-schedule">
                    <input
                      type="radio"
                      checked={activeSection === "officer"}
                      onChange={() => setActiveSection("officer")}
                    />
                    <label>Officer</label>
                  </label>
                </div>
              </div>
              {activeSection === "site" && (
                <div className="site-schedule-box">
                  <div className="inner-sec-site-schedule-box">
                    <div className="sub-inner-sec-site-schedule-box">
                      <p>Sites</p>
                    </div>
                    <table className="table table-bordered table-margin ">
                      <thead>
                        <tr>
                          <th scope="col">
                            {" "}
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />{" "}
                          </th>
                          <th className="schedule-table-col" scope="col">
                            Client
                          </th>
                          <th className="schedule-table-col" scope="col">
                            Site
                          </th>
                          <th className="schedule-table-col" scope="col">
                            Color
                          </th>
                        </tr>
                      </thead>
                      <tbody className="schedule-table-height">
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input
                              type="color"
                              className="color-picker-sch"
                              value={color}
                              onChange={(e) => SetColor(e.target.value)}
                            />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {activeSection === "officer" && (
                <div className="office-schedule-box">
                  <div className="inner-sec-site-schedule-box">
                    <div className="sub-inner-sec-site-schedule-box">
                      <p>Officer</p>
                    </div>
                    <table className="table table-bordered table-margin ">
                      <thead>
                        <tr>
                          <th scope="col"></th>
                          <th className="schedule-table-col" scope="col">
                            Client
                          </th>
                          <th className="schedule-table-col" scope="col">
                            Site
                          </th>
                          <th className="schedule-table-col" scope="col">
                            Color
                          </th>
                        </tr>
                      </thead>
                      <tbody className="schedule-table-height">
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input
                              type="checkbox"
                              className="checkbox-sie-sch"
                            />
                          </td>
                          <td className="schedule-table-col">fgr</td>
                          <td className="schedule-table-col">asdcsa</td>
                          <td className="schedule-table-col">
                            <input type="color" className="color-picker-sch" />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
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
              defaultDate={new Date(2024, 7, 24)}
              style={{ height: 500 }}
              view={view}
              date={date}
              onNavigate={(newDate) => setDate(newDate)}
              onView={(newView) => setView(newView)}
              views={["month", "week", "day", "agenda"]}
            />
          </div>
        </div>
      </div>

      {addClientPop && <AddSchedule setAddClientPop={setAddClientPop} />}
    </>
  );
};

export default ScheduleList;
