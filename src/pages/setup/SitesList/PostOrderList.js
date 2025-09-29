import React, { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import DataService from "../../../services/data.service";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
const styles = {
  input: {
    opacity: "0%",
    position: "absolute",
  },
};
const PostOrderList = () => {
  const inputFileRef = useRef();
  const imgRef = useRef(null);
  const [file, setFile] = useState(null);
  const [addressOne, setAddressOne] = useState("");
  const [addressTwo, setAddressTwo] = useState("");
  const [city, setCity] = useState("");
  const [provinceRegion, setProvinceRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [number, setNumber] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [maintenance, setMaintenance] = useState("");
  const [maintenanceNumber, setMaintenanceNumber] = useState("");
  const [police, setPolice] = useState("");
  const [policeNumber, setPoliceNumber] = useState("");
  const [towing, setTowing] = useState("");
  const [towingNumber, setTowingNumber] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [btnloading, setBtnloading] = useState(false);
  const [data, setData] = useState([]);
  const params = useParams();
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

  const onFileChangeCapture = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) {
      console.error(
        "Failed to execute 'readAsDataURL' on 'FileReader': parameter 1 is not of type 'Blob'. No file selected."
      );
      return;
    }

    setFile(selectedFile);

    const reader = new FileReader();
    reader.readAsDataURL(selectedFile);
    reader.onloadend = function () {
      imgRef.current.src = reader.result;
    };
  };

  const triggerFile = () => {
    inputFileRef.current.click();
  };
  const removeFile = () => {
    setFile(null);
    if (imgRef.current) {
      imgRef.current.src = "";
    }
    inputFileRef.current.value = null;
  };

  // const addPostOrder = (e) => {
  //   e.preventDefault();
  //   setBtnloading(true);

  //   if (!addressOne) {
  //     toast.error("Address 1 is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!city) {
  //     toast.error("City is required.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!provinceRegion) {
  //     toast.error("State/Province/Region.");
  //     setBtnloading(false);
  //     return;
  //   }
  //   if (!postalCode) {
  //     toast.error("Postal Code is required.");
  //     setBtnloading(false);
  //     return;
  //   }

  //   const formData = new FormData();
  //   formData.append("address1", addressOne);
  //   formData.append("address2", addressTwo);
  //   formData.append("city", city);
  //   formData.append("state", provinceRegion);
  //   formData.append("postalCode", postalCode);
  //   formData.append("phoneNo", number);
  //   formData.append("clientContact", clientContact);
  //   formData.append("clientPhone", clientPhone);
  //   formData.append("maintenance", maintenance);
  //   formData.append("maintenancePhone", maintenanceNumber);
  //   formData.append("policeContact", police);
  //   formData.append("policePhone", policeNumber);
  //   formData.append("towingContact", towing);
  //   formData.append("towingPhone", towingNumber);
  //   formData.append("postOrderComments", comment);

  //   if (file.length > 0) {
  //     file.forEach(({ file }) => {
  //       formData.append("attachments", file);
  //     });
  //   }

  //   DataService.addPostOrder(formData)
  //     .then((response) => {
  //       setFile([]);
  //       toast.success("Submitted successfully!");
  //       setBtnloading(false);
  //     })
  //     .catch((error) => {
  //       toast.error("Submission failed. Please try again.");
  //       setBtnloading(false);
  //     });
  // };
  const addPostOrder = (e) => {
    e.preventDefault();
    setBtnloading(true);

    if (!addressOne) {
      toast.error("Address 1 is required.");
      setBtnloading(false);
      return;
    }
    if (!city) {
      toast.error("City is required.");
      setBtnloading(false);
      return;
    }
    if (!provinceRegion) {
      toast.error("State/Province/Region is required.");
      setBtnloading(false);
      return;
    }
    if (!postalCode) {
      toast.error("Postal Code is required.");
      setBtnloading(false);
      return;
    }
    const postData = {
      address1: addressOne,
      address2: addressTwo,
      city: city,
      state: provinceRegion,
      postalCode: postalCode,
      phoneNo: number,
      clientContact: clientContact,
      clientPhone: clientPhone,
      maintenance: maintenance,
      maintenancePhone: maintenanceNumber,
      policeContact: police,
      policePhone: policeNumber,
      towingContact: towing,
      towingPhone: towingNumber,
      postOrderComments: comment,
    };

    DataService.updatePostOrder(params?.id, postData)
      .then((response) => {
        setFile([]);
        toast.success("Submitted successfully!");
        setBtnloading(false);
      })
      .catch((error) => {
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };

  useEffect(() => {
    getSitesById();
  }, []);

  const getSitesById = () => {
    DataService.getSitesById(params?.id)
      .then((data) => {
        setData(data?.data?.data);
        setAddressOne(data?.data?.data?.address1);
        setAddressTwo(data?.data?.data?.address2);
        setCity(data?.data?.data?.city);
        setProvinceRegion(data?.data?.data?.state);
        setPostalCode(data?.data?.data?.postalCode);
        setNumber(data?.data?.data?.phoneNo);
        setClientContact(data?.data?.data?.clientContact);
        setClientPhone(data?.data?.data?.clientPhone);
        setMaintenance(data?.data?.data?.maintenance);
        setMaintenanceNumber(data?.data?.data?.maintenancePhone);
        setPolice(data?.data?.data?.policeContact);
        setPoliceNumber(data?.data?.data?.policePhone);
        setTowing(data?.data?.data?.towingContact);
        setTowingNumber(data?.data?.data?.towingPhone);
        setComment(data?.data?.data?.postOrderComments);
      })
      .catch((error) => {
        console.error("Error fetching Client Users types:", error);
      });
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
            title="Post Orders"
            toggleSidebar={toggleSidebar}
          />
          <div className="main-sec-allpage">
            <div className="top-bar-sec-flex">
              <h1> Post Orders for Site: Home Depot</h1>
            </div>
            <div className="main-sec-profile">
              <div className=" profile-inner-sc-width">
                <div className="main-label-filed-pop profile-label-filed">
                  <label>
                    Address 1 <span className="redTick">*</span>
                  </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="text"
                    value={addressOne}
                    onChange={(e) => setAddressOne(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Address 2 </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="text"
                    value={addressTwo}
                    onChange={(e) => setAddressTwo(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>
                    City <span className="redTick">*</span>
                  </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>
                    State/Province/Region <span className="redTick">*</span>
                  </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="email"
                    value={provinceRegion}
                    onChange={(e) => setProvinceRegion(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>
                    Postal Code <span className="redTick">*</span>
                  </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="number"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Phone </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="text"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Client Contact </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="text"
                    value={clientContact}
                    onChange={(e) => setClientContact(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Phone </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="number"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Maintenance </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="text"
                    value={maintenance}
                    onChange={(e) => setMaintenance(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Phone </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="number"
                    value={maintenanceNumber}
                    onChange={(e) => setMaintenanceNumber(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Police</label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="text"
                    value={police}
                    onChange={(e) => setPolice(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Phone </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="number"
                    value={policeNumber}
                    onChange={(e) => setPoliceNumber(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Towing Co.</label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="text"
                    value={towing}
                    onChange={(e) => setTowing(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Phone </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <input
                    type="number"
                    value={towingNumber}
                    onChange={(e) => setTowingNumber(e.target.value)}
                  />
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <label>Comments </label>
                </div>
                <div className="main-label-filed-pop profile-label-filed">
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                {/* <div className="file-upload-sec">
              <button>
                <i className="fas fa-arrow-circle-up"></i> Upload File
              </button>
              <input
                type="file"
                ref={inputFileRef}
                style={styles.input}
                accept="image/*"
                onChangeCapture={onFileChangeCapture}
              />
            </div> */}
                <div className="file-upload-sec">
                  <button onClick={triggerFile}>
                    <i className="fas fa-arrow-circle-up"></i> Upload File
                  </button>
                  <input
                    type="file"
                    ref={inputFileRef}
                    style={{ display: "none" }}
                    accept="image/*"
                    onChange={onFileChangeCapture}
                  />
                  <div className="file-uploaded-sec">
                    {file && (
                      <>
                        <img
                          ref={imgRef}
                          alt="Selected File"
                          style={{ marginTop: "10px", maxWidth: "100%" }}
                        />
                      </>
                    )}
                    {file && (
                      <div className="remove-image-sec" onClick={removeFile}>
                        <i className="fas fa-times-circle"></i>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  className="main-btn"
                  onClick={addPostOrder}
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
    </>
  );
};

export default PostOrderList;
