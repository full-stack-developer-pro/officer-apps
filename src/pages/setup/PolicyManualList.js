import React, { useEffect, useState } from "react";
import DataService from "../../services/data.service";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import { toast } from "react-toastify";
import "../../customCss/PolicyManual.css";

const PolicyManualList = () => {
  const [addEntryPop, setEntryPop] = useState(false);
  const [optionSitePop, setOptionSitePop] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [btnloading, setBtnloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [dataById, setDataById] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubCategory, setSelectedSubCategory] = useState("");
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [selectEditId, setSelectEditId] = useState(null);
  const userID = JSON.parse(localStorage.getItem("userId"));
  const [deleteUser, setDeleteUser] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [subCatData, setSubCatData] = useState([]);
  const [filteredSubCatData, setFilteredSubCatData] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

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

  useEffect(() => {
    document.title = "Policy Manual";
    getSubCategory();
    getCategory();
    getPolicyManual();
  }, []);

  const getErrorMessage = (error) => {
    return (
      (error.response &&
        error.response.data &&
        (error.response.data.message ||
          error.response.data.msg ||
          error.response.data.error ||
          (typeof error.response.data === "string" ? error.response.data : null))) ||
      error.message ||
      error.toString()
    );
  };

  const handleCategoryChange = (e) => {
    const selectedId = e.target.value;
    setSelectedCategory(selectedId);
    setSelectedSubCategory("");
    const filtered = (subCatData || []).filter(
      (subCat) => subCat.parentId?._id === selectedId
    );
    setFilteredSubCatData(filtered);
  };

  const handleCategoryChangeTo = (id, id2) => {
    setSelectedCategory(id);
    const filtered = (subCatData || []).filter(
      (subCat) => subCat.parentId?._id === id
    );
    setFilteredSubCatData(filtered);
    setSelectedSubCategory(id2);
  };

  const handleSubCategoryChange = (e) => {
    const selectedSubId = e.target.value;
    setSelectedSubCategory(selectedSubId);
  };

  const getSubCategory = () => {
    DataService.getSubCategory()
      .then((res) => {
        setSubCatData(res?.data?.data || []);
      })
      .catch((error) => {
        console.error("Failed to fetch subcategory details", error);
      });
  };

  const getCategory = () => {
    DataService.getCategory()
      .then((res) => {
        setCategoryData(res?.data?.data || []);
      })
      .catch((error) => {
        console.error("Failed to fetch category details", error);
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedCategory) {
      toast.error("Category is required.");
      return;
    }
    if (!selectedSubCategory) {
      toast.error("Sub Category is required.");
      return;
    }
    if (!title) {
      toast.error("Title is required.");
      return;
    }
    if (!details) {
      toast.error("Details is required.");
      return;
    }
    setLoading(true);
    setBtnloading(true);
    const formData = new FormData();
    formData.append("categoryName", selectedCategory);
    formData.append("subCategoryName", selectedSubCategory);
    formData.append("title", title);
    formData.append("details", details);
    if (file) {
      formData.append("attachments", file);
    }
    formData.append("adminId", userID);

    DataService.addPolicyManualList(formData)
      .then(() => {
        toast.success("Policy Manual added successfully!");
        setLoading(false);
        setBtnloading(false);
        setEntryPop(false);
        setDetails("");
        setTitle("");
        setSelectedCategory("");
        setSelectedSubCategory("");
        setFile(null);
        setFilePreview(null);
        getPolicyManual();
      })
      .catch((error) => {
        setLoading(false);
        setBtnloading(false);
        toast.error(getErrorMessage(error));
      });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);

    if (selectedFile && selectedFile.type.startsWith("image/")) {
      const fileUrl = URL.createObjectURL(selectedFile);
      setFilePreview(fileUrl);
    } else {
      setFilePreview(null);
    }
  };

  const getPolicyManual = () => {
    DataService.getPolicyManual()
      .then((res) => {
        setData(res?.data?.data || []);
      })
      .catch((error) => {
        console.error("Error fetching policy manuals:", error);
      });
  };

  const handleEdit = (id) => {
    setOptionSitePop(true);
    setSelectEditId(id);
    getPolicyManualById(id);
  };

  const getPolicyManualById = (id) => {
    DataService.getPolicyManualById(id)
      .then((res) => {
        const policyData = res?.data?.data;
        setDataById(policyData);
        setTitle(policyData?.title || "");
        setDetails(policyData?.details || "");

        setSelectedCategory(policyData?.categoryName?._id);
        handleCategoryChangeTo(
          policyData?.categoryName?._id,
          policyData?.subCategoryName?._id
        );
        setSelectedSubCategory(policyData?.subCategoryName?._id);

        const attachment = policyData?.attachments?.[0];
        if (attachment) {
          setFile({ url: attachment.url, path: attachment.path, name: attachment.path || "attachment" });
          setFilePreview(
            attachment.url?.endsWith(".png") || attachment.url?.endsWith(".jpg") || attachment.url?.endsWith(".jpeg")
              ? `https://officer-reports-backend.onrender.com${attachment.url}`
              : null
          );
        } else {
          setFile(null);
          setFilePreview(null);
        }
      })
      .catch((error) => {
        console.error("Error fetching policy data:", error);
      });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!title) {
      toast.error("Title is required.");
      return;
    }
    if (!details) {
      toast.error("Details is required.");
      return;
    }
    setLoading(true);
    setBtnloading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("details", details);
    if (file && file instanceof File) {
      formData.append("attachments", file);
    }
    DataService.updatePolicyManual(selectEditId, formData)
      .then(() => {
        toast.success("Policy Manual Updated successfully!");
        setLoading(false);
        setBtnloading(false);
        setOptionSitePop(false);
        getPolicyManual();
      })
      .catch((error) => {
        setLoading(false);
        setBtnloading(false);
        toast.error(getErrorMessage(error));
      });
  };

  const handleDeleteUser = (userId, username) => {
    setLoading(true);
    DataService.deletePolicyManual(userId)
      .then(() => {
        toast.success(`${username} deleted successfully`);
        getPolicyManual();
        setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        toast.error(getErrorMessage(error));
      });
  };

  const confirmDelete = (userId, username) => {
    setDeleteUser({ userId, username });
  };

  const cancelDelete = () => {
    setDeleteUser(null);
  };

  const executeDelete = () => {
    if (deleteUser) {
      handleDeleteUser(deleteUser.userId, deleteUser.username);
      setDeleteUser(null);
    }
  };

  const filteredData = (data || []).filter((item) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const catName = item?.categoryName?.categoryName?.toLowerCase() || "";
    const subCatName = item?.subCategoryName?.categoryName?.toLowerCase() || "";
    const titleText = item?.title?.toLowerCase() || "";
    const detailsText = item?.details?.toLowerCase() || "";
    return (
      catName.includes(term) ||
      subCatName.includes(term) ||
      titleText.includes(term) ||
      detailsText.includes(term)
    );
  });

  return (
    <>
      <div
        className={`main_layout ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar title="Policy Manual" toggleSidebar={toggleSidebar} />

          <div className="policy-manual-container">
            {/* Header & Page Title */}
            <div className="policy-manual-header">
              <div className="policy-manual-title">
                <h1>Policy Manual</h1>
                <p>Manage company guidelines, policies, and operational manuals</p>
              </div>
            </div>

            {/* Toolbar: Add button, Record Count, Search Filter */}
            <div className="policy-toolbar">
              <div className="policy-toolbar-left">
                <button
                  className="policy-add-btn"
                  onClick={() => {
                    setTitle("");
                    setDetails("");
                    setSelectedCategory("");
                    setSelectedSubCategory("");
                    setFile(null);
                    setFilePreview(null);
                    setEntryPop(true);
                  }}
                >
                  <i className="fas fa-plus-circle"></i> Add Entry
                </button>
                <div className="policy-count-badge">
                  <i className="fas fa-file-alt"></i> Record Count: {data?.length || 0}
                </div>
              </div>

              <div className="policy-toolbar-right">
                <div className="policy-search-box">
                  <i className="fas fa-search"></i>
                  <input
                    type="text"
                    placeholder="Search policies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Main Table Card */}
            <div className="policy-card">
              <div className="policy-table-wrapper">
                <table className="policy-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Sub Category</th>
                      <th>Title</th>
                      <th style={{ textAlign: "right", paddingRight: "28px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData && filteredData.length > 0 ? (
                      filteredData.map((item) => (
                        <tr key={item?._id}>
                          <td>
                            <span className="policy-cat-badge">
                              {item?.categoryName?.categoryName || "N/A"}
                            </span>
                          </td>
                          <td>
                            <span className="policy-subcat-badge">
                              {item?.subCategoryName?.categoryName || "N/A"}
                            </span>
                          </td>
                          <td>
                            <span className="policy-title-val">{item?.title || "Untitled"}</span>
                          </td>
                          <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                            <div className="policy-actions-group">
                              <button
                                className="policy-btn-edit"
                                onClick={() => handleEdit(item?._id)}
                              >
                                <i className="fas fa-edit"></i> Edit
                              </button>

                              <button
                                className="policy-btn-delete"
                                onClick={() => confirmDelete(item?._id, item?.title)}
                              >
                                <i className="fas fa-trash-alt"></i> Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4">
                          <div className="policy-empty-state">
                            <i className="fas fa-folder-open"></i>
                            <p className="m-0 font-medium">
                              {searchTerm ? "No policy manuals matching your search" : "No policy manuals found"}
                            </p>
                          </div>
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

      {/* ###################### Add Entry Pop up ############################################## */}
      {addEntryPop && (
        <div className="main-sec-popup">
          <div className="policy-modal-card" data-aos="zoom-in">
            <div className="policy-modal-header">
              <h4>Add Entry</h4>
              <i
                className="fas fa-times close-icon"
                onClick={() => setEntryPop(false)}
              ></i>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="policy-modal-body">
                <div className="policy-modal-grid">
                  {/* Left Column: Category, Sub Category, Title, Details */}
                  <div className="policy-form-left">
                    <div className="policy-form-group">
                      <label className="policy-label">
                        <span className="policy-req-star">*</span> Category
                      </label>
                      <select
                        className="policy-select"
                        value={selectedCategory}
                        onChange={handleCategoryChange}
                      >
                        <option value="">-- Select a Category --</option>
                        {(categoryData || []).map((category) => (
                          <option key={category._id} value={category._id}>
                            {category?.categoryName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="policy-form-group">
                      <label className="policy-label">
                        <span className="policy-req-star">*</span> Sub Category
                      </label>
                      <select
                        className="policy-select"
                        value={selectedSubCategory}
                        onChange={handleSubCategoryChange}
                        disabled={!selectedCategory}
                      >
                        <option value="">-- Select a Sub Category --</option>
                        {(filteredSubCatData || []).map((category) => (
                          <option key={category._id} value={category._id}>
                            {category?.categoryName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="policy-form-group">
                      <label className="policy-label">
                        <span className="policy-req-star">*</span> Title
                      </label>
                      <input
                        type="text"
                        className="policy-input"
                        placeholder="Enter entry title..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>

                    <div className="policy-form-group">
                      <label className="policy-label">
                        <span className="policy-req-star">*</span> Details
                      </label>
                      <textarea
                        className="policy-textarea"
                        placeholder="Enter entry details and instructions..."
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Right Column: File Upload */}
                  <div className="policy-form-right">
                    <div className="policy-upload-card">
                      <i className="fas fa-cloud-upload-alt upload-icon"></i>
                      <p>Upload attachments or documents</p>
                      <label className="policy-upload-btn-label">
                        <i className="fas fa-folder-open"></i> Choose File
                        <input type="file" onChange={handleFileChange} hidden />
                      </label>

                      {file && filePreview && (
                        <div className="policy-preview-wrapper">
                          <img
                            src={filePreview}
                            alt="File Preview"
                            className="policy-preview-img"
                          />
                        </div>
                      )}

                      {file && !filePreview && (
                        <div className="policy-preview-wrapper">
                          <div className="policy-file-name-badge">
                            <i className="fas fa-paperclip"></i> {file.name || "Attachment"}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="policy-modal-footer">
                <button
                  type="submit"
                  className="policy-btn-submit"
                  disabled={btnloading || loading}
                >
                  {btnloading || loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin me-1"></i> Submitting...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-check-circle"></i> Submit
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="policy-btn-cancel"
                  onClick={() => setEntryPop(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ###################### Edit Entry Pop up ############################################## */}
      {optionSitePop && (
        <div className="main-sec-popup">
          <div className="policy-modal-card" data-aos="zoom-in">
            <div className="policy-modal-header">
              <h4>Edit Entry</h4>
              <i
                className="fas fa-times close-icon"
                onClick={() => setOptionSitePop(false)}
              ></i>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="policy-modal-body">
                <div className="policy-modal-grid">
                  {/* Left Column: Readonly Category/SubCategory, Title, Details */}
                  <div className="policy-form-left">
                    <div className="policy-form-group">
                      <label className="policy-label">Category</label>
                      <div className="policy-readonly-val">
                        {dataById?.categoryName?.categoryName || "N/A"}
                      </div>
                    </div>

                    <div className="policy-form-group">
                      <label className="policy-label">Sub Category</label>
                      <div className="policy-readonly-val">
                        {dataById?.subCategoryName?.categoryName || "N/A"}
                      </div>
                    </div>

                    <div className="policy-form-group">
                      <label className="policy-label">
                        <span className="policy-req-star">*</span> Title
                      </label>
                      <input
                        type="text"
                        className="policy-input"
                        placeholder="Enter entry title..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>

                    <div className="policy-form-group">
                      <label className="policy-label">
                        <span className="policy-req-star">*</span> Details
                      </label>
                      <textarea
                        className="policy-textarea"
                        placeholder="Enter entry details..."
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Right Column: File Upload */}
                  <div className="policy-form-right">
                    <div className="policy-upload-card">
                      <i className="fas fa-cloud-upload-alt upload-icon"></i>
                      <p>Update attachment or image</p>
                      <label className="policy-upload-btn-label">
                        <i className="fas fa-folder-open"></i> Choose File
                        <input type="file" onChange={handleFileChange} hidden />
                      </label>

                      {filePreview ? (
                        <div className="policy-preview-wrapper">
                          <img
                            src={filePreview}
                            alt="Preview"
                            className="policy-preview-img"
                          />
                        </div>
                      ) : (
                        file?.url && (
                          <div className="policy-preview-wrapper">
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noreferrer"
                              className="policy-file-name-badge"
                            >
                              <i className="fas fa-download"></i> View Attachment
                            </a>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="policy-modal-footer">
                <button
                  type="submit"
                  className="policy-btn-submit"
                  disabled={btnloading || loading}
                >
                  {btnloading || loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin me-1"></i> Updating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-check-circle"></i> Update
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="policy-btn-cancel"
                  onClick={() => setOptionSitePop(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ###################### Delete Confirmation Pop up ############################################## */}
      {deleteUser && (
        <div className="main-sec-popup">
          <div className="policy-delete-card" data-aos="zoom-in">
            <div className="policy-delete-icon-circle">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <h3>Delete Policy Entry?</h3>
            <p>
              Are you sure you want to delete <strong>"{deleteUser.username}"</strong>?
              <br />
              This action cannot be undone.
            </p>
            <div className="policy-delete-actions">
              <button
                type="button"
                className="policy-btn-danger-confirm"
                onClick={executeDelete}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin me-1"></i> Deleting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-trash-alt"></i> Yes, Delete
                  </>
                )}
              </button>
              <button
                type="button"
                className="policy-btn-cancel"
                onClick={cancelDelete}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PolicyManualList;
