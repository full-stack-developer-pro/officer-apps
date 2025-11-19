import React, { useEffect, useState, useRef } from "react";
import logo from "../../images/logo.png";
import DataService from "../../services/data.service";
import moment from "moment";
import { toast } from "react-toastify";
import FieldInspectionEditPop from "./FieldInspectionEditPop";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Loader from "../../common/Loader";

const FieldInspectionsReportPopUp = ({
  setDailyPopUp,
  selectedEdit,
  latitude,
  longitude,
  getfieldInspection,
}) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [commentData, setCommentData] = useState([]);
  const [btnloading, setBtnloading] = useState(false);
  const [fieldInspectionEditPop, setFieldInspectionEditPop] = useState(false);
  const userID = JSON.parse(localStorage.getItem("userId"));
  const [preLoader, setPreLoader] = useState(false);

  const siteId = selectedEdit;
  const latitudeField = latitude;
  const longitudeField = longitude;

  useEffect(() => {
    getIncedentReportById();
    getAllComment();
  }, []);

  const getIncedentReportById = () => {
    setPreLoader(true);
    DataService.getFieldInspectionById(selectedEdit, latitude, longitude)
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
  const getAllComment = () => {
    DataService.getAllCommentIncident()
      .then((data) => {
        setCommentData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    setBtnloading(true);
    const currentDate = new Date().toISOString();
    const formData = new FormData();
    formData.append("approvedBy", userID);
    formData.append("isApproved", "Yes");
    formData.append("approvedDate", currentDate);
    setLoading(true);
    DataService.updateFieldInspection(selectedEdit, formData)
      .then(() => {
        setBtnloading(false);
        toast.success("Field Inspection Updated Successfully!");
        setLoading(false);
        getIncedentReportById();
        getfieldInspection();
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
            doc.text("Field Inspection", 10, 10);
            doc.addImage(logo, "JPEG", 160, 5, 25, 15);
            doc.addImage(imgData, "JPEG", 10, 20, imgWidth, imgHeight);
            doc.setFontSize(10);
            doc.text(
              "Powered by SBG Reports",
              10,
              doc.internal.pageSize.height - 10
            );
            doc.save("Field_Inspection.pdf");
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
            <i
              className="fas fa-times"
              onClick={() => setDailyPopUp(false)}
            ></i>
          </div>
          <div className="main-sec-daily-report-pop">
            <div className="top-bar-flex border-botton-daily-report p-1">
              <h2 className="heading-daily-pop-up">Field Inspection</h2>
              <div>
                <button className="print-btn" onClick={generatePDF}>
                  <i className="fas fa-print"></i> Print
                </button>
                <button
                  className="print-btn"
                  onClick={() => setFieldInspectionEditPop(true)}
                >
                  <i className="fas fa-edit"></i> Edit
                </button>
                {data?.isApproved === "No" && (
                  <button className="print-btn" onClick={handleUpdate}>
                    <i
                      className="fas fa-check "
                      style={{ color: "white", fontSize: "14px" }}
                    ></i>{" "}
                    Approve
                  </button>
                )}
              </div>
            </div>
            <div className="inner-sec-daily-report-pop">
              <p className="grey-color m-0 p-2">
                <b>ID, DATE, CLIENT, & SITE</b>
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
                        <td className="remove-border">{data?._id}</td>
                      </tr>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Date Entered:</b>
                        </td>
                        <td className="remove-border">
                          {moment(data?.createdAt).format(
                            "MMM D, YYYY, h:mm:ss A"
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
                  <h4>OFFICER / ENTERED BY</h4>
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
                  <h4>DEVICE, TIME, AND LOCATION INFO</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Device Type: </b>
                        </td>
                        <td className="remove-border">{data?.deviceType}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Report Opene:</b>
                        </td>
                        <td className="remove-border">
                          {moment(data?.openedDateUtc).format(
                            "MMM D, YYYY, h:mm:ss A"
                          )}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Report Submitted: </b>
                        </td>
                        <td className="remove-border">
                          {moment(data?.createdAt).format(
                            "MMM D, YYYY, h:mm:ss A"
                          )}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Time Onsite: </b>
                        </td>
                        <td className="remove-border"> </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Location Opened: </b>
                        </td>
                        <td className="remove-border">
                          {data?.openedDistanceFromSiteFeet}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Location Submitted: </b>
                        </td>
                        <td className="remove-border">
                          {data?.createdDistanceFromSiteFeet}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Map: </b>
                        </td>
                        <td className="remove-border"> </td>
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
                          <b>Approved Date:</b>
                        </td>
                        <td className="remove-border">
                          {moment(data?.approvedDate).format(
                            "MMM D, YYYY, h:mm:ss A"
                          )}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Approved By: </b>
                        </td>
                        <td className="remove-border">
                          {data?.approvedBy?.firstName}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Visible to Client/Site: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          <td className="remove-border">
                            {data?.visibleToClientSite}
                          </td>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Last Modified Date: </b>
                        </td>
                        <td className="remove-border"> {data?.victimName}</td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Last Modified By: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          {data?.victimContactInfo}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="main-panel-sec">
                <div className="panel-heding border-bottom">
                  <h4>Field Inspection</h4>
                </div>
                <div className="py-2">
                  <table className="ms-5 ">
                    <tbody>
                      <tr className="table-row-pop ">
                        <td className="remove-border rigth-align-sec">
                          <b>Inspected Officer: </b>
                        </td>
                        <td className="remove-border">
                          {data?.inspectedOfficer?.firstName}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Inspected Officer - Other:</b>
                        </td>
                        <td className="remove-border">
                          {data?.whyPoliceNotCalled}
                        </td>
                      </tr>
                      <tr className="table-row-pop img-sec-field-inspection">
                        <td
                          className="remove-border rigth-align-sec "
                          style={{ verticalAlign: "top" }}
                        >
                          <b>Photo(s) of Officer: </b>
                        </td>
                        <td className="remove-border">
                          <td className="remove-border">
                            {data?.officerAttachments?.length > 0
                              ? data.officerAttachments.map((attachment) => (
                                  <img
                                    className="field-inspected-img"
                                    key={attachment._id}
                                    src={
                                      "https://officer-reports-backend.onrender.com" +
                                      attachment.url
                                    }
                                    alt="profile_img"
                                  />
                                ))
                              : ""}
                          </td>
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Alert: </b>
                        </td>
                        <td className="remove-border">
                          <span
                            style={{
                              color: data?.alert ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.alert ? "Yes" : "No"}
                          </span>
                          <br />{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If No, Describe: </b>
                        </td>
                        <td className="remove-border">{data?.alertDetail} </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Distracted: </b>
                        </td>
                        <td className="remove-border">
                          <span
                            style={{
                              color: data?.distracted ? "red" : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.distracted ? "Yes" : "No"}
                          </span>
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If Yes, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {data?.distractedDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Proper Uniform: </b>
                        </td>
                        <td className="remove-border">
                          <span
                            style={{
                              color: data?.properUniform ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.properUniform ? "Yes" : "No"}
                          </span>
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If No, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {data?.properUniformDetail}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Properly Groomed: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          <span
                            style={{
                              color: data?.properlyGroomed ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.properlyGroomed ? "Yes" : "No"}
                          </span>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If No, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {data?.properlyGroomedDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>All Valid Licenses: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          <span
                            style={{
                              color: data?.validLicenses ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.validLicenses ? "Yes" : "No"}
                          </span>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If No, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          {data?.validLicensesDetail}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Is DAR completed Properly?: </b>
                        </td>
                        <td className="remove-border">
                          <span
                            style={{
                              color:
                                data?.DARCompleted === true ||
                                data?.DARCompleted === "true"
                                  ? "grey"
                                  : data?.DARCompleted === "N/A"
                                  ? "grey"
                                  : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.DARCompleted === "N/A"
                              ? "N/A"
                              : data?.DARCompleted === true ||
                                data?.DARCompleted === "true"
                              ? "Yes"
                              : "No"}
                          </span>
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If No, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {data?.DARCompletedDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Does Officer know the Post Orders?: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          <span
                            style={{
                              color: data?.knowPostOrders ? "grey" : "red",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.knowPostOrders ? "Yes" : "No"}
                          </span>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If No, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {data?.knowPostOrdersDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>
                            Does the officer have payroll or administrative
                            questions?:{" "}
                          </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          <span
                            style={{
                              color: data?.adminQuestions ? "red" : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.adminQuestions ? "Yes" : "No"}
                          </span>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If Yes, what are they: </b>
                        </td>
                        <td className="remove-border">
                          {data?.adminQuestionDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Is company vehicle in good conditione: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          <span
                            style={{
                              color:
                                data?.vehicleGoodCondition === "false"
                                  ? "red"
                                  : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.vehicleGoodCondition === "false"
                              ? "No"
                              : data?.vehicleGoodCondition === "true"
                              ? "Yes"
                              : "N/A"}{" "}
                          </span>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If No, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {data?.vehicleConditionDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td
                          className="remove-border rigth-align-sec"
                          style={{ verticalAlign: "top" }}
                        >
                          <b>Photo(s) of Vehicle: </b>
                        </td>
                        <td className="remove-border">
                          {data?.vehicleAttachments?.length > 0
                            ? data.vehicleAttachments.map((attachment) => (
                                <img
                                  className="field-inspected-img"
                                  key={attachment._id}
                                  src={
                                    "https://officer-reports-backend.onrender.com" +
                                    attachment.url
                                  }
                                  alt="profile image"
                                />
                              ))
                            : ""}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Does the vehicle require service?: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          <span
                            style={{
                              color: !data?.vehicleServiceRequired
                                ? "grey"
                                : data?.vehicleServiceRequired === "N/A"
                                ? "grey"
                                : data?.vehicleServiceRequired
                                ? "red"
                                : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {!data?.vehicleServiceRequired
                              ? "N/A"
                              : data?.vehicleServiceRequired
                              ? "Yes"
                              : "No"}{" "}
                          </span>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If Yes, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {data?.vehicleServiceRequiredDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>
                            Vehicle Documents Present (Insurance, Gas,
                            Registration, etc)?:{" "}
                          </b>
                        </td>
                        <td className="remove-border">
                          <span
                            style={{
                              color: data?.vehicleDocsPresent ? "red" : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.vehicleDocsPresent ? "Yes" : "No"}
                          </span>{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>If Yes, Describe: </b>
                        </td>
                        <td className="remove-border">
                          {data?.vehicleDocsPresentDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Did you meet with the client?: </b>
                        </td>
                        <td className="remove-border">
                          <span
                            style={{
                              color: data?.meetClient ? "red" : "grey",
                              fontWeight: "bold",
                            }}
                          >
                            {data?.meetClient ? "Yes" : "No"}
                          </span>
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>
                            If Yes, are there New Instructions, Complaints, or
                            Notes:{" "}
                          </b>
                        </td>
                        <td className="remove-border">
                          {data?.meetClientDetail}{" "}
                        </td>
                      </tr>
                      <tr className="table-row-pop">
                        <td className="remove-border rigth-align-sec">
                          <b>Additional Comments: </b>
                        </td>
                        <td className="remove-border">
                          {" "}
                          {data?.additionalComments}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {fieldInspectionEditPop && (
        <>
          <FieldInspectionEditPop
            siteId={siteId}
            setFieldInspectionEditPop={setFieldInspectionEditPop}
            latitudField={latitudeField}
            longitudeField={longitudeField}
          />
        </>
      )}
    </>
  );
};

export default FieldInspectionsReportPopUp;
