import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import DataService from "../../services/data.service";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import { toast } from "react-toastify";
const PolicyManualList = () => {
  const [addEntryPop, setEntryPop] = useState(false);
  const [optionSitePop, setOptionSitePop] = useState(false);
  const [removeSitePop, setRemoveSitePop] = useState(false);
  const [selectedOption, setSelectedOption] = useState("");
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
  const [categoryData, setCategoryData] = useState(null);
  const [subCatData, setSubCatData] = useState(null);
  const [filteredSubCatData, setFilteredSubCatData] = useState([]);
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

  useEffect(() => {
    getSubCategory();
    getCategory();
  }, []);

  const handleCategoryChange = (e) => {
    const selectedId = e.target.value;
    setSelectedCategory(selectedId);
    const filteredSubCategories = subCatData.filter(
      (subCat) => subCat.parentId?._id === selectedId
    );
    setFilteredSubCatData(filteredSubCategories);
  };
  const handleCategoryChangeTo = (id, id2) => {
    setSelectedCategory(id);
    const filteredSubCategories = subCatData.filter(
      (subCat) => subCat.parentId?._id === id
    );
    setFilteredSubCatData(filteredSubCategories);
    setSelectedSubCategory(id2);
  };

  const handleSubCategoryChange = (e) => {
    const selectedSubId = e.target.value;
    setSelectedSubCategory(selectedSubId);
  };

  const getSubCategory = () => {
    DataService.getSubCategory()
      .then((data) => {
        setSubCatData(data.data.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };
  const getCategory = () => {
    DataService.getCategory()
      .then((data) => {
        setCategoryData(data.data.data);
      })
      .catch((error) => {
        console.error("Failed to fetch client details", error);
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    if (!selectedCategory) {
      toast.error("Category is required.");
      setBtnloading(false);
      return;
    }
    if (!selectedSubCategory) {
      toast.error("Sub Category is required.");
      setBtnloading(false);
      return;
    }
    if (!title) {
      toast.error("Title is required.");
      setBtnloading(false);
      return;
    }
    if (!details) {
      toast.error("Details is required.");
      setBtnloading(false);
      return;
    }
    const formData = new FormData();
    formData.append("categoryName", selectedCategory);
    formData.append("subCategoryName", selectedSubCategory);
    formData.append("title", title);
    formData.append("details", details);
    // formData.append("attachments", file);
    formData.append("adminId", userID);

    DataService.addPolicyManualList(formData)
      .then(() => {
        toast.success("Policy Manual added successfully!");
        setLoading(false);
        setBtnloading(false);
        setEntryPop(false);
        setDetails(false);
        setTitle(false);
        getPolicyManual();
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

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);

    if (selectedFile && selectedFile.type.startsWith("image/")) {
      const fileUrl = URL.createObjectURL(selectedFile);
      setFilePreview(fileUrl); // Update the file preview for the new image
    } else {
      setFilePreview(null);
    }
  };
  useEffect(() => {
    getPolicyManual();
  }, []);
  const getPolicyManual = () => {
    DataService.getPolicyManual()
      .then((data) => {
        setData(data?.data?.data);
      })
      .catch((error) => {
        console.error("Error fetching Sites:", error);
      });
  };

  const handleEdit = (id) => {
    setOptionSitePop(true);
    setSelectEditId(id);
    getPolicyManualById(id);
  };
  const getPolicyManualById = (id) => {
    DataService.getPolicyManualById(id)
      .then((data) => {
        const policyData = data?.data?.data;
        setDataById(policyData);
        setTitle(policyData?.title);
        setDetails(policyData?.details);

        setSelectedCategory(policyData?.categoryName?._id);
        handleCategoryChangeTo(
          policyData?.categoryName?._id,
          policyData?.subCategoryName?._id
        );
        setSelectedSubCategory(policyData?.subCategoryName?._id);

        const attachment = policyData?.attachments?.[0];
        if (attachment) {
          setFile({ url: attachment.url, path: attachment.path });
          setFilePreview(
            attachment.url.endsWith(".png") || attachment.url.endsWith(".jpg")
              ? `https://officer-reports-backend.onrender.com${attachment.url}`
              : null
          );
        }
      })
      .catch((error) => {
        console.error("Error fetching policy data:", error);
      });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    setLoading(true);
    setBtnloading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("details", details);
    formData.append("attachments", file);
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

  const handleDeleteUser = (userId, username) => {
    setLoading(true);
    DataService.deletePolicyManual(userId).then(
      () => {
        toast.success(`${username} deleted successfully`);
        getPolicyManual();
        setLoading(false);
      },
      (error) => {
        const resMessage =
          (error.response && error.response.data && error.response.data.msg) ||
          error.message ||
          error.toString();
        toast.error(resMessage, {});
        setLoading(false);
      }
    );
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
          <div className="main-sec-tracking">
            <div className="main-sec-tracking-flex">
              <div className="left-side-tarcking"></div>
              <div className="Right-side-tarcking">
                <div className="inner-right-side-tracking">
                  <div className="main-sec-allpage">
                    <div className="top-bar-sec-flex">
                      <h1>Policy Manual</h1>
                    </div>
                  </div>
                  <div className="inner-sec-middle-home">
                    <button
                      className="filter-button"
                      onClick={() => setEntryPop(true)}
                    >
                      <i className="fas fa-plus-circle client-add-icon"></i> Add
                      Entry
                    </button>
                    <span style={{ marginLeft: "10px" }}>Record Count: 11</span>
                  </div>

                  <div className="tableScroller">
                    <table className="table table-bordered table-margin">
                      <thead>
                        <tr className="client-table-border">
                          <th className="site-col-tabel-1" scope="col">
                            Category
                          </th>
                          <th className="site-col-tabel-1" scope="col">
                            Sub Category
                          </th>
                          <th className="site-col-tabel-1" scope="col">
                            Title
                          </th>

                          <th className="site-col-tabel-2" scope="col">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data && data.length > 0 ? (
                          data.map((item) => (
                            <tr key={item?._id} className="padding-client-table">
                              <td>{item?.categoryName?.categoryName}</td>
                              <td>{item?.subCategoryName?.categoryName}</td>
                              <td>{item?.title}</td>
                              <td style={{ whiteSpace: "nowrap" }}>
                                <div className="d-inline-flex gap-2">
                                  <button
                                    className="filter-button site-btn-padding site-margin-btn"
                                    style={{ margin: 0 }}
                                    onClick={() => handleEdit(item?._id)}
                                  >
                                    <i className="far fa-clock"></i> Edit
                                  </button>

                                  <button
                                    className="filter-button site-btn-padding site-margin-btn"
                                    style={{ margin: 0 }}
                                    onClick={() =>
                                      confirmDelete(item?._id, item?.title)
                                    }
                                  >
                                    <i className="far fa-times-circle"></i> Remove
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4" className="no-data-message">
                              No data found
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
      </div>

      {addEntryPop && (
        <div className="main-sec-popup">
          <div
            className="inner-sec-popup add-entry-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add Entry</h4>
              <i
                className="fas fa-times"
                onClick={() => setEntryPop(false)}
              ></i>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="add-entry-sec-label-pop">
                <div className="left-side-add-entry-sec-pop">
                  <div className="main-label-filed-pop">
                    <div className="left-side-label-filed-pop">
                      <span className="red-icon">*</span>{" "}
                      <label>Category</label>
                    </div>
                    <div className="right-side-filed-pop">
                      <select
                        className="select-category-sec"
                        onChange={handleCategoryChange}
                      >
                        <option value="">-- Select a Category --</option>
                        {categoryData.map((category) => (
                          <option key={category._id} value={category._id}>
                            {category?.categoryName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="main-label-filed-pop">
                    <div className="left-side-label-filed-pop">
                      <span className="red-icon">*</span>{" "}
                      <label>Sub Category</label>
                    </div>
                    <div className="right-side-filed-pop">
                      <select
                        className="select-category-sec"
                        onChange={handleSubCategoryChange}
                      >
                        <option value="">-- Select a Category --</option>
                        {filteredSubCatData.map((category) => (
                          <option key={category._id} value={category._id}>
                            {category?.categoryName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="main-label-filed-pop">
                    <div className="left-side-label-filed-pop">
                      <span className="red-icon">*</span> <label>Title</label>
                    </div>
                    <div className="right-side-filed-pop">
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="main-label-filed-pop">
                    <div className="left-side-label-filed-pop">
                      <span className="red-icon">*</span> <label>Details</label>
                    </div>
                    <div className="right-side-filed-pop">
                      <textarea
                        placeholder="Type your text here"
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="right-side-add-entry-sec-pop">
                  <div className="inner-sec-right-add-entry">
                    <label className="add-entry-btn">
                      <i className="fas fa-arrow-circle-up"></i> Upload File
                      <input type="file" onChange={handleFileChange} hidden />
                    </label>

                    {file && file.type.startsWith("image/") && filePreview && (
                      <div>
                        <img
                          src={filePreview}
                          alt="File Preview"
                          style={{
                            width: "100px",
                            height: "100px",
                            marginTop: "10px",
                          }}
                        />
                      </div>
                    )}

                    {file && !file.type.startsWith("image/") && (
                      <div>
                        <p>
                          File selected:{" "}
                          <a href={URL.createObjectURL(file)} download>
                            {file.name}
                          </a>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="pop-up-label-sec">
                <div className="bottom-sec-pop-btn">
                  <div className="btn-sec-pop-up">
                    <button
                      type="submit"
                      className="filter-button padding-btn-pop"
                      disabled={btnloading}
                    >
                      {btnloading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : (
                        <>
                          <i className="far fa-check-circle"></i> Submit
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="filter-button padding-btn-pop"
                      onClick={() => setEntryPop(false)}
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
      {/* ###################### edit Site pop up ############################################## */}

      {optionSitePop && (
        <div className="main-sec-popup">
          <div
            className="inner-sec-popup add-entry-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Edit Entry</h4>
              <i
                className="fas fa-times"
                onClick={() => setOptionSitePop(false)}
              ></i>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="add-entry-sec-label-pop">
                <div className="left-side-add-entry-sec-pop">
                  {/* Category, Subcategory, Title, Details inputs */}
                  <div className="main-label-filed-pop">
                    <div className="left-side-label-filed-pop">
                      <label>Category</label>
                    </div>
                    <div className="right-side-filed-pop">
                      <p className="m-0">
                        <b>{dataById?.categoryName?.categoryName}</b>
                      </p>
                      {/* <select
                        className="select-category-sec"
                        onChange={handleCategoryChange}
                        value={selectedCategory} // Value as category _id
                      >
                        <option value="">-- Select a Category --</option>
                        {categoryData.map((category) => (
                          <option key={category._id} value={category._id}>
                            {category.categoryName?.categoryName ||
                              category.categoryName}
                          </option>
                        ))}
                      </select> */}
                    </div>
                  </div>

                  <div className="main-label-filed-pop">
                    <div className="left-side-label-filed-pop">
                      <label>Sub Category</label>
                    </div>
                    <div className="right-side-filed-pop">
                      <p className="m-0">
                        <b> {dataById?.subCategoryName?.categoryName}</b>
                      </p>
                      {/* <select
                        className="select-category-sec"
                        onChange={handleSubCategoryChange}
                        value={selectedSubCategory} // Value as subcategory _id
                      >
                        <option value="">-- Select a Subcategory --</option>
                        {filteredSubCatData.map((subCat) => (
                          <option key={subCat._id} value={subCat._id}>
                            {subCat.subCategoryName?.categoryName ||
                              subCat.categoryName}
                          </option>
                        ))}
                      </select> */}
                    </div>
                  </div>
                  <div className="main-label-filed-pop">
                    <div className="left-side-label-filed-pop">
                      <span className="red-icon">*</span> <label>Title</label>
                    </div>
                    <div className="right-side-filed-pop">
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="main-label-filed-pop">
                    <div className="left-side-label-filed-pop">
                      <span className="red-icon">*</span> <label>Details</label>
                    </div>
                    <div className="right-side-filed-pop">
                      <textarea
                        placeholder="Type your text here"
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* File upload and preview section */}
                <div className="right-side-add-entry-sec-pop">
                  <div className="inner-sec-right-add-entry">
                    <label className="add-entry-btn">
                      <i className="fas fa-arrow-circle-up"></i> Upload File
                      <input type="file" onChange={handleFileChange} hidden />
                    </label>

                    {/* Display the new image preview or existing attachment */}
                    {filePreview ? (
                      <div>
                        <img
                          src={filePreview}
                          alt="Preview"
                          style={{
                            width: "100px",
                            height: "100px",
                            marginTop: "10px",
                          }}
                        />
                      </div>
                    ) : (
                      file?.url &&
                      !file.url.endsWith(".png") && (
                        <div>
                          <p>
                            File selected:{" "}
                            <a href={file.url} download>
                              Download File
                            </a>
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
              <div className="pop-up-label-sec">
                <div className="bottom-sec-pop-btn">
                  <div className="btn-sec-pop-up">
                    <button
                      type="submit"
                      className="filter-button padding-btn-pop"
                      disabled={btnloading}
                    >
                      {btnloading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : (
                        <>
                          <i className="far fa-check-circle"></i> Update
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="filter-button padding-btn-pop"
                      onClick={() => setOptionSitePop(false)}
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
      {/* ###################### Reset password user pop up ############################################## */}

      {/* {removeSitePop && (
        <div className="main-sec-popup ">
          <div
            className="inner-sec-popup Remove-site-pop-width"
            data-aos="zoom-in"
          >
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Reset Site</h4>
              <i
                className="fas fa-times"
                onClick={() => setRemoveSitePop(false)}
              ></i>
            </div>
            <div className="pop-up-label-sec">
              <div className="label-pop-width Remove-site-pop para-pop-up">
                <p>
                  Please confirm that you would like to remove this Site.It can
                  take up to 24 hours for this request to be processed.
                </p>
              </div>

              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-remove-site-pop-up">
                  <button className="filter-button padding-btn-pop">
                    <i className="far fa-check-circle"></i> ok
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setRemoveSitePop(false)}
                  >
                    <i className="far fa-times-circle"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )} */}

      {deleteUser && (
        <div className="main_email_outer">
          <div className="delete_div_a" data-aos="zoom-in">
            <div className="delete_div">
              <i
                id="exclamation_sign"
                className="fas fa-exclamation-triangle"
              ></i>
              <h3>Are you sure?</h3>
              <p>
                This action will delete all details about the Policy Manual,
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

export default PolicyManualList;
