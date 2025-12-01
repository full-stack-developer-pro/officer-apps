import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import Sidebar from "../sections/Sidebar";
import TopBar from "../sections/TopBar";

const NotificationDetails = () => {
    const { officerId, siteId } = useParams();
    const location = useLocation();
    const { message, type, title } = location.state || {};
    const [officer, setOfficer] = useState(null);
    const [site, setSite] = useState(null);
    const [loading, setLoading] = useState(true);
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
        const fetchData = async () => {
            try {
                setLoading(true);
                if (officerId) {
                    const officerRes = await DataService.getOfficersById(officerId);
                    setOfficer(officerRes.data.data);
                }
                if (siteId) {
                    const siteRes = await DataService.getSitesById(siteId);
                    setSite(siteRes.data.data);
                }
            } catch (error) {
                console.error("Error fetching details:", error);
                toast.error("Failed to fetch details");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [officerId, siteId]);

    return (
        <div className={`main_layout ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
            <Sidebar isSidebarOpen={isSidebarOpen} />
            <div className="innerRight">
                <TopBar title="Notification Details" toggleSidebar={toggleSidebar} />

                <div className="main-sec-allpage">
                    {loading ? (
                        <div className="p-4">Loading...</div>
                    ) : (
                        <div className="container-fluid py-4">
                            {/* Notification Message Section */}
                            {(type === "clock_in" ||
                                type === "clock_out" ||
                                type === "late_officer" ||
                                type === "officer_left_site") &&
                                message && (
                                    <div className="row mb-4">
                                        <div className="col-12">
                                            <div className="card shadow-sm border-0">
                                                <div className="card-body bg-light rounded">
                                                    <h4 className="card-title mb-2" style={{ color: "#084E8A" }}>
                                                        {title || "Notification Details"}
                                                    </h4>
                                                    <p className="card-text fs-5">{message}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                            <div className="row">
                                {/* Officer Details */}
                                <div className="col-md-4 mb-4">
                                    <div className="card h-100 shadow-sm">
                                        <div className="card-header text-white" style={{ backgroundColor: "#084E8A" }}>
                                            <h5 className="mb-0">Officer Details</h5>
                                        </div>
                                        <div className="card-body">
                                            {officer ? (
                                                <div>
                                                    <p><strong>Name:</strong> {officer.firstName} {officer.lastName}</p>
                                                    <p><strong>ID:</strong> {officer.employeeNumber}</p>
                                                    <p><strong>Email:</strong> {officer?.emailAddress}</p>
                                                    <p><strong>Phone:</strong> {officer?.phoneNumber}</p>
                                                    <p><strong>Address:</strong> {officer?.address1}, {officer?.city}, {officer?.state}</p>
                                                </div>
                                            ) : (
                                                <p className="text-muted">Officer details not available.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Site Details */}
                                <div className="col-md-4 mb-4">
                                    <div className="card h-100 shadow-sm">
                                        <div className="card-header text-white" style={{ backgroundColor: "#E90602" }}>
                                            <h5 className="mb-0">Site Details</h5>
                                        </div>
                                        <div className="card-body">
                                            {site ? (
                                                <div>
                                                    <p><strong>Site Name:</strong> {site.siteName}</p>
                                                    <p><strong>Address:</strong> {site.address1}</p>
                                                    {site.address2 && <p><strong>Address 2:</strong> {site.address2}</p>}
                                                    <p><strong>City:</strong> {site.city}</p>
                                                    <p><strong>State:</strong> {site.state}</p>
                                                    <p><strong>Zip Code:</strong> {site.postalCode}</p>
                                                </div>
                                            ) : (
                                                <p className="text-muted">Site details not available.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="col-md-4 mb-4">
                                    <div className="card h-100 shadow-sm">
                                        <div className="card-header text-white" style={{ backgroundColor: "#084E8A" }}>
                                            <h5 className="mb-0">Actions</h5>
                                        </div>
                                        <div className="card-body d-flex flex-column justify-content-center align-items-center">
                                            {officer && (
                                                <div className="d-flex flex-column justify-content-center align-items-center gap-2">
                                                    {officer?.emailAddress && (
                                                        <a href={`mailto:${officer?.emailAddress}`} className="btn btn-primary w-100">
                                                            <i className="fas fa-envelope me-2"></i> Email Officer
                                                        </a>
                                                    )}
                                                    {officer?.phoneNumber && (
                                                        <a href={`tel:${officer?.phoneNumber}`} className="btn btn-danger w-100">
                                                            <i className="fas fa-phone me-2"></i> Call Officer
                                                        </a>
                                                    )}
                                                    {!officer?.emailAddress && !officer?.phoneNumber && (
                                                        <p className="text-muted text-center">No contact info available.</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationDetails;
