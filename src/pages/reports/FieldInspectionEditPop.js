import React, { useState, useRef, useEffect } from "react";
// import logo from "../images/logo.png";
import { toast } from "react-toastify";
import DataService from "../../services/data.service";

const FieldInspectionEditPop = ({
  setFieldInspectionEditPop,
  siteId,
  latitudField,
  longitudeField,
}) => {
  const fileInputRef = useRef(null);
  const fileInputOfficerRef = useRef(null);
  const [file, setFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [incidentTypes, setIncidentTypes] = useState([]);
  const [data, setData] = useState([]);

  // ############################ get local store data ###################################

  const userId = JSON.parse(localStorage.getItem("userId"));
  const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
  const storedUserData = JSON.parse(localStorage.getItem("user"));

  // ###############################################################

  const [selectedOfficer, setSelectedOfficer] = useState("");
  const [otherOfficer, setOtherOfficer] = useState("");
  const [incidentSummary, setIncidentSummary] = useState("");
  const [policeCalled, setPoliceCalled] = useState("");
  const [fileData, setFileData] = useState([]);
  const [fileVehicleData, setFileVehicleData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [alert, setAlert] = useState("");
  const [alertDescribe, setAlertDescribe] = useState("");
  const [distracted, setDistracted] = useState("");
  const [distractedDescribe, setDistractedDescribe] = useState("");
  const [uniform, setUniform] = useState("");
  const [uniformDescribe, setUniformDescribe] = useState("");
  const [groomed, setGroomed] = useState("");
  const [groomedDescribe, setGroomedDescribe] = useState("");
  const [validLicenses, setValidLicenses] = useState("");
  const [validLicensesDes, setValidLicensesDes] = useState("");
  const [dAR, setDAR] = useState("");
  const [dARDes, setDARDes] = useState("");
  const [postOrders, setPostOrders] = useState("");
  const [postOrdersDes, setPostOrdersDes] = useState("");
  const [administrative, setAdministrative] = useState("");
  const [administrativeDes, setAdministrativeDes] = useState("");
  const [condition, setCondition] = useState("");
  const [conditionDes, setConditionDes] = useState("");
  const [service, setService] = useState("");
  const [serviceDes, setServiceDes] = useState("");
  const [documents, setDocuments] = useState("");
  const [documentsDes, setDocumentsDes] = useState("");
  const [client, setClient] = useState("");
  const [clientDes, setClientDes] = useState("");
  const [comments, setComments] = useState("");

  useEffect(() => {
    document.title = "Field Inspection";
    getfieldInspectionById();
  }, []);

  const handleButtonClick = () => {
    fileInputOfficerRef.current.click();
  };

  const handleVehicleClick = () => {
    fileInputRef.current.click();
  };

  // Handle officer file uploads
  const onFileChangeCapture = (e) => {
    const selectedFiles = Array.from(e.target.files);
    selectedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = (event) => {
        setFileData((prevData) => [
          ...prevData,
          { file, url: event.target.result },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Handle vehicle file uploads
  const onFileChangeCaptureVehicle = (e) => {
    const selectedFiles = Array.from(e.target.files);
    selectedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = (event) => {
        setFileVehicleData((prevData) => [
          ...prevData,
          { file, url: event.target.result },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Handle removing officer files
  const handleRemove = (index) => {
    setFileData((prevData) => prevData.filter((_, i) => i !== index));
  };

  // Handle removing vehicle files
  const handleRemoveVehicle = (index) => {
    setFileVehicleData((prevData) => prevData.filter((_, i) => i !== index));
  };

  // const handleButtonClick = () => {
  //   fileInputOfficerRef.current.click();
  // };
  // const handleVehicleClick = () => {
  //   fileInputRef.current.click();
  // };
  // const onFileChangeCapture = (e) => {
  //   const selectedFiles = Array.from(e.target.files);
  //   const updatedFileData = selectedFiles.map((file) => {
  //     const reader = new FileReader();
  //     reader.onloadend = (event) => {
  //       setFileData((prevData) => [
  //         ...prevData,
  //         { file, url: event.target.result },
  //       ]);
  //     };
  //     reader.readAsDataURL(file);
  //   });
  // };
  // const onFileChangeCaptureVehicle = (e) => {
  //   const selectedFiles = Array.from(e.target.files);
  //   const updatedFileData = selectedFiles.map((file) => {
  //     const reader = new FileReader();
  //     reader.onloadend = (event) => {
  //       setFileVehicleData((prevData) => [
  //         ...prevData,
  //         { file, url: event.target.result },
  //       ]);
  //     };
  //     reader.readAsDataURL(file);
  //   });
  // };

  // const handleRemove = (index) => {
  //   setFileData((prevData) => prevData.filter((_, i) => i !== index));
  // };
  // const handleRemoveVehicle = (index) => {
  //   setFileVehicleData((prevData) => prevData.filter((_, i) => i !== index));
  // };

  useEffect(() => {
    getIncidentType();
  }, []);

  const getIncidentType = () => {
    DataService.getOfficers()
      .then((data) => {
        setIncidentTypes(data?.data?.data);
        console.log(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };
  const getfieldInspectionById = () => {
    DataService.getFieldInspectionById(siteId, latitudField, longitudeField)
      .then((data) => {
        setOtherOfficer(data?.data?.data?.inspectedOfficerOther);
        setSelectedOfficer(data?.data?.data?.inspectedOfficer?._id);
        setData(data?.data?.data);
        const alertValue = data?.data?.data?.alert;
        setAlert(alertValue === "true" || alertValue === true);
        setAlertDescribe(data?.data?.data?.alertDetail);
        const distracted = data?.data?.data?.distracted;
        setDistracted(distracted === "true" || distracted === true);
        setDistractedDescribe(data?.data?.data?.distractedDetail);
        const properUniform = data?.data?.data?.properUniform;
        setUniform(properUniform === "true" || properUniform === true);
        setUniformDescribe(data?.data?.data?.properUniformDetail);
        const properlyGroomed = data?.data?.data?.properlyGroomed;
        setGroomed(properlyGroomed === "true" || properlyGroomed === true);
        setGroomedDescribe(data?.data?.data?.properlyGroomedDetail);
        const validLicenses = data?.data?.data?.validLicenses;
        setValidLicenses(validLicenses === "true" || validLicenses === true);
        setValidLicensesDes(data?.data?.data?.validLicensesDetail);
        const dARCompleted = data?.data?.data?.DARCompleted;
        setDAR(dARCompleted);
        setDARDes(data?.data?.data?.DARCompletedDetail);
        const knowPostOrders = data?.data?.data?.knowPostOrders;
        setPostOrders(knowPostOrders === "true" || knowPostOrders === true);
        setPostOrdersDes(data?.data?.data?.knowPostOrdersDetail);
        const adminQuestions = data?.data?.data?.adminQuestions;
        setAdministrative(adminQuestions === "true" || adminQuestions === true);
        setAdministrativeDes(data?.data?.data?.adminQuestionDetail);
        setCondition(data?.data?.data?.vehicleGoodCondition);
        setConditionDes(data?.data?.data?.vehicleDocsPresentDetail);
        setService(data?.data?.data?.vehicleServiceRequired);
        setServiceDes(data?.data?.data?.vehicleServiceRequiredDetail);
        setDocuments(data?.data?.data?.vehicleDocsPresent);
        setDocumentsDes(data?.data?.data?.vehicleConditionDetail);
        const meetClient = data?.data?.data?.meetClient;
        setClient(meetClient === "true" || meetClient === true);
        setClientDes(data?.data?.data?.meetClientDetail);
        setComments(data?.data?.data?.additionalComments);
        // const vehicleAttachments = data?.data?.data?.vehicleAttachments || [];
        // const filesFromAPI = vehicleAttachments.map((attachment) => ({
        //   file: { type: "image/" }, // You can set a placeholder file type
        //   url: attachment.url, // Assuming the API provides the correct URL
        // }));
        // setFileVehicleData(filesFromAPI);

        // const officerAttachments = data?.data?.data?.officerAttachments || [];
        // const officerFilesFromAPI = officerAttachments.map((attachment) => ({
        //   file: { type: "image/" }, // Assume placeholder type if needed
        //   url: attachment.url || attachment.path, // Use 'url' or fallback to 'path'
        // }));

        // setFileData(officerFilesFromAPI);
        const vehicleAttachments = data?.data?.data?.vehicleAttachments || [];
        const vehicleFilesFromAPI = vehicleAttachments.map((attachment) => ({
          file: { type: "image/" }, // Use a placeholder for type
          url: `https://officer-reports-backend.onrender.com${attachment.url}`, // Keep the base URL for vehicle images
        }));
        setFileVehicleData(vehicleFilesFromAPI);

        // Set officer attachments
        const officerAttachments = data?.data?.data?.officerAttachments || [];
        const officerFilesFromAPI = officerAttachments.map((attachment) => ({
          file: { type: "image/" }, // Use a placeholder for type
          url: `https://officer-reports-backend.onrender.com${
            attachment.url || attachment.path
          }`, // Keep the base URL for officer images
        }));
        setFileData(officerFilesFromAPI);
      })
      .catch((error) => {
        console.error("Error fetching observation types:", error);
      });
  };

  const handleSelectincidentTypes = (event) => {
    setSelectedOfficer(event.target.value);
  };

  const addFieldInspection = (e) => {
    e.preventDefault();
    setBtnloading(true);

    // Check if browser supports geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const createdLatitude = position.coords.latitude;
          const createdLongitude = position.coords.longitude;

          // Continue with the form submission
          // if (!alert) {
          //   toast.error("alert is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!distracted) {
          //   toast.error("Distracted is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!uniform) {
          //   toast.error("Proper Uniform is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!groomed) {
          //   toast.error("Properly Groomed is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!validLicenses) {
          //   toast.error("All Valid Licenses is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!dAR) {
          //   toast.error("Is DAR completed Properly is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!postOrders) {
          //   toast.error("Does Officer know the Post Orders is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!administrative) {
          //   toast.error(
          //     "Does the officer have payroll or administrative questions is required."
          //   );
          //   setBtnloading(false);
          //   return;
          // }
          // if (!condition) {
          //   toast.error("Is company vehicle in good condition is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!service) {
          //   toast.error("Does the vehicle require service is required.");
          //   setBtnloading(false);
          //   return;
          // }
          // if (!documents) {
          //   toast.error(
          //     "Vehicle Documents Present (Insurance, Gas, Registration is required."
          //   );
          //   setBtnloading(false);
          //   return;
          // }
          // if (!client) {
          //   toast.error("Did you meet with the client is required.");
          //   setBtnloading(false);
          //   return;
          // }

          // Prepare FormData
          const formData = new FormData();
          formData.append("inspectedOfficer", selectedOfficer);
          formData.append("inspectedOfficerOther", otherOfficer);
          formData.append("alert", alert);
          formData.append("alertDetail", alertDescribe);
          formData.append("distracted", distracted);
          formData.append("distractedDetail", distractedDescribe);
          formData.append("properUniform", uniform);
          formData.append("properUniformDetail", uniformDescribe);
          formData.append("properlyGroomed", groomed);
          formData.append("properlyGroomedDetail", groomedDescribe);
          formData.append("validLicenses", validLicenses);
          formData.append("validLicensesDetail", validLicensesDes);
          formData.append("DARCompleted", dAR);
          formData.append("DARCompletedDetail", dARDes);
          formData.append("knowPostOrders", postOrders);
          formData.append("knowPostOrdersDetail", postOrdersDes);
          formData.append("adminQuestions", administrative);
          formData.append("adminQuestionDetail", administrativeDes);
          formData.append("vehicleGoodCondition", condition);
          formData.append("vehicleConditionDetail", conditionDes);
          formData.append("vehicleServiceRequired", service);
          formData.append("vehicleServiceRequiredDetail", serviceDes);
          formData.append("vehicleDocsPresent", documents);
          formData.append("vehicleDocsPresentDetail", documentsDes);
          formData.append("meetClient", client);
          formData.append("meetClientDetail", clientDes);
          formData.append("additionalComments", comments);
          if (fileData.length > 0) {
            fileData.forEach(({ file }) => {
              formData.append("officerAttachments", file);
            });
          }
          if (fileVehicleData.length > 0) {
            fileVehicleData.forEach(({ file }) => {
              formData.append("vehicleAttachments", file);
            });
          }
          formData.append("createdLatitude", createdLatitude);
          formData.append("createdLongitude", createdLongitude);

          formData.append("clientSiteId", storedClientData?.testI);
          formData.append("userId", userId);
          DataService.updateFieldInspection(siteId, formData)
            .then((response) => {
              toast.success("Submitted successfully!");
              setBtnloading(false);
              getIncidentType();
            })
            .catch((error) => {
              toast.error("Submission failed. Please try again.");
              setBtnloading(false);
            });
        },
        (error) => {
          toast.error(
            "Unable to fetch location. Please enable location services."
          );
          setBtnloading(false);
        }
      );
    } else {
      toast.error("Geolocation is not supported by this browser.");
      setBtnloading(false);
    }
  };

  return (
    <>
      <div className="main-sec-popup">
        <div className="inner-sec-popup daily-activity-pop-width ">
          <div className="top-bar-sec-pop-up top-bar-flex border-botton-daily-report">
            <h4>Edit Report </h4>
            <i
              className="fas fa-times"
              onClick={() => setFieldInspectionEditPop(false)}
            ></i>
          </div>
          <div className="main-sec-landing-page">
            <div className="common-top-bar flex-sec mb-3">
              <h2 className="heading-color-landing ">Field Inspection</h2>
              {/* <img className="logo-top-bar" src={logo} alt="logo" /> */}
            </div>

            <div className="Officer-details-bar">
              <p>Field Inspection</p>
            </div>
            <div className="Shift-start-sec">
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Inspected Officer:<span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <select
                    className="main-select-field pointer mb-2 w-25"
                    value={selectedOfficer}
                    onChange={handleSelectincidentTypes}
                  >
                    <option value="" disabled>
                      Select Inspected Officer
                    </option>
                    {incidentTypes && incidentTypes.length > 0 ? (
                      incidentTypes.map((type) => (
                        <option key={type?._id} value={type?._id}>
                          {type?.firstName}
                        </option>
                      ))
                    ) : (
                      <option disabled>No incident types available</option>
                    )}
                  </select>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>Inspected Officer - Other:</label>
                </div>
                <div className="right-side-shift-sec">
                  <input
                    className="main-input-field"
                    type="text"
                    value={otherOfficer}
                    onChange={(e) => setOtherOfficer(e.target.value)}
                  />
                </div>
              </div>

              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>Photo(s) of Officer:</label>
                </div>
                <div className="right-side-shift-sec">
                  <div className="observation-sec-officer Photos-Videos-sec">
                    <button
                      className="common-border pointer"
                      onClick={handleButtonClick}
                    >
                      <i className="fas fa-plus-circle"></i> Add Photo, <br />{" "}
                      video, or Audio
                    </button>
                  </div>
                  <input
                    type="file"
                    ref={fileInputOfficerRef}
                    style={{ display: "none" }}
                    multiple
                    onChangeCapture={onFileChangeCapture}
                  />
                  {fileData.length > 0 && (
                    <div className="selected-file-sec">
                      {fileData.map((data, index) => (
                        <div key={index} className="inner-sec-select-files">
                          {data.file.type.startsWith("image/") && (
                            <>
                              <img
                                src={data.url}
                                alt="Officer Image"
                                className="w-25"
                              />
                            </>
                          )}
                          {data.file.type.startsWith("video/") && (
                            <>
                              <video controls width="500" src={data.url}>
                                Your browser does not support the video tag.
                              </video>
                            </>
                          )}
                          {data.file.type.startsWith("audio/") && (
                            <>
                              <audio controls>
                                <source src={data.url} type={data.file.type} />
                                Your browser does not support the audio element.
                              </audio>
                            </>
                          )}
                          <div className="remove-file-btn">
                            <button
                              onClick={() => handleRemove(index)}
                              className="remove-button common-border"
                            >
                              Remove
                            </button>
                          </div>
                          {/* <hr className="under-line-sec" /> */}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>Photo(s) of Officer:</label>
                </div>
                <div className="right-side-shift-sec">
                  <div className="observation-sec-officer Photos-Videos-sec">
                    <button
                      className="common-border pointer "
                      onClick={handleButtonClick}
                    >
                      <i className="fas fa-plus-circle"></i> Add Photo, <br />
                      video, or Audio
                    </button>
                  </div>
                  <input
                    type="file"
                    ref={fileInputOfficerRef}
                    style={{ display: "none" }}
                    multiple
                    onChangeCapture={onFileChangeCapture}
                  />
                  {fileData.length > 0 && (
                    <div className="selected-file-sec">
                      {fileData.map((data, index) => (
                        <div key={index} className="inner-sec-select-files">
                          {data.file.type.startsWith("image/") && (
                            <>
                              <img
                                src={`https://officer-reports-backend.onrender.com${data.url}`}
                                alt="Officer Image"
                                className="w-50"
                              />

                              <hr className="under-line-sec" />
                            </>
                          )}
                          {data.file.type.startsWith("video/") && (
                            <>
                              <video
                                controls
                                width="500"
                                src={`https://officer-reports-backend-6o1u.onrender.com/${data.url}`}
                              >
                                Your browser does not support the video tag.
                              </video>
                              <hr className="under-line-sec" />
                            </>
                          )}
                          {data.file.type.startsWith("audio/") && (
                            <>
                              <audio controls>
                                <source
                                  src={`https://officer-reports-backend.onrender.com${data.url}`}
                                  type={data.file.type}
                                />
                                Your browser does not support the audio element.
                              </audio>
                              <hr className="under-line-sec" />
                            </>
                          )}
                          <div className="remove-file-btn">
                            <button
                              onClick={() => handleRemove(index)}
                              className="remove-button common-border"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div> */}
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    alert: <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={alert === true} // Active Yes if alert is true
                      onChange={() => setAlert(true)} // Update state as true on change
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={alert === false} // Active No if alert is false
                      onChange={() => setAlert(false)} // Update state as false on change
                    />
                    No
                  </label>
                </div>
                {/* <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={alert === "true"}
                      onChange={(e) => setAlert(e.target.value)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={alert === "false"}
                      onChange={(e) => setAlert(e.target.value)}
                    />
                    No
                  </label>
                </div> */}
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If No, Describe:</label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={alertDescribe}
                    onChange={(e) => setAlertDescribe(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Distracted: <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={distracted === true}
                      onChange={(e) => setDistracted(true)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={distracted === false}
                      onChange={(e) => setDistracted(false)}
                    />
                    No
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If Yes, Describe: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={distractedDescribe}
                    onChange={(e) => setDistractedDescribe(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Proper Uniform: <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={uniform === true}
                      onChange={(e) => setUniform(true)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={uniform === false}
                      onChange={(e) => setUniform(false)}
                    />
                    No
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If No, Describe: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={uniformDescribe}
                    onChange={(e) => setUniformDescribe(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Properly Groomed: <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={groomed === true}
                      onChange={(e) => setGroomed(true)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={groomed === false}
                      onChange={(e) => setGroomed(false)}
                    />
                    No
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If No, Describe: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={groomedDescribe}
                    onChange={(e) => setGroomedDescribe(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    All Valid Licenses:{" "}
                    <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={validLicenses === true}
                      onChange={(e) => setValidLicenses(true)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={validLicenses === false}
                      onChange={(e) => setValidLicenses(false)}
                    />
                    No
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If No, Describe: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={validLicensesDes}
                    onChange={(e) => setValidLicensesDes(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Is DAR completed Properly?:{" "}
                    <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={dAR === "true"}
                      onChange={(e) => setDAR(e.target.value)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={dAR === "false"}
                      onChange={(e) => setDAR(e.target.value)}
                    />
                    No
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="N/A"
                      checked={dAR === "N/A"}
                      onChange={(e) => setDAR(e.target.value)}
                    />
                    N/A
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If No, Describe: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={dARDes}
                    onChange={(e) => setDARDes(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Does Officer know the Post Orders?:{" "}
                    <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={postOrders === true}
                      onChange={(e) => setPostOrders(true)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={postOrders === false}
                      onChange={(e) => setPostOrders(false)}
                    />
                    No
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If No, Describe: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={postOrdersDes}
                    onChange={(e) => setPostOrdersDes(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Does the officer have payroll or administrative questions?:{" "}
                    <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={administrative === true}
                      onChange={(e) => setAdministrative(true)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={administrative === false}
                      onChange={(e) => setAdministrative(false)}
                    />
                    No
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If Yes, what are they: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={administrativeDes}
                    onChange={(e) => setAdministrativeDes(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Is company vehicle in good condition?:{" "}
                    <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={condition === "true"}
                      onChange={(e) => setCondition(e.target.value)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={condition === "false"}
                      onChange={(e) => setCondition(e.target.value)}
                    />
                    No
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="N/A"
                      checked={condition === "N/A"}
                      onChange={(e) => setCondition(e.target.value)}
                    />
                    N/A
                  </label>
                </div>
              </div>

              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If No, Describe: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={conditionDes}
                    onChange={(e) => setConditionDes(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>Photo(s) of Vehicle:</label>
                </div>
                <div className="right-side-shift-sec">
                  <div className="observation-sec-officer Photos-Videos-sec">
                    <button
                      className="common-border pointer"
                      onClick={handleVehicleClick}
                    >
                      <i className="fas fa-plus-circle"></i> Add Photo, <br />{" "}
                      video, or Audio
                    </button>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    multiple
                    onChangeCapture={onFileChangeCaptureVehicle}
                  />
                  {fileVehicleData.length > 0 && (
                    <div className="selected-file-sec">
                      {fileVehicleData.map((data, index) => (
                        <div key={index} className="inner-sec-select-files">
                          {data.file.type.startsWith("image/") && (
                            <>
                              <img
                                src={data.url}
                                alt="Vehicle Image"
                                className="w-25"
                              />
                              <hr className="under-line-sec" />
                            </>
                          )}
                          {data.file.type.startsWith("video/") && (
                            <>
                              <video controls width="500" src={data.url}>
                                Your browser does not support the video tag.
                              </video>
                              <hr className="under-line-sec" />
                            </>
                          )}
                          {data.file.type.startsWith("audio/") && (
                            <>
                              <audio controls>
                                <source src={data.url} type={data.file.type} />
                                Your browser does not support the audio element.
                              </audio>
                              <hr className="under-line-sec" />
                            </>
                          )}
                          <div className="remove-file-btn">
                            <button
                              onClick={() => handleRemoveVehicle(index)}
                              className="remove-button common-border"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {/* <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>Photo(s) of Vehicle:</label>
                </div>
                <div className="right-side-shift-sec">
                  <div className="observation-sec-officer Photos-Videos-sec">
                    <button
                      className="common-border pointer "
                      onClick={handleVehicleClick}
                    >
                      <i className="fas fa-plus-circle"></i> Add Photo, <br />
                      video, or Audio
                    </button>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    multiple
                    onChangeCapture={onFileChangeCaptureVehicle}
                  />
                  {fileVehicleData.length > 0 && (
                    <div className="selected-file-sec">
                      {fileVehicleData.map((data, index) => (
                        <div key={index} className="inner-sec-select-files">
                          {data.file.type.startsWith("image/") && (
                            <>
                              <img
                                src={`https://officer-reports-backend.onrender.com${data.url}`}
                                alt="Vehicle Image"
                                className="w-50"
                              />
                              <hr className="under-line-sec" />
                            </>
                          )}
                          {data.file.type.startsWith("video/") && (
                            <>
                              <video
                                controls
                                width="500"
                                src={`https://officer-reports-backend.onrender.com${data.url}`}
                              >
                                Your browser does not support the video tag.
                              </video>
                              <hr className="under-line-sec" />
                            </>
                          )}
                          {data.file.type.startsWith("audio/") && (
                            <>
                              <audio controls>
                                <source
                                  src={`https://officer-reports-backend.onrender.com${data.url}`}
                                  type={data.file.type}
                                />
                                Your browser does not support the audio element.
                              </audio>
                              <hr className="under-line-sec" />
                            </>
                          )}
                          <div className="remove-file-btn">
                            <button
                              onClick={() => handleRemoveVehicle(index)}
                              className="remove-button common-border"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div> */}
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Does the vehicle require service?:{" "}
                    <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={service === "true"}
                      onChange={(e) => setService(e.target.value)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={service === "false"}
                      onChange={(e) => setService(e.target.value)}
                    />
                    No
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="N/A"
                      checked={service === "N/A"}
                      onChange={(e) => setService(e.target.value)}
                    />
                    N/A
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If Yes, Describe: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={serviceDes}
                    onChange={(e) => setServiceDes(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Vehicle Documents Present (Insurance, Gas, Registration,
                    etc)?: <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={documents === "true"}
                      onChange={(e) => setDocuments(e.target.value)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={documents === "false"}
                      onChange={(e) => setDocuments(e.target.value)}
                    />
                    No
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If Yes, what are they: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={documentsDes}
                    onChange={(e) => setDocumentsDes(e.target.value)}
                  />
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>
                    Did you meet with the client?:{" "}
                    <span className="required-icon"> * </span>
                  </label>
                </div>
                <div className="right-side-shift-sec">
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="true"
                      checked={client === true}
                      onChange={(e) => setClient(true)}
                    />
                    Yes
                  </label>
                  <label className="radio-field-sec">
                    <input
                      type="radio"
                      className="radio-field-sec"
                      value="false"
                      checked={client === false}
                      onChange={(e) => setClient(false)}
                    />
                    No
                  </label>
                </div>
              </div>
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>If Yes, what are they: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={clientDes}
                    onChange={(e) => setClientDes(e.target.value)}
                  />
                </div>
              </div>

              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field">
                  <label>Additional Comments: </label>
                </div>
                <div className="right-side-shift-sec">
                  <textarea
                    className="main-textarea-field"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="additionalnotes-sec">
              <div className="inner-shift-start-sec">
                <div className="left-side-shift-sec main-label-field"></div>
                <div className="right-side-shift-sec">
                  <div className="bottom-form-btn">
                    <button
                      className="form-btn-submit pointer"
                      onClick={addFieldInspection}
                      disabled={btnloading}
                    >
                      {btnloading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : (
                        " submit"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FieldInspectionEditPop;
