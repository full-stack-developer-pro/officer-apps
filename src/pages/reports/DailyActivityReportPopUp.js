import React, { useEffect, useState, useRef } from "react";
import logo from "../../images/logo.png";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Loader from "../../common/Loader";

const DailyActivityReportPopUp = ({ setDailyPopUp, selectedEdit }) => {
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
    DailyActivityDetails();
  }, []);

  const DailyActivityDetails = () => {
    setPreLoader(true);
    DataService.getDailyActivityReportById(selectedEdit)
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
    DataService.getAllCommentById(id, 0)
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
      type: "0",
      reportId: data?._id,
    };

    DataService.addComment(postData)
      .then(() => {
        toast.success("Comment added successfully!");
        setLoading(false);
        setSelectedOption("");
        setCommentValue("");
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

    DataService.updateDailyActivityReport(selectedEdit, formData)
      .then(() => {
        toast.success("Image added successfully!");
        setLoading(false);
        setBtnLoading(false);
        setAddCommentPop(false);
        DailyActivityDetails();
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
    DataService.deletedailyActivityImage(selectedEdit, imageId).then(
      () => {
        toast.success(`Image removed successfully`);
        setLoading(false);
        DailyActivityDetails();
      },
      (error) => {
        const resMessage =
          (error.response && error.response.data && error.response.data.msg) ||
          error.message ||
          error.toString();
        toast.error(resMessage);
        setLoading(false);
      },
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
            doc.text("Daily Activity", 10, 10);
            doc.addImage(logo, "JPEG", 160, 5, 25, 15);
            doc.addImage(imgData, "JPEG", 10, 20, imgWidth, imgHeight);
            doc.setFontSize(10);
            doc.text(
              "Powered by SBG Reports",
              10,
              doc.internal.pageSize.height - 10,
            );
            doc.save("Daily_Activity.pdf");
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
        <div
          className="inner-sec-popup daily-activity-pop-width"
          data-aos="zoom-in"
        >
          <div className="top-bar-sec-pop-up top-bar-flex border-botton-daily-report">
            <h4> Report Details</h4>
            <i
              className="fas fa-times"
              onClick={() => setDailyPopUp(false)}
            ></i>
          </div>
          <div className="main-sec-daily-report-pop">
            <div className="top-bar-flex border-botton-daily-report p-1">
              <h2 className="heading-daily-pop-up">Daily Activity Report</h2>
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
                          {moment(data?.createdAt).format(
                            "MMM D, YYYY, h:mm:ss A",
                          )}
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
                  <h4>APPROVAL, VISIBILITY, LAST MODIFIED (INTERNAL)</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Is Approved: </b>
                        </td>
                        <td className="remove-border">{data?.isApproved}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Visible to Client/Site:</b>
                        </td>
                        <td className="remove-border">
                          {data?.visibleToClientSite}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Last Modified Date: </b>
                        </td>
                        <td className="remove-border"></td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Last Modified By: </b>
                        </td>
                        <td className="remove-border"> </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>OBSERVATIONS</h4>
                </div>
                <table className="table table-bordered table-margin">
                  <thead>
                    <tr className="client-table-border">
                      <th scope="col">#</th>
                      <th scope="col">Type</th>
                      <th scope="col">Comment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.observations && data.observations.length > 0 ? (
                      data.observations.map((item, index) => (
                        <tr key={item._id} className="padding-client-table">
                          <td>{index + 1}</td>
                          <td>{item.observationTypeId?.typeName || "N/A"}</td>
                          <td>{item.comment || "N/A"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4">No data found...</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>RELIEVING OFFICER INFORMATION</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>First Name: </b>
                        </td>
                        <td className="remove-border">
                          {data?.relievingOfficerFirstName}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Last Name:</b>
                        </td>
                        <td className="remove-border">
                          {data?.relievingOfficerLastName}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>ADDITIONAL NOTES</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Additional Notes: </b>
                        </td>
                        <td className="remove-border">
                          {data?.additionalNotes}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>PHOTOS</h4>
                </div>

                {/* <div
                  style={{
                    padding: "10px",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  {data?.attachments && data.attachments.length > 0
                    ? data.attachments.map((image, index) => (
                      <div key={index} className="image-container">
                        <div
                          style={{
                            maxHeight: "100px",
                            maxWidth: "100px",
                            objectFit: "contain",
                            overflow: "hidden",
                          }}
                        >
                          <img
                            // src={`https://officer-reports-backend.onrender.com${image.url}`}
                            src={image?.path}
                            alt={`Profile image ${index + 1}`}
                          />
                        </div>

                        <p className="m-0">
                          <b>Uploaded By:</b> {image?.userId?.firstName}
                        </p>
                        <p className="m-0">
                          <b>Date: </b>
                          {moment(image?.uploadedDate).format(
                            "MMM D, YYYY, h:mm:ss A",
                          )}
                        </p>
                        <p className="m-0">
                          <b>Description:</b>{" "}
                          {image.description || "No description available"}
                        </p>

                        <div>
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
                </div> */}

                <div className="d-flex gap-3 p-3">
                  {
                    data?.attachments?.length > 0 ? (
                      data?.attachments?.map((image, index) => (
                        <div key={index} className="card position-relative" style={{ width: "15rem" }}>
                          <button
                            onClick={() => confirmDelete(image._id)}
                            className="position-absolute btn btn-danger rounded-circle d-flex align-items-center justify-content-center p-0"
                            style={{ top: "-10px", right: "-10px", width: "25px", height: "25px", fontSize: "20px", zIndex: "99" }}
                          >
                            &times;
                          </button>

                          <div className="relative" style={{ overflow: "hidden" }}>
                            <img style={{ objectFit: "contain" }} src={image?.path} className="card-img-top ratio ratio-9x16" alt={`Profile image ${index + 1}`} />
                          </div>

                          <div className="card-body">
                            <p>{image?.userId?.firstName}</p>

                            <p>{image?.description}</p>

                            <p className="m-0">
                              <b>Uploaded By:</b> {image?.userId?.firstName}
                            </p>

                            <p className="m-0">
                              <b>Date: </b>
                              {moment(image?.uploadedDate).format(
                                "MMM D, YYYY, h:mm:ss A",
                              )}
                            </p>

                            <p className="m-0">
                              <b>Description:</b>{" "}
                              {image.description || "No description available"}
                            </p>
                          </div>
                        </div>
                      ))
                    ) :
                      <p>No data found...</p>
                  }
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
                            <select
                              className="comment-list-sec-pop"
                              value={selectedOption}
                              onChange={handleSelectChange}
                            >
                              <option value="" disabled>
                                -- Select Related Section --
                              </option>
                              <option value="Entire Report">
                                Entire Report
                              </option>
                              <option value="Post/Shift">Post/Shift</option>
                              <option value="Special Instructions">
                                Special Instructions
                              </option>
                              <option value="Post Items Received">
                                Post Items Received
                              </option>
                              <option value="Observation 1">
                                Observation 1
                              </option>
                              <option value="Relieving Officer Information">
                                Relieving Officer Information
                              </option>
                              <option value="Additional Notes">
                                Additional Notes
                              </option>
                              <option value="Photo">Photo</option>
                            </select>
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
                                    "MMM D, YYYY, h:mm:ss A",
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

export default DailyActivityReportPopUp;
