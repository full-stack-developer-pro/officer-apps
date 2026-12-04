import React, { useState, useEffect, useRef } from "react";
import moment from "moment-timezone";
import Profile from "../images/profile.png";
import ProfileInner from "../images/profileInner.png";
import { useNavigate } from "react-router-dom";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import { useAuth } from "../authPages/AuthContext";

const TopBar = ({ title, menu, subMenu, toggleSidebar }) => {
  const { user, role, logout, unreadChatCount } = useAuth();
  const navigate = useNavigate();
  const [time, setTime] = useState(moment().tz("America/Los_Angeles"));
  const [profileOpen, setProfileOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalNotifications, setTotalNotifications] = useState(0);
  const [loadingNotis, setLoadingNotis] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const notiRef = useRef(null);
  const listInnerRef = useRef(null);

  const notiOpenRef = useRef(notiOpen);
  notiOpenRef.current = notiOpen;

  const pageRef = useRef(page);
  pageRef.current = page;

  const loadingNotisRef = useRef(loadingNotis);
  loadingNotisRef.current = loadingNotis;

  const hasMoreRef = useRef(hasMore);
  hasMoreRef.current = hasMore;

  const totalPagesRef = useRef(totalPages);
  totalPagesRef.current = totalPages;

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

  const readProcessedRef = useRef(new Set());

  const fetchNotifications = (pageNum = 1, isAppend = false) => {
    if (loadingNotisRef.current && isAppend) return;
    setLoadingNotis(true);
    DataService.getNotifications(pageNum, 10)
      .then((res) => {
        const newItems = res?.data?.data || [];
        const pag = res?.data?.pagination || {};
        const totalP = pag.totalPages || 1;
        const totalCount = pag.total ?? newItems.length;

        setTotalPages(totalP);
        setTotalNotifications(totalCount);
        setHasMore(pageNum < totalP);

        setNotifications((prev) => {
          if (isAppend) {
            const existingIds = new Set(prev.map((n) => n._id));
            const filteredNew = newItems.filter((n) => !existingIds.has(n._id));
            return [...prev, ...filteredNew];
          } else {
            return newItems;
          }
        });
      })
      .catch((err) => {
        console.error("Failed to fetch notifications", err);
      })
      .finally(() => {
        setLoadingNotis(false);
      });
  };

  const checkAndMarkVisibleRead = () => {
    if (!notiOpenRef.current || !listInnerRef.current) return;
    const container = listInnerRef.current;
    const containerRect = container.getBoundingClientRect();
    if (!containerRect || containerRect.height === 0) return;

    const items = container.querySelectorAll(".notiItem[data-id]");

    items.forEach((el) => {
      const id = el.getAttribute("data-id");
      const isReadStr = el.getAttribute("data-isread");
      const isRead = isReadStr === "true";
      if (!id || isRead || readProcessedRef.current.has(id)) return;

      const rect = el.getBoundingClientRect();
      if (!rect || rect.height === 0) return;

      const isVisible =
        rect.top < containerRect.bottom + 15 && rect.bottom > containerRect.top - 15;

      if (isVisible) {
        readProcessedRef.current.add(id);

        // Optimistically update local count & item state immediately!
        setTotalNotifications((prev) => Math.max(0, prev - 1));
        setNotifications((prev) =>
          prev.map((item) =>
            item._id === id ? { ...item, isRead: true } : item
          )
        );

        DataService.updateNotification(id).catch((err) => {
          console.error("Failed to auto mark notification as read", err);
          readProcessedRef.current.delete(id);
          setTotalNotifications((prev) => prev + 1);
          setNotifications((prev) =>
            prev.map((item) =>
              item._id === id ? { ...item, isRead: false } : item
            )
          );
        });
      }
    });
  };

  const handleScroll = (e) => {
    checkAndMarkVisibleRead();
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollTop + clientHeight >= scrollHeight - 40) {
      if (!loadingNotisRef.current && hasMoreRef.current && pageRef.current < totalPagesRef.current) {
        const nextPage = pageRef.current + 1;
        setPage(nextPage);
        fetchNotifications(nextPage, true);
      }
    }
  };

  useEffect(() => {
    if (notiOpen) {
      const t1 = setTimeout(() => checkAndMarkVisibleRead(), 100);
      const t2 = setTimeout(() => checkAndMarkVisibleRead(), 350);
      const t3 = setTimeout(() => checkAndMarkVisibleRead(), 800);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
  }, [notiOpen, notifications]);

  useEffect(() => {
    fetchNotifications(1, false);
    const interval = setInterval(() => {
      // Only auto-refresh top notifications if the dropdown is closed or on page 1
      if (!notiOpenRef.current && pageRef.current === 1) {
        fetchNotifications(1, false);
      }
    }, 7000);
    return () => clearInterval(interval);
  }, []);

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
    if (readProcessedRef.current.has(id)) return;
    readProcessedRef.current.add(id);

    setTotalNotifications((prev) => Math.max(0, prev - 1));
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );

    DataService.updateNotification(id).catch(() => {
      toast.error("Failed to update notification");
      readProcessedRef.current.delete(id);
      setTotalNotifications((prev) => prev + 1);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: false } : n))
      );
    });
  };

  const logMeOut = () => {
    logout();
    navigate("/");
  };

  const handleView = (n) => {
    switch (n.type) {
      case "officer_left_site": {
        const alertId =
          n.alertId?._id ||
          n.alertId ||
          n.locationAlertId ||
          n.checkoutAlertId ||
          n.referenceId ||
          n.entityId ||
          n.dataId ||
          n.id ||
          (n.clockId?._id || n.clockId) ||
          n._id;
        navigate(
          `/location-alerts${alertId ? `?id=${alertId}` : ""}`,
          { state: { notification: n, alertId } }
        );
        setNotiOpen(false);
        break;
      }
      case "late_officer":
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
      case "vacation_request": {
        const vacationId =
          n.vacationId?._id ||
          n.vacationId ||
          n.referenceId ||
          n.entityId ||
          n.dataId ||
          n.id ||
          n._id;
        navigate(
          `/officers/vacation-request${vacationId ? `?id=${vacationId}` : ""}`
        );
        setNotiOpen(false);
        break;
      }
      case "incident_report": {
        const incidentId =
          n.incidentId?._id ||
          n.incidentId ||
          n.referenceId ||
          n.entityId ||
          n.dataId ||
          n.id ||
          n._id;
        navigate(
          `/incident-reports${incidentId ? `?id=${incidentId}` : ""}`
        );
        setNotiOpen(false);
        break;
      }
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
      case "officer_left_site":
        return true;
      case "late_officer":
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
              {/* CHAT ICON */}
              <div
                className="position-relative me-2"
                onClick={() => navigate("/chat")}
                style={{ cursor: "pointer" }}
                title="Live Chat"
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#084e8a",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                  }}
                >
                  <i className="far fa-comments" style={{ fontSize: "16px" }} />
                </div>
                {unreadChatCount > 0 && (
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success"
                    style={{ fontSize: "10px", padding: "3px 6px" }}
                  >
                    {unreadChatCount}
                  </span>
                )}
              </div>

              {/* BELL ICON */}
              <div
                className="notiBell"
                onClick={() => setNotiOpen(!notiOpen)}
                ref={notiRef}
              >
                <i className="far fa-bell"></i>
                <span className="notiBubble">{totalNotifications || notifications.length}</span>

                {notiOpen && (
                  <div
                    className="notificationsDropdown"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <h5 className="notiHeading d-flex justify-content-between align-items-center">
                      <span style={{ color: "#fff" }}>Notifications</span>
                      {totalNotifications > 0 && (
                        <span style={{ fontSize: "11px", fontWeight: "normal", opacity: 0.8, color: '#fff' }}>
                          Total: {totalNotifications}
                        </span>
                      )}
                    </h5>

                    <div
                      className="notificationsList"
                      ref={listInnerRef}
                      onScroll={handleScroll}
                      style={{ maxHeight: "380px", overflowY: "auto" }}
                    >
                      {notifications.length === 0 && !loadingNotis ? (
                        <p className="text-center m-2">No notifications</p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n._id}
                            className="notiItem"
                            data-id={n._id}
                            data-isread={n.isRead ? "true" : "false"}
                            style={{
                              borderLeft: !n.isRead ? "3px solid #084e8a" : "3px solid transparent",
                              backgroundColor: !n.isRead ? "rgba(8, 78, 138, 0.04)" : "transparent",
                              transition: "all 0.3s ease",
                            }}
                          >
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

                      {loadingNotis && (
                        <div className="text-center p-2 text-muted" style={{ fontSize: "12px" }}>
                          <i className="fas fa-spinner fa-spin me-1"></i> Loading more...
                        </div>
                      )}

                      {hasMore && !loadingNotis && notifications.length > 0 && (
                        <div className="text-center p-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            style={{ fontSize: "11px", padding: "2px 10px", borderRadius: "12px" }}
                            onClick={() => {
                              const nextPage = page + 1;
                              setPage(nextPage);
                              fetchNotifications(nextPage, true);
                            }}
                          >
                            Load More
                          </button>
                        </div>
                      )}

                      {!hasMore && notifications.length > 0 && (
                        <div className="text-center p-2 text-muted" style={{ fontSize: "11px", opacity: 0.6 }}>
                          All notifications loaded
                        </div>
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
