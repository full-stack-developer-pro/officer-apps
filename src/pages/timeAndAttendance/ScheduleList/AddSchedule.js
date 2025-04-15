import React, { useState, useEffect } from "react";
import DataService from "../../../services/data.service";
import moment from "moment-timezone";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AddSchedule = ({ setAddClientPop }) => {
  const [selectedOption, setSelectedOption] = useState("");
  const [sites, setSites] = useState("");
  const [toFrom, setToFrom] = useState("");
  const [toTime, setToTime] = useState("");
  const [timezone, setTimezone] = useState("America/New_York");
  const [officers, setOfficers] = useState("");
  const [selectedOfficers, setSelectedOfficers] = useState("");
  const [loading, setLoading] = useState(false);
  const timezones = moment.tz.names();
  const navigate = useNavigate();

  const handleToForm = (e) => {
    const value = e.target.value;
    const formatted = moment(value).format("DD/MM/YYYY HH:mm");
    setToFrom(formatted);
  };

  const handleToTime = (e) => {
    const value = e.target.value;
    const formatted = moment(value).format("DD/MM/YYYY HH:mm");
    setToTime(formatted);
  };

  const handleTimezoneChange = (event) => {
    setTimezone(event.target.value);
  };

  const handleStatusChange = (event) => {
    setSelectedOption(event.target.value);
    siteNameFind(event.target.value);
  };

  const handleStatusChangeOfiicers = (event) => {
    setSelectedOfficers(event.target.value);
    officerNameFind(event.target.value);
  };

  const getAllSites = () => {
    DataService.getSites().then((data) => {
      setSites(data?.data?.data);
    });
  };
  const getAllOfficers = () => {
    DataService.getOfficers().then((data) => {
      setOfficers(data?.data?.data);
    });
  };

  useEffect(() => {
    getAllSites();
    getAllOfficers();
  }, []);

  const AddSchedule = (e) => {
    e.preventDefault();
    const htmlBody = `
        <p>
            Hello<br />
            We are trying to fill an open shift for: ${printedSite?.siteName || "N/A"}<br />
            From: ${toFrom || "N/A"} To: ${toTime || "N/A"} ${timezone || "N/A"}<br />
            Please contact: ${printedOfficer?.firstName || "N/A"} at 
            ${printedOfficer?.phoneNumber || "N/A"} or 
            ${printedOfficer?.emailAddress || "N/A"}
        </p>
    `;
    const data = {
      siteId: selectedOption,
      officerId: selectedOfficers,
      from: toFrom,
      to: toTime,
      timezone: timezone,
      body: htmlBody,
    };
    setLoading(true);
    DataService.Createschedule(data)
      .then(() => {
        setTimeout(() => {
          navigate("/schedule");
          window.location.reload();
          setAddClientPop(false);
        }, 3000);
        toast.success("Schedule added Successfully!");
        setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.error(resMessage);
      });
  };
  const [printedOfficer, setPrintedOfficer] = useState("");
  const [printedSite, setPrintedSite] = useState("");

  const siteNameFind = (val) => {
    const mainSite = sites?.find((item) => item?._id === val);
    setPrintedSite(mainSite);
  };
  const officerNameFind = (val) => {
    const officer = officers?.find((item) => item?._id === val);
    setPrintedOfficer(officer);
  };

  return (
    <>
      <div className="main-sec-popup ">
        <div className="inner-sec-popup" data-aos="zoom-in">
          <div className="top-bar-sec-pop-up top-bar-flex">
            <h4>Open Shift</h4>
            <i class="fas fa-times" onClick={() => setAddClientPop(false)}></i>
          </div>
          <div className="pop-up-label-sec">
            <form onSubmit={AddSchedule}>
              <div className="pt-2 pb-2 schedule-pop-shift-main-top">
                <div className="schedule-pop-shift">
                  <div className="left-side-schedule-pop-shift">
                    <label>Site:</label>
                  </div>
                  <div className="right-side-schedule-pop-shift">
                    <select
                      value={selectedOption}
                      onChange={handleStatusChange}
                      className="main-section"
                    >
                      <option value="">--All Sites--</option>
                      {sites?.length > 0 ? (
                        sites?.map((item) => {
                          return (
                            <>
                              <option value={item._id}>{item.siteName}</option>
                            </>
                          );
                        })
                      ) : (
                        <option>--No option found--</option>
                      )}
                    </select>
                  </div>
                </div>
                <div className="schedule-pop-shift">
                  <div className="left-side-schedule-pop-shift">
                    <label>From:</label>
                  </div>
                  <div className="right-side-schedule-pop-shift">
                    <input
                      type="datetime-local"
                      className="main-section"
                      onChange={handleToForm}
                    />
                  </div>
                </div>
                <div className="schedule-pop-shift">
                  <div className="left-side-schedule-pop-shift">
                    <label>To;</label>
                  </div>
                  <div className="right-side-schedule-pop-shift">
                    <input
                      type="datetime-local"
                      className="main-section"
                      onChange={handleToTime}
                    />
                  </div>
                </div>
                <div className="schedule-pop-shift">
                  <div className="left-side-schedule-pop-shift">
                    <label>Time Zone:</label>
                  </div>
                  <div className="right-side-schedule-pop-shift">
                    <select onChange={handleTimezoneChange} value={timezone}>
                      {timezones?.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="schedule-pop-shift">
                  <div className="left-side-schedule-pop-shift">
                    <label>Officers:</label>
                  </div>
                  <div className="right-side-schedule-pop-shift">
                    <select
                      value={selectedOfficers}
                      onChange={handleStatusChangeOfiicers}
                      className="main-section"
                    >
                      <option value="">--All Officers--</option>
                      {officers?.length > 0 ? (
                        officers?.map((item) => {
                          return (
                            <>
                              <option value={item?._id}>
                                {item?.firstName}
                              </option>
                            </>
                          );
                        })
                      ) : (
                        <option>--No option found--</option>
                      )}
                    </select>
                  </div>
                </div>
              </div>
              <div className="bottom-content-schedule-pop-shift">
                <p>
                  Hello
                  <br />
                  We are trying to fill an open shift for:{" "}
                  {printedSite?.siteName}
                  <br />
                  From: To: {toFrom} To {toTime} {timezone}
                  <br />
                  Please contact: {printedOfficer?.firstName} at{" "}
                  {printedOfficer?.phoneNumber} or{" "}
                  {printedOfficer?.emailAddress}
                </p>
              </div>
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up schedule-pop-bott-btn">
                  <button
                    className="filter-button padding-btn-pop"
                    type="submit"
                  >
                    <i class="far fa-check-circle"></i> Submit
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddSchedule;
