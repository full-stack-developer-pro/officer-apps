import React, { useEffect, useState, useRef } from "react";
import logo from "../../../images/logo.png";
import moment from "moment";
import { toast } from "react-toastify";
import DataService from "../../../services/data.service";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Loader from "../../../common/Loader";

const PassOnLogListPopUp = ({ setDailyPopUp, selectedEdit }) => {
  const [btnloading, setBtnloading] = useState(false);
  const [addCommentPop, setAddCommentPop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedOption, setSelectedOption] = useState("");
  const [commentValue, setCommentValue] = useState("");
  const [commentData, setCommentData] = useState([]);
  const [btnLoading, setBtnLoading] = useState(false);
  const userID = JSON.parse(localStorage.getItem("userId"));
  const [deleteUser, setDeleteUser] = useState(null);
  const [addImagePop, setAddImagePop] = useState(false);
  const [description, setDescription] = useState("");
  const [preLoader, setPreLoader] = useState(false);

  useEffect(() => {
    getPassOnLogById();
  }, []);

  const getPassOnLogById = () => {
    setPreLoader(true);
    DataService.getPassOnLogById(selectedEdit)
      .then((response) => {
        const responseData = response?.data?.data;
        setData(responseData);
        setPreLoader(false);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
        setPreLoader(false);
      });
  };

  // useEffect(() => {
  //   if (selectedImage) {
  //     handleUpdateDailyActivity();
  //   }
  // }, [selectedImage]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleClick = () => {
    document.getElementById("fileInput").click();
  };
  const handleRemoveImage = () => {
    setSelectedImage(null);
    document.getElementById("fileInput").value = null;
  };

  const handleUpdateDailyActivity = () => {
    setLoading(true);
    setBtnLoading(true);
    const formData = new FormData();
    formData.append("attachments", selectedImage);
    formData.append("description", description);
    formData.append("userId", userID);

    DataService.updatPassOnLog(selectedEdit, formData)
      .then(() => {
        toast.success("Image added successfully!");
        setLoading(false);
        setBtnLoading(false);
        setAddCommentPop(false);
        getPassOnLogById();
        setAddImagePop(false);
        setDescription("");
        setSelectedImage(null);
      })
      .catch((error) => {
        setLoading(false);
        const resMessage =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        setBtnLoading(false);
        toast.error(resMessage);
      });
  };

  const handleDeleteUser = (selectedEdit, imageId) => {
    setLoading(true);
    DataService.deletPassOnLogImage(selectedEdit, imageId).then(
      () => {
        toast.success(`Image removed successfully`);
        setLoading(false);
        getPassOnLogById();
      },
      (error) => {
        const resMessage =
          (error.response && error.response.data && error.response.data.msg) ||
          error.message ||
          error.toString();
        toast.error(resMessage);
        setLoading(false);
      }
    );
  };

  const confirmDelete = (imageId) => {
    setDeleteUser({ selectedEdit, imageId });
  };
  const cancelDelete = () => {
    setDeleteUser(null);
  };
  const executeDelete = () => {
    if (deleteUser) {
      handleDeleteUser(deleteUser.selectedEdit, deleteUser.imageId);
      setDeleteUser(null);
    }
  };
  const generatePDF = () => {
    setPreLoader(true);
    const loadImages = (element) => {
      const images = element.querySelectorAll("img");
      const promises = Array.from(images).map((img) => {
        return new Promise((resolve) => {
          if (img.complete) resolve();
          else img.onload = resolve;
        });
      });
      return Promise.all(promises);
    };
    const element = document.querySelector(".inner-sec-daily-report-pop");
    loadImages(element)
      .then(() => {
        html2canvas(element, {
          useCORS: true,
          logging: true,
        })
          .then((canvas) => {
            const imgData = canvas.toDataURL("image/jpeg");
            const imgWidth = 190;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            const doc = new jsPDF("p", "mm", "a4");
            doc.setFontSize(18);
            doc.text("Pass On Log", 10, 10);
            doc.addImage(logo, "JPEG", 160, 5, 25, 15);
            doc.addImage(imgData, "JPEG", 10, 20, imgWidth, imgHeight);
            doc.setFontSize(10);
            doc.text(
              "Powered by SBG Reports",
              10,
              doc.internal.pageSize.height - 10
            );
            doc.save("Pass_On_Log.pdf");
            setPreLoader(false);
          })
          .catch((error) => {
            console.error("Error capturing the element:", error);
            setPreLoader(false);
          });
      })
      .catch((error) => {
        console.error("Error loading images:", error);
        setPreLoader(false);
      });
  };
  return (
    <>
      {preLoader && <Loader />}
      <div className="main-sec-popup">
        <div className="inner-sec-popup daily-activity-pop-width ">
          <div className="top-bar-sec-pop-up top-bar-flex border-botton-daily-report">
            <h4> Report Details</h4>
            <i className="fas fa-times" onClick={() => setDailyPopUp(false)}></i>
          </div>
          <div className="main-sec-daily-report-pop">
            <div className="top-bar-flex border-botton-daily-report p-1">
              <h2 className="heading-daily-pop-up">Pass On Log</h2>
              <div>
                <button className="print-btn" onClick={generatePDF}>
                  <i className="fas fa-print"></i> Print
                </button>
                <button
                  className="add-file-btn-daily"
                  onClick={() => setAddImagePop(true)}
                >
                  <i className="far fa-arrow-alt-circle-up"></i> Add File
                </button>
                {/* <button className="add-file-btn-daily" onClick={handleClick}>
                  <i className="far fa-arrow-alt-circle-up"></i> Add File
                </button>
                <input
                  id="fileInput"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                /> */}
              </div>
            </div>
            <div className="inner-sec-daily-report-pop">
              <p className="grey-color m-0 p-2">
                <b>Time Zone: America/Los Angeles</b>
              </p>
              <div className="main-panel-sec ">
                <div className="panel-heding border-bottom">
                  <h4>ID, DATE, CLIENT, & SITE</h4>
                </div>
                <div className="py-1">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Internal ID:</b>
                        </td>
                        <td className="remove-border">52464</td>
                      </tr>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Date Entered:</b>
                        </td>
                        <td className="remove-border">
                          {moment(data?.createdAt).format("MMM D, YYYY, h:mm:ss A")}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Client:</b>
                        </td>
                        <td className="remove-border">
                          {data?.clientSiteId?.clientId?.companyName}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Site:</b>
                        </td>
                        <td className="remove-border">
                          <td className="remove-border">
                            {data?.clientSiteId?.siteName}
                          </td>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>ENTERED BY</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Entered By:</b>
                        </td>
                        <td className="remove-border rigth-align-sec">
                          {data?.userId?.firstName}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>Pass On Log</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Post/Shift: </b>
                        </td>
                        <td className="remove-border">{data?.postShift}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Note:</b>
                        </td>
                        <td className="remove-border">{data?.note}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>READ BY</h4>
                </div>
                {/* <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Post/Shift: </b>
                        </td>
                        <td className="remove-border">
                          {data?.violatorFirstName}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Note:</b>
                        </td>
                        <td className="remove-border">
                          {data?.violatorLastName}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div> */}
              </div>

              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>PHOTOS</h4>
                </div>
                <div className="image-sec-daily-activity">
                  {data?.attachments && data.attachments.length > 0
                    ? data.attachments.map((image, index) => (
                        <div
                          key={index}
                          className="image-container d-flex mb-2"
                        >
                          <div className="col-4">
                            <img
                              src={`https://officer-reports-backend.onrender.com${image.url}`}
                              alt={`Profile image ${index + 1}`}
                            />
                            <p className="m-0">
                              <b>Uploaded By:</b> {image?.userId?.firstName}
                            </p>
                            <p className="m-0">
                              <b>Date: </b>
                              {moment(image?.uploadedDate).format(
                                "MMM D, YYYY, h:mm:ss A"
                              )}
                            </p>
                            <p className="m-0">
                              <b>Description:</b>{" "}
                              {image.description || "No description available"}
                            </p>
                          </div>
                          <div className="col-1"></div>
                          <div className="colo-2">
                            <button
                              className="remove-btn-image"
                              onClick={() => confirmDelete(image?._id)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))
                    : ""}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {addImagePop && (
        <div className="main-sec-popup">
          <div className="inner-sec-popup add-image-des-sec" data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add File Description</h4>
              <i
                className="fas fa-times"
                onClick={() => setAddImagePop(false)}
              ></i>
            </div>
            <div className="p-2">
              <button className="add-file-btn-daily me-2" onClick={handleClick}>
                Add Image
              </button>
              {selectedImage && (
                <button
                  className="add-file-btn-daily"
                  onClick={handleRemoveImage}
                >
                  Remove Image
                </button>
              )}

              <input
                id="fileInput"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              {selectedImage && (
                <div style={{ marginTop: "10px" }}>
                  <img
                    src={URL.createObjectURL(selectedImage)}
                    alt="Selected"
                    style={{ maxWidth: "100%", maxHeight: "200px" }}
                  />
                </div>
              )}

              <div className="mt-2">
                <label>Enter a description for the file (not required)::</label>
              </div>
              <div>
                <textarea
                  className="desc-add-image-sec"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="pop-up-label-sec">
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={handleUpdateDailyActivity}
                    disabled={btnLoading}
                  >
                    {btnLoading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      <>
                        <i className="far fa-check-circle"></i> Submit
                      </>
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setAddImagePop(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
                This action will delete all details about the Image,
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

export default PassOnLogListPopUp;
