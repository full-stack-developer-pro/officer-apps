import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AddSite from "./AddSite";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import EditSite from "./EditSite";
import AddSiteVisitFeedback from "../../siteVisitFeedbacks/AddSiteVisitFeedback";
import moment from "moment";
import Loader from "../../../common/Loader";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import { useLocation } from "react-router-dom";
import { Switch } from "@mui/material";
import * as XLSX from "xlsx";
import { IoMdAdd } from "react-icons/io";
import "../../../customCss/Sites.css";

const SitesList = () => {
  const location = useLocation();
  const [addSitePopUp, setAddSitePopUp] = useState(false);
  const [editSitePopUp, setEditSitePopUp] = useState(false);
  const [optionSitePop, setOptionSitePop] = useState(false);
  const [removeSitePop, setRemoveSitePop] = useState(false);
  const [sites, setSites] = useState([]);
  const [filterSites, setFilterSites] = useState([]);
  const [siteToDelete, setSiteToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [preLoader, setPreLoader] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [updatingSiteId, setUpdatingSiteId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [addSiteVisitPopup, setAddSiteVisitPopup] = useState(false);
  const [visitPrefillData, setVisitPrefillData] = useState(null);

  useEffect(() => {
    const handleClickOutside = () => setActiveDropdownId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const searchParams = new URLSearchParams(location.search);
  const tempParam = searchParams.get("temp");
  const activeParam = searchParams.get("active");
  const visitedParam = searchParams.get("visited");

  const isTemp =
    tempParam === "true" ? true : tempParam === "false" ? false : null;
  const isActive =
    activeParam === "true" ? true : activeParam === "false" ? false : null;
  const isVisited =
    visitedParam === "true" ? true : visitedParam === "false" ? false : null;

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

  const getErrorMessage = (error) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.msg ||
      error?.response?.data?.error ||
      error?.message ||
      "An unexpected error occurred"
    );
  };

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
    if (typeof isVisited === "boolean") filters.isVisited = isVisited;
    const apiCall = DataService.getSites(filters);
    apiCall
      .then((data) => {
        const list = data?.data?.data || [];
        setSites(list);
        setFilterSites(list);
        setPreLoader(false);
      })
      .catch((err) => {
        setPreLoader(false);
        toast.error(getErrorMessage(err));
      });
  };

  useEffect(() => {
    getAllSites();
  }, [isTemp, isActive, isVisited]);

  const handleDeleteId = (item) => {
    setSiteToDelete(item._id);
    setRemoveSitePop(true);
  };

  const handleDelete = () => {
    if (siteToDelete) {
      setDeleteLoading(true);
      DataService.deleteSites(siteToDelete)
        .then(() => {
          toast.success("Site deleted successfully");
          setRemoveSitePop(false);
          setSiteToDelete(null);
          getAllSites();
        })
        .catch((error) => {
          toast.error(getErrorMessage(error));
        })
        .finally(() => {
          setDeleteLoading(false);
        });
    }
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
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingSiteId(null);
    }
  };

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    const term = val?.toLowerCase().trim();
    if (!term) {
      setFilterSites(sites);
      return;
    }
    const results = sites?.filter(
      (siteInner) =>
        siteInner?.siteName?.toLowerCase().includes(term) ||
        siteInner?.clientId?.companyName?.toLowerCase().includes(term) ||
        siteInner?.city?.toLowerCase().includes(term)
    );
    setFilterSites(results);
  };

  const getPageTitle = () => {
    if (isVisited === false) return "Sites Not Visited";
    if (isVisited === true) return "Visited Sites";
    if (isTemp === null) {
      if (isActive === true) return "Active Sites";
      if (isActive === false) return "Inactive Sites";
      return "All Sites";
    }
    if (isTemp) {
      if (isActive === true) return "Active Temporary Sites";
      if (isActive === false) return "Inactive Temporary Sites";
      return "Temporary Sites";
    }
    if (isActive === true) return "Active Permanent Sites";
    if (isActive === false) return "Inactive Permanent Sites";
    return "Permanent Sites";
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

          <div className="sites-container px-3">
            {/* Page Header */}
            <div className="sites-header">
              <div className="sites-title">
                <h1>{getPageTitle()}</h1>
                <p>Manage client patrol sites, post assignments, reports, and real-time status</p>
              </div>
            </div>

            {/* Toolbar */}
            <div className="sites-toolbar">
              <div className="sites-toolbar-left">
                <button
                  type="button"
                  className="sites-add-btn"
                  onClick={() => setAddSitePopUp(true)}
                >
                  <i className="fas fa-plus-circle"></i>
                  <span>Add Site</span>
                </button>

                <button
                  type="button"
                  className="sites-export-btn"
                  onClick={exportSitesToExcel}
                  disabled={loading}
                >
                  <i className={loading ? "fas fa-spinner fa-spin" : "far fa-file-excel"}></i>
                  <span>{loading ? "Exporting..." : "Download Sheet"}</span>
                </button>

                <div className="sites-count-badge">
                  <i className="fas fa-building text-primary"></i>
                  <span>Record Count: {filterSites?.length || 0}</span>
                </div>
              </div>

              <div className="sites-toolbar-right">
                <div className="sites-search-box">
                  <i className="fas fa-search"></i>
                  <input
                    type="search"
                    placeholder="Search by site or client..."
                    value={searchTerm}
                    onChange={handleSearch}
                  />
                </div>
              </div>
            </div>

            {/* Sites Table Card */}
            <div className="sites-card">
              <div className="sites-table-wrapper">
                <table className="sites-table">
                  <thead>
                    <tr>
                      <th style={{ minWidth: "160px" }}>Client</th>
                      <th style={{ minWidth: "180px" }}>Site</th>
                      <th style={{ minWidth: "220px" }}>Site Address</th>
                      <th style={{ minWidth: "320px" }}>Enabled Email Reports</th>
                      <th style={{ minWidth: "160px" }}>Created At</th>
                      <th style={{ minWidth: "120px", textAlign: "center" }}>Status</th>
                      <th style={{ minWidth: "150px", textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filterSites && filterSites.length > 0 ? (
                      filterSites
                        .slice()
                        .reverse()
                        .map((item, i) => {
                          const address = [
                            item?.address1,
                            item?.city,
                            item?.state,
                            item?.postalCode,
                          ]
                            .filter(Boolean)
                            .join(", ");

                          const reportLabels = {
                            IREmailEnabled: "Incident Report",
                            DAREmailEnabled: "Daily Activity Report",
                            FIREmailEnabled: "Field Inspection Report",
                            MREmailEnabled: "Maintenance Report",
                            TSREmailEnabled: "Tour Stop Report",
                            PVREmailEnabled: "Parking Violation Report",
                            TLREmailEnabled: "Truck Log Report",
                            TCREmailEnabled: "Temperature Check-In",
                            VCREmailEnabled: "Vehicle Check-In",
                            hourlyReportEmailEnabled: "Hourly Report",
                          };

                          const enabledReports = Object.entries(reportLabels)
                            .filter(([key]) => item[key])
                            .map(([_, label]) => label);

                          return (
                            <tr key={item?._id || i}>
                              <td>
                                <div className="sites-client-name">
                                  {item?.clientId?.companyName || "—"}
                                </div>
                              </td>

                              <td>
                                <div className="sites-name-cell">
                                  <span className="sites-name-title">
                                    {item?.siteName || "—"}
                                  </span>
                                  <div className="d-flex flex-wrap align-items-center gap-1">
                                    {item?.siteVisited ? (
                                      <span className="sites-visited-badge-yes">Visited</span>
                                    ) : (
                                      <span
                                        className="sites-visited-badge-not"
                                        style={{ cursor: "pointer" }}
                                        title="Click to add site visit feedback"
                                        onClick={() => {
                                          setVisitPrefillData({
                                            clientId:
                                              item?.clientId?._id ||
                                              item?.clientId ||
                                              "",
                                            siteId: item?._id || "",
                                            visitDate: new Date(),
                                          });
                                          setAddSiteVisitPopup(true);
                                        }}
                                      >
                                        Not Visited
                                      </span>
                                    )}
                                    {item?.isSubContractorSite && (
                                      <span
                                        style={{
                                          backgroundColor: "#e0f2fe",
                                          color: "#084e8a",
                                          border: "1px solid #bae6fd",
                                          fontSize: "10px",
                                          fontWeight: 700,
                                          padding: "1px 7px",
                                          borderRadius: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.3px",
                                        }}
                                      >
                                        Sub-Contractor
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>

                              <td>
                                {address ? (
                                  <div
                                    className="sites-address-link"
                                    title="Click to view on Google Maps"
                                    onClick={() => {
                                      const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                        address,
                                      )}`;
                                      window.open(mapUrl, "_blank");
                                    }}
                                  >
                                    <i className="fas fa-map-marker-alt"></i>
                                    <span>{address}</span>
                                  </div>
                                ) : (
                                  <span className="text-muted">—</span>
                                )}
                              </td>

                              <td>
                                {enabledReports.length > 0 ? (
                                  <ul className="sites-reports-list">
                                    {enabledReports.map((label) => (
                                      <li key={label} className="sites-report-chip">
                                        <i className="fas fa-check"></i>
                                        <span>{label}</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <span className="text-muted" style={{ fontSize: "12px" }}>None</span>
                                )}
                              </td>

                              <td>
                                <div style={{ fontSize: "12.5px", color: "#64748b" }}>
                                  {item?.createdAt
                                    ? moment(item.createdAt).format("MMM D, YYYY, h:mm A")
                                    : "—"}
                                </div>
                              </td>

                              <td style={{ textAlign: "center" }}>
                                <div
                                  className="d-flex align-items-center justify-content-center gap-1"
                                  onClick={(event) => event.stopPropagation()}
                                >
                                  <Switch
                                    checked={Boolean(item?.isActive)}
                                    onChange={() =>
                                      handleStatusToggle(item?._id, !item?.isActive)
                                    }
                                    disabled={updatingSiteId === item?._id}
                                    size="small"
                                    sx={{
                                      "& .MuiSwitch-switchBase.Mui-checked": {
                                        color: "#16a34a",
                                      },
                                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                        backgroundColor: "#16a34a",
                                      },
                                      "& .MuiSwitch-track": {
                                        backgroundColor: "#dc2626",
                                      },
                                      "& .MuiSwitch-thumb": {
                                        color: item?.isActive ? "#16a34a" : "#dc2626",
                                      },
                                    }}
                                  />
                                  <span
                                    style={{
                                      color: item?.isActive ? "#16a34a" : "#dc2626",
                                      fontSize: "12px",
                                      fontWeight: "600",
                                      minWidth: "48px",
                                    }}
                                  >
                                    {item?.isActive ? "Active" : "Inactive"}
                                  </span>
                                </div>
                              </td>

                              <td>
                                <div className="sites-actions-container">
                                  <div className="sites-actions-row">
                                    <button
                                      type="button"
                                      className="sites-btn-edit"
                                      onClick={() => handleEditClick(item?._id)}
                                    >
                                      <i className="far fa-edit"></i>
                                      <span>Edit</span>
                                    </button>

                                    <div className="position-relative" style={{ flex: 1 }}>
                                      <button
                                        type="button"
                                        className="sites-btn-option w-100"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setActiveDropdownId(
                                            activeDropdownId === item?._id ? null : item?._id,
                                          );
                                        }}
                                      >
                                        <span>Option</span>
                                        <i className="fas fa-caret-down"></i>
                                      </button>

                                      {activeDropdownId === item?._id && (
                                        <div
                                          className="sites-option-dropdown-menu"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <Link
                                            to={`/post-order/${item?._id}`}
                                            className="sites-option-dropdown-item"
                                          >
                                            <i className="fas fa-clipboard-list text-primary"></i>
                                            <span>Post Orders</span>
                                          </Link>
                                          <Link
                                            to={`/site-tour-stops/${item?._id}`}
                                            className="sites-option-dropdown-item"
                                          >
                                            <i className="fas fa-map-marker-alt text-danger"></i>
                                            <span>Tour Stops</span>
                                          </Link>
                                          <Link
                                            to={`/sites/${item?._id}/memos`}
                                            className="sites-option-dropdown-item"
                                          >
                                            <i className="fas fa-sticky-note text-warning"></i>
                                            <span>Site Memos</span>
                                          </Link>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <Link
                                    to={`/sites/${item?._id}/memo`}
                                    className="sites-btn-sub-action"
                                  >
                                    {item.memoContent ? (
                                      <>
                                        <i className="far fa-edit"></i>
                                        <span>Edit Memo</span>
                                      </>
                                    ) : (
                                      <>
                                        <IoMdAdd />
                                        <span>Memo</span>
                                      </>
                                    )}
                                  </Link>

                                  {item?.isTemporary && (
                                    <Link
                                      to={`/sites/${item?._id}/photostamps`}
                                      className="sites-btn-sub-action"
                                    >
                                      <i className="far fa-images"></i>
                                      <span>Photostamps</span>
                                    </Link>
                                  )}

                                  <button
                                    type="button"
                                    className="sites-btn-remove"
                                    onClick={() => handleDeleteId(item)}
                                  >
                                    <i className="far fa-trash-alt"></i>
                                    <span>Remove</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                    ) : (
                      <tr>
                        <td colSpan="7">
                          <div className="sites-empty-state">
                            <i className="fas fa-building"></i>
                            <p className="mb-0">No sites found matching your criteria</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Site Modal */}
      {addSitePopUp && <AddSite setAddSitePopUp={setAddSitePopUp} />}

      {/* Add Site Visit Feedback Modal */}
      {addSiteVisitPopup && (
        <AddSiteVisitFeedback
          setAddSiteVisitPopup={setAddSiteVisitPopup}
          getList={getAllSites}
          initialClientId={visitPrefillData?.clientId}
          initialSiteId={visitPrefillData?.siteId}
          initialVisitDate={visitPrefillData?.visitDate}
        />
      )}

      {/* Edit Site Modal */}
      {editSitePopUp && (
        <EditSite
          setEditSitePopUp={setEditSitePopUp}
          selectedSiteId={selectedSiteId}
        />
      )}

      {/* Delete / Remove Site Modal */}
      {removeSitePop && (
        <div className="site-modal-overlay">
          <div className="site-modal-dialog site-delete-modal-dialog">
            <div className="site-modal-header">
              <h3>
                <i className="fas fa-trash-alt"></i>
                <span>Reset / Remove Site</span>
              </h3>
              <button
                type="button"
                className="site-modal-close"
                onClick={() => setRemoveSitePop(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="site-modal-body">
              <div className="site-delete-warning-box">
                <i className="fas fa-exclamation-triangle"></i>
                <div>
                  <strong>Warning:</strong> Please confirm that you would like to remove this Site. It can take up to 24 hours for this request to be fully processed across all patrol systems.
                </div>
              </div>
            </div>

            <div className="site-modal-footer">
              <button
                type="button"
                className="site-modal-cancel-btn"
                onClick={() => setRemoveSitePop(false)}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="site-delete-confirm-btn"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    <span>Removing...</span>
                  </>
                ) : (
                  <>
                    <i className="far fa-trash-alt"></i>
                    <span>Confirm Remove</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SitesList;

