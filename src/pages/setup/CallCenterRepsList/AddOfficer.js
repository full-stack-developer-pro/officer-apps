import React, { useState } from "react";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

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

  const getErrorMessage = (error) => {
    return (
      (error.response &&
        error.response.data &&
        (error.response.data.message ||
          error.response.data.msg ||
          error.response.data.error ||
          (typeof error.response.data === "string" ? error.response.data : null))) ||
      error.message ||
      error.toString()
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!firstName) {
      toast.error("First Name is required.");
      return;
    }
    if (!lastName) {
      toast.error("Last Name is required.");
      return;
    }
    if (!userName) {
      toast.error("User Name is required.");
      return;
    }
    if (!password) {
      toast.error("Password is required.");
      return;
    }
    if (!confirmPassword) {
      toast.error("Confirm Password is required.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    setBtnloading(true);

    const data = {
      firstName,
      lastName,
      employeeNumber,
      emailAddress,
      phoneNumber,
      address1: addressOne,
      address2: addressTwo,
      city,
      state,
      postalCode,
      country,
      userName,
      password,
      confirmPassword,
      clientId: userID,
      role: "CCR",
    };

    DataService.CreateOfficer(data)
      .then(() => {
        toast.success("Call Center Representative added successfully!");
        setLoading(false);
        setBtnloading(false);
        setTimeout(() => {
          navigate("/call-center-reps");
          window.location.reload();
          setAddSitePopUp(false);
        }, 1200);
      })
      .catch((error) => {
        setLoading(false);
        setBtnloading(false);
        toast.error(getErrorMessage(error));
      });
  };

  return (
    <div className="main-sec-popup">
      <div className="ccr-modal-card" data-aos="zoom-in">
        <div className="ccr-modal-header">
          <h4>Add Call Center Representative</h4>
          <i
            className="fas fa-times close-icon"
            onClick={() => setAddSitePopUp(false)}
          ></i>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="ccr-modal-body">
            <div className="ccr-form-grid-2">
              <div className="ccr-form-group">
                <label className="ccr-label">
                  <span className="ccr-req-star">*</span> First Name
                </label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">
                  <span className="ccr-req-star">*</span> Last Name
                </label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">
                  <span className="ccr-req-star">*</span> User Name
                </label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="Username"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">Employee Number</label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="Employee Number"
                  value={employeeNumber}
                  onChange={(e) => setEmployeeNumber(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">Email Address</label>
                <input
                  type="email"
                  className="ccr-input"
                  placeholder="name@example.com"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">Phone Number</label>
                <input
                  type="tel"
                  className="ccr-input"
                  placeholder="Phone Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">Address 1</label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="Street Address"
                  value={addressOne}
                  onChange={(e) => setAddressOne(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">Address 2</label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="Apt, Suite, Bldg"
                  value={addressTwo}
                  onChange={(e) => setAddressTwo(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">City</label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">State</label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">Postal Code</label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="Postal Code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">Country</label>
                <input
                  type="text"
                  className="ccr-input"
                  placeholder="Country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">
                  <span className="ccr-req-star">*</span> Password
                </label>
                <input
                  type="password"
                  className="ccr-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="ccr-form-group">
                <label className="ccr-label">
                  <span className="ccr-req-star">*</span> Confirm Password
                </label>
                <input
                  type="password"
                  className="ccr-input"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="ccr-modal-footer">
            <button
              type="submit"
              className="ccr-btn-submit"
              disabled={btnloading || loading}
            >
              {btnloading || loading ? (
                <>
                  <i className="fas fa-spinner fa-spin me-1"></i> Submitting...
                </>
              ) : (
                <>
                  <i className="fas fa-check-circle"></i> Submit
                </>
              )}
            </button>
            <button
              type="button"
              className="ccr-btn-cancel"
              onClick={() => setAddSitePopUp(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddOfficer;
