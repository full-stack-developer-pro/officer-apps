import React, { useEffect, useState, useRef } from "react";
import logo from "../../../images/logo.png";
import DataService from "../../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";

const SignInLogListPopUp = ({ setDailyPopUp, selectedEdit }) => {
  const [btnloading, setBtnloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const userID = JSON.parse(localStorage.getItem("userId"));

  useEffect(() => {
    getTemperatureLogById();
  }, []);

  const getTemperatureLogById = () => {
    DataService.getTemperatureLogById(selectedEdit)
      .then((response) => {
        const responseData = response?.data?.data;
        setData(responseData);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  return (
    <>
      <div className="main-sec-popup">
        <div className="inner-sec-popup daily-activity-pop-width ">
          <div className="top-bar-sec-pop-up top-bar-flex border-botton-daily-report">
            <h4> Sign In Details</h4>
            <i className="fas fa-times" onClick={() => setDailyPopUp(false)}></i>
          </div>
        </div>
        <div className="p-2 row">
          <div className="col-4">
            <div className="row">
              <div className="col-3"></div>
              <div className="col-9"></div>
            </div>
          </div>
          <div className="col-8">
            <div>
              <h1>dcguycgasyuc</h1>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SignInLogListPopUp;
