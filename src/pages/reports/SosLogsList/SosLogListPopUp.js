import React, { useEffect, useState, useRef } from "react";
import logo from "../../../images/logo.png";
import DataService from "../../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import Loader from "../../../common/Loader";

const SosLogListPopUp = ({ setDailyPopUp, selectedEdit }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [btnLoading, setBtnLoading] = useState(false);
  const userID = JSON.parse(localStorage.getItem("userId"));
  const [notes, setNotes] = useState("");
  const [preLoader, setPreLoader] = useState(false);

  useEffect(() => {
    getSosById();
  }, []);

  const getSosById = () => {
    setPreLoader(true);
    DataService.getSosById(selectedEdit)
      .then((response) => {
        const responseData = response?.data?.data;
        setData(responseData);
        setPreLoader(false);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
        setPreLoader(false);
      });
  };

  const handleUpdate = () => {
    if (!notes) {
      toast.error("Please enter notes");
      return false;
    }
    setLoading(true);
    setBtnLoading(true);
    const data = {
      additionalNotes: notes,
    };
    DataService.updateSosLog(selectedEdit, data)
      .then(() => {
        toast.success("Updated successfully!");
        setLoading(false);
        setBtnLoading(false);
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnLoading(false);
        toast.error(resMessage);
      });
  };

  return (
    <>
      {preLoader && <Loader />}
      <div className="main-sec-popup">
        <div className="inner-sec-popup daily-activity-pop-width ">
          <div className="top-bar-sec-pop-up top-bar-flex border-botton-daily-report">
            <h4>Close SOS Log</h4>
            <i className="fas fa-times" onClick={() => setDailyPopUp(false)}></i>
          </div>
          <div className="main-sec-daily-report-pop">
            <div className="top-bar-flex border-botton-daily-report p-1">
              <h2 className="heading-daily-pop-up text-danger">SOS Log</h2>
              <div>
                <img src={logo} alt="logo" style={{ width: "150px" }} />
              </div>
            </div>
            <div className="sec_bar">
              <h5>Info</h5>
              <div className="inner_sec">
                <div className="innerL">
                  <p>Date Entered:</p>
                  <p>Officer:</p>
                  <p>Client:</p>
                  <p>Site:</p>
                </div>
                <div className="innerR">
                  <p>{data?.closedDate}</p>
                  <p>{data?.userId?.firstName}</p>
                  <p>{data?.clientSiteId?.clientId?.companyName}</p>
                  <p>{data?.clientSiteId?.siteName}</p>
                </div>
              </div>
            </div>
            <div className="sec_bar">
              <h5>Closing Notes</h5>
              <div className="inner_sec">
                <div className="innerL">
                  <p>Notes:</p>
                </div>
                <div className="innerR">
                  <textarea onChange={(e) => setNotes(e.target.value)} />
                  <br />
                  <button onClick={handleUpdate} disabled={btnLoading}>
                    Mark as closed
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SosLogListPopUp;
