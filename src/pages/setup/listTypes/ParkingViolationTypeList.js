import React, { useState, useEffect } from "react";
import Sidebar from "../../../sections/Sidebar";
import TopBar from "../../../sections/TopBar";
import "../../../customCss/listTypes.css";
import Arr from "../../../images/arr.png";
import Draggable from "react-draggable";
import DataService from "../../../services/data.service";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";

const ParkingViolationTypeList = () => {
  const [eType, setEType] = useState(false);
  const userID = JSON.parse(localStorage.getItem("userId"));
  const [droppedItems, setDroppedItems] = useState([]);
  const [equipmentTypeData, setEquipmentTypeData] = useState([]);
  const [equipmentListsData, setEquipmentListsData] = useState([]);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState(null);
  const [selectedListEquipmentId, setSelectedListEquipmentId] = useState(null);
  const [equipmentTypeDataById, setEquipmentTypeDataById] = useState([]);
  const [equipmentListDataById, setEquipmentListDataById] = useState([]);
  const [selectedEquipmentType, setSelectedEquipmentType] = useState(null);
  const [selectedEquipmentList, setSelectedEquipmentList] = useState(null);
  const [sitesData, setSitesData] = useState([]);
  const [addList, setAddList] = useState(false);
  const [typeAssignment, setTypeAssignment] = useState(true);
  const [siteAssignment, setSiteAssignment] = useState(false);
  const [equipmentTypesEdit, setEquipmentTypesEdit] = useState(false);
  const [equipmentTypesDelete, setEquipmentTypesDelete] = useState(false);
  const [equipmentListDelete, setEquipmentListDelete] = useState(false);
  const [assignSiteForm, setAssignSiteForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [equipmentType, setEquipmentType] = useState("");
  const [equipmentColor, setEquipmentColor] = useState("");
  const [equipmentListName, setEquipmentListName] = useState("");
  const [isDefaultList, setIsDefaultList] = useState(false);
  const [editList, setEditList] = useState(false);
  const [equipmentList, setEquipmentList] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [typeAssignmentData, setTypeAssignmentData] = useState([]);
  const [selectedSites, setSelectedSites] = useState([]);
  const [assignListData, setAssignListData] = useState([]);

  const [items, setItems] = useState([]);
  const navigate = useNavigate();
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

  // const onDragStart = (e, index, source) => {
  //   e.dataTransfer.setData("itemIndex", index);
  //   e.dataTransfer.setData("source", source);
  // };
  const onDragStart = (e, index, source) => {
    e.dataTransfer.setData("source", source);
    e.dataTransfer.setData("index", index);
  };
  const onDrop = (e, target) => {
    const source = e.dataTransfer.getData("source");
    const index = parseInt(e.dataTransfer.getData("index"), 10);
    if (source === target) return;

    let draggedItem;

    if (source === "drag_secR") {
      draggedItem = droppedItems[index];
      setDroppedItems((prev) => prev.filter((_, i) => i !== index));
    } else {
      draggedItem = typeAssignmentData[index];
      setTypeAssignmentData((prev) => prev.filter((_, i) => i !== index));
    }

    if (target === "drag_secL") {
      setTypeAssignmentData((prev) => [...prev, draggedItem]);
    } else {
      setDroppedItems((prev) => [...prev, draggedItem]);
    }
  };
  const allowDrop = (e) => {
    e.preventDefault();
  };

  useEffect(() => {
    document.title = "Parking Violation Types";
    getSitesLists();
    getEquipmentType();
    getEquipmentLists();
  }, []);

  const handleTypeAssignmentClick = () => {
    setTypeAssignment(true);
    setSiteAssignment(false);
  };

  const handleSiteAssignmentClick = () => {
    setSiteAssignment(true);
    setTypeAssignment(false);
  };

  const getSitesLists = () => {
    DataService.getSites()
      .then((response) => {
        const sites = response?.data?.data || [];
        setSitesData(sites);
      })
      .catch((error) => {
        console.error("Error fetching sites:", error);
      });
  };
  const getEquipmentType = () => {
    DataService.getParkingViolationType()
      .then((response) => {
        const types = response?.data?.data || [];
        setEquipmentTypeData(types);
        setDroppedItems(types);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };

  const getEquipmentTypeByIds = (id) => {
    DataService.getEquipmentTypeById(id)
      .then((response) => {
        const sites = response?.data?.data || [];
        setEquipmentTypeDataById(sites);
        setEquipmentType(sites.typeName);
        setEquipmentColor(sites?.color);
      })
      .catch((error) => {
        console.error("Error fetching sites:", error);
      });
  };

  const handleEditClick = (id) => {
    setSelectedEquipmentId(id);
    getEquipmentTypeByIds(id);
    setEquipmentTypesEdit(true);
  };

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

  const handleAddEquipmentType = (e) => {
    e.preventDefault();
    const data = {
      adminId: userID,
      color: equipmentColor,
      typeName: equipmentType,
      category: "Parking_Violation",
    };
    setLoading(true);
    DataService.addEquipmentType(data)
      .then(() => {
        toast.success("Parking Violation Type Added Successfully!");
        getEquipmentType();
        setEType();
        setLoading(false);
        setEquipmentColor("");
        setEquipmentType("");
      })
      .catch((error) => {
        setLoading(false);
        toast.error(getErrorMessage(error), {});
      });
  };
  const updateEquipmentType = (e) => {
    e.preventDefault();
    const data = {
      color: equipmentColor,
      typeName: equipmentType,
    };
    setLoading(true);
    DataService.updateEquipmentType(selectedEquipmentId, data)
      .then(() => {
        toast.success("Parking Violation Type Updated Successfully!");
        getEquipmentType();
        setEquipmentTypesEdit(false);
        setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        toast.error(getErrorMessage(error), {});
      });
  };
  const handleDeleteClick = (item) => {
    setSelectedEquipmentType(item);
    setEquipmentTypesDelete(true);
  };
  const deleteEquipmentType = (id) => {
    setLoading(true);
    DataService.deleteEquipmentType(id).then(
      () => {
        toast.success("Parking Violation Type deleted successfully!");
        getEquipmentType();
        setEquipmentTypesDelete(false);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        toast.error(getErrorMessage(error), {});
      }
    );
  };

  // ################################## list type pop sec api  ###############################

  const handleCheckboxChange = (e) => {
    setIsDefaultList(e.target.checked);
  };

  const handleAddEquipmentLists = (e) => {
    e.preventDefault();
    const data = {
      adminId: userID,
      isDefault: isDefaultList,
      listName: equipmentListName,
      category: "Parking_Violation",
    };
    setLoading(true);
    DataService.handleAddEquipmentLists(data)
      .then(() => {
        toast.success("Parking Violation List Added Successfully!");
        setAddList(false);
        setLoading(false);
        setEquipmentList("");
        setEquipmentList("");
        setEquipmentListName("");
        setIsDefaultList("");
        getEquipmentLists();
      })
      .catch((error) => {
        setLoading(false);
        toast.error(getErrorMessage(error), {});
      });
  };

  const getEquipmentLists = () => {
    DataService.getParkingViolationLists()
      .then((response) => {
        const listsData = response?.data?.data || [];
        setEquipmentListsData(listsData);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };

  const getEquipmentListById = (id) => {
    DataService.getEquipmentListById(id)
      .then((response) => {
        const sites = response?.data?.data || [];
        setEquipmentListDataById(sites);
        setEquipmentListName(sites?.listName);
        setIsDefaultList(sites.isDefault);
      })
      .catch((error) => {
        console.error("Error fetching sites:", error);
      });
  };

  const handleListEditClick = (id) => {
    setSelectedListEquipmentId(id);
    getEquipmentListById(id);
    setEditList(true);
  };
  const handleListDeleteClick = (item) => {
    setSelectedEquipmentList(item);
    setEquipmentListDelete(true);
  };

  const updateEquipmentList = (e) => {
    e.preventDefault();
    const data = {
      isDefault: isDefaultList,
      listName: equipmentListName,
    };
    setLoading(true);
    DataService.updateEquipmentList(selectedListEquipmentId, data)
      .then(() => {
        toast.success("Parking Violation List Updated Successfully!");
        getEquipmentLists();
        setEditList(false);
        setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        toast.error(getErrorMessage(error), {});
      });
  };
  const deleteEquipmentList = (id) => {
    setLoading(true);
    DataService.deleteEquipmentList(id).then(
      () => {
        toast.success("Parking Violation List deleted successfully!");
        getEquipmentLists();
        setEquipmentListDelete(false);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        toast.error(getErrorMessage(error), {});
      }
    );
  };

  //  ################################### set data in selected list ########################################
  const handleSaveChanges = (e) => {
    e.preventDefault();
    const typeIds = typeAssignmentData.map((item) => item.typeId || item._id);
    const data = {
      adminId: userID,
      typeListId: selectedId,
      typeIds,
      category: "Parking_Violation",
    };
    setLoading(true);
    DataService.addTypeAssignment(data)
      .then(() => {
        toast.success("Changes have been saved!!");
        setAddList(false);
        setLoading(false);
        setEquipmentList("");
        setIsDefaultList("");
        getEquipmentLists();
        getTypeAssignmentById(selectedId);
      })
      .catch((error) => {
        setLoading(false);
        toast.error(getErrorMessage(error), {});
      });
  };

  const handleSelect = (listId) => {
    setSelectedId(listId);
    getTypeAssignmentById(listId);
    getAssignSitesById(listId);
  };
  const getTypeAssignmentById = (listId) => {
    if (droppedItems.length === 0) {
      getEquipmentType();
    }
    DataService.getTypeAssignmentById(listId)
      .then((response) => {
        const typeData = response?.data?.data?.typeIds || [];
        const assignedItems = typeData.map((item) => item._id);
        const inList = equipmentTypeData.filter((item) =>
          assignedItems.includes(item._id)
        );
        const notInList = equipmentTypeData.filter(
          (item) => !assignedItems.includes(item._id)
        );
        setTypeAssignmentData(inList);
        setDroppedItems(notInList);
      })
      .catch((error) => {
        console.error("Error fetching type assignment data:", error);
      });
  };

  // ############################## add assignedItems ################################

  const handleSelectSite = (id, event) => {
    setSelectedSites((prevSelected) =>
      prevSelected.includes(id)
        ? prevSelected.filter((siteId) => siteId !== id)
        : [...prevSelected, id]
    );
  };

  const handleAddAssignSites = (e) => {
    e.preventDefault();
    const data = {
      adminId: userID,
      typeListId: selectedId,
      siteIds: selectedSites,
      category: "Parking_Violation",
    };
    setLoading(true);
    DataService.handleAddAssignSites(data)
      .then(() => {
        toast.success("Sites assigned successfully!!");
        setAssignSiteForm(false);
        setLoading(false);
        getAssignSitesById(selectedId);
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      })
      .catch((error) => {
        setLoading(false);
        toast.error(getErrorMessage(error), {});
      });
  };

  const getAssignSitesById = (listId) => {
    DataService.getEquipmentAssignSitesById(listId)
      .then((response) => {
        const assignData = response?.data?.data?.siteIds || [];
        setAssignListData(assignData);
      })
      .catch((error) => {
        console.error("Error fetching equipment types:", error);
      });
  };

  const filteredSitesData = sitesData.filter(
    (item) => !selectedSites.includes(item._id)
  );
  return (
    <>
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Parking Violation Types"
            toggleSidebar={toggleSidebar}
          />
          <div className="main-sec-tracking">
            <div className="main-sec-tracking-flex">
              <div className="left-side-tarcking"></div>
              <div className="Right-side-tarcking">
                <div className="inner-right-side-tracking">
                  <div className="main-sec-allpage">
                    <div className="top-bar-sec-flex">
                      <h1>Parking Violation Types</h1>
                    </div>
                  </div>
                  <div className="equip_innerFlex">
                    <div className="equipe_innerFlexL">
                      <div className="d-flex align-items-center justify-content-between">
                        <h5 className="b_secTitle">All Types</h5>
                        <button onClick={() => setEType(true)}>
                          <i className="fas fa-plus-circle"></i>Add Type
                        </button>
                      </div>
                      <div className="equipe_inner">
                        {equipmentTypeData && equipmentTypeData.length > 0 ? (
                          equipmentTypeData.map((item, index) => (
                            <div key={index} className="list-equipment-get">
                              <p>{item.typeName}</p>
                              <div className="d-flex align-items-center">
                                <div
                                  className="equipment-color-get"
                                  style={{
                                    backgroundColor: item.color,
                                    width: "50px",
                                    height: "15px",
                                  }}
                                ></div>
                                <div
                                  className="equipment-color-icon"
                                  onClick={() => handleEditClick(item?._id)}
                                >
                                  <i className="fas fa-pencil-alt"></i>
                                </div>
                                <div
                                  className="equipment-color-icon"
                                  onClick={() => handleDeleteClick(item)}
                                >
                                  <i className="fas fa-times"></i>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p>No Parking Violation types found</p>
                        )}
                      </div>
                    </div>
                    <div className="equipe_innerFlexM">
                      <div className="d-flex align-items-center justify-content-between">
                        <h5 className="b_secTitle">Type Lists</h5>
                        <button onClick={() => setAddList(true)}>
                          <i className="fas fa-plus-circle"></i>Add List
                        </button>
                      </div>
                      <div className="equipe_inner">
                        <ul>
                          {equipmentListsData &&
                            equipmentListsData.length > 0 ? (
                            equipmentListsData.map((item) => (
                              <li
                                key={item._id}
                                onClick={() => handleSelect(item._id)}
                                style={{
                                  backgroundColor:
                                    selectedId === item._id
                                      ? "#e0f2fe"
                                      : "transparent",
                                  cursor: "pointer",
                                }}
                              >
                                <p>{item.listName}</p>
                                <div className="d-flex align-items-center justify-content-end">
                                  {item.isDefault && (
                                    <span className="asterick" title="Default List">
                                      <i className="fas fa-asterisk"></i>
                                    </span>
                                  )}
                                  <div
                                    className="equipment-color-icon"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleListEditClick(item._id);
                                    }}
                                  >
                                    <i className="fas fa-pencil-alt"></i>
                                  </div>
                                  <div
                                    className="equipment-color-icon"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleListDeleteClick(item);
                                    }}
                                  >
                                    <i className="fas fa-times"></i>
                                  </div>
                                </div>
                              </li>
                            ))
                          ) : (
                            <li className="list-note-not">
                              No Parking Violation lists available.
                            </li>
                          )}
                        </ul>
                      </div>
                      <p className="b_label">
                        <span className="asterick">
                          <i className="fas fa-asterisk"></i>
                        </span>{" "}
                        - Default List
                      </p>
                    </div>
                    <div className="equipe_innerFlexR">
                      <div
                        className="equipe_inner p-1"
                        style={{ minHeight: "84vh" }}
                      >
                        <div className="d-flex align-items-center justify-content-start">
                          <button
                            className={`tab_button ${typeAssignment ? "activated" : ""}`}
                            onClick={handleTypeAssignmentClick}
                          >
                            Type Assignment
                          </button>

                          <button
                            className={`tab_button ${siteAssignment ? "activated" : ""}`}
                            onClick={handleSiteAssignmentClick}
                          >
                            Site Assignment
                          </button>
                        </div>
                        {typeAssignment && (
                          <div className="equipe_dragSec">
                            <div
                              className="drag_secL"
                              onDrop={(e) => onDrop(e, "drag_secL")}
                              onDragOver={allowDrop}
                            >
                              <div className="d-flex justify-content-between align-items-center">
                                <p className="mt-1 mb-2">
                                  <strong>Types In The List</strong>
                                </p>
                                <p className="mt-1 mb-2">
                                  <i>Drag & Drop to Sort</i>
                                </p>
                              </div>
                              <div className="equipe_inner">
                                <ul>
                                  {typeAssignmentData.map((item, index) => (
                                    <li
                                      key={index}
                                      draggable
                                      onDragStart={(e) =>
                                        onDragStart(e, index, "drag_secL")
                                      }
                                    >
                                      {item.typeName ? item.typeName : item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <div className="drag_secM">
                              <img src={Arr} alt="arrows" draggable="false" />
                              <p className="mt-2">
                                <strong>Drag & Drop</strong>
                                <br />
                                Ctrl + Click to Select Multiple
                              </p>
                            </div>

                            <div
                              className="drag_secR"
                              onDrop={(e) => onDrop(e, "drag_secR")}
                              onDragOver={allowDrop}
                            >
                              <p className="mt-1 mb-2">
                                <strong>Types Not In The List</strong>
                              </p>
                              <div className="equipe_inner">
                                <ul>
                                  {droppedItems.map((item, index) => (
                                    <li
                                      key={index}
                                      draggable
                                      onDragStart={(e) =>
                                        onDragStart(e, index, "drag_secR")
                                      }
                                    >
                                      {item.typeName ? item.typeName : item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        )}

                        {siteAssignment && (
                          <>
                            <div className="top-bar-main-site-assign">
                              <div className="top-bar-site-assign">
                                <p className="mt-1 mb-2">
                                  <strong>
                                    Sites Currently Assigned
                                  </strong>
                                </p>
                                <button
                                  className="top-bar-btn"
                                  onClick={() => setAssignSiteForm(true)}
                                >
                                  <i className="fas fa-plus-circle"></i> Assign
                                  Sites
                                </button>
                              </div>
                              <div className="main-sec-assignment">
                                <div className="inner-sec-assignment">
                                  {assignListData.map((site) => (
                                    <p key={site._id}>{site.siteName}</p>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </>
                        )}

                        {assignSiteForm && (
                          <div className="main-sec-popup ">
                            <div className="inner_equipment" data-aos="zoom-in">
                              <div className="top-bar-sec-pop-up top-bar-flex">
                                <h4>Assign Sites</h4>
                                <i
                                  className="fas fa-times"
                                  onClick={() => setAssignSiteForm(false)}
                                ></i>
                              </div>
                              <div className="assign-form-pop">
                                {sitesData.length > 0 ? (
                                  sitesData
                                    .filter(
                                      (item) =>
                                        !assignListData.some(
                                          (assigned) =>
                                            assigned._id === item._id
                                        )
                                    )
                                    .map((item) => {
                                      const isSelected = selectedSites.includes(
                                        item._id
                                      );

                                      return (
                                        <div
                                          key={item._id}
                                          className={`list-site-assign ${isSelected ? "selected-site" : ""
                                            }`}
                                          onClick={(e) =>
                                            handleSelectSite(item._id, e)
                                          }
                                          style={{
                                            cursor: "pointer",
                                            backgroundColor: isSelected
                                              ? "#d3e0f0"
                                              : "transparent",
                                          }}
                                        >
                                          <p>{item.siteName}</p>
                                        </div>
                                      );
                                    })
                                ) : (
                                  <div className="not_data_found">
                                    <p>No data found</p>
                                  </div>
                                )}
                              </div>

                              <div className="pop-up-label-sec">
                                <div className="bottom-sec-pop-btn">
                                  <div className="btn-sec-pop-up">
                                    <button
                                      className="filter-button padding-btn-pop me-2"
                                      onClick={handleAddAssignSites}
                                      disabled={loading}
                                    >
                                      {loading ? (
                                        <>
                                          <i className="fas fa-spinner fa-spin me-1"></i> Submitting...
                                        </>
                                      ) : (
                                        "Submit"
                                      )}
                                    </button>
                                    <button
                                      className="filter-button padding-btn-pop"
                                      onClick={() => setAssignSiteForm(false)}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        {typeAssignment && (
                          <div className="btn-assignment-sec">
                            <button onClick={handleSaveChanges} disabled={loading}>
                              {loading ? (
                                <>
                                  <i className="fas fa-spinner fa-spin me-2"></i> Saving...
                                </>
                              ) : (
                                "Save Changes"
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ######################### equipment Types add, edit delete pop ######################### */}

      {eType && (
        <div className="main-sec-popup ">
          <div className="inner_equipment" data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add Parking Violation Type</h4>
              <i className="fas fa-times" onClick={() => setEType(false)}></i>
            </div>
            <div className="equipment_main">
              <div className="equipment_inputs">
                <div className="equipment_label">
                  <label>
                    <span className="span_color">*</span> Parking Violation Type
                    Name :
                  </label>
                </div>
                <div className="equipment_input">
                  <input
                    type="text"
                    value={equipmentType}
                    onChange={(e) => setEquipmentType(e.target.value)}
                  />
                </div>
              </div>
              <div className="equipment_inputs">
                <div className="equipment_label">
                  <label>
                    <span className="span_color">*</span> Color :
                  </label>
                </div>
                <div className="equipment_input">
                  <input
                    type="color"
                    value={equipmentColor}
                    onChange={(e) => setEquipmentColor(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="pop-up-label-sec">
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop me-2"
                    onClick={handleAddEquipmentType}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-1"></i> Submitting...
                      </>
                    ) : (
                      "Submit"
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setEType(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {equipmentTypesEdit && (
        <div className="main-sec-popup ">
          <div className="inner_equipment" data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Edit Parking Violation Type</h4>
              <i
                className="fas fa-times"
                onClick={() => setEquipmentTypesEdit(false)}
              ></i>
            </div>
            <div className="equipment_main">
              <div className="equipment_inputs">
                <div className="equipment_label">
                  <label>
                    <span className="span_color">*</span> Parking Violation Type
                    Name :
                  </label>
                </div>
                <div className="equipment_input">
                  <input
                    type="text"
                    value={equipmentType}
                    onChange={(e) => setEquipmentType(e.target.value)}
                  />
                </div>
              </div>
              <div className="equipment_inputs">
                <div className="equipment_label">
                  <label>
                    <span className="span_color">*</span> Color :
                  </label>
                </div>
                <div className="equipment_input">
                  <input
                    type="color"
                    value={equipmentColor}
                    onChange={(e) => setEquipmentColor(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="pop-up-label-sec">
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop me-2"
                    onClick={updateEquipmentType}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-1"></i> Submitting...
                      </>
                    ) : (
                      "Submit"
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setEquipmentTypesEdit(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {equipmentTypesDelete && selectedEquipmentType && (
        <div className="main-sec-popup">
          <div className="inner_equipment" data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Confirmation - Delete Parking Violation Type</h4>
              <i
                className="fas fa-times"
                onClick={() => setEquipmentTypesDelete(false)}
              ></i>
            </div>
            <div className="equipment_main">
              <p>
                Delete the " {selectedEquipmentType.typeName}" Parking Violation
                Type?
              </p>
            </div>
            <div className="pop-up-label-sec">
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop me-2"
                    onClick={() => {
                      deleteEquipmentType(selectedEquipmentType._id);
                    }}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-1"></i> Deleting...
                      </>
                    ) : (
                      "Yes"
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setEquipmentTypesDelete(false)}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ######################### equipment List POP  add, edit delete pop ######################### */}

      {addList && (
        <div className="main-sec-popup ">
          <div className="inner_equipment" data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Add Parking Violation Type List</h4>
              <i className="fas fa-times" onClick={() => setAddList(false)}></i>
            </div>
            <div className="equipment_main">
              <div className="equipment_inputs">
                <div className="equipment_label">
                  <label>
                    <span className="span_color">*</span> Parking Violation Type
                    List Name :
                  </label>
                </div>
                <div className="equipment_input">
                  <input
                    type="text"
                    value={equipmentListName}
                    onChange={(e) => setEquipmentListName(e.target.value)}
                  />
                </div>
              </div>
              <div className="equipment_inputs checkbox_row">
                <div className="equipment_label">
                  <label>
                    <span className="span_color">*</span> Is Default List :
                  </label>
                </div>
                <div className="equipment_input">
                  <input
                    type="checkbox"
                    checked={isDefaultList}
                    onChange={handleCheckboxChange}
                  />
                </div>
              </div>
            </div>

            <div className="pop-up-label-sec">
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop me-2"
                    onClick={handleAddEquipmentLists}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-1"></i> Submitting...
                      </>
                    ) : (
                      "Submit"
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setAddList(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {editList && (
        <div className="main-sec-popup ">
          <div className="inner_equipment" data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Edit Parking Violation Type List</h4>
              <i className="fas fa-times" onClick={() => setEditList(false)}></i>
            </div>
            <div className="equipment_main">
              <div className="equipment_inputs">
                <div className="equipment_label">
                  <label>
                    <span className="span_color">*</span> Parking Violation Type
                    List Name :
                  </label>
                </div>
                <div className="equipment_input">
                  <input
                    type="text"
                    value={equipmentListName}
                    onChange={(e) => setEquipmentListName(e.target.value)}
                  />
                </div>
              </div>
              <div className="equipment_inputs checkbox_row">
                <div className="equipment_label">
                  <label>
                    <span className="span_color">*</span> Is Default List :
                  </label>
                </div>
                <div className="equipment_input">
                  <input
                    type="checkbox"
                    checked={isDefaultList}
                    onChange={handleCheckboxChange}
                  />
                </div>
              </div>
            </div>

            <div className="pop-up-label-sec">
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop me-2"
                    onClick={updateEquipmentList}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-1"></i> Submitting...
                      </>
                    ) : (
                      "Submit"
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setEditList(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {equipmentListDelete && selectedEquipmentList && (
        <div className="main-sec-popup">
          <div className="inner_equipment" data-aos="zoom-in">
            <div className="top-bar-sec-pop-up top-bar-flex">
              <h4>Confirmation - Delete Parking Violation List</h4>
              <i
                className="fas fa-times"
                onClick={() => setEquipmentListDelete(false)}
              ></i>
            </div>
            <div className="equipment_main">
              <p>
                Delete the " {selectedEquipmentList.listName}" Parking Violation
                Type?
              </p>
            </div>
            <div className="pop-up-label-sec">
              <div className="bottom-sec-pop-btn">
                <div className="btn-sec-pop-up">
                  <button
                    className="filter-button padding-btn-pop me-2"
                    onClick={() => {
                      deleteEquipmentList(selectedEquipmentList._id);
                    }}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-1"></i> Deleting...
                      </>
                    ) : (
                      "Yes"
                    )}
                  </button>
                  <button
                    className="filter-button padding-btn-pop"
                    onClick={() => setEquipmentListDelete(false)}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ParkingViolationTypeList;
