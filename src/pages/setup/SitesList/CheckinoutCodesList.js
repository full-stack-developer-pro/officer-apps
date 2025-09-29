import React, { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";

const CheckinoutCodesList = () => {
  const params = useParams();
  const [addClientPop, setAddClientPop] = useState(false);
  const [editClientPop, setEditClientPop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [incidentData, setIncidentData] = useState([]);
  const [checkListById, setCheckListById] = useState([]);
  const [codeName, setCodeName] = useState("");
  const [checkListId, setCheckListId] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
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
    getcheckInOutCode();
  }, []);

  const getcheckInOutCode = () => {
    DataService.getcheckInOutCode(params?.id)
      .then((data) => {
        setIncidentData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Client Users types:", error);
      });
  };

  const handleAddClientUser = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const data = {
      codeName: codeName,
      clientSiteId: params?.id,
    };
    setLoading(true);
    DataService.addcheckInOutCode(data)
      .then(() => {
        toast.success(" Code Added Successfully!");
        setBtnloading(false);
        setLoading(false);
        setAddClientPop(false);
        setCodeName("");
        getcheckInOutCode();
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnloading(false);
        toast.error(resMessage, {});
      });
  };
  // const handleDownloadPdf = (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   DataService.downloadPdfCheckIn(params?.id)
  //     .then((response) => {
  //       const blob = new Blob([response.data], { type: "application/pdf" });
  //       const link = document.createElement("a");
  //       link.href = URL.createObjectURL(blob);
  //       link.download = "codes.pdf";
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);
  //       toast.success("PDF Downloaded Successfully!");
  //     })
  //     .catch((error) => {
  //       setLoading(false);
  //       const resMessage =
  //         (error.response &&
  //           error.response.data &&
  //           error.response.data.message) ||
  //         error.message ||
  //         error.toString();
  //       toast.error(resMessage, {});
  //     });
  // };
  const handleDownloadPdf = (e) => {
    e.preventDefault();
    setLoading(true);
  
    // Fetch the API data
    DataService.downloadPdfCheckIn(params?.id)
      .then((response) => {
        const pdf = new jsPDF();
        const qrCodes = response.data.data;
        let yPosition = 10; // Initial Y position for QR codes
  
        qrCodes.forEach((item, index) => {
          // Extract QR code, code name, ID, and site name
          const qrCodeImage = item.qrCodeUrl;
          const codeName = item.codeName;
          const siteName = item.clientSiteId?.siteName || 'N/A'; // Fallback if siteName is missing
          const id = item._id;
  
          // Add text: Code name, ID, and Site name
          pdf.text(`Code Name: ${codeName}`, 10, yPosition);
          pdf.text(`ID: ${id}`, 10, yPosition + 10);
          pdf.text(`Site Name: ${siteName}`, 10, yPosition + 20);
  
          // Add QR code image
          pdf.addImage(qrCodeImage, "PNG", 10, yPosition + 30, 50, 50);
  
          // Move Y position for the next QR code
          yPosition += 90; // Adjust to provide enough space for the next QR code
  
          // Add page if needed
          if (yPosition > 270 && index !== qrCodes.length - 1) {
            pdf.addPage();
            yPosition = 10;
          }
        });
  
        // Trigger download
        pdf.save("codes.pdf");
        toast.success("PDF Downloaded Successfully!");
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response && error.response.data && error.response.data.message) ||
          error.message ||
          error.toString();
        toast.error(resMessage, {});
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleEditFun = (id) => {
    setEditClientPop(true);
    getIncidentCheckListById(id);
    setCheckListId(id);
  };

  const getIncidentCheckListById = (id) => {
    DataService.getcheckInOutCodeById(id)
      .then((data) => {
        setCheckListById(data?.data?.data);
        setCodeName(data?.data?.data?.codeName);
      })
      .catch((error) => {
        console.error("Error fetching Client Users types:", error);
      });
  };

  const handleEditClientUser = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const data = {
      codeName: codeName,
      clientSiteId: params?.id,
    };
    setLoading(true);
    DataService.updatecheckInOutCode(checkListId, data)
      .then(() => {
        setEditClientPop(false);
        toast.success("User Edit Added Successfully!");
        setLoading(false);
        setCodeName("");
        setBtnloading(false);
        getcheckInOutCode();
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnloading(false);
        toast.error(resMessage, {});
      });
  };

  const handleDeleteUser = (userId, username) => {
    setLoading(true);
    DataService.deletePolicyManual(userId).then(
      () => {
        toast.success(`${username} deleted successfully`);
        getcheckInOutCode();
        setLoading(false);
      },
      (error) => {
        const resMessage =
          (error.response && error.response.data && error.response.data.msg) ||
          error.message ||
          error.toString();
        toast.error(resMessage, {});
        setLoading(false);
      }
    );
  };

  const confirmDelete = (userId, username) => {
    setDeleteUser({ userId, username });
  };

  const cancelDelete = () => {
    setDeleteUser(null);
  };

  const executeDelete = () => {
    if (deleteUser) {
      handleDeleteUser(deleteUser.userId, deleteUser.username);
      setDeleteUser(null);
    }
  };
  const [selectedQRCode, setSelectedQRCode] = useState(null);
  const [selectedCodeName, setSelectedCodeName] = useState("");

  const handleShowQRCode = (qrCodeUrl, codeName) => {
    setSelectedQRCode(qrCodeUrl);
    setSelectedCodeName(codeName); 
  };

  // Function to download the QR code
  const handleDownloadQRCode = () => {
    const link = document.createElement("a");
    link.href = selectedQRCode;
    link.download = "QRCode.png";
    link.click();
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
              <TopBar
                title="Check In Out Codes"
                toggleSidebar={toggleSidebar}
              />
      <div className="main-sec-allpage">
        <div className="top-bar-sec-flex">
          <h1> Home Depot - Check In/Out Codes</h1>
          <div className="right-sec-topbar-qr">
            <label className="label-1">
              <b>Label Size:</b>
            </label>
            {/* <label className="label-2">
              <input type="radio" name="labelSize" value="small" /> Small (1
              inch)
            </label>
            <label className="label-3">
              <input type="radio" name="labelSize" value="large" /> Large (1.5
              inch)
            </label> */}
            <button className="filter-button" onClick={handleDownloadPdf}>
              Download All QR Codes
            </button>
          </div>
        </div>
      </div>
      <div className="inner-sec-middle-home">
        <button className="filter-button" onClick={() => setAddClientPop(true)}>
          <i className="fas fa-plus-circle client-add-icon"></i> Add Check In/Out
          Code
        </button>
      </div>

      <table className="table table-bordered table-margin">
        <thead>
          <tr className="client-table-border">
            <th className="user-col-tabel-1" scope="col">
              Id
            </th>
            <th className="user-col-tabel-1" scope="col">
              CodeName
            </th>

            <th className="user-col-tabel-2" scope="col"></th>
          </tr>
        </thead>
        <tbody>
          {incidentData && incidentData.length > 0 ? (
            incidentData.map((item) => (
              <tr key={item._id} className="padding-client-table">
                <td>{item?._id}</td>
                <td>{item?.codeName}</td>
                <td>
                  <button
                    className="filter-button table-btn-margin"
                    onClick={() => handleEditFun(item?._id)}
                  >
                    <i className="far fa-clock"></i> Edit
                  </button>

                  <button
                    className="filter-button table-btn-margin"
                    onClick={() => confirmDelete(item?._id, item?.codeName)}
                  >
                    <i className="far fa-times-circle"></i> Delete
                  </button>

                  <button
                    className="filter-button table-btn-margin"
                    onClick={() =>
                      handleShowQRCode(item.qrCodeUrl, item.codeName)
                    }
                  >
                    QR Code
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3">No data available</td>
            </tr>
          )}
        </tbody>

        {selectedQRCode && (
          <>
            <div className="main-sec-popup">
              <div
                className="inner-sec-popup qr-code-pop-up "
                data-aos="zoom-in"
              >
                <div className="top-bar-sec-pop-up top-bar-flex bottom-style-pop">
                  <h4> Check In/Out QR Code</h4>
                  <i
                    className="fas fa-times"
                    onClick={() => setSelectedQRCode(false)}
                  ></i>
                </div>
                <p className="qr-code-pop-heading">{selectedCodeName}</p>
                <div className="qr-code-container">
                  <img src={selectedQRCode} alt="QR Code" />
                </div>
                <p
                  className="download-qr-sec qr-code-pop-heading"
                  onClick={handleDownloadQRCode}
                >
                  Download
                </p>
              </div>
            </div>
          </>
        )}
      </table>
</div>
</div>
      {/* ###################### add client pop up ############################################## */}

      {addClientPop && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup add-user-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add Code</h4>
              <i
                className="fas fa-times"
                onClick={() => setAddClientPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop">
                <div className="inner-sec-pop-label ">
                  <div className="left-side-pop-inner">
                    <label>Code Name</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={codeName}
                      onChange={(e) => setCodeName(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={handleAddClientUser}
                    disabled={btnloading}
                  >
                    {btnloading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      <>
                        <i className="far fa-check-circle"></i> Submit
                      </>
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setAddClientPop(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ###################### edit client pop up ############################################## */}

      {editClientPop && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup add-user-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Edit Code</h4>
              <i
                className="fas fa-times"
                onClick={() => setEditClientPop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width add-user-pop">
                <div className="inner-sec-pop-label ">
                  <div className="left-side-pop-inner">
                    <label>Code Name</label>
                  </div>
                  <div className="right-side-pop-inner">
                    <input
                      type="text"
                      value={codeName}
                      onChange={(e) => setCodeName(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={handleEditClientUser}
                    disabled={btnloading}
                  >
                    {btnloading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      <>
                        <i className="far fa-check-circle"></i> Update
                      </>
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setEditClientPop(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ######################################## delete user Pop Up ############################################### */}

      {deleteUser && (
        <div className="main_email_outer">
          <div className="delete_div_a">
            <div className="delete_div">
              <i
                id="exclamation_sign"
                className="fas fa-exclamation-triangle"
              ></i>
              <h3>Are you sure?</h3>
              <p>
                This action will delete all details about the Code,
                <br />
                You won’t be able to revert this!
              </p>
              <div className="button_div">
                <button
                  onClick={executeDelete}
                  type="button"
                  className="btn btn-danger"
                >
                  Yes, delete it
                </button>
                <button
                  onClick={cancelDelete}
                  type="button"
                  className="btn btn-outline-danger"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CheckinoutCodesList;
