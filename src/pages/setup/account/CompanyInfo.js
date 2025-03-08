import React, { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../../sections/TopBar";
import Sidebar from "../../../sections/Sidebar";
import "../../../customCss/Account.css";
import DataService from "../../../services/data.service";
import { TextField, Autocomplete } from "@mui/material";
import Logo from "../../../images/sbg_logo.webp";
import { toast } from "react-toastify";
import Spinner from "../../../sections/Spinner";

const CompanyInfo = () => {
  const ref = useRef();
  const userId = JSON.parse(localStorage.getItem("userId"));
  useEffect(() => {
    document.title = "Company Info || Officer Apps";
    window.scrollTo(0, 0);
    getAllCountries();
  }, []);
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

  const [fileData, setFileData] = useState(null);
  const fileInputRef = useRef(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allCountry, setAllCountry] = useState([]);
  const [company, setCompany] = useState("");
  const [addressOne, setAddressOne] = useState("");
  const [addressTwo, setAddressTwo] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState(null);
  const [countryName, setCountryName] = useState("");
  const [printedLogo, setPrintedLogo] = useState("");
  const [details, setDetails] = useState("");
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adminData, setAdminData] = useState([]);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const getAllCountries = () => {
    DataService.getCountries()
      .then((data) => {
        const country = data?.data;
        setAllCountry(country);
        return country;
      })
      .then((country) => {
        if (country && userId) {
          getAdmin(country);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch country details", error);
      });
  };

  const getAdmin = (allCountryData) => {
    DataService.getAdminData(userId)
      .then((data) => {
        const profileData = data?.data?.data;
        setAdminData(profileData);
        setCompany(profileData?.companyName);
        setAddressOne(profileData?.address1);
        setAddressTwo(profileData?.address2);
        setCity(profileData?.city);
        setState(profileData?.state);
        const foundCountry = allCountryData?.find(
          (item) => item?.name?.common === profileData?.country
        );
        setCountry(foundCountry || null);
        setCountryName(profileData?.country);
        setPostalCode(profileData?.postalCode);
        if (profileData?.companyLogo?.url) {
          setPrintedLogo(
            `https://officer-reports-backend.onrender.com${profileData?.companyLogo?.url}`
          );
        }
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };
  const onFileChangeCapture = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 0) {
      const file = selectedFiles[0];
      const reader = new FileReader();
      reader.onloadend = (event) => {
        setFileData({ file, url: event.target.result });
      };
      reader.readAsDataURL(file);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !company ||
      !addressOne ||
      !city ||
      !state ||
      !postalCode ||
      !countryName
    ) {
      toast.error("Please Fill Required Fields!!");
      return false;
    }
    setLoading(true);
    setBtnLoading(true);
    const formData = new FormData();
    formData.append("companyName", company);
    formData.append("address1", addressOne);
    formData.append("address2", addressTwo);
    formData.append("city", city);
    formData.append("state", state);
    formData.append("postalCode", postalCode);
    formData.append("country", countryName);
    if (fileData) {
      formData.append("companyLogo", fileData?.file);
    }
    DataService.updateAdmin(userId, formData)
      .then(() => {
        toast.success("Profile Updated Successfully!!");
        setLoading(false);
        setBtnLoading(false);
        getAllCountries();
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

  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Company Info"
            menu="Setup"
            subMenu="Account"
            toggleSidebar={toggleSidebar}
          />
          <div className="accDetailsSec">
            <div className="row align-items-stretch">
              <div className="col-sm-3 text-center">
                <div className="profileImage" onClick={handleButtonClick}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    onChangeCapture={onFileChangeCapture}
                  />
                  {fileData && <img src={fileData?.url} alt="profileImgF" />}
                  {printedLogo && !fileData && (
                    <img
                      src={printedLogo}
                      onError={(e) => {
                        e.target.src = Logo;
                      }}
                      alt="profileImg"
                    />
                  )}
                </div>
              </div>
              <div className="col-sm-9">
                <div className="row">
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Company*"
                        variant="outlined"
                        fullWidth
                        size="small"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Address1*"
                        variant="outlined"
                        fullWidth
                        size="small"
                        value={addressOne}
                        onChange={(e) => setAddressOne(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Address2*"
                        variant="outlined"
                        fullWidth
                        size="small"
                        value={addressTwo}
                        onChange={(e) => setAddressTwo(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <Autocomplete
                        options={allCountry}
                        getOptionLabel={(option) => option?.name?.common}
                        value={country}
                        size="small"
                        sx={{ width: "100%", background: "#fff" }}
                        onChange={(event, newValue) => {
                          setCountry(newValue);
                          setCountryName(newValue?.name?.common);
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Select Country*"
                            variant="outlined"
                          />
                        )}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="State*"
                        variant="outlined"
                        fullWidth
                        size="small"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="City*"
                        variant="outlined"
                        fullWidth
                        size="small"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Postal Code*"
                        variant="outlined"
                        fullWidth
                        size="small"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-sm-12 text-right">
                    <button
                      className="btn btn-primary"
                      disabled={btnLoading}
                      onClick={handleSubmit}
                    >
                      {btnLoading ? <Spinner /> : "Submit"}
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

export default CompanyInfo;
