import { useState, useEffect } from "react";
import Logo from "../images/sbg_logo.webp";
import DashboardIcon from "../images/dashboard-icon.svg";
import SetupIcon from "../images/setup.svg";
import ClientIcon from "../images/client.svg";
import OfficerIcon from "../images/officers.svg";
import ReportIcon from "../images/reports.svg";
import TimeIcon from "../images/time.svg";
import HelpIcon from "../images/help.svg";
import OrganizationIcon from "../images/organizations.svg";
import TourTrackingIcon from "../images/tour-tracking.svg";
import { Link, useNavigate, useLocation } from "react-router-dom";
import DataService from "../services/data.service";
import MessageIcon from "../images/messagin.svg";
import AutomatedEmailIcon from "../images/automated-email.svg";
import GuardsListIcon from "../images/guards-list.svg";
import { useAuth } from "../authPages/AuthContext";

const Sidebar = ({ isSidebarOpen }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState([]);
  const [openInnerMenus, setOpenInnerMenus] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const logMeOut = () => {
    logout();
    navigate("/");
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = () => {
    DataService.getOfficers({ role: "organization", dropdown: true })
      .then((response) => {
        if (response.data.success) {
          setOrganizations(response.data.data || []);
        }
      })
      .catch((err) => {
        console.error("Error fetching organizations for sidebar", err);
      });
  };

  const currentPath = location.pathname + location.search;

  const handleToggle = (menuName) => {
    setOpenMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((m) => m !== menuName)
        : [...prev, menuName],
    );
  };

  const handleInnerToggle = (menuName) => {
    setOpenInnerMenus((prev) =>
      prev.includes(menuName)
        ? prev.filter((m) => m !== menuName)
        : [...prev, menuName],
    );
  };

  const isExactActiveLink = (item, path) => {
    if (!item?.link || item.link === "#") return false;
    return path === item.link;
  };

  const isActiveLink = (item, path) => {
    if (item?.link && item.link !== "#") {
      if (isExactActiveLink(item, path)) return true;
    }
    if (item?.submenu && item.submenu.length > 0) {
      return item.submenu.some((child) => isActiveLink(child, path));
    }
    return false;
  };

  const menuItems = [
    {
      title: "Dashboard",
      icon: DashboardIcon,
      link: "/dashboard",
      submenu: [],
    },
    {
      title: "Setup",
      icon: SetupIcon,
      link: "#",
      submenu: [
        {
          title: "Account",
          link: "#",
          submenu: [
            { title: "Company Info", link: "/setup/account/company-info" },
          ],
        },
        {
          title: "List Types",
          link: "#",
          submenu: [
            { title: "Equipment Types", link: "/equipment-type" },
            { title: "Incident Types", link: "/incident-type" },
            { title: "Maintenance Types", link: "/maintenance-type" },
            { title: "Observation Types", link: "/observation-type" },
            {
              title: "Parking Violation Types",
              link: "/parking-violation-type",
            },
            { title: "Visitor ID Types", link: "/visitorid-type" },
          ],
        },
        { title: "Policy Manual", link: "/policy-manual" },
        { title: "Call Center Reps", link: "/call-center-reps" },
      ],
    },
    {
      title: "Client & Site",
      icon: ClientIcon,
      link: "#",
      submenu: [
        {
          title: "Clients",
          link: "#",
          submenu: [
            { title: "All Clients", link: "/clients-site" },
            {
              title: "Active Clients",
              link: "#",
              submenu: [
                {
                  title: "Permanent Clients",
                  link: "/clients-site?temp=false&active=true",
                },
                {
                  title: "Temporary Clients",
                  link: "/clients-site?temp=true&active=true",
                },
              ],
            },
            {
              title: "Inactive Clients",
              link: "#",
              submenu: [
                {
                  title: "Permanent Clients",
                  link: "/clients-site?temp=false&active=false",
                },
                {
                  title: "Temporary Clients",
                  link: "/clients-site?temp=true&active=false",
                },
              ],
            },
          ],
        },
        {
          title: "Sites",
          link: "#",
          submenu: [
            { title: "All Sites", link: "/sites" },
            {
              title: "Active Sites",
              link: "#",
              submenu: [
                {
                  title: "Permanent Sites",
                  link: "/sites?temp=false&active=true",
                },
                {
                  title: "Temporary Sites",
                  link: "/sites?temp=true&active=true",
                },
              ],
            },
            {
              title: "Inactive Sites",
              link: "#",
              submenu: [
                {
                  title: "Permanent Sites",
                  link: "/sites?temp=false&active=false",
                },
                {
                  title: "Temporary Sites",
                  link: "/sites?temp=true&active=false",
                },
              ],
            },
          ],
        },
        { title: "Site Visit Feedbacks", link: "/site-visit-feedbacks" },
      ],
    },
    {
      title: "Organizations",
      icon: OrganizationIcon,
      link: "#",
      submenu: [
        {
          title: "Allied",
          link: "#",
          submenu: [
            {
              title: "Active",
              link: "#",
              submenu: [
                {
                  title: "Permanent",
                  link: "/organizations/manage-organizations?organizationGroup=Allied&isActive=true&isPermanent=true",
                },
                {
                  title: "Temporary",
                  link: "/organizations/manage-organizations?organizationGroup=Allied&isActive=true&isPermanent=false",
                },
              ],
            },
            {
              title: "Inactive",
              link: "#",
              submenu: [
                {
                  title: "Permanent",
                  link: "/organizations/manage-organizations?organizationGroup=Allied&isActive=false&isPermanent=true",
                },
                {
                  title: "Temporary",
                  link: "/organizations/manage-organizations?organizationGroup=Allied&isActive=false&isPermanent=false",
                },
              ],
            },
          ],
        },
        {
          title: "West Coast",
          link: "#",
          submenu: [
            {
              title: "Active",
              link: "#",
              submenu: [
                {
                  title: "Permanent",
                  link: "/organizations/manage-organizations?organizationGroup=West Coast&isActive=true&isPermanent=true",
                },
                {
                  title: "Temporary",
                  link: "/organizations/manage-organizations?organizationGroup=West Coast&isActive=true&isPermanent=false",
                },
              ],
            },
            {
              title: "Inactive",
              link: "#",
              submenu: [
                {
                  title: "Permanent",
                  link: "/organizations/manage-organizations?organizationGroup=West Coast&isActive=false&isPermanent=true",
                },
                {
                  title: "Temporary",
                  link: "/organizations/manage-organizations?organizationGroup=West Coast&isActive=false&isPermanent=false",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Officers",
      icon: OfficerIcon,
      link: "#",
      submenu: [
        {
          title: "Manage Officers",
          link: "#",
          submenu: [
            {
              title: "Active Officers",
              link: "#",
              submenu: [
                {
                  title: "Permanent Officers",
                  link: "/officers/manage-officers?temp=false&active=true",
                },
                {
                  title: "Temporary Officers",
                  link: "/officers/manage-officers?temp=true&active=true",
                },
              ],
            },
            {
              title: "Inactive Officers",
              link: "#",
              submenu: [
                {
                  title: "Permanent Officers",
                  link: "/officers/manage-officers?temp=false&active=false",
                },
                {
                  title: "Temporary Officers",
                  link: "/officers/manage-officers?temp=true&active=false",
                },
              ],
            },
            { title: "Fired Officers", link: "/officers/fired" },
          ],
        },
        {
          title: "Employee Disciplinary Action",
          link: "/officers/disciplinary-action",
        },
        {
          title: "Seperation Report",
          link: "/officers/seperation-reports",
        },
        { title: "Chat", link: "/chat" },
        { title: "Vacation Request", link: "/officers/vacation-request" },
        { title: "Time Sheets", link: "/officers/time-sheets" },
        // { title: "TimeSheets PDF", link: "/officers/time-sheet-pdf" },
        { title: "All Memos", link: "/officers/memo-reports" },
        { title: "Site Memos Report", link: "/officers/site-memo-reports" },
      ],
    },

    {
      title: "Reports",
      icon: ReportIcon,
      link: "#",
      submenu: [
        { title: "Site Activity Summary", link: "/site-activity" },
        { title: "Daily Activity Reports", link: "/daily-activity-reports" },
        { title: "Field Inspections", link: "/field-inspections" },
        { title: "Incident Analysis", link: "/incident-analysis" },
        { title: "Incident Reports", link: "/incident-reports" },
        { title: "Maintenance Requests", link: "/maintenance-requests" },
        { title: "Parking Violations", link: "/parking-violations" },
        { title: "Pass On Logs", link: "/pass-on-logs" },
        { title: "SOS Logs", link: "/sos-logs" },
        { title: "Temperature Logs", link: "/temperature-log" },
        { title: "Truck Logs", link: "/truck-logs" },
        { title: "Visitor Logs", link: "/visitor-logs" },
        { title: "Check In/Out Logs", link: "/check-in-out-logs" },
        { title: "Hourly Reports", link: "/hourly-reports" },
      ],
    },
    {
      title: "Tour Tracking",
      icon: TourTrackingIcon,
      link: "#",
      submenu: [
        {
          title: "Active Security Officer Tracker",
          link: "#",
          submenu: [{ title: "Live Feed", link: "/live-feed" }],
        },
        { title: "Tour Stop Report", link: "/tour-stop-scans" },
      ],
    },
    {
      title: "Time & Attendance",
      icon: TimeIcon,
      link: "#",
      submenu: [
        { title: "Schedule", link: "/schedule" },
        { title: "Call-off Schedules", link: "/call-off-schedules" },
        { title: "Clock In / Out Records", link: "/clock-in-out-records" },
        { title: "Officer Location Alerts", link: "/location-alerts" },
        {
          title: "Time Clock Summary Reports",
          link: "/time-clock-summary-reports",
        },
        { title: "Payroll", link: "/payroll" },
        { title: "Availability Schedules", link: "/availability-schedules" },
      ],
    },
    {
      title: "Manage Email Threads",
      icon: MessageIcon,
      link: "/officers/email-threads",
      submenu: [],
    },
    {
      title: "Manage Automated Emails",
      icon: AutomatedEmailIcon,
      link: "/officers/automated-emails",
      submenu: [],
    },
    {
      title: "Automated Email Logs",
      icon: AutomatedEmailIcon,
      link: "/officers/automated-email-logs",
      submenu: [],
    },
    {
      title: "Admin Notes",
      icon: AutomatedEmailIcon,
      link: "/admin-notes",
      submenu: [],
    },
    {
      title: "Guards List for Portal",
      icon: GuardsListIcon,
      link: "https://docs.google.com/spreadsheets/d/1Z21oRFtOKtdz8C4M9CIYl7sPIbUPioQk/edit?gid=1929838260#gid=1929838260",
      submenu: [],
    },
    {
      title: "Help",
      icon: HelpIcon,
      link: "#",
      submenu: [
        {
          title: "Contact Us",
          link: "https://www.securitybasegroup.com/contact-us/",
        },
      ],
    },
  ];

  const handleClose = () => {
    const btn = document.querySelector(".fa-bars");
    if (btn) {
      btn.click();
    }
  };

  return (
    <div className={`innerLeft ${isSidebarOpen ? "open" : "closed"}`}>
      <div
        className={`sidebarSec ${isSidebarOpen ? "sidebar-visible" : "sidebar-hidden"
          }`}
      >
        <div className="sidebarMobileClose" onClick={handleClose}>
          <i className="fas fa-times" />
        </div>
        <div className="sidebar-scroll-area">
          <img src={Logo} alt="logo" className="sidebar_logo" />
          <ul className="main_menu">
            {menuItems.map((item, index) => (
              <li
                key={index}
                onClick={() =>
                  item?.submenu?.length > 0 && handleToggle(item?.title)
                }
                className={
                  openMenus.includes(item?.title) || isActiveLink(item, currentPath)
                    ? "active"
                    : ""
                }
              >
                <Link to={item?.link} className="outerLink">
                  <span className="icon">
                    <img src={item?.icon} alt="sidebarIcon" />
                  </span>
                  <span className="title">{item?.title}</span>
                  {item?.submenu?.length > 0 && (
                    <span className="down_arrow">
                      <i
                        className={`fas ${openMenus.includes(item?.title) ||
                            isActiveLink(item, currentPath)
                            ? "fa-chevron-up"
                            : "fa-chevron-down"
                          }`}
                      />
                    </span>
                  )}
                </Link>

                {item?.submenu?.length > 0 && (
                  <ul
                    className={`submenuSec ${openMenus.includes(item?.title) || isActiveLink(item, currentPath)
                        ? "open"
                        : ""
                      }`}
                  >
                    {item?.submenu?.map((sub, subIndex) => {
                      const isLeaf = !sub?.submenu || sub.submenu.length === 0;
                      const isSubActive = isLeaf
                        ? isExactActiveLink(sub, currentPath)
                        : openInnerMenus.includes(sub?.title) || isActiveLink(sub, currentPath);
                      return (
                        <li
                          key={subIndex}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (sub?.submenu?.length > 0)
                              handleInnerToggle(sub?.title);
                          }}
                          className={
                            isLeaf
                              ? (isExactActiveLink(sub, currentPath) ? "activeLeaf" : "")
                              : (isSubActive ? "activeInner" : "")
                          }
                        >
                          <Link to={sub?.link}>
                            {sub?.title}
                            {sub?.submenu?.length > 0 && (
                              <span className="down_arrow">
                                <i
                                  className={`fas ${openInnerMenus.includes(sub?.title) ||
                                      isActiveLink(sub, currentPath)
                                      ? "fa-chevron-up"
                                      : "fa-chevron-down"
                                    }`}
                                />
                              </span>
                            )}
                          </Link>

                          {sub?.submenu?.length > 0 && (
                            <ul
                              className={`innerSubmenuSec ${openInnerMenus.includes(sub?.title) ||
                                  isActiveLink(sub, currentPath)
                                  ? "open"
                                  : ""
                                }`}
                            >
                              {sub?.submenu?.map((inner, innerIndex) => {
                                const isInnerLeaf = !inner?.submenu || inner.submenu.length === 0;
                                const isInnerActive = isInnerLeaf
                                  ? isExactActiveLink(inner, currentPath)
                                  : openInnerMenus.includes(inner?.title) || isActiveLink(inner, currentPath);
                                return (
                                  <li
                                    key={innerIndex}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (inner?.submenu?.length > 0)
                                        handleInnerToggle(inner?.title);
                                    }}
                                    className={
                                      isInnerLeaf
                                        ? (isExactActiveLink(inner, currentPath) ? "activeLeaf bottomActive" : "")
                                        : (isInnerActive ? "activeInnerGroup" : "")
                                    }
                                  >
                                    <Link to={inner?.link}>
                                      {inner?.title}
                                      {inner?.submenu?.length > 0 && (
                                        <span className="down_arrow">
                                          <i
                                            className={`fas ${openInnerMenus.includes(inner?.title) ||
                                                isActiveLink(inner, currentPath)
                                                ? "fa-chevron-up"
                                                : "fa-chevron-down"
                                              }`}
                                          />
                                        </span>
                                      )}
                                    </Link>

                                    {inner?.submenu?.length > 0 && (
                                      <ul
                                        className={`innerSubmenuSecDeep ${openInnerMenus.includes(inner?.title) ||
                                            isActiveLink(inner, currentPath)
                                            ? "open"
                                            : ""
                                          }`}
                                      >
                                        {inner?.submenu?.map((deep, deepIndex) => {
                                          const isDeepLeaf = !deep?.submenu || deep.submenu.length === 0;
                                          const isDeepActive = isDeepLeaf
                                            ? isExactActiveLink(deep, currentPath)
                                            : openInnerMenus.includes(deep?.title) || isActiveLink(deep, currentPath);
                                          return (
                                            <li
                                              key={deepIndex}
                                              className={
                                                isDeepLeaf
                                                  ? (isExactActiveLink(deep, currentPath) ? "activeLeaf bottomActiveDeep" : "")
                                                  : (isDeepActive ? "activeInnerGroup" : "")
                                              }
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                if (deep?.submenu?.length > 0)
                                                  handleInnerToggle(deep?.title);
                                              }}
                                            >
                                              <Link to={deep?.link}>
                                                {deep?.title}
                                                {deep?.submenu?.length > 0 && (
                                                  <span className="down_arrow">
                                                    <i
                                                      className={`fas ${openInnerMenus.includes(
                                                        deep?.title,
                                                      ) || isActiveLink(deep, currentPath)
                                                          ? "fa-chevron-up"
                                                          : "fa-chevron-down"
                                                        }`}
                                                    />
                                                  </span>
                                                )}
                                              </Link>

                                              {deep?.submenu?.length > 0 && (
                                                <ul
                                                  className={`innerSubmenuSecDeepMost ${openInnerMenus.includes(
                                                    deep?.title,
                                                  ) || isActiveLink(deep, currentPath)
                                                      ? "open"
                                                      : ""
                                                    }`}
                                                >
                                                  {deep?.submenu?.map(
                                                    (most, mostIndex) => (
                                                      <li
                                                        key={mostIndex}
                                                        className={
                                                          isExactActiveLink(most, currentPath)
                                                            ? "activeLeaf bottomActiveDeepMost"
                                                            : ""
                                                        }
                                                      >
                                                        <Link to={most?.link}>
                                                          {most?.title}
                                                        </Link>
                                                      </li>
                                                    ),
                                                  )}
                                                </ul>
                                              )}
                                            </li>
                                          );
                                        })}
                                      </ul>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="sidebar-sticky-footer">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={logMeOut}
          >
            <i className="fas fa-sign-out-alt"></i>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
