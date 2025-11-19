import React from "react";
import moment from "moment";

const PrintMaintenanceData = ({ data, commentData, includePhotos = true }) => {
  return (
    <div className="inner-sec-daily-report-pop">
      {/* Time Zone and Table for ID, Date, Client, and Site */}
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
                  {data?.clientSiteId?.siteName}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Officer Information */}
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

      {/* Maintenance Request */}
      <div className="main-panel-sec">
        <div className="panel-heding border-bottom">
          <h4>MAINTENANCE REQUEST</h4>
        </div>
        <div className="py-2">
          <table className="ms-5 ">
            <tbody>
              <tr className="table-row-pop ">
                <td className="remove-border rigth-align-sec">
                  <b>Maintenance Type: </b>
                </td>
                <td className="remove-border">
                  {data?.maintenanceTypeId?.typeName}
                </td>
              </tr>
              <tr className="table-row-pop">
                <td className="remove-border rigth-align-sec">
                  <b>If Other, What Type:</b>
                </td>
                <td className="remove-border">{data?.typeIfOther}</td>
              </tr>
              <tr className="table-row-pop">
                <td className="remove-border rigth-align-sec">
                  <b>Details: </b>
                </td>
                <td className="remove-border">{data?.details}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Optional Photos Section */}
      {includePhotos && (
        <div className="main-panel-sec">
          <div className="panel-heding border-bottom">
            <h4>PHOTOS</h4>
          </div>
          <div className="image-sec-daily-activity">
            {data?.attachments && data.attachments.length > 0 ? (
              data.attachments.map((image, index) => (
                <div key={index} className="image-container d-flex mb-2">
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
                      {moment(image?.uploadedDate).format("MMM D, YYYY, h:mm:ss A")}
                    </p>
                    <p className="m-0">
                      <b>Description:</b>{" "}
                      {image.description || "No description available"}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p>No photos available.</p>
            )}
          </div>
        </div>
      )}

      {/* Comments Section */}
      <div className="main-panel-sec">
        <div className="panel-heding border-bottom">
          <h4>COMMENTS</h4>
        </div>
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
              commentData.map((item) => (
                <tr className="padding-client-table" key={item.id}>
                  <td>
                    {item?.createdAt
                      ? moment(item.createdAt).format("MMM D, YYYY, h:mm:ss A")
                      : "N/A"}
                  </td>
                  <td>{item?.adminId?.firstName}</td>
                  <td>{item?.relatedSection}</td>
                  <td>
                    {item?.comment
                      ? item.comment.split(" ").slice(0, 10).join(" ") +
                        (item.comment.split(" ").length > 10 ? "..." : "")
                      : "N/A"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No comments found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PrintMaintenanceData;
