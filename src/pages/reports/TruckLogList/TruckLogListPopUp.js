import React, { useEffect, useState, useRef } from "react";
import logo from "../../../images/logo.png";
import DataService from "../../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Loader from "../../../common/Loader";

const TruckLogListPopUp = ({ setDailyPopUp, selectedEdit }) => {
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
    getTruckCheckInById();
  }, []);

  const getTruckCheckInById = () => {
    setPreLoader(true);
    DataService.getTruckCheckInById(selectedEdit)
      .then((response) => {
        const responseData = response?.data?.data;
        setData(responseData);
        getAllComment(responseData?._id);
        setPreLoader(false);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
        setPreLoader(false);
      });
  };
  const getAllComment = (id) => {
    DataService.getAllCommentById(id, 6)
      .then((data) => {
        setCommentData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  const handleSelectChange = (e) => {
    setSelectedOption(e.target.value);
  };
  const handleRemoveImage = () => {
    setSelectedImage(null);
    document.getElementById("fileInput").value = null;
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    if (!selectedOption) {
      toast.error("Related Section is required.");
      setBtnloading(false);
      return;
    }
    if (!commentValue) {
      toast.error("Comment Value is required.");
      setBtnloading(false);
      return;
    }
    const postData = {
      relatedSection: selectedOption,
      comment: commentValue,
      adminId: userID,
      type: "6",
      reportId: data?._id,
    };

    DataService.addComment(postData)
      .then(() => {
        toast.success("Comment added successfully!");
        setSelectedOption("");
        setCommentValue("");
        setLoading(false);
        setBtnloading(false);
        setAddCommentPop(false);
        getAllComment(data?._id);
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
        toast.error(resMessage);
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

  const handleUpdateDailyActivity = () => {
    setLoading(true);
    setBtnLoading(true);
    const formData = new FormData();
    formData.append("attachments", selectedImage);
    formData.append("description", description);
    formData.append("userId", userID);

    DataService.updateTruckCheckIn(selectedEdit, formData)
      .then(() => {
        toast.success("Image added successfully!");
        setLoading(false);
        setBtnLoading(false);
        setAddCommentPop(false);
        getTruckCheckInById();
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
    DataService.deleteTruckCheckInImage(selectedEdit, imageId).then(
      () => {
        toast.success(`Image removed successfully`);
        setLoading(false);
        getTruckCheckInById();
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
            doc.text("Truck Log", 10, 10);
            doc.addImage(logo, "JPEG", 160, 5, 25, 15);
            doc.addImage(imgData, "JPEG", 10, 20, imgWidth, imgHeight);
            doc.setFontSize(10);
            doc.text(
              "Powered by SBG Reports",
              10,
              doc.internal.pageSize.height - 10
            );
            doc.save("Truck_Log.pdf");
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
              <h2 className="heading-daily-pop-up">Truck Log</h2>
              <div>
                <button className="print-btn" onClick={generatePDF}>
                  <i className="fas fa-print"></i> Print
                </button>
                {/* <button className="add-file-btn-daily" onClick={handleClick}>
                  <i className="far fa-arrow-alt-circle-up"></i> Add File
                </button> */}
                <button
                  className="add-file-btn-daily"
                  onClick={() => setAddImagePop(true)}
                >
                  <i className="far fa-arrow-alt-circle-up"></i> Add File
                </button>
                <input
                  id="fileInput"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                />
              </div>
            </div>
            <div className="inner-sec-daily-report-pop">
              <p className="grey-color m-0 p-2">
                <b>Time Zone: America/Los Angeles</b>
              </p>
              <div className="main-panel-sec ">
                <div className="panel-heding border-bottom">
                  <h4>DATE, CLIENT, & SITE</h4>
                </div>
                <div className="py-1">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Date Entered:</b>
                        </td>
                        <td className="remove-border">
                          {data?.createdAt
                            ? moment(data?.createdAt).format(
                                "MMM D, YYYY, h:mm:ss A"
                              )
                            : ""}
                        </td>
                      </tr>
                      <tr className="table-row-pop ">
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
                          {data?.clientSiteId?.clientId?.companyName}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>OFFICER INFORMATION</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Officer Name:</b>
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
                  <h4>TRUCK IN</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>In Date: </b>
                        </td>
                        <td className="remove-border">
                          {data?.createdAt
                            ? moment(data?.createdAt).format(
                                "MMM D, YYYY, h:mm:ss A"
                              )
                            : ""}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Company:</b>
                        </td>
                        <td className="remove-border">{data?.company}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>In Driver: </b>
                        </td>
                        <td className="remove-border">{data?.inDriver}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Tractor #: </b>
                        </td>
                        <td className="remove-border">
                          {data?.tractorNumber}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>LP #: </b>
                        </td>
                        <td className="remove-border"> {data?.LPNumber}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>VIN: </b>
                        </td>
                        <td className="remove-border"> {data?.VIN}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>In Trailer #: </b>
                        </td>
                        <td className="remove-border">
                          {data?.inTrailerNumber}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>In Seal : </b>
                        </td>
                        <td className="remove-border">{data?.inSealNumber} </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Dock / Bay #: </b>
                        </td>
                        <td className="remove-border">
                          {data?.dockBayNumber}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>In Notes: </b>
                        </td>
                        <td className="remove-border">{data?.inNotes} </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Signed In By:</b>
                        </td>
                        <td className="remove-border">
                          {data?.userId?.firstName}{" "}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>TRUCK OUT</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Out Date: </b>
                        </td>

                        <td className="remove-border">
                          {data?.outDate
                            ? moment(data?.outDate).format(
                                "MMM D, YYYY, h:mm:ss A"
                              )
                            : ""}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Out Driver:</b>
                        </td>
                        <td className="remove-border">{data?.outDriver}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Out Trailer #: </b>
                        </td>
                        <td className="remove-border">
                          {data?.outTrailerNumber}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Out Seal #: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          <td className="remove-border">
                            {data?.outSealNumber}
                          </td>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Out Notes: </b>
                        </td>
                        <td className="remove-border"> {data?.outNotes}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Signed Out By: </b>
                        </td>
                        <td className="remove-border">{data?.outUserId}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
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
                              onClick={() => confirmDelete(image._id)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))
                    : ""}
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>COMMENTS</h4>
                </div>
                <div className="inner-sec-middle-home">
                  <button
                    className="filter-button"
                    onClick={() => setAddCommentPop(true)}
                  >
                    <i className="fas fa-plus-circle client-add-icon"></i> Add
                    Comment
                  </button>
                </div>
                {addCommentPop && (
                  <div className="main-sec-popup ">
                    <div className="inner-sec-popup " data-aos="zoom-in">
                      <div className="top-bar-sec-pop-up top-bar-flex">
                        <h4>Add Comment</h4>
                        <i
                          className="fas fa-times"
                          onClick={() => setAddCommentPop(false)}
                        ></i>
                      </div>
                      <div className="middle-sec-commenr-pop">
                        <div className="d-flex justify-content-center p-2">
                          <div className="col-3 text-align-end">
                            <span className="red-icon">*</span>
                            <label>Related Section</label>
                          </div>
                          <div className="col-1"></div>
                          <div className="col-6">
                            <div style={{ maxHeight: "150px" }}>
                              <select
                                className="comment-list-sec-pop"
                                value={selectedOption}
                                onChange={handleSelectChange}
                              >
                                <option value="" disabled>
                                  -- Select Related Section --
                                </option>
                                <option value=" In Date">In Date</option>
                                <option value="Company">Company</option>
                                <option value="In Driver">In Driver</option>
                                <option value=" Tractor #">Tractor #</option>
                                <option value=" Incident Type">LP #</option>
                                <option value="VIN">VIN</option>
                                <option value="In Trailer #">
                                  In Trailer #
                                </option>
                                <option value="In Seal Number #">
                                  In Seal Number #
                                </option>
                                <option value="In Notes">In Notes</option>
                                <option value="Signed In By">
                                  Signed In By
                                </option>
                                <option value="Out Date">Out Date</option>
                                <option value="Out Driver">Out Driver</option>
                                <option value="Out Trailer #">
                                  Out Trailer #
                                </option>
                                <option value="Out Seal Number #">
                                  Out Seal Number #
                                </option>
                                <option value="Out Notes">Out Notes</option>
                                <option value="Signed Out By">
                                  Signed Out By
                                </option>
                                <option value="Dock / Bay #">
                                  Dock / Bay #
                                </option>
                                <option value="Photo">Photo</option>
                              </select>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex justify-content-center p-2">
                          <div className="col-3 text-align-end">
                            <span className="red-icon">*</span>
                            <label>Comment</label>
                          </div>
                          <div className="col-1"></div>
                          <div className="col-6">
                            <textarea
                              className="textarea-sec-comment-pop"
                              value={commentValue}
                              onChange={(e) => setCommentValue(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                      <form onSubmit={handleAddComment}>
                        <div className="pop-up-label-sec">
                          <div className="bottom-sec-pop-btn">
                            <div className="btn-sec-pop-up">
                              <button
                                className="filter-button padding-btn-pop"
                                type="submit"
                                disabled={btnloading}
                              >
                                {btnloading ? (
                                  <span className="spinner-border spinner-border-sm"></span>
                                ) : (
                                  <>
                                    <i className="far fa-check-circle"></i>{" "}
                                    Submit
                                  </>
                                )}
                              </button>
                              <button
                                className="filter-button padding-btn-pop"
                                onClick={() => setAddCommentPop(false)}
                              >
                                <i className="far fa-times-circle"></i> Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                <table className="table table-bordered table-margin">
                  <thead>
                    <tr className="client-table-border">
                      <th scope="col">Date</th>
                      <th scope="col">Entered By</th>
                      <th scope="col">Related Section</th>
                      <th scope="col">Comment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commentData && commentData.length > 0 ? (
                      commentData.map((item) => {
                        return (
                          <>
                            <tr className="padding-client-table">
                              <td>
                                {item?.createdAt
                                  ? moment(item.createdAt).format(
                                      "MMM D, YYYY, h:mm:ss A"
                                    )
                                  : "N/A"}
                              </td>
                              <td>{item?.adminId?.firstName}</td>
                              <td>{item?.relatedSection}</td>
                              <td>
                                {item?.comment
                                  ? item.comment
                                      .split(" ")
                                      .slice(0, 10)
                                      .join(" ") +
                                    (item.comment.split(" ").length > 10
                                      ? "..."
                                      : "")
                                  : "N/A"}
                              </td>
                            </tr>
                          </>
                        );
                      })
                    ) : (
                      <p>No data found...</p>
                    )}
                  </tbody>
                </table>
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

export default TruckLogListPopUp;
