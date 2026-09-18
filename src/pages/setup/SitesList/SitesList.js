import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import AddSite from "./AddSite";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import EditSite from "./EditSite";
import moment from "moment";
import Loader from "../../../common/Loader";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import { useLocation } from "react-router-dom";
import { Switch, TextField } from "@mui/material";
import * as XLSX from "xlsx";
import { IoMdAdd } from "react-icons/io";

const SitesList = () => {
  const location = useLocation();
  const [addSitePopUp, setAddSitePopUp] = useState(false);
  const [editSitePopUp, setEditSitePopUp] = useState(false);
  const [optionSitePop, setOptionSitePop] = useState(false);
  const [removeSitePop, setRemoveSitePop] = useState(false);
  const [sites, setSites] = useState([]);
  const [filterSites, setFilterSites] = useState([]);
  const [siteToDelete, setSiteToDelete] = useState(null);
  const [siteLength, setSiteLength] = useState("");
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [preLoader, setPreLoader] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [updatingSiteId, setUpdatingSiteId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState(null);

  useEffect(() => {
    const handleClickOutside = () => setActiveDropdownId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);
  const searchParams = new URLSearchParams(location.search);

  const tempParam = searchParams.get("temp");
  const activeParam = searchParams.get("active");

  const isTemp =
    tempParam === "true" ? true : tempParam === "false" ? false : null;
  const isActive =
    activeParam === "true" ? true : activeParam === "false" ? false : null;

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
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const siteId = params.get("siteId");
    if (siteId) {
      setSelectedSiteId(siteId);
      setEditSitePopUp(true);
    }
  }, [location.search]);

  const exportSitesToExcel = () => {
    if (!sites || sites.length === 0) {
      toast.error("No Data Available to Print");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const formattedData = sites.map((item, index) => {
        const reportLabels = {
          IREmailEnabled: "Incident Report",
          DAREmailEnabled: "Daily Activity Report",
          FIREmailEnabled: "Field Inspection Report",
          MREmailEnabled: "Maintenance Report",
          TSREmailEnabled: "Tour Stop Report",
          PVREmailEnabled: "Parking Violation Report",
          TLREmailEnabled: "Truck Log Report",
          TCREmailEnabled: "Temperature Check-In Report",
          VCREmailEnabled: "Vehicle Check-In Report",
          hourlyReportEmailEnabled: "Hourly Report",
        };

        const enabledReports =
          Object.entries(reportLabels)
            .filter(([key]) => item[key])
            .map(([_, label]) => label)
            .join(", ") || "None";

        const fullAddress = [
          item?.address1,
          item?.city,
          item?.state,
          item?.postalCode,
        ]
          .filter(Boolean)
          .join(", ");

        return {
          "S. No.": index + 1,
          "Client Name": item?.clientId?.companyName || "-",
          "Site Name": item?.siteName || "-",
          Address: fullAddress || "-",
          "Enabled Reports": enabledReports,
          "Visited Status": item?.siteVisited ? "Visited" : "Not Visited",
          "Exclude Lunch Break": item?.excludeLunchBreakFromTimesheet ? "Yes" : "No",
          "Created Date": item?.createdAt
            ? moment(item.createdAt).format("MMM D, YYYY, h:mm:ss A")
            : "-",
          Status: item?.isActive ? "Active" : "Inactive",
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Sites");
      XLSX.writeFile(workbook, "All_Sites.xlsx");

      setLoading(false);
    }, 1500);
  };

  const getAllSites = () => {
    setPreLoader(true);
    const filters = {};
    if (typeof isTemp === "boolean") filters.isTemp = isTemp;
    if (typeof isActive === "boolean") filters.isActive = isActive;
    const apiCall = DataService.getSites(filters);
    apiCall
      .then((data) => {
        setSites(data?.data?.data);
        setFilterSites(data?.data?.data);
        setSiteLength(data?.data?.data?.length || 0);
        setPreLoader(false);
      })
      .catch(() => setPreLoader(false));
  };

  useEffect(() => {
    getAllSites();
  }, [isTemp]);

  const handleDeleteId = (item) => {
    setRemoveSitePop(true);
    setSiteToDelete(item._id);
  };

  const handleDelete = () => {
    if (siteToDelete) {
      setPreLoader(true);
      DataService.deleteSites(siteToDelete)
        .then(() => {
          toast.success("Site deleted successfully");
          setRemoveSitePop(false);
          getAllSites();
          setPreLoader(false);
        })
        .catch((error) => {
          const resMessage =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          setPreLoader(false);
          toast.error(resMessage);
        });
    }
  };
  const handleOptionClick = (item) => {
    setSelectedItemId(item?._id);
    setOptionSitePop(true);
  };
  const handleEditClick = (id) => {
    setSelectedSiteId(id);
    setEditSitePopUp(true);
  };
  const handleStatusToggle = async (siteId, newStatus) => {
    setUpdatingSiteId(siteId);
    try {
      await DataService.updateSitesById(siteId, { isActive: newStatus });
      toast.success(
        `Site ${newStatus ? "Activated" : "Deactivated"} Successfully`,
      );
      getAllSites();
    } catch (error) {
      const resMessage =
        error?.response?.data?.message || "Failed to update status";
      toast.error(resMessage);
    } finally {
      setUpdatingSiteId(null);
    }
  };
  const filterData = (e) => {
    const searchTerm = e?.toLowerCase().trim();
    if (!searchTerm) {
      setFilterSites(sites);
      return;
    }
    const results = sites?.filter((siteInner) =>
      siteInner?.siteName?.toLowerCase().includes(searchTerm),
    );
    setFilterSites(results);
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
          <TopBar title="Sites" toggleSidebar={toggleSidebar} />
          {preLoader && <Loader />}
          <div className="main-sec-allpage px-0">
            <div className="top-bar-sec-flex mt-3">
              <h3 className="colorHeadThree mb-0">
                {isTemp === null
                  ? isActive === true
                    ? "Active Sites"
                    : isActive === false
                      ? "Inactive Sites"
                      : "All Sites"
                  : isTemp
                    ? isActive === true
                      ? "Active Temporary Sites"
                      : isActive === false
                        ? "Inactive Temporary Sites"
                        : "Temporary Sites"
                    : isActive === true
                      ? "Active Permanent Sites"
                      : isActive === false
                        ? "Inactive Permanent Sites"
                        : "Permanent Sites"}
              </h3>
            </div>
            <div className="row mt-3 mb-3 mx-0">
              <div className="col-sm-3 ps-0">
                <TextField
                  label="Search site by name"
                  variant="outlined"
                  fullWidth
                  size="small"
                  sx={{ background: "#fff" }}
                  type="search"
                  onChange={(e) => filterData(e.target.value)}
                />
              </div>
              <div className="col-sm-9 "></div>
            </div>
          </div>
          <div className="inner-sec-middle-home">
            <button
              className="filter-button"
              onClick={() => setAddSitePopUp(true)}
            >
              <i className="fas fa-plus-circle client-add-icon"></i> Add Site
            </button>
            <button
              className="filter-button"
              onClick={exportSitesToExcel}
              disabled={loading}
            >
              {loading ? "Please wait" : "Download Sheet"}{" "}
              <i className="far fa-file-excel ms-1" />
            </button>
            <span style={{ marginLeft: "10px" }}>
              Record Count: {filterSites?.length || 0}
            </span>
          </div>

          <div className="tableScroller">
            <table className="table table-bordered table-margin">
              <thead>
                <tr className="client-table-border">
                  <th className="site-col-tabel-1" scope="col">
                    Client
                  </th>
                  <th className="site-col-tabel-1" scope="col">
                    Site
                  </th>
                  <th className="site-col-tabel-1" scope="col">
                    Site Address
                  </th>
                  <th className="site-col-tabel-1" scope="col">
                    Enabled Email Reports
                  </th>
                  <th className="site-col-tabel-1" scope="col">
                    Created At
                  </th>
                  <th className="site-col-tabel-1" scope="col">
                    Status
                  </th>
                  <th className="site-col-tabel-2" scope="col">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {preLoader ? (
                  <tr>
                    <td>
                      <Loader />
                    </td>
                  </tr>
                ) : filterSites && filterSites?.length > 0 ? (
                  filterSites
                    ?.slice()
                    .reverse()
                    .map((item, i) => {
                      return (
                        <tr className="padding-client-table" key={i}>
                          <td>{item?.clientId?.companyName}</td>
                          <td
                            className="siteVisitTd"
                            style={{ position: "relative" }}
                          >
                            {item?.siteName}
                            {!item?.siteVisited && (
                              <span className="siteVisitLabel">Not Visited</span>
                            )}
                          </td>
                          <td className="td_item_center text-start">
                            <p
                              className="py-1 px-2 mb-0 d-flex"
                              title="View Address on Map"
                              style={{ cursor: "pointer" }}
                              onClick={() => {
                                const address = [
                                  item?.address1,
                                  item?.city,
                                  item?.state,
                                  item?.postalCode,
                                ]
                                  .filter(Boolean)
                                  .join(", ");
                                const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                  address,
                                )}`;
                                window.open(mapUrl, "_blank");
                              }}
                            >
                              <i
                                className="fas fa-map-marker-alt me-1 mt-1"
                                style={{ color: "#E74D47" }}
                              />
                              {[
                                item?.address1,
                                item?.city,
                                item?.state,
                                item?.postalCode,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                          </td>
                          <td
                            className="td_item_center text-start"
                            style={{ minWidth: "400px" }}
                          >
                            {(() => {
                              const reportLabels = {
                                IREmailEnabled: "Incident Report",
                                DAREmailEnabled: "Daily Activity Report",
                                FIREmailEnabled: "Field Inspection Report",
                                MREmailEnabled: "Maintenance Report",
                                TSREmailEnabled: "Tour Stop Report",
                                PVREmailEnabled: "Parking Violation Report",
                                TLREmailEnabled: "Truck Log Report",
                                TCREmailEnabled: "Temperature Check-In Report",
                                VCREmailEnabled: "Vehicle Check-In Report",
                                hourlyReportEmailEnabled: "Hourly Report",
                              };
  
                              const enabledReports = Object.entries(reportLabels)
                                .filter(([key]) => item[key])
                                .map(([_, label]) => label);
  
                              return enabledReports.length > 0 ? (
                                <ul className="ps-1 enabledReports">
                                  {enabledReports?.map((label) => (
                                    <li key={label}>
                                      <i className="fas fa-check" />
                                      {label}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-center mb-0">None</p>
                              );
                            })()}
                          </td>
  
                          <td>
                            {moment(item.createdAt).format(
                              "MMM D, YYYY, h:mm:ss A",
                            )}
                          </td>
  
                          {/* Status Cell */}
                          <td style={{ minWidth: "110px", verticalAlign: "middle" }}>
                            <div
                              className="d-flex align-items-center justify-content-center"
                              onClick={(event) => event.stopPropagation()}
                            >
                              <Switch
                                checked={item?.isActive}
                                onChange={() =>
                                  handleStatusToggle(item?._id, !item?.isActive)
                                }
                                disabled={updatingSiteId === item?._id}
                                size="small"
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": {
                                    color: "#2e7d32",
                                  },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                                    {
                                      backgroundColor: "#2e7d32",
                                    },
                                  "& .MuiSwitch-track": {
                                    backgroundColor: "#d32f2f",
                                  },
                                  "& .MuiSwitch-thumb": {
                                    color: item?.isActive ? "#2e7d32" : "#d32f2f",
                                  },
                                  transform: "scale(1)",
                                  marginRight: "0px",
                                  marginLeft: "-4px",
                                }}
                              />
                              <span
                                style={{
                                  color: item?.isActive ? "#2e7d32" : "#d32f2f",
                                  fontSize: "13px",
                                  fontWeight: "500",
                                }}
                              >
                                {item?.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>
                          </td>

                          {/* Actions Cell */}
                          <td style={{ minWidth: "150px" }}>
                            <div className="d-flex gap-1 mb-1">
                              <button
                                className="filter-button site-btn-padding site-margin-btn w-50"
                                onClick={() => handleEditClick(item?._id)}
                              >
                                <i className="far fa-edit me-1"></i> Edit
                              </button>

                              <div className="position-relative w-50">
                                <button
                                  className="filter-button w-100"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveDropdownId(
                                      activeDropdownId === item?._id ? null : item?._id
                                    );
                                  }}
                                >
                                  Option <i className="fas fa-caret-down ms-1"></i>
                                </button>

                                {activeDropdownId === item?._id && (
                                  <div
                                    className="position-absolute end-0 mt-1 bg-white border rounded shadow-lg py-1 siteOptionMenu"
                                    style={{ zIndex: 1050, minWidth: "150px", right: 0 }}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Link
                                      to={`/post-order/${item?._id}`}
                                      className="dropdown-item d-flex align-items-center gap-2 px-3 py-2"
                                      style={{ fontSize: "13px", color: "#333", textDecoration: "none" }}
                                    >
                                      <i className="fas fa-clipboard-list text-primary"></i> Post Orders
                                    </Link>
                                    <Link
                                      to={`/site-tour-stops/${item?._id}`}
                                      className="dropdown-item d-flex align-items-center gap-2 px-3 py-2"
                                      style={{ fontSize: "13px", color: "#333", textDecoration: "none" }}
                                    >
                                      <i className="fas fa-map-marker-alt text-danger"></i> Tour Stops
                                    </Link>
                                    <Link
                                      to={`/sites/${item?._id}/memos`}
                                      className="dropdown-item d-flex align-items-center gap-2 px-3 py-2"
                                      style={{ fontSize: "13px", color: "#333", textDecoration: "none" }}
                                    >
                                      <i className="fas fa-sticky-note text-warning"></i> Site Memos
                                    </Link>
                                  </div>
                                )}
                              </div>
                            </div>

                            <Link
                              to={`/sites/${item?._id}/memo`}
                              style={{ color: "#515967", textDecoration: "none" }}
                            >
                              <button className="filter-button site-btn-padding site-margin-btn w-100 mt-1">
                                {item.memoContent ? (
                                  <>
                                    <i className="far fa-edit me-1"></i>
                                    <span className="shrink-0">Edit Memo</span>
                                  </>
                                ) : (
                                  <>
                                    <IoMdAdd />
                                    <span className="shrink-0">Memo</span>
                                  </>
                                )}
                              </button>
                            </Link>

                            {item?.isTemporary && (
                              <Link
                                to={`/sites/${item?._id}/photostamps`}
                                style={{ color: "#515967", textDecoration: "none" }}
                              >
                                <button className="filter-button site-btn-padding site-margin-btn w-100 mt-1">
                                  <i className="far fa-images me-1"></i>
                                  <span className="shrink-0">Photostamps</span>
                                </button>
                              </Link>
                            )}

                            <button
                              className="filter-button site-btn-padding site-margin-btn w-100 mt-1"
                              onClick={() => handleDeleteId(item)}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })
                ) : (
                  <tr className="not_data_found">
                    <td>No data found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ###################### add client pop up ############################################## */}

      {addSitePopUp && <AddSite setAddSitePopUp={setAddSitePopUp} />}
      {/* ###################### edit Site pop up ############################################## */}
      {editSitePopUp && (
        <EditSite
          setEditSitePopUp={setEditSitePopUp}
          selectedSiteId={selectedSiteId}
        />
      )}

      {/* ###################### Reset password user pop up ############################################## */}

      {removeSitePop && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup Remove-site-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Reset Site</h4>
              <i
                className="fas fa-times"
                onClick={() => setRemoveSitePop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width Remove-site-pop para-pop-up">
                <p>
                  Please confirm that you would like to remove this Site.It can
                  take up to 24 hours for this request to be processed.
                </p>
              </div>

              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-remove-site-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={handleDelete}
                  >
                    <i className="far fa-check-circle"></i> ok
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setRemoveSitePop(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SitesList;
