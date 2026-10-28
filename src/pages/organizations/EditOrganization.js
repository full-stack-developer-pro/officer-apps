import React, { useState, useEffect, useRef } from "react";
import Loader from "../../common/Loader";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import { TextField, Autocomplete } from "@mui/material";
import DataService from "../../services/data.service";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import Spinner from "../../sections/Spinner";
import { Modal } from "react-bootstrap";

const EditOrganization = () => {
  const navigate = useNavigate();
  const params = useParams();
  const userID = JSON.parse(localStorage.getItem("userId"));
  const ref = useRef();
  const [loading, setLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [userName, setUserName] = useState("");
  const [addressOne, setAddressOne] = useState("");
  const [addressTwo, setAddressTwo] = useState("");
  const [city, setCity] = useState("");
  const [addState, setAddState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [organizationGroup, setOrganizationGroup] = useState("");
  const [workOrder, setWorkOrder] = useState(null);
  const [deleteWoPop, setDeleteWoPop] = useState(false);
  const [woLoading, setWoLoading] = useState(false);
  const [isTemporary, setIsTemporary] = useState(false);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    document.title = "Edit Organization || Officer Apps";
    window.scrollTo(0, 0);
    getOrganizationById();
    getWorkOrderByOrgId();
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

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const getOrganizationById = () => {
    setLoading(true);
    DataService.getOfficersById(params?.id)
      .then((data) => {
        const orgData = data?.data?.data;
        setOrganizationName(orgData?.firstName);
        setEmail(orgData?.emailAddress);
        setPhoneNumber(orgData?.phoneNumber);
        setAddressOne(orgData?.address1);
        setAddressTwo(orgData?.address2);
        setCity(orgData?.city);
        setAddState(orgData?.state);
        setPostalCode(orgData?.postalCode);
        setNotes(orgData?.notes);
        setUserName(orgData?.userName);
        setOrganizationGroup(orgData?.organizationGroup || "");
        setIsTemporary(!orgData?.isPermanent);
        setIsActive(orgData?.isActive);
      })
      .catch((error) => {
        console.error("Error fetching organization details:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const getWorkOrderByOrgId = () => {
    DataService.getWorkOrderByOrganizationId(params?.id)
      .then((response) => {
        if (response.data.success) {
          setWorkOrder(response.data.data);
        }
      })
      .catch((err) => {
        // console.log("No work order found or error", err);
      });
  };

  const handleDeleteWorkOrder = () => {
    setWoLoading(true);
    DataService.deleteWorkOrder(workOrder._id)
      .then(() => {
        toast.success("Work Order Deleted Successfully");
        setWorkOrder(null);
        setDeleteWoPop(false);
        setWoLoading(false);
      })
      .catch((err) => {
        console.error("Error deleting work order", err);
        toast.error("Failed to delete Work Order");
        setWoLoading(false);
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setBtnLoading(true);

    if (!userName) {
      toast.error("User Name is Required.");
      setBtnLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append("firstName", organizationName);
    formData.append("lastName", "");
    formData.append("isSupervisor", false);
    formData.append("emailAddress", email || "");
    formData.append("phoneNumber", phoneNumber || "");
    formData.append("address1", addressOne || "");
    formData.append("address2", addressTwo || "");
    formData.append("city", city || "");
    formData.append("state", addState || "");
    formData.append("postalCode", postalCode || "");
    formData.append("notes", notes || "");
    formData.append("userName", userName);
    formData.append("clientId", userID);
    formData.append("isPermanent", !isTemporary);
    formData.append("role", "organization");
    formData.append("organizationGroup", organizationGroup);

    DataService.updateOfficerById(params?.id, formData)
      .then(() => {
        setTimeout(() => {
          navigate(
            `/organizations/manage-organizations?organizationGroup=${organizationGroup || ""}&isPermanent=${!isTemporary}&isActive=${isActive}`,
          );
        }, 1000);
        toast.success("Organization Updated Successfully!");
        setBtnLoading(false);
      })
      .catch((error) => {
        const resMessage = error?.response?.data?.message;
        setBtnLoading(false);
        toast.error(resMessage);
      });
  };

  return (
    <>
      {(loading || btnLoading) && <Loader />}
      <div
        className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
          }`}
      >
        <Sidebar isSidebarOpen={isSidebarOpen} />
        <div className="innerRight">
          <TopBar
            title="Edit Organization"
            menu="Organizations"
            subMenu="Manage Organizations"
            toggleSidebar={toggleSidebar}
          />
          <div className="addOfficerSec">
            <div className="tabProfileSec">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Edit Organization</h2>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-info text-white"
                    onClick={() =>
                      navigate(`/organizations/${params.id}/work-orders`)
                    }
                  >
                    <i className="fas fa-list me-2"></i> Work Orders
                  </button>
                </div>
              </div>
              <div className="row">
                <div className="col-sm-4">
                  <div className="mb-4">
                    <TextField
                      label="Organization Name"
                      variant="outlined"
                      fullWidth
                      type="text"
                      size="small"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-sm-4">
                  <div className="mb-4">
                    <TextField
                      label="Organization Group*"
                      variant="outlined"
                      fullWidth
                      select
                      SelectProps={{
                        native: true,
                      }}
                      size="small"
                      value={organizationGroup}
                      onChange={(e) => setOrganizationGroup(e.target.value)}
                    >
                      <option value="">Select Group</option>
                      <option value="Allied">Allied</option>
                      <option value="West Coast">West Coast</option>
                    </TextField>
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
                          label="Organization Type"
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
              </div>
              <div className="row">
                <div className="col-sm-12 d-flex align-items-center">
                  <button
                    className="btn btn-primary"
                    disabled={btnLoading}
                    onClick={handleSubmit}
                  >
                    {btnLoading ? <Spinner /> : "Update"}
                  </button>
                  <Link
                    to="/organizations/manage-organizations"
                    className="btn btn-danger ms-3"
                  >
                    Cancel
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Delete WO Modal */}
      <Modal show={deleteWoPop} onHide={() => setDeleteWoPop(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete Work Order</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <p className="mb-0">
              Are you sure you want to delete the Work Order for{" "}
              <b>{organizationName}</b>?
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDeleteWorkOrder}
            disabled={woLoading}
          >
            {woLoading ? <Spinner /> : "Delete"}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setDeleteWoPop(false)}
          >
            Cancel
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default EditOrganization;
