import React, { useEffect, useState, useRef } from "react";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import { Switch, FormControlLabel, Box, Typography } from "@mui/material";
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
  const [checked, setChecked] = useState(false);

  const handleChange = (event) => {
    setChecked(event.target.checked);
  };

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
    const schedule = scheduled?.find((s) => s?._id === event?.resourceId);
    setSelectedEvent({ ...event, schedule });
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
        const rawStart = dateItem.startDateTime.replace(/Z$/, "");
        const rawEnd = dateItem.endDateTime.replace(/Z$/, "");

        const start = new Date(rawStart);
        const end = new Date(rawEnd);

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
                isFilterVisible ? "activated" : ""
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
                  <div style={{ maxHeight: "300px", overflowY: "scroll" }}>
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
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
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
                  <div style={{ maxHeight: "300px", overflowY: "scroll" }}>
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
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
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
              onClick={() => {
                setSelectedEvent(null);
                setChecked(false);
              }}
            />
            <div className="popupHeader">
              <h3>SECURITY BASE GROUP, INC. WORK SCHEDULE</h3>
            </div>
            <h5 className="ms-lg-2 mt-4 mb-2 ms-0">Client Details:</h5>
            <div className="popClientFlex">
              <div className="popClientInner">
                <h4>
                  <strong>Name: </strong>
                  <span>
                    {selectedEvent.schedule?.siteId?.clientId?.companyName}
                  </span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>Address: </strong>
                  <span>{selectedEvent.schedule?.siteId?.address1}</span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>Phone #: </strong>
                  <span>
                    {selectedEvent.schedule?.siteId?.clientId?.phoneNumber}
                  </span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>City: </strong>
                  <span>{selectedEvent.schedule?.siteId?.city}</span>
                  <strong>Zip: </strong>
                  <span>{selectedEvent.schedule?.siteId?.postalCode}</span>
                </h4>
              </div>
            </div>
            <h5 className="ms-lg-2 mt-4 mb-2 ms-0">Officer Details:</h5>
            <div className="popClientFlex">
              <div className="popClientInner">
                <h4>
                  <strong>Name: </strong>
                  <span>{selectedEvent.schedule?.officerId?.firstName}</span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>Address: </strong>
                  <span>{selectedEvent.schedule?.officerId?.address1}</span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>Phone #: </strong>
                  <span>{selectedEvent.schedule?.officerId?.phoneNumber}</span>
                </h4>
              </div>
              <div className="popClientInner">
                <h4>
                  <strong>City: </strong>
                  <span>{selectedEvent.schedule?.officerId?.emailAddress}</span>
                </h4>
              </div>
            </div>

            <div className="popTable">
              <Box
                display="flex"
                alignItems="center"
                justifyContent="end"
                gap={1}
              >
                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: !checked ? "bold" : "normal",
                    color: !checked ? "primary.main" : "text.secondary",
                    fontSize: 14,
                  }}
                >
                  Single Day
                </Typography>
                <Switch
                  checked={checked}
                  onChange={handleChange}
                  inputProps={{ "aria-label": "slot switch" }}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: "#fff",
                      transform: "translateX(20px)",
                    },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      backgroundColor: "#1976d2",
                    },
                    "& .MuiSwitch-thumb": {
                      boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
                    },
                    "& .MuiSwitch-track": {
                      borderRadius: 20,
                    },
                  }}
                />

                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: checked ? "bold" : "normal",
                    color: checked ? "primary.main" : "text.secondary",
                    fontSize: 14,
                  }}
                >
                  Full Week
                </Typography>
              </Box>
              {checked && (
                <table className="table table-bordered mb-0">
                  <thead>
                    <tr>
                      <th>Officer</th>
                      <th>Monday</th>
                      <th>Tuesday</th>
                      <th>Wednesday</th>
                      <th>Thursday</th>
                      <th>Friday</th>
                      <th>Saturday</th>
                      <th>Sunday</th>
                      <th>Total Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{selectedEvent.schedule?.officerId?.firstName}</td>
                      {[
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                        "Saturday",
                        "Sunday",
                      ].map((day) => {
                        const dayData = selectedEvent.schedule?.dates?.find(
                          (d) => d.day === day
                        );
                        if (dayData) {
                          return (
                            <td key={day}>
                              <p>
                                {moment(
                                  dayData.startDateTime.replace(/Z$/, "")
                                ).format("h:mm A")}
                              </p>
                              <p>
                                {moment(
                                  dayData.endDateTime.replace(/Z$/, "")
                                ).format("h:mm A")}
                              </p>
                            </td>
                          );
                        }
                        return <td key={day}>-</td>;
                      })}
                      <td>
                        {selectedEvent.schedule?.dates
                          ?.reduce((acc, d) => {
                            const diff = moment(d.endDateTime).diff(
                              moment(d.startDateTime),
                              "hours",
                              true
                            );
                            return acc + diff;
                          }, 0)
                          .toFixed(1)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              {!checked && (
                <table className="table table-bordered mb-0">
                  <thead>
                    <tr>
                      <th>Officer</th>
                      <th>Monday</th>
                      <th>Tuesday</th>
                      <th>Wednesday</th>
                      <th>Thursday</th>
                      <th>Friday</th>
                      <th>Saturday</th>
                      <th>Sunday</th>
                      <th>Total Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{selectedEvent.schedule?.officerId?.firstName}</td>
                      {[
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                        "Saturday",
                        "Sunday",
                      ].map((day) => {
                        const dayData = selectedEvent.schedule?.dates?.find(
                          (d) =>
                            d.day === day &&
                            moment(d.startDateTime).isSame(
                              selectedEvent.start,
                              "day"
                            )
                        );
                        if (dayData) {
                          return (
                            <td key={day}>
                              <p>
                                {moment(
                                  dayData.startDateTime.replace(/Z$/, "")
                                ).format("h:mm A")}
                              </p>
                              <p>
                                {moment(
                                  dayData.endDateTime.replace(/Z$/, "")
                                ).format("h:mm A")}
                              </p>
                            </td>
                          );
                        }
                        return <td key={day}>-</td>;
                      })}
                      <td>
                        {moment(selectedEvent.end)
                          .diff(moment(selectedEvent.start), "hours", true)
                          .toFixed(1)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>

            <div className="popupFooter d-flex justify-content-end">
              <button
                className="btn btn-danger"
                onClick={() => {
                  setSelectedEvent(null);
                  setChecked(false);
                }}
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
