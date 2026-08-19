import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import moment from "moment";
import html2pdf from "html2pdf.js";
import DataService from "../../../services/data.service";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import Spinner from "../../../sections/Spinner";
import { TextField } from "@mui/material";

const THEME_COLOR = "#084E8A";

const muiInputSx = {
  backgroundColor: "#fff",
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: THEME_COLOR,
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: THEME_COLOR,
  },
};

const PostOrderList = () => {
  const navigate = useNavigate();
  const params = useParams();
  const inputFileRef = useRef();
  const imgRef = useRef(null);

  const [file, setFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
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
  const [pdfLoading, setPdfLoading] = useState(false);
  const [siteData, setSiteData] = useState(null);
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
    if (!selectedFile) return;

    if (filePreviewUrl && filePreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(filePreviewUrl);
    }

    setFile(selectedFile);
    setExistingImageUrl("");

    const objUrl = URL.createObjectURL(selectedFile);
    setFilePreviewUrl(objUrl);

    if (selectedFile.type?.startsWith("image/")) {
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onloadend = function () {
        if (imgRef.current) {
          imgRef.current.src = reader.result;
        }
      };
    }
  };

  const triggerFile = (e) => {
    e.preventDefault();
    if (inputFileRef.current) {
      inputFileRef.current.click();
    }
  };

  const removeFile = () => {
    if (filePreviewUrl && filePreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setFile(null);
    setFilePreviewUrl("");
    setExistingImageUrl("");
    if (imgRef.current) {
      imgRef.current.src = "";
    }
    if (inputFileRef.current) {
      inputFileRef.current.value = null;
    }
  };

  const getAttachmentInfo = () => {
    let name = "";
    let type = "other"; // 'image' | 'pdf' | 'doc' | 'other'
    let url = "";

    if (file) {
      name = file.name || "Selected File";
      url = filePreviewUrl;
      const mime = file.type || "";
      const lowerName = (file.name || "").toLowerCase();

      if (mime.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(lowerName)) {
        type = "image";
      } else if (mime === "application/pdf" || /\.pdf$/i.test(lowerName)) {
        type = "pdf";
      } else if (mime.includes("word") || mime.includes("document") || /\.(doc|docx)$/i.test(lowerName)) {
        type = "doc";
      } else {
        type = "other";
      }
    } else if (existingImageUrl) {
      url = existingImageUrl;
      name = existingImageUrl.split("/").pop().split("?")[0] || "Attached File";
      const lowerUrl = existingImageUrl.toLowerCase();

      if (/\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(lowerUrl)) {
        type = "image";
      } else if (/\.pdf(\?.*)?$/i.test(lowerUrl)) {
        type = "pdf";
      } else if (/\.(doc|docx)(\?.*)?$/i.test(lowerUrl)) {
        type = "doc";
      } else {
        type = "image";
      }
    }

    return { name, type, url };
  };

  useEffect(() => {
    if (params?.id) {
      getSitesById();
    }
  }, [params?.id]);

  const extractImageUrl = (dataObj) => {
    if (!dataObj) return "";
    const rawImg = dataObj?.image || dataObj?.postOrderImage || dataObj?.attachments || dataObj?.file;
    if (!rawImg) return "";
    if (typeof rawImg === "string") return rawImg;
    if (Array.isArray(rawImg) && rawImg.length > 0) {
      const first = rawImg[0];
      return typeof first === "string" ? first : (first?.url || first?.path || "");
    }
    if (typeof rawImg === "object") {
      return rawImg?.url || rawImg?.path || "";
    }
    return "";
  };

  const getSitesById = () => {
    setLoading(true);
    DataService.getSitesById(params?.id)
      .then((res) => {
        const dataObj = res?.data?.data || res?.data;
        setSiteData(dataObj);
        setAddressOne(dataObj?.address1 || "");
        setAddressTwo(dataObj?.address2 || "");
        setCity(dataObj?.city || "");
        setProvinceRegion(dataObj?.state || "");
        setPostalCode(dataObj?.postalCode || "");
        setNumber(dataObj?.phoneNo || "");
        setClientContact(dataObj?.clientContact || "");
        setClientPhone(dataObj?.clientPhone || "");
        setMaintenance(dataObj?.maintenance || "");
        setMaintenanceNumber(dataObj?.maintenancePhone || "");
        setPolice(dataObj?.policeContact || "");
        setPoliceNumber(dataObj?.policePhone || "");
        setTowing(dataObj?.towingContact || "");
        setTowingNumber(dataObj?.towingPhone || "");
        setComment(dataObj?.postOrderComments || "");

        const prefilledImg = extractImageUrl(dataObj);
        setExistingImageUrl(prefilledImg);
      })
      .catch((error) => {
        console.error("Error fetching site details:", error);
        toast.error("Failed to load site details");
      })
      .finally(() => setLoading(false));
  };

  const handleDownloadPdf = () => {
    setPdfLoading(true);
    const siteName = siteData?.siteName || "Site";
    const container = document.createElement("div");

    const activeImgSrc = file ? (imgRef.current?.src || "") : existingImageUrl;

    container.innerHTML = `
      <div style="padding: 30px; font-family: Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; background-color: #ffffff;">
        <style>
          * { box-sizing: border-box; }
          .header-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; border-bottom: 2px solid ${THEME_COLOR}; padding-bottom: 10px; }
          .section-title { color: ${THEME_COLOR}; font-size: 15px; font-weight: bold; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
          .info-table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          .info-table td { padding: 6px 8px; font-size: 13px; border: 1px solid #e2e8f0; vertical-align: top; }
          .info-table th { padding: 6px 8px; font-size: 13px; border: 1px solid #cbd5e1; background-color: #f8fafc; text-align: left; font-weight: bold; }
          .comments-box { background-color: #f8fafc; border: 1px solid #cbd5e1; padding: 12px; border-radius: 6px; font-size: 13px; white-space: pre-wrap; margin-bottom: 20px; }
        </style>

        <table class="header-table">
          <tr>
            <td style="border: none; padding: 0;">
              <h2 style="margin: 0; color: ${THEME_COLOR}; font-size: 22px;">SITE POST ORDERS</h2>
              <p style="margin: 4px 0 0 0; color: #64748b; font-size: 14px;"><strong>Site Name:</strong> ${siteName}</p>
            </td>
            <td style="border: none; padding: 0; text-align: right; vertical-align: top;">
              <span style="font-size: 12px; color: #64748b;">Generated: ${moment().format("MMM D, YYYY")}</span>
            </td>
          </tr>
        </table>

        <!-- Location & Address -->
        <div class="section-title">1. Site Location & Address</div>
        <table class="info-table">
          <tr>
            <th style="width: 25%;">Address 1:</th>
            <td style="width: 75%;" colspan="3">${addressOne || "-"}</td>
          </tr>
          ${addressTwo ? `<tr><th>Address 2:</th><td colspan="3">${addressTwo}</td></tr>` : ""}
          <tr>
            <th style="width: 25%;">City:</th>
            <td style="width: 25%;">${city || "-"}</td>
            <th style="width: 25%;">State / Region:</th>
            <td style="width: 25%;">${provinceRegion || "-"}</td>
          </tr>
          <tr>
            <th>Postal Code:</th>
            <td>${postalCode || "-"}</td>
            <th>Site Phone:</th>
            <td>${number || "-"}</td>
          </tr>
        </table>

        <!-- Emergency & Contacts -->
        <div class="section-title">2. Emergency & Site Contacts</div>
        <table class="info-table">
          <thead>
            <tr>
              <th>Contact Type</th>
              <th>Contact Name / Dept</th>
              <th>Phone Number</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Client Contact</strong></td>
              <td>${clientContact || "-"}</td>
              <td>${clientPhone || "-"}</td>
            </tr>
            <tr>
              <td><strong>Maintenance</strong></td>
              <td>${maintenance || "-"}</td>
              <td>${maintenanceNumber || "-"}</td>
            </tr>
            <tr>
              <td><strong>Police Department</strong></td>
              <td>${police || "-"}</td>
              <td>${policeNumber || "-"}</td>
            </tr>
            <tr>
              <td><strong>Towing Company</strong></td>
              <td>${towing || "-"}</td>
              <td>${towingNumber || "-"}</td>
            </tr>
          </tbody>
        </table>

        <!-- Instructions & Comments -->
        <div class="section-title">3. Post Order Instructions & Notes</div>
        <div class="comments-box">${comment || "No specific post order instructions provided."}</div>

        ${
          activeImgSrc
            ? `
            <div class="section-title">4. Attachment Image</div>
            <div style="text-align: center; margin-top: 10px;">
              <img src="${activeImgSrc}" style="max-width: 100%; max-height: 250px; border: 1px solid #cbd5e1; border-radius: 6px; padding: 4px;" alt="Post Order Attachment" />
            </div>
          `
            : ""
        }
      </div>
    `;

    const fileName = `Post_Orders_${siteName.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;

    const opt = {
      margin: [0.4, 0.4],
      filename: fileName,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, scrollY: 0, windowWidth: 800 },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] },
    };

    html2pdf()
      .set(opt)
      .from(container)
      .save()
      .then(() => setPdfLoading(false))
      .catch((err) => {
        console.error("PDF generation error:", err);
        toast.error("Failed to generate PDF");
        setPdfLoading(false);
      });
  };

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

    const formData = new FormData();
    formData.append("address1", addressOne);
    formData.append("address2", addressTwo || "");
    formData.append("city", city);
    formData.append("state", provinceRegion);
    formData.append("postalCode", postalCode);
    formData.append("phoneNo", number || "");
    formData.append("clientContact", clientContact || "");
    formData.append("clientPhone", clientPhone || "");
    formData.append("maintenance", maintenance || "");
    formData.append("maintenancePhone", maintenanceNumber || "");
    formData.append("policeContact", police || "");
    formData.append("policePhone", policeNumber || "");
    formData.append("towingContact", towing || "");
    formData.append("towingPhone", towingNumber || "");
    formData.append("postOrderComments", comment || "");

    if (file) {
      formData.append("image", file);
    }

    DataService.updatePostOrder(params?.id, formData)
      .then(() => {
        toast.success("Post orders updated successfully!");
        setBtnloading(false);
      })
      .catch((error) => {
        console.error("Submission error:", error);
        toast.error("Submission failed. Please try again.");
        setBtnloading(false);
      });
  };

  return (
    <div
      className={`main_layout ${
        isSidebarOpen ? "sidebar-open" : "sidebar-closed"
      }`}
    >
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar title="Post Orders" toggleSidebar={toggleSidebar} />

        <div className="officersSec p-3">
          <div
            className="card border-0 shadow-sm"
            style={{ borderRadius: "12px", backgroundColor: "#fff" }}
          >
            {/* Header Toolbar */}
            <div
              className="card-header bg-white border-bottom p-3"
              style={{ borderColor: "#f1f5f9" }}
            >
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3">
                <div className="d-flex align-items-start gap-3">
                  <button
                    className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 flex-shrink-0 mt-1"
                    onClick={() => navigate(-1)}
                    style={{ borderRadius: "8px", height: "36px" }}
                    type="button"
                  >
                    <i className="fas fa-arrow-left"></i> Back
                  </button>
                  <div>
                    <h4
                      className="mb-1 font-weight-bold"
                      style={{ fontSize: "18px", color: "#1e293b", lineHeight: "1.3" }}
                    >
                      Post Orders for Site:{" "}
                      <span style={{ color: THEME_COLOR }}>
                        {siteData?.siteName || "Site"}
                      </span>
                    </h4>
                    <span className="text-muted d-block" style={{ fontSize: "12px" }}>
                      Configure site location, emergency contacts, and post instructions
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center gap-2 align-self-stretch align-self-sm-auto"
                  onClick={handleDownloadPdf}
                  disabled={pdfLoading}
                  style={{ borderRadius: "8px", fontWeight: 500, height: "36px", whiteSpace: "nowrap" }}
                  title="Download Post Orders PDF"
                >
                  <i className="fas fa-file-pdf text-danger"></i>
                  {pdfLoading ? "Generating..." : "Download PDF"}
                </button>
              </div>
            </div>

            {/* Form Body */}
            <div className="card-body p-4">
              {loading ? (
                <div className="text-center py-5">
                  <Spinner />
                  <p className="text-muted mt-2">Loading post order details...</p>
                </div>
              ) : (
                <form onSubmit={addPostOrder}>
                  {/* Section 1: Location & Address */}
                  <div className="mb-4">
                    <h6
                      className="font-weight-bold mb-3 pb-2 border-bottom d-flex align-items-center gap-2"
                      style={{ color: THEME_COLOR, fontSize: "15px" }}
                    >
                      <i className="fas fa-map-marker-alt"></i> Site Address & Location
                    </h6>
                    <div className="row g-3">
                      <div className="col-md-8">
                        <TextField
                          fullWidth
                          size="small"
                          label="Address 1"
                          required
                          variant="outlined"
                          value={addressOne}
                          onChange={(e) => setAddressOne(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-4">
                        <TextField
                          fullWidth
                          size="small"
                          label="Address 2"
                          variant="outlined"
                          value={addressTwo}
                          onChange={(e) => setAddressTwo(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-4">
                        <TextField
                          fullWidth
                          size="small"
                          label="City"
                          required
                          variant="outlined"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-4">
                        <TextField
                          fullWidth
                          size="small"
                          label="State / Province / Region"
                          required
                          variant="outlined"
                          value={provinceRegion}
                          onChange={(e) => setProvinceRegion(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-4">
                        <TextField
                          fullWidth
                          size="small"
                          label="Postal Code"
                          required
                          variant="outlined"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-4">
                        <TextField
                          fullWidth
                          size="small"
                          label="Site Phone Number"
                          variant="outlined"
                          value={number}
                          onChange={(e) => setNumber(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Emergency & Site Contacts */}
                  <div className="mb-4">
                    <h6
                      className="font-weight-bold mb-3 pb-2 border-bottom d-flex align-items-center gap-2"
                      style={{ color: THEME_COLOR, fontSize: "15px" }}
                    >
                      <i className="fas fa-phone-alt"></i> Emergency & Site Contacts
                    </h6>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <TextField
                          fullWidth
                          size="small"
                          label="Client Contact Name"
                          variant="outlined"
                          value={clientContact}
                          onChange={(e) => setClientContact(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-6">
                        <TextField
                          fullWidth
                          size="small"
                          label="Client Phone Number"
                          variant="outlined"
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>

                      <div className="col-md-6">
                        <TextField
                          fullWidth
                          size="small"
                          label="Maintenance Contact Name"
                          variant="outlined"
                          value={maintenance}
                          onChange={(e) => setMaintenance(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-6">
                        <TextField
                          fullWidth
                          size="small"
                          label="Maintenance Phone Number"
                          variant="outlined"
                          value={maintenanceNumber}
                          onChange={(e) => setMaintenanceNumber(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>

                      <div className="col-md-6">
                        <TextField
                          fullWidth
                          size="small"
                          label="Police Contact / Department"
                          variant="outlined"
                          value={police}
                          onChange={(e) => setPolice(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-6">
                        <TextField
                          fullWidth
                          size="small"
                          label="Police Phone Number"
                          variant="outlined"
                          value={policeNumber}
                          onChange={(e) => setPoliceNumber(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>

                      <div className="col-md-6">
                        <TextField
                          fullWidth
                          size="small"
                          label="Towing Company Contact"
                          variant="outlined"
                          value={towing}
                          onChange={(e) => setTowing(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                      <div className="col-md-6">
                        <TextField
                          fullWidth
                          size="small"
                          label="Towing Phone Number"
                          variant="outlined"
                          value={towingNumber}
                          onChange={(e) => setTowingNumber(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Comments & File Upload */}
                  <div className="mb-4">
                    <h6
                      className="font-weight-bold mb-3 pb-2 border-bottom d-flex align-items-center gap-2"
                      style={{ color: THEME_COLOR, fontSize: "15px" }}
                    >
                      <i className="fas fa-clipboard-list"></i> Post Order Instructions & Attachments
                    </h6>
                    <div className="row g-3">
                      <div className="col-md-12">
                        <TextField
                          fullWidth
                          multiline
                          rows={4}
                          label="Post Order Instructions / Comments"
                          variant="outlined"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          sx={muiInputSx}
                        />
                      </div>

                      <div className="col-md-12">
                        <label className="form-label font-weight-500 text-muted" style={{ fontSize: "13px" }}>
                          Upload Attachment (Image, PDF, DOC, DOCX)
                        </label>
                        <div className="d-flex align-items-center gap-3">
                          <button
                            className="btn btn-sm d-flex align-items-center gap-2"
                            onClick={triggerFile}
                            type="button"
                            style={{
                              borderRadius: "8px",
                              borderColor: THEME_COLOR,
                              color: THEME_COLOR,
                              border: `1px solid ${THEME_COLOR}`,
                              backgroundColor: "#fff",
                            }}
                          >
                            <i className="fas fa-cloud-upload-alt"></i> Upload File
                          </button>
                          <input
                            type="file"
                            ref={inputFileRef}
                            style={{ display: "none" }}
                            accept="image/*,.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={onFileChangeCapture}
                          />
                        </div>

                        {(file || existingImageUrl) && (() => {
                          const att = getAttachmentInfo();
                          return (
                            <div className="mt-3 p-2 border rounded bg-light d-flex align-items-center justify-content-between gap-3 position-relative" style={{ maxWidth: "450px" }}>
                              <div className="d-flex align-items-center gap-2 overflow-hidden">
                                {att.type === "image" && (
                                  <img
                                    ref={imgRef}
                                    src={att.url}
                                    alt="Preview"
                                    style={{ width: "45px", height: "45px", objectFit: "cover", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                                  />
                                )}
                                {att.type === "pdf" && (
                                  <div className="d-flex align-items-center justify-content-center bg-danger text-white rounded" style={{ width: "45px", height: "45px", fontSize: "20px" }}>
                                    <i className="fas fa-file-pdf"></i>
                                  </div>
                                )}
                                {att.type === "doc" && (
                                  <div className="d-flex align-items-center justify-content-center bg-primary text-white rounded" style={{ width: "45px", height: "45px", fontSize: "20px" }}>
                                    <i className="fas fa-file-word"></i>
                                  </div>
                                )}
                                {att.type === "other" && (
                                  <div className="d-flex align-items-center justify-content-center bg-secondary text-white rounded" style={{ width: "45px", height: "45px", fontSize: "20px" }}>
                                    <i className="fas fa-file-alt"></i>
                                  </div>
                                )}

                                <div className="text-truncate">
                                  <div className="fw-semibold text-dark text-truncate" style={{ fontSize: "13px" }}>
                                    {att.name}
                                  </div>
                                  <span className="badge bg-secondary text-capitalize" style={{ fontSize: "10px" }}>
                                    {att.type.toUpperCase()}
                                  </span>
                                </div>
                              </div>

                              <div className="d-flex align-items-center gap-2">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                                  onClick={() => setShowPreviewModal(true)}
                                  style={{ fontSize: "12px", borderRadius: "6px" }}
                                >
                                  <i className="fas fa-eye"></i> Preview
                                </button>
                                <button
                                  type="button"
                                  onClick={removeFile}
                                  title="Remove File"
                                  style={{
                                    width: "28px",
                                    height: "28px",
                                    borderRadius: "50%",
                                    backgroundColor: "#dc2626",
                                    color: "#ffffff",
                                    border: "none",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                    padding: 0,
                                    flexShrink: 0,
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
                                  }}
                                >
                                  <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    style={{ display: "block" }}
                                  >
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="d-flex align-items-center justify-content-end gap-2 pt-3 border-top">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => navigate(-1)}
                      style={{ borderRadius: "8px" }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn text-white font-weight-600"
                      disabled={btnloading}
                      style={{
                        backgroundColor: THEME_COLOR,
                        borderColor: THEME_COLOR,
                        borderRadius: "8px",
                        padding: "8px 24px",
                      }}
                    >
                      {btnloading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-save me-1"></i> Submit
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Multi-Format File Preview Modal */}
      {showPreviewModal && (
        <Modal
          show={showPreviewModal}
          onHide={() => setShowPreviewModal(false)}
          size="lg"
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title style={{ fontSize: "16px", color: THEME_COLOR }}>
              <i className="fas fa-search me-2"></i> File Preview: {getAttachmentInfo().name}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ minHeight: "350px", backgroundColor: "#f8fafc" }}>
            {(() => {
              const att = getAttachmentInfo();
              if (att.type === "image") {
                return (
                  <div className="text-center p-2">
                    <img
                      src={att.url}
                      alt="Attachment Full Preview"
                      style={{ maxWidth: "100%", maxHeight: "550px", borderRadius: "8px", objectFit: "contain", border: "1px solid #cbd5e1" }}
                    />
                  </div>
                );
              }
              if (att.type === "pdf") {
                return (
                  <div>
                    <iframe
                      src={att.url}
                      title="PDF Preview"
                      width="100%"
                      height="500px"
                      style={{ border: "1px solid #cbd5e1", borderRadius: "8px" }}
                    />
                    <div className="text-center mt-2">
                      <a
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-primary"
                      >
                        <i className="fas fa-external-link-alt me-1"></i> Open PDF in New Tab
                      </a>
                    </div>
                  </div>
                );
              }
              if (att.type === "doc") {
                return (
                  <div className="text-center p-3">
                    {existingImageUrl ? (
                      <div>
                        <iframe
                          src={`https://docs.google.com/viewer?url=${encodeURIComponent(existingImageUrl)}&embedded=true`}
                          title="Document Preview"
                          width="100%"
                          height="480px"
                          style={{ border: "1px solid #cbd5e1", borderRadius: "8px" }}
                        />
                        <div className="mt-2">
                          <a
                            href={existingImageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-primary"
                            download
                          >
                            <i className="fas fa-download me-1"></i> Download Document
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 border rounded bg-white shadow-sm d-inline-block text-start" style={{ maxWidth: "450px" }}>
                        <div className="d-flex align-items-center gap-3 mb-3">
                          <i className="fas fa-file-word text-primary" style={{ fontSize: "40px" }}></i>
                          <div>
                            <h6 className="mb-0 text-dark fw-bold">{att.name}</h6>
                            <small className="text-muted">Microsoft Word Document</small>
                          </div>
                        </div>
                        <p className="text-muted" style={{ fontSize: "13px" }}>
                          Local document ready for upload. Submit form to commit file to server.
                        </p>
                        {att.url && (
                          <a
                            href={att.url}
                            download={att.name}
                            className="btn btn-sm btn-outline-primary w-100"
                          >
                            <i className="fas fa-download me-1"></i> Download Local Copy
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <div className="text-center p-4">
                  <p className="text-muted">No inline preview available for this file type.</p>
                  {att.url && (
                    <a href={att.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary">
                      <i className="fas fa-download me-1"></i> Download / View File
                    </a>
                  )}
                </div>
              );
            })()}
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setShowPreviewModal(false)}
            >
              Close
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
};

export default PostOrderList;
