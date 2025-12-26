import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import TopBar from "../../sections/TopBar";
import Sidebar from "../../sections/Sidebar";
import { TextField } from "@mui/material";
import DataService from "../../services/data.service";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import Spinner from "../../sections/Spinner";

const EditOrganization = () => {
    const navigate = useNavigate();
    const params = useParams();
    const userID = JSON.parse(localStorage.getItem("userId"));
    const ref = useRef();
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

    useEffect(() => {
        document.title = "Edit Organization || Officer Apps";
        window.scrollTo(0, 0);
        getOrganizationById();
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
        DataService.getOfficersById(params?.id)
            .then((data) => {
                ref.current.continuousStart();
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
                ref.current.complete();
            })
            .catch((error) => {
                console.error("Error fetching organization details:", error);
                ref.current.complete();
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
        formData.append("isPermanent", true);
        formData.append("role", "organization");

        DataService.updateOfficerById(params?.id, formData)
            .then(() => {
                setTimeout(() => {
                    navigate("/organizations/manage-organizations");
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
            <LoadingBar color="#084e8a" ref={ref} height={5} />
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
                            <h2 className="mb-4">Edit Organization</h2>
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
        </>
    );
};

export default EditOrganization;
