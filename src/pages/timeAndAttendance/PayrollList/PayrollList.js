import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../../services/data.service";
import { useOfficerContext } from "../../../context/OfficerContext";
import { toast } from "react-toastify";
import Loader from "../../../common/Loader";
import moment from "moment";
import axios from "axios";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";

const PayrollList = () => {
  const filterRef = useRef(null);
  const [data, setData] = useState({});
  const [selectedOption, setSelectedOption] = useState("");
  const [officers, setOfficers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectedEnterTo] = useState("");
  const [preLoader, setPreLoader] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState([]);
  const [singlePopup, setSinglePopup] = useState(false);
  const [singlePay, setSinglePay] = useState([]);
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

  const handleStatusChange = (event) => {
    setSelectedOption(event.target.value);
  };
  const { officers: cachedOfficers, fetchOfficers } = useOfficerContext();

  useEffect(() => {
    if (cachedOfficers && cachedOfficers.length > 0) {
      setOfficers(cachedOfficers);
    }
  }, [cachedOfficers]);

  const getOfficers = () => {
    fetchOfficers().then((data) => {
      if (data && data.length > 0) {
        setOfficers(data);
      }
    });
  };
  const handleCheckboxChange = (id) => {
    if (id === "all") {
      setSelectedIds((prevSelectedIds) =>
        prevSelectedIds.length === officers?.length
          ? []
          : officers?.map((item) => item._id)
      );
    } else {
      setSelectedIds((prevSelectedIds) =>
        prevSelectedIds.includes(id)
          ? prevSelectedIds.filter((selectedId) => selectedId !== id)
          : [...prevSelectedIds, id]
      );
    }
  };
  const getSinglePayroll = async (id) => {
    setPreLoader(true);
    await DataService.singlePayroll(id)
      .then((data) => {
        setSinglePay(data?.data?.data?.[0]);
        setSinglePopup(true);
        setPreLoader(false);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
        setPreLoader(false);
      });
  };
  useEffect(() => {
    getOfficers();
  }, []);
  const getFilter = (e) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    setPreLoader(true);
    const data = {
      startDate: selectedEnterFrom,
      endDate: selectedEnterTo,
      userIds: selectedIds,
    };
    DataService.payrollFilter(data)
      .then((res) => {
        setLoading(false);
        setBtnloading(false);
        setPreLoader(false);
        if (res?.data?.data?.length > 0) {
          toast.success("Data Fetched Successfully!!");
        } else {
          toast.error("No Data Found for Selected Options!!");
        }
        setData(res?.data?.data);
        setCount(res?.data?.data?.length);
      })
      .catch((error) => {
        setLoading(false);
        setPreLoader(false);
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
  const DownloadReports = async () => {
    setPreLoader(true);
    const ids = data?.map((item) => item?.userId);
    const payload = {
      startDate: selectedEnterFrom,
      endDate: selectedEnterTo,
      userIds: ids,
    };
    try {
      const response = await axios({
        url: "https://officer-reports-backend-6o1u.onrender.com/api/clockInOut/filtered-download",
        method: "POST",
        responseType: "blob",
        data: payload,
      });
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Payroll_Report.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setPreLoader(false);
    } catch (error) {
      console.error("Error downloading file:", error);
      alert("An error occurred while downloading the file.");
      setPreLoader(false);
    }
  };

  return (
    <>
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Payroll" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Payroll</h1>
            </div>

            <div className="inner-sec-filter-sec">
              <div className="left-side-filter-sec">
                <div className="left-side-inner-filter">
                  <div className="label-filter-sec">
                    <label> Entered From: </label>
                  </div>
                  <div className="select-filter-sec">
                    <input
                      value={selectedEnterFrom}
                      type="date"
                      onChange={(e) => setSelectedEnterFrom(e.target.value)}
                      className="main-section"
                    />
                  </div>
                </div>
                <div className="left-side-inner-filter">
                  <div className="label-filter-sec">
                    <label> Entered To: </label>
                  </div>
                  <div className="select-filter-sec">
                    <input
                      value={selectedEnterTo}
                      type="date"
                      onChange={(e) => setSelectedEnterTo(e.target.value)}
                      className="main-section"
                    />
                  </div>
                </div>
              </div>
              <div className="left-side-filter-sec">
                <div className="payroll-list-sec-top-bar">
                  <button
                    className="filter-button"
                    onClick={getFilter}
                    disabled={preLoader}
                  >
                    Get Data
                  </button>
                </div>
              </div>
              <div className="left-side-filter-sec">
                <div className="left-side-inner-filter">
                  <div className="top-bar-right-payroll-sec">
                    <p className="top-para-payroll">Important Indicators:</p>
                    <div className="inner-right-payroll-sec">
                      <i className="fas fa-square red-icon"></i>
                      <p>
                        <b>Red Indicator:</b> Total Hours value contains at
                        least one Clock In / Out record with over 24 Hours.
                        <b>
                          Record(s) should be manually adjusted before exporting
                          to your payroll system!
                        </b>
                      </p>
                    </div>
                    <div className="inner-right-payroll-sec">
                      <i className="fas fa-square yellow-icon"></i>
                      <p>
                        <b>Yellow Indicator:</b> Total Hours value contains at
                        least one Clock In / Out record with over 12 Hours.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="middle-sec-payroll">
              <div className="inner-sec-middle-payroll">
                <div className="left-side-inner-middle-payroll">
                  <div className="inner-left-middle-payroll">
                    <div className="top-bar-inner-left-middle-payroll">
                      <b>
                        <p>Officers</p>
                      </b>
                    </div>
                    <div>
                      <table className="table table-bordered table-margin">
                        <thead>
                          <tr className="background-color-row">
                            <th className="first-col-daily" scope="col">
                              <input
                                type="checkbox"
                                onChange={() => handleCheckboxChange("all")}
                                checked={
                                  selectedIds?.length === officers?.length &&
                                  officers?.length > 0
                                }
                              />
                            </th>
                            <th scope="col">Last Name</th>
                            <th scope="col">First Name</th>
                            <th scope="col">User Name</th>
                            <th scope="col">Employee Number</th>
                          </tr>
                        </thead>
                        <tbody>
                          {officers && officers.length > 0 ? (
                            officers.map((item) => {
                              return (
                                <>
                                  <tr>
                                    <td>
                                      <input
                                        type="checkbox"
                                        className="main_checkbox"
                                        onChange={() =>
                                          handleCheckboxChange(item?._id)
                                        }
                                        checked={selectedIds.includes(
                                          item?._id
                                        )}
                                      />
                                    </td>
                                    <td>{item?.lastName}</td>
                                    <td>{item?.firstName}</td>
                                    <td>{item?.userName}</td>
                                    <td>{item?.employeeNumber}</td>
                                  </tr>
                                </>
                              );
                            })
                          ) : (
                            <option>--No data Found--</option>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                {data?.length > 0 && (
                  <div className="right-side-inner-middle-payroll">
                    <div className="inner-left-middle-payroll">
                      <div
                        className="top-bar-inner-left-middle-payroll"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <b>
                          <p>Hour Summary</p>
                        </b>
                        <button
                          className="filter-button"
                          onClick={DownloadReports}
                        >
                          Excel Download
                        </button>
                      </div>
                    </div>
                    <table className="table table-bordered table-margin">
                      <thead>
                        <tr className="background-color-row">
                          <th scope="col">Name</th>
                          <th scope="col">User Name</th>
                          <th scope="col">Employee Number</th>
                          <th scope="col">Regular</th>
                          <th scope="col">Overtime</th>
                          <th scope="col">Overtime2</th>
                          <th scope="col">Total</th>
                          <th scope="col"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {data && data?.length > 0 ? (
                          data?.map((item) => {
                            return (
                              <>
                                <tr>
                                  <td>
                                    {item?.lastName}, {item?.firstName}
                                  </td>
                                  <td>{item?.userName}</td>
                                  <td>{item?.employeeNumber}</td>
                                  <td>{item?.totalHours}</td>
                                  <td>{item?.overTime}</td>
                                  <td>{item?.overTime2}</td>
                                  <td>{item?.totalHours}</td>
                                  <td>
                                    <button
                                      className="filter-button"
                                      onClick={() => {
                                        getSinglePayroll(item?.userId);
                                      }}
                                    >
                                      Details
                                    </button>
                                  </td>
                                </tr>
                              </>
                            );
                          })
                        ) : (
                          <option>--No data Found--</option>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {!preLoader ? (
        singlePopup && (
          <div className="singleDetailsOuter">
            <div className="singleDetailsInner">
              <div className="payHead">
                <h5>Details</h5>
                <i
                  className="fas fa-times"
                  onClick={() => {
                    setSinglePopup(false);
                    setSinglePay([]);
                  }}
                ></i>
              </div>
              <div className="payFlex">
                <div className="payInner">
                  <dl>
                    <dt>Officer:</dt>
                    <dd>
                      {singlePay?.firstName}, {singlePay?.lastName}
                    </dd>
                  </dl>
                  <dl>
                    <dt>User Name:</dt>
                    <dd>{singlePay?.userName}</dd>
                  </dl>
                  <dl>
                    <dt>Employee Number:</dt>
                    <dd>{singlePay?.employeeNumber}</dd>
                  </dl>
                </div>
                <div className="payInner">
                  <dl>
                    <dt>Overtime Paid Weekly:</dt>
                    <dd>{singlePay?.overtimePaidWeekly ? "Yes" : "No"}</dd>
                  </dl>
                  <dl>
                    <dt>Overtime Paid Daily:</dt>
                    <dd>{singlePay?.overtimePaidDaily ? "Yes" : "No"}</dd>
                  </dl>
                  <dl>
                    <dt>Overtime2 Paid Daily:</dt>
                    <dd>{singlePay?.overtime2PaidDaily ? "Yes" : "No"}</dd>
                  </dl>
                  <dl>
                    <dt>7th Consecutive Day Overtime Rule:</dt>
                    <dd>{singlePay?.apply7ConsecDayRule ? "Yes" : "No"}</dd>
                  </dl>
                </div>
                <div className="payInner">
                  <dl>
                    <dt>Regular Pay Rate:</dt>
                    <dd>
                      {singlePay?.payRate ? singlePay?.payRate : "Unspecified"}
                    </dd>
                  </dl>
                  <dl>
                    <dt>Overtime Pay Rate:</dt>
                    <dd>
                      {singlePay?.payRateOvertime
                        ? singlePay?.payRateOvertime
                        : "Unspecified"}
                    </dd>
                  </dl>
                  <dl>
                    <dt>Overtime2 Pay Rate:</dt>
                    <dd>
                      {singlePay?.payRateOvertime2
                        ? singlePay?.payRateOvertime2
                        : "Unspecified"}
                    </dd>
                  </dl>
                </div>
              </div>
              <div style={{ padding: "0px 20px 20px 20px", maxHeight: '400px',overflowY: 'scroll' }}>
                <table
                  className="table table-bordered table-margin"
                  style={{ border: "1px solid #dbdbde" }}
                >
                  <thead>
                    <tr className="background-color-row">
                      <th scope="col">Date</th>
                      <th scope="col">Day of Week</th>
                      <th scope="col">Regular</th>
                      <th scope="col">Overtime</th>
                      <th scope="col">Overtime2</th>
                      <th scope="col">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {singlePay?.attendanceData &&
                    singlePay?.attendanceData?.length > 0 ? (
                      singlePay?.attendanceData?.map((item) => {
                        return (
                          <>
                            <tr>
                              <td>
                                {moment(item?.inDateLocal).format(
                                  "MMM D, YYYY, h:mm:ss A"
                                )}{" "}
                              </td>
                              <td>{item?.day}</td>
                              <td>{item?.hoursBetween}</td>
                              <td>{item?.overTime}</td>
                              <td>{item?.overTime2}</td>
                              <td>{item?.hoursBetween}</td>
                            </tr>
                          </>
                        );
                      })
                    ) : (
                      <option>--No data Found--</option>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      ) : (
        <Loader />
      )}
    </>
  );
};

export default PayrollList;
