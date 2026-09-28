import React from "react";

const Loader = ({ message = "Please Wait", subMessage = "Loading, please hold on..." }) => {
  return (
    <div className="preloader_outer">
      <div className="preLoader">
        <div className="preloader-spinner-wrap">
          <div className="preloader-spinner-ring"></div>
          <div className="preloader-spinner-pulse"></div>
          <i className="fas fa-shield-alt preloader-center-icon"></i>
        </div>
        <h4 className="preloader-title">{message}</h4>
        <p className="preloader-subtext">{subMessage}</p>
      </div>
    </div>
  );
};

export default Loader;
