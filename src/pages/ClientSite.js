import React, { useState, useEffect, useRef } from "react";
import Sidebar from "../sections/Sidebar";
import TopBar from "../sections/TopBar";
import LoadingBar from "react-top-loading-bar";
import EmailThread from "../components/EmailThread";
import {
  TextField,
  Checkbox,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import DateTimePicker from "../components/ResponsiveDateTimePicker";
import { toast } from "react-toastify";
import DataService from "../services/data.service";
import "../customCss/Clients.css";
import NotFound from "../images/no-data-found.jpeg";
import Spinner from "../sections/Spinner";
import { Modal } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";

const ClientSite = () => {
  const ref = useRef();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const tempParam = searchParams.get("temp");
  const activeParam = searchParams.get("active");
  const isTemp =
    tempParam === "true" ? true : tempParam === "false" ? false : null;
  const isActive =
    activeParam === "true" ? true : activeParam === "false" ? false : null;

  const userID = JSON.parse(localStorage.getItem("userId"));
  useEffect(() => {
    document.title = "Clients & Sites || Officer Apps";
    window.scrollTo(0, 0);
    getAllClients();
  }, [isTemp]);

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showSitesModal, setShowSitesModal] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showEmailThreadModal, setShowEmailThreadModal] = useState(false);
  const [allClients, setAllClients] = useState([]);
  const [allSites, setAllSites] = useState([]);
  const [selectedClient, setSelectedClient] = useState({});
  const [editClient, setEditClient] = useState({});
  const [sortOrder, setSortOrder] = useState("asc");
  const [filterClients, setFilterClients] = useState([]);
  const [btnLoading, setBtnLoading] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [clientName, setClientName] = useState("");
  const [editClientPop, setEditClientPop] = useState(false);
  const [addClientPop, setAddClientPop] = useState(false);
  const [deleteClientPop, setDeleteClientPop] = useState(false);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [startDateTime, setStartDateTime] = useState("");
  const [isTemporary, setIsTemporary] = useState(false);
  const [emailIncident, setEmailIncident] = useState(false);
  const [updatingClientId, setUpdatingClientId] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };
  const exportClientsToExcel = () => {
    if (!filterClients || filterClients.length === 0) {
      toast.error("No Data Available to Print");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const formattedData = filterClients.map((item, index) => ({
        "S. No.": index + 1,
        "Client Name": item?.clientName || "-",
        "Company Name": item?.companyName || "-",
        "Client Email": item?.emailAddress || "-",
        "Client Phone": item?.phoneNumber || "-",
        "No. of Sites": item?.siteCount || 0,
        "Email Incidents Enabled": item?.emailIncidentsToUsers ? "Y" : "N",
        Status: item?.isActive ? "Active" : "Inactive",
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Clients");
      XLSX.writeFile(workbook, "All_Clients.xlsx");

      setLoading(false);
    }, 1500);
  };

  const getAllClients = () => {
    ref.current.continuousStart();
    setAllSites([]);
    setSelectedClient({});
    const filters = {};
    if (typeof isTemp === "boolean") filters.isTemp = isTemp;
    if (typeof isActive === "boolean") filters.isActive = isActive;
    const apiCall = DataService.getClients(filters);
    apiCall
      .then((data) => {
        const clients = data?.data?.data || [];
        setAllClients(clients);
        setFilterClients(clients);
        
        const openId = searchParams.get("open");
        if (openId) {
          const client = clients.find((c) => c._id === openId);
          if (client) {
            setSelectedClient(client);
            getSitesById(client._id);
            setShowEmailThreadModal(true);
          }
        }
      })
      .catch((error) => {
        toast.error("Failed to fetch Client Details");
        console.error("Failed to fetch client details", error);
      })
      .finally(() => ref.current.complete());
  };

  const getSitesById = (id) => {
    if (id) {
      ref.current.continuousStart();
      DataService.getSitesByClientId(id)
        .then((data) => {
          setAllSites(data?.data?.data);
          ref.current.complete();
        })
        .catch((error) => {
          toast.error("Failed to fetch Site Details");
          console.error("Failed to fetch site details", error);
          ref.current.complete();
        });
    }
  };
  const handleSort = () => {
    const newOrder = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(newOrder);
    const sortedClients = [...allClients].sort((a, b) => {
      if (newOrder === "asc") {
        return a?.clientName?.localeCompare(b?.clientName);
      } else {
        return b?.clientName?.localeCompare(a?.clientName);
      }
    });
    setAllClients(sortedClients);
    setFilterClients(sortedClients);
  };
  const filterData = (e) => {
    const searchTerm = e?.toLowerCase().trim();
    if (!searchTerm) {
      setFilterClients(allClients);
      return;
    }
    const results = allClients?.filter((client) =>
      client?.clientName?.toLowerCase().includes(searchTerm)
    );
    setFilterClients(results);
  };
  const handleAddClient = (e) => {
    e.preventDefault();
    setBtnLoading(true);
    const data = {
      ...(userID && { adminId: userID }),
      ...(clientName && { clientName }),
      ...(companyName && { companyName }),
      ...(email && { emailAddress: email }),
      ...(phoneNumber && { phoneNumber }),
      ...(startDateTime && { startDateTime }),
      ...(emailIncident !== undefined && {
        emailIncidentsToUsers: !!emailIncident,
        isTemporary,
      }),
    };
    setBtnLoading(true);
    DataService.addClient(data)
      .then(() => {
        getAllClients();
        resetFields();
        toast.success("Client Added Successfully!");
        setBtnLoading(false);
        setAddClientPop(false);
      })
      .catch((error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage, {});
      });
  };
  const resetFields = () => {
    setCompanyName("");
    setClientName("");
    setEmail("");
    setPhoneNumber("");
    setStartDateTime("");
    setIsTemporary(false);
    setEmailIncident(false);
    setEditClient({});
  };
  const handleUpdate = (e) => {
    e.preventDefault();
    setBtnLoading(true);
    if (!editClient) return;

    const data = {
      ...(clientName && { clientName }),
      ...(companyName && { companyName }),
      ...(email && { emailAddress: email }),
      ...(phoneNumber && { phoneNumber }),
      ...(startDateTime && { startDateTime }),
      ...(emailIncident !== undefined && {
        emailIncidentsToUsers: !!emailIncident,
        isTemporary,
      }),
    };

    setBtnLoading(true);
    DataService.updateClient(editClient._id, data)
      .then(() => {
        setEditClientPop(false);
        setBtnLoading(false);
        resetFields();
        toast.success("Client Updated Successfully!");
        getAllClients();
      })
      .catch((error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage, {});
      });
  };
  const handleDeleteClient = () => {
    setBtnLoading(true);
    DataService.deleteClient(editClient._id).then(
      () => {
        toast.success(`Client Deleted Successfully`);
        resetFields();
        getAllClients();
        setDeleteClientPop(false);
        setBtnLoading(false);
      },
      (error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage, {
          position: toast.POSITION.TOP_RIGHT,
        });
      }
    );
  };
  const handleStatusToggle = async (clientId, newStatus) => {
    setUpdatingClientId(clientId);
    try {
      await DataService.updateClient(clientId, { isActive: newStatus });
      toast.success(
        `Client ${newStatus ? "Activated" : "Deactivated"} Successfully`
      );
      getAllClients();
    } catch (error) {
      const resMessage =
        error?.response?.data?.message || "Failed to update status";
      toast.error(resMessage);
    } finally {
      setUpdatingClientId(null);
    }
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
          <TopBar title="Client & Site" toggleSidebar={toggleSidebar} />
          <div className="clientOuterSec my-4">
            <h3 className="colorHeadThree mb-0">
              {isTemp === null
                ? isActive === true
                  ? "Active Clients"
                  : isActive === false
                  ? "Inactive Clients"
                  : "All Clients"
                : isTemp
                ? isActive === true
                  ? "Active Temporary Clients"
                  : isActive === false
                  ? "Inactive Temporary Clients"
                  : "Temporary Clients"
                : isActive === true
                ? "Active Permanent Clients"
                : isActive === false
                ? "Inactive Permanent Clients"
                : "Permanent Clients"}
            </h3>

            <div className="row g-3 mt-1">
              <div className="col-lg-3 col-md-4 col-12">
                <TextField
                  label="Search client by name"
                  variant="outlined"
                  fullWidth
                  size="small"
                  sx={{ background: "#fff" }}
                  type="search"
                  onChange={(e) => filterData(e.target.value)}
                />
              </div>
              <div className="col-lg-9 col-md-8 col-12 d-flex flex-wrap gap-2 justify-content-md-end justify-content-start">
                <button
                  className="btn btn-primary"
                  onClick={() => setAddClientPop(true)}
                >
                  <i className="far me-2 fa-user-circle" />
                  Add New Client
                </button>
                <Link className="btn btn-primary" to="/sites">
                  <i className="fas me-2 fa-map-marker-alt" />
                  All Sites
                </Link>
                <button
                  className="btn btn-primary"
                  onClick={exportClientsToExcel}
                  disabled={loading}
                >
                  {loading ? "Please wait" : "Download Sheet"}{" "}
                  <i className="far fa-file-excel ms-2" />
                </button>
              </div>
            </div>
            <div className="row my-3 mt-3 align-items-stretch">
              <div className={isMobile ? "col-12" : "col-sm-8"}>
                <div className="allClientsSec">
                  {filterClients?.length > 0 ? (
                    <>
                      {filterClients?.length > 0 && (
                        <p className="filterText" onClick={handleSort}>
                          Sort: {sortOrder === "asc" ? "A-Z" : "Z-A"}
                        </p>
                      )}
                      {filterClients &&
                        filterClients?.length > 0 &&
                        filterClients
                          ?.slice()
                          .reverse()
                          .map((item, i) => (
                            <div
                              className={`clientInner ${
                                selectedClient?._id === item?._id
                                  ? "activated"
                                  : ""
                              }`}
                              key={i}
                              onClick={() => {
                                setSelectedClient(item);
                                setAllSites([]);
                                getSitesById(item?._id);
                                if (isMobile) {
                                  setShowSitesModal(true);
                                }
                              }}
                            >
                              <div className="row">
                                <div className="col-sm-3">
                                  <label className="tLabel">Actions</label>
                                  <div className="tIco d-flex align-items-center gap-2">
                                    <i
                                      className="fas fa-trash-alt me-2"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        setEditClient(item);
                                        setDeleteClientPop(true);
                                      }}
                                    />
                                    <i
                                      className="fas fa-pencil-alt me-2"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        setEditClient(item);
                                        setCompanyName(item?.companyName || "");
                                        setClientName(item?.clientName || "");
                                        setEmail(item?.emailAddress || "");
                                        setPhoneNumber(item?.phoneNumber || "");
                                        setStartDateTime(
                                          item?.startDateTime
                                            ? item.startDateTime.slice(0, 16)
                                            : ""
                                        );
                                        setIsTemporary(item?.isTemporary || false);
                                        setEmailIncident(
                                          item?.emailIncidentsToUsers || false
                                        );
                                        setEditClientPop(true);
                                      }}
                                    />
                                    <i
                                      className="fas fa-envelope me-2"
                                      title="Email Communication"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        setSelectedClient(item);
                                        setShowEmailThreadModal(true);
                                      }}
                                      style={{ cursor: "pointer", color: "rgb(8, 78, 138)" }}
                                    />
                                    {isMobile && (
                                      <i
                                        className="far fa-eye me-2 text-primary"
                                        style={{ cursor: "pointer", fontSize: "14px" }}
                                        onClick={(event) => {
                                          event.stopPropagation();
                                          setSelectedClient(item);
                                          setAllSites([]);
                                          getSitesById(item?._id);
                                          setShowSitesModal(true);
                                        }}
                                        title="View Sites"
                                      />
                                    )}
                                    <div
                                      className="d-flex align-items-center"
                                      onClick={(event) =>
                                        event.stopPropagation()
                                      }
                                    >
                                      <Switch
                                        checked={item?.isActive}
                                        onChange={() =>
                                          handleStatusToggle(
                                            item?._id,
                                            !item?.isActive
                                          )
                                        }
                                        disabled={
                                          updatingClientId === item?._id
                                        }
                                        size="small"
                                        sx={{
                                          "& .MuiSwitch-switchBase.Mui-checked":
                                            {
                                              color: "#2e7d32",
                                            },
                                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                                            {
                                              backgroundColor: "#2e7d32",
                                            },
                                          "& .MuiSwitch-track": {
                                            backgroundColor: "#d32f2f",
                                          },
                                          "& .MuiSwitch-thumb": {
                                            color: item?.isActive
                                              ? "#2e7d32"
                                              : "#d32f2f",
                                          },
                                          transform: "scale(0.95)",
                                          marginRight: "0px",
                                          marginLeft: "-4px",
                                        }}
                                      />
                                      <span
                                        style={{
                                          fontSize: "0.8rem",
                                          fontWeight: 500,
                                          color: item?.isActive
                                            ? "#2e7d32"
                                            : "#d32f2f",
                                          marginLeft: "2px",
                                        }}
                                      >
                                        {item?.isActive ? "Active" : "Inactive"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="col-sm-2">
                                  <label className="tLabel">Client Name</label>
                                  <p className="tData">
                                    {item?.clientName || "N/A"}
                                  </p>
                                </div>
                                <div className="col-sm-2">
                                  <label className="tLabel">Company Name</label>
                                  <p className="tData">
                                    {item?.companyName || "N/A"}
                                  </p>
                                </div>
                                <div className="col-sm-2">
                                  <label className="tLabel">Client Email</label>
                                  <p
                                    className="tData"
                                    style={{ wordBreak: "break-all" }}
                                  >
                                    {item?.emailAddress || "N/A"}
                                  </p>
                                </div>
                                <div className="col-sm-2">
                                  <label className="tLabel">Client Phone</label>
                                  <p className="tData">
                                    {item?.phoneNumber || "N/A"}
                                  </p>
                                </div>
                                <div className="col-sm-1">
                                  <label className="tLabel">No. of Sites</label>
                                  <p className="tData">{item?.siteCount}</p>
                                </div>
                              </div>
                              {selectedClient?._id === item?._id && (
                                <i className="fas fa-caret-right" />
                              )}
                            </div>
                          ))}
                    </>
                  ) : (
                    <div className="text-center mt-4">
                      <img
                        src={NotFound}
                        alt="noData"
                        className="noData mb-2"
                      />
                      <p className="mb-3">No Clients Found.</p>
                    </div>
                  )}
                </div>
              </div>
              {!isMobile && (
                <div className="col-sm-4">
                  <div className="singleSite">
                    <h3 className="colorHeadThree">
                      {selectedClient?.clientName}
                    </h3>
                    {allSites?.length > 0 ? (
                      <div className="tableScroller">
                        <table className="table table-striped table-bordered">
                          <thead style={{ whiteSpace: "nowrap" }}>
                            <tr>
                              <th scope="col">Site Name</th>
                              <th scope="col">Site Address</th>
                              <th scope="col">View Site</th>
                            </tr>
                          </thead>
                          <tbody style={{ whiteSpace: "nowrap" }}>
                            {allSites &&
                              allSites?.length > 0 &&
                              allSites
                                ?.slice()
                                .reverse()
                                .map((item, i) => (
                                  <tr key={i}>
                                    <td>
                                      <p className="tData">{item?.siteName}</p>
                                    </td>
                                    <td>
                                      <p
                                        className="tData"
                                        style={{ wordWrap: "break-word" }}
                                      >
                                        {[
                                          item?.address1,
                                          item?.city,
                                          item?.state,
                                          item?.postalCode,
                                        ]
                                          .filter(Boolean)
                                          .join(", ")}
                                      </p>
                                    </td>
                                    <td>
                                      <button
                                        className="filter-button site-btn-padding site-margin-btn"
                                        onClick={() =>
                                          navigate(`/sites?siteId=${item?._id}`)
                                        }
                                      >
                                        View<i className="fas fa-eye ms-1"></i>
                                      </button>
                                    </td>
                                  </tr>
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
                        <p className="mb-3">No Sites Found.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          <Modal
            show={addClientPop}
            onHide={() => {
              resetFields();
              setAddClientPop(false);
            }}
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>Add Client</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="mb-3">
                <TextField
                  label="Client Name"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <TextField
                  label="Company Name"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <TextField
                  label="Email"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <TextField
                  label="Phone No."
                  variant="outlined"
                  fullWidth
                  size="small"
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="Start Date & Time"
                    value={startDateTime ? dayjs(startDateTime) : null}
                    minDate={dayjs().subtract(1, "day").startOf("day")}
                    onChange={(newVal) =>
                      setStartDateTime(
                        newVal ? dayjs(newVal).format("YYYY-MM-DDTHH:mm") : ""
                      )
                    }
                    slotProps={{
                      textField: { fullWidth: true, size: "small" },
                    }}
                  />
                </LocalizationProvider>
              </div>
              <div className="mb-3">
                <FormControl fullWidth>
                  <InputLabel id="client-type-label">Client Type</InputLabel>
                  <Select
                    labelId="client-type-label"
                    size="small"
                    value={isTemporary ? "Temporary" : "Permanent"}
                    label="Client Type"
                    onChange={(e) =>
                      setIsTemporary(e.target.value === "Temporary")
                    }
                  >
                    <MenuItem value="Permanent">Permanent</MenuItem>
                    <MenuItem value="Temporary">Temporary</MenuItem>
                  </Select>
                </FormControl>
              </div>
              <div className="mb-0 ms-2">
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={emailIncident}
                      onChange={(e) => setEmailIncident(e.target.checked)}
                    />
                  }
                  label="Email Incidents to Users"
                />
              </div>
            </Modal.Body>
            <Modal.Footer>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAddClient}
                disabled={btnLoading}
              >
                {btnLoading ? <Spinner /> : "Submit"}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setAddClientPop(false);
                  resetFields();
                }}
              >
                Cancel
              </button>
            </Modal.Footer>
          </Modal>
          <Modal
            show={editClientPop}
            onHide={() => {
              resetFields();
              setEditClientPop(false);
            }}
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>Edit Client</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="mb-3">
                <TextField
                  label="Client Name"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <TextField
                  label="Company Name"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <TextField
                  label="Email"
                  variant="outlined"
                  fullWidth
                  size="small"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <TextField
                  label="Phone No."
                  variant="outlined"
                  fullWidth
                  size="small"
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="Start Date & Time"
                    value={startDateTime ? dayjs(startDateTime) : null}
                    minDate={dayjs().subtract(1, "day").startOf("day")}
                    onChange={(newVal) =>
                      setStartDateTime(
                        newVal ? dayjs(newVal).format("YYYY-MM-DDTHH:mm") : ""
                      )
                    }
                    slotProps={{
                      textField: { fullWidth: true, size: "small" },
                    }}
                  />
                </LocalizationProvider>
              </div>
              <div className="mb-3">
                <FormControl fullWidth>
                  <InputLabel id="client-type-label">Client Type</InputLabel>
                  <Select
                    labelId="client-type-label"
                    size="small"
                    value={isTemporary ? "Temporary" : "Permanent"}
                    label="Client Type"
                    onChange={(e) =>
                      setIsTemporary(e.target.value === "Temporary")
                    }
                  >
                    <MenuItem value="Permanent">Permanent</MenuItem>
                    <MenuItem value="Temporary">Temporary</MenuItem>
                  </Select>
                </FormControl>
              </div>
              <div className="mb-0 ms-2">
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={emailIncident}
                      onChange={(e) => setEmailIncident(e.target.checked)}
                    />
                  }
                  label="Email Incidents to Users"
                />
              </div>
            </Modal.Body>
            <Modal.Footer>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleUpdate}
                disabled={btnLoading}
              >
                {btnLoading ? <Spinner /> : "Update"}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setEditClientPop(false);
                  resetFields();
                }}
              >
                Cancel
              </button>
            </Modal.Footer>
          </Modal>
          <Modal
            show={deleteClientPop}
            onHide={() => {
              resetFields();
              setDeleteClientPop(false);
            }}
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>{editClient?.clientName}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="text-center">
                <p className="mb-0">
                  Are you sure you want to Delete this Client?
                </p>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDeleteClient}
                disabled={btnLoading}
              >
                {btnLoading ? <Spinner /> : "Delete"}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setDeleteClientPop(false);
                  resetFields();
                }}
              >
                Cancel
              </button>
            </Modal.Footer>
          </Modal>
          {isMobile && (
            <Modal
              show={showSitesModal}
              onHide={() => setShowSitesModal(false)}
              centered
              size="lg"
            >
              <Modal.Header closeButton>
                <Modal.Title>{selectedClient?.clientName} - Sites Details</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                {allSites?.length > 0 ? (
                  <div className="tableScroller">
                    <table className="table table-striped table-bordered">
                      <thead style={{ whiteSpace: "nowrap" }}>
                        <tr>
                          <th scope="col">Site Name</th>
                          <th scope="col">Site Address</th>
                          <th scope="col">View Site</th>
                        </tr>
                      </thead>
                      <tbody style={{ whiteSpace: "nowrap" }}>
                        {allSites
                          ?.slice()
                          .reverse()
                          .map((item, i) => (
                            <tr key={i}>
                              <td>
                                <p className="tData">{item?.siteName}</p>
                              </td>
                              <td>
                                <p
                                  className="tData"
                                  style={{ wordWrap: "break-word" }}
                                >
                                  {[
                                    item?.address1,
                                    item?.city,
                                    item?.state,
                                    item?.postalCode,
                                  ]
                                    .filter(Boolean)
                                    .join(", ")}
                                </p>
                              </td>
                              <td>
                                <button
                                  className="filter-button site-btn-padding site-margin-btn"
                                  onClick={() => {
                                    setShowSitesModal(false);
                                    navigate(`/sites?siteId=${item?._id}`);
                                  }}
                                >
                                  View<i className="fas fa-eye ms-1"></i>
                                </button>
                              </td>
                            </tr>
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
                    <p className="mb-3">No Sites Found.</p>
                  </div>
                )}
              </Modal.Body>
              <Modal.Footer>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setShowSitesModal(false)}
                >
                  Close
                </button>
              </Modal.Footer>
            </Modal>
          )}
          {showEmailThreadModal && selectedClient?._id && (
            <EmailThread
              contextId={selectedClient._id}
              contextModel="Officer"
              recipientEmail={selectedClient.emailAddress}
              show={showEmailThreadModal}
              onHide={() => {
                setShowEmailThreadModal(false);
                setSelectedClient({});
              }}
              notificationLinkType="Client"
            />
          )}
        </div>
      </div>
    </>
  );
};

export default ClientSite;
