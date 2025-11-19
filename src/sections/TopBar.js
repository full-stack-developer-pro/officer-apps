import React, { useState, useEffect, useRef } from "react";
import moment from "moment";
import Profile from "../images/profile.png";
import ProfileInner from "../images/profileInner.png";
import { useNavigate } from "react-router-dom";

const TopBar = ({ title, menu, subMenu, toggleSidebar }) => {
  const navigate = useNavigate();
  const [time, setTime] = useState(moment());
  const [profileOpen, setProfileOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const notiRef = useRef(null);

  const dummyNotifications = [
    {
      id: 1,
      title: "New Guard Added",
      desc: "Admin has added a new guard to your team.",
      time: "2 min ago",
    },
    {
      id: 2,
      title: "Shift Reminder",
      desc: "Your shift starts in 30 minutes.",
      time: "1 hour ago",
    },
    {
      id: 3,
      title: "Report Submitted",
      desc: "A daily report has been submitted by guard John.",
      time: "3 hours ago",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(moment());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Close notification popup on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notiRef.current && !notiRef.current.contains(e.target)) {
        setNotiOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const logMeOut = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <>
      <div className="topBarSec">
        <div className="row align-items-center">
          <div className="col-sm-5 d-flex align-items-center">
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

          <div className="col-sm-4 text-center">
            <span className="runningTime">
              <i className="far fa-clock" />{" "}
              {time.format("MMM D, YYYY, h:mm:ss A")}
            </span>
          </div>

          <div className="col-sm-3">
            <div className="userSec">
              {/* BELL ICON */}
              <div
                className="notiBell"
                onClick={() => setNotiOpen(!notiOpen)}
                ref={notiRef}
              >
                <i className="far fa-bell"></i>
                <span className="notiBubble">3</span>

                {notiOpen && (
                  <div className="notificationsDropdown">
                    <h5 className="notiHeading">Notifications</h5>
                    <div className="notificationsList">
                      {dummyNotifications.map((n) => (
                        <div key={n.id} className="notiItem">
                          <div className="notiLeftBorder"></div>
                          <div className="notiContent">
                            <h6>{n.title}</h6>
                            <p>{n.desc}</p>
                            <span className="notiTime d-block text-end">
                              <i className="far fa-clock me-1"></i>
                              {n.time}
                            </span>
                          </div>
                        </div>
                      ))}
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
                <span>securitybasegroup</span>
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
                        <h5 className="colorHeadFive">
                          <strong>securitybasegroup</strong>
                        </h5>
                        <p className="mb-1">info@securitybasegroup.com</p>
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
