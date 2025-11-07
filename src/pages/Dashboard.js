import React, { useEffect, useState, useRef } from "react";
import Sidebar from "../sections/Sidebar";
import "../customCss/Common.css";
import "../customCss/Dashboard.css";
import TopBar from "../sections/TopBar";
import { Autocomplete, TextField } from "@mui/material";
import DataService from "../services/data.service";
import LoadingBar from "react-top-loading-bar";
import { toast } from "react-toastify";
import OfficerDuty from "../images/officerDuty.png";
import OfficerVacation from "../images/officerVacation.png";
import LateArrival from "../images/lateArrive.png";
import TourMissed from "../images/tourMissed.png";
import VacationReq from "../images/vacationReq.png";
import IncidentReport from "../images/incidentReq.svg";
import DailyReport from "../images/dar.png";
import OpenShifts from "../images/site.svg";
import { GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";
import Icon from "../images/green-icon.png";
import NoData from "../images/no-data-found.jpeg";

const Dashboard = () => {
  const ref = useRef();

  const [allClients, setAllClients] = useState([]);
  const [allSites, setAllSites] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [activeMarker, setActiveMarker] = useState(null);
  const [sitesData, setSitesData] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [refreshingIndex, setRefreshingIndex] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);

  const [statisticsData, setStatisticsData] = useState({
    onDutyOfficers: [],
    onDutyCount: 0,
    lateArrivalCount: 0,
    vacationOfficerCount: 0,
    pendingVacationRequests: 0,
    incidentReportCounts: 0,
    dailyActivityReportCounts: 0,
    openShiftCount: 0,
  });

  useEffect(() => {
    document.title = "Dashboard || Officer Apps";
    getAllClients();
    getSites();
    getStatistics();
    window.scrollTo(0, 0);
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

  const getAllClients = () => {
    ref.current.continuousStart();
    DataService.getClients()
      .then((data) => {
        setAllClients(data?.data?.data);
        ref.current.complete();
      })
      .catch((error) => {
        toast.error("Failed to fetch Client Details");
        console.error("Failed to fetch client details", error);
        ref.current.complete();
      });
  };

  const getSitesById = (id) => {
    if (id) {
      ref.current.continuousStart();
      DataService.getSitesByClientId(id)
        .then((data) => {
          setAllSites(data?.data?.data);
          ref.current.complete();
        })
        .catch((error) => {
          toast.error("Failed to fetch Site Details");
          console.error("Failed to fetch site details", error);
          ref.current.complete();
        });
    }
  };

  const getSites = () => {
    DataService.getSites()
      .then((data) => {
        setSitesData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch sites", error);
      });
  };

  const getStatistics = () => {
    ref.current.continuousStart();
    setStatsLoading(true);
    DataService.getStatistics()
      .then((res) => {
        if (res?.data?.success) {
          setStatisticsData(res?.data?.data);
        }
        ref.current.complete();
        setStatsLoading(false);
      })
      .catch((error) => {
        toast.error("Failed to fetch statistics data");
        console.error("Failed to fetch statistics", error);
        ref.current.complete();
        setStatsLoading(false);
      });
  };
  const handleBoxRefresh = (index) => {
    setRefreshingIndex(index);
    getStatistics();
    setTimeout(() => {
      setRefreshingIndex(null);
    }, 1200);
  };
  const mapStyles = {
    height: "400px",
    width: "100%",
  };

  const defaultCenter = {
    lat: 32.715736,
    lng: -117.161087,
  };

  const handleMarkerClick = (index) => {
    setActiveMarker(index);
  };

  const handleCloseClick = () => {
    setActiveMarker(null);
  };

  // 🆕 Updated count section using API data
  const countSec = [
    {
      title: "Officers on Duty",
      count: statisticsData?.onDutyCount || 0,
      img: OfficerDuty,
    },
    {
      title: "Officers on Vacation",
      count: statisticsData?.vacationOfficerCount || 0,
      img: OfficerVacation,
    },
    {
      title: "Late Arrival",
      count: statisticsData?.lateArrivalCount || 0,
      img: LateArrival,
    },
    {
      title: "Tour Missed",
      count: 0,
      img: TourMissed,
    },
    {
      title: "Vacation Request",
      count: statisticsData?.pendingVacationRequests || 0,
      img: VacationReq,
    },
    {
      title: "Incident Report",
      count: statisticsData?.incidentReportCounts || 0,
      img: IncidentReport,
    },
    {
      title: "Daily Activity Report",
      count: statisticsData?.dailyActivityReportCounts || 0,
      img: DailyReport,
    },
    {
      title: "Open Shifts",
      count: statisticsData?.openShiftCount || 0,
      img: OpenShifts,
    },
  ];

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
          <TopBar title="Dashboard" toggleSidebar={toggleSidebar} />

          {/* --- Filters --- */}
          <div className="row align-items-center py-4">
            <div className="col-sm-6">
              <h4 className="colorHeadFour m-0">Dashboard</h4>
            </div>
            <div className="col-sm-6">
              <div className="rightSelecters row align-items-center justify-content-end">
                <div className="col-sm-6 text-end">
                  <button
                    className="btn btn-primary"
                    disabled={statsLoading}
                    onClick={getStatistics}
                  >
                    <i
                      className={`fas fa-redo-alt me-2 ${
                        statsLoading ? "fa-spin" : "cursor-pointer"
                      }`}
                    />
                    Refresh
                  </button>
                </div>
                {/* <div className="col-sm-4">
                  <Autocomplete
                    options={allClients}
                    getOptionLabel={(option) => option?.companyName}
                    value={selectedClient}
                    size="small"
                    sx={{ width: "100%", background: "#fff" }}
                    onChange={(event, newValue) => {
                      setSelectedClient(newValue);
                      getSitesById(newValue?._id);
                      setSelectedSite(null);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="All Clients"
                        variant="outlined"
                      />
                    )}
                    isOptionEqualToValue={(option, value) =>
                      option?._id === value?._id
                    }
                  />
                </div>
                <div className="col-sm-4">
                  <Autocomplete
                    options={allSites}
                    getOptionLabel={(option) => option?.siteName}
                    value={selectedSite}
                    disabled={
                      !allSites || allSites?.length < 1 || !selectedClient
                    }
                    size="small"
                    sx={{ width: "100%", background: "#fff" }}
                    onChange={(event, newValue) => setSelectedSite(newValue)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="All Sites"
                        variant="outlined"
                      />
                    )}
                    isOptionEqualToValue={(option, value) =>
                      option?._id === value?._id
                    }
                  />
                </div> */}
              </div>
            </div>
          </div>

          {/* --- Count Boxes --- */}
          <div className="row align-items-stretch g-4">
            {countSec.map((countInner, index) => (
              <div className="col-lg-3 col-md-4 col-sm-12" key={index}>
                <div className="dashCountSec">
                  <div className="row align-items-center justify-content-between mb-3">
                    <div className="col-sm-6">
                      <h2 className="countText">{countInner.count}</h2>
                    </div>
                    <div className="col-sm-6 text-right">
                      <img
                        src={countInner.img}
                        alt="countIcon"
                        className="countIco"
                      />
                    </div>
                  </div>
                  <div className="row align-items-center justify-content-between">
                    <div className="col-sm-8">
                      <h5 className="colorHeadFive m-0">{countInner.title}</h5>
                      {/* <h5 className="subTitleCount m-0">
                        {countInner?.subTitle || ""}
                      </h5> */}
                    </div>
                    <div className="col-sm-4 text-right">
                      <i
                        className={`fas fa-redo-alt ${
                          refreshingIndex === index
                            ? "fa-spin"
                            : "cursor-pointer"
                        }`}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleBoxRefresh(index)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="row mt-5">
            <div className="col-sm-3">
              <h5 className="m-0 colorHeadFive">Officers on Duty</h5>
              {statisticsData?.onDutyOfficers?.length > 0 ? (
                <div className="mt-3 officerCardList">
                  {statisticsData.onDutyOfficers.map((officer, idx) => (
                    <div
                      key={idx}
                      className="officerCard p-3 mb-2 border rounded"
                    >
                      <h6 className="mb-1">
                        Officer Name: {officer.firstName} {officer.lastName}
                      </h6>
                      <p className="mb-1 small text-muted">
                        Site: {officer.siteName || "N/A"}
                      </p>
                      <p className="m-0 small text-end">
                        📍 {officer.siteAddress || "Address not available"}
                      </p>
                      <p className="m-0 small text-end">
                        📞 {officer.phoneNumber || "N/A"}
                      </p>
                      <p className="m-0 small text-end">
                        ✉️ {officer.emailAddress || "N/A"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center mt-4">
                  <img src={NoData} alt="noData" className="noData mb-2" />
                  <p className="m-0">No Officers on Duty.</p>
                </div>
              )}
            </div>

            {/* --- Map --- */}
            <div className="col-sm-9">
              <GoogleMap
                mapContainerStyle={mapStyles}
                zoom={7}
                center={defaultCenter}
                mapTypeId="hybrid"
              >
                {sitesData &&
                  sitesData.map((site, index) => (
                    <Marker
                      key={index}
                      position={{
                        lat: site?.geofenceCenter
                          ? site?.geofenceCenter?.latitude
                          : 0,
                        lng: site?.geofenceCenter
                          ? site?.geofenceCenter?.longitude
                          : 0,
                      }}
                      icon={{
                        url: Icon,
                        scaledSize:
                          window.google?.maps?.Size &&
                          new window.google.maps.Size(32, 32),
                      }}
                      onClick={() => handleMarkerClick(index)}
                    >
                      {activeMarker === index && (
                        <InfoWindow onCloseClick={handleCloseClick}>
                          <div>{site?.siteName}</div>
                        </InfoWindow>
                      )}
                    </Marker>
                  ))}
              </GoogleMap>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
