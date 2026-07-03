import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TopBar from "../../../sections/TopBar";
import Sidebar from "../../../sections/Sidebar";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import Spinner from "../../../sections/Spinner";
import moment from "moment";
import { FaUpload, FaCalendarAlt, FaTimes, FaRegImage, FaTrashAlt } from "react-icons/fa";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { Modal } from "react-bootstrap";
import "../../../customCss/Photostamps.css";

const Photostamps = () => {
  const { siteId } = useParams();
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [siteName, setSiteName] = useState("");
  const [selectedDate, setSelectedDate] = useState(moment().format("YYYY-MM-DD"));
  const [photostamps, setPhotostamps] = useState([]);
  
  // Loading states
  const [loadingSite, setLoadingSite] = useState(false);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Drag & drop / upload states
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const fileInputRef = useRef(null);

  // Lightbox modal state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  // Delete modal state
  const [deletePop, setDeletePop] = useState(false);
  const [stampToDelete, setStampToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    document.title = "Photostamps || Officer Apps";
    window.scrollTo(0, 0);

    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();

    if (siteId) {
      fetchSiteName();
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      // Clean up object URLs
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [siteId]);

  // Fetch photostamps when siteId or selectedDate changes
  useEffect(() => {
    if (siteId && selectedDate) {
      fetchPhotostamps();
    }
  }, [siteId, selectedDate]);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const fetchSiteName = () => {
    setLoadingSite(true);
    DataService.getSitesById(siteId)
      .then((res) => {
        const site = res.data?.data || res.data;
        if (site) {
          setSiteName(site.siteName || "");
        }
        setLoadingSite(false);
      })
      .catch((err) => {
        console.error("Error fetching site details:", err);
        toast.error("Failed to load site details");
        setLoadingSite(false);
      });
  };

  const fetchPhotostamps = () => {
    setLoadingGallery(true);
    DataService.getPhotostamps(siteId, selectedDate)
      .then((res) => {
        const data = res.data?.data || res.data || [];
        setPhotostamps(Array.isArray(data) ? data : []);
        setLoadingGallery(false);
      })
      .catch((err) => {
        console.error("Error fetching photostamps:", err);
        toast.error("Failed to load photostamps");
        setLoadingGallery(false);
        setPhotostamps([]);
      });
  };

  // Drag and Drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files) => {
    const validImageFiles = Array.from(files).filter((file) => 
      file.type.startsWith("image/")
    );

    if (validImageFiles.length === 0) {
      toast.warning("Please upload valid image files only.");
      return;
    }

    const newFiles = [...selectedFiles, ...validImageFiles];
    setSelectedFiles(newFiles);

    const newPreviews = validImageFiles.map((file) => ({
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2), // Size in MB
      url: URL.createObjectURL(file)
    }));

    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeFileFromQueue = (index) => {
    // Revoke the object URL to avoid memory leak
    URL.revokeObjectURL(previews[index].url);

    const updatedFiles = [...selectedFiles];
    updatedFiles.splice(index, 1);
    setSelectedFiles(updatedFiles);

    const updatedPreviews = [...previews];
    updatedPreviews.splice(index, 1);
    setPreviews(updatedPreviews);
  };

  const clearQueue = () => {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setSelectedFiles([]);
    setPreviews([]);
  };

  const handleUpload = () => {
    if (selectedFiles.length === 0) {
      toast.error("Please add some images to upload first.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("siteId", siteId);
    formData.append("date", selectedDate);

    // Append attachments
    selectedFiles.forEach((file) => {
      formData.append("attachments", file);
    });

    DataService.addPhotostamp(formData)
      .then((res) => {
        toast.success("Photostamps uploaded successfully!");
        clearQueue();
        fetchPhotostamps();
        setUploading(false);
      })
      .catch((err) => {
        console.error("Upload error:", err);
        const errorMsg = err.response?.data?.message || "Failed to upload photostamps.";
        toast.error(errorMsg);
        setUploading(false);
      });
  };

  const handleDeleteUploaded = (id, e) => {
    e.stopPropagation(); // Avoid triggering lightbox on image click
    setStampToDelete(id);
    setDeletePop(true);
  };

  const confirmDelete = () => {
    if (stampToDelete) {
      setDeleting(true);
      DataService.deletePhotostamp(stampToDelete)
        .then(() => {
          toast.success("Photostamp deleted successfully");
          setDeletePop(false);
          setStampToDelete(null);
          fetchPhotostamps();
        })
        .catch((err) => {
          console.error("Delete error:", err);
          toast.error("Failed to delete photostamp");
          setDeletePop(false);
          setStampToDelete(null);
        })
        .finally(() => {
          setDeleting(false);
        });
    }
  };

  const openLightbox = (photo) => {
    setLightboxImage(photo);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    setLightboxImage(null);
  };

  // Flat map all attachments for rendering
  const allPhotos = [];
  photostamps.forEach((stamp) => {
    if (stamp.attachments && Array.isArray(stamp.attachments)) {
      stamp.attachments.forEach((att) => {
        allPhotos.push({
          stampId: stamp._id,
          attachmentId: att._id,
          url: att.url || att.filepath || att.attachment,
          createdAt: stamp.createdAt,
        });
      });
    } else if (stamp.filepath || stamp.url || stamp.attachment) {
      allPhotos.push({
        stampId: stamp._id,
        attachmentId: stamp._id,
        url: stamp.filepath || stamp.url || stamp.attachment,
        createdAt: stamp.createdAt,
      });
    }
  });

  return (
    <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar isSidebarOpen={isSidebarOpen} />
      <div className="innerRight">
        <TopBar
          title="Photostamps"
          menu="Setup"
          toggleSidebar={toggleSidebar}
        />
        
        <div className="photostamps-container">
          {/* Header Section */}
          <div className="row mb-4 align-items-center">
            <div className="col-sm-6">
              <h3 className="colorHeadThree mb-0">
                {loadingSite ? "Loading..." : siteName ? `Photostamps: ${siteName}` : "Photostamps"}
              </h3>
            </div>
            <div className="col-sm-6 text-end">
              <button className="btn btn-secondary" onClick={() => navigate(-1)}>
                Back to Sites
              </button>
            </div>
          </div>

          <div className="row">
            {/* Left side: Upload & Previews */}
            <div className="col-lg-5 col-md-12">
              <div className="photostamps-card">
                <h4 className="mb-3" style={{ color: "#084e8a", fontWeight: "600" }}>Upload Photostamps</h4>
                
                {/* Date Selector */}
                <div className="mb-4">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="Select Date"
                      format="MM-DD-YYYY"
                      value={selectedDate ? dayjs(selectedDate) : null}
                      onChange={(newValue) => {
                        setSelectedDate(newValue ? newValue.format("YYYY-MM-DD") : moment().format("YYYY-MM-DD"));
                      }}
                      slotProps={{
                        textField: {
                          size: "small",
                          fullWidth: true,
                          sx: {
                            background: "#fff",
                            "& .MuiOutlinedInput-root": {
                              "&.Mui-focused fieldset": {
                                borderColor: "#084e8a",
                              },
                            },
                            "& .MuiInputLabel-root.Mui-focused": {
                              color: "#084e8a",
                            },
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>
                </div>

                {/* Drag and Drop Container */}
                <div
                  className={`dropzone-container ${dragActive ? "drag-active" : ""}`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    className="d-none"
                    onChange={handleFileChange}
                  />
                  <div className="dropzone-icon">
                    <FaUpload />
                  </div>
                  <p className="dropzone-text">Drag & drop your images here</p>
                  <p className="dropzone-subtext">or click to browse from device</p>
                </div>

                {/* Queue Previews */}
                {previews.length > 0 && (
                  <div className="mt-4">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="preview-queue-title mb-0">Preview Queue ({previews.length})</h5>
                      <button className="btn btn-sm btn-link text-danger p-0" onClick={clearQueue}>
                        Clear All
                      </button>
                    </div>
                    <div className="preview-grid">
                      {previews.map((preview, index) => (
                        <div className="preview-card" key={index} title={`${preview.name} (${preview.size} MB)`}>
                          <img src={preview.url} alt={`preview-${index}`} />
                          <button
                            type="button"
                            className="remove-btn-overlay"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFileFromQueue(index);
                            }}
                            title="Remove from queue"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="d-grid gap-2">
                      <button
                        className="btn btn-primary py-2 d-flex align-items-center justify-content-center gap-2"
                        onClick={handleUpload}
                        disabled={uploading}
                      >
                        {uploading ? (
                          <>
                            <Spinner size="sm" /> Uploading...
                          </>
                        ) : (
                          <>
                            <FaUpload /> Upload to {moment(selectedDate).format("MMM D, YYYY")}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right side: Gallery of existing uploaded images */}
            <div className="col-lg-7 col-md-12">
              <div className="photostamps-card" style={{ minHeight: "350px" }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="mb-0" style={{ color: "#084e8a", fontWeight: "600" }}>
                    Gallery - {moment(selectedDate).format("MMM D, YYYY")}
                  </h4>
                  <span className="badge bg-primary" style={{ fontSize: "14px", padding: "6px 12px" }}>
                    Total: {allPhotos.length}
                  </span>
                </div>

                {loadingGallery ? (
                  <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "200px" }}>
                    <Spinner />
                  </div>
                ) : allPhotos.length > 0 ? (
                  <div className="gallery-grid">
                    {allPhotos.map((photo, i) => {
                      const formattedTime = photo.createdAt 
                        ? moment(photo.createdAt).format("h:mm A") 
                        : "";
                      return (
                        <div
                          className="gallery-item-card"
                          key={photo.attachmentId || i}
                          onClick={() => openLightbox(photo)}
                        >
                          <img src={photo.url} alt="Photostamp" onError={(e) => {
                            e.target.src = "https://placehold.co/400?text=Image+Load+Failed";
                          }} />
                          
                          {/* Deletion cross overlay */}
                          <button
                            type="button"
                            className="remove-btn-overlay"
                            onClick={(e) => handleDeleteUploaded(photo.stampId, e)}
                            title="Delete photostamp"
                          >
                            <FaTimes />
                          </button>

                          {/* Hover info overlay */}
                          <div className="gallery-card-overlay">
                            <div className="gallery-timestamp">{formattedTime || "Uploaded"}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty-gallery-state">
                    <FaRegImage className="empty-gallery-icon" />
                    <h5>No Photostamps found</h5>
                    <p>There are no images uploaded for this date. Select another date or upload files on the left.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Lightbox / Image Viewer Modal */}
        {lightboxOpen && lightboxImage && (
          <div className="lightbox-backdrop" onClick={closeLightbox}>
            <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
              <button className="lightbox-close" onClick={closeLightbox}>
                <FaTimes />
              </button>
              <img
                src={lightboxImage.url}
                alt="Enlarged Photostamp"
                className="lightbox-img"
                onError={(e) => {
                  e.target.src = "https://placehold.co/800x600?text=Image+Load+Failed";
                }}
              />
              <div className="lightbox-info">
                Uploaded: {lightboxImage.createdAt 
                  ? moment(lightboxImage.createdAt).format("MMMM Do YYYY, h:mm:ss A") 
                  : moment(selectedDate).format("MMMM Do YYYY")}
              </div>
            </div>
          </div>
        )}
        {/* Delete Confirmation Modal */}
        <Modal
          show={deletePop}
          onHide={() => {
            setDeletePop(false);
            setStampToDelete(null);
          }}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title style={{ color: "#084e8a", fontWeight: "600", fontSize: "18px" }}>Delete Photostamp</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="text-center">
              <p className="mb-0">
                Are you sure you want to Delete this Photostamp?
              </p>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-primary"
              onClick={confirmDelete}
              disabled={deleting}
              style={{ background: "#084e8a", borderColor: "#084e8a" }}
            >
              {deleting ? <Spinner /> : "Delete"}
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={deleting}
              onClick={() => {
                setDeletePop(false);
                setStampToDelete(null);
              }}
            >
              Cancel
            </button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
};

export default Photostamps;
