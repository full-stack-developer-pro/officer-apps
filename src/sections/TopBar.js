import React, { useState, useEffect, useRef } from "react";
import moment from "moment-timezone";
import Profile from "../images/profile.png";
import ProfileInner from "../images/profileInner.png";
import { useNavigate } from "react-router-dom";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import { useAuth } from "../authPages/AuthContext";

const TopBar = ({ title, menu, subMenu, toggleSidebar }) => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [time, setTime] = useState(moment().tz("America/Los_Angeles"));
  const [profileOpen, setProfileOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notiRef = useRef(null);
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(moment().tz("America/Los_Angeles"));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchNotifications = () => {
    DataService.getNotifications()
      .then((res) => {
        const all = res?.data?.data || [];
        const unread = all.filter((x) => x.isRead === false);
        setNotifications((prev) => {
          const lastCount = localStorage.getItem("lastUnreadCount");
          if (lastCount === null) {
            localStorage.setItem("lastUnreadCount", unread.length);
            return unread;
          }
          const last = Number(lastCount);
          if (unread.length > last) {
            // const newItems = unread.slice(last);
            // const audio = new Audio("/notification.mp3");
            // audio.play().catch(() => { });
            // if (
            //   "Notification" in window &&
            //   Notification.permission === "granted"
            // ) {
            //   newItems.forEach((item) => {
            //     new Notification(item.title || "New Notification", {
            //       body: item.message || "",
            //       icon: "/security-guard.png",
            //     });
            //   });
            // }
          }
          localStorage.setItem("lastUnreadCount", unread.length);
          return unread;
        });
      })
      .catch(() => {
        toast.error("Failed to fetch notifications");
      });
  };

  // useEffect(() => {
  //   fetchNotifications();
  //   const interval = setInterval(fetchNotifications, 7000);
  //   return () => clearInterval(interval);
  // }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notiRef.current && !notiRef.current.contains(e.target)) {
        setNotiOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getTimeAgo = (date) => moment(date).fromNow();
  const markAsRead = (id) => {
    DataService.updateNotification(id)
      .then(() => {
        // toast.success("Marked as read");
        setNotifications((prev) => prev.filter((n) => n._id !== id));
      })
      .catch(() => {
        toast.error("Failed to update notification");
      });
  };

  const logMeOut = () => {
    logout();
    navigate("/");
  };

  const handleView = (n) => {
    switch (n.type) {
      case "late_officer":
      case "officer_left_site":
      case "clock_in":
      case "clock_out":
      case "break_alert":
      case "clockout_missed":
      case "hourly_report":
        if (n.officerId?._id && n.siteId?._id) {
          navigate(`/notification-details/${n.officerId._id}/${n.siteId._id}`, {
            state: { message: n.message, type: n.type, title: n.title },
          });
          setNotiOpen(false);
        }
        break;
      case "document_expiry":
      case "officer_document_cycle":
        if (n.officerId?._id) {
          navigate(
            `/officers/manage-officers/update-officer/${n.officerId._id}`,
          );
          setNotiOpen(false);
        }
        break;
      case "site_visit":
        navigate("/site-visit-feedbacks");
        setNotiOpen(false);
        break;
      case "vacation_request":
        navigate("/officers/vacation-request");
        setNotiOpen(false);
        break;
      case "incident_report":
        navigate("/incident-reports");
        setNotiOpen(false);
        break;
      case "tool_expiry":
        window.open("https://admin-tools-panel-cdma.vercel.app/", "_blank");
        setNotiOpen(false);
        break;
      default:
        break;
    }
  };

  const canView = (n) => {
    switch (n.type) {
      case "late_officer":
      case "officer_left_site":
      case "clock_in":
      case "clock_out":
      case "break_alert":
      case "clockout_missed":
      case "hourly_report":
        return !!(n.officerId?._id && n.siteId?._id);
      case "document_expiry":
      case "officer_document_cycle":
        return !!n.officerId?._id;
      case "site_visit":
      case "vacation_request":
      case "incident_report":
      case "tool_expiry":
        return true;
      default:
        return false;
    }
  };

  return (
    <>
      <div className="topBarSec">
        <div className="row align-items-center">
          <div className="col-sm-5 col-12 d-flex align-items-center">
            <i className="fas fa-bars me-2" onClick={toggleSidebar} />
            <div className="breadcrumbSec">
              <span>
                <i className="fas fa-home" /> Home
              </span>
              <span>{menu ? " / " + menu : ""}</span>
              <span>{subMenu ? " / " + subMenu : ""}</span>
              <span>{title ? " / " + title : ""}</span>
            </div>
          </div>

          <div className="col-sm-4 col-12 text-center">
            <span className="runningTime">
              <i className="far fa-clock" />{" "}
              {time.format("MMM D, YYYY, h:mm:ss A")} <small style={{ fontSize: "0.75em", opacity: 0.8 }}>PT</small>
            </span>
          </div>

          <div className="col-sm-3 col-12">
            <div className="userSec">
              {/* BELL ICON */}
              <div
                className="notiBell"
                onClick={() => setNotiOpen(!notiOpen)}
                ref={notiRef}
              >
                <i className="far fa-bell"></i>
                <span className="notiBubble">{notifications.length}</span>

                {notiOpen && (
                  <div
                    className="notificationsDropdown"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <h5 className="notiHeading">Notifications</h5>

                    <div className="notificationsList">
                      {notifications.length === 0 ? (
                        <p className="text-center m-2">No notifications</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n._id} className="notiItem">
                            <div className="notiContent">
                              <h6 className="notiTitle">{n.title}</h6>
                              <p className="notiMessage">{n.message}</p>

                              <div className="notiTimeRow">
                                <span className="notiTimeTxt">
                                  <i className="far fa-clock me-1"></i>
                                  {getTimeAgo(n.createdAt)}
                                </span>

                                <div>
                                  {canView(n) && (
                                    <span
                                      className="markAsReadBtn me-2"
                                      onClick={() => {
                                        handleView(n);
                                        markAsRead(n._id);
                                      }}
                                      style={{
                                        cursor: "pointer",
                                        color: "#E90602",
                                        textDecoration: "underline",
                                      }}
                                    >
                                      View
                                    </span>
                                  )}
                                  <span
                                    className="markAsReadBtn"
                                    onClick={() => markAsRead(n._id)}
                                  >
                                    Mark as Read
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* USER BUTTON */}
              <div
                className="userButton"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <img src={Profile} alt="profile" className="profile_image" />
                <span>{user?.userName || "securitybasegroup"}</span>
                <i className="fas fa-chevron-down" />

                {profileOpen && (
                  <div className="profileOpen">
                    <div className="row align-items-start mb-1">
                      <div className="col-sm-3 col-3">
                        <img
                          src={ProfileInner}
                          alt="profileInner"
                          className="profileInner"
                        />
                      </div>
                      <div className="col-sm-9 col-9">
                        <h5 className="colorHeadFive mb-1">
                          <strong>
                            {user?.userName || "securitybasegroup"}
                          </strong>
                        </h5>
                        <p className="mb-1">
                          {role && role === "superadmin"
                            ? "SuperAdmin"
                            : "Admin"}
                        </p>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-6"></div>
                      <div className="col-6">
                        <button
                          className="btn btn-primary w-100"
                          onClick={logMeOut}
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TopBar;
