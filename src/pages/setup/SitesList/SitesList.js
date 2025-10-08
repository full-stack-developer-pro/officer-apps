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
const SitesList = () => {
  const location = useLocation();
  const [addSitePopUp, setAddSitePopUp] = useState(false);
  const [editSitePopUp, setEditSitePopUp] = useState(false);
  const [optionSitePop, setOptionSitePop] = useState(false);
  const [removeSitePop, setRemoveSitePop] = useState(false);
  const [sites, setSites] = useState([]);
  const [siteToDelete, setSiteToDelete] = useState(null);
  const [loading, setLoading] = useState(false);
  const [siteLength, setSiteLength] = useState("");
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [preLoader, setPreLoader] = useState(false);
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
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const siteId = params.get("siteId");
    if (siteId) {
      setSelectedSiteId(siteId);
      setEditSitePopUp(true);
    }
  }, [location.search]);
  const getAllClients = () => {
    setPreLoader(true);
    DataService.getSites()
      .then((data) => {
        setSites(data?.data?.data);
        setSiteLength(data.data.data.length);
        setPreLoader(false);
      })
      .catch((error) => {
        setPreLoader(false);
      });
  };
  useEffect(() => {
    getAllClients();
  }, []);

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
          getAllClients();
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
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1>Sites</h1>
            </div>
          </div>
          <div className="inner-sec-middle-home">
            <button
              className="filter-button"
              onClick={() => setAddSitePopUp(true)}
            >
              <i className="fas fa-plus-circle client-add-icon"></i> Add Site
            </button>
            <span style={{ marginLeft: "10px" }}>
              Record Count: {siteLength}
            </span>
          </div>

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
                  Reporting Enabled
                </th>
                <th className="site-col-tabel-1" scope="col">
                  Tour Tracking Enabled
                </th>
                <th className="site-col-tabel-1" scope="col">
                  IR Approval Required
                </th>
                <th className="site-col-tabel-1" scope="col">
                  DAR Approval Required
                </th>
                <th className="site-col-tabel-1" scope="col">
                  Date Entered
                </th>
                <th className="site-col-tabel-2" scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {preLoader ? (
                <tr>
                  <td>
                    <Loader />
                  </td>
                </tr>
              ) : sites && sites.length > 0 ? (
                sites.map((item, i) => {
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
                      <td className="td_item_center">
                        {item.tourTrackingEnabled ? (
                          <i className="fas fa-check"></i>
                        ) : (
                          <i className="fas fa-times"></i>
                        )}
                      </td>
                      <td className="td_item_center">
                        {item.reportingEnabled ? (
                          <i className="fas fa-check"></i>
                        ) : (
                          <i className="fas fa-times"></i>
                        )}
                      </td>
                      <td className="td_item_center">
                        {item.IRApprovalRequired ? "Yes" : "No"}
                      </td>
                      <td className="td_item_center">
                        {item.DARApprovalRequired ? "Yes" : "No"}
                      </td>
                      <td>
                        {moment(item.updatedAt).format("DD/MM/YYYY HH:mm")}
                      </td>
                      <td>
                        <button
                          className="filter-button site-btn-padding site-margin-btn"
                          onClick={() => handleEditClick(item?._id)}
                        >
                          <i className="far fa-clock"></i> Edit
                        </button>

                        <button
                          className="filter-button"
                          onClick={() => handleOptionClick(item)}
                        >
                          Option
                        </button>
                        <button
                          className="filter-button site-btn-padding site-margin-btn"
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

      {/* ###################### add client pop up ############################################## */}

      {addSitePopUp && <AddSite setAddSitePopUp={setAddSitePopUp} />}
      {/* ###################### edit Site pop up ############################################## */}
      {editSitePopUp && (
        <EditSite
          setEditSitePopUp={setEditSitePopUp}
          selectedSiteId={selectedSiteId}
        />
      )}
      {/* ####################################################################### */}

      {optionSitePop && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup add-user-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Edit Site</h4>
              <i
                className="fas fa-times"
                onClick={() => setOptionSitePop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec site-btn-edit-sec">
              <Link to={"/check-in-out-codes/" + selectedItemId}>
                <button className="site-edit-btn"> Check In/Out Codes</button>
              </Link>

              <Link to={"/incident-checklist/" + selectedItemId}>
                <button className="site-edit-btn">Incident Checklist</button>
              </Link>
              <Link to={"/post-order/" + selectedItemId}>
                <button className="site-edit-btn"> Post Orders</button>
              </Link>
              <Link to={"/site-tour-stops/" + selectedItemId}>
                <button className="site-edit-btn"> Tour Stops</button>
              </Link>
              <Link to={"/site-users/" + selectedItemId}>
                <button className="site-edit-btn"> Users</button>
              </Link>
            </div>
          </div>
        </div>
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
