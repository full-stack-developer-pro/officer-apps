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
  const [selectedEvent, setSelectedEvent] = useState(null);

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

  const handleEventClick = (event) => {
    setSelectedEvent(event); // store clicked event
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

  const getAllSchedule = () => {
    DataService.Getschedule().then((data) => {
      setScheduled(data?.data?.data);
    });
  };

  useEffect(() => {
    getAllSchedule();
  }, []);

  useEffect(() => {
    // const formattedEvents = scheduled?.flatMap((item) =>
    //   item.dates.map((dateItem) => {
    //     const startDateTime = moment(
    //       `${dateItem.date} ${dateItem.startTime}`,
    //       "DD/MM/YYYY HH:mm"
    //     ).toDate();
    //     const endDateTime = moment(
    //       `${dateItem.date} ${dateItem.endTime}`,
    //       "DD/MM/YYYY HH:mm"
    //     ).toDate();
    //     return {

    //       title: `Schedule for ${item?.officerId?.firstName},\n${item?.officerId?.emailAddress},\n${item?.officerId?.phoneNumber}`,
    //       start: startDateTime,
    //       end: endDateTime,
    //       allDay: false,
    //       resourceId: item._id,
    //     };
    //   })
    // );
const formattedEvents = scheduled.flatMap((item) =>
  item.dates.map((dateItem) => {
    // Step 1: Parse base date
    const baseDate = moment(dateItem.date);

    // Step 2: Combine with start time
    const start = moment(
      `${baseDate.format("YYYY-MM-DD")} ${dateItem.startTime}`,
      "YYYY-MM-DD hh:mm A"
    );

    // Step 3: Combine with end time
    let end = moment(
      `${baseDate.format("YYYY-MM-DD")} ${dateItem.endTime}`,
      "YYYY-MM-DD hh:mm A"
    );

    // Step 4: If end is earlier than start, it means shift ends next day
    if (end.isSameOrBefore(start)) {
      end.add(1, "day");
    }

    return {
      title: `Officer: ${item?.officerId?.firstName} | Site: ${item?.siteId?.siteName}`,
      start: start.toDate(),
      end: end.toDate(),
      allDay: false,
      resourceId: item._id,
    };
  })
);

setEvents(formattedEvents);
console.log(formattedEvents)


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
            {/* <div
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
            </div> */}
          </div>
          <div className="middle-sec-home">
            <Calendar
              localizer={localizer}
              step={30}
              events={events}
              startAccessor="start"
              endAccessor="end"
              defaultView="week"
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
              <button className="btn btn-danger">Close</button>
            </div>
          </div>
        </div>
      )}

      {addClientPop && <AddSchedule setAddClientPop={setAddClientPop} />}
    </>
  );
};

export default ScheduleList;
