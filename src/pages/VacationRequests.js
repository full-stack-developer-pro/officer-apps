import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import Sidebar from "../sections/Sidebar";
import TopBar from "../sections/TopBar";
import "../customCss/Vacation.css";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import { Autocomplete, TextField } from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import NotFound from "../images/no-data-found.jpeg";
import moment from "moment";

const VacationRequests = () => {
  const ref = useRef();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allOfficers, setAllOfficers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const status = ["All", "Pending", "Approved", "Rejected", "Withdrawn"];
  const [selectedStartDate, setSelectedStartDate] = useState(dayjs());
  const [selectedEndDate, setSelectedEndDate] = useState(dayjs());
  const [allVacations, setAllVacations] = useState([]);
  useEffect(() => {
    document.title = "Vacation Requests || Officer Apps";
    window.scrollTo(0, 0);
    getAllOfficers();
    getAllVacations();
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
  const getAllOfficers = () => {
    ref.current.continuousStart();
    setLoading(true);
    DataService.getOfficers()
      .then((data) => {
        setAllOfficers(data?.data?.data);
        ref.current.complete();
        setLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch Officers Details");
        console.error("Failed to fetch officers details", error);
        ref.current.complete();
        setLoading(false);
      });
  };
  const getAllVacations = () => {
    ref.current.continuousStart();
    setLoading(true);
    DataService.getVacationsList()
      .then((data) => {
        setAllVacations(data?.data?.data);
        ref.current.complete();
        setLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch Vacations Details");
        console.error("Failed to fetch vacations details", error);
        ref.current.complete();
        setLoading(false);
      });
  };
  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Vacation Requests"
            menu="Officers"
            toggleSidebar={toggleSidebar}
          />
          <div className="vacationSec">
            <h3 className="colorHeadThree">Vacation Requests</h3>
            <div className="row mt-3">
              <div className="col-sm-3">
                <div className="mb-4">
                  <Autocomplete
                    options={allOfficers}
                    getOptionLabel={(option) => option?.firstName}
                    value={selectedOfficer}
                    sx={{ width: "100%", background: "#fff" }}
                    onChange={(event, newValue) => {
                      setSelectedOfficer(newValue);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Officers"
                        variant="outlined"
                      />
                    )}
                  />
                </div>
              </div>
              <div className="col-sm-3">
                <div className="mb-4">
                  <Autocomplete
                    options={status}
                    getOptionLabel={(option) => option}
                    value={selectedStatus}
                    sx={{ width: "100%", background: "#fff" }}
                    onChange={(event, newValue) => {
                      setSelectedStatus(newValue);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Status"
                        variant="outlined"
                      />
                    )}
                  />
                </div>
              </div>
              <div className="col-sm-3">
                <div className="mb-4">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="From"
                      sx={{ width: "100%" }}
                      size="small"
                      value={selectedStartDate}
                      onChange={(newValue) => setSelectedStartDate(newValue)}
                      renderInput={(params) => (
                        <TextField {...params} fullWidth />
                      )}
                    />
                  </LocalizationProvider>
                </div>
              </div>
              <div className="col-sm-3">
                <div className="mb-4">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="To"
                      sx={{ width: "100%" }}
                      size="small"
                      value={selectedEndDate}
                      onChange={(newValue) => setSelectedEndDate(newValue)}
                      renderInput={(params) => (
                        <TextField {...params} fullWidth />
                      )}
                    />
                  </LocalizationProvider>
                </div>
              </div>
              <div className="col-sm-12 text-right">
                <button className="btn btn-primary me-3">Apply Filters</button>
                <button className="btn btn-danger">Clear Filters</button>
              </div>
            </div>
            <hr className="my-4" />
            <div className="row">
              <div className="col-sm-12 mb-3">
                <div className="btn btn-primary">
                  <i className="far fa-file-excel me-2" />
                  Export to Excel
                </div>
              </div>
              <div className="col-sm-12">
                {allVacations?.length > 0 ? (
                  <div className="tableScroller">
                    <table className="table table-striped">
                      <thead style={{ whiteSpace: "nowrap" }}>
                        <tr>
                          <th scope="col">Action</th>
                          <th scope="col">Date Entered</th>
                          <th scope="col">Officer</th>
                          <th scope="col">Info</th>
                          <th scope="col">From - To</th>
                          <th scope="col">Status</th>
                        </tr>
                      </thead>
                      <tbody style={{ whiteSpace: "nowrap" }}>
                        {allVacations &&
                          allVacations?.length > 0 &&
                          allVacations?.map((item, i) => (
                            <>
                              <tr key={i}>
                                <td>
                                  <div className="tIco">
                                    <i className="fas fa-pencil-alt me-2" />{" "}
                                    <i className="fas fa-trash-alt me-2" />
                                  </div>
                                </td>
                                <td>
                                  <p className="tData">
                                    {moment(item?.createdAt).format("LLL")}
                                  </p>
                                </td>
                                <td>
                                  <p className="tData">
                                    {item?.userId?.firstName || "N/A"}
                                  </p>
                                </td>
                                <td>
                                  <p className="tData">{item?.reason}</p>
                                </td>
                                <td>
                                  <p className="tData">
                                    {moment(item?.startDate).format("ll")} -{" "}
                                    {moment(item?.endDate).format("ll")}
                                  </p>
                                </td>
                                <td>
                                  <p className="tData">
                                    {item?.vacationRequestStatus}
                                  </p>
                                </td>
                              </tr>
                            </>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  !loading && (
                    <div className="text-center mt-4">
                      <img
                        src={NotFound}
                        alt="noData"
                        className="noData mb-2"
                      />
                      <p className="m-0">No Vacations Found.</p>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VacationRequests;
