import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import {
  TextField,
  Autocomplete,
  FormControlLabel,
  Checkbox,
  Button,
  Typography,
  Stack,
  Card,
  CardContent,
} from "@mui/material";
import { v4 as uuidv4 } from "uuid";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import DataService from "../../services/data.service";
import { Link } from "react-router-dom";
import ProfilePhoto from "../../images/profile_img.png";
import NotFound from "../../images/no-data-found.jpeg";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import Spinner from "../../sections/Spinner";
import dayjs from "dayjs";
import { useAuth } from "../../authPages/AuthContext";
import { Modal } from "react-bootstrap";
import moment from "moment";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { DISCIPLINARY_PDF_COORDS as COORDS } from "../../constants/pdfCoordinates/disciplinary";

const EditOfficer = () => {
  const navigate = useNavigate();
  const params = useParams();
  const userID = JSON.parse(localStorage.getItem("userId"));
  const ref = useRef();
  const { role } = useAuth();
  const fileInputRef = useRef(null);
  const [fileData, setFileData] = useState(null);
  const [allOrganizations, setAllOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [allSites, setAllSites] = useState([]);
  const [btnLoading, setBtnLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedTab, setSelectedTab] = useState("profile");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [hireDate, setHireDate] = useState(null);
  const [userName, setUserName] = useState("");
  const [addressOne, setAddressOne] = useState("");
  const [addressTwo, setAddressTwo] = useState("");
  const [city, setCity] = useState("");
  const [addState, setAddState] = useState("");
  const [country, setCountry] = useState(null);
  const [countryName, setCountryName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [allCountry, setAllCountry] = useState([]);
  const [isSuper, setIsSuper] = useState(false);
  const [permission, setPermission] = useState(false);
  const [printedLogo, setPrintedLogo] = useState(true);
  const [selectedSites, setSelectedSites] = useState([]);
  const [empNumber, setEmpNumber] = useState("");
  const [maxWeeks, setMaxWeeks] = useState("");
  const [overTimeWeeklyDis, setOverTimeWeeklyDis] = useState(true);
  const [overTimeWeeklyVal, setOverTimeWeeklyVal] = useState(40);
  const [overTimeDailyDis, setOverTimeDailyDis] = useState(false);
  const [overTimeDailyVal, setOverTimeDailyVal] = useState("");
  const [overTimeDailyTwoDis, setOverTimeDailyTwoDis] = useState(false);
  const [overTimeDailyTwoVal, setOverTimeDailyTwoVal] = useState("");
  const [regularRate, setRegularRate] = useState(0);
  const [overTimeRate, setOverTimeRate] = useState(0);
  const [overTimeTwoRate, setOverTimeTwoRate] = useState(0);
  const [notes, setNotes] = useState("");
  const [isTemporary, setIsTemporary] = useState(false);
  const [documentDetails, setDocumentDetails] = useState([]);
  const [appearances, setAppearances] = useState([]);
  const [appearancesLoading, setAppearancesLoading] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedAppearancePhotos, setSelectedAppearancePhotos] = useState([]);
  const [isArmed, setIsArmed] = useState(false);
  const [disciplinaryActions, setDisciplinaryActions] = useState([]);
  const [disciplinaryLoading, setDisciplinaryLoading] = useState(false);
  const [memos, setMemos] = useState([]);
  const [memosLoading, setMemosLoading] = useState(false);

  useEffect(() => {
    document.title = "Edit Officer || Officer Apps";
    window.scrollTo(0, 0);
    loadData();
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

  useEffect(() => {
    if (selectedTab === "appearances" && params?.id) {
      fetchAppearances();
    }
  }, [selectedTab, params?.id]);

  const fetchAppearances = async () => {
    setAppearancesLoading(true);
    try {
      const res = await DataService.getOfficerPhotos(params.id);
      if (res.data.success) {
        let data = res.data.data;
        if (data && !Array.isArray(data)) {
          data = [data];
        }
        setAppearances(data || []);
      }
    } catch (error) {
      console.error("Error fetching appearances:", error);
    } finally {
      setAppearancesLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTab === "disciplinary_actions" && params?.id) {
      fetchDisciplinaryActions();
    }
  }, [selectedTab, params?.id]);

  const fetchDisciplinaryActions = async () => {
    setDisciplinaryLoading(true);
    try {
      const res = await DataService.getDisciplinaryActionsByOfficerId(
        params.id,
      );
      setDisciplinaryActions(res?.data?.data || []);
    } catch (error) {
      console.error("Error fetching disciplinary actions:", error);
    } finally {
      setDisciplinaryLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTab === "memos" && params?.id) {
      fetchMemos();
    }
  }, [selectedTab, params?.id]);

  const fetchMemos = async () => {
    setMemosLoading(true);
    try {
      const res = await DataService.getAllMemosWithStatus("", params.id);
      setMemos(res?.data?.data || []);
    } catch (error) {
      console.error("Error fetching memos:", error);
    } finally {
      setMemosLoading(false);
    }
  };
  const handleViewPdf = async (action) => {
    try {
      const existingPdfBytes = await fetch(
        "/Disciplinary-action-report.pdf",
      ).then((res) => res.arrayBuffer());
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];
      const { height } = firstPage.getSize();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const drawText = (text, x, y, size = 10) => {
        if (!text) return;
        firstPage.drawText(String(text), {
          x,
          y: height - y,
          size,
          font,
          color: rgb(0, 0, 0),
        });
      };

      const drawCheck = (condition, x, y) => {
        if (condition) {
          const startX = x - 2;
          const startY = height - y + 2;
          firstPage.drawLine({
            start: { x: startX, y: startY + 4 },
            end: { x: startX + 4, y: startY },
            thickness: 1.5,
            color: rgb(0, 0, 0),
          });
          firstPage.drawLine({
            start: { x: startX + 4, y: startY },
            end: { x: startX + 10, y: startY + 10 },
            thickness: 1.5,
            color: rgb(0, 0, 0),
          });
        }
      };

      drawText(
        action.employeeName,
        COORDS.employeeName.x,
        COORDS.employeeName.y,
      );
      drawText(action.position, COORDS.positionPost.x, COORDS.positionPost.y);
      drawText(
        action.hireDate ? moment(action.hireDate).format("MM-DD-YYYY") : "",
        COORDS.hireDate.x,
        COORDS.hireDate.y,
      );
      drawText(
        action.incidentDate
          ? moment(action.incidentDate).format("MM-DD-YYYY")
          : "",
        COORDS.dateOfIncident.x,
        COORDS.dateOfIncident.y,
      );
      drawText(
        action.reportDate ? moment(action.reportDate).format("MM-DD-YYYY") : "",
        COORDS.dateOfReport.x,
        COORDS.dateOfReport.y,
      );
      drawText(
        action.supervisorName,
        COORDS.supervisorName.x,
        COORDS.supervisorName.y,
      );

      action.violations?.forEach((v) => {
        const coord = COORDS.violations[v];
        if (coord) drawCheck(true, coord.x, coord.y);
      });

      if (action.otherViolation) {
        drawCheck(true, COORDS.violations.Other.x, COORDS.violations.Other.y);
        drawText(
          action.otherViolation,
          COORDS.violations.Other.textX,
          COORDS.violations.Other.textY,
        );
      }

      const offenseLevels = Array.isArray(action.offenseLevel)
        ? action.offenseLevel
        : [action.offenseLevel];
      offenseLevels.forEach((level) => {
        const coord = COORDS.offenseLevels[level];
        if (coord) drawCheck(true, coord.x, coord.y);
      });

      action.disciplinaryAction?.actions?.forEach((a) => {
        const coord = COORDS.actions[a];
        if (coord) {
          drawCheck(true, coord.x, coord.y);
          if (a === "Suspension" && action.disciplinaryAction?.suspensionDays) {
            drawText(
              action.disciplinaryAction.suspensionDays,
              coord.daysX,
              coord.daysY,
            );
          }
        }
      });

      if (action.description) {
        const wrapText = (text, maxWidth, font, fontSize) => {
          const sanitizedText = text
            .replace(/\r?\n|\r/g, " ")
            .replace(/\u2011/g, "-");
          const words = sanitizedText.split(" ");
          let line = "";
          const result = [];
          for (let n = 0; n < words.length; n++) {
            let testLine = line + words[n] + " ";
            let testWidth = font.widthOfTextAtSize(testLine, fontSize);
            if (testWidth > maxWidth && n > 0) {
              if (font.widthOfTextAtSize(words[n], fontSize) > maxWidth) {
                let currentWord = words[n];
                while (currentWord.length > 0) {
                  let i = 0;
                  while (
                    i < currentWord.length &&
                    font.widthOfTextAtSize(
                      line + currentWord.substring(0, i + 1),
                      fontSize,
                    ) <= maxWidth
                  ) {
                    i++;
                  }
                  if (i === 0 && line === "") {
                    result.push(currentWord.substring(0, 1));
                    currentWord = currentWord.substring(1);
                  } else if (i === 0) {
                    result.push(line.trim());
                    line = "";
                  } else {
                    result.push((line + currentWord.substring(0, i)).trim());
                    currentWord = currentWord.substring(i);
                    line = "";
                  }
                }
              } else {
                result.push(line.trim());
                line = words[n] + " ";
              }
            } else {
              line = testLine;
            }
          }
          if (line.trim()) result.push(line.trim());
          return result;
        };

        const wrappedLines = wrapText(
          action.description,
          COORDS.description.maxWidth || 450,
          font,
          10,
        );
        wrappedLines.forEach((line, i) => {
          if (i < 5) {
            drawText(
              line,
              COORDS.description.x,
              COORDS.description.y + i * COORDS.description.lineHeight,
            );
          }
        });
      }

      if (action.employeeSignature?.name) {
        try {
          const sigImg = await pdfDoc.embedPng(action.employeeSignature.name);
          firstPage.drawImage(sigImg, {
            x: COORDS.employeeSignature.x,
            y: height - COORDS.employeeSignature.y,
            width: COORDS.employeeSignature.width,
            height: COORDS.employeeSignature.height,
          });
          drawText(
            action.employeeSignature.date
              ? moment(action.employeeSignature.date).format("MM-DD-YYYY")
              : "",
            COORDS.employeeSignDate.x,
            COORDS.employeeSignDate.y,
          );
        } catch (e) {
          console.error("Err sig", e);
        }
      }

      if (action.supervisorSignature?.name) {
        try {
          const sigImg = await pdfDoc.embedPng(action.supervisorSignature.name);
          firstPage.drawImage(sigImg, {
            x: COORDS.supervisorSignature.x,
            y: height - COORDS.supervisorSignature.y,
            width: COORDS.supervisorSignature.width,
            height: COORDS.supervisorSignature.height,
          });
          drawText(
            action.supervisorSignature.date
              ? moment(action.supervisorSignature.date).format("MM-DD-YYYY")
              : "",
            COORDS.supervisorSignDate.x,
            COORDS.supervisorSignDate.y,
          );
        } catch (e) {
          console.error("Err sig", e);
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (err) {
      console.error("Error generating PDF", err);
      toast.error("Error generating PDF");
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const loadData = async () => {
    try {
      ref.current.continuousStart();

      const [countriesRes, sitesRes, orgsRes] = await Promise.all([
        DataService.getCountries(),
        DataService.getSites(),
        DataService.getOfficers({
          role: "organization",
          isPermanent: true,
          isActive: true,
        }),
      ]);

      const countries = countriesRes?.data || [];
      const sites = sitesRes?.data?.data || [];
      const organizations = orgsRes?.data?.data || [];

      setAllCountry(countries);
      setAllSites(sites);
      setAllOrganizations(organizations);

      if (userID && params?.id) {
        getOfficersById(countries, organizations);
      } else {
        ref.current.complete();
      }
    } catch (error) {
      console.error("Error loading initial data:", error);
      ref.current.complete();
    }
  };

  const getOfficersById = (allCountryData, allOrgsData) => {
    DataService.getOfficersById(params?.id)
      .then((data) => {
        const officerData = data?.data?.data;
        setFirstName(officerData?.firstName);
        setLastName(officerData?.lastName);
        setHireDate(officerData?.hireDate ? dayjs(officerData.hireDate) : null);
        setIsSuper(officerData?.isSupervisor);
        setSelectedSites(
          officerData?.assignSiteIds.map((item) => item?._id) || [],
        );
        setEmail(officerData?.emailAddress);
        setPhoneNumber(officerData?.phoneNumber);
        setAddressOne(officerData?.address1);
        setAddressTwo(officerData?.address2);
        setCity(officerData?.city);
        setAddState(officerData?.state);
        setPostalCode(officerData?.postalCode);
        setNotes(officerData?.notes);
        const foundCountry = allCountryData?.find(
          (item) => item?.name?.common === officerData?.country,
        );
        setIsArmed(officerData?.isArmed);
        setCountry(foundCountry || null);
        setCountryName(officerData?.country);
        setUserName(officerData?.userName);
        setEmpNumber(officerData?.payrollEmployeeNumber);
        setOverTimeWeeklyDis(officerData?.overtimePaidWeekly);
        setOverTimeWeeklyVal(officerData?.overtimeWeeklyAfterHrs);
        setOverTimeDailyDis(officerData?.overtimePaidDaily);
        setOverTimeDailyVal(officerData?.overtimeDailyAfterHrs);
        setOverTimeDailyTwoDis(officerData?.overtime2PaidDaily);
        setOverTimeDailyTwoVal(officerData?.overtime2DailyAfterHrs);
        setRegularRate(officerData?.payRate);
        setOverTimeRate(officerData?.payRateOvertime);
        setOverTimeTwoRate(officerData?.payRateOvertime2);
        setIsTemporary(!officerData?.isPermanent);
        setDocumentDetails(
          officerData?.documentDetails?.length > 0
            ? officerData?.documentDetails?.map((doc) => ({
                id: uuidv4(),
                documentName: doc.documentName || "",
                documentNumber: doc.documentNumber || "",
                documentFile: null,
                documentUrl: doc.documentFile?.path || "",
                startDate: doc.startDate ? dayjs(doc.startDate) : null,
                expiryDate: doc.expiryDate ? dayjs(doc.expiryDate) : null,
              }))
            : [],
        );

        // Prefill organization
        if (officerData?.organizationId) {
          const foundOrg = allOrgsData.find(
            (org) => org._id === officerData.organizationId,
          );
          setSelectedOrganization(foundOrg || null);
        }

        ref.current.complete();
      })
      .catch((error) => {
        console.error("Error fetching officer details:", error);
        ref.current.complete();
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
  const handleCheckboxChange = (siteId) => {
    if (selectedSites?.includes(siteId)) {
      setSelectedSites(selectedSites?.filter((id) => id !== siteId));
    } else {
      setSelectedSites([...selectedSites, siteId]);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setBtnLoading(true);

    // if (!selectedOrganization) {
    //   toast.error("Please select an Organization.");
    //   setBtnLoading(false);
    //   return;
    // }

    if (!userName) {
      toast.error("User Name is Required.");
      setBtnLoading(false);
      return;
    }
    // if (overTimeWeeklyDis && !overTimeWeeklyVal) {
    //   toast.error(
    //     "Weekly Paid Value is Required when Overtime Paid Weekly is checked."
    //   );
    //   setBtnLoading(false);
    //   return;
    // }
    // if (overTimeDailyDis && !overTimeDailyVal) {
    //   toast.error(
    //     "Overtime Paid Daily Value is Required when Overtime Paid Daily is checked."
    //   );
    //   setBtnLoading(false);
    //   return;
    // }
    // if (overTimeDailyTwoDis && !overTimeDailyTwoVal) {
    //   toast.error(
    //     "Overtime2 Paid Daily Value is Required when Overtime2 Paid Daily is checked."
    //   );
    //   setBtnLoading(false);
    //   return;
    // }
    // if (isSuper && selectedSites?.length < 1) {
    //   toast.error("Please Choose Site(s) if you checked Is Supervisor");
    //   setBtnLoading(false);
    //   return;
    // }
    const docsValid = documentDetails.every(
      (d) => d.documentName?.trim() && d.documentNumber?.trim(),
    );

    if (!docsValid) {
      toast.error(
        "Please provide both Document Name and Document Number for every document.",
      );
      setBtnLoading(false);
      return;
    }
    const formData = new FormData();
    formData.append("firstName", firstName);
    formData.append("lastName", lastName);
    formData.append("hireDate", hireDate ? hireDate.toISOString() : "");
    formData.append("isSupervisor", isSuper);
    formData.append("emailAddress", email || "");
    formData.append("phoneNumber", phoneNumber || "");
    formData.append("address1", addressOne || "");
    formData.append("address2", addressTwo || "");
    formData.append("city", city || "");
    formData.append("state", addState || "");
    formData.append("postalCode", postalCode || "");
    formData.append("notes", notes || "");
    formData.append("isArmed", isArmed);
    formData.append("country", countryName || "");
    formData.append("userName", userName);
    formData.append("payrollEmployeeNumber", empNumber || "");
    formData.append("overtimePaidWeekly", overTimeWeeklyDis);
    formData.append("overtimeWeeklyAfterHrs", overTimeWeeklyVal || "");
    formData.append("overtimePaidDaily", overTimeDailyDis);
    formData.append("overtimeDailyAfterHrs", overTimeDailyVal || "");
    formData.append("overtime2PaidDaily", overTimeDailyTwoDis);
    formData.append("overtime2DailyAfterHrs", overTimeDailyTwoVal || "");
    formData.append("payRate", regularRate || "");
    formData.append("payRateOvertime", overTimeRate || "");
    formData.append("payRateOvertime2", overTimeTwoRate || "");
    formData.append("clientId", userID);
    formData.append("isPermanent", !isTemporary);
    if (selectedOrganization) {
      formData.append("organizationId", selectedOrganization?._id);
    } else {
      formData.append("organizationId", null);
    }
    (selectedSites || []).forEach((siteId, index) => {
      formData.append(`assignSiteIds[${index}]`, siteId);
    });
    documentDetails.forEach((doc, index) => {
      formData.append(`documentName[${index}]`, doc?.documentName);
      formData.append(`documentNumber[${index}]`, doc?.documentNumber);
      formData.append(
        `startDate[${index}]`,
        doc?.startDate ? doc?.startDate?.toISOString() : "",
      );
      formData.append(
        `expiryDate[${index}]`,
        doc?.expiryDate ? doc?.expiryDate?.toISOString() : "",
      );

      if (doc?.documentFile) {
        formData.append(`documentFile[${index}]`, doc?.documentFile);
      }
    });
    if (documentDetails?.length > 0) {
      formData.append("keepExistingDocuments", true);
    } else {
      formData.append("keepExistingDocuments", false);
    }

    DataService.updateOfficerById(params?.id, formData)
      .then(() => {
        setTimeout(() => {
          navigate(
            `/officers/manage-officers?temp=${
              isTemporary ? "true" : "false"
            }&active=true`,
          );
        }, 1000);
        toast.success("Officer Updated Successfully!");
        setBtnLoading(false);
      })
      .catch((error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage);
      });
  };
  const removeDocument = (idToRemove) => {
    setDocumentDetails((prev) => prev.filter((doc) => doc.id !== idToRemove));
  };

  const handleInputChange = (id, key, value) => {
    setDocumentDetails((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, [key]: value } : doc)),
    );
  };

  const handleFileChange = (e, id) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = (event) => {
      setDocumentDetails((prev) =>
        prev.map((doc) =>
          doc.id === id
            ? { ...doc, documentFile: file, documentUrl: event.target.result }
            : doc,
        ),
      );
    };

    reader.readAsDataURL(file);
  };
  const addNewDocument = () => {
    setDocumentDetails((prev) => [
      ...prev,
      {
        id: uuidv4(),
        documentName: "",
        documentNumber: "",
        documentFile: null,
        documentUrl: "",
        startDate: null,
        expiryDate: null,
      },
    ]);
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
            title="Edit Officer"
            menu="Officers"
            subMenu="Manage Officers"
            toggleSidebar={toggleSidebar}
          />
          <div className="addOfficerSec">
            <div className="tabOfficeSec">
              <ul>
                <li
                  className={`${
                    selectedTab === "profile" ? "tabActivated" : ""
                  }`}
                  onClick={() => setSelectedTab("profile")}
                >
                  Officer
                </li>
                <li
                  className={`${
                    selectedTab === "payroll" ? "tabActivated" : ""
                  }`}
                  onClick={() => setSelectedTab("payroll")}
                >
                  Payroll Settings
                </li>
                <li
                  className={`${
                    selectedTab === "appearances" ? "tabActivated" : ""
                  }`}
                  onClick={() => setSelectedTab("appearances")}
                >
                  Appearances
                </li>
                <li
                  className={`${
                    selectedTab === "disciplinary_actions" ? "tabActivated" : ""
                  }`}
                  onClick={() => setSelectedTab("disciplinary_actions")}
                >
                  Disciplinary Actions
                </li>
                <li
                  className={`${selectedTab === "memos" ? "tabActivated" : ""}`}
                  onClick={() => setSelectedTab("memos")}
                >
                  Memos
                </li>
              </ul>
            </div>
            {selectedTab === "profile" && (
              <div className="tabProfileSec">
                <div className="row align-items-start">
                  <div className="col-sm-3">
                    <div className="officerProfile mb-4">
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: "none" }}
                        onChangeCapture={onFileChangeCapture}
                      />
                      {fileData && (
                        <img src={fileData?.url} alt="profileImgF" />
                      )}
                      {printedLogo && !fileData && (
                        <img
                          src={ProfilePhoto}
                          onError={(e) => {
                            e.target.src = ProfilePhoto;
                          }}
                          alt="profileImg"
                        />
                      )}
                      <button
                        className="btn btn-primary"
                        onClick={handleButtonClick}
                      >
                        Upload Photo
                      </button>
                    </div>
                  </div>
                  <div className="col-sm-9">
                    <di className="row">
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="First Name"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Last Name"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Email"
                            variant="outlined"
                            fullWidth
                            type="email"
                            size="small"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Phone Number"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <Autocomplete
                            options={allOrganizations}
                            getOptionLabel={(option) => option?.firstName || ""}
                            value={selectedOrganization}
                            size="small"
                            sx={{ width: "100%", background: "#fff" }}
                            onChange={(event, newValue) => {
                              setSelectedOrganization(newValue);
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Organization"
                                variant="outlined"
                              />
                            )}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                              label="Hire Date"
                              value={hireDate}
                              onChange={(newValue) => setHireDate(newValue)}
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  size: "small",
                                },
                              }}
                            />
                          </LocalizationProvider>
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Username*"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Address1"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={addressOne}
                            onChange={(e) => setAddressOne(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Address2"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={addressTwo}
                            onChange={(e) => setAddressTwo(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="City"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="State / Province / Region"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={addState}
                            onChange={(e) => setAddState(e.target.value)}
                          />
                        </div>
                      </div>
                      {/* <div className="col-sm-4">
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
                                label="Country*"
                                variant="outlined"
                              />
                            )}
                          />
                        </div>
                      </div> */}
                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Postal Code"
                            variant="outlined"
                            fullWidth
                            type="text"
                            size="small"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="col-sm-4">
                        <div className="mb-4">
                          <Autocomplete
                            options={["Temporary", "Permanent"]}
                            value={isTemporary ? "Temporary" : "Permanent"}
                            onChange={(event, newValue) => {
                              setIsTemporary(newValue === "Temporary");
                            }}
                            size="small"
                            sx={{ width: "100%", background: "#fff" }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Officer Type"
                                variant="outlined"
                              />
                            )}
                          />
                        </div>
                      </div>

                      <div className="col-sm-4">
                        <div className="mb-4">
                          <TextField
                            label="Notes"
                            multiline
                            minRows={3}
                            maxRows={6}
                            variant="outlined"
                            fullWidth
                            size="small"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="col-sm-4">
                        <div className="mb-4">
                          <Autocomplete
                            options={["Armed", "Unarmed"]}
                            value={isArmed ? "Armed" : "Unarmed"}
                            onChange={(event, newValue) => {
                              setIsArmed(newValue === "Armed" ? true : false);
                              console.log(isArmed);
                            }}
                            size="small"
                            sx={{ width: "100%", background: "#fff" }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Armed"
                                variant="outlined"
                              />
                            )}
                          />
                        </div>
                      </div>
                    </di>
                  </div>
                </div>
                {role === "superadmin" && (
                  <div className="row align-items-stretch g-4 mb-3">
                    {documentDetails.map((doc, index) => (
                      <div className="col-sm-4" key={doc.id}>
                        <Card
                          variant="outlined"
                          className="docInner"
                          style={{ padding: 8 }}
                        >
                          <i
                            className="fas fa-times"
                            onClick={() => removeDocument(doc.id)}
                          />

                          <CardContent>
                            <Typography
                              variant="h6"
                              gutterBottom
                              sx={{ textAlign: "left", marginBottom: "20px" }}
                            >
                              Document {index + 1}
                            </Typography>
                            <div className="row">
                              <div className="col-sm-6">
                                <TextField
                                  label="Document Name"
                                  fullWidth
                                  size="small"
                                  value={doc.documentName}
                                  onChange={(e) =>
                                    handleInputChange(
                                      doc.id,
                                      "documentName",
                                      e.target.value,
                                    )
                                  }
                                  sx={{ mb: 2 }}
                                />
                              </div>
                              <div className="col-sm-6">
                                <TextField
                                  label="Document Number"
                                  fullWidth
                                  size="small"
                                  value={doc.documentNumber}
                                  onChange={(e) =>
                                    handleInputChange(
                                      doc.id,
                                      "documentNumber",
                                      e.target.value,
                                    )
                                  }
                                  sx={{ mb: 2 }}
                                />
                              </div>
                            </div>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              <div className="row mb-3">
                                <div className="col-sm-6">
                                  <DatePicker
                                    label="Start Date"
                                    value={doc.startDate}
                                    onChange={(date) =>
                                      handleInputChange(
                                        doc.id,
                                        "startDate",
                                        date,
                                      )
                                    }
                                    slotProps={{
                                      textField: {
                                        fullWidth: true,
                                        size: "small",
                                      },
                                    }}
                                  />
                                </div>
                                <div className="col-sm-6">
                                  <DatePicker
                                    label="Expiry Date"
                                    value={doc.expiryDate}
                                    disablePast
                                    onChange={(date) =>
                                      handleInputChange(
                                        doc.id,
                                        "expiryDate",
                                        date,
                                      )
                                    }
                                    slotProps={{
                                      textField: {
                                        fullWidth: true,
                                        size: "small",
                                      },
                                    }}
                                  />
                                </div>
                              </div>
                            </LocalizationProvider>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,image/*"
                              style={{ display: "none" }}
                              id={`file-input-${doc.id}`}
                              onChange={(e) => handleFileChange(e, doc.id)}
                            />

                            {doc.documentFile ? (
                              <div
                                style={{
                                  fontSize: 40,
                                  textAlign: "center",
                                  color: "#dc3545",
                                  marginBottom: 10,
                                }}
                              >
                                <i className="far fa-file-pdf"></i>
                                <div style={{ fontSize: 14, color: "#333" }}>
                                  {doc.documentFile.name}
                                </div>
                              </div>
                            ) : doc.documentUrl ? (
                              <div
                                style={{
                                  textAlign: "center",
                                  marginBottom: 10,
                                }}
                              >
                                <a
                                  href={doc.documentUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-decoration-none"
                                  style={{ color: "#1976d2" }}
                                >
                                  <i
                                    className="far fa-file-pdf"
                                    style={{ marginRight: 8 }}
                                  ></i>
                                  View Existing File
                                </a>
                              </div>
                            ) : null}

                            <label
                              className="d-block"
                              htmlFor={`file-input-${doc.id}`}
                            >
                              <Button
                                variant="contained"
                                component="span"
                                fullWidth
                                sx={{ width: "100%" }}
                              >
                                Upload File
                              </Button>
                            </label>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                    <div className="col-sm-4">
                      <div className="addMoreSec" onClick={addNewDocument}>
                        <i className="fas fa-plus" />
                        <p>Add Document</p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="row">
                  <div className="col-sm-4">
                    <div className="mb-0">
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={permission}
                            onChange={(e) => setPermission(e.target.checked)}
                          />
                        }
                        label="Apply Permission for Officer to Access Customer Portal"
                      />
                    </div>
                    <div className="mb-4">
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={isSuper}
                            onChange={(e) => setIsSuper(e.target.checked)}
                          />
                        }
                        label="Is supervisor"
                      />
                    </div>
                  </div>
                  <div className="col-sm-12">
                    {isSuper &&
                      (allSites?.length > 0 ? (
                        <div className="tableScroller">
                          <h5 className="colorHeadFive mb-2">
                            Supervisor Site Assignment
                          </h5>
                          <table className="table table-striped table-bordered">
                            <thead style={{ whiteSpace: "nowrap" }}>
                              <tr>
                                <th
                                  className="text-center"
                                  style={{ width: "100px" }}
                                  scope="col"
                                >
                                  Assigned
                                </th>
                                <th scope="col">Site Name</th>
                              </tr>
                            </thead>
                            <tbody style={{ whiteSpace: "nowrap" }}>
                              {allSites &&
                                allSites?.length > 0 &&
                                allSites?.map((item, i) => (
                                  <>
                                    <tr key={i}>
                                      <td
                                        className="text-center"
                                        style={{ width: "100px" }}
                                      >
                                        <FormControlLabel
                                          control={
                                            <Checkbox
                                              sx={{
                                                padding: "0px 0px 0px 15px",
                                              }}
                                              checked={selectedSites?.includes(
                                                item?._id,
                                              )}
                                              onChange={() =>
                                                handleCheckboxChange(item._id)
                                              }
                                            />
                                          }
                                          // label="Is supervisor*"
                                        />
                                      </td>
                                      <td>
                                        <p className="tData">
                                          {item?.siteName}
                                        </p>
                                      </td>
                                    </tr>
                                  </>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="text-center mt-4">
                          <img
                            src={NotFound}
                            alt="noData"
                            className="noData mb-2"
                          />
                          <p className="m-0">No Sites Found.</p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
            {selectedTab === "payroll" && (
              <div className="tabPayrollSec">
                <div className="row mt-4">
                  <div className="col-sm-12">
                    <h4 className="colorHeadFour">Officer Info</h4>
                    <hr className="mb-4" />
                  </div>

                  <div className="col-sm-4">
                    <div className="mb-4">
                      <TextField
                        label="Payroll Employee Number"
                        variant="outlined"
                        fullWidth
                        type="text"
                        size="small"
                        value={empNumber}
                        onChange={(e) => setEmpNumber(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <div className="row mt-4">
                  <div className="col-sm-12">
                    <h4 className="colorHeadFour">Overtime Configuration</h4>
                    <hr className="mb-4" />
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Max Hours Weekly</p>
                      </div>
                    </div>
                    <div className="col-sm-2"></div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          label="Hours"
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={maxWeeks}
                          onChange={(e) => setMaxWeeks(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime Paid Weekly</p>
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={overTimeWeeklyDis}
                              onChange={(e) =>
                                setOverTimeWeeklyDis(e.target.checked)
                              }
                            />
                          }
                          label="After"
                        />
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          label="Hours"
                          variant="outlined"
                          fullWidth
                          disabled={!overTimeWeeklyDis}
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={overTimeWeeklyVal}
                          onChange={(e) => setOverTimeWeeklyVal(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime Paid Daily</p>
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={overTimeDailyDis}
                              onChange={(e) =>
                                setOverTimeDailyDis(e.target.checked)
                              }
                            />
                          }
                          label="After"
                        />
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          label="Hours"
                          variant="outlined"
                          fullWidth
                          disabled={!overTimeDailyDis}
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={overTimeDailyVal}
                          onChange={(e) => setOverTimeDailyVal(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime2 Paid Daily</p>
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={overTimeDailyTwoDis}
                              onChange={(e) =>
                                setOverTimeDailyTwoDis(e.target.checked)
                              }
                            />
                          }
                          label="After"
                        />
                      </div>
                    </div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          label="Hours"
                          variant="outlined"
                          fullWidth
                          disabled={!overTimeDailyTwoDis}
                          type="number"
                          size="small"
                          value={overTimeDailyTwoVal}
                          onChange={(e) =>
                            setOverTimeDailyTwoVal(e.target.value)
                          }
                          inputProps={{ min: 0 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row mt-4">
                  <div className="col-sm-12">
                    <h4 className="colorHeadFour">Hourly Pay Rates</h4>
                    <hr className="mb-4" />
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Regular Rate</p>
                      </div>
                    </div>
                    <div className="col-sm-2"></div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={regularRate}
                          onChange={(e) => setRegularRate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime Rate</p>
                      </div>
                    </div>
                    <div className="col-sm-2"></div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={overTimeRate}
                          onChange={(e) => setOverTimeRate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row align-items-center mb-3">
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <p className="mb-0">Overtime2 Rate</p>
                      </div>
                    </div>
                    <div className="col-sm-2"></div>
                    <div className="col-sm-2">
                      <div className="mb-0">
                        <TextField
                          variant="outlined"
                          fullWidth
                          type="number"
                          size="small"
                          inputProps={{ min: 0 }}
                          value={overTimeTwoRate}
                          onChange={(e) => setOverTimeTwoRate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {selectedTab === "appearances" && (
              <div className="tabProfileSec">
                <div className="row">
                  <div className="col-sm-12">
                    <div className="card">
                      <div className="card-body">
                        <h5 className="card-title mb-4">Officer Appearances</h5>
                        <div className="table-responsive">
                          <table className="table table-hover">
                            <thead className="thead-light">
                              <tr>
                                <th>#</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Photos</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {appearancesLoading ? (
                                <tr>
                                  <td colSpan="5" className="text-center">
                                    <Spinner />
                                  </td>
                                </tr>
                              ) : !Array.isArray(appearances) ||
                                appearances.length === 0 ? (
                                <tr>
                                  <td colSpan="5" className="text-center">
                                    No appearances found.
                                  </td>
                                </tr>
                              ) : (
                                appearances.map((item, index) => (
                                  <tr key={item._id}>
                                    <td>{index + 1}</td>
                                    <td>
                                      {dayjs(item.createdAt).format(
                                        "DD-MM-YYYY",
                                      )}
                                    </td>
                                    <td>
                                      {dayjs(item.createdAt).format("hh:mm A")}
                                    </td>
                                    <td>{item.photos?.length || 0} Photos</td>
                                    <td>
                                      <button
                                        className="btn btn-sm btn-outline-primary"
                                        onClick={() => {
                                          setSelectedAppearancePhotos(
                                            item.photos || [],
                                          );
                                          setShowPhotoModal(true);
                                        }}
                                      >
                                        View Photos
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {selectedTab === "disciplinary_actions" && (
              <div className="tabProfileSec">
                <div className="row">
                  <div className="col-sm-12">
                    <div className="card">
                      <div className="card-body">
                        <h5 className="card-title mb-4">
                          Disciplinary Action Reports
                        </h5>
                        <div className="tableScroller">
                          <table className="table table-striped table-bordered">
                            <thead style={{ whiteSpace: "nowrap" }}>
                              <tr>
                                <th scope="col">Employee Name</th>
                                <th scope="col">Position</th>
                                <th scope="col">Date of Incident</th>
                                <th scope="col">Offense Level</th>
                                <th scope="col">Added At</th>
                                <th scope="col">Status</th>
                                <th scope="col" className="text-center">
                                  Actions
                                </th>
                              </tr>
                            </thead>
                            <tbody style={{ whiteSpace: "nowrap" }}>
                              {disciplinaryLoading ? (
                                <tr>
                                  <td colSpan={6} className="text-center">
                                    <Spinner />
                                  </td>
                                </tr>
                              ) : disciplinaryActions.length > 0 ? (
                                disciplinaryActions.map((item, i) => (
                                  <tr key={i}>
                                    <td>
                                      <p className="tData">
                                        {item.employeeName}
                                      </p>
                                    </td>
                                    <td>
                                      <p className="tData">{item.position}</p>
                                    </td>
                                    <td>
                                      <p className="tData">
                                        {item.incidentDate
                                          ? moment(item.incidentDate).format(
                                              "MMM D, YYYY",
                                            )
                                          : "-"}
                                      </p>
                                    </td>
                                    <td>
                                      <p className="tData">
                                        {Array.isArray(item.offenseLevel)
                                          ? item.offenseLevel.join(", ")
                                          : item.offenseLevel}
                                      </p>
                                    </td>
                                    <td>
                                      <p className="tData">
                                        {item?.createdAt
                                          ? moment
                                              .utc(item.createdAt)
                                              .format("MMM D, YYYY")
                                          : "N/A"}
                                      </p>
                                    </td>
                                    <td>
                                      <span
                                        className={`badge ${item.employeeSignature?.name ? "bg-success" : "bg-warning text-dark"}`}
                                      >
                                        {item.employeeSignature?.name
                                          ? "Signed"
                                          : "Pending"}
                                      </span>
                                    </td>
                                    <td className="text-center d-flex gap-2 align-items-center justify-content-center">
                                      <button
                                        className="btn btn-info btn-sm"
                                        onClick={() => handleViewPdf(item)}
                                        title="View PDF"
                                      >
                                        <i className="far fa-file-pdf"></i>
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan={6} className="text-center">
                                    No records found
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {selectedTab === "memos" && (
              <div className="tabProfileSec">
                <div className="row">
                  <div className="col-sm-12">
                    <div className="card">
                      <div className="card-body">
                        <h5 className="card-title mb-4">
                          Site Memo Acknowledgements
                        </h5>
                        <div className="tableScroller">
                          <table
                            className="table table-striped table-bordered"
                            style={{ verticalAlign: "middle" }}
                          >
                            <thead style={{ whiteSpace: "nowrap" }}>
                              <tr>
                                <th scope="col">Site Name</th>
                                <th scope="col">Officer Name</th>
                                <th scope="col">Email</th>
                                <th scope="col" className="text-center">
                                  Status
                                </th>
                                <th scope="col">Signed Date</th>
                              </tr>
                            </thead>
                            <tbody style={{ whiteSpace: "nowrap" }}>
                              {memosLoading ? (
                                <tr>
                                  <td colSpan={3} className="text-center py-4">
                                    <Spinner />
                                  </td>
                                </tr>
                              ) : memos.length > 0 ? (
                                memos.map((item, i) => (
                                  <tr
                                    key={i}
                                    style={{ verticalAlign: "middle" }}
                                  >
                                    <td className="font-weight-bold">
                                      {item.siteName || "-"}
                                    </td>
                                    <td className="font-weight-bold">
                                      {item?.officerFirstName +
                                        " " +
                                        item?.officerLastName || "-"}
                                    </td>
                                    <td className="font-weight-bold">
                                      {item.officerEmail || "-"}
                                    </td>
                                    <td className="text-center">
                                      <span
                                        className={`badge ${item.isSigned ? "bg-success" : "bg-warning text-dark"}`}
                                        style={{
                                          borderRadius: "4px",
                                          padding: "5px 10px",
                                        }}
                                      >
                                        {item.isSigned ? "Signed" : "Pending"}
                                      </span>
                                    </td>
                                    <td className="text-muted">
                                      {item.isSigned && item.createdAt
                                        ? moment(item.createdAt).format(
                                            "MMM D, YYYY",
                                          )
                                        : "-"}
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan={3} className="text-center py-4">
                                    No site memos found for this officer
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <Modal
              show={showPhotoModal}
              onHide={() => setShowPhotoModal(false)}
              centered
              size="lg"
            >
              <Modal.Header closeButton>
                <Modal.Title>Appearance Photos</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <div className="row g-3">
                  {selectedAppearancePhotos.length === 0 ? (
                    <div className="col-12 text-center">
                      No photos available
                    </div>
                  ) : (
                    selectedAppearancePhotos.map((photo, index) => (
                      <div className="col-md-4" key={index}>
                        <div className="appearance-photo-item">
                          <img
                            src={
                              photo.path.startsWith("http")
                                ? photo.path
                                : `${process.env.REACT_APP_API_URL || "https://sbg.ingenioushitech.com/"}${photo.path}`
                            }
                            alt={`Appearance ${index + 1}`}
                            className="img-fluid rounded shadow-sm"
                            style={{
                              width: "100%",
                              height: "200px",
                              objectFit: "cover",
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  variant="secondary"
                  onClick={() => setShowPhotoModal(false)}
                >
                  Close
                </Button>
              </Modal.Footer>
            </Modal>
            {selectedTab === "profile" && (
              <div className="btnOfficeSec mt-4">
                <div className="col-sm-12 d-flex flex-wrap align-items-center gap-2">
                  <button
                    className="btn btn-primary flex-fill flex-md-grow-0"
                    disabled={btnLoading}
                    onClick={handleSubmit}
                  >
                    {btnLoading ? <Spinner /> : "Update"}
                  </button>
                  <Link
                    to="/officers/manage-officers"
                    className="btn btn-danger flex-fill flex-md-grow-0"
                  >
                    Cancel
                  </Link>
                  <button
                    type="button"
                    className="btn btn-warning flex-fill flex-md-grow-0"
                    onClick={() =>
                      navigate(`/officers/fire-history/${params.id}`)
                    }
                  >
                    <i className="fas fa-history me-2" />
                    Fire History
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default EditOfficer;
