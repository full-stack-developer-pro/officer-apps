import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../services/data.service";
import { toast } from "react-toastify";
import icon from "../../images/excel.png";
import axios from "axios";
import Loader from "../../common/Loader";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";

const SiteActivityList = () => {
  const filterRef = useRef(null);
  const [clients, setClients] = useState([]);
  const [sites, setSites] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedSite, setSelectedSite] = useState("");
  const [officerData, setOfficerData] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [openSections, setOpenSections] = useState({ 0: true });
  const [selectedEnterFrom, setSelectedEnterFrom] = useState("");
  const [selectedEnterTo, setSelectedEnterTo] = useState("");
  const [isFilterVisible, setIsFilterVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [preLoader, setPreLoader] = useState(false);
  const [data, setData] = useState([]);
  const [count, setCount] = useState("");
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

  const toggleFilter = () => {
    setIsFilterVisible(!isFilterVisible);
  };
  const handleToggle = (sectionIndex) => {
    setOpenSections((prevState) => ({
      ...prevState,
      [sectionIndex]: !prevState[sectionIndex],
    }));
  };

  const handleExpandAll = () => {
    const updatedSections = {};
    data.forEach((_, index) => {
      updatedSections[index] = true;
    });
    setOpenSections(updatedSections);
  };

  const handleCollapseAll = () => {
    const updatedSections = {};
    data.forEach((_, index) => {
      updatedSections[index] = false;
    });
    setOpenSections(updatedSections);
  };

  useEffect(() => {
    document.title = "Dashboard";
  }, []);

  const handleChange = (event) => {
    setSelectedOfficer(event.target.value);
  };
  const handleChangeClient = (event) => {
    setSelectedClient(event.target.value);
  };
  const handleChangeSite = (event) => {
    setSelectedSite(event.target.value);
  };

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
  const getOfficers = () => {
    DataService.getOfficers({ dropdown: true })
      .then((data) => {
        setOfficerData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };
  useEffect(() => {
    if (isFilterVisible) {
      const scrollHeight = filterRef.current.scrollHeight;
      filterRef.current.style.height = `${scrollHeight}px`;
    } else {
      filterRef.current.style.height = "0px";
    }
  }, [isFilterVisible]);
  const getFilter = () => {
    setLoading(true);
    setPreLoader(true);
    const data = {
      clientId: selectedClient,
      clientSiteId: selectedSite,
      userId: selectedOfficer,
      fromDate: selectedEnterFrom,
      toDate: selectedEnterTo,
    };
    DataService.siteActivityFilter(data)
      .then((res) => {
        setLoading(false);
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
        toast.error(resMessage);
      });
  };
  useEffect(() => {
    getFilter();
    getAllClients();
    getOfficers();
  }, []);
  const DownloadReportsXl = async () => {
    setPreLoader(true);
    try {
      const response = await axios({
        url: "https://officer-reports-backend-6o1u.onrender.com/api/admin/download-activity-reports",
        method: "POST",
        responseType: "blob",
      });
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Site_Activity_Summary.xlsx");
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
          <TopBar title="Site Activity Summary" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Site Activity</h1>
              <button className="filter-btn" onClick={toggleFilter}>
                <i
                  className={` filter-icon fas fa-caret-${
                    isFilterVisible ? "up" : "down"
                  }`}
                ></i>
                {isFilterVisible ? " Hide Filter" : " Show Filter"}
              </button>
            </div>
            <div
              ref={filterRef}
              className={`${
                isFilterVisible ? "" : "activated"
              } filter-main-sec`}
            >
              <div className="inner-sec-filter-sec">
                <div className="left-side-filter-sec">
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> Officer </label>
                    </div>
                    <div className="select-filter-sec">
                      <select
                        onChange={(e) => setSelectedOfficer(e.target.value)}
                        value={selectedOfficer}
                      >
                        <option value="" disabled>
                          --All Officers--
                        </option>
                        {officerData && officerData.length > 0 ? (
                          officerData.map((item) => {
                            return (
                              <>
                                <option key={item?._id} value={item?._id}>
                                  {item?.firstName}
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
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> Client </label>
                    </div>
                    <div className="select-filter-sec">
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
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> Site </label>
                    </div>
                    <div className="select-filter-sec">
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
                </div>
                <div className="left-side-filter-sec">
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> From: </label>
                    </div>
                    <div className="select-filter-sec">
                      <input
                        type="date"
                        value={selectedEnterFrom}
                        onChange={(e) => setSelectedEnterFrom(e.target.value)}
                        className="main-section"
                      />
                    </div>
                  </div>
                  <div className="left-side-inner-filter">
                    <div className="label-filter-sec">
                      <label> To: </label>
                    </div>
                    <div className="select-filter-sec">
                      <input
                        type="date"
                        value={selectedEnterTo}
                        onChange={(e) => setSelectedEnterTo(e.target.value)}
                        className="main-section"
                      />
                    </div>
                  </div>
                </div>
                <div className="left-side-filter-sec">
                  <div className="left-side-inner-filter">
                    <button
                      className="filter-button"
                      onClick={getFilter}
                      disabled={preLoader}
                    >
                      {" "}
                      Apply Filter
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="middle-sec-home">
            <div className="inner-sec-middle-home">
              <button
                className="filter-button"
                onClick={DownloadReportsXl}
                disabled={preLoader}
              >
                <img src={icon} alt="icon" className="me-1" />
                Export
              </button>
              <button className="filter-button" onClick={handleExpandAll}>
                Expand All
              </button>
              <button className="filter-button" onClick={handleCollapseAll}>
                Collapse All
              </button>
            </div>
            <table className="table table-bordered table-margin">
              <thead>
                <tr>
                  <th className="first-col-tabel" scope="col"></th>
                  <th className="second-col-tabel" scope="col">
                    Client
                  </th>
                  <th className="second-col-tabel" scope="col">
                    Site
                  </th>
                  <th className="second-col-tabel" scope="col">
                    Activity
                  </th>
                  <th className="second-col-tabel" scope="col">
                    Count
                  </th>
                  <th className="Last-col-tabel" scope="col"></th>
                </tr>
              </thead>
            </table>

            <div className="fome-scroll-bar">
              {!preLoader ? (
                data &&
                data?.length > 0 &&
                data?.map((section, sectionIndex) => (
                  <div key={sectionIndex}>
                    <div
                      className="tabel-body-top-sec"
                      onClick={() => handleToggle(sectionIndex)}
                    >
                      <div className="inner-sec-body-top-sec">
                        <i
                          className={`fas ${
                            openSections[sectionIndex]
                              ? "fa-caret-down"
                              : "fa-caret-right"
                          }`}
                        ></i>
                        <p>
                          {section?.client ? section?.client : "No Name"} |{" "}
                          {section?.site ? section?.site : "No Name"}
                        </p>
                      </div>
                      <p>Total Activity Count: {section?.totalCount}</p>
                    </div>
                    {openSections[sectionIndex] && (
                      <table className="table table-bordered table-margin">
                        <tbody>
                          {section?.activities?.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                              <th className="first-col-tabel" scope="row"></th>
                              <td className="second-col-tabel">
                                {section?.client ? section?.client : "No Name"}
                              </td>
                              <td className="second-col-tabel">
                                {section?.site ? section?.site : "No Name"}
                              </td>
                              <td className="second-col-tabel">
                                {row?.activity}
                              </td>
                              <td className="second-col-tabel text-align-end">
                                {row?.count}
                              </td>
                              <td className="second-col-tabel text-align-end"></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                ))
              ) : (
                <Loader />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SiteActivityList;
