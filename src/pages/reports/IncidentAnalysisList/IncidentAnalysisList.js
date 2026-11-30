import React, { useEffect, useState, useRef } from "react";
import moment from "moment";
import { toast } from "react-toastify";
import DataService from "../../../services/data.service";
import dayjs from "dayjs";
import {
  Autocomplete,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Checkbox,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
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
import "../../../customCss/IncidentAnalysis.css";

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
  const [clients, setClients] = useState([]);
  const [sites, setSites] = useState([]);
  const [incidentType, setIncidentType] = useState([]);
  const [selectedOption, setSelectedOption] = useState("Month");
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [selectIncidentType, setSelectIncidentType] = useState([]);
  const [typeSearch, setTypeSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [preLoader, setPreLoader] = useState(false);
  const [data, setData] = useState([]);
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
    setSelectedOption(event.target.value);
  };

  useEffect(() => {
    getAllClients();
    getIncidentType();
  }, []);

  const getAllClients = () => {
    DataService.getClients()
      .then((res) => {
        setClients(res?.data?.data || []);
      })
      .catch((error) => {
        console.error("Error fetching clients:", error);
      });
  };

  const getSites = (id) => {
    DataService.getSitesByClientId(id)
      .then((res) => {
        setSites(res?.data?.data || []);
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
        console.error("Error fetching incident types:", error);
      });
  };

  const handleClientChange = (clientId) => {
    setSelectedClient(clientId);
    setSelectedSite("");
    setSites([]);
    if (clientId) {
      getSites(clientId);
    }
  };

  const handleIncidentTypeToggle = (id) => {
    setSelectIncidentType((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      if (arr.includes(id)) {
        return arr.filter((item) => item !== id);
      } else {
        return [...arr, id];
      }
    });
  };

  const handleSelectAllIncidentTypes = () => {
    const allIds = incidentType.map((item) => item._id);
    const isAllSelected =
      allIds.length > 0 && allIds.every((id) => selectIncidentType?.includes(id));
    if (isAllSelected) {
      setSelectIncidentType([]);
    } else {
      setSelectIncidentType(allIds);
    }
  };

  const handleStartDateChange = (newValue) => {
    if (!newValue) return;
    const date = newValue.toDate ? newValue.toDate() : new Date(newValue);
    if (endDate && date > endDate) {
      toast.warn("The 'From' date cannot be later than the 'To' date.");
      return;
    }
    setStartDate(date);
  };

  const handleEndDateChange = (newValue) => {
    if (!newValue) return;
    const date = newValue.toDate ? newValue.toDate() : new Date(newValue);
    if (startDate && date < startDate) {
      toast.warn("The 'To' date cannot be earlier than the 'From' date.");
      return;
    }
    setEndDate(date);
  };

  const getFilter = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedClient) {
      toast.warn("Please select a Client.");
      return;
    }

    setLoading(true);
    setPreLoader(true);

    const filterData = {
      clientId: selectedClient,
      clientSiteId: selectedSite,
      incidentTypeId: selectIncidentType,
    };

    if (selectedOption === "Month") {
      filterData.fromMonth = moment(startDate).format("MM/YYYY");
      filterData.toMonth = moment(endDate).format("MM/YYYY");
    } else if (selectedOption === "Year") {
      filterData.fromYear = moment(startDate).format("YYYY");
      filterData.toYear = moment(endDate).format("YYYY");
    }

    DataService.filterIncident(filterData)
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
        setData(res?.data?.incidentReports || []);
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
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: window.innerWidth < 768 ? "bottom" : "right",
      },
      title: {
        display: true,
        text: `Incidents by ${selectedOption} ${
          data?.[0]?.siteDetails?.siteName
            ? "- Site: " + data[0].siteDetails.siteName
            : ""
        }`,
        font: { size: 15, weight: "bold" },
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
        beginAtZero: true,
      },
      x: {
        title: {
          display: true,
          text: selectedOption === "Month" ? "Month / Year" : "Year",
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
      link.download = "incident-chart.png";
      link.click();
    }
  };

  const processChartData = (apiData) => {
    const typeCounts = {};
    const periods = [];

    apiData.forEach((incident) => {
      const dateMoment = moment(incident.createdAt || incident.incidentDate);
      const periodLabel =
        selectedOption === "Month"
          ? dateMoment.format("MMM YYYY")
          : String(dateMoment.year());

      const typeName = incident.typeDetails?.typeName || "Unknown";
      const color = incident.typeDetails?.color || "#084e8a";

      if (!typeCounts[periodLabel]) {
        typeCounts[periodLabel] = {};
        periods.push(periodLabel);
      }

      if (!typeCounts[periodLabel][typeName]) {
        typeCounts[periodLabel][typeName] = { count: 0, color: color };
      }

      typeCounts[periodLabel][typeName].count++;
    });

    const uniquePeriods = [...new Set(periods)];

    const uniqueTypes = [
      ...new Set(
        apiData.map((incident) => incident.typeDetails?.typeName || "Unknown")
      ),
    ];

    const datasets = uniqueTypes.map((type) => {
      return {
        label: type,
        data: uniquePeriods.map((period) => typeCounts[period]?.[type]?.count || 0),
        backgroundColor: uniquePeriods.map(
          (period) => typeCounts[period]?.[type]?.color || "#084e8a"
        ),
      };
    });

    return {
      labels: uniquePeriods,
      datasets: datasets,
    };
  };

  const filteredIncidentTypes = incidentType.filter((item) =>
    (item?.typeName || "").toLowerCase().includes(typeSearch.toLowerCase())
  );

  const isAllSelected =
    incidentType.length > 0 &&
    incidentType.every((item) => selectIncidentType?.includes(item._id));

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
          <div className="main-sec-allpage p-3 p-md-4">
            <div className="mb-4">
              <h2
                className="fw-bold mb-1"
                style={{ color: "#0f172a", fontSize: "24px" }}
              >
                Incident Analysis
              </h2>
              <p className="text-muted mb-0" style={{ fontSize: "13.5px" }}>
                Filter and analyze incident report trends by client, site, date period, and incident types.
              </p>
            </div>

            <div className="incident-analysis-card">
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="row g-4">
                  {/* Left Column: Scope & Date Selection */}
                  <div className="col-12 col-lg-5 col-xl-5">
                    <div className="incident-section-title">
                      <i className="fas fa-building text-primary me-2"></i>
                      Scope Selection
                    </div>

                    <div className="mb-3">
                      <Autocomplete
                        size="small"
                        options={clients || []}
                        getOptionLabel={(option) => option?.companyName || ""}
                        value={
                          clients?.find((c) => c._id === selectedClient) || null
                        }
                        onChange={(e, newValue) =>
                          handleClientChange(newValue?._id || "")
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Client *"
                            placeholder="Select Client..."
                          />
                        )}
                        isOptionEqualToValue={(o, v) => o?._id === v?._id}
                        sx={{ backgroundColor: "#fff" }}
                      />
                    </div>

                    <div className="mb-4">
                      <Autocomplete
                        size="small"
                        disabled={!selectedClient || sites?.length < 1}
                        options={sites || []}
                        getOptionLabel={(option) => option?.siteName || ""}
                        value={sites?.find((s) => s._id === selectedSite) || null}
                        onChange={(e, newValue) =>
                          setSelectedSite(newValue?._id || "")
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Site"
                            placeholder={
                              !selectedClient
                                ? "Select a client first"
                                : sites?.length < 1
                                ? "No sites for this client"
                                : "All Sites / Select Site..."
                            }
                          />
                        )}
                        isOptionEqualToValue={(o, v) => o?._id === v?._id}
                        sx={{ backgroundColor: "#fff" }}
                      />
                    </div>

                    <div className="incident-section-title">
                      <i className="fas fa-calendar-alt text-primary me-2"></i>
                      Time Period
                    </div>

                    <FormControl component="fieldset" sx={{ mb: 2.5, width: "100%" }}>
                      <FormLabel
                        component="legend"
                        sx={{
                          fontSize: "12.5px",
                          fontWeight: 600,
                          color: "#475569",
                          mb: 0.5,
                        }}
                      >
                        Base Date Unit
                      </FormLabel>
                      <RadioGroup
                        row
                        value={selectedOption}
                        onChange={handleOptionChange}
                        sx={{ gap: 2 }}
                      >
                        <FormControlLabel
                          value="Month"
                          control={
                            <Radio
                              size="small"
                              sx={{
                                color: "#084e8a",
                                "&.Mui-checked": { color: "#084e8a" },
                              }}
                            />
                          }
                          label={
                            <span style={{ fontSize: "14px", fontWeight: 500 }}>
                              Month
                            </span>
                          }
                        />
                        <FormControlLabel
                          value="Year"
                          control={
                            <Radio
                              size="small"
                              sx={{
                                color: "#084e8a",
                                "&.Mui-checked": { color: "#084e8a" },
                              }}
                            />
                          }
                          label={
                            <span style={{ fontSize: "14px", fontWeight: 500 }}>
                              Year
                            </span>
                          }
                        />
                      </RadioGroup>
                    </FormControl>

                    <div className="row g-2 mb-4">
                      <div className="col-12 col-sm-6">
                        <DatePicker
                          label={selectedOption === "Month" ? "From Month" : "From Year"}
                          views={selectedOption === "Month" ? ["year", "month"] : ["year"]}
                          format={selectedOption === "Month" ? "MMMM YYYY" : "YYYY"}
                          value={startDate ? dayjs(startDate) : null}
                          onChange={handleStartDateChange}
                          slotProps={{
                            textField: {
                              size: "small",
                              fullWidth: true,
                              sx: { backgroundColor: "#fff" },
                            },
                          }}
                        />
                      </div>
                      <div className="col-12 col-sm-6">
                        <DatePicker
                          label={selectedOption === "Month" ? "To Month" : "To Year"}
                          views={selectedOption === "Month" ? ["year", "month"] : ["year"]}
                          format={selectedOption === "Month" ? "MMMM YYYY" : "YYYY"}
                          value={endDate ? dayjs(endDate) : null}
                          onChange={handleEndDateChange}
                          slotProps={{
                            textField: {
                              size: "small",
                              fullWidth: true,
                              sx: { backgroundColor: "#fff" },
                            },
                          }}
                        />
                      </div>
                    </div>

                    <Button
                      variant="contained"
                      fullWidth
                      size="large"
                      disabled={loading}
                      onClick={getFilter}
                      sx={{
                        backgroundColor: "#084e8a",
                        color: "#ffffff",
                        "&:hover": { backgroundColor: "#063c6b" },
                        textTransform: "none",
                        fontSize: "15px",
                        fontWeight: 600,
                        py: 1.2,
                        borderRadius: "8px",
                        boxShadow: "0 4px 12px rgba(8, 78, 138, 0.2)",
                        "& .MuiButton-startIcon": {
                          color: "#ffffff",
                        },
                        "& .MuiButton-startIcon i": {
                          color: "#ffffff !important",
                        },
                      }}
                      startIcon={
                        loading ? (
                          <i
                            className="fas fa-spinner fa-spin"
                            style={{ color: "#ffffff" }}
                          />
                        ) : (
                          <i
                            className="fas fa-chart-bar"
                            style={{ color: "#ffffff" }}
                          />
                        )
                      }
                    >
                      {loading ? "Generating Chart..." : "Show Chart"}
                    </Button>
                  </div>

                  {/* Right Column: Incident Types Table */}
                  <div className="col-12 col-lg-7 col-xl-7">
                    <div className="incident-section-title">
                      <i className="fas fa-tags text-primary me-2"></i>
                      Incident Types
                    </div>

                    <div className="incident-types-table-wrap">
                      <div className="incident-types-table-header">
                        <div className="d-flex align-items-center gap-2">
                          <span style={{ fontSize: "13.5px", fontWeight: 700, color: "#0f172a" }}>
                            Filter by Type
                          </span>
                          <span
                            className="badge"
                            style={{
                              backgroundColor: "#e0f2fe",
                              color: "#0369a1",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            {selectIncidentType?.length || 0} of {incidentType?.length || 0} selected
                          </span>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            style={{ fontSize: "12px", padding: "3px 10px" }}
                            onClick={handleSelectAllIncidentTypes}
                          >
                            {isAllSelected ? "Deselect All" : "Select All"}
                          </button>
                        </div>
                      </div>

                      <div className="p-2 border-bottom bg-light">
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="Search incident types..."
                          value={typeSearch}
                          onChange={(e) => setTypeSearch(e.target.value)}
                          sx={{ backgroundColor: "#fff" }}
                          InputProps={{
                            startAdornment: (
                              <i
                                className="fas fa-search text-muted me-2"
                                style={{ fontSize: "13px" }}
                              />
                            ),
                          }}
                        />
                      </div>

                      <div className="incident-types-scroll">
                        {filteredIncidentTypes && filteredIncidentTypes.length > 0 ? (
                          filteredIncidentTypes.map((item) => {
                            const isSelected = selectIncidentType?.includes(item?._id);
                            return (
                              <div
                                key={item?._id}
                                className={`incident-type-row ${
                                  isSelected ? "selected" : ""
                                }`}
                                onClick={() => handleIncidentTypeToggle(item?._id)}
                              >
                                <div className="d-flex align-items-center">
                                  <Checkbox
                                    size="small"
                                    checked={isSelected}
                                    sx={{
                                      p: 0.5,
                                      mr: 1,
                                      color: "#94a3b8",
                                      "&.Mui-checked": { color: "#084e8a" },
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={() => handleIncidentTypeToggle(item?._id)}
                                  />
                                  <span
                                    className="incident-type-dot"
                                    style={{
                                      backgroundColor: item?.color || "#084e8a",
                                    }}
                                  />
                                  <span
                                    style={{
                                      fontSize: "13.5px",
                                      fontWeight: isSelected ? 600 : 500,
                                      color: isSelected ? "#084e8a" : "#1e293b",
                                    }}
                                  >
                                    {item?.typeName || "Unnamed Type"}
                                  </span>
                                </div>
                                <div>
                                  <span
                                    className={`badge ${
                                      isSelected ? "bg-success" : "bg-light text-muted"
                                    }`}
                                    style={{
                                      fontSize: "11px",
                                      fontWeight: 600,
                                      border: isSelected
                                        ? "none"
                                        : "1px solid #cbd5e1",
                                    }}
                                  >
                                    {isSelected ? "Included" : "Excluded"}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="p-4 text-center text-muted" style={{ fontSize: "13px" }}>
                            <i className="fas fa-info-circle me-1" /> No incident types match your search.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </LocalizationProvider>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Preview Modal */}
      {openPopup && (
        <div
          className="incident-modal-overlay"
          onClick={() => setOpenPopup(false)}
        >
          <div
            className="incident-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="incident-modal-header">
              <div>
                <h4
                  className="mb-0 fw-bold"
                  style={{ color: "#0f172a", fontSize: "18px" }}
                >
                  <i className="fas fa-chart-bar text-primary me-2"></i>
                  Incident Analysis Chart
                </h4>
                <small className="text-muted">
                  {selectedOption === "Month" ? "Monthly" : "Yearly"} incident distribution
                  {selectedClient &&
                    clients?.find((c) => c._id === selectedClient) && (
                      <> &bull; {clients?.find((c) => c._id === selectedClient)?.companyName}</>
                    )}
                  {selectedSite &&
                    sites?.find((s) => s._id === selectedSite) && (
                      <> &bull; {sites?.find((s) => s._id === selectedSite)?.siteName}</>
                    )}
                </small>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setOpenPopup(false)}
                aria-label="Close"
              />
            </div>

            <div className="incident-modal-body">
              <div
                className="chart-container"
                style={{ position: "relative", minHeight: "360px", width: "100%" }}
              >
                {chartData && (
                  <Bar ref={chartRef} data={chartData} options={options} />
                )}
              </div>
            </div>

            <div className="incident-modal-footer">
              <div className="text-muted small">
                Showing {data?.length || 0} incident record(s)
              </div>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm px-3"
                  onClick={() => setOpenPopup(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm px-3"
                  onClick={handleDownload}
                  style={{ backgroundColor: "#084e8a", borderColor: "#084e8a", color: "#ffffff" }}
                >
                  <i className="fas fa-download me-1" style={{ color: "#ffffff" }}></i> Download Chart Image
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default IncidentAnalysisList;
