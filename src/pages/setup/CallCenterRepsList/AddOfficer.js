import React, { useState, useEffect } from "react";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import moment from "moment-timezone";

const AddOfficer = ({ setAddSitePopUp }) => {
  const userID = JSON.parse(localStorage.getItem("userId"));
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [employeeNumber, setEmployeeNumber] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [addressOne, setAddressOne] = useState("");
  const [addressTwo, setAddressTwo] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [btnloading, setBtnloading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    if (!firstName) {
      toast.error("First Name is required.");
      setBtnloading(false);
      return;
    }
    if (!lastName) {
      toast.error("Last Name is required.");
      setBtnloading(false);
      return;
    }

    if (!userName) {
      toast.error("User Name is required.");
      setBtnloading(false);
      return;
    }
    if (!password) {
      toast.error("Password  is required.");
      setBtnloading(false);
      return;
    }
    if (!confirmPassword) {
      toast.error("Confirm Password  is required.");
      setBtnloading(false);
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords should be matched.");
      setBtnloading(false);
      return;
    }
    const data = {
      firstName: firstName,
      lastName: lastName,
      employeeNumber: employeeNumber,
      emailAddress: emailAddress,
      phoneNumber: phoneNumber,
      address1: addressOne,
      address2: addressTwo,
      city: city,
      state: state,
      postalCode: postalCode,
      country: country,
      userName: userName,
      password: password,
      confirmPassword: confirmPassword,
      clientId: userID,
      role: "CCR",
    };

    DataService.CreateOfficer(data)
      .then(() => {
        setTimeout(() => {
          navigate("/call-center-reps");
          window.location.reload();
          setAddSitePopUp(false);
        }, 3000);
        toast.success("Call Representative added successfully!");
        setLoading(false);
        setBtnloading(false);
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnloading(false);
        toast.error(resMessage);
      });
  };


  return (
    <>
      <div className="main-sec-popup ">
        <div className="inner-sec-popup " data-aos="zoom-in">
          <div className="top-bar-sec-pop-up top-bar-flex">
            <h4>Add CCR</h4>
            <i
              className="fas fa-times"
              onClick={() => setAddSitePopUp(false)}
            ></i>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="pop-up-label-sec">
              <div className="add-ccr-sec">
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>
                      <span className="red-icon" style={{ lineHeight: "5px" }}>
                        *
                      </span>{" "}
                      First Name
                    </label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      name="userName"
                      className="main-section"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>
                      {" "}
                      <span className="red-icon" style={{ lineHeight: "5px" }}>
                        *
                      </span>{" "}
                      Last Name
                    </label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      name="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>Employee Number</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      value={employeeNumber}
                      onChange={(e) => setEmployeeNumber(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>Email Address</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="email"
                      className="main-section"
                      name="emailAddress"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>Phone Number</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="tel"
                      className="main-section"
                      name="phoneNumber"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>Address 1</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      name="address1"
                      value={addressOne}
                      onChange={(e) => setAddressOne(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>Address 2</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      name="address2"
                      value={addressTwo}
                      onChange={(e) => setAddressTwo(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>City</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      name="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>State</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      name="state"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>Postal Code</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      name="postalCode"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>County</label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      name="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>
                      <span className="red-icon" style={{ lineHeight: "5px" }}>
                        *
                      </span>{" "}
                      User Name
                    </label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="text"
                      className="main-section"
                      name="country"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>
                      <span className="red-icon" style={{ lineHeight: "5px" }}>
                        *
                      </span>{" "}
                      Password
                    </label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="password"
                      name="password"
                      className="main-section"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inner-sec-add-ccr mb-2">
                  <div className="left-side-ccr-add">
                    <label>
                      <span className="red-icon" style={{ lineHeight: "5px" }}>
                        *
                      </span>{" "}
                      Confirm Password
                    </label>
                  </div>
                  <div className="right-side-ccr-add">
                    <input
                      type="password"
                      name="confirmPassword"
                      className="main-section"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    type="submit"
                    disabled={btnloading}
                  >
                    {btnloading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      <>
                        <i className="far fa-check-circle"></i> Submit
                      </>
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setAddSitePopUp(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddOfficer;
