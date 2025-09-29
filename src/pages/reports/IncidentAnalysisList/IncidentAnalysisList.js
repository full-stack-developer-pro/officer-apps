import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import { toast } from "react-toastify";
import DataService from "../../../services/data.service";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import Loader from "../../../common/Loader";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const IncidentAnalysisList = () => {
  const chartRef = useRef(null);
  const fileInputRef = useRef(null);
  const [clients, setClients] = useState([]);
  const [sites, setSites] = useState([]);
  const [incidentType, setIncidentType] = useState([]);
  const [selectedOption, setSelectedOption] = useState("Month");
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [view, setView] = useState("month");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [selectIncidentType, setSelectIncidentType] = useState("");
  const [loading, setLoading] = useState(false);
  const [preLoader, setPreLoader] = useState(false);
  const [data, setData] = useState([]);
  const [count, setCount] = useState("");
  const [openPopup, setOpenPopup] = useState(false);
  const [chartData, setChartData] = useState(null);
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
  const handleOptionChange = (event) => {
    const value = event.target.value;
    setSelectedOption(value);
    setView(value.toLowerCase());
  };

  useEffect(() => {
    getAllClients();
    getIncidentType();
  }, []);

  const getAllClients = () => {
    DataService.getClients()
      .then((data) => {
        setClients(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching clients:", error);
      });
  };
  const getSites = (id) => {
    DataService.getSitesByClientId(id)
      .then((data) => {
        setSites(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };
  const getIncidentType = () => {
    DataService.getIncidentType()
      .then((response) => {
        const types = response?.data?.data || [];
        setIncidentType(types);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };

  const handleClientChange = (event) => {
    setSelectedClient(event.target.value);
  };
  const handleSiteChange = (event) => {
    setSelectedSite(event.target.value);
  };
  const handleIncidentTypeChange = (event) => {
    const { value, checked } = event.target;
    if (checked) {
      setSelectIncidentType((prev) => [...prev, value]);
    } else {
      setSelectIncidentType((prev) => prev.filter((id) => id !== value));
    }
  };
  const handleStartDateChange = (date) => {
    if (date <= endDate) {
      setStartDate(date);
    } else {
      alert("The 'From' date cannot be later than the 'To' date.");
    }
  };

  const handleEndDateChange = (date) => {
    if (date >= startDate) {
      setEndDate(date);
    } else {
      alert("The 'To' date cannot be earlier than the 'From' date.");
    }
  };
  const getFilter = (e) => {
    e.preventDefault();
    setLoading(true);
    setPreLoader(true);
    const data = {
      clientId: selectedClient,
      clientSiteId: selectedSite,
      incidentTypeId: selectIncidentType,
    };
    if (selectedOption === "Month") {
      data.fromMonth = moment(startDate).format("MM/YYYY");
      data.toMonth = moment(endDate).format("MM/YYYY");
    } else if (selectedOption === "Year") {
      data.fromYear = moment(startDate).format("YYYY");
      data.toYear = moment(endDate).format("YYYY");
    }
    DataService.filterIncident(data)
      .then((res) => {
        setLoading(false);
        setPreLoader(false);
        if (res?.data?.incidentReports?.length > 0) {
          toast.success("Chart Created Successfully!!");
          const dataIn = processChartData(res?.data?.incidentReports);
          setChartData(dataIn);
          if (dataIn) {
            setOpenPopup(true);
          }
        } else {
          toast.error("No Data Found for Selected Options!!");
        }
        setData(res?.data?.incidentReports);
        setCount(res?.data?.incidentReports);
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
        setPreLoader(false);
      });
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "right",
      },
      title: {
        display: true,
        text: "Incidents by Year - Site: " + data?.[0]?.siteDetails?.siteName,
      },
    },
    scales: {
      y: {
        title: {
          display: true,
          text: "Number of Incidents",
        },
        ticks: {
          stepSize: 1,
        },
      },
      x: {
        title: {
          display: true,
          text: "Year",
        },
      },
    },
  };
  const handleDownload = () => {
    const chartInstance = chartRef.current;
    if (chartInstance) {
      const chartImage = chartInstance.toBase64Image();
      const link = document.createElement("a");
      link.href = chartImage;
      link.download = "chart.png";
      link.click();
    }
  };
  const processChartData = (apiData) => {
    const typeCounts = {};
    const years = [];

    apiData.forEach((incident) => {
      const year = new Date(incident.createdAt).getFullYear();
      const typeName = incident.typeDetails.typeName;
      const color = incident.typeDetails.color;

      if (!typeCounts[year]) {
        typeCounts[year] = {};
        years.push(year);
      }

      if (!typeCounts[year][typeName]) {
        typeCounts[year][typeName] = { count: 0, color: color };
      }

      typeCounts[year][typeName].count++;
    });

    years.sort((a, b) => a - b);

    const uniqueTypes = [
      ...new Set(apiData.map((incident) => incident.typeDetails.typeName)),
    ];

    const datasets = uniqueTypes.map((type) => {
      return {
        label: type,
        data: years.map((year) => typeCounts[year]?.[type]?.count || 0),
        backgroundColor: years.map(
          (year) => typeCounts[year]?.[type]?.color || "#000000"
        ),
      };
    });

    return {
      labels: years,
      datasets: datasets,
    };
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
          <TopBar title="Incident Analysis" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Incident Analysis</h1>
            </div>
            <div className="row">
              <div className="col-4">
                <div className="row mb-2">
                  <div className="col-3 text-align-end">
                    <label>Client:</label>
                  </div>
                  <div className="col-8 incident-client-select">
                    <select
                      value={selectedClient}
                      onChange={(e) => {
                        setSelectedClient(e.target.value);
                        getSites(e.target.value);
                      }}
                    >
                      <option value="" disabled>
                        --All Clients--
                      </option>
                      {clients && clients.length > 0 ? (
                        clients?.map((item) => {
                          return (
                            <>
                              <option key={item?._id} value={item?._id}>
                                {item?.companyName}
                              </option>
                            </>
                          );
                        })
                      ) : (
                        <option>--No data Found--</option>
                      )}
                    </select>
                  </div>
                </div>
                <div className="row mb-2">
                  <div className="col-3 text-align-end">
                    <label>Site:</label>
                  </div>
                  <div className="col-8 incident-client-select">
                    <select
                      value={selectedSite}
                      onChange={(e) => setSelectedSite(e.target.value)}
                      disabled={sites?.length < 1}
                    >
                      <option value="" disabled>
                        --All Sites--
                      </option>
                      {sites && sites.length > 0 ? (
                        sites?.map((item) => {
                          return (
                            <>
                              <option key={item?._id} value={item?._id}>
                                {item?.siteName}
                              </option>
                            </>
                          );
                        })
                      ) : (
                        <option>--No data Found--</option>
                      )}
                    </select>
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-3 text-align-end">
                    <label>Incident Types:</label>
                  </div>
                  <div className="col-8 incident-client-select">
                    <div className="table-responsive">
                      <table className="table table-bordered tMine">
                        <thead>
                          <tr>
                            <th>
                              <input
                                type="checkbox"
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectIncidentType(
                                      incidentType.map((item) => item._id)
                                    );
                                  } else {
                                    setSelectIncidentType([]);
                                  }
                                }}
                                checked={
                                  incidentType?.length > 0 &&
                                  selectIncidentType?.length ===
                                    incidentType?.length
                                }
                              />
                            </th>
                            <th>Incident Type</th>
                            <th>Enabled</th>
                          </tr>
                        </thead>
                        <tbody>
                          {incidentType && incidentType?.length > 0 ? (
                            incidentType?.map((item) => (
                              <tr key={item?._id}>
                                <td>
                                  <input
                                    type="checkbox"
                                    value={item?._id}
                                    onChange={handleIncidentTypeChange}
                                    checked={selectIncidentType?.includes(
                                      item?._id
                                    )}
                                  />
                                </td>
                                <td>{item?.typeName || "No Name"}</td>
                                <td>No</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="3" className="text-center">
                                No incident types found
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-3">
                <div className="row">
                  <div className="col-4 text-align-end">
                    <label>Base Date Unit:</label>
                  </div>
                  <div className="col-8">
                    <input
                      className="me-1"
                      type="radio"
                      id="Month"
                      name="timePeriod"
                      value="Month"
                      checked={selectedOption === "Month"}
                      onChange={handleOptionChange}
                    />
                    <label htmlFor="Month" className="me-1">
                      Month
                    </label>

                    <input
                      className="me-1"
                      type="radio"
                      id="Year"
                      name="timePeriod"
                      value="Year"
                      checked={selectedOption === "Year"}
                      onChange={handleOptionChange}
                    />
                    <label htmlFor="Year" className="me-1">
                      Year
                    </label>
                  </div>
                </div>

                <div className="row mb-2 mt-2">
                  <div className="col-4 text-align-end">
                    <label>From:</label>
                  </div>
                  <div className="col-8 incident-date-field">
                    <DatePicker
                      selected={startDate}
                      onChange={handleStartDateChange}
                      showMonthYearPicker={view === "month"}
                      showYearPicker={view === "year"}
                      dateFormat={view === "month" ? "MMMM yyyy" : "yyyy"}
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-4 text-align-end">
                    <label>To:</label>
                  </div>
                  <div className="col-8 incident-date-field">
                    <DatePicker
                      selected={endDate}
                      onChange={handleEndDateChange}
                      showMonthYearPicker={view === "month"}
                      showYearPicker={view === "year"}
                      dateFormat={view === "month" ? "MMMM yyyy" : "yyyy"}
                    />
                  </div>
                </div>
                {/* <div className="row">
              <div className="col-4  text-align-end">
                <label>Base Date Unit:</label>
              </div>
              <div className="col-8">
                <input
                  className="me-1"
                  type="radio"
                  id="Month"
                  name="timePeriod"
                  value="Month"
                  checked={selectedOption === "Month"}
                  onChange={handleOptionChange}
                />
                <label htmlFor="Month" className="me-1">
                  Month
                </label>

                <input
                  className="me-1"
                  type="radio"
                  id="Year"
                  name="timePeriod"
                  value="Year"
                  checked={selectedOption === "Year"}
                  onChange={handleOptionChange}
                />
                <label htmlFor="Year" className="me-1">
                  Year
                </label>
              </div>
            </div>
            <div className="row mb-2">
              <div className="col-4 text-align-end">
                <label>From:</label>
              </div>
              <div className="col-8 incident-date-field">
                <input type="date" />
              </div>
            </div>
            <div className="row">
              <div className="col-4 text-align-end">
                <label>To:</label>
              </div>
              <div className="col-8 incident-date-field">
                <input type="date" />
              </div>
            </div> */}
              </div>
              <div className="col-1"></div>
              <div className="col-3">
                <button
                  className="show-chart-btn"
                  disabled={loading}
                  onClick={getFilter}
                >
                  Show Chart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {openPopup && (
        <div className="main-sec-popup">
          <div className="inner-sec-popup daily-activity-pop-width ">
            <div className="top-bar-sec-pop-up top-bar-flex border-botton-daily-report">
              <h4>Incident Chart</h4>
              <i className="fas fa-times" onClick={() => setOpenPopup(false)}></i>
            </div>
            <div className="main-sec-daily-report-pop">
              <div className="inner-sec-daily-report-pop">
                <div className="chart-container">
                  {chartData && (
                    <>
                      <Bar ref={chartRef} data={chartData} options={options} />
                      <button
                        className="download-button"
                        onClick={handleDownload}
                      >
                        Download Image
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default IncidentAnalysisList;
