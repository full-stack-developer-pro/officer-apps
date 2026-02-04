import React, { useState, useEffect, useRef } from "react";
import LoadingBar from "react-top-loading-bar";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import moment from "moment";
import DataService from "../../services/data.service";
import Sidebar from "../../sections/Sidebar";
import TopBar from "../../sections/TopBar";
import Spinner from "../../sections/Spinner";
import { generateWorkOrderPDF } from "../../utils/pdfGenerator";

const OrganizationWorkOrders = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const ref = useRef(null);

    const [workOrders, setWorkOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [organization, setOrganization] = useState(null);
    const [deleteModal, setDeleteModal] = useState({ show: false, id: null, serial: "" });
    const [btnLoading, setBtnLoading] = useState(false);
    const [downloadingId, setDownloadingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        document.title = "Organization Work Orders || Officer Apps";
        window.scrollTo(0, 0);

        const handleResize = () => {
            if (window.innerWidth < 768) setIsSidebarOpen(false);
        };
        window.addEventListener("resize", handleResize);
        handleResize();

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        fetchOrganizationDetails();
        fetchWorkOrders();
    }, [id]);

    const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

    const fetchOrganizationDetails = async () => {
        try {
            const response = await DataService.getOfficersById(id);
            setOrganization(response?.data?.data);
        } catch (error) {
            console.error("Error fetching organization:", error);
            toast.error("Failed to fetch organization details.");
        }
    };

    const fetchWorkOrders = async () => {
        if (ref.current) ref.current.continuousStart();
        try {
            const response = await DataService.getWorkOrderByOrganizationId(id);
            if (response.data.success) {
                setWorkOrders(response.data.data);
            } else {
                setWorkOrders([]);
            }
        } catch (error) {
            if (error.response && error.response.status === 404) {
                setWorkOrders([]);
            } else {
                console.error("Error fetching work orders:", error);
                toast.error("Failed to fetch work orders.");
            }
        } finally {
            setLoading(false);
            if (ref.current) ref.current.complete();
        }
    };

    const handleCreateClick = () => {
        navigate("/organizations/work-order-form", {
            state: {
                organizationId: id,
                organizationName: organization?.firstName || "",
                mode: "CREATE",
                fromList: true
            },
        });
    };

    const handleEditClick = (wo) => {
        navigate("/organizations/work-order-form", {
            state: {
                organizationId: id,
                organizationName: organization?.firstName || "",
                mode: "EDIT",
                workOrderData: wo,
                fromList: true
            },
        });
    };

    const handleDeleteClick = (wo) => {
        setDeleteModal({ show: true, id: wo._id, serial: wo.serialNumber });
    };

    const confirmDelete = async () => {
        if (!deleteModal.id) return;
        setBtnLoading(true);
        try {
            await DataService.deleteWorkOrder(deleteModal.id);
            toast.success("Work Order deleted successfully");
            setDeleteModal({ show: false, id: null, serial: "" });
            fetchWorkOrders();
        } catch (error) {
            console.error("Error deleting work order:", error);
            toast.error("Failed to delete work order.");
        } finally {
            setBtnLoading(false);
        }
    };

    const handleDownloadClick = async (wo) => {
        setDownloadingId(wo._id);
        try {
            await generateWorkOrderPDF(wo);
        } catch (error) {
            console.error("Error generating PDF:", error);
            toast.error("Failed to generate PDF");
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <>
            <LoadingBar color="#084e8a" ref={ref} height={5} />
            <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
                <Sidebar isSidebarOpen={isSidebarOpen} />
                <div className="innerRight">
                    <TopBar
                        title="Organization Work Orders"
                        menu="Organizations"
                        subMenu="Work Orders"
                        toggleSidebar={toggleSidebar}
                    />

                    <div className="main-sec-allpage officersSec">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <h2>Work Orders for {organization?.firstName}</h2>
                                <p className="text-muted">Manage all work orders for this organization</p>
                            </div>
                            <div className="d-flex gap-2">
                                <button className="btn btn-primary" onClick={handleCreateClick}>
                                    <i className="fas fa-plus me-2"></i> Create Work Order
                                </button>
                                <button className="btn btn-secondary" onClick={() => navigate("/organizations/manage-organizations")}>
                                    Back to Organizations
                                </button>
                            </div>
                        </div>

                        <div className="d-flex justify-content-end">
                            <input
                                type="text"
                                className="form-control mb-3 w-25 ml-auto"
                                placeholder="Search by Serial Number..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="middle-sec-home">
                            {loading ? (
                                <div className="text-center p-5"><Spinner /></div>
                            ) : (
                                <table className="table table-bordered table-hover bg-white">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Actions</th>
                                            <th>Serial Number</th>
                                            <th>Job Number</th>
                                            <th>Date Created</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {workOrders.filter(wo => wo.serialNumber.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 ? (
                                            workOrders.filter(wo => wo.serialNumber.toLowerCase().includes(searchQuery.toLowerCase())).map((wo) => (
                                                <tr key={wo._id}>
                                                    <td>
                                                        <div className="d-flex tIco">
                                                            <button
                                                                className="btn btn-sm"
                                                                title="Download PDF"
                                                                onClick={() => handleDownloadClick(wo)}
                                                                disabled={downloadingId === wo._id}
                                                            >
                                                                {downloadingId === wo._id ? (
                                                                    <span className="spinner-border spinner-border-sm" />
                                                                ) : (
                                                                    <i className="fas fa-download"></i>
                                                                )}
                                                            </button>
                                                            <button
                                                                className="btn btn-sm"
                                                                title="Edit"
                                                                onClick={() => handleEditClick(wo)}
                                                            >
                                                                <i className="fas fa-edit"></i>
                                                            </button>
                                                            <button
                                                                className="btn btn-sm"
                                                                title="Delete"
                                                                onClick={() => handleDeleteClick(wo)}
                                                            >
                                                                <i className="fas fa-trash"></i>
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td>{wo.serialNumber}</td>
                                                    <td>{wo.jobNumber || "-"}</td>
                                                    <td>{moment(wo.createdAt).format("MMM DD, YYYY")}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="text-center py-4">
                                                    {searchQuery ? "No Work Orders found matching your search." : "No Work Orders found. Click \"Create Work Order\" to add one."}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Modal show={deleteModal.show} onHide={() => setDeleteModal({ show: false, id: null, serial: "" })} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Delete Work Order</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>Are you sure you want to delete Work Order <b>{deleteModal.serial}</b>?</p>
                </Modal.Body>
                <Modal.Footer>
                    <button className="btn btn-secondary" onClick={() => setDeleteModal({ show: false, id: null, serial: "" })}>
                        Cancel
                    </button>
                    <button className="btn btn-danger" onClick={confirmDelete} disabled={btnLoading}>
                        {btnLoading ? <Spinner /> : "Delete"}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default OrganizationWorkOrders;
